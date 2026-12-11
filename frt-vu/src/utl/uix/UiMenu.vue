<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

export interface MenuItem {
  id: string;
  label: string;
  disabled?: boolean;
  onSelect: () => void;
}

defineProps<{ items: MenuItem[] }>();

const open = ref(false);
const containerRef = ref<HTMLElement | null>(null);

function handleOutside(e: MouseEvent) {
  if (open.value && containerRef.value && !containerRef.value.contains(e.target as Node)) {
    open.value = false;
  }
}

onMounted(() => window.addEventListener('mousedown', handleOutside));
onBeforeUnmount(() => window.removeEventListener('mousedown', handleOutside));
</script>

<template>
  <div ref="containerRef" class="relative inline-block">
    <div @click="open = !open">
      <slot name="trigger" />
    </div>
    <div
      v-if="open"
      role="menu"
      class="absolute right-0 z-40 mt-1.5 min-w-44 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg"
    >
      <button
        v-for="item in items"
        :key="item.id"
        type="button"
        role="menuitem"
        :disabled="item.disabled"
        class="flex w-full items-center rounded-md px-3 py-1.5 text-left text-sm hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
        @click="open = false; item.onSelect()"
      >
        {{ item.label }}
      </button>
    </div>
  </div>
</template>
