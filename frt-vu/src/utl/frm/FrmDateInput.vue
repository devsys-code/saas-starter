<script setup lang="ts">
import UiIcon from '../uix/UiIcon.vue';

defineProps<{
  id?: string;
  hasError?: boolean;
  disabled?: boolean;
}>();

const model = defineModel<string>({ default: '' });
</script>

<template>
  <div class="relative flex items-center">
    <span class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2 text-muted-foreground">
      <UiIcon name="calendar" :size="13" />
    </span>
    <input
      :id="id"
      v-model="model"
      type="date"
      :disabled="disabled"
      :class="[
        'h-[25px] w-full rounded-md border bg-white py-0 pl-7 pr-2 text-xs leading-none transition-colors focus:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 dark:bg-background [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-60 hover:[&::-webkit-calendar-picker-indicator]:opacity-100 dark:[&::-webkit-calendar-picker-indicator]:invert [&::-webkit-datetime-edit]:inline-flex [&::-webkit-datetime-edit]:items-center [&::-webkit-datetime-edit]:py-0',
        model ? 'text-foreground' : 'text-muted',
        hasError ? 'border-danger focus-visible:ring-danger' : 'border-input',
      ]"
    />
  </div>
</template>
