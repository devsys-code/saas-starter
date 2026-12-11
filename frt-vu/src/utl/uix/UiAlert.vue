<script setup lang="ts">
import { computed } from 'vue';
import UiIcon from './UiIcon.vue';

export type AlertVariant = 'info' | 'danger' | 'success';

const ALERT_CLASSES: Record<AlertVariant, string> = {
  info: 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200',
  danger: 'border-danger/30 bg-danger/10 text-danger',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200',
};

const props = withDefaults(defineProps<{ variant?: AlertVariant }>(), { variant: 'info' });
const iconName = computed(() =>
  props.variant === 'danger' ? 'alert' : props.variant === 'success' ? 'check' : 'info',
);
</script>

<template>
  <div
    role="alert"
    :class="['flex items-start gap-2 rounded-md border px-3 py-2 text-xs', ALERT_CLASSES[variant]]"
  >
    <UiIcon :name="iconName" :size="15" class-name="mt-0.5 shrink-0" />
    <div class="min-w-0 flex-1 leading-relaxed"><slot /></div>
  </div>
</template>
