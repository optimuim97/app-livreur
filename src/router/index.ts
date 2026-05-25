// src/router/index.ts
import { createRouter, createWebHistory } from '@ionic/vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: '/deliveries'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/pages/auth/LoginPage.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/deliveries',
    name: 'Deliveries',
    component: () => import('@/pages/deliveries/DeliveryListPage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/deliveries/:id',
    name: 'DeliveryDetail',
    component: () => import('@/pages/deliveries/DeliveryDetailPage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/deliveries/:id/confirm',
    name: 'DeliveryConfirm',
    component: () => import('@/pages/deliveries/DeliveryConfirmPage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/deliveries/:id/payment',
    name: 'Payment',
    component: () => import('@/pages/payment/PaymentPage.vue'),
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

// Navigation guard
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  
  // Initialiser le store si pas encore fait
  if (!authStore.livreur) {
    await authStore.initialize()
  }
  
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    // Rediriger vers login si pas authentifié
    next('/login')
  } else if (to.path === '/login' && authStore.isAuthenticated) {
    // Rediriger vers deliveries si déjà connecté
    next('/deliveries')
  } else {
    next()
  }
})

export default router