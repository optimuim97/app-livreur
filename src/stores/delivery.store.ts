// src/stores/delivery.store.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Delivery, DeliveryStatus, ConfirmDeliveryPayload } from '@/types/delivery.types'
import { deliveryService } from '@/services/delivery.service'

interface PendingSyncItem {
  id: string
  action: 'CONFIRM_DELIVERY' | 'UPDATE_STATUS'
  deliveryId: number
  payload: any
  timestamp: string
  retries: number
}

export const useDeliveryStore = defineStore('delivery', () => {
  // ── State ────────────────────────────────────────────────
  const deliveries       = ref<Delivery[]>([])
  const currentDelivery  = ref<Delivery | null>(null)
  const isLoading        = ref<boolean>(false)
  const error            = ref<string | null>(null)
  const pendingSync      = ref<PendingSyncItem[]>([])

  // ── Getters ──────────────────────────────────────────────
  const pendingDeliveries = computed(() =>
    deliveries.value.filter(d => d.status === 'PENDING')
  )
  const inProgressDeliveries = computed(() =>
    deliveries.value.filter(d => d.status === 'IN_PROGRESS')
  )
  const completedDeliveries = computed(() =>
    deliveries.value.filter(d => d.status === 'DELIVERED')
  )

  const pendingCount    = computed(() => pendingDeliveries.value.length)
  const inProgressCount = computed(() => inProgressDeliveries.value.length)
  const completedCount  = computed(() => completedDeliveries.value.length)

  // Total COD restant à encaisser (PENDING ou IN_PROGRESS seulement)
  const totalToCollect = computed(() =>
    deliveries.value
      .filter(d => d.payment_flow === 'COD' && d.status !== 'DELIVERED')
      .reduce((sum, d) => sum + (d.total_amount ?? 0), 0)
  )

  // ── Actions ──────────────────────────────────────────────
  const fetchTodayDeliveries = async () => {
    isLoading.value = true
    error.value     = null
    try {
      const response = await deliveryService.getTodayDeliveries()
      deliveries.value = response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur de chargement'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const fetchDeliveryById = async (id: number) => {
    isLoading.value = true
    error.value     = null
    try {
      const response = await deliveryService.getDeliveryById(id)
      currentDelivery.value = response.data
      // Sync dans la liste si présent
      const idx = deliveries.value.findIndex(d => d.id === id)
      if (idx !== -1) deliveries.value[idx] = response.data
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Livraison introuvable'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const updateStatus = async (id: number, status: DeliveryStatus, failureReason?: string) => {
    try {
      const response = await deliveryService.updateStatus(id, {
        status,
        ...(failureReason ? { failure_reason: failureReason } : {}),
      })
      _patchLocal(id, response.data)
    } catch (err: any) {
      // Offline fallback
      if (err.code === 'ERR_NETWORK') {
        _addToSyncQueue({ action: 'UPDATE_STATUS', deliveryId: id, payload: { status } })
        _patchLocal(id, { status } as Partial<Delivery>)
        return
      }
      error.value = err.response?.data?.message || 'Erreur mise à jour statut'
      throw err
    }
  }

  const confirmDelivery = async (id: number, payload: ConfirmDeliveryPayload) => {
    try {
      const response = await deliveryService.confirm(id, payload)
      _patchLocal(id, response.data)
      return true
    } catch (err: any) {
      if (err.code === 'ERR_NETWORK') {
        _addToSyncQueue({ action: 'CONFIRM_DELIVERY', deliveryId: id, payload })
        _patchLocal(id, { status: 'DELIVERED', confirmed_at: new Date().toISOString() } as Partial<Delivery>)
        return true
      }
      error.value = err.response?.data?.message || 'Erreur confirmation'
      throw err
    }
  }

  const syncPendingItems = async () => {
    const failed: PendingSyncItem[] = []
    for (const item of pendingSync.value) {
      try {
        if (item.action === 'CONFIRM_DELIVERY') {
          await deliveryService.confirm(item.deliveryId, item.payload)
        } else if (item.action === 'UPDATE_STATUS') {
          await deliveryService.updateStatus(item.deliveryId, item.payload)
        }
      } catch {
        item.retries++
        if (item.retries < 3) failed.push(item)
      }
    }
    pendingSync.value = failed
  }

  // ── Private helpers ──────────────────────────────────────
  const _patchLocal = (id: number, data: Delivery | Partial<Delivery>) => {
    const idx = deliveries.value.findIndex(d => d.id === id)
    if (idx !== -1) deliveries.value[idx] = { ...deliveries.value[idx], ...data }
    if (currentDelivery.value?.id === id) {
      currentDelivery.value = { ...currentDelivery.value, ...data } as Delivery
    }
  }

  const _addToSyncQueue = (item: Omit<PendingSyncItem, 'id' | 'timestamp' | 'retries'>) => {
    pendingSync.value.push({
      ...item,
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      retries: 0,
    })
  }

  const clearError = () => { error.value = null }

  return {
    deliveries, currentDelivery, isLoading, error, pendingSync,
    pendingDeliveries, inProgressDeliveries, completedDeliveries,
    pendingCount, inProgressCount, completedCount, totalToCollect,
    fetchTodayDeliveries, fetchDeliveryById, updateStatus, confirmDelivery,
    syncPendingItems, clearError,
  }
})
