//타이머 도중 : 메모, 사전
const { promisePool } = require('../config/db');
const sanitizeInput = require("../utils/sanitizeInput");

//메모 가져오기
exports.getReadingMemos = async (req, res) => {
  try {
    const { m_idx } = req.params;
    if (!m_idx) {
      return res.status(400).json({ message: "m_idx is required" });
    }

    const [rows] = await promisePool.query(
      `SELECT rm_id, rm_quote, rm_memo, 
              DATE_FORMAT(rm_created_at, '%Y.%m.%d %H:%i') AS time
       FROM reading_memo
       WHERE rm_m_id = ?
       ORDER BY rm_created_at DESC`,
      [m_idx]
    );

    res.json(rows);
  } catch (error) {
    console.error("Error fetching memos:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

//메모 저장
exports.createReadingMemo = async (req, res) => {
  const body = sanitizeInput(req.body);
  const { userId, bookId, quoteText, feelText } = body;

  if (!userId || !bookId || !quoteText || !feelText) {
    return res.status(400).json({ message: "필수값 누락" });
  }

  try {
    await promisePool.query(
      `
      INSERT INTO reading_memo
        (rm_u_id, rm_m_id, rm_quote, rm_memo)
      VALUES (?, ?, ?, ?)
      `,
      [userId, bookId, quoteText, feelText]
    );

    return res.status(201).json({ success: true });
  } catch (err) {
    console.error("createReadingMemo error:", err);
    return res.status(500).json({ message: "server error" });
  }
};