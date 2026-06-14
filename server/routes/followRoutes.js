//팔로우 관리
const express = require('express');
const router = express.Router();

const { getFollowing, getFollowers, createFollow, deleteFollowById } = require('../controllers/followController');

router.get("/users/:userId/following", getFollowing);
router.get("/users/:userId/followers", getFollowers);

router.post("/follows", createFollow);
router.delete("/follows/:followId", deleteFollowById);

module.exports = router;
