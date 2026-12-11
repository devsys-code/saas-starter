<script setup lang="ts">
defineProps<{ label: string; mono?: boolean }>();
</script>

<template>
  <div>
    <dt class="text-[11px] font-medium text-muted-foreground">{{ label }}</dt>
    <dd :class="['mt-0.5 text-xs text-foreground break-words', mono ? 'font-mono text-[11px]' : '']">
      <slot />
    </dd>
  </div>
</template>
