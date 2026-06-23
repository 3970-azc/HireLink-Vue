<template>
  <div class="profile-page">
    <!-- 顶部导航栏 -->
    <el-header class="page-header">
      <el-button @click="goBack" :icon="ArrowLeft" class="back-btn">返回职位列表</el-button>
      <h2>个人中心</h2>
      <div></div>
    </el-header>

    <el-container class="profile-container">
      <!-- 左侧：档案编辑 -->
      <el-aside width="420px" class="profile-aside">
        <el-card shadow="never" class="glass-card">
          <template #header>
            <div class="card-header">
              <span>个人资料</span>
              <el-button type="primary" size="small" @click="saveProfile" :loading="profileSaving" class="save-btn">
                保存资料
              </el-button>
            </div>
          </template>

          <el-form :model="profileForm" label-width="90px" size="default">
            <el-form-item label="真实姓名">
              <el-input v-model="profileForm.realName" placeholder="请输入真实姓名" class="custom-input" />
            </el-form-item>

            <el-form-item label="性别">
              <el-radio-group v-model="profileForm.gender" class="custom-radio-group">
                <el-radio :value="0">未知</el-radio>
                <el-radio :value="1">男</el-radio>
                <el-radio :value="2">女</el-radio>
              </el-radio-group>
            </el-form-item>

            <el-form-item label="出生日期">
              <el-date-picker
                v-model="profileForm.birthDate"
                type="date"
                placeholder="选择日期"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                style="width: 100%"
                class="custom-date-picker"
              />
            </el-form-item>

            <el-form-item label="当前状态">
              <el-select v-model="profileForm.currentStatus" placeholder="请选择当前状态" style="width: 100%" class="custom-select">
                <el-option label="离职-随时到岗" value="离职-随时到岗" />
                <el-option label="在职-暂不观望" value="在职-暂不观望" />
                <el-option label="在职-看机会" value="在职-看机会" />
                <el-option label="应届毕业生" value="应届毕业生" />
              </el-select>
            </el-form-item>

            <el-form-item label="所在城市">
              <el-input v-model="profileForm.city" placeholder="请输入所在城市" class="custom-input" />
            </el-form-item>

            <el-form-item label="意向城市">
              <el-input v-model="profileForm.intendedCity" placeholder="多个城市用逗号分隔，如：济南,青岛" class="custom-input" />
            </el-form-item>

            <el-form-item label="意向岗位">
              <el-input v-model="profileForm.intendedJob" placeholder="如：Java后端开发工程师" class="custom-input" />
            </el-form-item>

            <el-form-item label="技能标签">
              <el-input
                v-model="profileForm.skills"
                placeholder="多个技能用逗号分隔，如：Java,Spring Boot"
                type="textarea"
                :rows="2"
                class="custom-textarea"
              />
            </el-form-item>
          </el-form>
        </el-card>
      </el-aside>

      <!-- 右侧：简历编辑 -->
      <el-main class="profile-main">
        <resume-editor
          v-if="candidateId !== null"
          :candidate-id="candidateId"
          @resume-saved="onResumeSaved"
        />
        
        <el-empty v-else description="加载中..." class="glass-empty" />
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft } from '@element-plus/icons-vue'
import { getProfile, updateProfile } from '../api/candidate'
import { useUserStore } from '../stores/user'
import ResumeEditor from '../components/ResumeEditor.vue'

const router = useRouter()
const userStore = useUserStore()

const profileSaving = ref(false)
const candidateId = ref(null)  // candidate_profile 表主键

// 档案表单
const profileForm = reactive({
  realName: '',
  gender: 0,
  birthDate: '',
  currentStatus: '',
  city: '',
  intendedCity: '',
  intendedJob: '',
  skills: ''
})

/**
 * 加载档案数据
 */
const loadProfile = async () => {
  try {
    const userId = userStore.userInfo?.id
    if (!userId) {
      ElMessage.error('请先登录')
      router.push('/login')
      return
    }

    console.log('🔍 加载用户资料，userId:', userId)
    
    const res = await getProfile(userId)
    console.log('📦 API 返回数据:', res)
    
    // 兼容多种返回格式
    let userData
    if (res.code === 200) {
      // 格式1: { code: 200, data: {...} }
      userData = res.data
    } else if (res.data?.code === 200) {
      // 格式2: { data: { code: 200, data: {...} } }
      userData = res.data.data
    } else if (res.data?.id) {
      // 格式3: 直接返回用户资料 { id: 5, realName: "张三", ... }
      userData = res.data
    } else {
      console.error('❌ 无法解析的数据格式:', res)
      ElMessage.error('数据格式错误')
      return
    }
    
    console.log('✅ 解析后的用户资料:', userData)
    
    if (!userData || !userData.id) {
      console.warn('⚠️ 用户资料为空，可能是新用户')
      candidateId.value = null
      return
    }
    
    candidateId.value = userData.id  // 保存 candidate_profile 的 id
    console.log('🆔 [关键] candidateId 已设置为:', candidateId.value, '类型:', typeof candidateId.value)

    // 填充表单（注意：gender 为 0 时也是有效值，不能用 ||）
    profileForm.realName = userData.realName || ''
    profileForm.gender = userData.gender ?? 0
    profileForm.birthDate = userData.birthDate || ''
    profileForm.currentStatus = userData.currentStatus || ''
    profileForm.city = userData.city || ''
    profileForm.intendedCity = userData.intendedCity || ''
    profileForm.intendedJob = userData.intendedJob || ''
    profileForm.skills = userData.skills || ''
    
    console.log('📝 表单已更新:', profileForm)
    
  } catch (error) {
    console.error('❌ 加载档案失败:', error)
    ElMessage.error('加载个人资料失败')
  }
}

