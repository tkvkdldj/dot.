//타이모 도중 : 메모, 사전
const express = require('express');
const router = express.Router();
const { getReadingMemos, createReadingMemo } = require('../controllers/timerLogsController');

//메모 리스트 가져오기
router.get('/memo/:m_idx', getReadingMemos);

//메모 저장하기
router.post("/memo", createReadingMemo);

module.exports = router;