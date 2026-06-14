// 독서토론 저장
const { pool, promisePool } = require('../config/db');
const sanitizeInput = require("../utils/sanitizeInput");
const { normalizeProfile } = require("../utils/normalize");

//시간 변환 함수
function formatTimeAgo(date) {
  const now = new Date();
  const target = new Date(date);

  const diffMs = now - target;
  const diffMin = Math.floor(diffMs / 1000 / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffMin < 1) return "방금 전";
  if (diffMin < 60) return `${diffMin}분 전`;
  if (diffHour < 24) return `${diffHour}시간 전`;
  return `${diffDay}일 전`;
}


//독서토론 생성
exports.createDiscussion = async (req, res) => {
  const cleanBody = sanitizeInput(req.body); //모든 필드 정화

  const {
    ds_u_idx,
    ds_isbn,
    ds_title,
    ds_content,
    ds_scope,  
    ds_quiz,    
    options = [],   
    questions = [],
  } = cleanBody;

  if (!ds_u_idx || !ds_isbn || !ds_title || !ds_content || !ds_scope) {
    return res.status(400).json({ message: '필수 값 누락' });
  }
  if (!Array.isArray(options) || options.filter(o => o?.do_options?.trim()).length < 2) {
    return res.status(400).json({ message: '선택지는 최소 2개 이상' });
  }
  if (ds_scope === 'readOnly' && !Array.isArray(questions)) {
    return res.status(400).json({ message: '퀴즈 보기 형식 오류' });
  }

  pool.getConnection((connErr, conn) => {
    if (connErr) {
      console.error(connErr);
      return res.status(500).json({ message: 'DB 연결 실패' });
    }

    const rollback = (err) => {
      conn.rollback(() => {
        conn.release();
        console.error(err);
        res.status(500).json({ message: '저장 실패' });
      });
    };

    conn.beginTransaction(async (txErr) => {
      if (txErr) return rollback(txErr);

      try {
        const insertSetSql = `
          INSERT INTO discussion_set
            (ds_u_idx, ds_isbn, ds_title, ds_content, ds_scope, ds_quiz)
          VALUES (?, ?, ?, ?, ?, ?)
        `;
        const [setResult] = await conn.promise().query(insertSetSql, [
          ds_u_idx,
          ds_isbn,
          ds_title,
          ds_content,
          ds_scope,
          ds_scope === 'readOnly' ? ds_quiz || null : null,
        ]);
        const ds_idx = setResult.insertId;

        if (options.length) {
          const cleanOptions = options
            .filter(o => o?.do_options?.trim())
            .map(o => [ds_idx, o.do_options, o.do_order ?? 0]);

          const insertOptSql = `
            INSERT INTO discussion_option (do_ds_idx, do_options, do_order)
            VALUES ?
          `;
          await conn.promise().query(insertOptSql, [cleanOptions]);
        }

        if (ds_scope === 'readOnly' && questions.length) {
          const cleanQs = questions
            .filter(q => q?.dq_questions?.trim())
            .map(q => [ds_idx, q.dq_questions, q.dq_order ?? 0, q.is_correct ? 1 : 0]);

          if (cleanQs.length) {
            const insertQSql = `
              INSERT INTO discussion_question (dq_ds_idx, dq_questions, dq_order, is_correct)
              VALUES ?
            `;
            await conn.promise().query(insertQSql, [cleanQs]);
          }
        }

        const pdSql = `
                    INSERT INTO point_detail 
                        (pd_u_id, pd_type, pd_event, pd_point)
                    VALUES (?, '적립', '독서 토론 개설', ?)
                `;
        await conn.promise().query(pdSql, [ds_u_idx, 8]);

      
        const sumSql = `
                    UPDATE point_sum 
                    SET ps_current = ps_current + 8
                    WHERE ps_u_id = ?
                `;
        const [sumResult] = await conn.promise().query(sumSql, [ds_u_idx]);

        if (sumResult.affectedRows === 0) {
          throw new Error("point_sum 업데이트 실패");
        }


        await conn.promise().commit();
        conn.release();

        res.json({ message: 'ok', ds_idx });
      } catch (err) {
        rollback(err);
      }
    });
  });
};

