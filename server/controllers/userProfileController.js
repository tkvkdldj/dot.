//프로필 데이터
const { promisePool } = require('../config/db');
const { normalizeProfile } = require("../utils/normalize");

//마이페이지 프로필
exports.getUserProfile = async (req, res, next) => {
  try {
    const userId = Number(req.params.userId);
    if (!userId) return res.status(400).json({ ok: false, error: 'Invalid userId' });

    const [userRows] = await promisePool.query(
      `
      SELECT
        u.u_idx         AS id,
        u.u_custom_id   AS username,
        u.u_nicknm      AS nicknm,
        u.u_profile     AS avatarUrl,
        u.u_week_time   AS weeklyGoalMinutes,
        (
          SELECT COUNT(*) FROM follows f WHERE f.follower_id = u.u_idx
        ) AS followingCount,
        (
          SELECT COUNT(*) FROM follows f WHERE f.followee_id = u.u_idx
        ) AS followersCount
      FROM dotusers u
      WHERE u.u_idx = ?
      LIMIT 1
      `,
      [userId]
    );

    if (!userRows.length) {
      return res.status(404).json({ ok: false, error: 'User not found' });
    }

    const [kwRows] = await promisePool.query(
      `
      SELECT uk_word AS word
      FROM users_keyword
      WHERE uk_u_id = ?
      ORDER BY uk_created_at DESC, uk_id DESC
      `,
      [userId]
    );

    const profile = userRows[0];
    const keywords = kwRows.map(r => r.word);

    return res.json({
      ok: true,
      data: {
        user: {
          id: profile.id,
          username: profile.username,
          nicknm: profile.nicknm,
          avatarUrl : normalizeProfile(profile.avatarUrl),
        },
        stats: {
          following: Number(profile.followingCount) || 0,
          followers: Number(profile.followersCount) || 0,
        },
        weeklyGoalMinutes: Number(profile.weeklyGoalMinutes) || 0,
        keywords,
      },
    });
  } catch (err) {
    next(err);
  }
};

// 특정 사용자 미니 프로필 조회(사진, 닉네임, 아이디)
exports.getUserMiniProfile = async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    if (!userId) return res.status(400).json({ ok: false, error: 'Invalid userId' });

    const [rows] = await promisePool.query(
      `
      SELECT 
        u_idx,
        u_custom_id,
        u_nicknm,
        u_profile
      FROM dotusers
      WHERE u_idx = ?
      `,
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: '사용자를 찾을 수 없습니다.' });
    }

    const user = rows[0];

    user.u_profile = normalizeProfile(user.u_profile);

    res.json(user);
    
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'DB 조회 실패' });
  }
};

//독서리포트
exports.getUserReport = async (req, res) => {
  const { userId } = req.params;

  try {
    const [[user]] = await promisePool.query(
      `SELECT u_idx, u_nicknm FROM dotusers WHERE u_idx = ?`,
      [userId]
    );

    const [[timeRow]] = await promisePool.query(
      `SELECT IFNULL(SUM(r_duration), 0) AS total_seconds
       FROM reading_logs WHERE r_u_idx = ?`,
      [userId]
    );

    const [[bookRow]] = await promisePool.query(
      `SELECT COUNT(DISTINCT r_m_idx) AS books
       FROM reading_logs WHERE r_u_idx = ?`,
      [userId]
    );

    const [[pageRow]] = await promisePool.query(
      `SELECT r_pages
       FROM reading_logs
       WHERE r_u_idx = ?
       ORDER BY r_created_at DESC, r_idx DESC
       LIMIT 1`,
      [userId]
    );

    const [[postRow]] = await promisePool.query(
      `
      SELECT
        (SELECT COUNT(*) FROM mission_post WHERE p_u_idx = ?) +
        (SELECT COUNT(*) FROM free_post WHERE fp_u_id = ?) AS posts
      `,
      [userId, userId]
    );

    const [[pointRow]] = await promisePool.query(
      `SELECT ps_current FROM point_sum WHERE ps_u_id = ?`,
      [userId]
    );

    res.json({
      user: {
        u_idx: user.u_idx,
        nickname: user.u_nicknm
      },
      time: {
        total_seconds: timeRow.total_seconds
      },
      book: {
        books: bookRow.books,
        pages: pageRow?.r_pages || 0
      },
      feed: {
        posts: postRow.posts
      },
      point: {
        points: pointRow?.ps_current || 0
      }
    });

  } catch (err) {
    console.error("리포트 조회 실패:", err);
    res.status(500).json({ message: "리포트 조회 실패" });
  }
};

//내 서재 가져오기
exports.getMyLibrary = async (req, res) => {
  try {
    const { u_idx } = req.params;

    if (!u_idx) {
      return res.status(400).json({ message: "유저 ID 누락" });
    }

    const [rows] = await promisePool.query(
      `
      SELECT
        m_idx AS id,
        m_title AS title,
        m_author AS author,
        m_publisher AS publisher,
        m_cover AS coverUri
      FROM mylibrary
      WHERE m_u_idx = ?
      ORDER BY m_created_at DESC
      `,
      [u_idx]
    );

    return res.status(200).json(rows);
  } catch (err) {
    console.error("내 서재 조회 실패:", err);
    res.status(500).json({ message: "서버 오류" });
  }
};