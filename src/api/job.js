import request from '@/utils/request'

// 获取在招职位列表
export function getJobList() {
  return request({
    url: '/jobs',
    method: 'get'
  })
}

/**
 * 获取职位详情
 */
export function getJobDetail(id) {
  return request({
    url: `/jobs/${id}`,
    method: 'get'
  })
}

/**
 * 发起沟通
 */
export function startConversation(data) {
  return request({
    url: '/conversations',
    method: 'post',
    data
  })
}

/**
 * HR 发布新职位
 * @param {number} hrUserId - HR 用户ID
 * @param {object} data - 职位数据
 */
export function publishJob(hrUserId, data) {
  return request({
    url: '/jobs',
    method: 'post',
    params: { hrUserId },
    data
  })
}

/**
 * HR 编辑职位
 * @param {number} jobId - 职位ID
 * @param {number} hrUserId - HR 用户ID
 * @param {object} data - 更新数据
 */
export function updateJob(jobId, hrUserId, data) {
  return request({
    url: `/jobs/${jobId}`,
    method: 'put',
    params: { hrUserId },
    data
  })
}

/**
 * HR 关闭职位
 * @param {number} jobId - 职位ID
 * @param {number} hrUserId - HR 用户ID
 */
export function closeJob(jobId, hrUserId) {
  return request({
    url: `/jobs/${jobId}/close`,
    method: 'put',
    params: { hrUserId }
  })
}

/**
 * HR 获取自己发布的职位列表
 * @param {number} hrUserId - HR 用户ID
 */
export function getJobsByHr(hrUserId) {
  return request({
    url: '/jobs/hr',
    method: 'get',
    params: { hrUserId }
  })
}