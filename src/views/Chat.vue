<template>
  <div class="chat-page">
    <!-- 顶部导航栏 -->
    <el-header class="chat-header">
      <el-button @click="goBack" :icon="ArrowLeft" type="default" plain>返回消息列表</el-button>
      <div class="chat-title">
        <span class="hr-name">{{ hrName || '聊天详情' }}</span>
        <span v-if="jobTitle" class="job-title">{{ jobTitle }}</span>
      </div>
      <div></div>
    </el-header>

    <!-- 消息列表区域 -->
    <div class="message-area" ref="messageAreaRef">
      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="4" animated />
      </div>

      <div v-else-if="messages.length === 0" class="empty-message">
        <el-empty description="暂无消息，发送第一条消息吧" :image-size="80" />
      </div>

      <div v-else class="message-list">
        <div
          v-for="msg in messages"
          :key="msg.messageId"
          class="message-item"
          :class="{ 'is-self': msg.senderId === currentUserId }"
        >
          <div class="message-bubble">
            <div class="message-content">{{ msg.content }}</div>
            <div class="message-time">{{ formatTime(msg.createdAt) }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部输入区域 -->
    <div class="input-area">
      <el-input
        v-model="inputText"
        type="textarea"
        :rows="3"
        placeholder="输入消息..."
        :maxlength="500"
        show-word-limit
        resize="none"
        @keydown.enter.exact.prevent="handleSend"
      />
      <div class="input-actions">
        <span class="hint-text">按 Enter 发送</span>
        <el-button
          type="primary"
          :icon="Promotion"
          @click="handleSend"
          :disabled="!inputText.trim() || sending"
          :loading="sending"
        >
          发送
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Promotion } from '@element-plus/icons-vue'
import { getMessages, sendMessage, getConversations } from '../api/message'
import { useUserStore } from '../stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const conversationId = ref(Number(route.params.conversationId))
const messages = ref([])
const inputText = ref('')
const loading = ref(true)
const sending = ref(false)
const messageAreaRef = ref(null)

const currentUserId = ref(userStore.userInfo?.id || null)
const hrName = ref('')
const jobTitle = ref('')

/**
 * 加载会话信息（获取 HR 名称和职位名）
 */
const loadConversationInfo = async () => {
  try {
    const userId = userStore.userInfo?.id
    if (!userId) return

    const res = await getConversations(userId, 'candidate')
    if (res.code === 200) {
      const convList = res.data || []
      const currentConv = convList.find(
        c => c.conversationId === conversationId.value
      )
      if (currentConv) {
        hrName.value = currentConv.hrName || ''
        jobTitle.value = currentConv.jobTitle || ''
      }
    }
  } catch (error) {
    console.error('加载会话信息失败:', error)
  }
}

/**
 * 加载消息列表
 */
const loadMessages = async () => {
  loading.value = true
  try {
    const res = await getMessages(conversationId.value)
    if (res.code === 200) {
      messages.value = res.data || []
      await scrollToBottom()
    }
  } catch (error) {
    console.error('加载消息失败:', error)
    ElMessage.error('加载消息失败')
  } finally {
    loading.value = false
  }
}

/**
 * 发送消息
 */
const handleSend = async () => {
  const content = inputText.value.trim()
  if (!content || sending.value) return

  sending.value = true
  try {
    const res = await sendMessage({
      conversationId: conversationId.value,
      senderId: currentUserId.value,
      senderRole: 'candidate',
      content
    })

    if (res.code === 200) {
      // 将新消息添加到列表末尾
      messages.value.push(res.data)
      inputText.value = ''
      await scrollToBottom()
    } else {
      ElMessage.error(res.message || '发送失败')
    }
  } catch (error) {
    console.error('发送消息失败:', error)
    ElMessage.error('发送失败，请稍后重试')
  } finally {
    sending.value = false
  }
}

/**
 * 滚动到消息列表底部
 */
const scrollToBottom = async () => {
  await nextTick()
  if (messageAreaRef.value) {
    messageAreaRef.value.scrollTop = messageAreaRef.value.scrollHeight
  }
}

/**
 * 格式化时间
 */
const formatTime = (time) => {
  if (!time) return ''
  const date = new Date(time)
  const hours = date.getHours().toString().padStart(2, '0')
  const minutes = date.getMinutes().toString().padStart(2, '0')
  return `${hours}:${minutes}`
}

/**
 * 返回消息列表
 */
const goBack = () => {
  router.push('/candidate/messages')
}

onMounted(() => {
  if (!currentUserId.value) {
    router.push('/login')
    return
  }
  loadConversationInfo()
  loadMessages()
})
</script>

<style scoped>
.chat-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f5f7fa;
}

.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  padding: 0 16px;
  height: 56px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  flex-shrink: 0;
}

.chat-title {
  text-align: center;
}

.hr-name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.job-title {
  display: block;
  font-size: 12px;
  color: #909399;
  margin-top: 2px;
}

/* 消息区域 */
.message-area {
  flex: 1;
  overflow-y: auto;
  padding: 16px 20px;
}

.loading-container {
  max-width: 600px;
  margin: 0 auto;
}

.empty-message {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
}

.message-list {
  max-width: 680px;
  margin: 0 auto;
}

.message-item {
  display: flex;
  margin-bottom: 16px;
}

/* 对方的消息靠左 */
.message-item:not(.is-self) {
  justify-content: flex-start;
}

/* 自己的消息靠右 */
.message-item.is-self {
  justify-content: flex-end;
}

.message-bubble {
  max-width: 70%;
  padding: 10px 14px;
  border-radius: 12px;
  word-break: break-word;
}

/* 对方消息气泡 */
.message-item:not(.is-self) .message-bubble {
  background: #fff;
  border-top-left-radius: 2px;
}

/* 自己消息气泡（蓝色） */
.message-item.is-self .message-bubble {
  background: #409eff;
  color: #fff;
  border-top-right-radius: 2px;
}

.message-item.is-self .message-time {
  color: rgba(255, 255, 255, 0.75);
}

.message-content {
  font-size: 14px;
  line-height: 1.6;
}

.message-time {
  font-size: 11px;
  color: #c0c4cc;
  margin-top: 4px;
  text-align: right;
}

/* 输入区域 */
.input-area {
  background: #fff;
  padding: 12px 16px;
  border-top: 1px solid #e8ecf1;
  flex-shrink: 0;
}

.input-area :deep(.el-textarea__inner) {
  border-radius: 8px;
}

.input-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
}

.hint-text {
  font-size: 12px;
  color: #c0c4cc;
}
</style>