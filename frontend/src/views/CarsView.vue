<template>
  <div class="cars-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="container">
        <h1>智能汽车产品</h1>
        <p>探索我们的智能汽车产品系列，体验未来出行</p>
      </div>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-section">
      <div class="container">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索汽车名称或描述"
              prefix-icon="Search"
              size="large"
              @input="handleSearch"
            />
          </el-col>
          <el-col :span="6">
            <el-select
              v-model="selectedBrand"
              placeholder="选择品牌"
              size="large"
              @change="handleSearch"
              clearable
            >
              <el-option
                v-for="brand in brands"
                :key="brand"
                :label="brand"
                :value="brand"
              />
            </el-select>
          </el-col>
          <el-col :span="5">
            <el-input
              v-model="minPrice"
              placeholder="最低价格"
              type="number"
              size="large"
              @input="handleSearch"
            />
          </el-col>
          <el-col :span="5">
            <el-input
              v-model="maxPrice"
              placeholder="最高价格"
              type="number"
              size="large"
              @input="handleSearch"
            />
          </el-col>
        </el-row>
      </div>
    </div>

    <!-- 汽车列表 -->
    <div class="cars-section">
      <div class="container">
        <div v-if="loading" class="loading-container">
          <el-skeleton :rows="3" animated />
        </div>
        <div v-else-if="cars.length === 0" class="no-data">
          <el-empty description="暂无符合条件的汽车" />
        </div>
        <div v-else class="cars-grid">
          <div
            v-for="car in cars"
            :key="car.id"
            class="car-card"
            @click="showCarDetail(car)"
          >
            <div class="car-image">
              <img :src="car.main_image" :alt="car.name" />
              <div class="car-badge">{{ car.brand }}</div>
            </div>
            <div class="car-info">
              <h3>{{ car.name }}</h3>
              <p class="model">{{ car.model }}</p>
              <p class="description">{{ car.description }}</p>
              
              <!-- 特色功能标签 -->
              <div class="features">
                <el-tag
                  v-for="feature in car.features.slice(0, 3)"
                  :key="feature"
                  size="small"
                  type="info"
                >
                  {{ feature }}
                </el-tag>
              </div>

              <div class="car-footer">
                <div class="price">
                  <span class="price-label">起售价</span>
                  <span class="price-value">¥{{ formatPrice(car.price) }}</span>
                </div>
                <div class="actions">
                  <el-button size="small" @click.stop="viewComparison(car.id)">
                    价格对比
                  </el-button>
                  <el-button type="primary" size="small" @click.stop="showCarDetail(car)">
                    查看详情
                  </el-button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 汽车详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      :title="selectedCar?.name"
      width="80%"
      class="car-detail-dialog"
    >
      <div v-if="selectedCar" class="car-detail">
        <el-row :gutter="20">
          <el-col :span="12">
            <div class="detail-image">
              <img :src="selectedCar.main_image" :alt="selectedCar.name" />
            </div>
          </el-col>
          <el-col :span="12">
            <div class="detail-info">
              <h2>{{ selectedCar.name }}</h2>
              <p class="brand-model">{{ selectedCar.brand }} {{ selectedCar.model }}</p>
              <p class="description">{{ selectedCar.description }}</p>
              
              <div class="price-section">
                <span class="price-label">起售价</span>
                <span class="price-value">¥{{ formatPrice(selectedCar.price) }}</span>
              </div>

              <!-- 智能功能 -->
              <div class="features-section">
                <h3>智能功能</h3>
                <div class="features-list">
                  <el-tag
                    v-for="feature in selectedCar.features"
                    :key="feature"
                    size="large"
                    type="success"
                  >
                    {{ feature }}
                  </el-tag>
                </div>
              </div>

              <!-- 技术规格 -->
              <div class="specs-section">
                <h3>技术规格</h3>
                <div class="specs-list">
                  <div
                    v-for="(value, key) in selectedCar.specifications"
                    :key="key"
                    class="spec-item"
                  >
                    <span class="spec-key">{{ key }}:</span>
                    <span class="spec-value">{{ value }}</span>
                  </div>
                </div>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>
      
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="viewComparison(selectedCar?.id)">
          价格对比
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import axios from 'axios'

const router = useRouter()

// 响应式数据
const cars = ref<any[]>([])
const brands = ref<string[]>([])
const loading = ref(false)
const searchKeyword = ref('')
const selectedBrand = ref('')
const minPrice = ref('')
const maxPrice = ref('')

// 详情对话框
const detailDialogVisible = ref(false)
const selectedCar = ref<any>(null)

// 格式化价格
const formatPrice = (price: number) => {
  return price.toLocaleString('zh-CN')
}

// 获取汽车列表
const fetchCars = async () => {
  try {
    loading.value = true
    const response = await axios.get('http://localhost:8080/api/cars')
    cars.value = response.data.cars
  } catch (error) {
    console.error('获取汽车列表失败:', error)
    ElMessage.error('获取汽车列表失败')
  } finally {
    loading.value = false
  }
}

