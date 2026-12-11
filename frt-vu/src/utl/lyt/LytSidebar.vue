<script setup lang="ts">
import { ENV } from '../../cor/env';
import { useI18n } from '../../cor/i18n';
import UiIcon from '../uix/UiIcon.vue';

defineProps<{
  open: boolean;
  mobileOpen: boolean;
}>();

const emit = defineEmits<{
  closeMobile: [];
}>();

const { t } = useI18n();
</script>

<template>
  <aside
    :class="[
      'hidden shrink-0 overflow-hidden border-r border-border bg-sidebar text-sidebar-foreground transition-all duration-200 md:block',
      open ? 'w-48' : 'w-0 border-r-0',
    ]"
  >
    <div class="global-scroll h-full w-48 overflow-y-auto">
      <div class="flex h-full flex-col justify-between px-2.5 py-3">
        <nav aria-label="Navegación principal" class="space-y-1">
          <RouterLink
            to="/dashboard"
            class="flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-sidebar-foreground/75 transition-colors hover:bg-accent hover:text-foreground"
            active-class="!bg-primary/10 !font-semibold !text-primary ring-1 ring-primary/20 hover:!bg-primary/10"
          >
            <UiIcon name="dashboard" :size="14" />
            <span class="truncate">Dashboard</span>
          </RouterLink>
          <RouterLink
            to="/task"
            class="flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-sidebar-foreground/75 transition-colors hover:bg-accent hover:text-foreground"
            active-class="!bg-primary/10 !font-semibold !text-primary ring-1 ring-primary/20 hover:!bg-primary/10"
          >
            <UiIcon name="tasks" :size="14" />
            <span class="truncate">{{ t('nav.tasks') }}</span>
          </RouterLink>
        </nav>

        <div class="border-t border-border/80 pt-3">
          <div class="rounded-lg border border-border/80 bg-secondary/50 px-2.5 py-2">
            <div class="flex items-center gap-1.5">
              <span class="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              <p class="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">API</p>
            </div>
            <p class="mt-1 truncate font-mono text-[11px] text-foreground/80" :title="ENV.apiBaseUrl">
              {{ ENV.apiBaseUrl || 'Relative /api' }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </aside>

  <div v-if="mobileOpen" class="fixed inset-0 z-40 flex md:hidden">
    <button
      type="button"
      aria-label="Cerrar menú"
      class="fixed inset-0 cursor-default bg-black/40 backdrop-blur-[1px]"
      @click="emit('closeMobile')"
    />
    <aside class="global-scroll relative z-50 h-full w-60 max-w-[80vw] overflow-y-auto border-r border-border bg-sidebar text-sidebar-foreground shadow-xl">
      <div class="flex h-full flex-col justify-between px-2.5 py-3">
        <nav aria-label="Navegación principal" class="space-y-1">
          <RouterLink
            to="/dashboard"
            class="flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-sidebar-foreground/75 transition-colors hover:bg-accent hover:text-foreground"
            active-class="!bg-primary/10 !font-semibold !text-primary ring-1 ring-primary/20 hover:!bg-primary/10"
            @click="emit('closeMobile')"
          >
            <UiIcon name="dashboard" :size="14" />
            <span class="truncate">Dashboard</span>
          </RouterLink>
          <RouterLink
            to="/task"
            class="flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-sidebar-foreground/75 transition-colors hover:bg-accent hover:text-foreground"
            active-class="!bg-primary/10 !font-semibold !text-primary ring-1 ring-primary/20 hover:!bg-primary/10"
            @click="emit('closeMobile')"
          >
            <UiIcon name="tasks" :size="14" />
            <span class="truncate">{{ t('nav.tasks') }}</span>
          </RouterLink>
        </nav>

        <div class="border-t border-border/80 pt-3">
          <div class="rounded-lg border border-border/80 bg-secondary/50 px-2.5 py-2">
            <div class="flex items-center gap-1.5">
              <span class="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              <p class="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">API</p>
            </div>
            <p class="mt-1 truncate font-mono text-[11px] text-foreground/80" :title="ENV.apiBaseUrl">
              {{ ENV.apiBaseUrl || 'Relative /api' }}
            </p>
          </div>
        </div>
      </div>
    </aside>
  </div>
</template>
