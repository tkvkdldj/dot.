//자유 피드
const { promisePool } = require("../config/db");
const sanitizeInput = require("../utils/sanitizeInput");
const { normalizeProfile } = require("../utils/normalize");

// 시간 포맷 유틸
function formatAgo(minutesAgo) {
    if (minutesAgo < 60) return `${minutesAgo}분 전`;
    if (minutesAgo < 1440) return `${Math.floor(minutesAgo / 60)}시간 전`;
    return `${Math.floor(minutesAgo / 1440)}일 전`;
}

// 게시글 등록
exports.createFreePost = async (req, res) => {
    const cleanBody = sanitizeInput(req.body);

    const { fp_u_id, fp_category, fp_title, fp_blocks, fp_plaintext } = cleanBody;

    if (!fp_u_id || !fp_category || !fp_title || !fp_blocks) {
        return res.status(400).json({ message: "필수 데이터가 누락되었습니다." });
    }

    try {
        const sql = `
            INSERT INTO free_post
            (fp_u_id, fp_category, fp_title, fp_blocks, fp_plaintext)
            VALUES (?, ?, ?, ?, ?)
        `;

        const [result] = await promisePool.query(sql, [
            fp_u_id,
            fp_category,
            fp_title,
            JSON.stringify(fp_blocks),
            fp_plaintext || null
        ]);

        return res.status(200).json({
            message: "게시글 등록 성공",
            fp_id: result.insertId
        });
    } catch (error) {
        console.error("게시글 등록 실패:", error);
        return res.status(500).json({ message: "서버 오류" });
    }
};


// 자유 피드 목록 조회
exports.getFreePost = async (req, res) => {
    const { sort = "latest", subject = "전체", writer = "전체", period = "전체", userId } = req.query;

    try {
        const params = [];
        let whereClause = "WHERE 1=1";

        if (subject !== "전체") {
            whereClause += " AND fp.fp_category = ?";
            params.push(subject);
        }

        switch (period) {
            case "today":
                whereClause += " AND DATE(fp.fp_created_at) = CURDATE()";
                break;
            case "week":
                whereClause += " AND fp.fp_created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)";
                break;
            case "month":
                whereClause += " AND fp.fp_created_at >= DATE_SUB(NOW(), INTERVAL 1 MONTH)";
                break;
            case "year":
                whereClause += " AND fp.fp_created_at >= DATE_SUB(NOW(), INTERVAL 1 YEAR)";
                break;
            default:
                break;
        }

        if (writer === "follower") {
            // 나를 팔로우하는 사람
            whereClause += `
                AND fp.fp_u_id IN (
                    SELECT follower_id FROM follows WHERE followee_id = ?
                )
            `;
            params.push(userId);
        } else if (writer === "following") {
            // 내가 팔로잉하는 사람
            whereClause += `
                AND fp.fp_u_id IN (
                    SELECT followee_id FROM follows WHERE follower_id = ?
                )
            `;
            params.push(userId);
        }

   
        let orderBy = "fp.fp_created_at DESC"; 
        if (sort === "popular") orderBy = "fp.view_count DESC";

      
        const query = `
            SELECT
                fp.fp_id AS id,
                fp.fp_title AS title,
                fp.fp_category AS keyword,
                fp.fp_plaintext AS text,
                fp.like_count AS heart,
                fp.comment_count AS comment,
                fp.view_count AS hits,
                TIMESTAMPDIFF(MINUTE, fp.fp_created_at, NOW()) AS time,
                du.u_profile AS profileUri,
                du.u_nicknm AS nickname,
                du.u_custom_id AS userId,
                COALESCE(
                    (
                        SELECT JSON_ARRAYAGG(JSON_UNQUOTE(JSON_EXTRACT(book_item, '$.data.cover')))
                        FROM JSON_TABLE(
                            fp.fp_blocks,
                            '$[*]' COLUMNS (book_item JSON PATH '$')
                        ) AS jt
                        WHERE JSON_EXTRACT(book_item, '$.type') = 'book'
                    ),
                    JSON_ARRAY()
                ) AS imageUrls
            FROM free_post fp
            JOIN dotusers du ON fp.fp_u_id = du.u_idx
            ${whereClause}
            ORDER BY ${orderBy}
            LIMIT 100;
        `;

        const [rows] = await promisePool.query(query, params);

        const posts = rows.map((r) => {
            let imageUrls = [];

            if (r.imageUrls) {
                try {
                    if (typeof r.imageUrls === "string") {
                        if (r.imageUrls.trim().startsWith("[")) {
                            imageUrls = JSON.parse(r.imageUrls);
                        } else {
                            imageUrls = r.imageUrls.split(",").map(s => s.trim());
                        }
                    } else if (Array.isArray(r.imageUrls)) {
                        // 이미 JSON 배열일 경우
                        imageUrls = r.imageUrls;
                    }
                } catch (err) {
                    console.warn("imageUrls 파싱 오류:", err.message);
                    imageUrls = [];
                }
            }

            return {
                id: r.id,
                profileUri: normalizeProfile(r.profileUri),
                nickname: r.nickname,
                userId: r.userId,
                title: r.title,
                keyword: r.keyword,
                text: r.text,
                heart: r.heart,
                comment: r.comment,
                hits: r.hits,
                time:
                    r.time < 60
                        ? `${r.time}분 전`
                        : r.time < 1440
                            ? `${Math.floor(r.time / 60)}시간 전`
                            : `${Math.floor(r.time / 1440)}일 전`,
                imageUrls,
            };
        });

        res.json({ success: true, posts });
    } catch (err) {
        console.error("[GET /free-posts] Error:", err);
        res.status(500).json({
            success: false,
            message: "서버 오류",
            error: err.message,
        });
    }
};

