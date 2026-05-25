<!-- src/components/delivery/StatusBadge.vue -->
<template>
  <span class="status-badge" :class="`status--${status}`">{{ label }}</span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getStatusLabel } from '@/utils/formatters'
import type { DeliveryStatus } from '@/types/delivery.types'

const props = defineProps<{ status: DeliveryStatus | string }>()
const label = computed(() => getStatusLabel(props.status))
</script>

<style scoped>
.status-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  white-space: nowrap;
}

.status--PENDING {
  background: #dbeafe;
  color: #1d4ed8;
}
.status--IN_PROGRESS {
  background: #fef3c7;
  color: #b45309;
}
.status--DELIVERED {
  background: #d1fae5;
  color: #065f46;
}
.status--FAILED {
  background: #fee2e2;
  color: #b91c1c;
}
.status--CANCELLED {
  background: #f1f5f9;
  color: #475569;
}
</style>
