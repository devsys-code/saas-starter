<script setup lang="ts">
import { ENV } from '../../cor/env';
import { useI18n } from '../../cor/i18n';
import UiIcon from '../uix/UiIcon.vue';

const emit = defineEmits<{
  navigate: [];
}>();

const { t } = useI18n();
</script>

<template>
  <div class="flex h-full flex-col justify-between px-2.5 py-3">
    <nav aria-label="Navegación principal" class="space-y-1">
      <RouterLink v-slot="{ href, navigate, isActive }" to="/dashboard" custom>
        <a
          :href="href"
          :class="[
            'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs transition-colors',
            isActive
              ? 'bg-primary/10 font-semibold text-primary ring-1 ring-primary/20'
              : 'font-medium text-sidebar-foreground/75 hover:bg-accent hover:text-foreground',
          ]"
          @click="navigate($event); emit('navigate')"
        >
          <UiIcon name="dashboard" :size="14" />
          <span class="truncate">Dashboard</span>
        </a>
      </RouterLink>
      <RouterLink v-slot="{ href, navigate, isActive }" to="/task" custom>
        <a
          :href="href"
          :class="[
            'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs transition-colors',
            isActive
              ? 'bg-primary/10 font-semibold text-primary ring-1 ring-primary/20'
              : 'font-medium text-sidebar-foreground/75 hover:bg-accent hover:text-foreground',
          ]"
          @click="navigate($event); emit('navigate')"
        >
          <UiIcon name="tasks" :size="14" />
          <span class="truncate">{{ t('nav.tasks') }}</span>
        </a>
      </RouterLink>
    </nav>

    <div class="border-t border-border/80 pt-3">
      <div class="rounded-lg border border-border/80 bg-secondary/50 px-2.5 py-2">
        <div class="flex items-center gap-1.5">
          <span class="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
          <p class="text-3xs font-semibold uppercase tracking-wider text-muted-foreground">API</p>
        </div>
        <p class="mt-1 truncate font-mono text-2xs text-foreground/80" :title="ENV.apiBaseUrl">
          {{ ENV.apiBaseUrl || 'Relative /api' }}
        </p>
      </div>
    </div>
  </div>
</template>
