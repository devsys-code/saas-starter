<script setup lang="ts">
withDefaults(
  defineProps<{
    id?: string;
    type?: string;
    placeholder?: string;
    maxlength?: number;
    required?: boolean;
    hasError?: boolean;
  }>(),
  { type: 'text', hasError: false, required: false },
);

const model = defineModel<string>({ default: '' });
</script>

<template>
  <input
    :id="id"
    v-model="model"
    :type="type"
    :placeholder="placeholder"
    :maxlength="maxlength"
    :required="required"
    :class="[
      'h-[25px] w-full rounded-md border bg-white px-2 py-0 text-xs leading-none text-foreground placeholder:text-muted transition-colors focus:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 dark:bg-background',
      hasError ? 'border-danger focus-visible:ring-danger' : 'border-input',
    ]"
  />
</template>
