<template>
  <div class="candidate-home">
    <!-- 顶部导航 -->
    <div class="header">
      <div class="header-left">
        <h2>HireLink</h2>
      </div>
      <div class="header-right">
        <span class="username">{{ userStore.userInfo?.username }}</span>
        <el-button type="default" :icon="Message" @click="goToMessages">消息中心</el-button>
        <el-button type="default" :icon="User" @click="goToProfile">个人中心</el-button>
        <el-button type="text" @click="handleLogout">退出登录</el-button>
      </div>
    </div>

    <!-- 搜索栏 -->
    <div class="search-bar">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索职位、公司"
        prefix-icon="Search"
        class="search-input custom-input"
        clearable
      />
      <el-select 
        v-model="searchCity" 
        placeholder="城市" 
        clearable 
        class="search-select custom-select"
      >
        <el-option label="济宁" value="济宁" />
        <el-option label="济南" value="济南" />
        <el-option label="青岛" value="青岛" />
      </el-select>

      <div class="salary-range">
        <span class="range-label">薪资(K):</span>
        
        <el-input-number 
          v-model="salaryMin" 
          :min="0" 
          :max="salaryMax !== null ? salaryMax : 100" 
          placeholder="最低" 
          controls-position="right"
          class="range-input"
        />
        
        <span class="range-separator">-</span>
        
        <el-input-number 
          v-model="salaryMax" 
          :min="salaryMin !== null ? salaryMin : 0" 
          :max="100" 
          placeholder="最高" 
          controls-position="right"
          class="range-input"
        />
      </div>

      <el-button type="primary" @click="fetchJobs" class="search-btn">搜索</el-button>
    </div>

    <!-- 职位列表 -->
    <div class="job-list" v-loading="loading">
      <div
        v-for="job in filteredJobs"
        :key="job.id"
        class="job-card"
        @click="$router.push(`/job/${job.id}`)"
        style="cursor: pointer"
      >
        <div class="job-main">
          <div class="job-title">{{ job.title }}</div>
          <div class="job-salary">{{ job.salaryMin }}K-{{ job.salaryMax }}K</div>
        </div>
        <div class="job-company">
          <span>{{ job.companyName }}</span>
          <span class="job-scale">{{ job.companyScale }}</span>
          <span class="job-industry">{{ job.industry }}</span>
        </div>
        <div class="job-tags">
          <el-tag
            v-for="tag in job.tags.split(',')"
            :key="tag"
            size="small"
            class="tag"
            effect="plain"
          >
            {{ tag }}
          </el-tag>
        </div>
        <div class="job-footer">
          <div class="job-hr">
            <span class="hr-name">{{ job.hrName }} · {{ job.hrPosition }}</span>
            <span class="job-city">{{ job.city }}</span>
          </div>
          <el-button
            type="danger"
            size="small"
            text
            @click="blockJob(job)"
            class="block-btn"
          >
            屏蔽
          </el-button>
        </div>
      </div>

      <el-empty v-if="!loading && filteredJobs.length === 0" description="暂无职位" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { getJobList } from '@/api/job'
import { ElMessage } from 'element-plus'
import { User, Message } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

const jobList = ref([])
const loading = ref(false)

const searchKeyword = ref('')
const searchCity = ref('')
const salaryMin = ref(null)
const salaryMax = ref(null)

const blockedIds = ref([])

const filteredJobs = computed(() => {
  let list = jobList.value.filter(job => !blockedIds.value.includes(job.id))
  
  if (searchKeyword.value) {
    const kw = searchKeyword.value.toLowerCase()
    list = list.filter(job =>
      job.title.toLowerCase().includes(kw) ||
      job.companyName.toLowerCase().includes(kw)
    )
  }

  if (searchCity.value) {
    list = list.filter(job => job.city === searchCity.value)
  }

  if (salaryMin.value !== null || salaryMax.value !== null) {
    list = list.filter(job => {
      const jobMin = job.salaryMin
      const jobMax = job.salaryMax
      
      if (salaryMin.value !== null && jobMax < salaryMin.value) return false
      
      if (salaryMax.value !== null && jobMin > salaryMax.value) return false
      
      return true
    })
  }

  return list
})

