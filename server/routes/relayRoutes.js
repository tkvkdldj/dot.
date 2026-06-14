//릴레이 글쓰기 관련
const express = require('express');
const router = express.Router();
const {createRelay, getRelayList, getJoinList, joinRelayReply} = require('../controllers/relayController');

//릴레이 개설
router.post('/set', createRelay);

//릴레이 리스트 가져오기 
router.get('/list', getRelayList);

//릴레이 답글 가져오기
router.get('/join/:relayId', getJoinList);

//릴레이 답글 등록하기
router.post('/reply', joinRelayReply);

module.exports = router;