// src/services/payment.service.ts
import api from './api.service'
import type { RecordPaymentPayload } from '@/types/payment.types'

export const paymentService = {
  async recordPayment(deliveryId: number, payload: Omit<RecordPaymentPayload, 'delivery_id'>): Promise<void> {
    await api.post(`/v1/deliveries/${deliveryId}/payment`, payload)
  },
}
