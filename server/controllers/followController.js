const { promisePool } = require('../config/db');
const { normalizeProfile } = require('../utils/normalize');


function parseCursor(cursor) {
  if (!cursor) return null;
  const [iso, idStr] = String(cursor).split(',');
  const createdAt = new Date(iso);
  const fid = Number(idStr);
  if (Number.isNaN(createdAt.getTime()) || Number.isNaN(fid)) return null;
  return { createdAt, fid };
}

// 내가 팔로우 중 (A -> B)
exports.getFollowing = async (req, res, next) => {
  try {
    const A = Number(req.params.userId);
    if (!A) return res.status(400).json({ ok: false, error: 'Invalid userId' });

    const limit = Math.min(Number(req.query.limit) || 30, 100);
    const cursor = parseCursor(req.query.cursor);

    let whereCursor = '';
    const cursorParams = [];
    if (cursor) {
      whereCursor = ' AND (f.f_created_at < ? OR (f.f_created_at = ? AND f.f_id < ?))';
      cursorParams.push(cursor.createdAt, cursor.createdAt, cursor.fid);
    }

    const sql = `
      SELECT
        u.u_idx        AS user_id,
        u.u_custom_id  AS username,
        u.u_nicknm     AS nicknm,
        u.u_profile    AS avatar_url,
        f.f_id         AS my_follow_id,
        f.f_created_at AS created_at,
        EXISTS(
          SELECT 1 FROM follows f2
          WHERE f2.follower_id = u.u_idx AND f2.followee_id = ?
        ) AS they_follow
      FROM follows f
      JOIN dotusers u ON u.u_idx = f.followee_id
      WHERE f.follower_id = ? ${whereCursor}
      ORDER BY f.f_created_at DESC, f.f_id DESC
      LIMIT ?
    `;

    const params = [A, A, ...cursorParams, limit + 1];
    const [rows] = await promisePool.query(sql, params);

    let nextCursor = null;
    let list = rows;
    if (rows.length > limit) {
      list = rows.slice(0, limit);
      const last = list[list.length - 1];
      nextCursor = `${new Date(last.created_at).toISOString()},${last.my_follow_id}`;
    }

    const data = list.map(r => ({
      user: {
        id: r.user_id,
        username: r.username,
        nicknm: r.nicknm,
        avatarUrl: normalizeProfile(r.avatar_url),
      },
      relation: {
        i_follow: true,
        they_follow: !!r.they_follow,
        my_follow_id: r.my_follow_id,
        their_follow_id: null,
      },
    }));

    res.json({ ok: true, data, nextCursor });
  } catch (err) {
    next(err);
  }
};

// 나를 팔로우 (B -> A)
exports.getFollowers = async (req, res, next) => {
  try {
    const A = Number(req.params.userId);
    if (!A) return res.status(400).json({ ok: false, error: 'Invalid userId' });

    const limit = Math.min(Number(req.query.limit) || 30, 100);
    const cursor = parseCursor(req.query.cursor);

    let whereCursor = '';
    const cursorParams = [];
    if (cursor) {
      whereCursor = ' AND (f.f_created_at < ? OR (f.f_created_at = ? AND f.f_id < ?))';
      cursorParams.push(cursor.createdAt, cursor.createdAt, cursor.fid);
    }

    const sql = `
      SELECT
        u.u_idx        AS user_id,
        u.u_custom_id  AS username,
        u.u_nicknm     AS nicknm,
        u.u_profile    AS avatar_url,
        f.f_id         AS their_follow_id,
        f.f_created_at AS created_at,
        EXISTS(
          SELECT 1 FROM follows f2
          WHERE f2.follower_id = ? AND f2.followee_id = u.u_idx
        ) AS i_follow,
        (
          SELECT f2.f_id
          FROM follows f2
          WHERE f2.follower_id = ? AND f2.followee_id = u.u_idx
          LIMIT 1
        ) AS my_follow_id
      FROM follows f
      JOIN dotusers u ON u.u_idx = f.follower_id
      WHERE f.followee_id = ? ${whereCursor}
      ORDER BY f.f_created_at DESC, f.f_id DESC
      LIMIT ?
    `;

    const params = [A, A, A, ...cursorParams, limit + 1];
    const [rows] = await promisePool.query(sql, params);

    let nextCursor = null;
    let list = rows;
    if (rows.length > limit) {
      list = rows.slice(0, limit);
      const last = list[list.length - 1];
      nextCursor = `${new Date(last.created_at).toISOString()},${last.their_follow_id}`;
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
        they_follow: true,
        my_follow_id: r.my_follow_id || null,
        their_follow_id: r.their_follow_id,
      },
    }));

    res.json({ ok: true, data, nextCursor });
  } catch (err) {
    next(err);
  }
};

// 팔로우 생성 (A -> target)
exports.createFollow = async (req, res, next) => {
  try {
    const A = Number(req.body.meId);
    const targetId = Number(req.body.targetUserId);
    if (!A || !targetId) return res.status(400).json({ ok: false, error: 'Invalid body' });
    if (A === targetId) return res.status(400).json({ ok: false, error: 'Cannot follow yourself' });

    const conn = await promisePool.getConnection();
    try {
      await conn.beginTransaction();

      const [result] = await conn.query(
        'INSERT IGNORE INTO follows (follower_id, followee_id) VALUES (?, ?)',
        [A, targetId]
      );

      let followId = result.insertId || null;
      if (!followId) {
        const [rows] = await conn.query(
          'SELECT f_id FROM follows WHERE follower_id = ? AND followee_id = ? LIMIT 1',
          [A, targetId]
        );
        if (rows.length) followId = rows[0].f_id;
      }

      await conn.commit();
      res.status(201).json({ ok: true, id: followId });
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  } catch (err) {
    next(err);
  }
};

// 언팔로우
exports.deleteFollowById = async (req, res, next) => {
  try {
    const followId = Number(req.params.followId);
    if (!followId) return res.status(400).json({ ok: false, error: 'Invalid followId' });

    const [result] = await promisePool.query('DELETE FROM follows WHERE f_id = ?', [followId]);

    return res.status(204).send();
  } catch (err) {
    next(err);
  }
};
