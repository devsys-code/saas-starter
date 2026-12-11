<script setup lang="ts">
defineProps<{
  id?: string;
  label: string;
}>();

const model = defineModel<boolean>({ default: false });
</script>

<template>
  <label :for="id" class="inline-flex cursor-pointer select-none items-center gap-1.5 text-xs text-foreground">
    <input
      :id="id"
      v-model="model"
      type="checkbox"
      class="h-3.5 w-3.5 rounded border border-input accent-primary focus-visible:outline-2 focus-visible:outline-ring"
    />
    <span>{{ label }}</span>
  </label>
</template>
