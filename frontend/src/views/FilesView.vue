<template>
  <div class="files-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="container">
        <h1>文件管理</h1>
        <p>上传和管理您的文件资源</p>
      </div>
    </div>

    <div class="container">
      <!-- 文件上传区域 -->
      <el-card class="upload-card">
        <template #header>
          <h3>文件上传</h3>
        </template>
        
        <el-upload
          class="upload-dragger"
          :action="uploadUrl"
          :headers="uploadHeaders"
          :on-success="handleUploadSuccess"
          :on-error="handleUploadError"
          :before-upload="beforeUpload"
          drag
          multiple
        >
          <el-icon class="el-icon--upload">
            <UploadFilled />
          </el-icon>
          <div class="el-upload__text">
            将文件拖到此处，或<em>点击上传</em>
          </div>
          <template #tip>
            <div class="el-upload__tip">
              支持 jpg/png/gif/mp4/pdf/doc/xls 等格式，单个文件大小不超过100MB
            </div>
          </template>
        </el-upload>
      </el-card>

      <!-- 文件筛选 -->
      <div class="filter-section">
        <el-row :gutter="20" align="middle">
          <el-col :span="6">
            <el-select 
              v-model="selectedCategory" 
              placeholder="文件类型"
              @change="fetchFiles"
              clearable
            >
              <el-option label="全部" value="" />
              <el-option label="图片" value="image" />
              <el-option label="视频" value="video" />
              <el-option label="文档" value="document" />
              <el-option label="其他" value="other" />
            </el-select>
          </el-col>
          <el-col :span="6">
            <el-button type="primary" @click="fetchFiles">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </el-col>
        </el-row>
      </div>

      <!-- 文件列表 -->
      <el-card class="files-card">
        <template #header>
          <div class="card-header">
            <h3>我的文件</h3>
            <span class="file-count">共 {{ totalFiles }} 个文件</span>
          </div>
        </template>

        <div v-if="loading" class="loading-container">
          <el-skeleton :rows="5" animated />
        </div>

        <div v-else-if="files.length === 0" class="no-files">
          <el-empty description="暂无文件" />
        </div>

        <div v-else>
          <el-table :data="files" stripe class="files-table">
            <el-table-column label="文件" min-width="300">
              <template #default="scope">
                <div class="file-info">
                  <el-icon class="file-icon" :color="getFileIconColor(scope.row.category)">
                    <component :is="getFileIcon(scope.row.category)" />
                  </el-icon>
                  <div class="file-details">
                    <div class="file-name">{{ scope.row.original_name }}</div>
                    <div class="file-meta">
                      {{ formatFileSize(scope.row.file_size) }} · 
                      {{ formatDate(scope.row.created_at) }}
                    </div>
                  </div>
                </div>
              </template>
            </el-table-column>

            <el-table-column prop="category" label="类型" width="100">
              <template #default="scope">
                <el-tag :type="getCategoryTagType(scope.row.category)" size="small">
                  {{ getCategoryName(scope.row.category) }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column prop="download_count" label="下载次数" width="120" sortable />

            <el-table-column prop="is_public" label="公开状态" width="100">
              <template #default="scope">
                <el-switch
                  v-model="scope.row.is_public"
                  @change="togglePublicStatus(scope.row)"
                  active-text="公开"
                  inactive-text="私有"
                />
              </template>
            </el-table-column>

            <el-table-column label="操作" width="200" fixed="right">
              <template #default="scope">
                <el-button 
                  type="primary" 
                  size="small" 
                  @click="downloadFile(scope.row)"
                >
                  <el-icon><Download /></el-icon>
                  下载
                </el-button>
                <el-button 
                  type="danger" 
                  size="small" 
                  @click="deleteFile(scope.row)"
                >
                  <el-icon><Delete /></el-icon>
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <!-- 分页 -->
          <div class="pagination-container">
            <el-pagination
              v-model:current-page="currentPage"
              v-model:page-size="pageSize"
              :total="totalFiles"
              :page-sizes="[10, 20, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              @current-change="fetchFiles"
              @size-change="fetchFiles"
            />
          </div>
        </div>
      </el-card>

      <!-- 公开文件展示 -->
      <el-card class="public-files-card">
        <template #header>
          <h3>公开文件</h3>
        </template>

        <div v-if="publicFilesLoading" class="loading-container">
          <el-skeleton :rows="3" animated />
        </div>

        <div v-else-if="publicFiles.length === 0" class="no-files">
          <el-empty description="暂无公开文件" />
        </div>

        <div v-else class="public-files-grid">
          <div 
            v-for="file in publicFiles" 
            :key="file.id"
            class="public-file-card"
          >
            <div class="file-preview">
              <el-icon class="preview-icon" :color="getFileIconColor(file.category)">
                <component :is="getFileIcon(file.category)" />
              </el-icon>
            </div>
            <div class="file-info">
              <h4>{{ file.original_name }}</h4>
              <p>{{ formatFileSize(file.file_size) }}</p>
              <p>下载: {{ file.download_count }} 次</p>
            </div>
            <div class="file-actions">
              <el-button type="primary" size="small" @click="downloadPublicFile(file)">
                <el-icon><Download /></el-icon>
                下载
              </el-button>
            </div>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  UploadFilled,
  Refresh,
  Download,
  Delete,
  Picture,
  VideoPlay,
  Document,
  Files
} from '@element-plus/icons-vue'
import axios from 'axios'

