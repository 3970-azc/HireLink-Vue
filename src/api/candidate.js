import request from '../utils/request'

/**
 * 求职者档案与简历相关 API
 */

/**
 * 获取求职者档案
 * @param {number} userId - 用户ID（user表主键）
 */
export function getProfile(userId) {
  return request.get('/candidate/profile', { params: { userId } })
}

/**
 * 更新求职者档案
 * @param {number} userId - 用户ID
 * @param {object} data - 档案更新数据
 */
export function updateProfile(userId, data) {
  return request.put('/candidate/profile', data, { params: { userId } })
}

/**
 * 获取简历
 * @param {number} candidateId - 求职者档案ID（candidate_profile表主键）
 */
export function getResume(candidateId) {
  return request.get('/candidate/resume', { params: { candidateId } })
}

/**
 * 创建或更新简历
 * @param {number} candidateId - 求职者档案ID
 * @param {object} data - 简历数据
 */
export function saveOrUpdateResume(candidateId, data) {
  return request.put('/candidate/resume', data, { params: { candidateId } })
}