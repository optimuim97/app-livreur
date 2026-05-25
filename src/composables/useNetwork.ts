// src/composables/useNetwork.ts
import { ref, onMounted, onUnmounted } from 'vue'
import { Network } from '@capacitor/network'

export function useNetwork() {
  const isOnline  = ref(true)
  let listenerHandle: any = null

  const checkStatus = async () => {
    try {
      const status = await Network.getStatus()
      isOnline.value = status.connected
    } catch {
      isOnline.value = navigator.onLine
    }
  }

  onMounted(async () => {
    await checkStatus()
    try {
      listenerHandle = await Network.addListener('networkStatusChange', (status) => {
        isOnline.value = status.connected
      })
    } catch {
      window.addEventListener('online',  () => { isOnline.value = true })
      window.addEventListener('offline', () => { isOnline.value = false })
    }
  })

  onUnmounted(() => {
    listenerHandle?.remove?.()
  })

  return { isOnline }
}
