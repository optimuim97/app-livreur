// src/utils/constants.ts
export const DELIVERY_TYPES = {
  LOCAL_STANDARD: 'Local Standard',
  LOCAL_EXTENDED: 'Local Étendu',
  NATIONAL_EXPEDITION: 'National',
  REGIONAL_AFRICA: 'Régional Afrique',
  INTERNATIONAL_GP: 'International GP',
  INTERNATIONAL_DHL: 'International DHL'
} as const

export const PAYMENT_METHODS = {
  CASH: 'Espèces',
  MOBILE_MONEY: 'Mobile Money'
} as const

export const MOBILE_MONEY_OPERATORS = {
  WAVE: 'Wave',
  ORANGE_MONEY: 'Orange Money',
  MTN_MONEY: 'MTN Money'
} as const