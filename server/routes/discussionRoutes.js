//독서토론
const express = require('express');
const router = express.Router();

const { createDiscussion, getDiscussions, getDiscussionQuiz, 
    getDiscussionOptions, pickOption, getUserAttempt, getUserLatestPick, getDiscussionStats,
    getDiscussionTimeline, likeDiscussionComment, unlikeDiscussionComment, deleteDiscussionComment,
    createDiscussionComment, getHotDiscussions
} = require('../controllers/discussionController');

// POST -> 토론 개설
router.post('/set', createDiscussion);

//토론 조회
router.get('/list', getDiscussions);

// 투표 횟수 조회
router.get('/pick/attempt/:dsId/:uId', getUserAttempt);

//퀴즈 조회
router.get('/quiz/:id', getDiscussionQuiz);

// 선택지 조회
router.get('/options/:id', getDiscussionOptions);

//투표
router.post('/options/pick', pickOption);

//사용자가 가장 최근에 투표한 것
router.get('/pick/latest/:dsId/:uId', getUserLatestPick);

//투표 결과
router.get('/stats/:dsId', getDiscussionStats);

//댓글 + 입장 타임라인
router.get('/:dsId/timeline', getDiscussionTimeline);

//댓글 좋아요 추가
router.post('/comment/:commentId/like', likeDiscussionComment);

//댓글 좋아요 취소
router.delete('/comment/:commentId/like', unlikeDiscussionComment);

//댓글 삭제
router.delete('/comment/:id', deleteDiscussionComment);

//댓글 등록
router.post('/comment', createDiscussionComment);

//홈화면 토론 가져오기
router.get('/home', getHotDiscussions);

module.exports = router;