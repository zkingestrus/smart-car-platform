const { pool } = require('../config/database');
const path = require('path');
const fs = require('fs').promises;

// 上传文件
const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: '请选择要上传的文件' });
    }

    const { originalname, filename, path: filePath, mimetype, size } = req.file;
    const userId = req.user ? req.user.userId : null;

    // 确定文件类型
    let category = 'other';
    if (mimetype.startsWith('image/')) {
      category = 'image';
    } else if (mimetype.startsWith('video/')) {
      category = 'video';
    } else if (mimetype.includes('pdf') || mimetype.includes('word') || mimetype.includes('excel')) {
      category = 'document';
    }

    // 保存文件信息到数据库
    const [result] = await pool.execute(
      'INSERT INTO files (user_id, original_name, file_name, file_path, file_type, file_size, category) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [userId, originalname, filename, filePath, mimetype, size, category]
    );

    res.status(201).json({
      message: '文件上传成功',
      file: {
        id: result.insertId,
        originalName: originalname,
        fileName: filename,
        filePath: `/uploads/${category}s/${filename}`,
        fileType: mimetype,
        fileSize: size,
        category
      }
    });
  } catch (error) {
    console.error('文件上传错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取用户文件列表
const getUserFiles = async (req, res) => {
  try {
    const userId = req.user.userId;
    const category = req.query.category;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 10);
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM files WHERE user_id = ?';
    const params = [userId];

    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }

    query += ` ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`;

    const [files] = await pool.execute(query, params);

    // 获取总数
    let countQuery = 'SELECT COUNT(*) as total FROM files WHERE user_id = ?';
    let countParams = [userId];
    
    if (category) {
      countQuery += ' AND category = ?';
      countParams.push(category);
    }

    const [countResult] = await pool.execute(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      files,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('获取文件列表错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取公开文件列表
const getPublicFiles = async (req, res) => {
  try {
    const category = req.query.category;
    const limit = Math.max(1, parseInt(req.query.limit) || 10);

    let query = 'SELECT id, original_name, file_name, file_path, file_type, file_size, category, download_count, created_at FROM files WHERE is_public = TRUE';
    const params = [];

    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }

    query += ` ORDER BY download_count DESC, created_at DESC LIMIT ${limit}`;

    const [files] = await pool.execute(query, params);

    res.json({ files });
  } catch (error) {
    console.error('获取公开文件列表错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 下载文件
const downloadFile = async (req, res) => {
  try {
    const { id } = req.params;

    const [files] = await pool.execute(
      'SELECT * FROM files WHERE id = ?',
      [id]
    );

    if (files.length === 0) {
      return res.status(404).json({ message: '文件不存在' });
    }

    const file = files[0];

    // 检查文件是否存在
    try {
      await fs.access(file.file_path);
    } catch (error) {
      return res.status(404).json({ message: '文件已被删除' });
    }

    // 增加下载次数
    await pool.execute(
      'UPDATE files SET download_count = download_count + 1 WHERE id = ?',
      [id]
    );

    // 设置响应头
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(file.original_name)}"`);
    res.setHeader('Content-Type', file.file_type);

    // 发送文件
    res.sendFile(path.resolve(file.file_path));
  } catch (error) {
    console.error('下载文件错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 删除文件
const deleteFile = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const userRole = req.user.role;

    // 获取文件信息
    const [files] = await pool.execute(
      'SELECT * FROM files WHERE id = ?',
      [id]
    );

    if (files.length === 0) {
      return res.status(404).json({ message: '文件不存在' });
    }

    const file = files[0];

    // 检查权限（只有文件所有者或管理员可以删除）
    if (file.user_id !== userId && userRole !== 'admin') {
      return res.status(403).json({ message: '无权限删除此文件' });
    }

    // 删除物理文件
    try {
      await fs.unlink(file.file_path);
    } catch (error) {
      console.log('物理文件删除失败:', error.message);
    }

    // 从数据库删除记录
    await pool.execute(
      'DELETE FROM files WHERE id = ?',
      [id]
    );

    res.json({ message: '文件删除成功' });
  } catch (error) {
    console.error('删除文件错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 设置文件公开状态
const setFilePublic = async (req, res) => {
  try {
    const { id } = req.params;
    const { isPublic } = req.body;
    const userId = req.user.userId;
    const userRole = req.user.role;

    // 获取文件信息
    const [files] = await pool.execute(
      'SELECT user_id FROM files WHERE id = ?',
      [id]
    );

    if (files.length === 0) {
      return res.status(404).json({ message: '文件不存在' });
    }

    const file = files[0];

    // 检查权限
    if (file.user_id !== userId && userRole !== 'admin') {
      return res.status(403).json({ message: '无权限修改此文件' });
    }

    // 更新公开状态
    await pool.execute(
      'UPDATE files SET is_public = ? WHERE id = ?',
      [isPublic, id]
    );

    res.json({ message: '文件状态更新成功' });
  } catch (error) {
    console.error('设置文件公开状态错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

module.exports = {
  uploadFile,
  getUserFiles,
  getPublicFiles,
  downloadFile,
  deleteFile,
  setFilePublic
}; 