// 获取品牌列表
const fetchBrands = async () => {
  try {
    const response = await axios.get('http://localhost:8080/api/cars/brands')
    brands.value = response.data.brands
  } catch (error) {
    console.error('获取品牌列表失败:', error)
  }
}

// 搜索汽车
const handleSearch = async () => {
  try {
    loading.value = true
    const params: any = {}
    
    if (searchKeyword.value) params.keyword = searchKeyword.value
    if (selectedBrand.value) params.brand = selectedBrand.value
    if (minPrice.value) params.minPrice = minPrice.value
    if (maxPrice.value) params.maxPrice = maxPrice.value

    const response = await axios.get('http://localhost:8080/api/cars/search', { params })
    cars.value = response.data.cars
  } catch (error) {
    console.error('搜索失败:', error)
    ElMessage.error('搜索失败')
  } finally {
    loading.value = false
  }
}

// 显示汽车详情
const showCarDetail = async (car: any) => {
  try {
    const response = await axios.get(`http://localhost:8080/api/cars/${car.id}`)
    selectedCar.value = response.data.car
    detailDialogVisible.value = true
  } catch (error) {
    console.error('获取汽车详情失败:', error)
    ElMessage.error('获取汽车详情失败')
  }
}

// 查看价格对比
const viewComparison = (carId: number) => {
  router.push(`/compare/${carId}`)
}

// 页面加载时获取数据
onMounted(() => {
  fetchCars()
  fetchBrands()
})
</script>

<style scoped>
.cars-page {
  min-height: 100vh;
  background: #f8f9fa;
}

/* 页面标题 */
.page-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 4rem 0;
  text-align: center;
}

.page-header h1 {
  font-size: 3rem;
  margin-bottom: 1rem;
  font-weight: bold;
}

.page-header p {
  font-size: 1.2rem;
  opacity: 0.9;
}

/* 搜索区域 */
.search-section {
  padding: 2rem 0;
  background: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

/* 汽车列表 */
.cars-section {
  padding: 3rem 0;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
}

.loading-container {
  padding: 2rem 0;
}

.no-data {
  text-align: center;
  padding: 3rem 0;
}

.cars-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 2rem;
}

.car-card {
  background: white;
  border-radius: 15px;
  overflow: hidden;
  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
  transition: all 0.3s ease;
  cursor: pointer;
}

.car-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 30px rgba(0,0,0,0.15);
}

.car-image {
  position: relative;
  height: 200px;
  overflow: hidden;
}

.car-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.car-badge {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: rgba(0,0,0,0.7);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.9rem;
}

.car-info {
  padding: 1.5rem;
}

.car-info h3 {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
  color: #2c3e50;
}

.model {
  color: #666;
  margin-bottom: 1rem;
  font-weight: 500;
}

.description {
  color: #666;
  line-height: 1.6;
  margin-bottom: 1rem;
}

.features {
  margin-bottom: 1.5rem;
}

.features .el-tag {
  margin-right: 0.5rem;
  margin-bottom: 0.5rem;
}

.car-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price {
  display: flex;
  flex-direction: column;
}

.price-label {
  font-size: 0.9rem;
  color: #666;
}

.price-value {
  font-size: 1.5rem;
  font-weight: bold;
  color: #e74c3c;
}

.actions {
  display: flex;
  gap: 0.5rem;
}

/* 详情对话框 */
.car-detail-dialog .el-dialog__body {
  padding: 0 2rem 2rem;
}

.detail-image img {
  width: 100%;
  border-radius: 10px;
}

.detail-info h2 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
  color: #2c3e50;
}

.brand-model {
  color: #666;
  font-size: 1.2rem;
  margin-bottom: 1rem;
}

.detail-info .description {
  font-size: 1.1rem;
  line-height: 1.6;
  margin-bottom: 2rem;
}

.price-section {
  margin-bottom: 2rem;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 10px;
}

.price-section .price-label {
  font-size: 1rem;
  color: #666;
  display: block;
  margin-bottom: 0.5rem;
}

.price-section .price-value {
  font-size: 2rem;
  font-weight: bold;
  color: #e74c3c;
}

.features-section,
.specs-section {
  margin-bottom: 2rem;
}

.features-section h3,
.specs-section h3 {
  font-size: 1.3rem;
  margin-bottom: 1rem;
  color: #2c3e50;
}

.features-list .el-tag {
  margin-right: 1rem;
  margin-bottom: 0.5rem;
}

.specs-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.spec-item {
  padding: 0.8rem;
  background: #f8f9fa;
  border-radius: 8px;
}

.spec-key {
  font-weight: bold;
  color: #2c3e50;
  display: block;
  margin-bottom: 0.3rem;
}

.spec-value {
  color: #666;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-header h1 {
    font-size: 2rem;
  }
  
  .search-section .el-row {
    flex-direction: column;
    gap: 1rem;
  }
  
  .cars-grid {
    grid-template-columns: 1fr;
  }
  
  .car-footer {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }
  
  .actions {
    justify-content: center;
  }
  
  .car-detail .el-row {
    flex-direction: column;
  }
  
  .specs-list {
    grid-template-columns: 1fr;
  }
}
</style> 