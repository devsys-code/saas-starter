<script setup lang="ts">
import { useI18n } from '../../../cor/i18n';
import LytSidebarContent from './LytSidebarContent.vue';

const { t } = useI18n();

defineProps<{
  open: boolean;
  mobileOpen: boolean;
}>();

const emit = defineEmits<{
  closeMobile: [];
}>();
</script>

<template>
  <aside
    :class="[
      'hidden shrink-0 overflow-hidden border-r border-border bg-sidebar text-sidebar-foreground transition-[width] duration-200 motion-reduce:transition-none md:block',
      open ? 'w-48' : 'w-0 border-r-0',
    ]"
  >
    <div class="global-scroll h-full w-48 overflow-y-auto">
      <LytSidebarContent />
    </div>
  </aside>

  <div v-if="mobileOpen" class="fixed inset-0 z-40 flex md:hidden">
    <button
      type="button"
      :aria-label="t('layout.closeMenu')"
      class="fixed inset-0 cursor-default bg-black/40 backdrop-blur-[1px]"
      @click="emit('closeMobile')"
    />
    <aside class="global-scroll relative z-50 h-full w-60 max-w-[80vw] overflow-y-auto border-r border-border bg-sidebar text-sidebar-foreground shadow-xl">
      <LytSidebarContent @navigate="emit('closeMobile')" />
    </aside>
  </div>
</template>
