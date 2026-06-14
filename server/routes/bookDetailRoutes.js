//도서 상세페이지 디테일
const express = require('express');
const router = express.Router();
const { getBookUserDetail } = require('../controllers/bookDetailController');

// 사용자별 도서 상세(진도/리뷰) 조회
router.get('/users/:userId/books/:isbn/log', getBookUserDetail);

module.exports = router;