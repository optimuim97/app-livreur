<!-- src/pages/payment/PaymentPage.vue -->
<template>
  <ion-page>
    <ion-header class="app-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button :default-href="`/deliveries/${deliveryId}`" class="back-btn" />
        </ion-buttons>
        <ion-title class="page-title">Encaissement</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>

      <!-- Montant hero -->
      <div class="amount-hero">
        <p class="amount-hero__sup">Montant à encaisser</p>
        <h1 class="amount-hero__num">{{ formatCurrency(payStore.amountExpected) }}</h1>
        <div v-if="delivery" class="amount-hero__split">
          <span>Produits {{ formatCurrency(delivery.product_amount) }}</span>
          <span class="dot">·</span>
          <span>Livraison {{ formatCurrency(delivery.delivery_fee) }}</span>
        </div>
      </div>

      <!-- Méthode de paiement -->
      <div class="section">
        <p class="section-lbl">Moyen de paiement</p>
        <div class="method-grid">
          <button
            class="method-tile"
            :class="{ active: payStore.paymentMethod === 'CASH' }"
            @click="selectCash"
          >
            <span class="method-tile__ico">💵</span>
            <span class="method-tile__txt">Cash</span>
          </button>
          <button
            class="method-tile"
            :class="{ active: payStore.paymentMethod === 'MOBILE_MONEY' }"
            @click="payStore.paymentMethod = 'MOBILE_MONEY'"
          >
            <span class="method-tile__ico">📲</span>
            <span class="method-tile__txt">Mobile Money</span>
          </button>
        </div>

        <!-- Mobile Money extras -->
        <template v-if="payStore.paymentMethod === 'MOBILE_MONEY'">
          <div class="op-row">
            <button
              v-for="op in operators"
              :key="op.value"
              class="op-btn"
              :class="{ active: payStore.operator === op.value }"
              @click="payStore.operator = op.value"
            >
              {{ op.label }}
            </button>
          </div>

          <div class="field-wrap">
            <label class="field-lbl">Référence transaction</label>
            <div class="field-input-wrap" :class="{ has: payStore.transactionRef.length > 0 }">
              <ion-icon :icon="receiptOutline" class="field-ico" />
              <input
                v-model="payStore.transactionRef"
                type="text"
                placeholder="ex: TXN123456"
                class="field-input"
              />
            </div>
          </div>
        </template>
      </div>

      <!-- Montant reçu -->
      <div class="section">
        <p class="section-lbl">Montant reçu</p>

        <div class="big-input-wrap" :class="{ complete: payStore.isPaymentComplete }">
          <input
            type="number"
            inputmode="numeric"
            :value="payStore.amountReceived || ''"
            @input="onInput"
            placeholder="0"
            class="big-input"
          />
          <span class="big-input__cur">FCFA</span>
        </div>

        <!-- Raccourcis montants -->
        <div class="quick-row">
          <button
            v-for="a in quickAmounts"
            :key="a"
            class="quick-chip"
            @click="payStore.amountReceived = a"
          >
            {{ formatCurrency(a) }}
          </button>
          <button class="quick-chip exact" @click="payStore.amountReceived = payStore.amountExpected">
            Exact
          </button>
        </div>

        <!-- Retour monnaie -->
        <div v-if="payStore.amountReceived > 0" class="change-block" :class="{ ok: payStore.isPaymentComplete }">
          <template v-if="payStore.isPaymentComplete">
            <div class="change-block__ico">✅</div>
            <div>
              <p class="change-block__lbl">Monnaie à rendre</p>
              <p class="change-block__val">{{ formatCurrency(payStore.change) }}</p>
            </div>
          </template>
          <template v-else>
            <div class="change-block__ico">⚠️</div>
            <div>
              <p class="change-block__lbl">Reste à recevoir</p>
              <p class="change-block__val warn">{{ formatCurrency(payStore.remaining) }}</p>
            </div>
          </template>
        </div>
      </div>

      <!-- Erreur -->
      <div v-if="payStore.error" class="error-bar">
        <ion-icon :icon="alertCircleOutline" />
        {{ payStore.error }}
      </div>

      <div style="height: 100px" />
    </ion-content>

    <!-- CTA flottant -->
    <ion-footer class="ion-no-border">
      <div class="pay-dock">
        <div class="pay-dock__summary">
          <span class="pay-dock__lbl">Total</span>
          <span class="pay-dock__val">{{ formatCurrency(payStore.amountExpected) }}</span>
        </div>
        <button
          class="pay-dock__btn"
          :disabled="!payStore.canSubmit || payStore.isLoading"
          @click="handleSubmit"
        >
          <ion-spinner v-if="payStore.isLoading" name="crescent" class="pay-spinner" />
          <span v-else>Valider</span>
        </button>
      </div>
    </ion-footer>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonFooter,
  IonButtons, IonBackButton, IonIcon, IonSpinner, toastController,
} from '@ionic/vue'
import { receiptOutline, alertCircleOutline } from 'ionicons/icons'
import { usePaymentStore } from '@/stores/payment.store'
import { useDeliveryStore } from '@/stores/delivery.store'
import { formatCurrency } from '@/utils/formatters'

