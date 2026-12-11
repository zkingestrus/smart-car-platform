const { pool } = require('../config/database');

// 提交留言
const createMessage = async (req, res) => {
  try {
    const { name, email, subject, content } = req.body;
    const userId = req.user ? req.user.userId : null;

    // 验证输入
    if (!name || !content) {
      return res.status(400).json({ message: '姓名和留言内容都是必填项' });
    }

    // 创建留言
    const [result] = await pool.execute(
      'INSERT INTO messages (user_id, name, email, subject, content) VALUES (?, ?, ?, ?, ?)',
      [userId, name, email, subject || '', content]
    );

    res.status(201).json({
      message: '留言提交成功',
      messageId: result.insertId
    });
  } catch (error) {
    console.error('提交留言错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取所有留言（分页）
const getAllMessages = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.max(1, parseInt(req.query.limit) || 10);
    const offset = Math.max(0, (page - 1) * limit);

    // 获取留言总数
    const [countResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM messages'
    );
    const total = countResult[0].total;

    // 获取留言列表
    const [messages] = await pool.execute(
      `SELECT id, name, email, subject, content, is_read, admin_reply, replied_at, created_at FROM messages ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`
    );

    res.json({
      messages,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('获取留言列表错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取公开留言（用于前端展示）
const getPublicMessages = async (req, res) => {
  try {
    const limit = Math.max(1, parseInt(req.query.limit) || 5);

    const [messages] = await pool.execute(
      `SELECT name, subject, content, admin_reply, created_at FROM messages ORDER BY created_at DESC LIMIT ${limit}`
    );

    res.json({ messages });
  } catch (error) {
    console.error('获取公开留言错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 根据ID获取留言详情
const getMessageById = async (req, res) => {
  try {
    const { id } = req.params;

    const [messages] = await pool.execute(
      'SELECT * FROM messages WHERE id = ?',
      [id]
    );

    if (messages.length === 0) {
      return res.status(404).json({ message: '留言不存在' });
    }

    // 标记为已读
    await pool.execute(
      'UPDATE messages SET is_read = TRUE WHERE id = ?',
      [id]
    );

    res.json({ message: messages[0] });
  } catch (error) {
    console.error('获取留言详情错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 管理员回复留言
const replyMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { reply } = req.body;

    if (!reply) {
      return res.status(400).json({ message: '回复内容不能为空' });
    }

    // 检查留言是否存在
    const [messages] = await pool.execute(
      'SELECT id FROM messages WHERE id = ?',
      [id]
    );

    if (messages.length === 0) {
      return res.status(404).json({ message: '留言不存在' });
    }

    // 更新回复
    await pool.execute(
      'UPDATE messages SET admin_reply = ?, replied_at = NOW() WHERE id = ?',
      [reply, id]
    );

    res.json({ message: '回复成功' });
  } catch (error) {
    console.error('回复留言错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 删除留言
const deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.execute(
      'DELETE FROM messages WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: '留言不存在' });
    }

    res.json({ message: '删除成功' });
  } catch (error) {
    console.error('删除留言错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

module.exports = {
  createMessage,
  getAllMessages,
  getPublicMessages,
  getMessageById,
  replyMessage,
  deleteMessage
}; 