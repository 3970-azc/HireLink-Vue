import axios from 'axios'
import { ElMessage } from 'element-plus'

const request = axios.create({
  baseURL: 'http://localhost:8080/api', // 后端地址
  timeout: 5000
})

// 请求拦截器：自动携带 Token（如果有）
request.interceptors.request.use(
  config => {
    const token = localStorage.getItem('hirelink-token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => Promise.reject(error)
)

// 响应拦截器：统一处理错误
request.interceptors.response.use(
  response => {
    const res = response.data
    // 如果后端返回的 code 不是 200，视为错误
    if (res.code !== 200) {
      // 如果是 401 状态码（Token 过期或无效）
      if (res.code === 401 || response.status === 401) {
        localStorage.removeItem('hirelink-token')
        localStorage.removeItem('hirelink-user')
        // 跳转登录页（注意避免循环跳转）
        if (window.location.pathname !== '/login') {
          window.location.href = '/login'
        }
      }
      ElMessage.error(res.message || '请求失败')
      return Promise.reject(new Error(res.message || '请求失败'))
    }
    return res
  },
  error => {
    // 处理 HTTP 错误状态码
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('hirelink-token')
      localStorage.removeItem('hirelink-user')
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
      ElMessage.error('登录已过期，请重新登录')
    } else {
      ElMessage.error('网络错误，请稍后重试')
    }
    return Promise.reject(error)
  }
)

export default request