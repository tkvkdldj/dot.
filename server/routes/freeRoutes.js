//자유 피드
const express = require('express');
const router = express.Router();
const { 
    createFreePost, 
    getFreePost, 
    getFreePostDetail, 
    createFreeComment, 
    likeFreeComment, 
    deleteFreeComment,
    updateFreeView,
    likeFreePost
} = require('../controllers/freeController');

// 게시글 등록
router.post("/", createFreePost);

// 게시글 불러오기 (정렬 포함)
router.get("/post", getFreePost);

// 게시글 상세화면 불러오기 (본문 + 댓글)
router.get("/post/:postId/detail/:userIdx", getFreePostDetail);

//자유 피드 댓글 달기
router.post("/comments", createFreeComment);

//자유 피드 댓글 좋아요
router.post("/comments/:id/like", likeFreeComment);

//자유 피드 댓글 삭제
router.delete("/comments/:commentId/:userId", deleteFreeComment);

//자유 피드 조회수 증가
router.post("/post/:postId/view", updateFreeView);

//자유 피드 게시글 좋아요
router.post("/post/:postId/like", likeFreePost);

module.exports = router;