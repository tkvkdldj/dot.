//프로필 데이터(마이페이지)
const express = require('express');
const router = express.Router();
const { getUserProfile, getUserMiniProfile, getUserReport, getMyLibrary } = require('../controllers/userProfileController');

// 마이페이지용 프로필 한방 조회
router.get('/users/:userId/my', getUserProfile);

//미니프로필 조회
router.get('/users/:userId/mini', getUserMiniProfile);

//독서 리포트 조회
router.get('/report/:userId', getUserReport);

//서재 조회
router.get("/library/:u_idx", getMyLibrary);

module.exports = router;