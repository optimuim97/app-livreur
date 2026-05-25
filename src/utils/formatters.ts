// src/utils/formatters.ts
import type { DeliveryStatus, DeliveryType } from '@/types/delivery.types'

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'decimal',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount) + ' FCFA'
}

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export const formatDateShort = (dateString: string): string => {
  if (!dateString) return '—'
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString))
}

// Backend status values (English) → UI color
export const getStatusColor = (status: DeliveryStatus | string): string => {
  const colors: Record<string, string> = {
    PENDING:     'primary',
    IN_PROGRESS: 'warning',
    DELIVERED:   'success',
    FAILED:      'danger',
    CANCELLED:   'medium',
  }
  return colors[status] ?? 'medium'
}

// Backend status values → French label
export const getStatusLabel = (status: DeliveryStatus | string): string => {
  const labels: Record<string, string> = {
    PENDING:     'En attente',
    IN_PROGRESS: 'En cours',
    DELIVERED:   'Livré',
    FAILED:      'Échoué',
    CANCELLED:   'Annulé',
  }
  return labels[status] ?? status
}

export const getDeliveryTypeLabel = (type: DeliveryType | string): string => {
  const labels: Record<string, string> = {
    LOCAL_STANDARD:      'Local standard',
    LOCAL_EXTENDED:      'Local étendu',
    NATIONAL_EXPEDITION: 'National',
    REGIONAL_AFRICA:     'Régional Afrique',
    INTERNATIONAL_GP:    'International GP',
    INTERNATIONAL_DHL:   'International DHL',
  }
  return labels[type] ?? type
}

export const getPaymentFlowLabel = (flow: string): string => {
  const labels: Record<string, string> = {
    COD:     'Paiement à la livraison',
    PREPAID: 'Prépayé',
    MIXED:   'Mixte',
  }
  return labels[flow] ?? flow
}
