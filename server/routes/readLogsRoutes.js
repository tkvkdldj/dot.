const express = require('express');
const router = express.Router();
const { createReadLog, getReadingReports } = require('../controllers/readLogsController');

router.post('/', createReadLog);

//독후감 가져오기
router.get('/:userIdx/:m_idx', getReadingReports);

module.exports = router;