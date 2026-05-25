<!-- src/pages/deliveries/DeliveryDetailPage.vue -->
<template>
  <ion-page>
    <ion-header class="app-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/deliveries" class="back-btn" />
        </ion-buttons>
        <ion-title class="page-title">Livraison</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <!-- Loading -->
      <div v-if="isLoading" class="ion-padding">
        <div class="skeleton-hero"></div>
        <div class="skeleton-block"></div>
        <div class="skeleton-block short"></div>
      </div>

      <!-- Not found -->
      <EmptyState
        v-else-if="!delivery"
        icon-emoji="🔍"
        title="Livraison introuvable"
        subtitle="Cette livraison n'a pas pu être chargée."
      />

      <template v-else>

        <!-- Hero card -->
        <div class="hero-card">
          <div class="hero-top">
            <div>
              <p class="hero-order">{{ delivery.order_number }}</p>
              <h2 class="hero-client">{{ delivery.customer?.name }}</h2>
            </div>
            <StatusBadge :status="delivery.status" />
          </div>

          <div class="hero-address">
            <ion-icon :icon="locationOutline" class="addr-icon" />
            <span>{{ delivery.customer?.address }}</span>
          </div>

          <div v-if="delivery.customer?.zone" class="hero-zone">{{ delivery.customer.zone }}</div>

          <!-- Phone -->
          <button class="call-btn" @click="callCustomer">
            <ion-icon :icon="callOutline" />
            <span>Appeler {{ delivery.customer?.phone }}</span>
          </button>
        </div>

        <!-- Amounts -->
        <div class="section">
          <p class="section-label">Montants</p>
          <div class="amounts-card">
            <div class="amount-row">
              <span class="amount-row__lbl">Produits</span>
              <span class="amount-row__val">{{ formatCurrency(delivery.product_amount) }}</span>
            </div>
            <div class="amount-row">
              <span class="amount-row__lbl">Livraison</span>
              <span class="amount-row__val">{{ formatCurrency(delivery.delivery_fee) }}</span>
            </div>
            <div class="amount-divider"></div>
            <div class="amount-row total-row">
              <span class="amount-row__lbl">Total</span>
              <span class="amount-row__val total-val">{{ formatCurrency(delivery.total_amount) }}</span>
            </div>
            <div class="amount-badge-row">
              <span class="payment-flow-badge" :class="delivery.payment_flow">
                {{ getPaymentFlowLabel(delivery.payment_flow) }}
              </span>
            </div>
          </div>
        </div>

        <!-- Info -->
        <div class="section">
          <p class="section-label">Informations</p>
          <div class="info-list">
            <div class="info-row">
              <ion-icon :icon="cubeOutline" class="info-ico" />
              <div>
                <p class="info-key">Type de livraison</p>
                <p class="info-val">{{ getDeliveryTypeLabel(delivery.delivery_type) }}</p>
              </div>
            </div>
            <div v-if="delivery.assigned_at" class="info-row">
              <ion-icon :icon="timeOutline" class="info-ico" />
              <div>
                <p class="info-key">Assignée le</p>
                <p class="info-val">{{ formatDate(delivery.assigned_at) }}</p>
              </div>
            </div>
            <div v-if="delivery.notes" class="info-row">
              <ion-icon :icon="chatbubbleOutline" class="info-ico" />
              <div>
                <p class="info-key">Notes</p>
                <p class="info-val">{{ delivery.notes }}</p>
              </div>
            </div>
          </div>
        </div>

        <div style="height: 100px" />
      </template>
    </ion-content>

    <!-- Actions flottantes -->
    <ion-footer v-if="delivery && !['DELIVERED','CANCELLED','FAILED'].includes(delivery.status)" class="ion-no-border">
      <div class="action-dock">

        <!-- PENDING → commencer -->
        <template v-if="delivery.status === 'PENDING'">
          <button class="action-btn primary full" :disabled="isActionLoading" @click="startDelivery">
            <ion-spinner v-if="isActionLoading" name="crescent" class="btn-spinner" />
            <template v-else>
              <ion-icon :icon="playOutline" />
              Commencer la livraison
            </template>
          </button>
        </template>

        <!-- IN_PROGRESS -->
        <template v-else-if="delivery.status === 'IN_PROGRESS'">
          <RouterLink
            v-if="delivery.payment_flow === 'COD'"
            :to="`/deliveries/${delivery.id}/payment`"
            class="action-btn success half"
          >
            <ion-icon :icon="cashOutline" />
            Encaisser
          </RouterLink>
          <RouterLink
            :to="`/deliveries/${delivery.id}/confirm`"
            class="action-btn primary"
            :class="delivery.payment_flow === 'COD' ? 'half' : 'full'"
          >
            <ion-icon :icon="checkmarkCircleOutline" />
            Confirmer
          </RouterLink>
        </template>

      </div>
    </ion-footer>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonFooter,
  IonButtons, IonBackButton, IonIcon, IonSpinner, toastController,
} from '@ionic/vue'
import {
  locationOutline, callOutline, cubeOutline, timeOutline, chatbubbleOutline,
  playOutline, cashOutline, checkmarkCircleOutline,
} from 'ionicons/icons'
import { useDeliveryStore } from '@/stores/delivery.store'
import StatusBadge from '@/components/delivery/StatusBadge.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { formatCurrency, formatDate, getDeliveryTypeLabel, getPaymentFlowLabel } from '@/utils/formatters'

