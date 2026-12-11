<template>
  <div class="compare-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="container">
        <h1>价格对比分析</h1>
        <p>深入了解产品的性价比优势</p>
      </div>
    </div>

    <div class="container">
      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="5" animated />
      </div>
      
      <div v-else-if="!car" class="no-data">
        <el-empty description="未找到对比数据" />
        <el-button type="primary" @click="$router.push('/cars')">
          返回产品列表
        </el-button>
      </div>

      <div v-else class="compare-content">
        <!-- 主要产品信息 -->
        <div class="main-car-section">
          <el-card class="main-car-card">
            <div class="car-header">
              <img :src="car.main_image" :alt="car.name" class="car-image" />
              <div class="car-info">
                <h2>{{ car.name }}</h2>
                <p class="brand-model">{{ car.brand }} {{ car.model }}</p>
                <div class="main-price">
                  <span class="price-label">起售价</span>
                  <span class="price-value">¥{{ formatPrice(car.price) }}</span>
                </div>
              </div>
            </div>
          </el-card>
        </div>

        <!-- 价格对比表格 -->
        <div class="comparison-section">
          <h3>市场价格对比</h3>
          <el-table :data="comparisonData" stripe class="comparison-table">
            <el-table-column prop="product" label="产品名称" width="200">
              <template #default="scope">
                <div class="product-cell">
                  <el-tag 
                    v-if="scope.row.isMain" 
                    type="success" 
                    size="small"
                  >
                    我们的产品
                  </el-tag>
                  <span :class="{ 'main-product': scope.row.isMain }">
                    {{ scope.row.product }}
                  </span>
                </div>
              </template>
            </el-table-column>
            
            <el-table-column prop="price" label="价格" width="150" sortable>
              <template #default="scope">
                <span :class="{ 'main-price-text': scope.row.isMain }">
                  ¥{{ formatPrice(scope.row.price) }}
                </span>
              </template>
            </el-table-column>
            
            <el-table-column prop="difference" label="价格差异" width="150">
              <template #default="scope">
                <el-tag 
                  v-if="!scope.row.isMain"
                  :type="scope.row.difference > 0 ? 'success' : 'danger'"
                  size="small"
                >
                  {{ scope.row.difference > 0 ? '优惠' : '偏高' }}
                  ¥{{ Math.abs(scope.row.difference).toLocaleString() }}
                </el-tag>
                <span v-else class="base-price">基准价格</span>
              </template>
            </el-table-column>
            
            <el-table-column prop="advantage" label="性价比" width="120">
              <template #default="scope">
                <el-rate 
                  v-model="scope.row.rating" 
                  disabled 
                  size="small"
                  :colors="['#99A9BF', '#F7BA2A', '#FF9900']"
                />
              </template>
            </el-table-column>
            
            <el-table-column prop="notes" label="对比说明" min-width="250">
              <template #default="scope">
                <span class="notes-text">{{ scope.row.notes }}</span>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 价格优势分析 -->
        <div class="analysis-section">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-card class="analysis-card">
                <h4>价格优势分析</h4>
                <div class="advantage-list">
                  <div 
                    v-for="advantage in priceAdvantages" 
                    :key="advantage.title"
                    class="advantage-item"
                  >
                    <el-icon class="advantage-icon" color="#67C23A">
                      <Check />
                    </el-icon>
                    <div>
                      <h5>{{ advantage.title }}</h5>
                      <p>{{ advantage.description }}</p>
                    </div>
                  </div>
                </div>
              </el-card>
            </el-col>
            
            <el-col :span="12">
              <el-card class="analysis-card">
                <h4>购买建议</h4>
                <div class="recommendation">
                  <div class="recommendation-item">
                    <el-icon class="rec-icon" color="#409EFF">
                      <Star />
                    </el-icon>
                    <div>
                      <h5>性价比推荐指数</h5>
                      <el-rate 
                        v-model="recommendationRating" 
                        disabled 
                        size="large"
                        :colors="['#99A9BF', '#F7BA2A', '#FF9900']"
                      />
                    </div>
                  </div>
                  <p class="recommendation-text">
                    基于价格对比和功能分析，该产品在同类产品中具有较高的性价比优势，
                    建议考虑购买。
                  </p>
                </div>
              </el-card>
            </el-col>
          </el-row>
        </div>

        <!-- 操作按钮 -->
        <div class="action-section">
          <el-button size="large" @click="$router.push('/cars')">
            返回产品列表
          </el-button>
          <el-button type="primary" size="large" @click="$router.push('/messages')">
            咨询购买
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Check, Star } from '@element-plus/icons-vue'
import axios from 'axios'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const car = ref<any>(null)
const comparisons = ref<any[]>([])
const recommendationRating = ref(4)

// 格式化价格
const formatPrice = (price: number) => {
  return price.toLocaleString('zh-CN')
}