// comment의 likes는 총 좋아요수, liked는 사용자 기준 눌렀는지 여부
exports.getFreePostDetail = async (req, res) => {
    const { userIdx, postId } = req.params;

    try {
        const [postRows] = await promisePool.query(
            `
      SELECT 
        fp.fp_id AS id,
        fp.fp_u_id AS userIdx,
        u.u_custom_id AS userId,
        u.u_nicknm AS nickname,
        u.u_profile AS profileUri,
        fp.fp_category AS category,
        fp.fp_title AS title,
        fp.fp_blocks AS blocks,
        fp.like_count,
        fp.comment_count,
        fp.view_count,
        fp.fp_created_at AS createdAt,
        TIMESTAMPDIFF(MINUTE, fp.fp_created_at, NOW()) AS minutesAgo,
        IF(g.fg_u_id IS NOT NULL, TRUE, FALSE) AS liked
      FROM free_post fp
      JOIN dotusers u ON fp.fp_u_id = u.u_idx
      LEFT JOIN free_good g ON fp.fp_id = g.fg_fp_id AND g.fg_u_id = ?
      WHERE fp.fp_id = ?
      `,
            [userIdx, postId]
        );

        if (postRows.length === 0)
            return res.status(404).json({ message: "게시물을 찾을 수 없습니다." });

        const post = postRows[0];


        post.profileUri = normalizeProfile(post.profileUri);

        // 이미 JSON이면 파싱하지 않기
        if (typeof post.blocks === "string") {
            try {
                post.blocks = JSON.parse(post.blocks);
            } catch (e) {
                console.error("blocks 파싱 실패:", e);
            }
        }

       
        if (post.minutesAgo < 60) {
            post.time = `${post.minutesAgo}분 전`;
        } else if (post.minutesAgo < 1440) {
            post.time = `${Math.floor(post.minutesAgo / 60)}시간 전`;
        } else {
            post.time = `${Math.floor(post.minutesAgo / 1440)}일 전`;
        }

        const [commentRows] = await promisePool.query(
            `
      SELECT 
        c.fc_id AS id,
        c.fc_fp_id AS postId,
        c.fc_u_id AS userIdx,
        u.u_custom_id AS userId,
        u.u_nicknm AS author,
        u.u_profile AS profileUri,
        c.fc_content AS content,
        c.fc_like_count AS likes,
        c.fc_created_at AS createdAt,
        c.parent_fc_id AS parentId,
        p.fc_custom_id AS mentionTarget,
        TIMESTAMPDIFF(MINUTE, c.fc_created_at, NOW()) AS minutesAgo,
        IF(g.fcg_u_id IS NOT NULL, TRUE, FALSE) AS liked
      FROM free_comment c
      JOIN dotusers u ON c.fc_u_id = u.u_idx
      LEFT JOIN free_comment p ON c.parent_fc_id = p.fc_id 
      LEFT JOIN free_comment_good g ON g.fcg_fc_id = c.fc_id AND g.fcg_u_id = ?
      WHERE c.fc_fp_id = ?
      ORDER BY c.fc_created_at ASC
      `,
            [userIdx, postId]
        );

    
        commentRows.forEach((c) => {
            c.time = formatAgo(c.minutesAgo);
            delete c.minutesAgo;
            c.profileUri = normalizeProfile(c.profileUri);
        });

        const commentsMap = {};
        const topLevel = [];

        commentRows.forEach((c) => {
            c.replies = [];
            commentsMap[c.id] = c;
        });

        commentRows.forEach((c) => {
            if (c.parentId) {
                if (commentsMap[c.parentId]) {
                    commentsMap[c.parentId].replies.push(c);
                }
            } else {
                topLevel.push(c);
            }
        });

        res.json({
            post,
            comments: topLevel,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "서버 오류", error: err.message });
    }
};

