const express = require('express');
const router = express.Router();
const { getAllCars, getCarById, getCarComparison, searchCars, getBrands } = require('../controllers/carController');

// 获取所有汽车
router.get('/', getAllCars);

// 获取品牌列表
router.get('/brands', getBrands);

// 搜索汽车
router.get('/search', searchCars);

// 获取汽车详情
router.get('/:id', getCarById);

// 获取汽车价格对比
router.get('/:id/comparison', getCarComparison);

module.exports = router; 