<script setup lang="ts">
import { useI18n } from '../../cor/i18n';
import LytTitle from '../../utl/lyt/adm/LytTitle.vue';
import UiCard from '../../utl/uix/UiCard.vue';
import UiIcon from '../../utl/uix/UiIcon.vue';

const { t } = useI18n();
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col gap-1">
    <LytTitle title="Dashboard" />

    <UiCard class="p-4">
      <div class="flex items-start gap-3">
        <span class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <UiIcon name="dashboard" :size="16" />
        </span>
        <div class="min-w-0 flex-1 space-y-1">
          <h2 class="text-xs font-semibold text-foreground">CoreOps Dashboard</h2>
          <p class="text-xs text-muted-foreground">
            {{ t('dashboard.subtitle') }}
          </p>
          <div class="pt-2">
            <RouterLink
              to="/task"
              class="inline-flex h-6.25 items-center gap-1.5 rounded bg-primary px-2.5 text-xs font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"
            >
              <UiIcon name="tasks" :size="13" />
              <span>{{ t('dashboard.goTo') }}</span>
            </RouterLink>
          </div>
        </div>
      </div>
    </UiCard>
  </div>
</template>
