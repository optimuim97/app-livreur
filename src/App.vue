<!-- src/App.vue -->
<template>
  <ion-app>
    <ion-router-outlet />
  </ion-app>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { IonApp, IonRouterOutlet } from '@ionic/vue'
import { useAuthStore } from '@/stores/auth.store'
import { useDeliveryStore } from '@/stores/delivery.store'

const authStore = useAuthStore()
const deliveryStore = useDeliveryStore()

onMounted(async () => {
  // Initialiser l'authentification
  await authStore.initialize()
  
  // Si déjà connecté, charger les livraisons
  if (authStore.isAuthenticated) {
    try {
      await deliveryStore.fetchTodayDeliveries()
    } catch (error) {
      console.error('Erreur lors du chargement initial:', error)
    }
  }
})
</script>