const route         = useRoute()
const router        = useRouter()
const payStore      = usePaymentStore()
const deliveryStore = useDeliveryStore()

const deliveryId = Number(route.params.id)

const delivery = computed(() =>
  deliveryStore.currentDelivery?.id === deliveryId
    ? deliveryStore.currentDelivery
    : deliveryStore.deliveries.find(d => d.id === deliveryId) ?? null
)

const operators = [
  { label: 'Wave',         value: 'WAVE'         as const },
  { label: 'Orange Money', value: 'ORANGE_MONEY' as const },
  { label: 'MTN Money',    value: 'MTN_MONEY'    as const },
]

const quickAmounts = computed(() => {
  const e = payStore.amountExpected
  if (!e) return []
  return [...new Set([
    Math.ceil(e / 1000)  * 1000,
    Math.ceil(e / 5000)  * 5000,
    Math.ceil(e / 10000) * 10000,
  ].filter(a => a > e && a <= e * 2))].sort((a, b) => a - b).slice(0, 3)
})

const selectCash = () => {
  payStore.paymentMethod  = 'CASH'
  payStore.operator       = undefined
  payStore.transactionRef = ''
}

const onInput = (e: Event) => {
  payStore.amountReceived = Number((e.target as HTMLInputElement).value) || 0
}

const handleSubmit = async () => {
  const ok = await payStore.submitPayment()
  if (ok) {
    try { await deliveryStore.updateStatus(deliveryId, 'DELIVERED') } catch {}
    const t = await toastController.create({ message: '✅ Paiement enregistré !', duration: 2500, color: 'success', position: 'top' })
    await t.present()
    payStore.reset()
    router.replace('/deliveries')
  }
}

onMounted(() => {
  const d = delivery.value
  if (d) payStore.initializePayment(deliveryId, d.total_amount)
})
</script>

