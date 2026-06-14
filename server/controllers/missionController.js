//미션 저장
const { promisePool } = require('../config/db');
const sanitizeInput = require("../utils/sanitizeInput");
const { normalizeProfile } = require("../utils/normalize");


const ALLOWED_TYPES = new Set(['랜덤어휘', '고전문장', '타임어택', '100일 글쓰기']);

// 시간 포맷 유틸
function formatAgo(minutesAgo) {
  if (minutesAgo < 60) return `${minutesAgo}분 전`;
  if (minutesAgo < 1440) return `${Math.floor(minutesAgo / 60)}시간 전`;
  return `${Math.floor(minutesAgo / 1440)}일 전`;
}

exports.createMissionPost = async (req, res) => {
  const cleanBody = sanitizeInput(req.body);
  const connection = await promisePool.getConnection();

  try {
    await connection.beginTransaction();

    const {
      p_u_idx,
      p_type,
      p_jenre,
      p_time,
      p_byte,        
      p_title,
      p_content,
      p_ai_content,
      p_last_content,
      p_is_public,
    } = cleanBody;


    if (!p_u_idx || !p_type || !p_title || !p_last_content?.trim()) {
      await connection.rollback();
      return res.status(400).json({ message: '필수값 누락 (p_u_idx, p_type, p_title, p_last_content)' });
    }
    if (!ALLOWED_TYPES.has(p_type)) {
      await connection.rollback();
      return res.status(400).json({ message: `p_type 값 오류. 허용: ${Array.from(ALLOWED_TYPES).join(', ')}` });
    }

   
    const isPublic = (p_is_public === 0 || p_is_public === '0') ? 0
      : (p_is_public === 1 || p_is_public === '1') ? 1
        : 1;


    const timeVal = (p_time !== undefined && p_time !== null && !Number.isNaN(Number(p_time))) ? Number(p_time) : null;
    const byteVal = (p_byte !== undefined && p_byte !== null && !Number.isNaN(Number(p_byte))) ? Number(p_byte) : null;
    const aiVal = (p_ai_content ?? null);
    const jenreVal = (p_jenre ?? ''); 

    // 타임어택이면 p_byte 필수로 강제
    if (p_type === '타임어택' && byteVal === null) {
      await connection.rollback();
      return res.status(400).json({ message: '타임어택 글쓰기는 p_byte가 필수입니다.' });
    }

    const insertPostSql = `
      INSERT INTO mission_post
        (p_u_idx, p_type, p_jenre, p_time, p_byte, p_title, p_content, p_ai_content, p_last_content, p_is_public)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const insertParams = [
      p_u_idx, p_type, jenreVal, timeVal, byteVal, p_title, p_content, aiVal, p_last_content, isPublic
    ];

    const [postResult] = await connection.query(insertPostSql, insertParams);

  
    const POINT_VALUE = 3;
    const EVENT_NAME = `${p_type} 작성`;


    const insertPointDetail = `
            INSERT INTO point_detail 
            (pd_u_id, pd_type, pd_event, pd_point)
            VALUES (?, '적립', ?, ?)
        `;

    await connection.query(insertPointDetail, [
      p_u_idx,
      EVENT_NAME,
      POINT_VALUE,
    ]);

   
    const updatePointSum = `
            UPDATE point_sum 
            SET ps_current = ps_current + ?
            WHERE ps_u_id = ?
        `;
    const [updateResult] = await connection.query(updatePointSum, [
      POINT_VALUE,
      p_u_idx,
    ]);

    if (updateResult.affectedRows === 0) {
      await connection.rollback();
      return res.status(500).json({
        message: '포인트 합계 업데이트 실패: point_sum row 없음',
      });
    }

    await connection.commit();

    return res.status(201).json({
      message: 'created',
      post: {
        p_idx: postResult.insertId,
        p_u_idx,
        p_type,
        p_jenre: jenreVal,
        p_time: timeVal,
        p_byte: byteVal,         
        p_title,
        p_content,
        p_ai_content: aiVal,
        p_last_content,
        p_is_public: isPublic,
        like_count: 0,
        comment_count: 0,
        view_count: 0,
      },
      point: POINT_VALUE,
    });
  } catch (err) {
    console.error('createMissionPost error:', err);
    await connection.rollback();
    return res.status(500).json({ message: 'server error' });
  } finally {
    connection.release();
  }
};

exports.getMissionPosts = async (req, res) => {
  const {
    sort = "latest",
    category = "전체",
    genre = "전체",
    writer = "전체",
    period = "전체",
    userId,
  } = req.query;

  try {
    const params = [];
    let whereClause = "WHERE 1=1";

    const categoryMap = {
      "전체": "전체",
      "100일 글쓰기": "100일 글쓰기",
      "타임어택 글쓰기": "타임어택",
      "랜덤 어휘 글쓰기": "랜덤어휘",
      "고전 문장 글쓰기": "고전문장",
    };

    const mappedCategory = categoryMap[category] || category;

   
    if (mappedCategory !== "전체") {
      whereClause += " AND mp.p_type = ?";
      params.push(mappedCategory);
    }

    if (genre !== "전체") {
      whereClause += " AND mp.p_jenre = ?";
      params.push(genre);
    }

    if (writer === "follower") {
      whereClause += `
        AND mp.p_u_idx IN (
          SELECT follower_id FROM follows WHERE followee_id = ?
        )
      `;
      params.push(userId);
    } else if (writer === "following") {
      whereClause += `
        AND mp.p_u_idx IN (
          SELECT followee_id FROM follows WHERE follower_id = ?
        )
      `;
      params.push(userId);
    }

    switch (period) {
      case "today":
        whereClause += " AND DATE(mp.p_created_at) = CURDATE()";
        break;
      case "week":
        whereClause += " AND mp.p_created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)";
        break;
      case "month":
        whereClause += " AND mp.p_created_at >= DATE_SUB(NOW(), INTERVAL 1 MONTH)";
        break;
      case "year":
        whereClause += " AND mp.p_created_at >= DATE_SUB(NOW(), INTERVAL 1 YEAR)";
        break;
      default:
        break;
    }

    let orderBy = "mp.p_created_at DESC";
    if (sort === "popular") orderBy = "mp.view_count DESC";

  
    const query = `
      SELECT
        mp.p_idx AS id,
        mp.p_u_idx As userIdx,
        du.u_profile AS profileUri,
        du.u_nicknm AS nickname,
        du.u_custom_id AS userId,
        mp.p_title AS title,
        mp.p_type AS type,
        mp.p_jenre AS jenre,
        mp.p_content AS text,
        mp.p_ai_content AS aiText,
        mp.p_last_content AS lastText,
        mp.like_count AS heart,
        mp.comment_count AS comment,
        mp.view_count AS hits,
        TIMESTAMPDIFF(MINUTE, mp.p_created_at, NOW()) AS diffMinutes
      FROM mission_post mp
      JOIN dotusers du ON mp.p_u_idx = du.u_idx
      ${whereClause}
      ORDER BY ${orderBy}
      LIMIT 100;
    `;

    const [rows] = await promisePool.query(query, params);

    const posts = rows.map((r) => {
      let timeText = "";
      const m = r.diffMinutes;
      if (m < 60) timeText = `${m}분 전`;
      else if (m < 1440) timeText = `${Math.floor(m / 60)}시간 전`;
      else timeText = `${Math.floor(m / 1440)}일 전`;

      return {
        id: r.id,
        userIdx: r.userIdx,
        profileUri: normalizeProfile(r.profileUri),
        nickname: r.nickname,
        userId: r.userId,
        title: r.title,
        type: r.type,
        jenre: r.jenre,
        text: r.text,
        aiText: r.aiText,
        lastText: r.lastText,
        heart: r.heart,
        comment: r.comment,
        hits: r.hits,
        time: timeText,
      };
    });

    return res.json({ success: true, posts });
  } catch (err) {
    console.error("[GET /missions/posts] Error:", err);
    res.status(500).json({
      success: false,
      message: "서버 오류",
      error: err.message,
    });
  }
};

exports.getMissionPostDetail = async (req, res) => {
  const { id } = req.params;         
  const { userIdx } = req.query;    

  if (!userIdx) {
    return res.status(400).json({ success: false, message: "userIdx가 필요합니다." });
  }

  try {
    const postSql = `
      SELECT 
        mp.p_idx AS id,
        mp.p_u_idx AS userIdx,
        du.u_custom_id AS userId,
        du.u_nicknm AS nickname,
        du.u_profile AS profileUri,
        mp.p_type AS type,
        mp.p_jenre AS jenre,
        mp.p_title AS title,
        mp.p_content AS text,
        mp.p_ai_content AS aiText,
        mp.p_last_content AS lastText,
        mp.p_is_public AS isPublic,
        mp.like_count AS likeCount,
        mp.comment_count AS commentCount,
        mp.view_count AS viewCount,
        TIMESTAMPDIFF(MINUTE, mp.p_created_at, NOW()) AS diffMinutes
      FROM mission_post mp
      JOIN dotusers du ON mp.p_u_idx = du.u_idx
      WHERE mp.p_idx = ?
      LIMIT 1;
    `;
    const [postRows] = await promisePool.query(postSql, [id]);

    if (postRows.length === 0) {
      return res.status(404).json({ success: false, message: "게시글이 존재하지 않습니다." });
    }

    const p = postRows[0];

    let timeText = "";
    if (p.diffMinutes < 60) timeText = `${p.diffMinutes}분 전`;
    else if (p.diffMinutes < 1440) timeText = `${Math.floor(p.diffMinutes / 60)}시간 전`;
    else timeText = `${Math.floor(p.diffMinutes / 1440)}일 전`;

    const post = {
      id: p.id,
      userIdx: p.userIdx,
      userId: p.userId,
      nickname: p.nickname,
      profileUri: normalizeProfile(p.profileUri),
      type: p.type,
      jenre: p.jenre,
      title: p.title,
      text: p.text,
      aiText: p.aiText,
      lastText: p.lastText,
      isPublic: !!p.isPublic,
      like_count: p.likeCount,
      comment_count: p.commentCount,
      view_count: p.viewCount,
      time: timeText,
    };

    const commentSql = `
      SELECT
        c.c_id AS id,
        c.c_p_id AS postId,
        c.c_u_id AS userIdx,
        u.u_custom_id AS userId,
        u.u_nicknm AS author,
        u.u_profile AS profileUri,
        c.c_content AS content,
        c.c_like_count AS likes,
        c.c_created_at AS createdAt,
        
        c.parent_c_id AS parentId,
        p.c_custom_id AS mentionTarget,

        TIMESTAMPDIFF(MINUTE, c.c_created_at, NOW()) AS minutesAgo,

        IF(g.mcg_u_id IS NOT NULL, TRUE, FALSE) AS liked
      FROM mission_comment c
      JOIN dotusers u ON c.c_u_id = u.u_idx
      LEFT JOIN mission_comment p ON c.parent_c_id = p.c_id
      LEFT JOIN mission_comment_good g ON g.mcg_c_id = c.c_id AND g.mcg_u_id = ?
      WHERE c.c_p_id = ?
      ORDER BY c.c_created_at ASC
    `;

    const [commentRows] = await promisePool.query(commentSql, [userIdx, id]);

    commentRows.forEach((c) => {
      c.time = formatAgo(c.minutesAgo);
      delete c.minutesAgo;
      c.profileUri = normalizeProfile(c.profileUri);
      c.replies = [];
    });


    // 대댓글 트리 구조 생성
    const commentMap = {};
    const topLevel = [];

    commentRows.forEach((c) => (commentMap[c.id] = c));

    commentRows.forEach((c) => {
      if (c.parentId) {
        if (commentMap[c.parentId]) {
          commentMap[c.parentId].replies.push(c);
        }
      } else {
        topLevel.push(c);
      }
    });

    return res.json({
      success: true,
      post,
      comments: topLevel,
    });
  } catch (err) {
    console.error("[GET /mission-post/:id/detail] Error:", err);
    return res.status(500).json({
      success: false,
      message: "서버 오류",
      error: err.message,
    });
  }
};

//댓글 등록
exports.createMissionComment = async (req, res) => {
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
      INSERT INTO mission_comment (c_p_id, c_u_id, c_custom_id, parent_c_id, c_content)
      VALUES (?, ?, ?, ?, ?)
      `,
      [postId, userIdx, customId, parentId || null, text]
    );

    await promisePool.query(
      `UPDATE mission_post SET comment_count = comment_count + 1 WHERE p_idx = ?`,
      [postId]
    );

    const [newCommentRows] = await promisePool.query(
      `
      SELECT c.c_id AS id, u.u_custom_id AS userId, u.u_nicknm AS author, u.u_profile AS profileUri, 
             c.c_content AS content, c.c_like_count AS likes, c.c_created_at AS createdAt, c.parent_c_id AS parentId
      FROM mission_comment c
      JOIN dotusers u ON c.c_u_id = u.u_idx
      WHERE c.c_id = ?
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
    console.log("🔥 댓글 ERROR:", err);
  }
};

//추후 각 댓글의 좋아요 개수를 모아볼 필요가 있다면 mission_comment에도 업데이트 로직 추가
exports.likeMissionComment = async (req, res) => {
  const commentId = req.params.id;
  const { userIdx } = req.body;

  try {
    const [rows] = await promisePool.query(
      `SELECT * FROM mission_comment_good WHERE mcg_c_id = ? AND mcg_u_id = ?`,
      [commentId, userIdx]
    );

    if (rows.length > 0) {
      await promisePool.query(
        `DELETE FROM mission_comment_good WHERE mcg_c_id = ? AND mcg_u_id = ?`,
        [commentId, userIdx]
      );

      await promisePool.query(
        `UPDATE mission_comment SET c_like_count = c_like_count - 1 WHERE c_id = ?`,
        [commentId]
      );

      return res.json({ liked: false });
    } else {
      await promisePool.query(
        `INSERT INTO mission_comment_good (mcg_c_id, mcg_u_id) VALUES (?, ?)`,
        [commentId, userIdx]
      );

      await promisePool.query(
        `UPDATE mission_comment SET c_like_count = c_like_count + 1 WHERE c_id = ?`,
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
exports.deleteMissionComment = async (req, res) => {
  const { commentId, userId } = req.params;

  try {
    const [rows] = await promisePool.query(
      "SELECT c_p_id, c_u_id FROM mission_comment WHERE c_id = ?",
      [commentId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "댓글을 찾을 수 없습니다." });
    }

    const { c_p_id: postId, c_u_id } = rows[0];

    if (c_u_id !== Number(userId)) {
      return res.status(403).json({ message: "본인 댓글만 삭제할 수 있습니다." });
    }

    await promisePool.query("DELETE FROM mission_comment WHERE c_id = ?", [commentId]);

    await promisePool.query(
      "UPDATE mission_post SET comment_count = GREATEST(comment_count - 1, 0) WHERE p_idx = ?",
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
exports.updateMissionView = async (req, res) => {
  const { postId } = req.params;

  try {
    const [result] = await promisePool.query(
      `
      UPDATE mission_post 
      SET view_count = view_count + 1 
      WHERE p_idx = ?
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
exports.likeMissionPost = async (req, res) => {
  const { postId } = req.params;
  const { userIdx } = req.body;

  try {
    const [exists] = await promisePool.query(
      "SELECT * FROM mission_good WHERE mg_p_id = ? AND mg_u_id = ?",
      [postId, userIdx]
    );

    if (exists.length > 0) {
      await promisePool.query(
        "DELETE FROM mission_good WHERE mg_p_id = ? AND mg_u_id = ?",
        [postId, userIdx]
      );

      await promisePool.query(
        "UPDATE mission_post SET like_count = like_count - 1 WHERE p_idx = ?",
        [postId]
      );

      return res.json({ liked: false });
    } else {
      await promisePool.query(
        "INSERT INTO mission_good (mg_p_id, mg_u_id) VALUES (?, ?)",
        [postId, userIdx]
      );

      await promisePool.query(
        "UPDATE mission_post SET like_count = like_count + 1 WHERE p_idx = ?",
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