//댓글 등록
exports.createFreeComment = async (req, res) => {
    const cleanBody = sanitizeInput(req.body);

    const { postId, text, parentId, userIdx } = cleanBody;

    try {
        const [userRows] = await promisePool.query(
            "SELECT u_custom_id, u_nicknm FROM dotusers WHERE u_idx = ?",
            [userIdx]
        );
        if (!userRows.length)
            return res.status(404).json({ message: "사용자 없음" });

        const customId = userRows[0].u_custom_id;

        const [result] = await promisePool.query(
            `
      INSERT INTO free_comment (fc_fp_id, fc_u_id, fc_custom_id, parent_fc_id, fc_content)
      VALUES (?, ?, ?, ?, ?)
      `,
            [postId, userIdx, customId, parentId || null, text]
        );

    
        await promisePool.query(
            `UPDATE free_post SET comment_count = comment_count + 1 WHERE fp_id = ?`,
            [postId]
        );

        const [newCommentRows] = await promisePool.query(
            `
      SELECT c.fc_id AS id, u.u_custom_id AS userId, u.u_nicknm AS author, u.u_profile AS profileUri, 
             c.fc_content AS content, c.fc_like_count AS likes, c.fc_created_at AS createdAt, c.parent_fc_id AS parentId
      FROM free_comment c
      JOIN dotusers u ON c.fc_u_id = u.u_idx
      WHERE c.fc_id = ?
      `,
            [result.insertId]
        );

        const raw = newCommentRows[0];

        const normalized = {
            ...raw,
            profileUri: normalizeProfile(raw.profileUri),
        };

        res.json({ ...normalized, replies: [] });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "댓글 등록 실패", error: err.message });
    }
};