<style scoped>
.app-header { --background: #fff; box-shadow: 0 1px 0 #f1f5f9; }
.app-header ion-toolbar { --background: #fff; }
.page-title { font-size: 1rem; font-weight: 700; color: #1e1b3a; }

/* ── Amount hero ── */
.amount-hero {
  background: linear-gradient(160deg, #5b50e8 0%, #7c3aed 100%);
  padding: 32px 24px 28px;
  text-align: center;
  color: #fff;
}

.amount-hero__sup {
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  opacity: 0.7;
  margin: 0 0 6px;
}

.amount-hero__num {
  font-size: 2.4rem;
  font-weight: 700;
  margin: 0 0 10px;
  letter-spacing: -.02em;
}

.amount-hero__split {
  font-size: 0.8rem;
  opacity: 0.65;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
}
.dot { opacity: 0.4; }

/* ── Sections ── */
.section { background: #fff; margin: 12px 16px 0; border-radius: var(--app-radius); padding: 18px; box-shadow: var(--app-shadow-sm); }
.section-lbl { font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.07em; color: #94a3b8; margin: 0 0 14px; }

/* ── Method ── */
.method-grid { display: flex; gap: 10px; margin-bottom: 0; }

.method-tile {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 16px 8px;
  border: 2px solid #e2e8f0;
  border-radius: 14px;
  background: #f8fafc;
  cursor: pointer;
  transition: all 0.15s;
}

.method-tile.active {
  border-color: #5b50e8;
  background: #ede9fe;
}

.method-tile__ico { font-size: 1.6rem; }
.method-tile__txt { font-size: 0.8rem; font-weight: 600; color: #64748b; }
.method-tile.active .method-tile__txt { color: #5b50e8; }

/* ── Operators ── */
.op-row { display: flex; gap: 8px; margin-top: 14px; }

.op-btn {
  flex: 1;
  padding: 9px 6px;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  background: #f8fafc;
  font-size: 0.75rem;
  font-weight: 600;
  color: #64748b;
  cursor: pointer;
  transition: all 0.15s;
}

.op-btn.active {
  border-color: #f59e0b;
  background: #fef3c7;
  color: #92400e;
}

/* ── Field ── */
.field-wrap { margin-top: 14px; }
.field-lbl { font-size: 0.75rem; color: #64748b; font-weight: 500; display: block; margin-bottom: 6px; }

.field-input-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 0 14px;
  transition: border-color 0.2s;
}
.field-input-wrap.has { border-color: #10b981; background: #f0fdf4; }
.field-ico { font-size: 0.9rem; color: #94a3b8; }

.field-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 0.9rem;
  color: #1e1b3a;
  padding: 13px 0;
  outline: none;
}

/* ── Big input ── */
.big-input-wrap {
  display: flex;
  align-items: center;
  background: #f8fafc;
  border: 2px solid #e2e8f0;
  border-radius: 14px;
  padding: 0 18px;
  margin-bottom: 12px;
  transition: border-color 0.2s;
}
.big-input-wrap.complete { border-color: #10b981; background: #f0fdf4; }

.big-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 2rem;
  font-weight: 700;
  color: #1e1b3a;
  padding: 16px 0;
  outline: none;
  min-width: 0;
}
.big-input__cur { font-size: 1rem; font-weight: 600; color: #94a3b8; flex-shrink: 0; }

/* ── Quick amounts ── */
.quick-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }

.quick-chip {
  padding: 6px 14px;
  border: 1.5px solid #c7d2fe;
  border-radius: 20px;
  background: #eef2ff;
  color: #4338ca;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}
.quick-chip:active { background: #5b50e8; color: #fff; }
.quick-chip.exact { border-color: #6ee7b7; background: #ecfdf5; color: #065f46; }

/* ── Change block ── */
.change-block {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  border-radius: 12px;
  background: #fef3c7;
}
.change-block.ok { background: #d1fae5; }

.change-block__ico { font-size: 1.3rem; }
.change-block__lbl { font-size: 0.75rem; color: #64748b; margin: 0 0 2px; }
.change-block__val { font-size: 1.1rem; font-weight: 700; color: #1e1b3a; margin: 0; }
.change-block__val.warn { color: #b45309; }

/* ── Error ── */
.error-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #ffe4e6;
  color: #e11d48;
  font-size: 0.85rem;
  font-weight: 500;
  padding: 10px 20px;
  margin: 12px 16px 0;
  border-radius: 12px;
}

/* ── Pay dock ── */
.pay-dock {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 20px 32px;
  background: #fff;
  border-top: 1px solid #f1f5f9;
}

.pay-dock__summary { display: flex; flex-direction: column; }
.pay-dock__lbl { font-size: 0.7rem; color: #94a3b8; font-weight: 600; text-transform: uppercase; }
.pay-dock__val { font-size: 1.2rem; font-weight: 700; color: #1e1b3a; }

.pay-dock__btn {
  padding: 14px 32px;
  background: linear-gradient(135deg, #10b981, #059669);
  color: #fff;
  font-size: 1rem;
  font-weight: 700;
  border: none;
  border-radius: 14px;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(16,185,129,.3);
  display: flex;
  align-items: center;
  gap: 8px;
  transition: opacity .15s, transform .1s;
}
.pay-dock__btn:disabled { opacity: 0.4; cursor: not-allowed; box-shadow: none; }
.pay-dock__btn:not(:disabled):active { transform: scale(0.97); }
.pay-spinner { --color: #fff; width: 18px; height: 18px; }
</style>
