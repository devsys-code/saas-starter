<script setup lang="ts">
import UiIcon, { type IconName } from './UiIcon.vue';

export type IconButtonVariant = 'ghost' | 'info' | 'warning' | 'danger' | 'success' | 'primary';

const VARIANT_CLASSES: Record<IconButtonVariant, string> = {
  ghost: 'text-muted-foreground hover:text-foreground hover:bg-accent',
  info: 'text-sky-600 dark:text-sky-400 hover:bg-sky-500/15',
  warning: 'text-amber-600 dark:text-amber-400 hover:bg-amber-500/15',
  danger: 'text-red-600 dark:text-red-400 hover:bg-red-500/15',
  success: 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/15',
  primary: 'bg-primary text-primary-foreground hover:bg-primary-hover',
};

withDefaults(
  defineProps<{
    name: IconName;
    label: string;
    size?: number;
    variant?: IconButtonVariant;
    spin?: boolean;
    disabled?: boolean;
    extraClass?: string;
  }>(),
  { size: 14, variant: 'ghost', spin: false, disabled: false, extraClass: '' },
);

const emit = defineEmits<{ click: [event: MouseEvent] }>();
</script>

<template>
  <button
    type="button"
    :title="label"
    :aria-label="label"
    :disabled="disabled"
    :style="{ width: `${size + 8}px`, height: `${size + 8}px` }"
    :class="[
      'group inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md p-0 transition-colors duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40',
      VARIANT_CLASSES[variant],
      extraClass,
    ]"
    @click="emit('click', $event)"
  >
    <UiIcon :name="name" :size="size" :spin="spin" class-name="group-hover:scale-110" />
  </button>
</template>
