// src/composables/useGeolocation.ts
import { ref } from 'vue'
import { Geolocation } from '@capacitor/geolocation'

export function useGeolocation() {
  const latitude  = ref<number | null>(null)
  const longitude = ref<number | null>(null)
  const error     = ref<string | null>(null)
  const isLoading = ref(false)

  const getCurrentPosition = async (): Promise<{ lat: number; lng: number } | null> => {
    isLoading.value = true
    error.value     = null

    try {
      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
      })
      latitude.value  = position.coords.latitude
      longitude.value = position.coords.longitude
      return { lat: latitude.value, lng: longitude.value }
    } catch (err: any) {
      error.value = 'Impossible d\'obtenir la position GPS'
      console.warn('Geolocation error:', err)
      return null
    } finally {
      isLoading.value = false
    }
  }

  return { latitude, longitude, error, isLoading, getCurrentPosition }
}
