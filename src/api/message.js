import request from '../utils/request'

/**
 * 消息系统相关 API
 * 注意：响应拦截器已解包，res 直接是 { code, data, message }
 */

/**
 * 获取会话列表
 * @param {number} userId - 用户ID
 * @param {string} role - 角色（candidate / hr）
 */
export function getConversations(userId, role) {
  return request.get('/conversations', { params: { userId, role } })
}

/**
 * 获取某会话的消息历史
 * @param {number} conversationId - 会话ID
 */
export function getMessages(conversationId) {
  return request.get(`/conversations/${conversationId}/messages`)
}

/**
 * 发送消息
 * @param {object} data - { conversationId, senderId, senderRole, content }
 */
export function sendMessage(data) {
  return request.post('/messages', data)
}