/**
 * 保存档案
 */
const saveProfile = async () => {
  profileSaving.value = true
  try {
    const userId = userStore.userInfo?.id
    if (!userId) {
      ElMessage.error('请先登录')
      return
    }
    
    console.log('💾 保存用户资料，userId:', userId, 'data:', profileForm)
    
    const res = await updateProfile(userId, profileForm)
    console.log('📦 保存响应:', res)
    
    if (res.code === 200 || res.data?.code === 200) {
      ElMessage.success('个人资料保存成功')
      // 重新加载以确认数据已保存
      await loadProfile()
    } else {
      ElMessage.error(res.message || res.data?.message || '保存失败')
    }
  } catch (error) {
    console.error('❌ 保存档案失败:', error)
    ElMessage.error('保存失败，请稍后重试')
  } finally {
    profileSaving.value = false
  }
}

/**
 * 简历保存成功回调
 */
const onResumeSaved = () => {
  ElMessage.success('简历保存成功')
}

/**
 * 返回职位列表
 */
const goBack = () => {
  router.push('/candidate')
}

onMounted(() => {
  loadProfile()
})
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  position: relative;
  background-image: url('@/assets/loginbg.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
}

.profile-page::before {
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

.back-btn {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.4);
  color: #ffffff;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  border-radius: 12px;
}

.back-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  border-color: rgba(255, 255, 255, 0.6);
  transform: translateX(-5px);
}

.profile-container {
  max-width: 1200px;
  margin: 24px auto;
  padding: 0 24px;
  gap: 24px;
  position: relative;
  z-index: 1;
}

.profile-aside {
  flex-shrink: 0;
}

.glass-card {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
}

:deep(.glass-card .el-card__header) {
  background: rgba(255, 255, 255, 0.1);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  padding: 18px 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header span {
  font-size: 18px;
  font-weight: 600;
  color: #ffffff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.save-btn {
  background: rgba(64, 158, 255, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 12px;
  font-weight: 600;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  color: #ffffff;
}

.save-btn:hover {
  background: rgba(64, 158, 255, 1);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(64, 158, 255, 0.4);
}

:deep(.glass-card .el-card__body) {
  padding: 25px 20px;
}

:deep(.el-form-item__label) {
  color: rgba(255, 255, 255, 0.95);
  font-weight: 500;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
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

.custom-radio-group {
  display: flex;
  gap: 15px;
}

:deep(.custom-radio-group .el-radio) {
  color: rgba(255, 255, 255, 0.95);
  margin-right: 0;
}

:deep(.custom-radio-group .el-radio__input.is-checked + .el-radio__label) {
  color: #ffffff;
}

:deep(.custom-radio-group .el-radio__inner) {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.4);
}

:deep(.custom-radio-group .el-radio__input.is-checked .el-radio__inner) {
  background: rgba(64, 158, 255, 0.85);
  border-color: rgba(64, 158, 255, 1);
}

.custom-date-picker {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 12px;
}

:deep(.custom-date-picker .el-input__wrapper) {
  background: transparent;
  box-shadow: none;
  padding: 0 15px;
}

:deep(.custom-date-picker .el-input__inner) {
  color: #ffffff;
}

:deep(.custom-date-picker .el-input__inner::placeholder) {
  color: rgba(255, 255, 255, 0.7);
}

.custom-select {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 12px;
}

:deep(.custom-select .el-select__wrapper) {
  background: transparent;
  box-shadow: none;
  padding: 8px 15px;
  min-height: 40px;
}

:deep(.custom-select .el-select__selected-item) {
  color: #ffffff;
}

:deep(.custom-select .el-select__placeholder) {
  color: rgba(255, 255, 255, 0.7);
}

:deep(.custom-select .el-select__caret) {
  color: rgba(255, 255, 255, 0.8);
}

.custom-textarea {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 12px;
}

:deep(.custom-textarea .el-textarea__inner) {
  background: transparent;
  box-shadow: none;
  color: #ffffff;
  padding: 12px 15px;
}

:deep(.custom-textarea .el-textarea__inner::placeholder) {
  color: rgba(255, 255, 255, 0.7);
}

.profile-main {
  flex: 1;
  padding: 0;
}

:deep(.resume-editor) {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(20px);
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  padding: 25px;
}

.glass-empty {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(20px);
  border-radius: 24px;
  padding: 60px;
}

:deep(.glass-empty .el-empty__description) {
  color: rgba(255, 255, 255, 0.9);
}

:deep(.el-form-item) {
  margin-bottom: 22px;
}
</style>