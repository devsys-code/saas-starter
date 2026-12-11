<script setup lang="ts">
import { computed } from 'vue';

export type TrafficStatus = 'red' | 'yellow' | 'green';

const STATUS_DOT: Record<TrafficStatus, string> = {
  red: 'bg-red-500',
  yellow: 'bg-amber-500',
  green: 'bg-emerald-500',
};

const props = defineProps<{
  status: TrafficStatus;
  label: string;
}>();

const dotClass = computed(() => STATUS_DOT[props.status]);
</script>

<template>
  <span
    role="img"
    :title="label"
    :aria-label="label"
    class="flex w-full items-center justify-center"
  >
    <span :class="['size-2.5 rounded-full', dotClass]" aria-hidden="true" />
  </span>
</template>
