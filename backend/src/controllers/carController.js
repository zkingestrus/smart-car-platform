const { pool } = require('../config/database');

// 通用安全解析函数
const safeParse = (value, fallback) => {
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch (e) {
    if (typeof value === 'string') {
      return value.split(',').map(s => s.trim()).filter(Boolean);
    }
    return fallback;
  }
};

// 获取所有汽车
const getAllCars = async (req, res) => {
  try {
    const [cars] = await pool.execute(
      'SELECT * FROM cars WHERE status = ? ORDER BY created_at DESC',
      ['active']
    );

    // 解析JSON字段
    const carsWithParsedData = cars.map(car => ({
      ...car,
      features: safeParse(car.features, []),
      specifications: safeParse(car.specifications, {}),
      gallery: safeParse(car.gallery, [])
    }));

    res.json({ cars: carsWithParsedData });
  } catch (error) {
    console.error('获取汽车列表错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 根据ID获取汽车详情
const getCarById = async (req, res) => {
  try {
    const { id } = req.params;

    const [cars] = await pool.execute(
      'SELECT * FROM cars WHERE id = ? AND status = ?',
      [id, 'active']
    );

    if (cars.length === 0) {
      return res.status(404).json({ message: '汽车不存在' });
    }

    const car = cars[0];
    
    // 解析JSON字段
    const carWithParsedData = {
      ...car,
      features: safeParse(car.features, []),
      specifications: safeParse(car.specifications, {}),
      gallery: safeParse(car.gallery, [])
    };

    res.json({ car: carWithParsedData });
  } catch (error) {
    console.error('获取汽车详情错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取汽车价格对比
const getCarComparison = async (req, res) => {
  try {
    const { id } = req.params;

    // 获取汽车基本信息
    const [cars] = await pool.execute(
      'SELECT id, name, brand, model, price FROM cars WHERE id = ? AND status = ?',
      [id, 'active']
    );

    if (cars.length === 0) {
      return res.status(404).json({ message: '汽车不存在' });
    }

    const car = cars[0];

    // 获取价格对比数据
    const [comparisons] = await pool.execute(
      'SELECT competitor_name, competitor_price, comparison_notes FROM price_comparisons WHERE car_id = ?',
      [id]
    );

    res.json({
      car,
      comparisons
    });
  } catch (error) {
    console.error('获取价格对比错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 搜索汽车
const searchCars = async (req, res) => {
  try {
    const { keyword, minPrice, maxPrice, brand } = req.query;

    let query = 'SELECT * FROM cars WHERE status = ?';
    let params = ['active'];

    if (keyword) {
      query += ' AND (name LIKE ? OR description LIKE ?)';
      params.push(`%${keyword}%`, `%${keyword}%`);
    }

    if (brand) {
      query += ' AND brand = ?';
      params.push(brand);
    }

    if (minPrice) {
      query += ' AND price >= ?';
      params.push(parseFloat(minPrice));
    }

    if (maxPrice) {
      query += ' AND price <= ?';
      params.push(parseFloat(maxPrice));
    }

    query += ' ORDER BY created_at DESC';

    const [cars] = await pool.execute(query, params);

    // 解析JSON字段
    const carsWithParsedData = cars.map(car => ({
      ...car,
      features: safeParse(car.features, []),
      specifications: safeParse(car.specifications, {}),
      gallery: safeParse(car.gallery, [])
    }));

    res.json({ cars: carsWithParsedData });
  } catch (error) {
    console.error('搜索汽车错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取品牌列表
const getBrands = async (req, res) => {
  try {
    const [brands] = await pool.execute(
      'SELECT DISTINCT brand FROM cars WHERE status = ? ORDER BY brand',
      ['active']
    );

    res.json({ brands: brands.map(b => b.brand) });
  } catch (error) {
    console.error('获取品牌列表错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

module.exports = {
  getAllCars,
  getCarById,
  getCarComparison,
  searchCars,
  getBrands
}; 