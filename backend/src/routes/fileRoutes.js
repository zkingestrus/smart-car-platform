const express = require('express');
const router = express.Router();
const { 
  uploadFile, 
  getUserFiles, 
  getPublicFiles, 
  downloadFile, 
  deleteFile, 
  setFilePublic 
} = require('../controllers/fileController');
const { authenticateToken, optionalAuth } = require('../utils/auth');
const { upload, handleUploadError } = require('../utils/upload');

// 上传文件（需要登录）
router.post('/upload', authenticateToken, upload.single('file'), handleUploadError, uploadFile);

// 获取用户文件列表（需要登录）
router.get('/my-files', authenticateToken, getUserFiles);

// 获取公开文件列表（无需登录）
router.get('/public', getPublicFiles);

// 下载文件（无需登录）
router.get('/:id/download', downloadFile);

// 删除文件（需要登录）
router.delete('/:id', authenticateToken, deleteFile);

// 设置文件公开状态（需要登录）
router.put('/:id/public', authenticateToken, setFilePublic);

module.exports = router; 