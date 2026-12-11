const express = require('express');
const router = express.Router();
const { 
  createMessage, 
  getAllMessages, 
  getPublicMessages, 
  getMessageById, 
  replyMessage, 
  deleteMessage 
} = require('../controllers/messageController');
const { authenticateToken, optionalAuth, requireAdmin } = require('../utils/auth');

// 提交留言（可选登录）
router.post('/', optionalAuth, createMessage);

// 获取公开留言（无需登录）
router.get('/public', getPublicMessages);

// 获取所有留言（管理员）
router.get('/', authenticateToken, requireAdmin, getAllMessages);

// 获取留言详情（管理员）
router.get('/:id', authenticateToken, requireAdmin, getMessageById);

// 回复留言（管理员）
router.put('/:id/reply', authenticateToken, requireAdmin, replyMessage);

// 删除留言（管理员）
router.delete('/:id', authenticateToken, requireAdmin, deleteMessage);

module.exports = router; 