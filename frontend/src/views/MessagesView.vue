<template>
  <div class="messages-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="container">
        <h1>在线留言</h1>
        <p>我们重视您的每一条意见和建议</p>
      </div>
    </div>

    <div class="container">
      <el-row :gutter="30">
        <!-- 留言表单 -->
        <el-col :span="12">
          <el-card class="message-form-card">
            <template #header>
              <h3>提交留言</h3>
            </template>
            
            <el-form
              :model="messageForm"
              :rules="messageRules"
              ref="formRef"
              label-width="80px"
              @submit.prevent="submitMessage"
            >
              <el-form-item label="姓名" prop="name">
                <el-input
                  v-model="messageForm.name"
                  placeholder="请输入您的姓名"
                  prefix-icon="User"
                />
              </el-form-item>

              <el-form-item label="邮箱" prop="email">
                <el-input
                  v-model="messageForm.email"
                  placeholder="请输入您的邮箱（选填）"
                  prefix-icon="Message"
                />
              </el-form-item>

              <el-form-item label="主题" prop="subject">
                <el-input
                  v-model="messageForm.subject"
                  placeholder="请输入留言主题（选填）"
                  prefix-icon="Edit"
                />
              </el-form-item>

              <el-form-item label="内容" prop="content">
                <el-input
                  v-model="messageForm.content"
                  type="textarea"
                  :rows="6"
                  placeholder="请详细描述您的问题或建议..."
                  maxlength="500"
                  show-word-limit
                />
              </el-form-item>

              <el-form-item>
                <el-button
                  type="primary"
                  size="large"
                  :loading="submitLoading"
                  @click="submitMessage"
                  class="submit-btn"
                >
                  提交留言
                </el-button>
                <el-button size="large" @click="resetForm">
                  重置
                </el-button>
              </el-form-item>
            </el-form>
          </el-card>
        </el-col>

        <!-- 联系信息 -->
        <el-col :span="12">
          <el-card class="contact-card">
            <template #header>
              <h3>联系我们</h3>
            </template>
            
            <div class="contact-info">
              <div class="contact-item">
                <el-icon class="contact-icon" color="#409EFF">
                  <Phone />
                </el-icon>
                <div>
                  <h4>客服热线</h4>
                  <p>400-123-4567</p>
                  <p class="sub-text">工作时间：9:00-18:00</p>
                </div>
              </div>

              <div class="contact-item">
                <el-icon class="contact-icon" color="#67C23A">
                  <Message />
                </el-icon>
                <div>
                  <h4>邮箱咨询</h4>
                  <p>demo@example.com</p>
                  <p class="sub-text">24小时内回复</p>
                </div>
              </div>

              <div class="contact-item">
                <el-icon class="contact-icon" color="#E6A23C">
                  <Location />
                </el-icon>
                <div>
                  <h4>公司地址</h4>
                  <p>北京市朝阳区智能汽车产业园</p>
                  <p class="sub-text">欢迎预约参观</p>
                </div>
              </div>

              <div class="contact-item">
                <el-icon class="contact-icon" color="#F56C6C">
                  <Clock />
                </el-icon>
                <div>
                  <h4>营业时间</h4>
                  <p>周一至周五：9:00-18:00</p>
                  <p class="sub-text">周末及节假日：10:00-17:00</p>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 公开留言展示 -->
      <div class="public-messages-section">
        <h3>用户留言</h3>
        
        <div v-if="messagesLoading" class="loading-container">
          <el-skeleton :rows="3" animated />
        </div>
        
        <div v-else-if="publicMessages.length === 0" class="no-messages">
          <el-empty description="暂无公开留言" />
        </div>
        
        <div v-else class="messages-list">
          <el-card
            v-for="message in publicMessages"
            :key="message.id"
            class="message-card"
            shadow="hover"
          >
            <div class="message-header">
              <div class="message-info">
                <h4>{{ message.name }}</h4>
                <p class="message-subject">{{ message.subject || '用户咨询' }}</p>
                <span class="message-date">
                  {{ formatDate(message.created_at) }}
                </span>
              </div>
            </div>
            
            <div class="message-content">
              <div class="user-message">
                <p>{{ message.content }}</p>
              </div>
              
              <div v-if="message.admin_reply" class="admin-reply">
                <div class="reply-header">
                  <el-icon color="#409EFF">
                    <Service />
                  </el-icon>
                  <span>客服回复</span>
                </div>
                <p>{{ message.admin_reply }}</p>
              </div>
            </div>
          </el-card>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { 
  Phone, 
  Message, 
  Location, 
  Clock, 
  Service,
  User,
  Edit
} from '@element-plus/icons-vue'
import axios from 'axios'

const formRef = ref<FormInstance>()
const submitLoading = ref(false)
const messagesLoading = ref(false)
const publicMessages = ref<any[]>([])

