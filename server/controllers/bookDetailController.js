//도서 상세페이지 유저 기록
const { promisePool } = require('../config/db');

exports.getBookUserDetail = async (req, res, next) => {
  try {
    const userId = Number(req.params.userId);
    const isbn = String(req.params.isbn);
    if (!userId || !isbn) {
      return res.status(400).json({ ok: false, error: 'Invalid params' });
    }

    const reviewsLimit = Math.min(Number(req.query.reviewsLimit) || 5, 50);
    const reviewsOffset = Math.max(Number(req.query.reviewsOffset) || 0, 0);

    // 내 서재에서 책 찾기
    const [libRows] = await promisePool.query(
      `SELECT m_idx, m_page
       FROM mylibrary
       WHERE m_u_idx = ? AND m_isbn = ?
       LIMIT 1`,
      [userId, isbn]
    );

    if (!libRows.length) {
      return res.json({
        ok: true,
        data: {
          inLibrary: false,
          progress: { ratio: 0, pagesRead: 0, totalPages: null },
          reviews: [],
        },
      });
    }

    const { m_idx, m_page } = libRows[0];

    // 최신 읽은 페이지
    const [latestRows] = await promisePool.query(
      `SELECT r_pages
       FROM reading_logs
       WHERE r_u_idx = ? AND r_m_idx = ?
       ORDER BY r_created_at DESC, r_idx DESC
       LIMIT 1`,
      [userId, m_idx]
    );

    const pagesRead = latestRows.length ? Number(latestRows[0].r_pages) : 0;
    const totalPages = Number(m_page) || 0;
    const ratio = totalPages > 0 ? pagesRead / totalPages : 0;

    // 최신 리뷰 목록
    const [reviewRows] = await promisePool.query(
      `SELECT r_idx, r_review, r_pages, r_created_at
       FROM reading_logs
       WHERE r_u_idx = ? AND r_m_idx = ? AND r_review IS NOT NULL
       ORDER BY r_created_at DESC, r_idx DESC
       LIMIT ? OFFSET ?`,
      [userId, m_idx, reviewsLimit, reviewsOffset]
    );

     // 최신 메모 목록
    const [memoRows] = await promisePool.query(
      `SELECT rm_id, rm_quote, rm_memo, 
              DATE_FORMAT(rm_created_at, '%Y.%m.%d %H:%i') AS created_at
       FROM reading_memo
       WHERE rm_u_id = ? AND rm_m_id = ?
       ORDER BY rm_created_at DESC
       LIMIT ? OFFSET ?`,
      [userId, m_idx, reviewsLimit, reviewsOffset]
    );

    return res.json({
      ok: true,
      data: {
        bookId : m_idx, 
        inLibrary: true,
        progress: {
          ratio,                 
          pagesRead,            
          totalPages,           
        },
        reviews: reviewRows.map(r => ({
          id: r.r_idx,
          review: r.r_review,
          pagesWhenWritten: r.r_pages,
          createdAt: r.r_created_at,
        })),
        memos: memoRows.map(m => ({
          id: m.rm_id,
          memo: m.rm_memo,
          createdAt: m.created_at,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
};
