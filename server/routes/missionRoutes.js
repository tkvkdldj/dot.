//미션 글쓰기 저장
const express = require('express');
const router = express.Router();
const { createMissionPost, getMissionPosts, getMissionPostDetail,
    createMissionComment, likeMissionComment, deleteMissionComment,
    updateMissionView, likeMissionPost
 } = require('../controllers/missionController');

// POST -> 미션글 작성
router.post('/', createMissionPost);

// 미션글 조회
router.get('/post', getMissionPosts);

// 미션글 상세
router.get('/:id/detail', getMissionPostDetail);

//미션 피드 댓글 달기
router.post("/comments", createMissionComment);

//미션 피드 댓글 좋아요
router.post("/comments/:id/like", likeMissionComment);

//미션 피드 댓글 삭제
router.delete("/comments/:commentId/:userId", deleteMissionComment);

//미션 피드 조회수 증가
router.post("/post/:postId/view", updateMissionView);

//미션 피드 게시글 좋아요
router.post("/post/:postId/like", likeMissionPost);


module.exports = router;