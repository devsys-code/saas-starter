<script setup lang="ts">
import { computed } from 'vue';
import { authSession } from '../../../cor/auth';
import { ENV } from '../../../cor/env';
import { useI18n } from '../../../cor/i18n';
import UiIcon from '../../uix/UiIcon.vue';

const emit = defineEmits<{
  navigate: [];
}>();

const { t } = useI18n();
const role = computed(() => authSession.value?.user.role);
</script>

<template>
  <div class="flex h-full flex-col justify-between px-2.5 py-3">
    <nav :aria-label="t('layout.mainNav')" class="space-y-1">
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
      <RouterLink v-if="role === 'tenant'" v-slot="{ href, navigate, isActive }" to="/tenant" custom>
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
          <UiIcon name="tenant" :size="14" />
          <span class="truncate">{{ t('nav.tenants') }}</span>
        </a>
      </RouterLink>
      <RouterLink v-slot="{ href, navigate, isActive }" to="/person" custom>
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
          <UiIcon name="user" :size="14" />
          <span class="truncate">{{ t('nav.persons') }}</span>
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
      <RouterLink v-slot="{ href, navigate, isActive }" to="/currency" custom>
        <a :href="href" :class="['flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs transition-colors', isActive ? 'bg-primary/10 font-semibold text-primary ring-1 ring-primary/20' : 'font-medium text-sidebar-foreground/75 hover:bg-accent hover:text-foreground']" @click="navigate($event); emit('navigate')">
          <UiIcon name="layers" :size="14" />
          <span class="truncate">Currencies</span>
        </a>
      </RouterLink>
      <RouterLink v-slot="{ href, navigate, isActive }" to="/exchange-rate" custom>
        <a :href="href" :class="['flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs transition-colors', isActive ? 'bg-primary/10 font-semibold text-primary ring-1 ring-primary/20' : 'font-medium text-sidebar-foreground/75 hover:bg-accent hover:text-foreground']" @click="navigate($event); emit('navigate')">
          <UiIcon name="layers" :size="14" />
          <span class="truncate">Exchange Rates</span>
        </a>
      </RouterLink>
      <RouterLink v-slot="{ href, navigate, isActive }" to="/subscription" custom>
        <a :href="href" :class="['flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs transition-colors', isActive ? 'bg-primary/10 font-semibold text-primary ring-1 ring-primary/20' : 'font-medium text-sidebar-foreground/75 hover:bg-accent hover:text-foreground']" @click="navigate($event); emit('navigate')">
          <UiIcon name="layers" :size="14" />
          <span class="truncate">Subscriptions</span>
        </a>
      </RouterLink>
      <RouterLink v-slot="{ href, navigate, isActive }" to="/payment" custom>
        <a :href="href" :class="['flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs transition-colors', isActive ? 'bg-primary/10 font-semibold text-primary ring-1 ring-primary/20' : 'font-medium text-sidebar-foreground/75 hover:bg-accent hover:text-foreground']" @click="navigate($event); emit('navigate')">
          <UiIcon name="layers" :size="14" />
          <span class="truncate">Payments</span>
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
