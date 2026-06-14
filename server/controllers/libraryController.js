const {pool, promisePool} = require('../config/db');

//내 서재 가져오기
exports.getUserLibrary = (req, res) => {
  const userIdx = req.query.u_idx;

  if (!userIdx) {
    return res.status(400).json({ message: '사용자 ID가 누락되었습니다.' });
  }

  const sql = `
    SELECT
      m_idx,
      m_isbn,
      m_title,
      m_author,
      m_cover
    FROM mylibrary
    WHERE m_u_idx = ?
    ORDER BY m_created_at DESC
    LIMIT 7
  `;

  pool.query(sql, [userIdx], (err, results) => {
    if (err) {
      console.error('DB 오류:', err);
      return res.status(500).json({ message: '서버 오류' });
    }

    res.json({ books: results });
  });
};

//내 서재 넣기
exports.addToLibrary = async (req, res) => {
  const { m_u_idx, m_isbn, m_title, m_author, m_publisher, m_page, m_cover } = req.body;

  if (!m_u_idx || !m_isbn) {
    return res.status(400).json({ ok: false, message: "필수 값 누락" });
  }

  try {
    const [existRows] = await promisePool.query(
      "SELECT m_idx FROM mylibrary WHERE m_u_idx = ? AND m_isbn = ?",
      [m_u_idx, m_isbn]
    );

    if (existRows.length > 0) {
      return res.json({ ok: false, message: "이미 내 서재에 존재합니다." });
    }

    const [result] = await promisePool.query(
      `INSERT INTO mylibrary 
        (m_u_idx, m_isbn, m_title, m_author, m_publisher, m_page, m_cover)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [m_u_idx, m_isbn, m_title, m_author, m_publisher, m_page, m_cover]
    );

    return res.json({ ok: true, data: { m_idx: result.insertId } });
  } catch (err) {
    console.error("addToLibrary error:", err);
    return res.status(500).json({ ok: false, message: "DB 에러" });
  }
};

//내 서재 속 특정 책 정보 가져오기
exports.getBookByIdx = async (req, res) => {
    const { idx } = req.params;

    try {
        const [rows] = await promisePool.query(
            'SELECT m_idx, m_title, m_author, m_publisher, m_page, m_cover FROM mylibrary WHERE m_idx = ?',
            [idx]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: '해당 도서를 찾을 수 없습니다.' });
        }

        res.json(rows[0]);
    } catch (error) {
        console.error('DB 조회 실패:', error);
        res.status(500).json({ message: '서버 오류' });
    }
};

// 내 서재 책과 각각의 진도율
exports.getUserCurrentLibrary = async (req, res) => {
  try {
    const { userId } = req.params;

    const [rows] = await promisePool.query(
      `
      SELECT 
        m.m_idx,
        m.m_title,
        m.m_author,
        m.m_page AS total_pages,
        m.m_cover,
        COALESCE(rl.r_pages, 0) AS pages_read,
        CASE 
          WHEN m.m_page > 0 THEN COALESCE(rl.r_pages, 0) / m.m_page
          ELSE 0
        END AS progress_ratio
      FROM mylibrary m
      LEFT JOIN (
        SELECT r1.r_m_idx, r1.r_pages
        FROM reading_logs r1
        JOIN (
          SELECT r_m_idx, MAX(r_created_at) AS max_date
          FROM reading_logs
          WHERE r_u_idx = ?
          GROUP BY r_m_idx
        ) latest 
          ON r1.r_m_idx = latest.r_m_idx
         AND r1.r_created_at = latest.max_date
        WHERE r1.r_u_idx = ?
      ) rl
        ON m.m_idx = rl.r_m_idx
      WHERE m.m_u_idx = ?
      ORDER BY m.m_created_at DESC
      `,
      [userId, userId, userId]
    );

    return res.status(200).json({
      total: rows.length,
      books: rows
    });
  } catch (err) {
    console.error("getUserLibrary error:", err);
    return res.status(500).json({ message: "서재 정보를 불러오는 중 오류 발생" });
  }
};