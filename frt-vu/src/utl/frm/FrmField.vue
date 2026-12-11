<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string;
    htmlFor: string;
    required?: boolean;
    error?: string;
    hint?: string;
  }>(),
  { required: false, error: undefined, hint: undefined },
);
</script>

<template>
  <div class="flex w-full flex-col gap-0.5">
    <label :for="htmlFor" class="block text-[11px] font-medium leading-tight text-muted-foreground">
      {{ label }}
      <span v-if="required" class="ml-0.5 text-danger" aria-hidden="true">*</span>
    </label>
    <slot />
    <p v-if="hint && !error" class="text-[11px] text-muted">{{ hint }}</p>
    <p v-if="error" class="text-xs text-danger" role="alert">{{ error }}</p>
  </div>
</template>
