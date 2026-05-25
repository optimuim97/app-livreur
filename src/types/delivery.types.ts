// src/types/delivery.types.ts — Aligned with backend Delivery model + enums

export type DeliveryType =
  | 'LOCAL_STANDARD'
  | 'LOCAL_EXTENDED'
  | 'NATIONAL_EXPEDITION'
  | 'REGIONAL_AFRICA'
  | 'INTERNATIONAL_GP'
  | 'INTERNATIONAL_DHL'

export type PaymentFlow = 'COD' | 'PREPAID' | 'MIXED'

// Must match backend DeliveryStatus enum values
export type DeliveryStatus =
  | 'PENDING'
  | 'IN_PROGRESS'
  | 'DELIVERED'
  | 'FAILED'
  | 'CANCELLED'

export type PaymentMethod = 'CASH' | 'MOBILE_MONEY'

export type MobileMoneyOperator = 'WAVE' | 'ORANGE_MONEY' | 'MTN_MONEY'

export interface Customer {
  id: number
  name: string
  phone: string
  email: string | null
  address: string
  zone: string | null
  latitude: number | null
  longitude: number | null
}

export interface Delivery {
  id: number
  order_number: string
  status: DeliveryStatus
  delivery_type: DeliveryType
  payment_flow: PaymentFlow
  customer: Customer
  courier_id: number | null
  // Amounts (in FCFA — stored as integers)
  product_amount: number
  delivery_fee: number
  total_amount: number
  // QR
  qr_code: string
  qr_code_hash: string | null
  qr_code_expires_at: string | null
  // Confirmation data
  signature_base64: string | null
  confirmed_at: string | null
  delivery_lat: number | null
  delivery_lng: number | null
  // Metadata
  assigned_at: string | null
  delivered_at: string | null
  notes: string | null
  failure_reason: string | null
  created_at: string
  updated_at: string
}

// Backend: POST /v1/deliveries/{id}/confirm
export interface ConfirmDeliveryPayload {
  qr_code: string
  signature_base64: string
  latitude: number
  longitude: number
}

// Backend: PATCH /v1/deliveries/{id}/status
export interface UpdateStatusPayload {
  status: DeliveryStatus
  failure_reason?: string
}

export interface DeliveryListResponse {
  data: Delivery[]
}

export interface DeliveryDetailResponse {
  data: Delivery
}
