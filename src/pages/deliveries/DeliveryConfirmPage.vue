<!-- src/pages/deliveries/DeliveryConfirmPage.vue -->
<template>
  <ion-page>
    <ion-header class="app-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button :default-href="`/deliveries/${deliveryId}`" class="back-btn" />
        </ion-buttons>
        <ion-title class="page-title">Confirmation</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>

      <!-- Progress indicator -->
      <div class="progress-bar">
        <div class="progress-step" :class="{ done: !!scannedCode, active: !scannedCode }">
          <div class="progress-step__dot">
            <span v-if="!scannedCode">1</span>
            <span v-else class="check-ico">✓</span>
          </div>
          <span class="progress-step__lbl">QR Code</span>
        </div>
        <div class="progress-connector" :class="{ done: !!scannedCode }"></div>
        <div class="progress-step" :class="{ done: !signatureIsEmpty, active: !!scannedCode && signatureIsEmpty }">
          <div class="progress-step__dot">
            <span v-if="signatureIsEmpty">2</span>
            <span v-else class="check-ico">✓</span>
          </div>
          <span class="progress-step__lbl">Signature</span>
        </div>
        <div class="progress-connector" :class="{ done: !signatureIsEmpty }"></div>
        <div class="progress-step" :class="{ active: !signatureIsEmpty && !!scannedCode }">
          <div class="progress-step__dot">3</div>
          <span class="progress-step__lbl">Valider</span>
        </div>
      </div>

      <!-- Step 1: QR Code -->
      <div class="section">
        <div class="step-header">
          <div class="step-badge" :class="{ done: !!scannedCode }">
            <span v-if="!scannedCode">1</span>
            <span v-else>✓</span>
          </div>
          <div>
            <p class="step-title">Scanner le QR Code</p>
            <p class="step-sub">Scannez le QR code de la livraison</p>
          </div>
        </div>

        <template v-if="scannedCode">
          <div class="success-pill">
            <span class="success-pill__ico">✅</span>
            <span>QR Code scanné avec succès</span>
          </div>
        </template>

        <template v-else>
          <!-- Native scan -->
          <button
            v-if="isNative"
            class="scan-btn"
            :disabled="scanner.isScanning.value"
            @click="handleScan"
          >
            <ion-spinner v-if="scanner.isScanning.value" name="crescent" class="scan-spinner" />
            <template v-else>
              <span class="scan-btn__ico">📷</span>
              <span>Scanner le QR Code</span>
            </template>
          </button>

          <!-- Web fallback -->
          <template v-else>
            <p class="hint-text">Mode développement — saisie manuelle :</p>
            <div class="field-wrap">
              <div class="field-input-wrap" :class="{ has: manualQr.trim().length > 0 }">
                <span class="field-ico-txt">QR</span>
                <input
                  v-model="manualQr"
                  type="text"
                  placeholder="Collez ou tapez le code QR"
                  class="field-input"
                />
              </div>
            </div>
            <button
              class="confirm-qr-btn"
              :disabled="!manualQr.trim()"
              @click="confirmManualQr"
            >
              Confirmer le code
            </button>
          </template>

          <p v-if="scanner.error.value" class="error-inline">{{ scanner.error.value }}</p>
        </template>
      </div>

      <!-- Step 2: Signature -->
      <div class="section">
        <div class="step-header">
          <div class="step-badge" :class="{ done: !signatureIsEmpty }">
            <span v-if="signatureIsEmpty">2</span>
            <span v-else>✓</span>
          </div>
          <div>
            <p class="step-title">Signature du client</p>
            <p class="step-sub">Demandez au client de signer ci-dessous</p>
          </div>
        </div>

        <div class="canvas-wrapper" :class="{ signed: !signatureIsEmpty }">
          <canvas
            ref="canvasRef"
            width="600"
            height="200"
            class="signature-canvas"
          />
          <p v-if="signatureIsEmpty" class="canvas-placeholder">Signez ici</p>
        </div>

        <button class="clear-btn" @click="clearSignature">
          <span>↺</span> Effacer
        </button>
      </div>

      <!-- GPS status -->
      <div class="gps-row" :class="{ ok: !!geo.latitude.value, err: !!geoError }">
        <span class="gps-row__ico">
          {{ geo.isLoading.value ? '⏳' : geoError ? '⚠️' : geo.latitude.value ? '📍' : '🔍' }}
        </span>
        <span class="gps-row__txt">
          <template v-if="geo.isLoading.value">Localisation GPS en cours…</template>
          <template v-else-if="geoError">{{ geoError }} — confirmation sans GPS.</template>
          <template v-else-if="geo.latitude.value">Position GPS obtenue</template>
          <template v-else>En attente du GPS…</template>
        </span>
      </div>

      <!-- Error -->
      <div v-if="deliveryStore.error" class="error-bar">
        <ion-icon :icon="alertCircleOutline" />
        {{ deliveryStore.error }}
      </div>

      <div style="height: 110px" />
    </ion-content>

    <!-- CTA flottant -->
    <ion-footer class="ion-no-border">
      <div class="confirm-dock">
        <div class="confirm-dock__status">
          <span v-if="!scannedCode" class="status-hint">Scannez le QR code pour continuer</span>
          <span v-else-if="signatureIsEmpty" class="status-hint">Obtenez la signature du client</span>
          <span v-else class="status-ready">Prêt à valider ✓</span>
        </div>
        <button
          class="confirm-dock__btn"
          :disabled="!canConfirm || deliveryStore.isLoading"
          @click="handleConfirm"
        >
          <ion-spinner v-if="deliveryStore.isLoading" name="crescent" class="btn-spinner" />
          <span v-else>Valider la livraison</span>
        </button>
      </div>
    </ion-footer>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonFooter,
  IonButtons, IonBackButton, IonIcon, IonSpinner, toastController,
} from '@ionic/vue'
import { alertCircleOutline } from 'ionicons/icons'
import { useDeliveryStore } from '@/stores/delivery.store'
import { useGeolocation } from '@/composables/useGeolocation'
import { useSignature } from '@/composables/useSignature'
import { useScanner } from '@/composables/useScanner'