const route         = useRoute()
const deliveryStore = useDeliveryStore()
const id            = Number(route.params.id)
const isLoading     = ref(false)
const isActionLoading = ref(false)

const delivery = computed(() =>
  deliveryStore.currentDelivery?.id === id
    ? deliveryStore.currentDelivery
    : deliveryStore.deliveries.find(d => d.id === id) ?? null
)

const callCustomer = () => {
  const p = delivery.value?.customer?.phone
  if (p) window.open(`tel:${p}`)
}

const startDelivery = async () => {
  isActionLoading.value = true
  try {
    await deliveryStore.updateStatus(id, 'IN_PROGRESS')
    const t = await toastController.create({ message: '🚚 Livraison démarrée !', duration: 2000, color: 'success', position: 'top' })
    await t.present()
  } catch {
    const t = await toastController.create({ message: 'Erreur lors du démarrage', duration: 2500, color: 'danger', position: 'top' })
    await t.present()
  } finally { isActionLoading.value = false }
}

onMounted(async () => {
  if (!delivery.value) {
    isLoading.value = true
    try { await deliveryStore.fetchDeliveryById(id) } catch {}
    finally { isLoading.value = false }
  }
})
</script>

<style scoped>
/* ── Header ── */
.app-header { --background: #fff; box-shadow: 0 1px 0 #f1f5f9; }
.app-header ion-toolbar { --background: #fff; }
.page-title { font-size: 1rem; font-weight: 700; color: #1e1b3a; }

/* ── Hero card ── */
.hero-card {
  background: linear-gradient(160deg, #5b50e8 0%, #7c3aed 100%);
  margin: 16px;
  border-radius: var(--app-radius-lg);
  padding: 22px 20px;
  color: #fff;
}

.hero-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 14px;
}

.hero-order {
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  opacity: 0.65;
  margin: 0 0 3px;
}

.hero-client {
  font-size: 1.3rem;
  font-weight: 700;
  margin: 0;
}

.hero-address {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  font-size: 0.875rem;
  opacity: 0.85;
  margin-bottom: 8px;
}

.addr-icon { font-size: 0.9rem; flex-shrink: 0; margin-top: 2px; }

.hero-zone {
  display: inline-block;
  background: rgba(255,255,255,.2);
  font-size: 0.72rem;
  font-weight: 600;
  padding: 2px 10px;
  border-radius: 20px;
  margin-bottom: 16px;
}

.call-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  background: rgba(255,255,255,.18);
  border: 1px solid rgba(255,255,255,.25);
  border-radius: 12px;
  color: #fff;
  font-size: 0.9rem;
  font-weight: 600;
  padding: 10px 16px;
  cursor: pointer;
  backdrop-filter: blur(4px);
}

.call-btn ion-icon { font-size: 1.1rem; }

/* ── Sections ── */
.section { padding: 0 16px 4px; }

.section-label {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #94a3b8;
  margin: 0 0 10px;
}

/* ── Amounts ── */
.amounts-card {
  background: #fff;
  border-radius: var(--app-radius);
  padding: 16px;
  box-shadow: var(--app-shadow-sm);
}

.amount-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.amount-row:last-child { margin-bottom: 0; }

.amount-row__lbl {
  font-size: 0.875rem;
  color: #64748b;
}

.amount-row__val {
  font-size: 0.9rem;
  font-weight: 600;
  color: #374151;
}

.amount-divider {
  height: 1px;
  background: #f1f5f9;
  margin: 8px 0;
}

.total-row .amount-row__lbl { font-weight: 700; color: #1e1b3a; font-size: 0.95rem; }

.total-val {
  font-size: 1.2rem;
  font-weight: 700;
  color: #5b50e8;
}

.amount-badge-row { margin-top: 10px; }

.payment-flow-badge {
  display: inline-block;
  font-size: 0.7rem;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 20px;
}
.payment-flow-badge.COD     { background: #fef3c7; color: #b45309; }
.payment-flow-badge.PREPAID { background: #d1fae5; color: #065f46; }
.payment-flow-badge.MIXED   { background: #e0f2fe; color: #0369a1; }

/* ── Info list ── */
.info-list {
  background: #fff;
  border-radius: var(--app-radius);
  padding: 4px 16px;
  box-shadow: var(--app-shadow-sm);
}

.info-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 0;
  border-bottom: 1px solid #f8fafc;
}

.info-row:last-child { border-bottom: none; }

.info-ico {
  font-size: 1rem;
  color: #94a3b8;
  flex-shrink: 0;
  margin-top: 2px;
}

.info-key {
  font-size: 0.72rem;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  font-weight: 600;
  margin: 0 0 2px;
}

.info-val {
  font-size: 0.875rem;
  color: #1e1b3a;
  margin: 0;
}

/* ── Skeletons ── */
.skeleton-hero {
  height: 180px;
  background: #e2e8f0;
  border-radius: var(--app-radius-lg);
  margin: 16px;
  animation: pulse 1.4s infinite;
}
.skeleton-block {
  height: 120px;
  background: #e2e8f0;
  border-radius: var(--app-radius);
  margin: 0 16px 12px;
  animation: pulse 1.4s infinite;
}
.skeleton-block.short { height: 80px; }

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50%       { opacity: .5; }
}

/* ── Action dock ── */
.action-dock {
  display: flex;
  gap: 10px;
  padding: 12px 16px 28px;
  background: #fff;
  border-top: 1px solid #f1f5f9;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 0.925rem;
  font-weight: 600;
  padding: 14px 20px;
  border-radius: 14px;
  border: none;
  cursor: pointer;
  text-decoration: none;
  transition: opacity .15s, transform .1s;
}

.action-btn:active { opacity: 0.85; transform: scale(0.97); }

.action-btn.full  { flex: 1; }
.action-btn.half  { flex: 1; }

.action-btn.primary {
  background: linear-gradient(135deg, #5b50e8, #7c3aed);
  color: #fff;
  box-shadow: 0 4px 16px rgba(91,80,232,.3);
}

.action-btn.success {
  background: #d1fae5;
  color: #065f46;
}

.action-btn:disabled { opacity: 0.5; cursor: not-allowed; }

.btn-spinner { --color: #fff; width: 18px; height: 18px; }
</style>
