<!-- src/components/delivery/DeliveryCard.vue -->
<template>
  <RouterLink :to="`/deliveries/${delivery.id}`" class="d-card">
    <!-- Accent barre gauche selon statut -->
    <div class="d-card__accent" :class="`accent--${delivery.status}`"></div>

    <div class="d-card__body">
      <!-- En-tête -->
      <div class="d-card__top">
        <span class="d-card__order">{{ delivery.order_number }}</span>
        <StatusBadge :status="delivery.status" />
      </div>

      <!-- Client -->
      <p class="d-card__client">{{ delivery.customer?.name }}</p>

      <!-- Adresse -->
      <div class="d-card__address">
        <ion-icon :icon="locationOutline" class="d-card__addr-icon" />
        <span>{{ delivery.customer?.address }}</span>
      </div>

      <div v-if="delivery.customer?.zone" class="d-card__zone">
        {{ delivery.customer.zone }}
      </div>

      <!-- Footer : montant + heure -->
      <div class="d-card__footer">
        <span class="d-card__amount" :class="{ prepaid: delivery.payment_flow !== 'COD' }">
          {{ delivery.payment_flow === 'COD' ? formatCurrency(delivery.total_amount) : 'Prépayé' }}
        </span>
        <span v-if="delivery.assigned_at" class="d-card__time">
          {{ formatDateShort(delivery.assigned_at) }}
        </span>
      </div>
    </div>

    <ion-icon :icon="chevronForwardOutline" class="d-card__arrow" />
  </RouterLink>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
import { RouterLink } from 'vue-router'
import { locationOutline, chevronForwardOutline } from 'ionicons/icons'
import StatusBadge from './StatusBadge.vue'
import { formatCurrency, formatDateShort } from '@/utils/formatters'
import type { Delivery } from '@/types/delivery.types'

defineProps<{ delivery: Delivery }>()
</script>

<style scoped>
.d-card {
  display: flex;
  align-items: stretch;
  background: #fff;
  border-radius: var(--app-radius);
  box-shadow: var(--app-shadow-sm);
  overflow: hidden;
  text-decoration: none;
  color: inherit;
  margin-bottom: 10px;
  transition: box-shadow 0.15s, transform 0.1s;
  -webkit-tap-highlight-color: transparent;
}

.d-card:active {
  transform: scale(0.985);
  box-shadow: var(--app-shadow);
}

/* Accent barre gauche */
.d-card__accent {
  width: 4px;
  flex-shrink: 0;
}
.accent--PENDING     { background: #3b82f6; }
.accent--IN_PROGRESS { background: #f59e0b; }
.accent--DELIVERED   { background: #10b981; }
.accent--FAILED      { background: #f43f5e; }
.accent--CANCELLED   { background: #cbd5e1; }

/* Body */
.d-card__body {
  flex: 1;
  padding: 14px 12px 12px;
  min-width: 0;
}

.d-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}

.d-card__order {
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #94a3b8;
  text-transform: uppercase;
}

.d-card__client {
  font-size: 0.975rem;
  font-weight: 600;
  color: #1e1b3a;
  margin: 0 0 6px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.d-card__address {
  display: flex;
  align-items: flex-start;
  gap: 5px;
  font-size: 0.8rem;
  color: #64748b;
  line-height: 1.4;
  margin-bottom: 4px;
}

.d-card__addr-icon {
  font-size: 0.85rem;
  flex-shrink: 0;
  margin-top: 1px;
  color: #94a3b8;
}

.d-card__zone {
  display: inline-block;
  font-size: 0.7rem;
  font-weight: 600;
  color: #5b50e8;
  background: #ede9fe;
  padding: 1px 8px;
  border-radius: 10px;
  margin-bottom: 8px;
}

.d-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 8px;
  border-top: 1px solid #f1f5f9;
}

.d-card__amount {
  font-size: 0.95rem;
  font-weight: 700;
  color: #1e1b3a;
}

.d-card__amount.prepaid {
  color: #10b981;
  font-size: 0.85rem;
}

.d-card__time {
  font-size: 0.72rem;
  color: #94a3b8;
}

/* Arrow */
.d-card__arrow {
  font-size: 0.9rem;
  color: #cbd5e1;
  align-self: center;
  flex-shrink: 0;
  margin-right: 12px;
}
</style>
