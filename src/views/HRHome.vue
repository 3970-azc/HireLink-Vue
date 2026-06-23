<template>
  <div class="hr-home-page">
    <!-- 顶部导航栏 -->
    <el-header class="page-header">
      <h2>HR 工作台</h2>
      <div class="header-actions">
        <span class="hr-name">{{ userStore.userInfo?.username }}，您好</span>
        <el-button type="primary" :icon="Plus" @click="openCreateDialog" class="action-btn">发布新职位</el-button>
        <el-button type="default" :icon="Message" @click="goToMessages" class="action-btn">消息中心</el-button>
        <el-button type="danger" plain :icon="SwitchButton" @click="handleLogout" class="logout-btn">退出登录</el-button>
      </div>
    </el-header>

    <!-- 职位列表区域 -->
    <div class="job-list-container">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-wrapper">
        <el-skeleton :rows="4" animated />
      </div>

      <!-- 空状态 -->
      <div v-else-if="jobs.length === 0" class="empty-wrapper">
        <el-empty description="您还没有发布任何职位">
          <el-button type="primary" @click="openCreateDialog" class="action-btn">发布第一个职位</el-button>
        </el-empty>
      </div>

      <!-- 职位卡片列表 -->
      <div v-else class="job-list">
        <el-card
          v-for="job in jobs"
          :key="job.id"
          class="job-card"
          :class="{ 'is-closed': job.status === 'closed' }"
          shadow="never"
        >
          <div class="job-card-header">
            <div class="job-title-section">
              <h3 class="job-title">{{ job.title }}</h3>
              <el-tag
                :type="job.status === 'open' ? 'success' : 'info'"
                size="small"
                class="status-tag"
              >
                {{ job.status === 'open' ? '在招' : '已关闭' }}
              </el-tag>
            </div>
            <span class="job-salary">{{ job.salaryMin }}K - {{ job.salaryMax }}K</span>
          </div>

          <div class="job-meta">
            <span>{{ job.city }}</span>
            <el-divider direction="vertical" />
            <span>{{ job.experienceRequire }}</span>
            <el-divider direction="vertical" />
            <span>{{ job.educationRequire }}</span>
          </div>

          <div class="job-tags" v-if="job.tags">
            <el-tag
              v-for="tag in job.tags.split(',')"
              :key="tag"
              size="small"
              type="info"
              class="tag-item"
            >
              {{ tag.trim() }}
            </el-tag>
          </div>

          <div class="job-desc">{{ truncateText(job.description, 120) }}</div>

          <div class="job-actions" v-if="job.status === 'open'">
            <el-button type="primary" size="small" :icon="Edit" @click="openEditDialog(job)" class="action-btn-small">
              编辑
            </el-button>
            <el-button type="warning" size="small" :icon="CircleClose" @click="handleCloseJob(job)" class="action-btn-small">
              关闭职位
            </el-button>
          </div>
        </el-card>
      </div>
    </div>

    <!-- 职位表单弹窗（发布/编辑共用） -->
    <job-form-dialog
      v-model:visible="dialogVisible"
      :is-edit="isEdit"
      :form-data="currentJob"
      :hr-user-id="currentHrUserId"
      @submit-success="onFormSuccess"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, CircleClose, SwitchButton, Message } from '@element-plus/icons-vue'
import { getJobsByHr, closeJob } from '../api/job'
import { useUserStore } from '../stores/user'
import JobFormDialog from '../components/JobFormDialog.vue'

const router = useRouter()
const userStore = useUserStore()

const jobs = ref([])
const loading = ref(true)
const dialogVisible = ref(false)
const isEdit = ref(false)
const currentJob = ref(null)
const currentHrUserId = ref(null)

/**
 * 加载 HR 自己的职位列表
 */
const loadJobs = async () => {
  loading.value = true
  try {
    const hrUserId = userStore.userInfo?.id
    if (!hrUserId) {
      router.push('/login')
      return
    }
    currentHrUserId.value = hrUserId

    const res = await getJobsByHr(hrUserId)
    if (res.code === 200) {
      jobs.value = res.data || []
    }
  } catch (error) {
    console.error('加载职位列表失败:', error)
    ElMessage.error('加载职位列表失败')
  } finally {
    loading.value = false
  }
}

/**
 * 打开「发布新职位」弹窗
 */
const openCreateDialog = () => {
  isEdit.value = false
  currentJob.value = null
  dialogVisible.value = true
}

/**
 * 打开「编辑职位」弹窗
 */
const openEditDialog = (job) => {
  isEdit.value = true
  currentJob.value = { ...job }
  dialogVisible.value = true
}

/**
 * 关闭职位（二次确认）
 */