// 留言表单
const messageForm = reactive({
  name: '',
  email: '',
  subject: '',
  content: ''
})

// 表单验证规则
const messageRules: FormRules = {
  name: [
    { required: true, message: '请输入您的姓名', trigger: 'blur' },
    { min: 2, max: 50, message: '姓名长度为2-50个字符', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入留言内容', trigger: 'blur' },
    { min: 10, max: 500, message: '留言内容长度为10-500个字符', trigger: 'blur' }
  ]
}

// 格式化日期
const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

// 提交留言
const submitMessage = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
    submitLoading.value = true

    // 获取token（如果已登录）
    const token = localStorage.getItem('token')
    const headers: any = {}
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }

    await axios.post('http://localhost:8080/api/messages', messageForm, { headers })

    ElMessage.success('留言提交成功，我们会尽快回复您')
    resetForm()
    
    // 重新加载公开留言
    fetchPublicMessages()
  } catch (error: any) {
    console.error('提交留言失败:', error)
    ElMessage.error(error.response?.data?.message || '提交留言失败')
  } finally {
    submitLoading.value = false
  }
}

// 重置表单
const resetForm = () => {
  if (formRef.value) {
    formRef.value.resetFields()
  }
  Object.assign(messageForm, {
    name: '',
    email: '',
    subject: '',
    content: ''
  })
}

// 获取公开留言
const fetchPublicMessages = async () => {
  try {
    messagesLoading.value = true
    const response = await axios.get('http://localhost:8080/api/messages/public?limit=10')
    publicMessages.value = response.data.messages
  } catch (error) {
    console.error('获取留言失败:', error)
  } finally {
    messagesLoading.value = false
  }
}

onMounted(() => {
  fetchPublicMessages()
})
</script>

<style scoped>
.messages-page {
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
  padding: 3rem 2rem;
}

/* 留言表单 */
.message-form-card {
  margin-bottom: 2rem;
}

.message-form-card :deep(.el-card__header) {
  background: #f8f9fa;
  border-bottom: 2px solid #409EFF;
}

.message-form-card h3 {
  margin: 0;
  color: #2c3e50;
  font-size: 1.3rem;
}

.submit-btn {
  width: 120px;
  margin-right: 1rem;
}

/* 联系信息 */
.contact-card {
  height: fit-content;
}

.contact-card :deep(.el-card__header) {
  background: #f8f9fa;
  border-bottom: 2px solid #67C23A;
}

.contact-card h3 {
  margin: 0;
  color: #2c3e50;
  font-size: 1.3rem;
}

.contact-info {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.contact-item {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
}

.contact-icon {
  font-size: 1.5rem;
  margin-top: 0.2rem;
}

.contact-item h4 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
  font-size: 1.1rem;
}

.contact-item p {
  margin: 0.2rem 0;
  color: #2c3e50;
  font-weight: 500;
}

.sub-text {
  color: #666 !important;
  font-size: 0.9rem;
  font-weight: normal !important;
}

/* 公开留言 */
.public-messages-section {
  margin-top: 3rem;
}

.public-messages-section h3 {
  font-size: 1.8rem;
  margin-bottom: 2rem;
  color: #2c3e50;
  text-align: center;
}

.loading-container {
  padding: 2rem 0;
}

.no-messages {
  text-align: center;
  padding: 3rem 0;
}

.messages-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.message-card {
  transition: all 0.3s ease;
}

.message-card:hover {
  transform: translateY(-2px);
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #eee;
}

.message-info h4 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
  font-size: 1.1rem;
}

.message-subject {
  margin: 0 0 0.5rem 0;
  color: #409EFF;
  font-weight: 500;
}

.message-date {
  color: #999;
  font-size: 0.9rem;
}

.message-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.user-message {
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #409EFF;
}

.user-message p {
  margin: 0;
  line-height: 1.6;
  color: #2c3e50;
}

.admin-reply {
  padding: 1rem;
  background: #e8f4fd;
  border-radius: 8px;
  border-left: 4px solid #67C23A;
}

.reply-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  font-weight: bold;
  color: #409EFF;
}

.admin-reply p {
  margin: 0;
  line-height: 1.6;
  color: #2c3e50;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-header h1 {
    font-size: 2rem;
  }
  
  .container {
    padding: 2rem 1rem;
  }
  
  .container .el-row {
    flex-direction: column;
    gap: 2rem;
  }
  
  .contact-info {
    gap: 1.5rem;
  }
  
  .contact-item {
    flex-direction: column;
    gap: 0.5rem;
    text-align: center;
  }
  
  .message-header {
    flex-direction: column;
    gap: 0.5rem;
    align-items: flex-start;
  }
  
  .message-content {
    font-size: 0.9rem;
  }
}
</style> 