// src/api/auth.js
import request from '@/utils/request'

// 注册接口
export function register(data) {
  return request({
    url: '/auth/register',
    method: 'post',
    data
  })
}

// 登录接口 (必须导出这个名为 login 的函数)
export function login(data) {
  return request({
    url: '/auth/login',
    method: 'post',
    data
  })
}