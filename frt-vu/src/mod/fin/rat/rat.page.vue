<script setup lang="ts">
import { computed, ref } from 'vue';
import { ApiRequestError } from '../../../cor/http';
import { useI18n } from '../../../cor/i18n';
import FrmButton from '../../../utl/frm/FrmButton.vue';
import FrmField from '../../../utl/frm/FrmField.vue';
import FrmInput from '../../../utl/frm/FrmInput.vue';
import TblCrudActions from '../../../utl/tbl/TblCrudActions.vue';
import UiAlert from '../../../utl/uix/UiAlert.vue';
import UiCard from '../../../utl/uix/UiCard.vue';
import UiLoading from '../../../utl/uix/UiLoading.vue';
import UiModal from '../../../utl/uix/UiModal.vue';
import { exchangeRateQueries } from './rat.service';
import type { ExchangeRate } from './rat.type';

const { t, formatDate } = useI18n();
const isActive = ref(true);
const modalOpen = ref(false);
const editing = ref<ExchangeRate | null>(null);
const fromId = ref('');
const toId = ref('');
const rate = ref('');
const source = ref('');
const formError = ref<string | null>(null);

const params = computed(() => ({ page: 1, size: 50, is_active: isActive.value }));
const listQ = exchangeRateQueries.useList(params);
const createMut = exchangeRateQueries.useCreate();
const updateMut = exchangeRateQueries.useUpdate();
const deleteMut = exchangeRateQueries.useDelete();
const restoreMut = exchangeRateQueries.useRestore();

function openCreate() {
  editing.value = null;
  fromId.value = '';
  toId.value = '';
  rate.value = '';
  source.value = '';
  formError.value = null;
  modalOpen.value = true;
}

function openEdit(row: ExchangeRate) {
  editing.value = row;
  fromId.value = row.from_currency_id ?? '';
  toId.value = row.to_currency_id ?? '';
  rate.value = String(row.rate ?? '');
  source.value = row.source ?? '';
  formError.value = null;
  modalOpen.value = true;
}

async function handleSubmit() {
  formError.value = null;
  try {
    const payload = {
      from_currency_id: fromId.value.trim(),
      to_currency_id: toId.value.trim(),
      rate: Number(rate.value),
      effective_at: new Date().toISOString(),
      source: source.value.trim() || null,
    };
    if (editing.value?.id) {
      await updateMut.mutateAsync({ id: editing.value.id, payload });
    } else {
      await createMut.mutateAsync(payload);
    }
    modalOpen.value = false;
  } catch (err) {
    formError.value = err instanceof ApiRequestError || err instanceof Error ? err.message : t('error.generic');
  }
}
</script>

<template>
  <div class="space-y-3">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h1 class="text-sm font-semibold text-foreground">Exchange Rates</h1>
      <div class="flex items-center gap-2">
        <FrmButton variant="secondary" size="sm" @click="isActive = !isActive">
          {{ isActive ? t('common.active') : t('common.inactive') }}
        </FrmButton>
        <FrmButton variant="primary" size="sm" @click="openCreate">
          {{ t('common.create') }}
        </FrmButton>
      </div>
    </div>

    <UiLoading v-if="listQ.isLoading.value" />
    <UiCard v-else class="overflow-x-auto">
      <table class="w-full text-left text-xs">
        <thead class="border-b border-border bg-secondary/40 text-muted-foreground">
          <tr>
            <th class="px-3 py-2">{{ t('common.actions') }}</th>
            <th class="px-3 py-2">From</th>
            <th class="px-3 py-2">To</th>
            <th class="px-3 py-2">Rate</th>
            <th class="px-3 py-2">Source</th>
            <th class="px-3 py-2">Effective</th>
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
                @detail="openEdit(row)"
                @edit="openEdit(row)"
                @delete="row.id && deleteMut.mutateAsync(row.id)"
                @restore="row.id && restoreMut.mutateAsync(row.id)"
              />
            </td>
            <td class="px-3 py-1.5 font-mono text-2xs">{{ row.from_currency_id }}</td>
            <td class="px-3 py-1.5 font-mono text-2xs">{{ row.to_currency_id }}</td>
            <td class="px-3 py-1.5 font-semibold">{{ row.rate }}</td>
            <td class="px-3 py-1.5">{{ row.source ?? '—' }}</td>
            <td class="px-3 py-1.5">{{ formatDate(row.effective_at) }}</td>
          </tr>
        </tbody>
      </table>
    </UiCard>

    <UiModal :open="modalOpen" :title="editing ? t('common.edit') : t('common.create')" @close="modalOpen = false">
      <form class="space-y-2.5" @submit.prevent="handleSubmit">
        <UiAlert v-if="formError" variant="danger">{{ formError }}</UiAlert>
        <FrmField label="From Currency ID" html-for="rat-from" required>
          <FrmInput id="rat-from" v-model="fromId" required />
        </FrmField>
        <FrmField label="To Currency ID" html-for="rat-to" required>
          <FrmInput id="rat-to" v-model="toId" required />
        </FrmField>
        <FrmField label="Rate" html-for="rat-rate" required>
          <FrmInput id="rat-rate" v-model="rate" type="number" step="any" required />
        </FrmField>
        <FrmField label="Source" html-for="rat-source">
          <FrmInput id="rat-source" v-model="source" />
        </FrmField>
        <div class="flex justify-end gap-2 pt-2">
          <FrmButton type="button" variant="secondary" size="sm" @click="modalOpen = false">
            {{ t('common.cancel') }}
          </FrmButton>
          <FrmButton type="submit" variant="primary" size="sm">
            {{ t('common.save') }}
          </FrmButton>
        </div>
      </form>
    </UiModal>
  </div>
</template>
