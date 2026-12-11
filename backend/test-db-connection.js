const mysql = require('mysql2');
require('dotenv').config();

// 创建数据库连接
const connection = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'smart_car_db'
});

// 测试连接
connection.connect((err) => {
  if (err) {
    console.error('❌ 数据库连接失败:', err.message);
    console.log('请检查：');
    console.log('1. MySQL 服务是否启动');
    console.log('2. 用户名密码是否正确');
    console.log('3. 数据库 smart_car_db 是否已创建');
    return;
  }
  
  console.log('✅ 数据库连接成功！');
  console.log('连接 ID:', connection.threadId);
  
  // 测试查询
  connection.query('SELECT 1 + 1 AS solution', (error, results) => {
    if (error) {
      console.error('查询测试失败:', error);
    } else {
      console.log('✅ 查询测试成功:', results[0].solution);
    }
    
    connection.end();
  });
}); 