//독서토론 리스트 가져오기
exports.getDiscussions = async (req, res) => {
  try {
    const { sort = 'latest', scope } = req.query;

    let orderByClause = 'd.ds_created_at DESC';
    if (sort === 'popular') {
      orderByClause = 'joinPeople DESC';
    } else if (sort === 'comment') {
      orderByClause = 'commentNumber DESC';
    }

    let scopeClause = '';
    if (scope === 'readOnly') {
      scopeClause = "AND d.ds_scope = 'readOnly'";
    } else if (scope === 'all') {
      scopeClause = "AND d.ds_scope = 'all'";
    }

    const [rows] = await promisePool.query(
      `
      SELECT 
        d.ds_idx, d.ds_u_idx, d.ds_isbn, d.ds_title, d.ds_content, d.ds_scope, d.ds_created_at,
        m.m_title, m.m_author, m.m_publisher, m.m_cover,
        COALESCE(j.joinPeople, 0) AS joinPeople,
        COALESCE(c.commentNumber, 0) AS commentNumber
      FROM discussion_set d
      LEFT JOIN mylibrary m ON d.ds_isbn = m.m_isbn
      LEFT JOIN (
        SELECT dp_ds_id, COUNT(*) AS joinPeople
        FROM discussion_pick
        WHERE attempt_no = 1
        GROUP BY dp_ds_id
      ) j ON d.ds_idx = j.dp_ds_id
      LEFT JOIN (
        SELECT dc_ds_id, COUNT(*) AS commentNumber
        FROM discussion_comment
        GROUP BY dc_ds_id
      ) c ON d.ds_idx = c.dc_ds_id
      WHERE 1=1 ${scopeClause}
      ORDER BY ${orderByClause};
      `
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'DB 조회 실패' });
  }
};

//사용자 현재 투표수 조회하기
exports.getUserAttempt = async (req, res) => {
  try {
    const { dsId, uId } = req.params;
    if (!dsId || !uId) {
      return res.status(400).json({ message: "토론 ID와 사용자 ID 필요" });
    }

    const [rows] = await promisePool.query(
      `SELECT attempt_no 
       FROM discussion_pick
       WHERE dp_ds_id = ? AND dp_u_id = ?
       ORDER BY attempt_no DESC
       LIMIT 1`,
      [dsId, uId]
    );

    let attempt_no = 0;
    if (rows.length > 0) {
      attempt_no = rows[0].attempt_no;
    }

    res.json({ attempt_no });
  } catch (err) {
    console.error("투표 횟수 조회 실패:", err);
    res.status(500).json({ message: "DB 조회 실패" });
  }
};


//참여자 검증 퀴즈 가져오기
exports.getDiscussionQuiz = async (req, res) => {
  try {
    const { id } = req.params;

    const [quizRow] = await promisePool.query(
      "SELECT ds_quiz FROM discussion_set WHERE ds_idx = ?",
      [id]
    );

    if (!quizRow.length) {
      return res.status(404).json({ message: "토론을 찾을 수 없음" });
    }

    const quiz = quizRow[0].ds_quiz;

    const [options] = await promisePool.query(
      `SELECT dq_questions, dq_order, is_correct
       FROM discussion_question
       WHERE dq_ds_idx = ?
       ORDER BY dq_order ASC`,
      [id]
    );

    res.json({
      quiz,
      options,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "퀴즈 조회 실패" });
  }
};

//투표 선택지 불러오기
exports.getDiscussionOptions = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ message: "토론 ID 필요" });
    }

    const [rows] = await promisePool.query(
      `
      SELECT do_idx, do_options, do_order
      FROM discussion_option
      WHERE do_ds_idx = ?
      ORDER BY do_order ASC
      `,
      [id]
    );

    res.json({ options: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "DB 조회 실패" });
  }
};

