const { promisePool } = require('../config/db');
const sanitizeInput = require("../utils/sanitizeInput");
const { normalizeProfile } = require("../utils/normalize");

const VALID_TYPES = new Set(['book', 'subject', 'time']);

function nullIfEmpty(v) {
  if (v === undefined || v === null) return null;
  if (typeof v === 'string' && v.trim() === '') return null;
  return v;
}

// 시간 포맷 유틸
function formatAgo(minutesAgo) {
  if (minutesAgo < 60) return `${minutesAgo}분 전`;
  if (minutesAgo < 1440) return `${Math.floor(minutesAgo / 60)}시간 전`;
  return `${Math.floor(minutesAgo / 1440)}일 전`;
}

//모임 생성
exports.createGathering = async (req, res) => {
  const cleanBody = sanitizeInput(req.body); 

  let conn;
  try {
    const { set, keywords = [] } = cleanBody || {};
    if (!set) return res.status(400).json({ error: 'missing set' });

    const {
      gs_u_id,
      gs_type,
      gs_isbn,
      gs_subject,
      gs_time,
      gs_name,
      gs_intro,
      gs_people,
      gs_cover,
    } = set;

    const userIdNum = Number(gs_u_id);
    const peopleNum = Number(gs_people);

    if (!Number.isInteger(userIdNum)) {
      return res.status(400).json({ error: 'invalid gs_u_id' });
    }
    if (!VALID_TYPES.has(gs_type)) {
      return res.status(400).json({ error: 'invalid gs_type' });
    }
    if (!gs_name || !gs_intro || !Number.isFinite(peopleNum)) {
      return res.status(400).json({ error: 'missing required fields (gs_name / gs_intro / gs_people)' });
    }
    if (!gs_cover) {
      return res.status(400).json({ error: 'missing gs_cover' });
    }

  
    const _isbn = gs_type === 'book' ? nullIfEmpty(gs_isbn) : null;
    const _subject = gs_type === 'subject' ? nullIfEmpty(gs_subject) : null;
    const _time = gs_type === 'time' ? (gs_time ?? null) : null;

    conn = await promisePool.getConnection();
    await conn.beginTransaction();

    // 모임 생성
    const insertSetSql = `
      INSERT INTO gathering_set
      (gs_u_id, gs_type, gs_isbn, gs_subject, gs_time, gs_name, gs_intro, gs_people, gs_cover)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const [setResult] = await conn.query(insertSetSql, [
      userIdNum, gs_type, _isbn, _subject, _time, gs_name, gs_intro, peopleNum, gs_cover,
    ]);
    const gs_id = setResult.insertId;

    const insertJoinSql = `
      INSERT INTO gathering_join (gj_gs_id, gj_u_id)
      VALUES (?, ?)
      ON DUPLICATE KEY UPDATE gj_u_id = VALUES(gj_u_id)  -- 유니크 키가 있다면 중복 시 no-op
    `;
    await conn.query(insertJoinSql, [gs_id, userIdNum]);


    let kwAffected = 0;
    const cleanKeywords = Array.isArray(keywords)
      ? keywords.map((v) => String(v || '').trim()).filter(Boolean)
      : [];

    if (cleanKeywords.length > 0) {
      const values = cleanKeywords.map(() => '(?, ?)').join(', ');
      const params = cleanKeywords.flatMap((kw) => [gs_id, kw]);
      const insertKwSql = `
        INSERT INTO gathering_keyword (gk_gs_id, gk_keyword)
        VALUES ${values}
      `;
      const [kwResult] = await conn.query(insertKwSql, params);
      kwAffected = kwResult.affectedRows;
    }

    const POINT_VALUE = 10;
    const EVENT_NAME = "독서 모임 개설";

    const insertPointDetail = `
      INSERT INTO point_detail
        (pd_u_id, pd_type, pd_event, pd_point)
      VALUES (?, '적립', ?, ?)
    `;
    await conn.query(insertPointDetail, [
      userIdNum,
      EVENT_NAME,
      POINT_VALUE
    ]);

  
    const updateSum = `
  UPDATE point_sum
  SET ps_current = ps_current + ?
  WHERE ps_u_id = ?
`;
    const [updateResult] = await conn.query(updateSum, [
      POINT_VALUE,
      userIdNum,
    ]);

    if (updateResult.affectedRows === 0) {
      const insertSum = `
    INSERT INTO point_sum (ps_u_id, ps_current)
    VALUES (?, ?)
  `;
      await conn.query(insertSum, [userIdNum, POINT_VALUE]);
    }

    await conn.commit();

    return res.status(201).json({
      gs_id,
      point: POINT_VALUE,
      affected: { set: setResult.affectedRows, keywords: kwAffected, join_self: 1 },
    });

  } catch (err) {
    if (conn) {
      try { await conn.rollback(); } catch { }
    }
    console.error('[gatherings#create] error:', err);
    return res.status(500).json({ error: 'internal_error' });
  } finally {
    if (conn) conn.release();
  }
};

//모임 리스트
exports.listGatherings = async (req, res) => {
  let { type, page = 1, limit = 20, sort = 'newest', deadline = 'all' } = req.query;

  if (!type || !VALID_TYPES.has(type)) {
    return res.status(400).json({ error: 'invalid type (book|subject|time)' });
  }

  if (sort === '최신순') sort = 'newest';
  if (sort === '인기순' || sort === '인기순(좋아요 많은 순)') sort = 'popular';

  if (deadline === '전체') deadline = 'all';
  if (deadline === '모집 중') deadline = 'open';
  if (deadline === '모집 마감') deadline = 'closed';

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const offset = (pageNum - 1) * limitNum;

 
  let orderBy = 'gs.gs_created_at DESC';
  if (String(sort).toLowerCase() === 'popular') {
    orderBy = 'COALESCE(g.good_count, 0) DESC, gs.gs_created_at DESC';
  }


  let deadlineWhere = '';
  if (deadline === 'open') {
    deadlineWhere = 'AND COALESCE(j.join_count, 0) < gs.gs_people';
  } else if (deadline === 'closed') {
    deadlineWhere = 'AND COALESCE(j.join_count, 0) >= gs.gs_people';
  }


  const sql = `
    SELECT
      gs.gs_id               AS id,
      gs.gs_type,
      gs.gs_name,
      gs.gs_intro,
      gs.gs_people,
      gs.gs_cover,
      gs.gs_created_at,
      COALESCE(j.join_count, 0)      AS join_count,
      COALESCE(g.good_count, 0)      AS good_count,

      -- 타입별 추가 필드
      CASE WHEN gs.gs_type = 'book'    THEN ml.m_title    ELSE NULL END AS title,
      CASE WHEN gs.gs_type = 'book'    THEN ml.m_author   ELSE NULL END AS author,
      CASE WHEN gs.gs_type = 'time'    THEN gs.gs_time    ELSE NULL END AS gs_time,
      CASE WHEN gs.gs_type = 'subject' THEN gs.gs_subject ELSE NULL END AS gs_subject

    FROM gathering_set gs
    LEFT JOIN (
    SELECT gj_gs_id AS gs_id, COUNT(*) AS join_count
    FROM gathering_join
    GROUP BY gj_gs_id
    ) j ON j.gs_id = gs.gs_id
    LEFT JOIN (
      SELECT gg_gs_id, COUNT(*) AS good_count
      FROM gathering_good
      GROUP BY gg_gs_id
    ) g ON g.gg_gs_id = gs.gs_id
    LEFT JOIN mylibrary ml ON ml.m_isbn = gs.gs_isbn
    WHERE gs.gs_type = ?
      ${deadlineWhere}
    ORDER BY ${orderBy}
    LIMIT ? OFFSET ?
  `;

 
  const countSql = `
    SELECT COUNT(*) AS total
    FROM gathering_set gs
    LEFT JOIN (
    SELECT gj_gs_id AS gs_id, COUNT(*) AS join_count
    FROM gathering_join
    GROUP BY gj_gs_id
    ) j ON j.gs_id = gs.gs_id
    WHERE gs.gs_type = ?
      ${deadlineWhere}
  `;

  let conn;
  try {
    conn = await promisePool.getConnection();

    
    const [[countRow]] = await conn.query(countSql, [type]);
    const total = countRow?.total || 0;


    const [rows] = await conn.query(sql, [type, limitNum, offset]);

    //이미지 파일명 변환을 위한 서버주소
    const BASE_URL = ""

    const data = rows.map((r) => {
      const isUrl = r.gs_cover && r.gs_cover.startsWith("http");

      return {
        id: r.id,
        gs_type: r.gs_type,
        gs_name: r.gs_name,
        gs_intro: r.gs_intro,
        gs_people: r.gs_people,
        gs_cover: r.gs_cover, 
        gs_cover_url: isUrl ? r.gs_cover : `${BASE_URL}/${r.gs_cover}`,
        cover_is_url: isUrl,
        join_count: r.join_count,
        good_count: r.good_count,
        title: r.title,
        author: r.author,
        gs_time: r.gs_time,
        gs_subject: r.gs_subject,
        created_at: r.gs_created_at,
      };
    });

    return res.json({
      page: pageNum,
      limit: limitNum,
      total,
      sort,
      deadline,
      data,
    });
  } catch (err) {
    console.error('[gatherings#list] error:', err);
    return res.status(500).json({ error: 'internal_error' });
  } finally {
    if (conn) conn.release();
  }
};

// 내가 좋아요한 모임/참여한 모임
exports.listUserGatherings = async (req, res) => {
  let { current, user_id, page = 1, limit = 20, sort = 'newest', type = 'all' } = req.query;

  if (!['good', 'join'].includes(current)) {
    return res.status(400).json({ error: 'current must be good | join' });
  }
  if (!user_id) {
    return res.status(400).json({ error: 'missing user_id' });
  }

  let orderBy = 'gs.gs_created_at DESC';
  if (sort === 'popular') {
    orderBy = 'COALESCE(g.good_count, 0) DESC, gs.gs_created_at DESC';
  }

  let typeWhere = '';
  if (['book', 'subject', 'time'].includes(type)) {
    typeWhere = `AND gs.gs_type = ${promisePool.escape(type)}`;
  }

  page = Math.max(1, parseInt(page));
  limit = Math.min(100, Math.max(1, parseInt(limit)));
  const offset = (page - 1) * limit;

  const joinTable = current === 'good' ? 'gathering_good gg' : 'gathering_join gj';
  const joinCondition = current === 'good'
    ? 'gg.gg_gs_id = gs.gs_id AND gg.gg_u_id = ?'
    : 'gj.gj_gs_id = gs.gs_id AND gj.gj_u_id = ?';

  const sql = `
    SELECT
      gs.gs_id AS id,
      gs.gs_type,
      gs.gs_name,
      gs.gs_intro,
      gs.gs_people,
      gs.gs_cover,
      gs.gs_created_at,
      COALESCE(j.join_count, 0) AS join_count,
      COALESCE(g.good_count, 0) AS good_count,

      CASE WHEN gs.gs_type = 'book' THEN ml.m_title ELSE NULL END AS title,
      CASE WHEN gs.gs_type = 'book' THEN ml.m_author ELSE NULL END AS author,
      CASE WHEN gs.gs_type = 'time' THEN gs.gs_time ELSE NULL END AS gs_time,
      CASE WHEN gs.gs_type = 'subject' THEN gs.gs_subject ELSE NULL END AS gs_subject

    FROM gathering_set gs
    JOIN ${joinTable} ON ${joinCondition}

    LEFT JOIN (
      SELECT gj_gs_id AS gs_id, COUNT(*) AS join_count
      FROM gathering_join
      GROUP BY gj_gs_id
    ) j ON j.gs_id = gs.gs_id

    LEFT JOIN (
      SELECT gg_gs_id, COUNT(*) AS good_count
      FROM gathering_good
      GROUP BY gg_gs_id
    ) g ON g.gg_gs_id = gs.gs_id

    LEFT JOIN mylibrary ml ON ml.m_isbn = gs.gs_isbn

    WHERE 1 = 1
      ${typeWhere}

    ORDER BY ${orderBy}
    LIMIT ? OFFSET ?
  `;

  try {
    const [rows] = await promisePool.query(sql, [user_id, limit, offset]);

    const BASE_URL = ""

    const data = rows.map(r => {
      const isUrl = r.gs_cover?.startsWith("http");

      return {
        id: r.id,
        gs_type: r.gs_type,
        gs_name: r.gs_name,
        gs_intro: r.gs_intro,
        gs_people: r.gs_people,
        gs_cover: r.gs_cover,
        gs_cover_url: isUrl ? r.gs_cover : `${BASE_URL}/${r.gs_cover}`,
        cover_is_url: isUrl,
        join_count: r.join_count,
        good_count: r.good_count,
        title: r.title,
        author: r.author,
        gs_time: r.gs_time,
        gs_subject: r.gs_subject,
        created_at: r.gs_created_at,
      };
    });

    return res.json({
      current,
      type,
      sort,
      page,
      limit,
      data,
    });
  } catch (err) {
    console.error("[listUserGatherings Error]", err);
    return res.status(500).json({ error: "internal_error" });
  }
};


// 모임 좋아요
exports.likeGathering = async (req, res) => {
  const gsId = parseInt(req.params.gsId, 10);
  const uId = Number(req.body?.u_id);

  if (!Number.isInteger(gsId) || !Number.isInteger(uId)) {
    return res.status(400).json({ error: 'invalid params' });
  }

  let conn;
  try {
    conn = await promisePool.getConnection();

    const [[exists]] = await conn.query('SELECT 1 FROM gathering_set WHERE gs_id = ? LIMIT 1', [gsId]);
    if (!exists) return res.status(404).json({ error: 'not_found' });

    
    const sql = `
      INSERT IGNORE INTO gathering_good (gg_gs_id, gg_u_id)
      VALUES (?, ?)
    `;
    const [result] = await conn.query(sql, [gsId, uId]);

    const [[row]] = await conn.query(
      'SELECT COUNT(*) AS good_count FROM gathering_good WHERE gg_gs_id = ?',
      [gsId]
    );

    return res.status(result.affectedRows > 0 ? 201 : 200).json({
      liked: true,
      good_count: row.good_count,
    });
  } catch (err) {
    console.error('[gatherings#like] error:', err);
    return res.status(500).json({ error: 'internal_error' });
  } finally {
    if (conn) conn.release();
  }
};


exports.unlikeGathering = async (req, res) => {
  const gsId = parseInt(req.params.gsId, 10);
  const uId = Number(req.body?.u_id);

  if (!Number.isInteger(gsId) || !Number.isInteger(uId)) {
    return res.status(400).json({ error: 'invalid params' });
  }

  let conn;
  try {
    conn = await promisePool.getConnection();

    const sql = `
      DELETE FROM gathering_good
      WHERE gg_gs_id = ? AND gg_u_id = ?
    `;
    const [result] = await conn.query(sql, [gsId, uId]);

    const [[row]] = await conn.query(
      'SELECT COUNT(*) AS good_count FROM gathering_good WHERE gg_gs_id = ?',
      [gsId]
    );

    return res.status(200).json({
      liked: false,
      good_count: row.good_count,
      removed: result.affectedRows > 0,
    });
  } catch (err) {
    console.error('[gatherings#unlike] error:', err);
    return res.status(500).json({ error: 'internal_error' });
  } finally {
    if (conn) conn.release();
  }
};

//좋아여 여부 확인
exports.getGoodStatus = async (req, res) => {
  const gsId = parseInt(req.params.gsId, 10);
  const uId = parseInt(req.query.u_id, 10);
  if (!Number.isFinite(gsId) || !Number.isFinite(uId)) {
    return res.status(400).json({ error: 'invalid params' });
  }

  let conn;
  try {
    conn = await promisePool.getConnection();

    const [[countRow]] = await conn.query(
      'SELECT COUNT(*) AS good_count FROM gathering_good WHERE gg_gs_id = ?',
      [gsId]
    );

    const [[likedRow]] = await conn.query(
      'SELECT 1 AS liked FROM gathering_good WHERE gg_gs_id = ? AND gg_u_id = ? LIMIT 1',
      [gsId, uId]
    );

    return res.json({
      liked: !!likedRow,
      good_count: countRow.good_count || 0,
    });
  } catch (err) {
    console.error('[gatherings#getGoodStatus] error:', err);
    return res.status(500).json({ error: 'internal_error' });
  } finally {
    if (conn) conn.release();
  }
};

//모임 상세 정보 가져오기(커뮤니티, 모임 이미지, 책 중심의 경우 도서 데이터는 일단 제외)
exports.getGatheringDetail = async (req, res) => {
  const { gs_id } = req.params;

  try {
    const [gatheringRows] = await promisePool.query(
      `SELECT gs_id, gs_u_id, gs_type, gs_isbn, gs_subject, gs_time,
              gs_name, gs_intro, gs_people, gs_cover, gs_created_at
       FROM gathering_set
       WHERE gs_id = ?`,
      [gs_id]
    );

    if (gatheringRows.length === 0) {
      return res.status(404).json({ message: "모임을 찾을 수 없습니다." });
    }

    const gathering = gatheringRows[0];


    const [joinRows] = await promisePool.query(
      `SELECT gj_u_id AS userIdx, u_profile AS profileUri
       FROM gathering_join gj
       JOIN dotusers du ON gj.gj_u_id = du.u_idx
       WHERE gj_gs_id = ? AND gj_withdraw_at IS NULL`,
      [gs_id]
    );


    const normalizedJoinRows = joinRows.map(j => ({
      ...j,
      profileUri: normalizeProfile(j.profileUri)
    }));

   
    const [keywordRows] = await promisePool.query(
      `SELECT gk_keyword 
       FROM gathering_keyword 
       WHERE gk_gs_id = ?`,
      [gs_id]
    );

    const [postRows] = await promisePool.query(
      `SELECT 
          gp_id AS id,
          gp_title AS title,
          gp_plaintext AS text,
          like_count AS heart,
          comment_count AS comment,
          view_count AS hits,
          TIMESTAMPDIFF(MINUTE, gp_created_at, NOW()) AS diffMin
       FROM gathering_post
       WHERE gp_gs_id = ?
       ORDER BY gp_created_at DESC
       LIMIT 3`,
      [gs_id]
    );

    
    const formatTime = (diffMin) => {
      if (diffMin < 60) return `${diffMin}분 전`;
      if (diffMin < 1440) return `${Math.floor(diffMin / 60)}시간 전`;
      return `${Math.floor(diffMin / 1440)}일 전`;
    };

    const formattedPosts = postRows.map((p) => ({
      id: p.id,
      title: p.title,
      text: p.text,
      heart: p.heart,
      comment: p.comment,
      hits: p.hits,
      time: formatTime(p.diffMin),
    }));

   
    const result = {
      ...gathering,
      joinPeople: normalizedJoinRows,
      keywords: keywordRows.map(k => k.gk_keyword),
      posts: formattedPosts
    };

    res.json(result);

  } catch (err) {
    console.error("getGatheringDetail error:", err);
    res.status(500).json({ message: "서버 오류 발생" });
  }
};


//모임 참여
exports.joinGathering = async (req, res) => {
  const { gs_id, u_idx } = req.body;

  if (!gs_id || !u_idx) {
    return res.status(400).json({ message: "필수 값 누락" });
  }

  try {
    const [rows] = await promisePool.query(
      `SELECT gj_withdraw_at 
       FROM gathering_join 
       WHERE gj_gs_id = ? AND gj_u_id = ?`,
      [gs_id, u_idx]
    );

    if (rows.length === 0) {
      await promisePool.query(
        `INSERT INTO gathering_join (gj_gs_id, gj_u_id)
         VALUES (?, ?)`,
        [gs_id, u_idx]
      );
    } else if (rows[0].gj_withdraw_at !== null) {
      await promisePool.query(
        `UPDATE gathering_join 
         SET gj_withdraw_at = NULL, gj_created_at = NOW()
         WHERE gj_gs_id = ? AND gj_u_id = ?`,
        [gs_id, u_idx]
      );
    } else {
      return res.status(409).json({ message: "이미 가입된 사용자입니다." });
    }

  
    const [joinRows] = await promisePool.query(
      `SELECT gj_u_id AS userIdx, u_profile AS profileUri
       FROM gathering_join gj
       JOIN dotusers du ON gj.gj_u_id = du.u_idx
       WHERE gj_gs_id = ? AND gj_withdraw_at IS NULL`,
      [gs_id]
    );

    const normalizedJoinRows = joinRows.map(j => ({
      ...j,
      profileUri: normalizeProfile(j.profileUri)
    }));

    res.json({
      message: "모임 가입 성공",
      joinPeople: normalizedJoinRows
    });
  } catch (err) {
    console.error("joinGathering error:", err);
    res.status(500).json({ message: "서버 오류" });
  }
};

//모임 탈퇴
exports.withdrawGathering = async (req, res) => {
  const { gs_id, u_idx } = req.body;

  if (!gs_id || !u_idx) {
    return res.status(400).json({ message: "필수 값 누락" });
  }

  try {
    const [rows] = await promisePool.query(
      `SELECT * FROM gathering_join 
       WHERE gj_gs_id = ? AND gj_u_id = ? AND gj_withdraw_at IS NULL`,
      [gs_id, u_idx]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "가입 내역이 없습니다." });
    }

    await promisePool.query(
      `UPDATE gathering_join 
       SET gj_withdraw_at = NOW() 
       WHERE gj_gs_id = ? AND gj_u_id = ? AND gj_withdraw_at IS NULL`,
      [gs_id, u_idx]
    );

    const [joinRows] = await promisePool.query(
      `SELECT gj_u_id AS userIdx, u_profile AS profileUri
       FROM gathering_join gj
       JOIN dotusers du ON gj.gj_u_id = du.u_idx
       WHERE gj_gs_id = ? AND gj_withdraw_at IS NULL`,
      [gs_id]
    );

    const normalizedJoinRows = joinRows.map(j => ({
      ...j,
      profileUri: normalizeProfile(j.profileUri)
    }));

    res.json({
      message: "모임 탈퇴 완료",
      joinPeople: normalizedJoinRows,
    });
  } catch (err) {
    console.error("withdrawGathering error:", err);
    res.status(500).json({ message: "서버 오류" });
  }
};


// 게시글 등록
exports.createGahteringPost = async (req, res) => {
  const cleanBody = sanitizeInput(req.body);

  const { gp_u_id, gp_title, gp_blocks, gp_plaintext, gp_gs_id } = cleanBody;

  if (!gp_u_id || !gp_title || !gp_blocks || !gp_gs_id) {
    return res.status(400).json({ message: "필수 데이터가 누락되었습니다." });
  }

  try {
    const sql = `
            INSERT INTO gathering_post
            (gp_u_id, gp_title, gp_blocks, gp_plaintext, gp_gs_id)
            VALUES (?, ?, ?, ?, ?)
        `;

    const [result] = await promisePool.query(sql, [
      gp_u_id,
      gp_title,
      JSON.stringify(gp_blocks),
      gp_plaintext || null,
      gp_gs_id
    ]);

    return res.status(200).json({
      message: "게시글 등록 성공",
      gp_id: result.insertId
    });
  } catch (error) {
    console.error("게시글 등록 실패:", error);
    return res.status(500).json({ message: "서버 오류" });
  }
};


//게시글 가져오기
exports.getGatheringPost = async (req, res) => {
  const { sort = "latest", gs_id } = req.query;

  try {
    const params = [];
    let whereClause = "WHERE 1=1";

    if (gs_id) {
      whereClause += " AND gp.gp_gs_id = ?";
      params.push(gs_id);
    }

    let orderBy = "gp.gp_created_at DESC";
    if (sort === "popular") orderBy = "gp.view_count DESC";

 
    const query = `
            SELECT
                gp.gp_id AS id,
                gp.gp_title AS title,
                gp.gp_plaintext AS text,
                gp.like_count AS heart,
                gp.comment_count AS comment,
                gp.view_count AS hits,
                TIMESTAMPDIFF(MINUTE, gp.gp_created_at, NOW()) AS time,
                du.u_profile AS profileUri,
                du.u_nicknm AS nickname,
                du.u_custom_id AS userId,
                COALESCE(
                    (
                        SELECT JSON_ARRAYAGG(JSON_UNQUOTE(JSON_EXTRACT(book_item, '$.data.cover')))
                        FROM JSON_TABLE(
                            gp.gp_blocks,
                            '$[*]' COLUMNS (book_item JSON PATH '$')
                        ) AS jt
                        WHERE JSON_EXTRACT(book_item, '$.type') = 'book'
                    ),
                    JSON_ARRAY()
                ) AS imageUrls
            FROM gathering_post gp
            JOIN dotusers du ON gp.gp_u_id = du.u_idx
            ${whereClause}
            ORDER BY ${orderBy}
            LIMIT 100;
        `;

    const [rows] = await promisePool.query(query, params);

    const posts = rows.map((r) => {
      let imageUrls = [];

      if (r.imageUrls) {
        try {
          if (typeof r.imageUrls === "string") {
            if (r.imageUrls.trim().startsWith("[")) {
              imageUrls = JSON.parse(r.imageUrls);
            } else {
              imageUrls = r.imageUrls.split(",").map(s => s.trim());
            }
          } else if (Array.isArray(r.imageUrls)) {
            imageUrls = r.imageUrls;
          }
        } catch (err) {
          console.warn("imageUrls 파싱 오류:", err.message);
          imageUrls = [];
        }
      }

      return {
        id: r.id,
        profileUri: normalizeProfile(r.profileUri),
        nickname: r.nickname,
        userId: r.userId,
        title: r.title,
        text: r.text,
        heart: r.heart,
        comment: r.comment,
        hits: r.hits,
        time:
          r.time < 60
            ? `${r.time}분 전`
            : r.time < 1440
              ? `${Math.floor(r.time / 60)}시간 전`
              : `${Math.floor(r.time / 1440)}일 전`,
        imageUrls,
      };
    });

    res.json({ success: true, posts });
  } catch (err) {
    console.error("[GET /gathering-posts] Error:", err);
    res.status(500).json({
      success: false,
      message: "서버 오류",
      error: err.message,
    });
  }
};


// 게시글 + 댓글 통합 요청 
exports.getGatheringPostDetail = async (req, res) => {
  const { userIdx, postId } = req.params; 

  try {
    const [postRows] = await promisePool.query(
      `
      SELECT 
        gp.gp_id AS id,
        gp.gp_u_id AS userIdx,
        u.u_custom_id AS userId,
        u.u_nicknm AS nickname,
        u.u_profile AS profileUri,
        gp.gp_title AS title,
        gp.gp_blocks AS blocks,
        gp.like_count,
        gp.comment_count,
        gp.view_count,
        gp.gp_created_at AS createdAt,
        TIMESTAMPDIFF(MINUTE, gp.gp_created_at, NOW()) AS minutesAgo,
        IF(g.gpg_u_id IS NOT NULL, TRUE, FALSE) AS liked
      FROM gathering_post gp
      JOIN dotusers u ON gp.gp_u_id = u.u_idx
      LEFT JOIN gathering_post_good g ON gp.gp_id = g.gpg_gp_id AND g.gpg_u_id = ?
      WHERE gp.gp_id = ?
      `,
      [userIdx, postId]
    );

    if (postRows.length === 0)
      return res.status(404).json({ message: "게시물을 찾을 수 없습니다." });

    const post = postRows[0];

    post.profileUri = normalizeProfile(post.profileUri);

    // 이미 JSON이면 파싱하지 않기
    if (typeof post.blocks === "string") {
      try {
        post.blocks = JSON.parse(post.blocks);
      } catch (e) {
        console.error("blocks 파싱 실패:", e);
      }
    }

    if (post.minutesAgo < 60) {
      post.time = `${post.minutesAgo}분 전`;
    } else if (post.minutesAgo < 1440) {
      post.time = `${Math.floor(post.minutesAgo / 60)}시간 전`;
    } else {
      post.time = `${Math.floor(post.minutesAgo / 1440)}일 전`;
    }

    const [commentRows] = await promisePool.query(
      `
      SELECT 
        c.gc_id AS id,
        c.gc_gp_id AS postId,
        c.gc_u_id AS userIdx,
        u.u_custom_id AS userId,
        u.u_nicknm AS author,
        u.u_profile AS profileUri,
        c.gc_content AS content,
        c.gc_like_count AS likes,
        c.gc_created_at AS createdAt,
        c.parent_gc_id AS parentId,
        p.gc_custom_id AS mentionTarget,
        TIMESTAMPDIFF(MINUTE, c.gc_created_at, NOW()) AS minutesAgo,
        IF(g.gcg_u_id IS NOT NULL, TRUE, FALSE) AS liked
      FROM gathering_comment c
      JOIN dotusers u ON c.gc_u_id = u.u_idx
      LEFT JOIN gathering_comment p ON c.parent_gc_id = p.gc_id 
      LEFT JOIN gathering_comment_good g ON g.gcg_gc_id = c.gc_id AND g.gcg_u_id = ?
      WHERE c.gc_gp_id = ?
      ORDER BY c.gc_created_at ASC
      `,
      [userIdx, postId]
    );


    commentRows.forEach((c) => {
      c.time = formatAgo(c.minutesAgo);
      delete c.minutesAgo;
      c.profileUri = normalizeProfile(c.profileUri);
    });


    const commentsMap = {};
    const topLevel = [];

    commentRows.forEach((c) => {
      c.replies = [];
      commentsMap[c.id] = c;
    });

    commentRows.forEach((c) => {
      if (c.parentId) {
        if (commentsMap[c.parentId]) {
          commentsMap[c.parentId].replies.push(c);
        }
      } else {
        topLevel.push(c);
      }
    });

    res.json({
      post,
      comments: topLevel,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "서버 오류", error: err.message });
  }
};


//댓글 등록
exports.createGatheringComment = async (req, res) => {
  const cleanBody = sanitizeInput(req.body);

  const { postId, text, parentId, userIdx } = cleanBody;

  try {
    const [userRows] = await promisePool.query(
      "SELECT u_custom_id, u_nicknm FROM dotusers WHERE u_idx = ?",
      [userIdx]
    );
    if (!userRows.length)
      return res.status(404).json({ message: "사용자 없음" });

    const customId = userRows[0].u_custom_id;

    const [result] = await promisePool.query(
      `
      INSERT INTO gathering_comment (gc_gp_id, gc_u_id, gc_custom_id, parent_gc_id, gc_content)
      VALUES (?, ?, ?, ?, ?)
      `,
      [postId, userIdx, customId, parentId || null, text]
    );

    await promisePool.query(
      `UPDATE gathering_post SET comment_count = comment_count + 1 WHERE gp_id = ?`,
      [postId]
    );

    const [newCommentRows] = await promisePool.query(
      `
      SELECT c.gc_id AS id, u.u_custom_id AS userId, u.u_nicknm AS author, u.u_profile AS profileUri, 
             c.gc_content AS content, c.gc_like_count AS likes, c.gc_created_at AS createdAt, c.parent_gc_id AS parentId
      FROM gathering_comment c
      JOIN dotusers u ON c.gc_u_id = u.u_idx
      WHERE c.gc_id = ?
      `,
      [result.insertId]
    );

    const raw = newCommentRows[0];

    const normalized = {
      ...raw,
      profileUri: normalizeProfile(raw.profileUri),
    };

    res.json({ ...normalized, replies: [] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "댓글 등록 실패", error: err.message });
  }
};

//좋아요 토글
exports.likeGatheringComment = async (req, res) => {
  const commentId = req.params.id;
  const { userIdx } = req.body;

  try {
    const [rows] = await promisePool.query(
      `SELECT * FROM gathering_comment_good WHERE gcg_gc_id = ? AND gcg_u_id = ?`,
      [commentId, userIdx]
    );

    if (rows.length > 0) {
      await promisePool.query(
        `DELETE FROM gathering_comment_good WHERE gcg_gc_id = ? AND gcg_u_id = ?`,
        [commentId, userIdx]
      );

      await promisePool.query(
        `UPDATE gathering_comment SET gc_like_count = gc_like_count - 1 WHERE gc_id = ?`,
        [commentId]
      );

      return res.json({ liked: false });
    } else {
      await promisePool.query(
        `INSERT INTO gathering_comment_good (gcg_gc_id, gcg_u_id) VALUES (?, ?)`,
        [commentId, userIdx]
      );

      await promisePool.query(
        `UPDATE gathering_comment SET gc_like_count = gc_like_count + 1 WHERE gc_id = ?`,
        [commentId]
      );

      return res.json({ liked: true });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "좋아요 처리 실패", error: err.message });
  }
};

//댓글 삭제
exports.deleteGatheringComment = async (req, res) => {
  const { commentId, userId } = req.params;

  try {
    const [rows] = await promisePool.query(
      "SELECT gc_gp_id, gc_u_id FROM gathering_comment WHERE gc_id = ?",
      [commentId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "댓글을 찾을 수 없습니다." });
    }

    const { gc_gp_id: postId, gc_u_id } = rows[0];

    if (gc_u_id !== Number(userId)) {
      return res.status(403).json({ message: "본인 댓글만 삭제할 수 있습니다." });
    }

    await promisePool.query("DELETE FROM gathering_comment WHERE gc_id = ?", [commentId]);

    await promisePool.query(
      "UPDATE gathering_post SET comment_count = GREATEST(comment_count - 1, 0) WHERE gp_id = ?",
      [postId]
    );

    res.status(200).json({ message: "댓글이 성공적으로 삭제되었습니다." });
  } catch (error) {
    console.error("댓글 삭제 오류:", error);
    res.status(500).json({
      message: "서버 오류",
      error: error.message,
    });
  }
};

//조회수 1 증가시키는 역할 (화면 진입 시에만 호출)
exports.updateGatheringPostView = async (req, res) => {
  const { postId } = req.params;

  try {
    const [result] = await promisePool.query(
      `
      UPDATE gathering_post 
      SET view_count = view_count + 1 
      WHERE gp_id = ?
      `,
      [postId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "게시물을 찾을 수 없습니다." });
    }

    res.json({ message: "조회수 증가 성공" });
  } catch (error) {
    console.error("조회수 증가 오류:", error);
    res.status(500).json({
      message: "서버 오류: 조회수 증가 실패",
      error: error.message,
    });
  }
};

//게시글 좋아요
exports.likeGatheringPost = async (req, res) => {
  const { postId } = req.params;
  const { userIdx } = req.body;

  try {
    const [exists] = await promisePool.query(
      "SELECT * FROM gathering_post_good WHERE gpg_gp_id = ? AND gpg_u_id = ?",
      [postId, userIdx]
    );

    if (exists.length > 0) {
      await promisePool.query(
        "DELETE FROM gathering_post_good WHERE gpg_gp_id = ? AND gpg_u_id = ?",
        [postId, userIdx]
      );

      await promisePool.query(
        "UPDATE gathering_post SET like_count = like_count - 1 WHERE gp_id = ?",
        [postId]
      );

      return res.json({ liked: false });
    } else {
      await promisePool.query(
        "INSERT INTO gathering_post_good (gpg_fp_id, gpg_u_id) VALUES (?, ?)",
        [postId, userIdx]
      );

      await promisePool.query(
        "UPDATE gathering_post SET like_count = like_count + 1 WHERE gp_id = ?",
        [postId]
      );

      return res.json({ liked: true });
    }
  } catch (error) {
    console.error("게시글 좋아요 오류:", error);
    res.status(500).json({
      message: "좋아요 처리 실패",
      error: error.message,
    });
  }
};

//모임 폐쇄
exports.deleteGathering = async (req, res) => {
  const { gs_id } = req.params;

  if (!gs_id) {
    return res.status(400).json({ message: "gs_id가 필요합니다." });
  }

  try {
    const [check] = await promisePool.query(
      "SELECT gs_id FROM gathering_set WHERE gs_id = ?",
      [gs_id]
    );

    if (check.length === 0) {
      return res.status(404).json({ message: "해당 모임이 존재하지 않습니다." });
    }

    const [result] = await promisePool.query(
      "DELETE FROM gathering_set WHERE gs_id = ?",
      [gs_id]
    );

    return res.status(200).json({
      success: true,
      message: "모임이 성공적으로 삭제되었습니다.",
      deletedId: gs_id
    });
  } catch (error) {
    console.error("모임 삭제 실패:", error);
    return res.status(500).json({
      success: false,
      message: "서버 오류",
      error: error.message
    });
  }
};


//참여 모임원 가져오기
exports.getGatheringMembers = async (req, res) => {
  const { gsId } = req.params;
  const { userId } = req.query;

  if (!gsId) {
    return res.status(400).json({ message: 'gsId 필요' });
  }

  try {
    const [[gathering]] = await promisePool.query(
      `SELECT gs_u_id FROM gathering_set WHERE gs_id = ?`,
      [gsId]
    );

    if (!gathering) {
      return res.status(404).json({ message: '모임 없음' });
    }

    const isHead = Number(gathering.gs_u_id) === Number(userId);

    const [members] = await promisePool.query(
      `
      SELECT
        u.u_idx AS id,
        u.u_nicknm AS nickname,
        u.u_custom_id AS customId,
        u.u_profile AS profileUri,
        IFNULL(SUM(r.r_duration), 0) AS readingTime
      FROM gathering_join gj
      JOIN dotusers u ON gj.gj_u_id = u.u_idx
      LEFT JOIN reading_logs r ON r.r_u_idx = u.u_idx
      WHERE gj.gj_gs_id = ?
        AND gj.gj_withdraw_at IS NULL
      GROUP BY u.u_idx
      `,
      [gsId]
    );

    const normalizedMembers = members.map(m => ({
      ...m,
      profileUri: normalizeProfile(m.profileUri),
    }));


    return res.json({
      isHead,
      joinPeoples: normalizedMembers,
    });
  } catch (err) {
    console.error('getGatheringMembers error:', err);
    res.status(500).json({ message: 'server error' });
  }
};