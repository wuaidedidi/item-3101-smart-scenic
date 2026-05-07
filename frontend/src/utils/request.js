import axios from 'axios'
import toast from 'react-hot-toast'

const recentMessages = new Set()

const showError = (message) => {
  if (!message || recentMessages.has(message)) return
  recentMessages.add(message)
  setTimeout(() => recentMessages.delete(message), 2000)
  toast.error(message)
}

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => {
    const res = response.data
    if (res.code !== 200) {
      showError(res.message || '操作失败')
      const error = new Error(res.message)
      error._isBusinessError = true
      return Promise.reject(error)
    }
    return res
  },
  (error) => {
    if (error._isBusinessError) {
      return Promise.reject(error)
    }
    if (error.response) {
      const status = error.response.status
      if (status === 401) {
        showError('登录已过期，请重新登录')
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setTimeout(() => { window.location.href = '/login' }, 1000)
      } else if (status === 403) {
        showError('权限不足')
      } else if (status === 422) {
        showError('请求参数格式错误')
      } else {
        showError('服务器错误，请稍后重试')
      }
    } else if (error.code === 'ERR_NETWORK') {
      showError('网络连接失败，请检查网络')
    }
    return Promise.reject(error)
  }
)

export default api