const handleCloseJob = async (job) => {
  try {
    await ElMessageBox.confirm(
      `确定要关闭「${job.title}」吗？关闭后求职者将无法看到该职位。`,
      '关闭职位',
      {
        confirmButtonText: '确定关闭',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const res = await closeJob(job.id, currentHrUserId.value)
    if (res.code === 200) {
      ElMessage.success('职位已关闭')
      await loadJobs()
    } else {
      ElMessage.error(res.message || '操作失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('关闭职位失败:', error)
      ElMessage.error('操作失败，请稍后重试')
    }
  }
}

/**
 * 跳转到消息中心
 */
const goToMessages = () => {
  router.push('/hr/messages')
}

/**
 * 表单提交成功回调（刷新列表 + 关闭弹窗）
 */
const onFormSuccess = () => {
  dialogVisible.value = false
  loadJobs()
}

/**
 * 截断文本
 */
const truncateText = (text, maxLength) => {
  if (!text) return ''
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text
}

/**
 * 退出登录
 */
const handleLogout = () => {
  userStore.logout()
  router.push('/login')
}

onMounted(() => {
  if (userStore.userInfo?.role !== 'hr') {
    ElMessage.warning('请使用 HR 账号登录')
    router.push('/login')
    return
  }
  loadJobs()
})
</script>

<style scoped>
.hr-home-page {
  min-height: 100vh;
  background-image: url('@/assets/loginbg.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  position: relative;
}

.hr-home-page::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  z-index: 0;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 70px;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  position: relative;
  z-index: 1;
}

.page-header h2 {
  margin: 0;
  font-size: 24px;
  color: #ffffff;
  font-weight: 700;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  letter-spacing: 2px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.hr-name {
  font-size: 14px;
  color: #ffffff;
  font-weight: 600;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.action-btn {
  background: rgba(64, 158, 255, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 12px;
  font-weight: 600;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  color: #ffffff;
}

.action-btn:hover {
  background: rgba(64, 158, 255, 1);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(64, 158, 255, 0.4);
}

.logout-btn {
  background: rgba(245, 108, 108, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 12px;
  font-weight: 600;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  color: #ffffff;
}

.logout-btn:hover {
  background: rgba(245, 108, 108, 1);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(245, 108, 108, 0.4);
}

.job-list-container {
  max-width: 900px;
  margin: 24px auto;
  padding: 0 16px;
  position: relative;
  z-index: 1;
}

.loading-wrapper,
.empty-wrapper {
  display: flex;
  justify-content: center;
  padding: 60px 0;
}

:deep(.el-empty) {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(20px);
  border-radius: 16px;
  padding: 40px;
}

:deep(.el-empty__description) {
  color: rgba(255, 255, 255, 0.9);
}

.job-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.job-card {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
  padding: 20px;
}

.job-card:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.5);
  transform: translateY(-2px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.2);
}

.job-card.is-closed {
  opacity: 0.7;
}

.job-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.job-title-section {
  display: flex;
  align-items: center;
  gap: 8px;
}

.job-title {
  margin: 0;
  font-size: 18px;
  color: #ffffff;
  font-weight: 600;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.status-tag {
  background: rgba(103, 194, 58, 0.3);
  border: 1px solid rgba(103, 194, 58, 0.5);
  color: #ffffff;
}

.status-tag.el-tag--info {
  background: rgba(144, 147, 153, 0.3);
  border: 1px solid rgba(144, 147, 153, 0.5);
}

.job-salary {
  font-size: 18px;
  font-weight: 600;
  color: #ffd700;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.job-meta {
  display: flex;
  align-items: center;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 8px;
}

:deep(.job-meta .el-divider) {
  background-color: rgba(255, 255, 255, 0.3);
}

.job-tags {
  display: flex;
  gap: 6px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}

.tag-item {
  margin: 0;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: #ffffff;
}

.job-desc {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.6;
  margin-bottom: 12px;
}

.job-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.action-btn-small {
  background: rgba(64, 158, 255, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  font-weight: 600;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  color: #ffffff;
}

.action-btn-small:hover {
  background: rgba(64, 158, 255, 1);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.4);
}

.action-btn-small.el-button--warning {
  background: rgba(230, 162, 60, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.action-btn-small.el-button--warning:hover {
  background: rgba(230, 162, 60, 1);
  box-shadow: 0 4px 12px rgba(230, 162, 60, 0.4);
}

:deep(.el-button--default) {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.4);
  color: #ffffff;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

:deep(.el-button--default:hover) {
  background: rgba(255, 255, 255, 0.3);
  border-color: rgba(255, 255, 255, 0.6);
}
</style>