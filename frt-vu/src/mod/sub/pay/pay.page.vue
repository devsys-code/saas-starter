<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from '../../../cor/i18n';
import FrmButton from '../../../utl/frm/FrmButton.vue';
import TblCrudActions from '../../../utl/tbl/TblCrudActions.vue';
import UiCard from '../../../utl/uix/UiCard.vue';
import UiLoading from '../../../utl/uix/UiLoading.vue';
import UiStatusBadge from '../../../utl/uix/UiStatusBadge.vue';
import { paymentQueries } from './pay.service';

const { t, formatDate } = useI18n();
const isActive = ref(true);
const params = computed(() => ({ page: 1, size: 50, is_active: isActive.value }));
const listQ = paymentQueries.useList(params);
const deleteMut = paymentQueries.useDelete();
const restoreMut = paymentQueries.useRestore();
</script>

<template>
  <div class="space-y-3">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h1 class="text-sm font-semibold text-foreground">Payments</h1>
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
            <th class="px-3 py-2">Amount</th>
            <th class="px-3 py-2">Rate</th>
            <th class="px-3 py-2">Base Amount</th>
            <th class="px-3 py-2">Status</th>
            <th class="px-3 py-2">Paid At</th>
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
            <td class="px-3 py-1.5 font-semibold">{{ row.amount }}</td>
            <td class="px-3 py-1.5">{{ row.exchange_rate }}</td>
            <td class="px-3 py-1.5">{{ row.base_amount }}</td>
            <td class="px-3 py-1.5">
              <UiStatusBadge :status="row.status ?? 'green'" :label="row.status ?? 'green'" />
            </td>
            <td class="px-3 py-1.5">{{ formatDate(row.paid_at) }}</td>
          </tr>
        </tbody>
      </table>
    </UiCard>
  </div>
</template>
