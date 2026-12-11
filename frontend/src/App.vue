<script setup lang="ts">
import { RouterView } from 'vue-router'
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { 
  HomeFilled, 
  ShoppingCart, 
  Message, 
  User,
  Operation,
  Location
} from '@element-plus/icons-vue'

const router = useRouter()
const activeIndex = ref('/')

// 登录状态
const currentUser = ref(JSON.parse(localStorage.getItem('user') || 'null'))

// 监听 storage 变化（多标签同步）
window.addEventListener('storage', () => {
  currentUser.value = JSON.parse(localStorage.getItem('user') || 'null')
})

const isAuthenticated = computed(() => !!currentUser.value)

const logout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  currentUser.value = null
  router.push('/login')
}

const handleSelect = (key: string) => {
  activeIndex.value = key
  router.push(key)
}
</script>

<template>
  <div id="app">
    <!-- 导航栏 -->
    <el-menu
      :default-active="activeIndex"
      class="nav-menu"
      mode="horizontal"
      @select="handleSelect"
      background-color="#2c3e50"
      text-color="#ecf0f1"
      active-text-color="#3498db"
    >
      <div class="nav-brand">
        <h2>智能汽车</h2>
      </div>
      
      <div class="nav-items">
        <el-menu-item index="/">
          <el-icon><HomeFilled /></el-icon>
          <span>首页</span>
        </el-menu-item>
        
        <el-menu-item index="/cars">
          <el-icon><ShoppingCart /></el-icon>
          <span>产品展示</span>
        </el-menu-item>
        
        <el-menu-item index="/files">
          <el-icon><Operation /></el-icon>
          <span>文件管理</span>
        </el-menu-item>
        
        <el-menu-item index="/messages">
          <el-icon><Message /></el-icon>
          <span>留言板</span>
        </el-menu-item>
        
        <el-menu-item v-if="!isAuthenticated" index="/login">
          <el-icon><User /></el-icon>
          <span>登录</span>
        </el-menu-item>
        <el-sub-menu v-else index="user">
          <template #title>
            <el-icon><User /></el-icon>
            <span>{{ currentUser.username }}</span>
          </template>
          <el-menu-item index="logout" @click="logout">退出登录</el-menu-item>
        </el-sub-menu>
      </div>
    </el-menu>

    <!-- 主要内容区域 -->
    <main class="main-content">
      <RouterView />
    </main>

    <!-- 页脚 -->
    <footer class="footer">
      <div class="footer-content">
        <div class="footer-section">
          <h3>智能汽车</h3>
          <p>引领未来出行，体验智能生活</p>
        </div>
        <div class="footer-section">
          <h4>产品</h4>
          <ul>
            <li>Model S Pro</li>
            <li>AI-X智驾版</li>
            <li>EcoSmart绿动</li>
          </ul>
        </div>
        <div class="footer-section">
          <h4>服务</h4>
          <ul>
            <li>销售咨询</li>
            <li>售后服务</li>
            <li>技术支持</li>
          </ul>
        </div>
        <div class="footer-section">
          <h4>联系我们</h4>
          <p>电话: 400-123-4567</p>
          <p>邮箱: demo@example.com</p>
        </div>
      </div>
      <div class="footer-bottom">
        <p>&copy; 2024 智能汽车. All rights reserved.</p>
      </div>
    </footer>
  </div>
</template>

<style scoped>
#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* 导航栏样式 */
.nav-menu {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 2rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.nav-brand h2 {
  color: #ecf0f1;
  margin: 0;
  font-size: 1.8rem;
  font-weight: bold;
}

.nav-items {
  display: flex;
}

.nav-items .el-menu-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

/* 主要内容区域 */
.main-content {
  flex: 1;
  min-height: calc(100vh - 120px);
}

/* 页脚样式 */
.footer {
  background: #2c3e50;
  color: #ecf0f1;
  padding: 3rem 0 1rem;
  margin-top: auto;
}

.footer-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
}

.footer-section h3 {
  color: #3498db;
  margin-bottom: 1rem;
  font-size: 1.5rem;
}

.footer-section h4 {
  color: #ecf0f1;
  margin-bottom: 1rem;
  font-size: 1.2rem;
}

.footer-section ul {
  list-style: none;
  padding: 0;
}

.footer-section ul li {
  margin-bottom: 0.5rem;
  color: #bdc3c7;
}

.footer-section p {
  color: #bdc3c7;
  line-height: 1.6;
}

.footer-bottom {
  text-align: center;
  padding: 1rem;
  border-top: 1px solid #34495e;
  margin-top: 2rem;
}

.footer-bottom p {
  margin: 0;
  color: #bdc3c7;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .nav-menu {
    flex-direction: column;
    padding: 1rem;
  }
  
  .nav-items {
    margin-top: 1rem;
    width: 100%;
    justify-content: center;
  }
  
  .footer-content {
    grid-template-columns: 1fr;
    text-align: center;
  }
}
</style>
