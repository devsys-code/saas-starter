<script setup lang="ts">
import { computed, ref } from 'vue';
import { ApiRequestError } from '../../../cor/http';
import { useI18n } from '../../../cor/i18n';
import FrmButton from '../../../utl/frm/FrmButton.vue';
import FrmField from '../../../utl/frm/FrmField.vue';
import FrmInput from '../../../utl/frm/FrmInput.vue';
import TblCrudActions from '../../../utl/tbl/TblCrudActions.vue';
import UiAlert from '../../../utl/uix/UiAlert.vue';
import UiBadge from '../../../utl/uix/UiBadge.vue';
import UiCard from '../../../utl/uix/UiCard.vue';
import UiLoading from '../../../utl/uix/UiLoading.vue';
import UiModal from '../../../utl/uix/UiModal.vue';
import { currencyQueries } from './cur.service';
import type { Currency } from './cur.type';

const { t } = useI18n();
const isActive = ref(true);
const modalOpen = ref(false);
const editing = ref<Currency | null>(null);
const code = ref('');
const name = ref('');
const symbol = ref('');
const decimals = ref('2');
const formError = ref<string | null>(null);

const params = computed(() => ({ page: 1, size: 50, is_active: isActive.value }));
const listQ = currencyQueries.useList(params);
const createMut = currencyQueries.useCreate();
const updateMut = currencyQueries.useUpdate();
const deleteMut = currencyQueries.useDelete();
const restoreMut = currencyQueries.useRestore();

function openCreate() {
  editing.value = null;
  code.value = '';
  name.value = '';
  symbol.value = '';
  decimals.value = '2';
  formError.value = null;
  modalOpen.value = true;
}

function openEdit(row: Currency) {
  editing.value = row;
  code.value = row.code ?? '';
  name.value = row.name ?? '';
  symbol.value = row.symbol ?? '';
  decimals.value = String(row.decimals ?? 2);
  formError.value = null;
  modalOpen.value = true;
}

async function handleSubmit() {
  formError.value = null;
  try {
    const payload = {
      code: code.value.trim().toUpperCase(),
      name: name.value.trim(),
      symbol: symbol.value.trim(),
      decimals: Number(decimals.value) || 2,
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
      <h1 class="text-sm font-semibold text-foreground">Currencies</h1>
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
            <th class="px-3 py-2">Code</th>
            <th class="px-3 py-2">Name</th>
            <th class="px-3 py-2">Symbol</th>
            <th class="px-3 py-2">Base</th>
            <th class="px-3 py-2">Subs</th>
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
            <td class="px-3 py-1.5 font-mono font-semibold">{{ row.code }}</td>
            <td class="px-3 py-1.5">{{ row.name }}</td>
            <td class="px-3 py-1.5">{{ row.symbol }}</td>
            <td class="px-3 py-1.5">
              <UiBadge :variant="row.is_base ? 'success' : 'neutral'">{{ row.is_base ? 'Yes' : 'No' }}</UiBadge>
            </td>
            <td class="px-3 py-1.5">
              <UiBadge :variant="row.allows_subscription ? 'success' : 'warning'">
                {{ row.allows_subscription ? 'Yes' : 'No' }}
              </UiBadge>
            </td>
          </tr>
        </tbody>
      </table>
    </UiCard>

    <UiModal :open="modalOpen" :title="editing ? t('common.edit') : t('common.create')" @close="modalOpen = false">
      <form class="space-y-2.5" @submit.prevent="handleSubmit">
        <UiAlert v-if="formError" variant="danger">{{ formError }}</UiAlert>
        <FrmField label="Code" html-for="cur-code" required>
          <FrmInput id="cur-code" v-model="code" required />
        </FrmField>
        <FrmField label="Name" html-for="cur-name" required>
          <FrmInput id="cur-name" v-model="name" required />
        </FrmField>
        <FrmField label="Symbol" html-for="cur-symbol" required>
          <FrmInput id="cur-symbol" v-model="symbol" required />
        </FrmField>
        <FrmField label="Decimals" html-for="cur-decimals">
          <FrmInput id="cur-decimals" v-model="decimals" type="number" />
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
