//인증과 관련된 작업을 처리 (라우팅 등록)
const express = require('express');
const router = express.Router();
const { loginUser, checkEmail, checkId, signUpUser } = require('../controllers/authController');

//로그인
router.post('/login', loginUser);

//이메일 중복체크
router.post('/check-email', checkEmail);

//아이디 중복체크
router.post('/check-id', checkId);

//회원가입
router.post('/signup', signUpUser);

module.exports = router;