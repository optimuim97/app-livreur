// src/types/auth.types.ts — Aligned with CourierResource backend response

export interface Livreur {
  id: number
  first_name: string
  last_name: string
  full_name?: string
  email: string
  phone: string
  status: 'ACTIVE' | 'INACTIVE' | 'BLOCKED'
  biometric_enabled: boolean
  roles: string[]
  last_login_at: string | null
}

export interface LoginCredentials {
  identifier: string  // email ou téléphone
  password: string
}

export interface LoginResponse {
  token: string
  token_type: string
  courier: Livreur
}

export interface RefreshResponse {
  token: string
  courier: Livreur
}

export interface AuthState {
  token: string | null
  livreur: Livreur | null
  biometricEnabled: boolean
  fcmToken: string | null
}