//투표 저장
exports.pickOption = async (req, res) => {
  const { dp_ds_id, dp_u_id, dp_do_id } = req.body;

  if (!dp_ds_id || !dp_u_id || !dp_do_id) {
    return res.status(400).json({ message: "필수 값이 누락되었습니다." });
  }

  try {
    const [rows] = await promisePool.query(
      `SELECT attempt_no FROM discussion_pick 
       WHERE dp_ds_id=? AND dp_u_id=? 
       ORDER BY attempt_no DESC 
       LIMIT 1`,
      [dp_ds_id, dp_u_id]
    );

    let attempt_no = 1;
    if (rows.length > 0) {
      if (rows[0].attempt_no >= 2) {
        return res.status(400).json({ message: "최대 2회까지만 투표할 수 있습니다." });
      }
      attempt_no = rows[0].attempt_no + 1;
    }

    await promisePool.query(
      `INSERT INTO discussion_pick (dp_ds_id, dp_u_id, dp_do_id, attempt_no) 
       VALUES (?, ?, ?, ?)`,
      [dp_ds_id, dp_u_id, dp_do_id, attempt_no]
    );

    return res.json({ message: "투표 완료", attempt_no });
  } catch (err) {
    console.error("투표 실패:", err);
    return res.status(500).json({ message: "서버 에러 발생" });
  }
};


// 사용자 최신 선택지 조회
exports.getUserLatestPick = async (req, res) => {
  try {
    const { dsId, uId } = req.params;

    if (!dsId || !uId) {
      return res.status(400).json({ message: "토론 ID와 사용자 ID 필요" });
    }

    const [rows] = await promisePool.query(
      `SELECT dp_do_id, attempt_no 
       FROM discussion_pick
       WHERE dp_ds_id = ? AND dp_u_id = ?
       ORDER BY attempt_no DESC
       LIMIT 1`,
      [dsId, uId]
    );

    if (rows.length === 0) {
      return res.json({ dp_do_id: null, attempt_no: 0 });
    }

    res.json({
      dp_do_id: rows[0].dp_do_id,
      attempt_no: rows[0].attempt_no
    });
  } catch (err) {
    console.error("사용자 선택 조회 실패:", err);
    return res.status(500).json({ message: "DB 조회 실패" });
  }
};

// 독서토론 선택지 + 통계 한 번에 가져오기
exports.getDiscussionStats = async (req, res) => {
  try {
    const { dsId } = req.params;

    if (!dsId) {
      return res.status(400).json({ message: "토론 ID 필요" });
    }

    const [rows] = await promisePool.query(
      `
      SELECT 
        o.do_idx,
        o.do_options,
        o.do_order,
        COUNT(latest.dp_do_id) AS count
      FROM discussion_option o
      LEFT JOIN (
        SELECT p1.*
        FROM discussion_pick p1
        INNER JOIN (
          SELECT dp_u_id, MAX(attempt_no) AS max_attempt
          FROM discussion_pick
          WHERE dp_ds_id = ?
          GROUP BY dp_u_id
        ) p2
        ON p1.dp_u_id = p2.dp_u_id
        AND p1.attempt_no = p2.max_attempt
        AND p1.dp_ds_id = ?
      ) AS latest
      ON o.do_idx = latest.dp_do_id
      WHERE o.do_ds_idx = ?
      GROUP BY o.do_idx, o.do_options, o.do_order
      ORDER BY o.do_order ASC
      `,
      [dsId, dsId, dsId]
    );

    if (rows.length === 0) {
      return res.json({
        options: [],
        totalCount: 0,
        maxRatioIdx: null
      });
    }

    const totalCount = rows.reduce((sum, row) => sum + row.count, 0);

    let maxRatio = -1;
    let maxRatioIdx = null;

    const options = rows.map((row) => {
      const ratio = totalCount === 0 ? 0 : row.count / totalCount;

      if (ratio > maxRatio) {
        maxRatio = ratio;
        maxRatioIdx = row.do_idx;
      }

      return {
        do_idx: row.do_idx,
        do_options: row.do_options,
        order: row.do_order,
        count: row.count,
        ratio,
      };
    });

    res.json({ options, totalCount, maxRatioIdx });

  } catch (err) {
    console.error("토론 통계 조회 실패:", err);
    res.status(500).json({ message: "DB 조회 실패" });
  }
};

