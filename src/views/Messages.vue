<template>
  <div class="messages-page">
    <!-- 顶部导航 -->
    <el-header class="page-header">
      <el-button @click="goBack" :icon="ArrowLeft" type="default" plain>返回职位列表</el-button>
      <h2>消息中心</h2>
      <div></div>
    </el-header>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="4" animated />
    </div>

    <!-- 空状态 -->
    <div v-else-if="conversations.length === 0" class="empty-container">
      <el-empty description="暂无消息">
        <el-button type="primary" @click="goBack">去浏览职位</el-button>
      </el-empty>
    </div>

    <!-- 会话列表 -->
    <div v-else class="conversation-list">
      <div
        v-for="conv in conversations"
        :key="conv.conversationId"
        class="conversation-item"
        :class="{ 'has-unread': conv.unreadCount > 0 }"
        @click="goToChat(conv.conversationId)"
      >
        <!-- HR 头像占位 -->
        <div class="avatar">
          <el-avatar :size="48" :icon="UserFilled" />
        </div>

        <!-- 会话信息 -->
        <div class="conv-info">
          <div class="conv-header">
            <span class="hr-name">{{ conv.hrName }}</span>
            <span v-if="conv.hrPosition" class="hr-position">{{ conv.hrPosition }}</span>
            <span class="conv-time">{{ formatTime(conv.lastTime) }}</span>
          </div>
          <div class="conv-company">
            <span v-if="conv.companyName">{{ conv.companyName }}</span>
            <span v-if="conv.jobTitle" class="job-tag">{{ conv.jobTitle }}</span>
          </div>
          <div class="conv-last-message">
            <span class="message-text">{{ conv.lastMessage || '暂无消息' }}</span>
            <el-badge
              v-if="conv.unreadCount > 0"
              :value="conv.unreadCount"
              :max="99"
              class="unread-badge"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, UserFilled } from '@element-plus/icons-vue'
import { getConversations } from '../api/message'
import { useUserStore } from '../stores/user'

const router = useRouter()
const userStore = useUserStore()

const conversations = ref([])
const loading = ref(true)

/**
 * 加载会话列表
 */
const loadConversations = async () => {
  loading.value = true
  try {
    const userId = userStore.userInfo?.id
    if (!userId) {
      router.push('/login')
      return
    }

    const res = await getConversations(userId, 'candidate')
    if (res.code === 200) {
      conversations.value = res.data || []
    }
  } catch (error) {
    console.error('加载会话列表失败:', error)
  } finally {
    loading.value = false
  }
}

/**
 * 格式化时间（显示最近消息的相对时间）
 */
const formatTime = (time) => {
  if (!time) return ''
  const date = new Date(time)
  const now = new Date()
  const diffMs = now - date
  const diffMin = Math.floor(diffMs / 60000)
  const diffHour = Math.floor(diffMs / 3600000)
  const diffDay = Math.floor(diffMs / 86400000)

  if (diffMin < 1) return '刚刚'
  if (diffMin < 60) return `${diffMin}分钟前`
  if (diffHour < 24) return `${diffHour}小时前`
  if (diffDay < 7) return `${diffDay}天前`

  const month = date.getMonth() + 1
  const day = date.getDate()
  return `${month}月${day}日`
}

/**
 * 进入聊天详情页
 */
const goToChat = (conversationId) => {
  router.push(`/candidate/chat/${conversationId}`)
}

/**
 * 返回职位列表
 */
const goBack = () => {
  router.push('/candidate')
}

onMounted(() => {
  loadConversations()
})
</script>

<style scoped>
.messages-page {
  min-height: 100vh;
  background-color: #f5f7fa;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  padding: 0 24px;
  height: 60px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.page-header h2 {
  margin: 0;
  font-size: 18px;
  color: #303133;
}

.loading-container {
  max-width: 720px;
  margin: 24px auto;
  padding: 24px;
}

.empty-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
}

.conversation-list {
  max-width: 720px;
  margin: 16px auto;
  padding: 0 16px;
}

.conversation-item {
  display: flex;
  align-items: center;
  padding: 16px;
  margin-bottom: 8px;
  background: #fff;
  border-radius: 8px;
  cursor: pointer;
  transition: box-shadow 0.2s;
}

.conversation-item:hover {
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.conversation-item.has-unread {
  background: #ecf5ff;
}

.avatar {
  margin-right: 14px;
  flex-shrink: 0;
}

.conv-info {
  flex: 1;
  min-width: 0;
}

.conv-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.hr-name {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.hr-position {
  font-size: 12px;
  color: #909399;
  background: #f4f4f5;
  padding: 1px 6px;
  border-radius: 3px;
}

.conv-time {
  margin-left: auto;
  font-size: 12px;
  color: #c0c4cc;
  flex-shrink: 0;
}

.conv-company {
  font-size: 13px;
  color: #606266;
  margin-bottom: 4px;
}

.job-tag {
  margin-left: 8px;
  color: #409eff;
}

.conv-last-message {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.message-text {
  font-size: 13px;
  color: #909399;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 85%;
}

.unread-badge {
  flex-shrink: 0;
}
</style>