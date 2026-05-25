// src/types/payment.types.ts — Aligned with RecordPaymentRequest validation

export interface RecordPaymentPayload {
  delivery_id: number        // Used to build URL param
  payment_method: 'CASH' | 'MOBILE_MONEY'
  operator?: 'WAVE' | 'ORANGE_MONEY' | 'MTN_MONEY'
  transaction_ref?: string
  amount_expected: number    // In FCFA
  amount_received: number    // In FCFA
  amount_change: number      // In FCFA
  paid_at: string            // ISO date string
}

export interface PaymentSummary {
  total_collected: number
  total_cash: number
  total_mobile_money: number
  transaction_count: number
}
