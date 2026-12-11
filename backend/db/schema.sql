-- 智能汽车网站数据库初始化脚本
-- 创建数据库（如果还没创建的话）
-- CREATE DATABASE smart_car_db;
-- USE smart_car_db;

-- 1. 用户表
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'user') DEFAULT 'user',
    avatar VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. 智能汽车产品表
CREATE TABLE IF NOT EXISTS cars (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    brand VARCHAR(50) NOT NULL,
    model VARCHAR(50) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    description TEXT,
    features JSON, -- 存储智能功能特性
    specifications JSON, -- 存储技术规格
    main_image VARCHAR(255),
    gallery JSON, -- 存储多张图片路径
    video_url VARCHAR(255),
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 3. 留言表
CREATE TABLE IF NOT EXISTS messages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    name VARCHAR(50) NOT NULL,
    email VARCHAR(100),
    subject VARCHAR(200),
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    admin_reply TEXT,
    replied_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 4. 文件管理表
CREATE TABLE IF NOT EXISTS files (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    original_name VARCHAR(255) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_type VARCHAR(50),
    file_size INT,
    category ENUM('image', 'video', 'document', 'other') DEFAULT 'other',
    is_public BOOLEAN DEFAULT FALSE,
    download_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 5. 价格对比表
CREATE TABLE IF NOT EXISTS price_comparisons (
    id INT PRIMARY KEY AUTO_INCREMENT,
    car_id INT,
    competitor_name VARCHAR(100),
    competitor_price DECIMAL(10, 2),
    comparison_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE CASCADE
);

-- 插入示例数据

-- 插入智能汽车示例数据
INSERT INTO cars (name, brand, model, price, description, features, specifications, main_image, status) VALUES 
(
    'Model S Pro', 
    'TeslaTech', 
    'S-2024', 
    299999.00,
    '全新一代智能电动汽车，搭载最先进的自动驾驶技术和AI助手系统。',
    '["自动驾驶L4级", "语音控制", "OTA升级", "智能泊车", "手机远程控制"]',
    '{"续航里程": "650km", "充电时间": "30分钟(快充)", "最高时速": "250km/h", "座位数": 5, "电池容量": "100kWh"}',
    '/images/tesla-model-s.jpg',
    'active'
),
(
    'AI-X智驾版', 
    'SmartAuto', 
    'AIX-2024', 
    199999.00,
    '融合人工智能与新能源技术的智能汽车，为您带来全新的驾驶体验。',
    '["AI语音助手", "智能导航", "自适应巡航", "智能空调", "疲劳检测"]',
    '{"续航里程": "500km", "充电时间": "45分钟(快充)", "最高时速": "180km/h", "座位数": 5, "电池容量": "75kWh"}',
    '/images/smart-ai-x.jpg',
    'active'
),
(
    'EcoSmart绿动', 
    'GreenMotor', 
    'ES-2024', 
    159999.00,
    '环保节能的智能电动车，专为城市出行设计，经济实用。',
    '["节能模式", "城市导航", "智能充电", "远程监控", "环保材质内饰"]',
    '{"续航里程": "400km", "充电时间": "1小时(快充)", "最高时速": "150km/h", "座位数": 5, "电池容量": "60kWh"}',
    '/images/eco-smart.jpg',
    'active'
);

-- 插入价格对比数据
INSERT INTO price_comparisons (car_id, competitor_name, competitor_price, comparison_notes) VALUES 
(1, '特斯拉Model S', 350000.00, '我们的产品在同等配置下价格更具优势'),
(1, '蔚来ES8', 480000.00, '性价比明显优于竞品'),
(2, '小鹏P7', 250000.00, '智能化程度更高，性价比突出'),
(3, '比亚迪汉EV', 230000.00, '在环保和续航方面表现更佳');

