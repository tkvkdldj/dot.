//릴레이
const { pool, promisePool } = require('../config/db');
const sanitizeInput = require("../utils/sanitizeInput");
const { normalizeProfile } = require("../utils/normalize");

// 릴레이 생성
exports.createRelay = async (req, res) => {
    const cleanBody = sanitizeInput(req.body);

    const {
        rs_u_id,
        rs_title,

        rs_content,
        rs_ai_content,
        rs_last_content,

        rs_visibility,
    } = cleanBody;

    if (!rs_u_id || !rs_title || !rs_content || !rs_last_content || !rs_visibility) {
        return res.status(400).json({ message: "필수 항목 누락" });
    }

    const connection = await promisePool.getConnection();

    try {
        await connection.beginTransaction();

        const insertRelaySql = `
      INSERT INTO relay_set (
        rs_u_id,
        rs_title,
        rs_content,
        rs_ai_content,
        rs_last_content,
        rs_visibility
      )
      VALUES (?, ?, ?, ?, ?, ?)
    `;

        const [relayResult] = await connection.query(insertRelaySql, [
            rs_u_id,
            rs_title,
            rs_content,
            rs_ai_content ?? null,
            rs_last_content,
            rs_visibility,
        ]);

        const relayId = relayResult.insertId;

        const POINT_VALUE = 6;
        const EVENT_NAME = "릴레이 개설";
       
        await connection.query(
            `
      INSERT INTO point_detail (pd_u_id, pd_type, pd_event, pd_point)
      VALUES (?, '적립', ?, ?)
      `,
            [rs_u_id, EVENT_NAME, POINT_VALUE]
        );

        const [updateResult] = await connection.query(
            `
      UPDATE point_sum
      SET ps_current = ps_current + ?
      WHERE ps_u_id = ?
      `,
            [POINT_VALUE, rs_u_id]
        );

        if (updateResult.affectedRows === 0) {
            await connection.rollback();
            return res.status(500).json({
                message: "포인트 합계 업데이트 실패 (point_sum row 없음)",
            });
        }

        await connection.commit();

        return res.status(200).json({
            message: "릴레이 개설 성공",
            relay_id: relayId,
            point: POINT_VALUE,
        });
    } catch (err) {
        console.error("릴레이 개설 중 DB 오류:", err);
        await connection.rollback();
        res.status(500).json({ message: "서버 내부 오류" });
    } finally {
        connection.release();
    }
};

// 릴레이 리스트
exports.getRelayList = async (req, res) => {
    try {
        const [relays] = await promisePool.query(`
            SELECT 
                rs.rs_id AS relayId,
                rs.rs_u_id AS userIdx,
                u.u_profile AS profileUri,
                u.u_nicknm AS nickname,
                u.u_custom_id AS userId,
                rs.rs_title AS relayTitle,
                rs.rs_content AS relayContent,
                rs.rs_ai_content as aiContent,
                rs.rs_last_content as lastContent,
                rs.rs_created_at AS createdAt
            FROM relay_set AS rs
            JOIN dotusers AS u ON rs.rs_u_id = u.u_idx
            ORDER BY rs.rs_created_at DESC;
        `);

        const normalizedRelays = relays.map(r => ({
            ...r,
            profileUri: normalizeProfile(r.profileUri),
        }));

        const relayIds = normalizedRelays.map(r => r.relayId);
        let joinMap = {};

        if (relayIds.length > 0) {
            const [joins] = await promisePool.query(`
                SELECT 
                    rj.rj_rs_id AS relayId,
                    rj.rj_u_id AS userIdx,
                    du.u_profile AS joinProfileUri
                FROM relay_join AS rj
                JOIN dotusers AS du ON rj.rj_u_id = du.u_idx
                WHERE rj.rj_rs_id IN (?)
            `, [relayIds]);

            joinMap = joins.reduce((acc, row) => {
                if (!acc[row.relayId]) acc[row.relayId] = [];
                acc[row.relayId].push({
                    userIdx: row.userIdx,
                    joinProfileUri: normalizeProfile(row.joinProfileUri),
                });
                return acc;
            }, {});
        }

        const relayList = normalizedRelays.map(relay => ({
            ...relay,
            relayJoin: joinMap[relay.relayId] || [],
            isCurrentUserJoin: false
        }));

        res.status(200).json(relayList);

    } catch (err) {
        console.error("릴레이 리스트 불러오기 실패:", err);
        res.status(500).json({ message: "서버 내부 오류" });
    }
};

//릴레이별 답글 리스트
exports.getJoinList = async (req, res) => {
    const { relayId } = req.params;

    try {
        const [rows] = await promisePool.query(
            `
            SELECT 
                rj.rj_id AS joinId,
                rj.rj_rs_id AS relayId,
                rj.rj_u_id AS userIdx,
                rj.rj_order_no AS orderNo,
                rj.rj_content AS text,
                rj.rj_ai_content AS aiText,
                rj.rj_last_content AS lastText,
                rj.rj_created_at AS createdAt,
                du.u_nicknm AS nickname,
                du.u_custom_id AS userId,
                du.u_profile AS profileUri
            FROM relay_join rj
            JOIN dotusers du ON rj.rj_u_id = du.u_idx
            WHERE rj.rj_rs_id = ?
            ORDER BY rj.rj_order_no ASC;
            `,
            [relayId]
        );

        if (rows.length === 0) {
            return res.status(200).json({
                message: "No replies found for this relay.",
                data: [],
            });
        }

        const normalized = rows.map(r => ({
            ...r,
            profileUri: normalizeProfile(r.profileUri),
        }));

        res.status(200).json(normalized);
    } catch (err) {
        console.error("Error fetching relay detail:", err);
        res.status(500).json({ message: "Server error" });
    }
};

//릴레이 답글 등록
exports.joinRelayReply = async (req, res) => {
    const cleanBody = sanitizeInput(req.body);

    const {
        rj_rs_id,
        rj_u_id,

        rj_content,
        rj_ai_content,
        rj_last_content,
    } = cleanBody;

    if (!rj_rs_id || !rj_u_id || !rj_content || !rj_last_content) {
        return res.status(400).json({ message: "필수 필드 누락" });
    }

    try {
        const [lastRow] = await promisePool.query(
            `
      SELECT MAX(rj_order_no) AS maxOrder
      FROM relay_join
      WHERE rj_rs_id = ?
      `,
            [rj_rs_id]
        );

        const nextOrder = (lastRow[0]?.maxOrder || 0) + 1;

        const [result] = await promisePool.query(
            `
      INSERT INTO relay_join (
        rj_rs_id,
        rj_u_id,
        rj_order_no,
        rj_content,
        rj_ai_content,
        rj_last_content
      )
      VALUES (?, ?, ?, ?, ?, ?)
      `,
            [
                rj_rs_id,
                rj_u_id,
                nextOrder,
                rj_content,
                rj_ai_content ?? null,
                rj_last_content,
            ]
        );

        res.status(200).json({
            message: "릴레이 답글 등록 성공",
            insertedId: result.insertId,
            rj_order_no: nextOrder,
        });
    } catch (err) {
        console.error("릴레이 답글 등록 실패:", err);
        res.status(500).json({ message: "서버 오류" });
    }
};