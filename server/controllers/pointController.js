//포인트 관련
const { promisePool } = require('../config/db');

exports.getUserPoints = async (req, res) => {
  const userIdx = Number(req.params.userIdx);

  try {
    if (!userIdx) {
      return res.status(400).json({ ok: false, error: "Invalid userIdx" });
    }

    // 총 포인트 조회
    const [sumRows] = await promisePool.query(
      `
      SELECT ps_current 
      FROM point_sum
      WHERE ps_u_id = ?
      `,
      [userIdx]
    );

    const currentPoint = sumRows.length > 0 ? sumRows[0].ps_current : 0;

    // 포인트 내역 조회
    const [detailRows] = await promisePool.query(
      `
      SELECT 
        pd_id AS id,
        pd_type AS type,
        pd_event AS detail,
        pd_point AS point,
        pd_created_at AS createdAt
      FROM point_detail
      WHERE pd_u_id = ?
      ORDER BY pd_created_at DESC
      `,
      [userIdx]
    );

    const formattedHistory = detailRows.map(r => {
      const date = new Date(r.createdAt);
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");

      return {
        id: r.id,
        date: `${month}.${day}`, 
        type: r.type,           
        point: r.point,         
        detail: r.detail
      };
    });

    return res.json({
      ok: true,
      current: currentPoint,
      history: formattedHistory
    });

  } catch (err) {
    console.error("getUserPoints error:", err);
    return res.status(500).json({ ok: false, error: "Server error" });
  }
};