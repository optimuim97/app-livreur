<!-- src/pages/deliveries/DeliveryListPage.vue -->
<template>
  <ion-page>
    <!-- Header -->
    <ion-header class="app-header">
      <ion-toolbar>
        <div class="header-inner">
          <div class="header-left">
            <p class="header-greeting">Bonjour 👋</p>
            <h1 class="header-name">{{ authStore.livreurName || 'Livreur' }}</h1>
          </div>
          <button class="header-logout" @click="handleLogout">
            <ion-icon :icon="logOutOutline" />
          </button>
        </div>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <!-- Offline banner -->
      <div v-if="!isOnline" class="offline-bar">
        <ion-icon :icon="cloudOfflineOutline" />
        <span>Mode hors ligne</span>
      </div>

      <!-- Pull to refresh -->
      <ion-refresher slot="fixed" @ionRefresh="handleRefresh($event)">
        <ion-refresher-content pulling-icon="chevron-down-circle-outline" />
      </ion-refresher>

      <!-- Stats strip -->
      <div class="stats-strip">
        <div class="stat" @click="activeFilter = 'all'" :class="{ active: activeFilter === 'all' }">
          <span class="stat__num">{{ deliveryStore.deliveries.length }}</span>
          <span class="stat__lbl">Total</span>
        </div>
        <div class="stat-sep" />
        <div class="stat" @click="activeFilter = 'IN_PROGRESS'" :class="{ active: activeFilter === 'IN_PROGRESS' }">
          <span class="stat__num warning">{{ deliveryStore.inProgressCount }}</span>
          <span class="stat__lbl">En cours</span>
        </div>
        <div class="stat-sep" />
        <div class="stat" @click="activeFilter = 'PENDING'" :class="{ active: activeFilter === 'PENDING' }">
          <span class="stat__num primary">{{ deliveryStore.pendingCount }}</span>
          <span class="stat__lbl">En attente</span>
        </div>
        <div class="stat-sep" />
        <div class="stat" @click="activeFilter = 'DELIVERED'" :class="{ active: activeFilter === 'DELIVERED' }">
          <span class="stat__num success">{{ deliveryStore.completedCount }}</span>
          <span class="stat__lbl">Livrées</span>
        </div>
      </div>

      <!-- COD reminder -->
      <div v-if="deliveryStore.totalToCollect > 0" class="cod-reminder">
        <div class="cod-reminder__icon">💰</div>
        <div>
          <p class="cod-reminder__lbl">À encaisser aujourd'hui</p>
          <p class="cod-reminder__amt">{{ formatCurrency(deliveryStore.totalToCollect) }}</p>
        </div>
      </div>

      <!-- Section title -->
      <div class="section-header">
        <span class="section-title">{{ sectionTitle }}</span>
        <span class="section-count">{{ filtered.length }} livraison{{ filtered.length > 1 ? 's' : '' }}</span>
      </div>

      <!-- Loading -->
      <div v-if="deliveryStore.isLoading && !deliveryStore.deliveries.length" class="skeleton-list">
        <div v-for="i in 4" :key="i" class="skeleton-card">
          <div class="skeleton-line short"></div>
          <div class="skeleton-line"></div>
          <div class="skeleton-line medium"></div>
        </div>
      </div>

      <!-- Error -->
      <EmptyState
        v-else-if="deliveryStore.error && !deliveryStore.deliveries.length"
        icon-emoji="⚠️"
        title="Chargement impossible"
        :subtitle="deliveryStore.error"
      >
        <ion-button @click="load" fill="outline" color="primary" class="ion-margin-top">
          Réessayer
        </ion-button>
      </EmptyState>

      <!-- Empty filtered -->
      <EmptyState
        v-else-if="!filtered.length"
        icon-emoji="✅"
        title="Aucune livraison ici"
        subtitle="Tout est bon dans cette catégorie !"
      />

      <!-- List -->
      <div v-else class="list-wrap">
        <DeliveryCard
          v-for="delivery in filtered"
          :key="delivery.id"
          :delivery="delivery"
        />
      </div>

    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  IonPage, IonHeader, IonToolbar, IonContent, IonIcon, IonButton,
  IonRefresher, IonRefresherContent, alertController,
} from '@ionic/vue'
import { logOutOutline, cloudOfflineOutline } from 'ionicons/icons'
import { useDeliveryStore } from '@/stores/delivery.store'
import { useAuthStore } from '@/stores/auth.store'
import { useNetwork } from '@/composables/useNetwork'
import { formatCurrency } from '@/utils/formatters'
import DeliveryCard from '@/components/delivery/DeliveryCard.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import type { DeliveryStatus } from '@/types/delivery.types'

