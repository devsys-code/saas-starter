<script setup lang="ts">
import { computed } from 'vue';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
export type ButtonSize = 'xs' | 'sm' | 'md';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary-hover shadow-xs',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-accent',
  outline: 'border border-border bg-surface text-muted hover:text-foreground hover:bg-accent',
  danger: 'bg-danger text-destructive-foreground hover:bg-danger-hover shadow-xs',
  ghost: 'text-muted-foreground hover:text-foreground hover:bg-accent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: 'h-[25px] px-2 py-0 text-[11px] gap-1',
  sm: 'h-[25px] px-2.5 py-0 text-xs gap-1.5',
  md: 'h-[25px] px-3.5 py-0 text-xs gap-1.5',
};

const props = withDefaults(
  defineProps<{
    variant?: ButtonVariant;
    size?: ButtonSize;
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
  }>(),
  { variant: 'primary', size: 'sm', type: 'button', disabled: false },
);

const classes = computed(
  () =>
    `inline-flex cursor-pointer items-center justify-center rounded font-medium leading-none transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 ${VARIANT_CLASSES[props.variant]} ${SIZE_CLASSES[props.size]}`,
);
</script>

<template>
  <button :type="type" :disabled="disabled" :class="classes">
    <slot />
  </button>
</template>