//추후 각 댓글의 좋아요 개수를 모아볼 필요가 있다면 free_comment에도 업데이트 로직 추가
exports.likeFreeComment = async (req, res) => {
    const commentId = req.params.id;
    const { userIdx } = req.body;

    try {
        const [rows] = await promisePool.query(
            `SELECT * FROM free_comment_good WHERE fcg_fc_id = ? AND fcg_u_id = ?`,
            [commentId, userIdx]
        );

        if (rows.length > 0) {
            await promisePool.query(
                `DELETE FROM free_comment_good WHERE fcg_fc_id = ? AND fcg_u_id = ?`,
                [commentId, userIdx]
            );

            await promisePool.query(
                `UPDATE free_comment SET fc_like_count = fc_like_count - 1 WHERE fc_id = ?`,
                [commentId]
            );

            return res.json({ liked: false });
        } else {
            await promisePool.query(
                `INSERT INTO free_comment_good (fcg_fc_id, fcg_u_id) VALUES (?, ?)`,
                [commentId, userIdx]
            );

            await promisePool.query(
                `UPDATE free_comment SET fc_like_count = fc_like_count + 1 WHERE fc_id = ?`,
                [commentId]
            );

            return res.json({ liked: true });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "좋아요 처리 실패", error: err.message });
    }
};

//댓글 삭제
exports.deleteFreeComment = async (req, res) => {
    const { commentId, userId } = req.params;

    try {
        const [rows] = await promisePool.query(
            "SELECT fc_fp_id, fc_u_id FROM free_comment WHERE fc_id = ?",
            [commentId]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: "댓글을 찾을 수 없습니다." });
        }

        const { fc_fp_id: postId, fc_u_id } = rows[0];

        if (fc_u_id !== Number(userId)) {
            return res.status(403).json({ message: "본인 댓글만 삭제할 수 있습니다." });
        }

        await promisePool.query("DELETE FROM free_comment WHERE fc_id = ?", [commentId]);

        await promisePool.query(
            "UPDATE free_post SET comment_count = GREATEST(comment_count - 1, 0) WHERE fp_id = ?",
            [postId]
        );

        res.status(200).json({ message: "댓글이 성공적으로 삭제되었습니다." });
    } catch (error) {
        console.error("댓글 삭제 오류:", error);
        res.status(500).json({
            message: "서버 오류",
            error: error.message,
        });
    }
};

//조회수 1 증가시키는 역할 (화면 진입 시에만 호출)
exports.updateFreeView = async (req, res) => {
    const { postId } = req.params;

    try {
        const [result] = await promisePool.query(
            `
      UPDATE free_post 
      SET view_count = view_count + 1 
      WHERE fp_id = ?
      `,
            [postId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "게시물을 찾을 수 없습니다." });
        }

        res.json({ message: "조회수 증가 성공" });
    } catch (error) {
        console.error("조회수 증가 오류:", error);
        res.status(500).json({
            message: "서버 오류: 조회수 증가 실패",
            error: error.message,
        });
    }
};

//게시글 좋아요
exports.likeFreePost = async (req, res) => {
    const { postId } = req.params;
    const { userIdx } = req.body;

    try {
        const [exists] = await promisePool.query(
            "SELECT * FROM free_good WHERE fg_fp_id = ? AND fg_u_id = ?",
            [postId, userIdx]
        );

        if (exists.length > 0) {
            await promisePool.query(
                "DELETE FROM free_good WHERE fg_fp_id = ? AND fg_u_id = ?",
                [postId, userIdx]
            );

            await promisePool.query(
                "UPDATE free_post SET like_count = like_count - 1 WHERE fp_id = ?",
                [postId]
            );

            return res.json({ liked: false });
        } else {
            await promisePool.query(
                "INSERT INTO free_good (fg_fp_id, fg_u_id) VALUES (?, ?)",
                [postId, userIdx]
            );

            await promisePool.query(
                "UPDATE free_post SET like_count = like_count + 1 WHERE fp_id = ?",
                [postId]
            );

            return res.json({ liked: true });
        }
    } catch (error) {
        console.error("게시글 좋아요 오류:", error);
        res.status(500).json({
            message: "좋아요 처리 실패",
            error: error.message,
        });
    }
};