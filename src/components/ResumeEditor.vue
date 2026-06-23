<template>
  <el-card shadow="never" class="glass-card">
    <template #header>
      <div class="card-header">
        <span>我的简历</span>
        <el-button type="primary" size="small" @click="saveResume" :loading="resumeSaving" class="save-btn">
          保存简历
        </el-button>
      </div>
    </template>

    <el-form label-width="100px" size="default">
      <!-- 简历姓名 -->
      <el-form-item label="简历姓名">
        <el-input v-model="resumeForm.fullName" placeholder="请输入简历中的姓名" class="custom-input" />
      </el-form-item>

      <!-- 教育经历（动态列表） -->
      <el-form-item label="教育经历">
        <div class="list-block">
          <div
            v-for="(item, index) in resumeForm.educationList"
            :key="index"
            class="list-item glass-list-item"
          >
            <div class="list-item-row">
              <el-input v-model="item.school" placeholder="学校名称" style="flex:2" class="custom-input" />
              <el-input v-model="item.major" placeholder="专业" style="flex:1.5" class="custom-input" />
              <el-input v-model="item.degree" placeholder="学历（本科/硕士）" style="flex:1" class="custom-input" />
            </div>
            <div class="list-item-row">
              <el-date-picker
                v-model="item.startDate"
                type="month"
                placeholder="开始时间"
                format="YYYY-MM"
                value-format="YYYY-MM"
                style="flex:1"
                class="custom-date-picker"
              />
              <el-date-picker
                v-model="item.endDate"
                type="month"
                placeholder="结束时间"
                format="YYYY-MM"
                value-format="YYYY-MM"
                style="flex:1"
                class="custom-date-picker"
              />
              <el-button
                type="danger"
                :icon="Delete"
                circle
                size="small"
                @click="removeEducation(index)"
                class="delete-btn"
              />
            </div>
          </div>
          <el-button type="primary" text :icon="Plus" @click="addEducation" class="add-btn">
            添加教育经历
          </el-button>
        </div>
      </el-form-item>

      <!-- 工作/项目经历（动态列表） -->
      <el-form-item label="工作经历">
        <div class="list-block">
          <div
            v-for="(item, index) in resumeForm.experienceList"
            :key="index"
            class="list-item glass-list-item"
          >
            <div class="list-item-row">
              <el-input v-model="item.company" placeholder="公司/项目名称" style="flex:2" class="custom-input" />
              <el-input v-model="item.position" placeholder="职位" style="flex:1.5" class="custom-input" />
            </div>
            <div class="list-item-row">
              <el-date-picker
                v-model="item.startDate"
                type="month"
                placeholder="开始时间"
                format="YYYY-MM"
                value-format="YYYY-MM"
                style="flex:1"
                class="custom-date-picker"
              />
              <el-date-picker
                v-model="item.endDate"
                type="month"
                placeholder="结束时间"
                format="YYYY-MM"
                value-format="YYYY-MM"
                style="flex:1"
                class="custom-date-picker"
              />
              <el-button
                type="danger"
                :icon="Delete"
                circle
                size="small"
                @click="removeExperience(index)"
                class="delete-btn"
              />
            </div>
            <div class="list-item-row">
              <el-input
                v-model="item.description"
                type="textarea"
                :rows="2"
                placeholder="工作描述/项目成果"
                style="flex:1"
                class="custom-textarea"
              />
            </div>
          </div>
          <el-button type="primary" text :icon="Plus" @click="addExperience" class="add-btn">
            添加工作经历
          </el-button>
        </div>
      </el-form-item>

      <!-- 技能标签 -->
      <el-form-item label="技能标签">
        <el-input
          v-model="resumeForm.skills"
          placeholder="多个技能用逗号分隔，如：Java,Spring Boot,MySQL"
          type="textarea"
          :rows="2"
          class="custom-textarea"
        />
      </el-form-item>

      <!-- 自我评价 -->
      <el-form-item label="自我评价">
        <el-input
          v-model="resumeForm.selfEvaluation"
          type="textarea"
          :rows="4"
          placeholder="简要介绍自己的优势、职业规划等"
          class="custom-textarea"
        />
      </el-form-item>
    </el-form>
  </el-card>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Delete } from '@element-plus/icons-vue'
import { getResume, saveOrUpdateResume } from '../api/candidate'

const props = defineProps({
  /**
   * 求职者档案ID（candidate_profile 表主键）
   * 由父组件 CandidateProfile 传入
   */
  candidateId: {
    type: Number,
    required: true
  }
})

const emit = defineEmits(['resume-saved'])

const resumeSaving = ref(false)

// 简历表单数据
const resumeForm = reactive({
  fullName: '',
  educationList: [],     // 前端用数组，保存时 JSON.stringify
  experienceList: [],    // 前端用数组，保存时 JSON.stringify
  skills: '',
  selfEvaluation: ''
})

console.log('🚀 [ResumeEditor] 组件已创建，props.candidateId:', props.candidateId)

/**
 * 加载简历数据
 */