//댓글 + entry데이터 타임라인 통합 가져오기
exports.getDiscussionTimeline = async (req, res) => {
  const { dsId } = req.params;
  const { userIdx } = req.query;

  if (!dsId || !userIdx) {
    return res.status(400).json({ message: "dsId, userIdx 필요" });
  }

  try {
    const [comments] = await promisePool.query(
      `
            SELECT 
                'comment' AS type,
                c.dc_id AS id,
                c.dc_u_id AS userIdx,
                u.u_nicknm AS author,
                u.u_custom_id AS userId,
                u.u_profile AS profileUri,
                c.dc_content AS content,
                c.dc_like_count AS likes,
                IF(g.dcg_u_id IS NULL, 0, 1) AS liked,
                c.dc_created_at AS createdAt,
                o.do_options AS pick
            FROM discussion_comment c
            JOIN dotusers u ON c.dc_u_id = u.u_idx
            LEFT JOIN discussion_comment_good g 
                ON g.dcg_c_id = c.dc_id AND g.dcg_u_id = ?
            LEFT JOIN discussion_pick p 
                ON p.dp_ds_id = c.dc_ds_id 
                AND p.dp_u_id = c.dc_u_id
                AND p.attempt_no = (
                    SELECT MAX(attempt_no) 
                    FROM discussion_pick 
                    WHERE dp_ds_id = c.dc_ds_id AND dp_u_id = c.dc_u_id
                )
            LEFT JOIN discussion_option o 
                ON o.do_idx = p.dp_do_id
            WHERE c.dc_ds_id = ?
            `,
      [userIdx, dsId]
    );

   
    const [entries] = await promisePool.query(
      `
            SELECT
                'entry' AS type,
                p.dp_id AS id,
                u.u_nicknm AS nicknm,
                o.do_options AS option,
                IF(p.attempt_no = 1, 0, 1) AS isChanged,
                p.created_at AS createdAt
            FROM discussion_pick p
            JOIN dotusers u ON p.dp_u_id = u.u_idx
            JOIN discussion_option o ON o.do_idx = p.dp_do_id
            WHERE p.dp_ds_id = ?
            `,
      [dsId]
    );


    const fullComments = comments.map(c => ({
      ...c,
      profileUri: normalizeProfile(c.profileUri)
    }));


    let timeline = [...fullComments, ...entries].sort(
      (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    );


    timeline = timeline.map(item => ({
      ...item,
      time: formatTimeAgo(item.createdAt)
    }));

    res.json({ success: true, timeline });
  } catch (err) {
    console.error("타임라인 조회 실패:", err);
    res.status(500).json({ message: "타임라인 조회 실패", error: err.message });
  }
};

//댓글 좋아요 추가
exports.likeDiscussionComment = async (req, res) => {
  const { commentId } = req.params;
  const { userIdx } = req.body;

  try {
    const [exists] = await promisePool.query(
      `SELECT * FROM discussion_comment_good 
             WHERE dcg_c_id = ? AND dcg_u_id = ?`,
      [commentId, userIdx]
    );

    if (exists.length) {
      return res.status(400).json({ message: "이미 좋아요한 상태" });
    }

   
    await promisePool.query(
      `INSERT INTO discussion_comment_good (dcg_c_id, dcg_u_id) VALUES (?, ?)`,
      [commentId, userIdx]
    );


    await promisePool.query(
      `UPDATE discussion_comment SET dc_like_count = dc_like_count + 1 
             WHERE dc_id = ?`,
      [commentId]
    );

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "좋아요 실패" });
  }
};

