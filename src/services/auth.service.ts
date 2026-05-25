// src/services/auth.service.ts
import api from './api.service'
import type { LoginCredentials, LoginResponse, RefreshResponse } from '@/types/auth.types'

export const authService = {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>('/v1/auth/courier/login', credentials)
    return response.data
  },

  async refresh(): Promise<RefreshResponse> {
    const response = await api.post<RefreshResponse>('/v1/auth/courier/refresh')
    return response.data
  },

  async logout(): Promise<void> {
    await api.post('/v1/auth/courier/logout')
  },

  async me(): Promise<LoginResponse['courier']> {
    const response = await api.get('/v1/auth/courier/me')
    return response.data
  },

  async registerFcmToken(token: string): Promise<void> {
    await api.post('/v1/auth/courier/fcm-token', { token })
  },
}
