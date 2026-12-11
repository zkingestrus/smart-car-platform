const express = require('express');
const cors = require('cors');
const { testConnection, initializeDatabase } = require('./src/config/database');
require('dotenv').config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files for uploads
app.use('/uploads', express.static('public/uploads'));

// Basic route
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the Smart Car Web API.' });
});

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    database: 'connected' 
  });
});

// API routes
const carRoutes = require('./src/routes/carRoutes');
const userRoutes = require('./src/routes/userRoutes');
const messageRoutes = require('./src/routes/messageRoutes');
const fileRoutes = require('./src/routes/fileRoutes');

app.use('/api/cars', carRoutes);
app.use('/api/users', userRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/files', fileRoutes);

const PORT = process.env.PORT || 8080;

// 启动服务器
async function startServer() {
  try {
    // 测试数据库连接
    const dbConnected = await testConnection();
    if (!dbConnected) {
      console.error('无法连接到数据库，请检查配置');
      process.exit(1);
    }

    // 初始化数据库表
    await initializeDatabase();

    // 启动服务器
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}.`);
      console.log(`📱 Frontend should connect to: http://localhost:${PORT}`);
      console.log(`🗄️  Database: Connected and initialized`);
    });
  } catch (error) {
    console.error('❌ 服务器启动失败:', error.message);
    process.exit(1);
  }
}

startServer(); 