async function fetchJobs() {
  loading.value = true
  try {
    const res = await getJobList()
    jobList.value = res.data
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

function blockJob(job) {
  blockedIds.value.push(job.id)
  ElMessage.info('已屏蔽该职位（刷新后恢复）')
}

function goToProfile() {
  router.push('/candidate/profile')
}

function goToMessages() {
  router.push('/candidate/messages')
}

function handleLogout() {
  userStore.logout()
  router.push('/login')
}

onMounted(() => {
  fetchJobs()
})
</script>

<style scoped>
.candidate-home {
  min-height: 100vh;
  width: 100%;
  position: relative;
  background-image: url('@/assets/loginbg.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
}

.candidate-home::before {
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

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 20px;
  max-width: 900px;
  margin-left: auto;
  margin-right: auto;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  position: relative;
  z-index: 1;
}

.header-left h2 {
  margin: 0;
  color: #ffffff;
  font-size: 28px;
  font-weight: 700;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  letter-spacing: 2px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.username {
  margin-right: 10px;
  color: #ffffff;
  font-weight: 600;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.search-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  align-items: center;
  padding: 20px;
  max-width: 900px;
  margin-left: auto;
  margin-right: auto;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  position: relative;
  z-index: 1;
}

.custom-input {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 12px;
  transition: all 0.3s ease;
}

.custom-input:hover {
  background: rgba(255, 255, 255, 0.25);
  border-color: rgba(255, 255, 255, 0.5);
}

.custom-input:focus-within {
  background: rgba(255, 255, 255, 0.3);
  border-color: rgba(255, 255, 255, 0.6);
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.1);
}

:deep(.custom-input .el-input__wrapper) {
  background: transparent;
  box-shadow: none;
  padding: 0 15px;
}

:deep(.custom-input .el-input__inner) {
  color: #ffffff;
  font-size: 15px;
}

:deep(.custom-input .el-input__inner::placeholder) {
  color: rgba(255, 255, 255, 0.7);
}

:deep(.custom-input .el-input__prefix) {
  color: rgba(255, 255, 255, 0.8);
}

.custom-select {
  width: 140px;
}

:deep(.custom-select .el-select__wrapper) {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 12px;
  box-shadow: none;
  padding: 8px 15px;
  min-height: 40px;
  transition: all 0.3s ease;
}

:deep(.custom-select .el-select__wrapper:hover) {
  background: rgba(255, 255, 255, 0.25);
  border-color: rgba(255, 255, 255, 0.5);
}

:deep(.custom-select .el-select__wrapper.is-focused) {
  background: rgba(255, 255, 255, 0.3);
  border-color: rgba(255, 255, 255, 0.6);
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.1);
}

:deep(.custom-select .el-select__selected-item) {
  color: #ffffff;
  font-size: 15px;
}

:deep(.custom-select .el-select__placeholder) {
  color: rgba(255, 255, 255, 0.7);
  font-size: 15px;
}

:deep(.custom-select .el-select__caret) {
  color: rgba(255, 255, 255, 0.8);
}

.salary-range {
  display: flex;
  align-items: center;
  gap: 5px;
}

.range-label {
  font-size: 14px;
  color: #ffffff;
  white-space: nowrap;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.range-input {
  width: 90px;
}

:deep(.range-input .el-input-number__decrease),
:deep(.range-input .el-input-number__increase) {
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
  border-color: rgba(255, 255, 255, 0.3);
}

:deep(.range-input .el-input__wrapper) {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: none;
}

:deep(.range-input .el-input__inner) {
  color: #ffffff;
}

.range-separator {
  color: rgba(255, 255, 255, 0.8);
}

.search-btn {
  height: 40px;
  background: rgba(64, 158, 255, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 12px;
  font-weight: 600;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  color: #ffffff;
}

.search-btn:hover {
  background: rgba(64, 158, 255, 1);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(64, 158, 255, 0.4);
}

.job-list {
  min-height: 200px;
  position: relative;
  z-index: 1;
  max-width: 900px;
  margin-left: auto;
  margin-right: auto;
  padding: 0 20px;
}

.job-card {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  padding: 20px;
  margin-bottom: 12px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
}

.job-card:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.5);
  transform: translateY(-2px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.2);
}

.job-main {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.job-title {
  font-size: 18px;
  font-weight: 600;
  color: #ffffff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.job-salary {
  font-size: 16px;
  color: #ffd700;
  font-weight: 600;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.job-company {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 8px;
}

.job-scale, .job-industry {
  margin-left: 10px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 13px;
}

.job-tags {
  margin-bottom: 8px;
}

.tag {
  margin-right: 6px;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: #ffffff;
}

.job-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
}

.hr-name {
  margin-right: 10px;
  color: rgba(255, 255, 255, 0.9);
}

.job-city {
  color: rgba(255, 255, 255, 0.7);
}

.block-btn {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
}

.block-btn:hover {
  color: #ffffff;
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

:deep(.el-button--text) {
  color: rgba(255, 255, 255, 0.9);
}

:deep(.el-button--text:hover) {
  color: #ffffff;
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
</style>