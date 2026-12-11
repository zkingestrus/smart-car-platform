const express = require('express');
const router = express.Router();
const { register, login, getProfile, updateProfile } = require('../controllers/userController');
const { authenticateToken } = require('../utils/auth');

// 用户注册
router.post('/register', register);

// 用户登录
router.post('/login', login);

// 获取用户信息（需要登录）
router.get('/profile', authenticateToken, getProfile);

// 更新用户信息（需要登录）
router.put('/profile', authenticateToken, updateProfile);

module.exports = router; 