//댓글 좋아요 취소
exports.unlikeDiscussionComment = async (req, res) => {
  const { commentId } = req.params;
  const { userIdx } = req.query;

  try {
    const [exists] = await promisePool.query(
      `SELECT * FROM discussion_comment_good WHERE dcg_c_id = ? AND dcg_u_id = ?`,
      [commentId, userIdx]
    );

    if (!exists.length) {
      return res.status(400).json({ message: "좋아요하지 않은 상태" });
    }

    await promisePool.query(
      `DELETE FROM discussion_comment_good WHERE dcg_c_id = ? AND dcg_u_id = ?`,
      [commentId, userIdx]
    );

    await promisePool.query(
      `UPDATE discussion_comment SET dc_like_count = dc_like_count - 1 WHERE dc_id = ?`,
      [commentId]
    );

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "좋아요 취소 실패" });
  }
};

//댓글 삭제
exports.deleteDiscussionComment = async (req, res) => {
  const { id } = req.params;
  const userIdx = req.query.userIdx;

  if (!id) {
    return res.status(400).json({ message: "comment id 필요" });
  }

  try {
    const [check] = await promisePool.query(
      `
            SELECT dc_u_id FROM discussion_comment 
            WHERE dc_id = ?
            `,
      [id]
    );

    if (check.length === 0) {
      return res.json({ success: true });
    }

    if (check[0].dc_u_id !== Number(userIdx)) {
      return res.status(403).json({ message: "본인 댓글만 삭제 가능" });
    }

    await promisePool.query(
      `DELETE FROM discussion_comment WHERE dc_id = ?`,
      [id]
    );

    return res.json({ success: true });
  } catch (err) {
    console.error("댓글 삭제 실패:", err);
    return res.status(500).json({
      message: "댓글 삭제 실패",
      error: err.message,
    });
  }
};

//댓글 등록
exports.createDiscussionComment = async (req, res) => {
  const { dsId, userIdx, content } = req.body;

  if (!dsId || !userIdx || !content?.trim()) {
    return res.status(400).json({ message: "필수 정보 누락" });
  }

  try {
    const [result] = await promisePool.query(
      `
            INSERT INTO discussion_comment 
            (dc_ds_id, dc_u_id, dc_content)
            VALUES (?, ?, ?)
            `,
      [dsId, userIdx, content]
    );

    return res.json({ success: true, id: result.insertId });
  } catch (err) {
    console.error("댓글 생성 실패:", err);
    return res.status(500).json({ message: "댓글 생성 실패" });
  }
};

//홈화면의 토론수 가져오기
exports.getHotDiscussions = async (req, res) => {
  try {
    const sql = `
      SELECT
        ds.ds_idx,
        ds.ds_title,

        ml.m_title,
        ml.m_author,
        ml.m_cover,

        COUNT(DISTINCT dc.dc_id) AS comment_count,
        COUNT(DISTINCT dp.dp_u_id) AS participant_count

      FROM discussion_set ds
      LEFT JOIN mylibrary ml
        ON ml.m_isbn = ds.ds_isbn
      LEFT JOIN discussion_comment dc
        ON dc.dc_ds_id = ds.ds_idx
      LEFT JOIN discussion_pick dp
        ON dp.dp_ds_id = ds.ds_idx

      GROUP BY
        ds.ds_idx,
        ds.ds_title,
        ml.m_title,
        ml.m_author,
        ml.m_cover

      ORDER BY ds.ds_created_at ASC
      LIMIT 3
    `;

    const [rows] = await promisePool.query(sql);

    return res.json({
      ok: true,
      discussions: rows
    });
  } catch (err) {
    console.error('[home hot discussions]', err);
    return res.status(500).json({ ok: false });
  }
};