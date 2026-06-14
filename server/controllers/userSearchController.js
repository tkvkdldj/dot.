//사용자 검색
const { promisePool } = require('../config/db');
const { normalizeProfile } = require("../utils/normalize");

function encodeCursor(nick, id) {
    return Buffer.from(`${nick}|${id}`, 'utf8').toString('base64');
}

function decodeCursor(cursor) {
    try {
        const [nick, idStr] = Buffer.from(String(cursor), 'base64').toString('utf8').split('|');
        const id = Number(idStr);
        if (!nick || Number.isNaN(id)) return null;
        return { nick, id };
    } catch {
        return null;
    }
}

exports.searchUsers = async (req, res, next) => {
    console.log('[users/search] url=', req.url);
    console.log('[users/search] query obj=', req.query);
    console.log('[users/search] q=', req.query.q);

    try {
        const me = Number(req.user?.id ?? req.query.meId ?? 1); // 테스트용 1
        if (!me) return res.status(401).json({ ok: false, error: 'Unauthorized: missing user id' });

        const rawQ = String(req.query.q ?? '').trim(); 
        if (!rawQ) return res.status(400).json({ ok: false, error: 'Query `q` or `query` is required' });

        const limit = Math.min(Number(req.query.limit) || 20, 50);
        const cursor = req.query.cursor ? decodeCursor(req.query.cursor) : null;

        const q = rawQ;

        const sql = `
      SELECT
        u.u_idx       AS user_id,
        u.u_custom_id AS username,
        u.u_nicknm    AS nicknm,
        u.u_profile   AS avatar_url,

        EXISTS(
          SELECT 1 FROM follows f1
          WHERE f1.follower_id = ? AND f1.followee_id = u.u_idx
        ) AS i_follow,

        EXISTS(
          SELECT 1 FROM follows f2
          WHERE f2.follower_id = u.u_idx AND f2.followee_id = ?
        ) AS they_follow,

        (SELECT f1.f_id FROM follows f1
         WHERE f1.follower_id = ? AND f1.followee_id = u.u_idx
         LIMIT 1) AS my_follow_id,

        (SELECT f2.f_id FROM follows f2
         WHERE f2.follower_id = u.u_idx AND f2.followee_id = ?
         LIMIT 1) AS their_follow_id

      FROM dotusers u
      WHERE 1=1
        AND (
          u.u_custom_id LIKE CONCAT('%', ?, '%')
          OR u.u_nicknm LIKE CONCAT('%', ?, '%')
        )
        AND (
          ? IS NULL
          OR (u.u_nicknm > ? OR (u.u_nicknm = ? AND u.u_idx > ?))
        )
      ORDER BY u.u_nicknm ASC, u.u_idx ASC
      LIMIT ?
    `;

        const params = [
            me, me, me, me,   // relation 관련 5개

            q, q,                 // LIKE 2개

            cursor ? 1 : null, 
            cursor ? cursor.nick : null,
            cursor ? cursor.nick : null,
            cursor ? cursor.id : null,

            limit + 1,
        ];

        const [rows] = await promisePool.query(sql, params);

        let nextCursor = null;
        let list = rows;
        if (rows.length > limit) {
            list = rows.slice(0, limit);
            const last = list[list.length - 1];
            nextCursor = encodeCursor(last.nicknm, last.user_id);
        }

        const data = list.map(r => ({
            user: {
                id: r.user_id,
                username: r.username,
                nicknm: r.nicknm,
                avatarUrl: normalizeProfile(r.avatar_url),
            },
            relation: {
                i_follow: !!r.i_follow,
                they_follow: !!r.they_follow,
                my_follow_id: r.my_follow_id || null,
                their_follow_id: r.their_follow_id || null,
            },
        }));

        return res.json({ ok: true, data, nextCursor });
    } catch (err) {
        return next(err);
    }
};