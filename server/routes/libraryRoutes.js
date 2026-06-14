const express = require('express');
const router = express.Router();
const { getUserLibrary, addToLibrary, getBookByIdx, getUserCurrentLibrary } = require('../controllers/libraryController');

//내 서재 가져요기
router.get('/user', getUserLibrary);

//내 서재 추가
router.post('/add', addToLibrary);

//내 서재 속 책 하나 가져오기
router.get('/:idx', getBookByIdx);

//내 서재 가져오기 -> 진도율 추가버전
router.get('/user/:userId', getUserCurrentLibrary);

module.exports = router;