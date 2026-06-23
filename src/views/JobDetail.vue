<template>
  <div class="job-detail-page">
    <div class="back-btn">
      <el-button text @click="$router.back()" class="back-button">← 返回职位列表</el-button>
    </div>
    
    <el-card v-if="job" class="job-card" shadow="never">
      <div class="job-header">
        <h1>{{ job.title }}</h1>
        <div class="salary">{{ job.salaryMin }}K-{{ job.salaryMax }}K</div>
      </div>
      
      <div class="company-info">
        <h3>{{ job.companyName }}</h3>
        <p>{{ job.companyScale }} | {{ job.industry }} | {{ job.companyAddress }}</p>
      </div>
      
      <div class="tags">
        <el-tag v-for="tag in job.tags.split(',')" :key="tag" effect="plain" class="tag">
          {{ tag }}
        </el-tag>
      </div>
      
      <el-divider />
      
      <div class="detail-section">
        <h4>职位描述</h4>
        <p class="description">{{ job.description }}</p>
      </div>
      
      <div class="detail-section">
        <h4>任职要求</h4>
        <el-descriptions :column="2" border class="custom-descriptions">
          <el-descriptions-item label="经验要求">{{ job.experienceRequire }}</el-descriptions-item>
          <el-descriptions-item label="学历要求">{{ job.educationRequire }}</el-descriptions-item>
          <el-descriptions-item label="工作城市">{{ job.city }}</el-descriptions-item>
          <el-descriptions-item label="发布时间">{{ job.createdAt?.substring(0, 10) }}</el-descriptions-item>
        </el-descriptions>
      </div>
      
      <div class="detail-section">
        <h4>HR 信息</h4>
        <p class="hr-info">{{ job.hrName }} · {{ job.hrPosition }}</p>
      </div>
      
      <div class="detail-section">
        <h4>公司介绍</h4>
        <p class="company-desc">{{ job.companyDescription }}</p>
      </div>
      
      <div class="action-bar">
        <el-button type="primary" size="large" @click="handleContact" :loading="contacting" class="contact-btn">
          立即沟通
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { getJobDetail, startConversation } from '@/api/job'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const job = ref(null)
const loading = ref(false)
const contacting = ref(false)

onMounted(async () => {
  const jobId = route.params.id
  loading.value = true
  try {
    const res = await getJobDetail(jobId)
    job.value = res.data
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
})

/**
 * 发起沟通：创建会话并直接跳转到聊天页
 */
const handleContact = async () => {
  // 检查登录状态
  if (!userStore.userInfo) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }

  // 检查角色
  if (userStore.userInfo.role !== 'candidate') {
    ElMessage.warning('仅求职者可发起沟通')
    return
  }

  contacting.value = true
  try {
    const res = await startConversation({
      jobId: job.value.id,
      userId: userStore.userInfo.id,
      message: '您好，我对贵公司的该岗位很感兴趣，期待您的回复。'
    })

    if (res.code === 200) {
      // 会话创建成功（或已存在），直接跳转到聊天页
      const conversationId = res.data.id
      ElMessage.success('已进入聊天')
      router.push(`/candidate/chat/${conversationId}`)
    }
  } catch (error) {
    console.error('发起沟通失败:', error)
    ElMessage.error('发起沟通失败，请稍后重试')
  } finally {
    contacting.value = false
  }
}
</script>

<style scoped>
.job-detail-page {
  min-height: 100vh;
  padding: 20px;
  position: relative;
  background-image: url('@/assets/loginbg.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
}

.job-detail-page::before {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  z-index: 0;
  pointer-events: none;
}

.back-btn {
  margin-bottom: 20px;
  position: relative;
  z-index: 1;
  max-width: 800px;
  margin-left: auto;
  margin-right: auto;
}

.back-button {
  color: #ffffff;
  font-size: 15px;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
}

.back-button:hover {
  color: #ffffff;
  transform: translateX(-5px);
}

.job-card {
  max-width: 800px;
  margin: 0 auto;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  padding: 30px;
  position: relative;
  z-index: 1;
}

.job-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.job-header h1 {
  margin: 0;
  font-size: 28px;
  color: #ffffff;
  font-weight: 700;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.salary {
  font-size: 24px;
  color: #ffd700;
  font-weight: 700;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.company-info {
  margin: 20px 0;
}

.company-info h3 {
  margin: 0 0 8px 0;
  font-size: 20px;
  color: #ffffff;
  font-weight: 600;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.company-info p {
  margin: 0;
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
}

.tags {
  margin: 15px 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: #ffffff;
  font-size: 13px;
}

:deep(.el-divider) {
  background-color: rgba(255, 255, 255, 0.3);
  margin: 25px 0;
}

.detail-section {
  margin: 25px 0;
}

.detail-section h4 {
  margin-bottom: 12px;
  color: #ffffff;
  font-size: 18px;
  font-weight: 600;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.description {
  white-space: pre-wrap;
  line-height: 1.8;
  color: rgba(255, 255, 255, 0.9);
  font-size: 15px;
}

.custom-descriptions {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  overflow: hidden;
}

:deep(.custom-descriptions .el-descriptions__header) {
  display: none;
}

:deep(.custom-descriptions .el-descriptions__body) {
  background: transparent;
}

:deep(.custom-descriptions .el-descriptions__table) {
  background: transparent;
}

:deep(.custom-descriptions .el-descriptions__label) {
  background: rgba(255, 255, 255, 0.15);
  color: rgba(255, 255, 255, 0.9);
  font-weight: 600;
}

:deep(.custom-descriptions .el-descriptions__content) {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.95);
}

:deep(.custom-descriptions .el-descriptions__cell) {
  border-color: rgba(255, 255, 255, 0.2);
}

.hr-info {
  color: rgba(255, 255, 255, 0.9);
  font-size: 15px;
  margin: 0;
}

.company-desc {
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.8;
  font-size: 15px;
  margin: 0;
}

.action-bar {
  margin-top: 35px;
  text-align: center;
  padding-top: 25px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}

.contact-btn {
  min-width: 200px;
  height: 50px;
  background: rgba(64, 158, 255, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 2px;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  color: #ffffff;
}

.contact-btn:hover {
  background: rgba(64, 158, 255, 1);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(64, 158, 255, 0.4);
}

:deep(.el-button--text) {
  color: rgba(255, 255, 255, 0.9);
}

:deep(.el-button--text:hover) {
  color: #ffffff;
}

:deep(.el-loading-mask) {
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(5px);
}
</style>