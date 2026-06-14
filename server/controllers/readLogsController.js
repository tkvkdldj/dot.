const {pool, promisePool} = require('../config/db');
const sanitizeInput = require("../utils/sanitizeInput");

//독서 기록
exports.createReadLog = async (req, res) => {
  try {
        const cleanBody = sanitizeInput(req.body);
        const { r_u_idx, r_m_idx, r_duration, r_pages, r_review } = cleanBody;

        if (!r_u_idx || !r_m_idx || r_duration === undefined || r_pages === undefined) {
            return res.status(400).json({ message: "필수 정보가 누락되었습니다." });
        }

        const conn = await promisePool.getConnection();
        await conn.beginTransaction();

        const insertLogSql = `
            INSERT INTO reading_logs (r_u_idx, r_m_idx, r_duration, r_pages, r_review)
            VALUES (?, ?, ?, ?, ?)
        `;
        const [logResult] = await conn.query(insertLogSql, [
            r_u_idx,
            r_m_idx,
            r_duration,
            r_pages,
            r_review,
        ]);

        const logId = logResult.insertId;

        const POINT_VALUE = 6;
        const EVENT_TEXT = "기본 읽기 활동";

        const insertDetailSql = `
            INSERT INTO point_detail (pd_u_id, pd_type, pd_event, pd_point)
            VALUES (?, '적립', ?, ?)
        `;
        await conn.query(insertDetailSql, [r_u_idx, EVENT_TEXT, POINT_VALUE]);

        const updateSumSql = `
            UPDATE point_sum
            SET ps_current = ps_current + ?
            WHERE ps_u_id = ?
        `;
        const [updateSumResult] = await conn.query(updateSumSql, [POINT_VALUE, r_u_idx]);

        if (updateSumResult.affectedRows === 0) {
            await conn.query(
                `INSERT INTO point_sum (ps_u_id, ps_current) VALUES (?, ?)`,
                [r_u_idx, POINT_VALUE]
            );
        }

        await conn.commit();
        conn.release();

        return res.status(201).json({
            message: "읽기 로그 저장 및 포인트 지급 완료",
            point: POINT_VALUE,
            insertId: logId,
        });

    } catch (err) {
        console.error("createReadLog error:", err);

        try {
            if (conn) await conn.rollback();
        } catch {}

        return res.status(500).json({
            message: "서버 오류로 인해 저장하지 못했습니다.",
        });
    }
};

exports.getReadingReports = async (req, res) => {
  try {
    const { userIdx, m_idx } = req.params;

    if (!userIdx || !m_idx) {
      return res.status(400).json({ ok: false, error: 'Invalid params' });
    }

    const [bookRows] = await promisePool.query(
      `SELECT m_page 
       FROM mylibrary 
       WHERE m_idx = ? AND m_u_idx = ? 
       LIMIT 1`,
      [m_idx, userIdx]
    );

    if (!bookRows.length) {
      return res.status(404).json({ ok: false, error: 'Book not found in library' });
    }

    const totalPage = Number(bookRows[0].m_page);

    const [logRows] = await promisePool.query(
      `SELECT 
          r_idx AS id,
          r_duration,
          r_pages AS pagesRead,
          r_review AS review,
          DATE_FORMAT(r_created_at, '%Y.%m.%d') AS created_at
       FROM reading_logs
       WHERE r_u_idx = ? AND r_m_idx = ?
       ORDER BY r_created_at DESC, r_idx DESC`,
      [userIdx, m_idx]
    );


    const reports = logRows.map(row => ({
      id: row.id,
      r_duration: row.r_duration,
      pagesRead: row.pagesRead,
      totalPage: totalPage,
      ratio: totalPage > 0 ? (row.pagesRead / totalPage).toFixed(2) : 0,
      review: row.review,
      r_created_at: row.created_at
    }));

    return res.json({ ok: true, data: reports });
  } catch (error) {
    console.error('Error fetching reading reports:', error);
    res.status(500).json({ ok: false, error: 'Internal server error' });
  }
};