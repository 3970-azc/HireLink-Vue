<template>
  <div class="register-container">
    <el-card class="register-card">
      <div class="register-header">
        <h2>HireLink</h2>
        <p class="subtitle">智能招聘平台</p>
      </div>
      <el-form :model="form" label-width="0">
        <el-form-item>
          <el-input 
            v-model="form.username" 
            placeholder="请输入用户名" 
            prefix-icon="User"
            size="large"
            class="custom-input"
          />
        </el-form-item>
        <el-form-item>
          <el-input 
            v-model="form.password" 
            type="password" 
            placeholder="请输入密码" 
            prefix-icon="Lock"
            size="large"
            show-password
            class="custom-input"
          />
        </el-form-item>
        <el-form-item>
          <el-input 
            v-model="form.phone" 
            placeholder="请输入手机号" 
            prefix-icon="Phone"
            size="large"
            class="custom-input"
          />
        </el-form-item>
        <el-form-item>
          <el-select 
            v-model="form.role" 
            placeholder="请选择角色"
            size="large"
            class="custom-select"
          >
            <el-option label="求职者" value="candidate" />
            <el-option label="HR" value="hr" />
          </el-select>
        </el-form-item>
        <el-form-item class="button-group">
          <el-button 
            type="primary" 
            @click="handleRegister" 
            :loading="loading"
            size="large"
            class="register-btn"
          >
            注 册
          </el-button>
          <el-button 
            @click="$router.push('/login')"
            size="large"
            class="login-btn"
          >
            返回登录
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { register } from '@/api/auth'
import { ElMessage } from 'element-plus'

const router = useRouter()
const form = ref({ username: '', password: '', phone: '', role: 'candidate' })
const loading = ref(false)

async function handleRegister() {
  if (!form.value.username || !form.value.password || !form.value.role) {
    ElMessage.warning('请填写完整信息')
    return
  }
  loading.value = true
  try {
    await register(form.value)
    ElMessage.success('注册成功，请登录')
    router.push('/login')
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-image: url('@/assets/loginbg.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  position: relative;
}

.register-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  z-index: 0;
}

.register-card {
  width: 450px;
  padding: 40px;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  position: relative;
  z-index: 1;
}

.register-header {
  text-align: center;
  margin-bottom: 35px;
}

.register-header h2 {
  font-size: 32px;
  font-weight: 700;
  color: #ffffff;
  margin: 0 0 8px 0;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  letter-spacing: 2px;
}

.subtitle {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
  margin: 0;
  letter-spacing: 4px;
}

:deep(.custom-input) {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 12px;
  transition: all 0.3s ease;
}

:deep(.custom-input:hover) {
  background: rgba(255, 255, 255, 0.25);
  border-color: rgba(255, 255, 255, 0.5);
}

:deep(.custom-input:focus-within) {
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

:deep(.custom-select) {
  width: 100%;
}

:deep(.custom-select .el-select__wrapper) {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 12px;
  box-shadow: none;
  padding: 8px 15px;
  min-height: 48px;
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

.button-group {
  margin-top: 30px;
  display: flex;
  gap: 12px;
}

.button-group :deep(.el-form-item__content) {
  display: flex;
  gap: 12px;
}

.register-btn {
  flex: 1;
  height: 48px;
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

.register-btn:hover {
  background: rgba(64, 158, 255, 1);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(64, 158, 255, 0.4);
}

.login-btn {
  flex: 1;
  height: 48px;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 2px;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  color: #ffffff;
}

.login-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  border-color: rgba(255, 255, 255, 0.6);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 255, 255, 0.2);
}

:deep(.el-button--primary) {
  --el-button-bg-color: rgba(64, 158, 255, 0.85);
  --el-button-border-color: rgba(255, 255, 255, 0.3);
  --el-button-hover-bg-color: rgba(64, 158, 255, 1);
  --el-button-active-bg-color: rgba(64, 158, 255, 0.9);
}

:deep(.el-form-item) {
  margin-bottom: 20px;
}
</style>