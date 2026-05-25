// src/composables/useScanner.ts
import { ref } from 'vue'
import { Capacitor } from '@capacitor/core'

export function useScanner() {
  const scannedValue = ref<string | null>(null)
  const isScanning   = ref(false)
  const error        = ref<string | null>(null)

  const scan = async (): Promise<string | null> => {
    error.value = null

    // Native: use @capacitor-mlkit/barcode-scanning
    if (Capacitor.isNativePlatform()) {
      try {
        isScanning.value = true
        const { BarcodeScanner } = await import('@capacitor-mlkit/barcode-scanning')

        // Request camera permission
        const { camera } = await BarcodeScanner.requestPermissions()
        if (camera !== 'granted' && camera !== 'limited') {
          error.value = 'Permission caméra refusée'
          return null
        }

        const { barcodes } = await BarcodeScanner.scan()
        if (barcodes.length > 0) {
          scannedValue.value = barcodes[0].rawValue
          return scannedValue.value
        }
        return null
      } catch (err: any) {
        error.value = 'Erreur lors du scan QR'
        console.error('Scanner error:', err)
        return null
      } finally {
        isScanning.value = false
      }
    }

    // Web/dev: prompt for manual entry (handled by component)
    return null
  }

  const setManualValue = (value: string) => {
    scannedValue.value = value
  }

  const reset = () => {
    scannedValue.value = null
    error.value        = null
  }

  const isNative = Capacitor.isNativePlatform()

  return { scannedValue, isScanning, error, isNative, scan, setManualValue, reset }
}
