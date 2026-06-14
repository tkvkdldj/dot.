//사용자 검색
const express = require('express');
const router = express.Router();

const {searchUsers} = require('../controllers/userSearchController');

router.get('/search', /* requireAuth, */ searchUsers);

module.exports = router;