//독서모임
const express = require('express');
const router = express.Router();

const { createGathering, listGatherings, likeGathering, unlikeGathering, 
    getGoodStatus, getGatheringDetail, joinGathering, withdrawGathering, 
    createGahteringPost, getGatheringPost, getGatheringPostDetail, createGatheringComment,
    likeGatheringComment, deleteGatheringComment, updateGatheringPostView, likeGatheringPost,
    deleteGathering, listUserGatherings, getGatheringMembers
} = require("../controllers/gatheringController");

// POST -> 모임 개설
router.post('/set', createGathering);

//모임 리스트
router.get('/list', listGatherings);

//현재 사용자 좋아요/참여 리스트
router.get('/user-list', listUserGatherings);

//좋아요 상태 확인
router.get('/:gsId/good', getGoodStatus);
//좋아요
router.post('/:gsId/good', likeGathering);
//좋아요 삭제
router.delete('/:gsId/good', unlikeGathering);

//모임 상세 정보
router.get('/:gs_id/detail', getGatheringDetail);

//모임 가입
router.post('/join', joinGathering);

//모임 탈퇴
router.patch('/withdraw',withdrawGathering);

//모임 내 글쓰기 등록
router.post('/post', createGahteringPost);

//모임 내 게시글 가져오기
router.get('/get-post', getGatheringPost);

// 게시글 상세화면 불러오기 (본문 + 댓글)
router.get("/post/:postId/detail/:userIdx", getGatheringPostDetail);

//피드 댓글 달기
router.post("/comments", createGatheringComment);

//피드 댓글 좋아요
router.post("/comments/:id/like", likeGatheringComment);

//피드 댓글 삭제
router.delete("/comments/:commentId/:userId", deleteGatheringComment);

//피드 조회수 증가
router.post("/post/:postId/view", updateGatheringPostView);

//피드 게시글 좋아요
router.post("/post/:postId/like", likeGatheringPost);

//모임 폐쇄
router.delete('/set/:gs_id', deleteGathering);

//모임원
router.get('/:gsId/members', getGatheringMembers);

module.exports = router;