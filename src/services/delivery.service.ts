// src/services/delivery.service.ts
import api from './api.service'
import type {
  DeliveryListResponse,
  DeliveryDetailResponse,
  ConfirmDeliveryPayload,
  UpdateStatusPayload,
} from '@/types/delivery.types'

export const deliveryService = {
  async getTodayDeliveries(): Promise<DeliveryListResponse> {
    const response = await api.get<DeliveryListResponse>('/v1/deliveries/today')
    return response.data
  },

  async getDeliveryById(id: number): Promise<DeliveryDetailResponse> {
    const response = await api.get<DeliveryDetailResponse>(`/v1/deliveries/${id}`)
    return response.data
  },

  async updateStatus(id: number, payload: UpdateStatusPayload): Promise<DeliveryDetailResponse> {
    const response = await api.patch<DeliveryDetailResponse>(`/v1/deliveries/${id}/status`, payload)
    return response.data
  },

  async confirm(id: number, payload: ConfirmDeliveryPayload): Promise<DeliveryDetailResponse> {
    const response = await api.post<DeliveryDetailResponse>(`/v1/deliveries/${id}/confirm`, payload)
    return response.data
  },

  async getPayments(id: number) {
    const response = await api.get(`/v1/deliveries/${id}/payments`)
    return response.data
  },
}
