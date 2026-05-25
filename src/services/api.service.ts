// src/services/api.service.ts
import axios, { type AxiosInstance, type AxiosError } from 'axios'
import { storageService } from './storage.service'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
})

// Request interceptor — async read from Capacitor Preferences
api.interceptors.request.use(
  async (config) => {
    const token = await storageService.get('auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor — handle 401 with Sanctum token refresh
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as typeof error.config & { _retry?: boolean }

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const response = await axios.post(
          `${API_BASE_URL}/v1/auth/courier/refresh`,
          {},
          {
            headers: {
              Authorization: `Bearer ${await storageService.get('auth_token')}`,
              Accept: 'application/json',
            },
          }
        )

        const { token } = response.data
        await storageService.set('auth_token', token)

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${token}`
        }
        return api(originalRequest)
      } catch {
        // Refresh failed — clear storage and redirect to login
        await storageService.clear()
        window.location.href = '/login'
        return Promise.reject(error)
      }
    }

    return Promise.reject(error)
  }
)

export default api
