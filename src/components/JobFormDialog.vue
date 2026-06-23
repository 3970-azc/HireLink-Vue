<template>
  <el-dialog
    :model-value="visible"
    :title="isEdit ? '编辑职位' : '发布新职位'"
    width="600px"
    :close-on-click-modal="false"
    @update:model-value="$emit('update:visible', $event)"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="100px"
      size="default"
    >
      <el-form-item label="职位名称" prop="title">
        <el-input v-model="form.title" placeholder="如：Java后端开发工程师" />
      </el-form-item>

      <el-form-item label="岗位类别" prop="category">
        <el-select v-model="form.category" placeholder="请选择" style="width: 100%">
          <el-option label="后端开发" value="后端开发" />
          <el-option label="前端开发" value="前端开发" />
          <el-option label="数据开发" value="数据开发" />
          <el-option label="测试" value="测试" />
          <el-option label="运维" value="运维" />
          <el-option label="产品" value="产品" />
          <el-option label="设计" value="设计" />
        </el-select>
      </el-form-item>

      <el-form-item label="薪资范围">
        <div style="display:flex; gap:12px; align-items:center;">
          <el-form-item prop="salaryMin" style="margin-bottom:0; flex:1;">
            <el-input-number
              v-model="form.salaryMin"
              :min="1"
              :max="100"
              placeholder="最低(K)"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
          <span style="color:#909399;">—</span>
          <el-form-item prop="salaryMax" style="margin-bottom:0; flex:1;">
            <el-input-number
              v-model="form.salaryMax"
              :min="1"
              :max="100"
              placeholder="最高(K)"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </div>
      </el-form-item>

      <el-form-item label="工作城市" prop="city">
        <el-select v-model="form.city" placeholder="请选择" style="width: 100%">
          <el-option label="济宁" value="济宁" />
          <el-option label="济南" value="济南" />
          <el-option label="青岛" value="青岛" />
          <el-option label="北京" value="北京" />
          <el-option label="上海" value="上海" />
        </el-select>
      </el-form-item>

      <el-form-item label="经验要求" prop="experienceRequire">
        <el-select v-model="form.experienceRequire" placeholder="请选择" style="width: 100%">
          <el-option label="无经验" value="无经验" />
          <el-option label="1-3年" value="1-3年" />
          <el-option label="3-5年" value="3-5年" />
          <el-option label="5-10年" value="5-10年" />
        </el-select>
      </el-form-item>

      <el-form-item label="学历要求" prop="educationRequire">
        <el-select v-model="form.educationRequire" placeholder="请选择" style="width: 100%">
          <el-option label="大专" value="大专" />
          <el-option label="本科" value="本科" />
          <el-option label="硕士" value="硕士" />
          <el-option label="博士" value="博士" />
        </el-select>
      </el-form-item>

      <el-form-item label="职位描述" prop="description">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="5"
          placeholder="请详细描述岗位职责和任职要求"
        />
      </el-form-item>

      <el-form-item label="职位标签">
        <el-input
          v-model="form.tags"
          placeholder="多个标签用逗号分隔，如：双休,五险一金"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="$emit('update:visible', false)">取消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="submitting">
        {{ isEdit ? '保存修改' : '立即发布' }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { publishJob, updateJob } from '../api/job'

const props = defineProps({
  /** 控制弹窗显示 */
  visible: { type: Boolean, default: false },
  /** 是否为编辑模式 */
  isEdit: { type: Boolean, default: false },
  /** 编辑时传入的职位数据 */
  formData: { type: Object, default: null },
  /** HR 用户ID */
  hrUserId: { type: Number, required: true }
})

const emit = defineEmits(['update:visible', 'submit-success'])

const formRef = ref(null)
const submitting = ref(false)

// 表单数据
const form = reactive({
  title: '',
  category: '',
  salaryMin: null,
  salaryMax: null,
  city: '',
  experienceRequire: '',
  educationRequire: '',
  description: '',
  tags: ''
})

// 表单校验规则
const rules = {
  title: [{ required: true, message: '请输入职位名称', trigger: 'blur' }],
  category: [{ required: true, message: '请选择岗位类别', trigger: 'change' }],
  salaryMin: [{ required: true, message: '请输入最低薪资', trigger: 'blur' }],
  salaryMax: [{ required: true, message: '请输入最高薪资', trigger: 'blur' }],
  city: [{ required: true, message: '请选择工作城市', trigger: 'change' }],
  experienceRequire: [{ required: true, message: '请选择经验要求', trigger: 'change' }],
  educationRequire: [{ required: true, message: '请选择学历要求', trigger: 'change' }],
  description: [{ required: true, message: '请输入职位描述', trigger: 'blur' }]
}

/**
 * 弹窗打开时，如果是编辑模式，回填数据
 */
watch(() => props.visible, (newVal) => {
  if (newVal) {
    if (props.isEdit && props.formData) {
      form.title = props.formData.title || ''
      form.category = props.formData.category || ''
      form.salaryMin = props.formData.salaryMin || null
      form.salaryMax = props.formData.salaryMax || null
      form.city = props.formData.city || ''
      form.experienceRequire = props.formData.experienceRequire || ''
      form.educationRequire = props.formData.educationRequire || ''
      form.description = props.formData.description || ''
      form.tags = props.formData.tags || ''
    } else {
      // 新增模式：清空表单
      Object.keys(form).forEach(key => {
        form[key] = key === 'salaryMin' || key === 'salaryMax' ? null : ''
      })
    }
  }
})

/**
 * 提交表单
 */
const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  submitting.value = true
  try {
    let res
    if (props.isEdit) {
      // 编辑模式
      res = await updateJob(props.formData.id, props.hrUserId, form)
    } else {
      // 新增模式
      res = await publishJob(props.hrUserId, form)
    }

    if (res.code === 200) {
      ElMessage.success(props.isEdit ? '职位信息已更新' : '职位发布成功')
      emit('submit-success')
    } else {
      ElMessage.error(res.message || '操作失败')
    }
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error('操作失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}
</script>