<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from '../../../cor/i18n';
import FrmButton from '../../../utl/frm/FrmButton.vue';
import TblCrudActions from '../../../utl/tbl/TblCrudActions.vue';
import UiCard from '../../../utl/uix/UiCard.vue';
import UiLoading from '../../../utl/uix/UiLoading.vue';
import UiStatusBadge from '../../../utl/uix/UiStatusBadge.vue';
import { subscriptionQueries } from './sub.service';

const { t, formatDate } = useI18n();
const isActive = ref(true);
const params = computed(() => ({ page: 1, size: 50, is_active: isActive.value }));
const listQ = subscriptionQueries.useList(params);
const deleteMut = subscriptionQueries.useDelete();
const restoreMut = subscriptionQueries.useRestore();
</script>

<template>
  <div class="space-y-3">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h1 class="text-sm font-semibold text-foreground">Subscriptions</h1>
      <FrmButton variant="secondary" size="sm" @click="isActive = !isActive">
        {{ isActive ? t('common.active') : t('common.inactive') }}
      </FrmButton>
    </div>

    <UiLoading v-if="listQ.isLoading.value" />
    <UiCard v-else class="overflow-x-auto">
      <table class="w-full text-left text-xs">
        <thead class="border-b border-border bg-secondary/40 text-muted-foreground">
          <tr>
            <th class="px-3 py-2">{{ t('common.actions') }}</th>
            <th class="px-3 py-2">Plan</th>
            <th class="px-3 py-2">Amount</th>
            <th class="px-3 py-2">Status</th>
            <th class="px-3 py-2">Start</th>
            <th class="px-3 py-2">End</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-border">
          <tr v-for="row in listQ.data.value?.results ?? []" :key="row.id">
            <td class="px-3 py-1.5">
              <TblCrudActions
                :is-active="row.is_active ?? true"
                :detail-label="t('common.detail')"
                :edit-label="t('common.edit')"
                :delete-label="t('common.delete')"
                :restore-label="t('common.restore')"
                @delete="row.id && deleteMut.mutateAsync(row.id)"
                @restore="row.id && restoreMut.mutateAsync(row.id)"
              />
            </td>
            <td class="px-3 py-1.5 font-semibold">{{ row.plan_name }}</td>
            <td class="px-3 py-1.5">{{ row.amount }}</td>
            <td class="px-3 py-1.5">
              <UiStatusBadge :status="row.status ?? 'green'" :label="row.status ?? 'green'" />
            </td>
            <td class="px-3 py-1.5">{{ formatDate(row.start_date) }}</td>
            <td class="px-3 py-1.5">{{ formatDate(row.end_date) }}</td>
          </tr>
        </tbody>
      </table>
    </UiCard>
  </div>
</template>