const loadResume = async () => {
  console.log('🔍 [ResumeEditor] loadResume 被调用，candidateId:', props.candidateId)
  
  if (!props.candidateId) {
    console.warn('⚠️ [ResumeEditor] candidateId 为空，无法加载简历')
    return
  }

  try {
    console.log('📡 [ResumeEditor] 开始请求 API: getResume(', props.candidateId, ')')
    
    const res = await getResume(props.candidateId)
    console.log('📦 [ResumeEditor] API 返回原始数据:', res)
    console.log('📦 [ResumeEditor] res.code:', res?.code)
    console.log('📦 [ResumeEditor] res.data:', res?.data)
    
    // 简化版：只处理最常见的格式
    let resumeData = null
    
    if (res && res.code === 200) {
      // 格式1：{ code: 200, data: {...} }
      resumeData = res.data
      console.log('✅ [ResumeEditor] 使用格式1解析，resumeData:', resumeData)
    } else if (res && res.data && res.data.code === 200) {
      // 格式2：{ data: { code: 200, data: {...} } }
      resumeData = res.data.data
      console.log('✅ [ResumeEditor] 使用格式2解析，resumeData:', resumeData)
    } else if (res && (res.id || res.fullName)) {
      // 格式3：直接返回对象
      resumeData = res
      console.log('✅ [ResumeEditor] 使用格式3解析，resumeData:', resumeData)
    } else {
      console.warn('⚠️ [ResumeEditor] 无简历数据或格式未知:', res)
      return
    }
    
    if (!resumeData) {
      console.log('ℹ️ [ResumeEditor] 用户尚未创建简历')
      return
    }
    
    console.log('✅ [ResumeEditor] 解析后的简历数据:', resumeData)
    
    // 填充表单
    resumeForm.fullName = resumeData.fullName || ''
    console.log('👤 [ResumeEditor] fullName:', resumeForm.fullName)

    // 解析 JSON 字段
    try {
      resumeForm.educationList = resumeData.educationJson
        ? JSON.parse(resumeData.educationJson)
        : []
      console.log('📚 [ResumeEditor] 教育经历:', resumeForm.educationList)
    } catch (e) {
      console.error('❌ [ResumeEditor] 解析 educationJson 失败:', e)
      resumeForm.educationList = []
    }

    try {
      resumeForm.experienceList = resumeData.experienceJson
        ? JSON.parse(resumeData.experienceJson)
        : []
      console.log('💼 [ResumeEditor] 工作经历:', resumeForm.experienceList)
    } catch (e) {
      console.error('❌ [ResumeEditor] 解析 experienceJson 失败:', e)
      resumeForm.experienceList = []
    }

    resumeForm.skills = resumeData.skills || ''
    resumeForm.selfEvaluation = resumeData.selfEvaluation || ''
    
    console.log('📝 [ResumeEditor] 简历表单已填充:', resumeForm)
    
  } catch (error) {
    console.error('❌ [ResumeEditor] 加载简历失败:', error)
    ElMessage.error('加载简历失败')
  }
}

/**
 * 添加教育经历
 */
const addEducation = () => {
  resumeForm.educationList.push({
    school: '',
    major: '',
    degree: '',
    startDate: '',
    endDate: ''
  })
}

/**
 * 删除教育经历
 */
const removeEducation = (index) => {
  resumeForm.educationList.splice(index, 1)
}

/**
 * 添加工作经历
 */
const addExperience = () => {
  resumeForm.experienceList.push({
    company: '',
    position: '',
    startDate: '',
    endDate: '',
    description: ''
  })
}

/**
 * 删除工作经历
 */
const removeExperience = (index) => {
  resumeForm.experienceList.splice(index, 1)
}

/**
 * 保存简历
 */
const saveResume = async () => {
  if (!props.candidateId) {
    ElMessage.error('无法获取档案信息，请刷新页面重试')
    return
  }

  resumeSaving.value = true
  try {
    const requestData = {
      fullName: resumeForm.fullName,
      educationJson: JSON.stringify(resumeForm.educationList),
      experienceJson: JSON.stringify(resumeForm.experienceList),
      skills: resumeForm.skills,
      selfEvaluation: resumeForm.selfEvaluation
    }

    console.log('💾 [ResumeEditor] 保存简历，candidateId:', props.candidateId)

    const res = await saveOrUpdateResume(props.candidateId, requestData)
    console.log('📦 [ResumeEditor] 保存响应:', res)
    
    // 简化版判断
    if ((res && res.code === 200) || (res && res.data && res.data.code === 200)) {
      ElMessage.success('简历保存成功')
      emit('resume-saved')
      // 重新加载以确认数据
      await loadResume()
    } else {
      ElMessage.error(res?.message || res?.data?.message || '保存失败')
    }
  } catch (error) {
    console.error('❌ [ResumeEditor] 保存简历失败:', error)
    ElMessage.error('保存简历失败，请稍后重试')
  } finally {
    resumeSaving.value = false
  }
}

// 当 candidateId 变化时（首次获取到后）加载简历
console.log('👀 [ResumeEditor] 设置 watch，监听 candidateId 变化')

watch(() => props.candidateId, (newVal, oldVal) => {
  console.log('🔄 [ResumeEditor] candidateId 变化:', oldVal, '->', newVal)
  if (newVal) {
    console.log('✅ [ResumeEditor] candidateId 有效，调用 loadResume')
    loadResume()
  } else {
    console.warn('⚠️ [ResumeEditor] candidateId 无效，不加载')
  }
}, { immediate: true })

console.log('✅ [ResumeEditor] 组件初始化完成')
</script>

<style scoped>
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

.list-block {
  width: 100%;
}

.glass-list-item {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 16px;
  padding: 15px;
  margin-bottom: 12px;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.glass-list-item:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.4);
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.list-item-row {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 10px;
}

.list-item-row:last-child {
  margin-bottom: 0;
}

.delete-btn {
  background: rgba(245, 108, 108, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: #ffffff;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.delete-btn:hover {
  background: rgba(245, 108, 108, 1);
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(245, 108, 108, 0.4);
}

.add-btn {
  color: rgba(255, 255, 255, 0.95);
  font-weight: 600;
  margin-top: 8px;
  transition: all 0.3s ease;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.add-btn:hover {
  color: #ffffff;
  transform: translateX(5px);
}

:deep(.el-form-item) {
  margin-bottom: 22px;
}
</style>