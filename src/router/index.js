import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue')
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register.vue')
  },
  {
    path: '/candidate',
    name: 'CandidateHome',
    component: () => import('@/views/CandidateHome.vue'),
    meta: { requiresAuth: true, role: 'candidate' }
  },
  {
    path: '/hr',
    name: 'HRHome',
    component: () => import('@/views/HRHome.vue'),
    meta: { requiresAuth: true, role: 'hr' }
  },
  {
  path: '/hr/messages',           // ← 新增
  name: 'HRMessages',
  component: () => import('../views/HRMessages.vue'),
  meta: { requiresAuth: true, role: 'hr' }
},
{
  path: '/hr/chat/:conversationId',  // ← 新增
  name: 'HRChat',
  component: () => import('../views/HRChat.vue'),
  meta: { requiresAuth: true, role: 'hr' }
},
  {
    path: '/',
    redirect: '/login'
  },
  // 新增：职位详情页路由
  {
    path: '/job/:id',
    name: 'JobDetail',
    component: () => import('@/views/JobDetail.vue'),
    meta: { requiresAuth: true }
  },
  // 新增：求职者消息中心路由
  {
    path: '/candidate/messages',
    name: 'Messages',
    component: () => import('@/views/Messages.vue'),
    meta: { requiresAuth: true, role: 'candidate' }
  },
  // 新增：求职者个人中心路由
  {
    path: '/candidate/profile',
    name: 'CandidateProfile',
    component: () => import('@/views/CandidateProfile.vue'),
    meta: { requiresAuth: true, role: 'candidate' }
  },
  {
  path: '/candidate/chat/:conversationId',
  name: 'Chat',
  component: () => import('../views/Chat.vue'),
  meta: { requiresAuth: true, role: 'candidate' }
},
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫：未登录跳转登录页，角色不对跳转到对应首页
router.beforeEach((to, from) => {
  const userStore = useUserStore()
  
  if (to.meta.requiresAuth) {
    if (!userStore.token) {
      return '/login'
    }
    
    const requiredRole = to.meta.role
    if (requiredRole && userStore.userInfo?.role !== requiredRole) {
      return userStore.userInfo?.role === 'candidate' ? '/candidate' : '/hr'
    }
  }
  
  return true
})

export default router