<script setup lang="ts">
withDefaults(
  defineProps<{
    id?: string;
    rows?: number;
    maxlength?: number;
    hasError?: boolean;
  }>(),
  { rows: 3, hasError: false },
);

const model = defineModel<string>({ default: '' });
</script>

<template>
  <textarea
    :id="id"
    v-model="model"
    :rows="rows"
    :maxlength="maxlength"
    :class="[
      'w-full rounded-md border bg-card px-2 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60',
      hasError ? 'border-danger' : 'border-input',
    ]"
  />
</template>
