//맞춤법 검사 routes
const express = require('express');
const rateLimit = require('express-rate-limit');
const { spellcheckHandler } = require('../controllers/spellCheckController');

const router = express.Router();

// 라우트 별 rate-limit
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/', limiter, spellcheckHandler);

module.exports = router;