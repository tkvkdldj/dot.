//포인트
const express = require('express');
const router = express.Router();
const { getUserPoints } = require("../controllers/pointController");

router.get('/:userIdx', getUserPoints);

module.exports = router;