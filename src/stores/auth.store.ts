// src/stores/auth.store.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Livreur, LoginCredentials } from '@/types/auth.types'
import { authService } from '@/services/auth.service'
import { storageService } from '@/services/storage.service'

const AUTH_TOKEN_KEY = 'auth_token'
const LIVREUR_KEY    = 'livreur_data'
const BIOMETRIC_KEY  = 'biometric_enabled'

export const useAuthStore = defineStore('auth', () => {
  // ── State ────────────────────────────────────────────────
  const token            = ref<string | null>(null)
  const livreur          = ref<Livreur | null>(null)
  const biometricEnabled = ref<boolean>(false)
  const isLoading        = ref<boolean>(false)
  const error            = ref<string | null>(null)

  // ── Getters ──────────────────────────────────────────────
  const isAuthenticated = computed(() => !!token.value)
  const livreurName = computed(() => {
    if (!livreur.value) return ''
    return `${livreur.value.first_name} ${livreur.value.last_name}`.trim()
  })
  const livreurInitials = computed(() => {
    if (!livreur.value) return '?'
    return `${livreur.value.first_name[0] ?? ''}${livreur.value.last_name[0] ?? ''}`.toUpperCase()
  })

  // ── Actions ──────────────────────────────────────────────
  const initialize = async () => {
    try {
      const [storedToken, storedLivreur, storedBiometric] = await Promise.all([
        storageService.get(AUTH_TOKEN_KEY),
        storageService.get(LIVREUR_KEY),
        storageService.get(BIOMETRIC_KEY),
      ])
      if (storedToken)              token.value            = storedToken
      if (storedLivreur)            livreur.value          = storedLivreur
      if (storedBiometric !== null) biometricEnabled.value = storedBiometric
    } catch (err) {
      console.error('Auth init error:', err)
    }
  }

  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    isLoading.value = true
    error.value     = null

    try {
      const response = await authService.login(credentials)

      // Map API response
      token.value   = response.token
      livreur.value = response.courier

      await Promise.all([
        storageService.set(AUTH_TOKEN_KEY, response.token),
        storageService.set(LIVREUR_KEY, response.courier),
      ])

      return true
    } catch (err: any) {
      const msg = err.response?.data?.message
               || err.response?.data?.errors?.identifier?.[0]
               || 'Identifiants incorrects'
      error.value = msg
      return false
    } finally {
      isLoading.value = false
    }
  }

  const refresh = async (): Promise<boolean> => {
    try {
      const response = await authService.refresh()
      token.value   = response.token
      livreur.value = response.courier
      await storageService.set(AUTH_TOKEN_KEY, response.token)
      return true
    } catch {
      await logout()
      return false
    }
  }

  const logout = async () => {
    try {
      if (token.value) await authService.logout()
    } catch {}
    finally {
      token.value            = null
      livreur.value          = null
      biometricEnabled.value = false

      await Promise.all([
        storageService.remove(AUTH_TOKEN_KEY),
        storageService.remove(LIVREUR_KEY),
        storageService.remove(BIOMETRIC_KEY),
      ])
    }
  }

  const setBiometricEnabled = async (enabled: boolean) => {
    biometricEnabled.value = enabled
    await storageService.set(BIOMETRIC_KEY, enabled)
  }

  const setFcmToken = async (fcmToken: string) => {
    try {
      await authService.registerFcmToken(fcmToken)
    } catch (err) {
      console.error('FCM token error:', err)
    }
  }

  const clearError = () => { error.value = null }

  return {
    token, livreur, biometricEnabled, isLoading, error,
    isAuthenticated, livreurName, livreurInitials,
    initialize, login, refresh, logout, setBiometricEnabled, setFcmToken, clearError,
  }
})
