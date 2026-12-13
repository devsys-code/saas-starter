<script setup lang="ts">
import { ref } from 'vue';
import LytHeader from './LytHeader.vue';
import LytMain from './LytMain.vue';
import LytSidebar from './LytSidebar.vue';

function readSidebarState(): boolean {
  try {
    return localStorage.getItem('crud_sidebar') !== 'false';
  } catch {
    return true;
  }
}

const sidebarOpen = ref(readSidebarState());
const mobileMenuOpen = ref(false);

function toggleSidebar() {
  if (window.innerWidth < 768) {
    mobileMenuOpen.value = !mobileMenuOpen.value;
    return;
  }
  const next = !sidebarOpen.value;
  sidebarOpen.value = next;
  try {
    localStorage.setItem('crud_sidebar', String(next));
  } catch {
    // Ignorar
  }
}
</script>

<template>
  <div class="flex h-dvh flex-col overflow-hidden bg-background text-foreground">
    <LytHeader :sidebar-open="sidebarOpen" @toggle-sidebar="toggleSidebar" />
    <div class="relative flex min-h-0 flex-1">
      <LytSidebar
        :open="sidebarOpen"
        :mobile-open="mobileMenuOpen"
        @close-mobile="mobileMenuOpen = false"
      />
      <LytMain><slot /></LytMain>
    </div>
  </div>
</template>