const route         = useRoute()
const router        = useRouter()
const deliveryStore = useDeliveryStore()

const deliveryId = Number(route.params.id)

// Scanner
const scanner     = useScanner()
const isNative    = scanner.isNative
const scannedCode = ref<string | null>(null)
const manualQr    = ref('')

// Signature
const canvasRef       = ref<HTMLCanvasElement | null>(null)
const sig             = useSignature(canvasRef)
const signatureIsEmpty = sig.isEmpty
const clearSignature   = sig.clear

// Geolocation
const geo      = useGeolocation()
const geoError = ref<string | null>(null)

const canConfirm = computed(() => !!scannedCode.value && !signatureIsEmpty.value)

const handleScan = async () => {
  const result = await scanner.scan()
  if (result) scannedCode.value = result
}

const confirmManualQr = () => {
  if (manualQr.value.trim()) scannedCode.value = manualQr.value.trim()
}

const handleConfirm = async () => {
  const signature = sig.toBase64()
  if (!signature || !scannedCode.value) return

  try {
    await deliveryStore.confirmDelivery(deliveryId, {
      qr_code:          scannedCode.value,
      signature_base64: signature,
      latitude:         geo.latitude.value ?? 0,
      longitude:        geo.longitude.value ?? 0,
    })
    const t = await toastController.create({
      message: '✅ Livraison confirmée avec succès !',
      duration: 2500,
      color: 'success',
      position: 'top',
    })
    await t.present()
    router.replace('/deliveries')
  } catch (err: any) {
    const t = await toastController.create({
      message: err.response?.data?.message || 'Erreur lors de la confirmation',
      duration: 3000,
      color: 'danger',
      position: 'top',
    })
    await t.present()
  }
}

onMounted(async () => {
  const result = await geo.getCurrentPosition()
  if (!result) geoError.value = geo.error.value
})
</script>