// 生成对比数据
const comparisonData = computed(() => {
  if (!car.value) return []
  
  const data = [
    {
      product: car.value.name,
      price: car.value.price,
      difference: 0,
      rating: 5,
      notes: '我们的主打产品，性能卓越，价格合理',
      isMain: true
    }
  ]
  
  comparisons.value.forEach(comp => {
    const difference = comp.competitor_price - car.value.price
    data.push({
      product: comp.competitor_name,
      price: comp.competitor_price,
      difference: difference,
      rating: difference > 0 ? 3 : 4,
      notes: comp.comparison_notes,
      isMain: false
    })
  })
  
  return data
})

// 价格优势分析
const priceAdvantages = computed(() => {
  if (!car.value || comparisons.value.length === 0) return []
  
  const avgCompetitorPrice = comparisons.value.reduce((sum, comp) => sum + comp.competitor_price, 0) / comparisons.value.length
  const savings = avgCompetitorPrice - car.value.price
  
  return [
    {
      title: '价格优势明显',
      description: `相比同类产品平均价格，节省约 ¥${Math.max(0, savings).toLocaleString()} 元`
    },
    {
      title: '配置丰富',
      description: '在同等价位下提供更多智能化功能和配置'
    },
    {
      title: '品质保证',
      description: '严格的质量控制体系，确保产品品质和可靠性'
    },
    {
      title: '服务完善',
      description: '完善的售后服务体系，让您购买无忧'
    }
  ]
})

// 获取对比数据
const fetchComparisonData = async () => {
  try {
    loading.value = true
    const carId = route.params.id
    
    const response = await axios.get(`http://localhost:8080/api/cars/${carId}/comparison`)
    car.value = response.data.car
    comparisons.value = response.data.comparisons
  } catch (error) {
    console.error('获取对比数据失败:', error)
    ElMessage.error('获取对比数据失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchComparisonData()
})
</script>

<style scoped>
.compare-page {
  min-height: 100vh;
  background: #f8f9fa;
}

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

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.loading-container {
  padding: 3rem 0;
}

.no-data {
  text-align: center;
  padding: 5rem 0;
}

.compare-content {
  padding: 2rem 0;
}

/* 主要产品信息 */
.main-car-section {
  margin-bottom: 3rem;
}

.main-car-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.main-car-card :deep(.el-card__body) {
  padding: 2rem;
}

.car-header {
  display: flex;
  align-items: center;
  gap: 2rem;
}

.car-image {
  width: 200px;
  height: 120px;
  object-fit: cover;
  border-radius: 10px;
}

.car-info h2 {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

.brand-model {
  font-size: 1.2rem;
  opacity: 0.9;
  margin-bottom: 1rem;
}

.main-price {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.price-label {
  font-size: 1rem;
  opacity: 0.8;
}

.price-value {
  font-size: 3rem;
  font-weight: bold;
}

/* 对比表格 */
.comparison-section {
  margin-bottom: 3rem;
}

.comparison-section h3 {
  font-size: 1.8rem;
  margin-bottom: 1.5rem;
  color: #2c3e50;
}

.comparison-table {
  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
  border-radius: 10px;
  overflow: hidden;
}

.product-cell {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.main-product {
  font-weight: bold;
  color: #67C23A;
}

.main-price-text {
  font-weight: bold;
  color: #67C23A;
  font-size: 1.1rem;
}

.base-price {
  color: #909399;
  font-style: italic;
}

.notes-text {
  line-height: 1.5;
}

/* 分析区域 */
.analysis-section {
  margin-bottom: 3rem;
}

.analysis-card {
  height: 100%;
}

.analysis-card h4 {
  font-size: 1.3rem;
  margin-bottom: 1.5rem;
  color: #2c3e50;
}

.advantage-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.advantage-item {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
}

.advantage-icon {
  margin-top: 0.2rem;
  font-size: 1.2rem;
}

.advantage-item h5 {
  margin-bottom: 0.5rem;
  color: #2c3e50;
}

.advantage-item p {
  color: #666;
  line-height: 1.5;
}

.recommendation {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.recommendation-item {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.rec-icon {
  font-size: 1.5rem;
}

.recommendation-item h5 {
  margin-bottom: 0.5rem;
  color: #2c3e50;
}

.recommendation-text {
  color: #666;
  line-height: 1.6;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #409EFF;
}

/* 操作按钮 */
.action-section {
  text-align: center;
  padding: 2rem 0;
}

.action-section .el-button {
  margin: 0 1rem;
  padding: 1rem 2rem;
  font-size: 1.1rem;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-header h1 {
    font-size: 2rem;
  }
  
  .car-header {
    flex-direction: column;
    text-align: center;
  }
  
  .car-image {
    width: 150px;
    height: 90px;
  }
  
  .car-info h2 {
    font-size: 2rem;
  }
  
  .price-value {
    font-size: 2rem;
  }
  
  .comparison-table {
    font-size: 0.9rem;
  }
  
  .analysis-section .el-row {
    flex-direction: column;
    gap: 1rem;
  }
  
  .action-section .el-button {
    display: block;
    width: 100%;
    margin: 0.5rem 0;
  }
}
</style> 