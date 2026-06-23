import { defineStore } from 'pinia'
import { ref } from 'vue'
import { login as loginAPI } from '@/api/auth'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('hirelink-token') || '')
  const userInfo = ref(JSON.parse(localStorage.getItem('hirelink-user') || 'null'))

  // 登录操作
  async function loginAction(credentials) {
    try {
      const res = await loginAPI(credentials)
      if (res.code === 200) {
        const data = res.data
        // 保存 Token（真实 JWT）
        token.value = data.token
        // 保存用户信息
        userInfo.value = {
          id: data.id,
          username: data.username,
          role: data.role,
          phone: data.phone
        }
        // 持久化到 localStorage
        localStorage.setItem('hirelink-token', data.token)
        localStorage.setItem('hirelink-user', JSON.stringify(userInfo.value))
        return userInfo.value
      }
      return false
    } catch (error) {
      console.error('登录失败', error)
      throw error
    }
  }

  // ... existing code ...

  // 退出登录
  function logout() {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('hirelink-token')
    localStorage.removeItem('hirelink-user')
  }

  return { token, userInfo, loginAction, logout }
})