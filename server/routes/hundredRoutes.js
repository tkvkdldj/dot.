const express = require('express');
const router = express.Router();
const { enterHundredMission, createHundredPost, getHundredStatus, 
    makeupHundredPost, getHundredDetail } = require('../controllers/hundredController');

//100일 글쓰기 진입 시
router.get('/enter', enterHundredMission);

//100일 글쓰기 저장
router.post('/create', createHundredPost);

//100일 글쓰기 캘린더 조회
router.get('/status', getHundredStatus);

//100일 글쓰기 포인트 메꾸기
router.post('/makeup', makeupHundredPost);

//캘린더 상세화면
router.get('/detail', getHundredDetail);

module.exports = router;