const loading = ref(false)
const publicFilesLoading = ref(false)
const files = ref<any[]>([])
const publicFiles = ref<any[]>([])
const selectedCategory = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const totalFiles = ref(0)

// 上传配置
const uploadUrl = 'http://localhost:8080/api/files/upload'
const uploadHeaders = computed(() => {
  const token = localStorage.getItem('token')
  return token ? { Authorization: `Bearer ${token}` } : {}
})

// 获取文件图标
const getFileIcon = (category: string) => {
  switch (category) {
    case 'image': return Picture
    case 'video': return VideoPlay
    case 'document': return Document
    default: return Files
  }
}

// 获取文件图标颜色
const getFileIconColor = (category: string) => {
  switch (category) {
    case 'image': return '#67C23A'
    case 'video': return '#E6A23C'
    case 'document': return '#409EFF'
    default: return '#909399'
  }
}

// 获取分类标签类型
const getCategoryTagType = (category: string) => {
  switch (category) {
    case 'image': return 'success'
    case 'video': return 'warning'
    case 'document': return 'primary'
    default: return 'info'
  }
}

// 获取分类名称
const getCategoryName = (category: string) => {
  switch (category) {
    case 'image': return '图片'
    case 'video': return '视频'
    case 'document': return '文档'
    default: return '其他'
  }
}

// 格式化文件大小
const formatFileSize = (size: number) => {
  if (size < 1024) return size + ' B'
  if (size < 1024 * 1024) return (size / 1024).toFixed(1) + ' KB'
  if (size < 1024 * 1024 * 1024) return (size / (1024 * 1024)).toFixed(1) + ' MB'
  return (size / (1024 * 1024 * 1024)).toFixed(1) + ' GB'
}

// 格式化日期
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('zh-CN')
}

// 上传前检查
const beforeUpload = (file: File) => {
  const token = localStorage.getItem('token')
  if (!token) {
    ElMessage.error('请先登录')
    return false
  }
  
  const maxSize = 100 * 1024 * 1024 // 100MB
  if (file.size > maxSize) {
    ElMessage.error('文件大小不能超过100MB')
    return false
  }
  
  return true
}

// 上传成功
const handleUploadSuccess = (response: any) => {
  ElMessage.success('文件上传成功')
  fetchFiles()
}

// 上传失败
const handleUploadError = (error: any) => {
  console.error('上传失败:', error)
  ElMessage.error('文件上传失败')
}

// 获取文件列表
const fetchFiles = async () => {
  try {
    loading.value = true
    const token = localStorage.getItem('token')
    
    if (!token) {
      ElMessage.error('请先登录')
      return
    }

    const params: any = {
      page: currentPage.value,
      limit: pageSize.value
    }
    
    if (selectedCategory.value) {
      params.category = selectedCategory.value
    }

    const response = await axios.get('http://localhost:8080/api/files/my-files', {
      headers: { Authorization: `Bearer ${token}` },
      params
    })

    files.value = response.data.files
    totalFiles.value = response.data.pagination.total
  } catch (error: any) {
    console.error('获取文件列表失败:', error)
    ElMessage.error(error.response?.data?.message || '获取文件列表失败')
  } finally {
    loading.value = false
  }
}

// 获取公开文件列表
const fetchPublicFiles = async () => {
  try {
    publicFilesLoading.value = true
    const response = await axios.get('http://localhost:8080/api/files/public?limit=6')
    publicFiles.value = response.data.files
  } catch (error) {
    console.error('获取公开文件失败:', error)
  } finally {
    publicFilesLoading.value = false
  }
}

