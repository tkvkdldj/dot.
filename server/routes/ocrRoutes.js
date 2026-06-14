const express = require('express');
const router = express.Router();
const { runOCR } = require('../controllers/ocrController');

router.post("/", runOCR);

module.exports = router;