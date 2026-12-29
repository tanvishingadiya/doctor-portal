import axios from 'axios'
import { authStore } from '../store/authStore'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000',
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
})

apiClient.interceptors.request.use((config) => {
  const token = authStore.getToken()
  const explicitAuthorization =
    config.headers?.Authorization || config.headers?.authorization
  if (token && !explicitAuthorization) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) authStore.clearSession()
    return Promise.reject(error)
  },
)

export default apiClient