<style scoped>
.app-header { --background: #fff; box-shadow: 0 1px 0 #f1f5f9; }
.app-header ion-toolbar { --background: #fff; }
.page-title { font-size: 1rem; font-weight: 700; color: #1e1b3a; }

/* ── Progress ── */
.progress-bar {
  display: flex;
  align-items: center;
  padding: 20px 24px 8px;
  background: #fff;
  margin: 0 0 4px;
}

.progress-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.progress-step__dot {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #e2e8f0;
  color: #94a3b8;
  font-size: 0.8rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.progress-step.active .progress-step__dot {
  background: #ede9fe;
  color: #5b50e8;
  box-shadow: 0 0 0 3px #ddd6fe;
}

.progress-step.done .progress-step__dot {
  background: #10b981;
  color: #fff;
}

.check-ico { font-size: 0.85rem; }

.progress-step__lbl {
  font-size: 0.65rem;
  font-weight: 600;
  color: #94a3b8;
  white-space: nowrap;
}

.progress-step.active .progress-step__lbl { color: #5b50e8; }
.progress-step.done .progress-step__lbl   { color: #10b981; }

.progress-connector {
  flex: 1;
  height: 2px;
  background: #e2e8f0;
  margin: 0 6px;
  margin-bottom: 18px;
  border-radius: 1px;
  transition: background 0.3s;
}
.progress-connector.done { background: #10b981; }

/* ── Sections ── */
.section {
  background: #fff;
  margin: 12px 16px 0;
  border-radius: var(--app-radius);
  padding: 18px;
  box-shadow: var(--app-shadow-sm);
}

/* ── Step header ── */
.step-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.step-badge {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #ede9fe;
  color: #5b50e8;
  font-size: 0.9rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.2s;
}

.step-badge.done {
  background: #d1fae5;
  color: #065f46;
}

.step-title {
  font-size: 0.95rem;
  font-weight: 700;
  color: #1e1b3a;
  margin: 0 0 2px;
}

.step-sub {
  font-size: 0.75rem;
  color: #94a3b8;
  margin: 0;
}

/* ── Success pill ── */
.success-pill {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #d1fae5;
  border-radius: 12px;
  padding: 12px 16px;
  font-size: 0.875rem;
  font-weight: 600;
  color: #065f46;
}
.success-pill__ico { font-size: 1.1rem; }

/* ── Scan button ── */
.scan-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 14px;
  background: linear-gradient(135deg, #5b50e8, #7c3aed);
  color: #fff;
  border: none;
  border-radius: 14px;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(91,80,232,.3);
  transition: opacity .15s, transform .1s;
}
.scan-btn:active:not(:disabled) { transform: scale(0.97); opacity: 0.9; }
.scan-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.scan-btn__ico { font-size: 1.2rem; }
.scan-spinner { --color: #fff; width: 18px; height: 18px; }

/* ── Field (manual QR) ── */
.hint-text {
  font-size: 0.78rem;
  color: #94a3b8;
  margin: 0 0 10px;
}

.field-wrap { margin-bottom: 10px; }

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
.field-input-wrap.has { border-color: #5b50e8; background: #f5f3ff; }

.field-ico-txt {
  font-size: 0.65rem;
  font-weight: 800;
  color: #94a3b8;
  letter-spacing: 0.03em;
}

.field-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 0.875rem;
  color: #1e1b3a;
  padding: 13px 0;
  outline: none;
}

.confirm-qr-btn {
  width: 100%;
  padding: 11px;
  background: #ede9fe;
  color: #5b50e8;
  border: none;
  border-radius: 12px;
  font-size: 0.875rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s;
}
.confirm-qr-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.confirm-qr-btn:not(:disabled):active { background: #5b50e8; color: #fff; }

.error-inline {
  font-size: 0.8rem;
  color: #e11d48;
  margin: 8px 0 0;
}

/* ── Signature canvas ── */
.canvas-wrapper {
  position: relative;
  border: 2px solid #e2e8f0;
  border-radius: 14px;
  overflow: hidden;
  background: #f8fafc;
  touch-action: none;
  transition: border-color 0.2s;
}
.canvas-wrapper.signed { border-color: #10b981; background: #f0fdf4; }

.signature-canvas {
  width: 100%;
  height: 160px;
  display: block;
  cursor: crosshair;
}

.canvas-placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.875rem;
  color: #cbd5e1;
  pointer-events: none;
  margin: 0;
}

.clear-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
  padding: 7px 14px;
  border: 1.5px solid #e2e8f0;
  border-radius: 20px;
  background: #f8fafc;
  color: #64748b;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}
.clear-btn:active { background: #e2e8f0; }

/* ── GPS row ── */
.gps-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 12px 16px 0;
  padding: 12px 16px;
  background: #f8fafc;
  border-radius: 12px;
  border: 1.5px solid #e2e8f0;
  transition: all 0.2s;
}
.gps-row.ok  { border-color: #10b981; background: #f0fdf4; }
.gps-row.err { border-color: #fbbf24; background: #fef9c3; }

.gps-row__ico { font-size: 1rem; flex-shrink: 0; }
.gps-row__txt { font-size: 0.8rem; color: #64748b; }
.gps-row.ok .gps-row__txt  { color: #065f46; }
.gps-row.err .gps-row__txt { color: #92400e; }

/* ── Error bar ── */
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

/* ── Confirm dock ── */
.confirm-dock {
  padding: 12px 20px 32px;
  background: #fff;
  border-top: 1px solid #f1f5f9;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.confirm-dock__status {
  text-align: center;
}

.status-hint {
  font-size: 0.78rem;
  color: #94a3b8;
}

.status-ready {
  font-size: 0.8rem;
  font-weight: 700;
  color: #10b981;
}

.confirm-dock__btn {
  width: 100%;
  padding: 15px;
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
  justify-content: center;
  gap: 8px;
  transition: opacity .15s, transform .1s;
}
.confirm-dock__btn:disabled { opacity: 0.4; cursor: not-allowed; box-shadow: none; }
.confirm-dock__btn:not(:disabled):active { transform: scale(0.97); }
.btn-spinner { --color: #fff; width: 18px; height: 18px; }
</style>
