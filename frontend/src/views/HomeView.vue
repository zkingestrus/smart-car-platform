<template>
  <div class="home">
    <!-- 英雄区域 -->
    <section class="hero-section">
      <div class="hero-content">
        <h1 class="hero-title">智能汽车 · 未来出行</h1>
        <p class="hero-subtitle">体验前所未有的智能驾驶，开启全新的出行方式</p>
        <div class="hero-buttons">
          <el-button type="primary" size="large" @click="scrollToProducts">
            <el-icon><CaretRight /></el-icon>
            探索产品
          </el-button>
          <el-button size="large" @click="scrollToFeatures">了解更多</el-button>
        </div>
      </div>
      <div class="hero-image">
        <!-- 这里您可以放置汽车的主图 -->
        <img src="/images/hero-car.jpg" alt="智能汽车" class="car-image" />
      </div>
    </section>

    <!-- 特色功能区域 -->
    <section class="features-section" ref="featuresSection">
      <div class="container">
        <h2 class="section-title">智能科技特色</h2>
        <div class="features-grid">
          <div class="feature-card" v-for="feature in features" :key="feature.id">
            <div class="feature-icon">
              <el-icon size="48" :color="feature.color">
                <component :is="feature.icon" />
              </el-icon>
            </div>
            <h3>{{ feature.title }}</h3>
            <p>{{ feature.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 产品展示区域 -->
    <section class="products-section" ref="productsSection">
      <div class="container">
        <h2 class="section-title">精选车型</h2>
        <div class="products-grid">
          <div class="product-card" v-for="car in cars" :key="car.id">
            <div class="product-image">
              <img :src="car.main_image" :alt="car.name" />
            </div>
            <div class="product-info">
              <h3>{{ car.name }}</h3>
              <p class="brand">{{ car.brand }} {{ car.model }}</p>
              <p class="description">{{ car.description }}</p>
              <div class="price">
                <span class="price-label">起售价</span>
                <span class="price-value">¥{{ formatPrice(car.price) }}</span>
              </div>
              <div class="product-actions">
                <el-button type="primary" @click="viewDetails(car.id)">查看详情</el-button>
                <el-button @click="comparePrice(car.id)">价格对比</el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 视频介绍区域 -->
    <section class="video-section">
      <div class="container">
        <h2 class="section-title">产品视频</h2>
        <div class="video-container">
          <video 
            controls 
            poster="/images/video-poster.jpg"
            class="product-video"
          >
            <source src="/videos/smart-car-intro.mp4" type="video/mp4">
            您的浏览器不支持视频播放。
          </video>
        </div>
      </div>
    </section>

    <!-- CTA区域 -->
    <section class="cta-section">
      <div class="container">
        <h2>准备好体验智能出行了吗？</h2>
        <p>联系我们获取更多信息或预约试驾</p>
        <div class="cta-buttons">
          <el-button type="primary" size="large" @click="goToContact">
            <el-icon><Phone /></el-icon>
            联系我们
          </el-button>
          <el-button size="large" @click="goToMessages">
            <el-icon><ChatLineSquare /></el-icon>
            在线留言
          </el-button>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { 
  CaretRight, 
  Phone, 
  ChatLineSquare,
  Lightning,
  Compass,
  Lock,
  Setting
} from '@element-plus/icons-vue'

const router = useRouter()
const featuresSection = ref<HTMLElement>()
const productsSection = ref<HTMLElement>()

// 特色功能数据
const features = ref([
  {
    id: 1,
    icon: Lightning,
    title: '智能驾驶',
    description: 'L4级自动驾驶技术，让您的出行更加安全和轻松',
    color: '#409EFF'
  },
  {
    id: 2,
    icon: Compass,
    title: '智能导航',
    description: '基于AI的实时路况分析，为您规划最优路线',
    color: '#67C23A'
  },
  {
    id: 3,
    icon: Lock,
    title: '安全保障',
    description: '多重安全防护系统，全方位保护您的行车安全',
    color: '#E6A23C'
  },
  {
    id: 4,
    icon: Setting,
    title: '智能控制',
    description: '语音控制、手机远程操控，让汽车成为您的智能伙伴',
    color: '#F56C6C'
  }
])

// 汽车产品数据（模拟数据，实际应从API获取）
const cars = ref([
  {
    id: 1,
    name: 'Model S Pro',
    brand: 'TeslaTech',
    model: 'S-2024',
    price: 299999.00,
    description: '全新一代智能电动汽车，搭载最先进的自动驾驶技术和AI助手系统。',
    main_image: '/images/tesla-model-s.jpg'
  },
  {
    id: 2,
    name: 'AI-X智驾版',
    brand: 'SmartAuto',
    model: 'AIX-2024',
    price: 199999.00,
    description: '融合人工智能与新能源技术的智能汽车，为您带来全新的驾驶体验。',
    main_image: '/images/smart-ai-x.jpg'
  },
  {
    id: 3,
    name: 'EcoSmart绿动',
    brand: 'GreenMotor',
    model: 'ES-2024',
    price: 159999.00,
    description: '环保节能的智能电动车，专为城市出行设计，经济实用。',
    main_image: '/images/eco-smart.jpg'
  }
])

// 格式化价格
const formatPrice = (price: number) => {
  return price.toLocaleString('zh-CN')
}

// 滚动到指定区域
const scrollToFeatures = () => {
  featuresSection.value?.scrollIntoView({ behavior: 'smooth' })
}

const scrollToProducts = () => {
  productsSection.value?.scrollIntoView({ behavior: 'smooth' })
}

// 导航功能
const viewDetails = (carId: number) => {
  router.push(`/cars/${carId}`)
}

const comparePrice = (carId: number) => {
  router.push(`/compare/${carId}`)
}

const goToContact = () => {
  router.push('/contact')
}

const goToMessages = () => {
  router.push('/messages')
}

onMounted(() => {
  // 可以在这里加载数据
  console.log('首页加载完成')
})
</script>

<style scoped>
.home {
  min-height: 100vh;
}

/* 英雄区域 */
.hero-section {
  min-height: 80vh;
  display: flex;
  align-items: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 0 2rem;
}

.hero-content {
  flex: 1;
  max-width: 600px;
}

.hero-title {
  font-size: 3.5rem;
  font-weight: bold;
  margin-bottom: 1rem;
  line-height: 1.2;
}

.hero-subtitle {
  font-size: 1.2rem;
  margin-bottom: 2rem;
  opacity: 0.9;
}

.hero-buttons {
  display: flex;
  gap: 1rem;
}

.hero-image {
  flex: 1;
  text-align: center;
}

.car-image {
  max-width: 100%;
  height: auto;
  border-radius: 15px;
}

/* 容器 */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
}

/* 章节标题 */
.section-title {
  text-align: center;
  font-size: 2.5rem;
  margin-bottom: 3rem;
  color: #2c3e50;
}

/* 特色功能区域 */
.features-section {
  padding: 5rem 0;
  background: #f8f9fa;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
}

.feature-card {
  background: white;
  padding: 2rem;
  border-radius: 15px;
  text-align: center;
  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
  transition: transform 0.3s ease;
}

.feature-card:hover {
  transform: translateY(-5px);
}

.feature-icon {
  margin-bottom: 1rem;
}

.feature-card h3 {
  font-size: 1.5rem;
  margin-bottom: 1rem;
  color: #2c3e50;
}

.feature-card p {
  color: #666;
  line-height: 1.6;
}

/* 产品展示区域 */
.products-section {
  padding: 5rem 0;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 2rem;
}

.product-card {
  background: white;
  border-radius: 15px;
  overflow: hidden;
  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
  transition: transform 0.3s ease;
}

.product-card:hover {
  transform: translateY(-5px);
}

.product-image {
  height: 200px;
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-info {
  padding: 1.5rem;
}

.product-info h3 {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
  color: #2c3e50;
}

.brand {
  color: #666;
  margin-bottom: 1rem;
}

.description {
  color: #666;
  line-height: 1.6;
  margin-bottom: 1rem;
}

.price {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.price-label {
  color: #666;
}

.price-value {
  font-size: 1.5rem;
  font-weight: bold;
  color: #e74c3c;
}

.product-actions {
  display: flex;
  gap: 1rem;
}

/* 视频区域 */
.video-section {
  padding: 5rem 0;
  background: #f8f9fa;
}

.video-container {
  text-align: center;
}

.product-video {
  max-width: 100%;
  width: 100%; /* 移动端宽度自适应 */
  height: auto;
  aspect-ratio: 16/9;
  min-height: 200px;
  position: relative;
  z-index: 10;
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}

/* CTA区域 */
.cta-section {
  padding: 5rem 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  text-align: center;
}

.cta-section h2 {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.cta-section p {
  font-size: 1.2rem;
  margin-bottom: 2rem;
  opacity: 0.9;
}

.cta-buttons {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .hero-section {
    flex-direction: column;
    text-align: center;
    padding: 2rem 1rem;
  }
  
  .hero-title {
    font-size: 2.5rem;
  }
  
  .features-grid {
    grid-template-columns: 1fr;
  }
  
  .products-grid {
    grid-template-columns: 1fr;
  }
  
  .hero-buttons,
  .cta-buttons {
    flex-direction: column;
    align-items: center;
  }
  
  .product-actions {
    flex-direction: column;
  }
}
</style>