const router        = useRouter()
const deliveryStore = useDeliveryStore()
const authStore     = useAuthStore()
const { isOnline }  = useNetwork()

const activeFilter = ref<'all' | DeliveryStatus>('all')

const filtered = computed(() =>
  activeFilter.value === 'all'
    ? deliveryStore.deliveries
    : deliveryStore.deliveries.filter(d => d.status === activeFilter.value)
)

const sectionTitle = computed(() => {
  const map: Record<string, string> = {
    all:         'Toutes les livraisons',
    IN_PROGRESS: 'En cours',
    PENDING:     'En attente',
    DELIVERED:   'Livrées',
  }
  return map[activeFilter.value] ?? 'Livraisons'
})

const load = async () => {
  try { await deliveryStore.fetchTodayDeliveries() } catch {}
}

const handleRefresh = async (e: any) => {
  await load()
  e.target.complete()
}

const handleLogout = async () => {
  const alert = await alertController.create({
    header: 'Déconnexion',
    message: 'Voulez-vous vous déconnecter ?',
    cssClass: 'soft-alert',
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      { text: 'Déconnexion', role: 'destructive', handler: async () => {
        await authStore.logout()
        router.replace('/login')
      }},
    ],
  })
  await alert.present()
}

onMounted(load)
</script>

<style scoped>
/* ── Header ── */
.app-header { --background: #fff; box-shadow: 0 1px 0 #f1f5f9; }
.app-header ion-toolbar { --background: #fff; --padding-start: 0; --padding-end: 0; }

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 20px 10px;
}

.header-greeting { font-size: 0.75rem; color: #94a3b8; margin: 0 0 1px; }
.header-name { font-size: 1.1rem; font-weight: 700; color: #1e1b3a; margin: 0; }

.header-logout {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1.5px solid #e2e8f0;
  background: #f8fafc;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  font-size: 1.1rem;
  cursor: pointer;
}

/* ── Offline ── */
.offline-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #fef3c7;
  color: #92400e;
  font-size: 0.8rem;
  font-weight: 500;
  padding: 8px 16px;
}

/* ── Stats strip ── */
.stats-strip {
  display: flex;
  align-items: center;
  background: #fff;
  margin: 16px;
  border-radius: var(--app-radius);
  padding: 16px 0;
  box-shadow: var(--app-shadow-sm);
}

.stat {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  cursor: pointer;
  padding: 4px 0;
  border-radius: 10px;
  transition: background 0.15s;
}

.stat.active { background: #f1f4fb; }

.stat__num {
  font-size: 1.4rem;
  font-weight: 700;
  color: #1e1b3a;
  line-height: 1;
}

.stat__num.primary  { color: #5b50e8; }
.stat__num.warning  { color: #f59e0b; }
.stat__num.success  { color: #10b981; }

.stat__lbl {
  font-size: 0.68rem;
  color: #94a3b8;
  font-weight: 500;
  white-space: nowrap;
}

.stat-sep {
  width: 1px;
  height: 30px;
  background: #f1f5f9;
}

/* ── COD reminder ── */
.cod-reminder {
  display: flex;
  align-items: center;
  gap: 12px;
  background: linear-gradient(135deg, #5b50e8 0%, #7c3aed 100%);
  margin: 0 16px 16px;
  border-radius: var(--app-radius);
  padding: 14px 18px;
  color: #fff;
}

.cod-reminder__icon { font-size: 1.6rem; }
.cod-reminder__lbl { font-size: 0.72rem; opacity: 0.75; margin: 0 0 2px; }
.cod-reminder__amt { font-size: 1.15rem; font-weight: 700; margin: 0; }

/* ── Section header ── */
.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px 10px;
}

.section-title {
  font-size: 0.85rem;
  font-weight: 700;
  color: #374151;
}

.section-count {
  font-size: 0.75rem;
  color: #94a3b8;
}

/* ── List ── */
.list-wrap { padding: 0 16px 32px; }

/* ── Skeletons ── */
.skeleton-list { padding: 0 16px; }

.skeleton-card {
  background: #fff;
  border-radius: var(--app-radius);
  padding: 16px;
  margin-bottom: 10px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.skeleton-line {
  height: 12px;
  background: linear-gradient(90deg, #f1f5f9 0%, #e2e8f0 50%, #f1f5f9 100%);
  background-size: 200%;
  border-radius: 6px;
  animation: shimmer 1.4s infinite;
}

.skeleton-line.short  { width: 35%; }
.skeleton-line.medium { width: 60%; }

@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
