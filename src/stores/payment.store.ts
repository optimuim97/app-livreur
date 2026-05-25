// src/stores/payment.store.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { RecordPaymentPayload } from '@/types/payment.types'
import { paymentService } from '@/services/payment.service'

export const usePaymentStore = defineStore('payment', () => {
  // ── State ────────────────────────────────────────────────
  const isLoading   = ref<boolean>(false)
  const error       = ref<string | null>(null)
  const deliveryId  = ref<number>(0)
  const amountExpected   = ref<number>(0)
  const amountReceived   = ref<number>(0)
  const paymentMethod    = ref<'CASH' | 'MOBILE_MONEY'>('CASH')
  const operator         = ref<'WAVE' | 'ORANGE_MONEY' | 'MTN_MONEY' | undefined>(undefined)
  const transactionRef   = ref<string>('')

  // ── Getters ──────────────────────────────────────────────
  const change = computed(() => Math.max(0, amountReceived.value - amountExpected.value))
  const remaining = computed(() => Math.max(0, amountExpected.value - amountReceived.value))
  const isPaymentComplete = computed(() => amountReceived.value >= amountExpected.value)
  const canSubmit = computed(() => {
    if (!isPaymentComplete.value) return false
    if (paymentMethod.value === 'MOBILE_MONEY') {
      return !!operator.value && transactionRef.value.trim().length > 3
    }
    return true
  })

  // ── Actions ──────────────────────────────────────────────
  const initializePayment = (id: number, amount: number) => {
    deliveryId.value     = id
    amountExpected.value = amount
    amountReceived.value = 0
    paymentMethod.value  = 'CASH'
    operator.value       = undefined
    transactionRef.value = ''
    error.value          = null
  }

  const submitPayment = async (): Promise<boolean> => {
    if (!canSubmit.value) return false
    isLoading.value = true
    error.value     = null

    const payload: Omit<RecordPaymentPayload, 'delivery_id'> = {
      payment_method:   paymentMethod.value,
      amount_expected:  amountExpected.value,
      amount_received:  amountReceived.value,
      amount_change:    change.value,
      paid_at:          new Date().toISOString(),
      ...(paymentMethod.value === 'MOBILE_MONEY' && {
        operator:        operator.value,
        transaction_ref: transactionRef.value,
      }),
    }

    try {
      await paymentService.recordPayment(deliveryId.value, payload)
      return true
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de l\'enregistrement'
      return false
    } finally {
      isLoading.value = false
    }
  }

  const reset = () => {
    deliveryId.value     = 0
    amountExpected.value = 0
    amountReceived.value = 0
    paymentMethod.value  = 'CASH'
    operator.value       = undefined
    transactionRef.value = ''
    error.value          = null
  }

  return {
    isLoading, error,
    deliveryId, amountExpected, amountReceived, paymentMethod, operator, transactionRef,
    change, remaining, isPaymentComplete, canSubmit,
    initializePayment, submitPayment, reset,
  }
})
