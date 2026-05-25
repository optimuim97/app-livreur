<!-- src/components/common/EmptyState.vue -->
<template>
  <div class="empty">
    <div class="empty__icon">{{ iconEmoji }}</div>
    <h3 class="empty__title">{{ title }}</h3>
    <p v-if="subtitle" class="empty__sub">{{ subtitle }}</p>
    <slot />
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  iconEmoji?: string
  title: string
  subtitle?: string
}>(), {
  iconEmoji: '📦',
})
</script>

<style scoped>
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 56px 32px;
  text-align: center;
  gap: 10px;
}

.empty__icon {
  font-size: 3rem;
  margin-bottom: 6px;
  opacity: 0.7;
}

.empty__title {
  font-size: 1rem;
  font-weight: 600;
  color: #374151;
  margin: 0;
}

.empty__sub {
  font-size: 0.85rem;
  color: #94a3b8;
  margin: 0;
  max-width: 260px;
  line-height: 1.6;
}
</style>