// 切换公开状态
const togglePublicStatus = async (file: any) => {
  try {
    const token = localStorage.getItem('token')
    await axios.put(`http://localhost:8080/api/files/${file.id}/public`, 
      { isPublic: file.is_public },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    
    ElMessage.success(`文件已设为${file.is_public ? '公开' : '私有'}`)
    fetchPublicFiles() // 刷新公开文件列表
  } catch (error: any) {
    console.error('更新文件状态失败:', error)
    ElMessage.error('更新文件状态失败')
    // 恢复原状态
    file.is_public = !file.is_public
  }
}

// 下载文件
const downloadFile = (file: any) => {
  window.open(`http://localhost:8080/api/files/${file.id}/download`)
}

// 下载公开文件
const downloadPublicFile = (file: any) => {
  window.open(`http://localhost:8080/api/files/${file.id}/download`)
}

// 删除文件
const deleteFile = async (file: any) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这个文件吗？删除后无法恢复。',
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )

    const token = localStorage.getItem('token')
    await axios.delete(`http://localhost:8080/api/files/${file.id}`, {
      headers: { Authorization: `Bearer ${token}` }
    })

    ElMessage.success('文件删除成功')
    fetchFiles()
    fetchPublicFiles()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('删除文件失败:', error)
      ElMessage.error('删除文件失败')
    }
  }
}

onMounted(() => {
  const token = localStorage.getItem('token')
  if (token) {
    fetchFiles()
  }
  fetchPublicFiles()
})
</script>

<style scoped>
.files-page {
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

/* 上传区域 */
.upload-card {
  margin-bottom: 2rem;
}

.upload-card :deep(.el-card__header) {
  background: #f8f9fa;
  border-bottom: 2px solid #409EFF;
}

.upload-card h3 {
  margin: 0;
  color: #2c3e50;
  font-size: 1.3rem;
}

.upload-dragger {
  width: 100%;
}

.upload-dragger :deep(.el-upload-dragger) {
  width: 100%;
  height: 200px;
}

/* 筛选区域 */
.filter-section {
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

/* 文件列表 */
.files-card {
  margin-bottom: 2rem;
}

.files-card :deep(.el-card__header) {
  background: #f8f9fa;
  border-bottom: 2px solid #67C23A;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  margin: 0;
  color: #2c3e50;
  font-size: 1.3rem;
}

.file-count {
  color: #666;
  font-size: 0.9rem;
}

.loading-container {
  padding: 2rem 0;
}

.no-files {
  text-align: center;
  padding: 3rem 0;
}

.files-table {
  margin-bottom: 1rem;
}

.file-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.file-icon {
  font-size: 2rem;
}

.file-details {
  flex: 1;
}

.file-name {
  font-weight: 500;
  color: #2c3e50;
  margin-bottom: 0.2rem;
}

.file-meta {
  font-size: 0.8rem;
  color: #999;
}

.pagination-container {
  margin-top: 2rem;
  text-align: center;
}

/* 公开文件 */
.public-files-card {
  margin-bottom: 2rem;
}

.public-files-card :deep(.el-card__header) {
  background: #f8f9fa;
  border-bottom: 2px solid #E6A23C;
}

.public-files-card h3 {
  margin: 0;
  color: #2c3e50;
  font-size: 1.3rem;
}

.public-files-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1.5rem;
}

.public-file-card {
  padding: 1.5rem;
  background: white;
  border: 1px solid #eee;
  border-radius: 8px;
  text-align: center;
  transition: all 0.3s ease;
}

.public-file-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.file-preview {
  margin-bottom: 1rem;
}

.preview-icon {
  font-size: 3rem;
}

.public-file-card .file-info h4 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
  font-size: 1rem;
  word-break: break-all;
}

.public-file-card .file-info p {
  margin: 0.2rem 0;
  color: #666;
  font-size: 0.9rem;
}

.file-actions {
  margin-top: 1rem;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-header h1 {
    font-size: 2rem;
  }
  
  .container {
    padding: 2rem 1rem;
  }
  
  .upload-dragger :deep(.el-upload-dragger) {
    height: 150px;
  }
  
  .filter-section .el-row {
    flex-direction: column;
    gap: 1rem;
  }
  
  .files-table {
    font-size: 0.9rem;
  }
  
  .file-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
  
  .public-files-grid {
    grid-template-columns: 1fr;
  }
  
  .pagination-container :deep(.el-pagination) {
    justify-content: center;
    flex-wrap: wrap;
  }
}
</style> 