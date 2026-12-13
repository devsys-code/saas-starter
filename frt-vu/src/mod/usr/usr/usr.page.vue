<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter, type LocationQuery, type LocationQueryRaw } from 'vue-router';
import type { ExportPayload } from '../../../cor/export';
import { ApiRequestError } from '../../../cor/http';
import { useI18n } from '../../../cor/i18n';
import FrmButton from '../../../utl/frm/FrmButton.vue';
import TblCrudPage from '../../../utl/tbl/TblCrudPage.vue';
import UiAlert from '../../../utl/uix/UiAlert.vue';
import UiLoading from '../../../utl/uix/UiLoading.vue';
import UiModal from '../../../utl/uix/UiModal.vue';
import UserDetail from './usr.detail.vue';
import UserForm from './usr.form.vue';
import UserList from './usr.list.vue';
import { userQueries, userService } from './usr.service';
import { USER_ROLE, type User, type UserFilter, type UserRole } from './usr.type';

const INITIAL_PARAMS: UserFilter = {
  page: 1,
  size: 10,
  ordering: '-created_at',
  search: '',
  is_active: true,
};

const ALLOWED_SIZES = new Set([10, 20, 50, 100, 500, 1000]);
const ALLOWED_ORDERING = new Set([
  'id', '-id',
  'tenant_id', '-tenant_id',
  'email', '-email',
  'role', '-role',
  'is_active', '-is_active',
  'created_at', '-created_at',
  'updated_at', '-updated_at',
  'deleted_at', '-deleted_at',
]);
const ALLOWED_ROLES = new Set<string>(Object.values(USER_ROLE));
const TEXT_FILTER_KEYS = [
  'email__contains', 'email__startswith', 'email__endswith', 'email__exact',
] as const;
const DATE_FILTER_KEYS = [
  'created_at', 'created_at__gte', 'created_at__lte',
  'updated_at', 'updated_at__gte', 'updated_at__lte',
  'deleted_at', 'deleted_at__gte', 'deleted_at__lte',
] as const;
const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

function queryString(val: unknown): string | undefined {
  if (typeof val === 'string') return val;
  if (Array.isArray(val) && typeof val[0] === 'string') return val[0];
  return undefined;
}

function parseUserFilterFromQuery(query: LocationQuery): UserFilter {
  const next: UserFilter = { ...INITIAL_PARAMS };

  const pageNum = Number(queryString(query.page));
  if (Number.isInteger(pageNum) && pageNum >= 1) next.page = pageNum;

  const sizeNum = Number(queryString(query.size));
  if (ALLOWED_SIZES.has(sizeNum)) next.size = sizeNum;

  const ordering = queryString(query.ordering);
  if (ordering && ALLOWED_ORDERING.has(ordering)) next.ordering = ordering;

  const search = queryString(query.search);
  if (search !== undefined) next.search = search;

  const isActive = queryString(query.is_active);
  if (isActive === 'false') next.is_active = false;
  else if (isActive === 'true') next.is_active = true;

  const role = queryString(query.role);
  if (role && role.trim()) {
    const valid = role
      .split(',')
      .map((s) => s.trim())
      .filter((s) => ALLOWED_ROLES.has(s));
    if (valid.length > 0) next.role = valid.join(',') as UserRole;
  }

  const id = queryString(query.id);
  if (id && id.trim()) next.id = id.trim();

  for (const key of TEXT_FILTER_KEYS) {
    const val = queryString(query[key]);
    if (val && val.trim()) next[key] = val;
  }
  for (const key of DATE_FILTER_KEYS) {
    const val = queryString(query[key]);
    if (val && DATE_ONLY_RE.test(val.trim())) next[key] = val.trim();
  }

  return next;
}

function serializeUserFilterToQuery(params: UserFilter): LocationQueryRaw {
  const out: LocationQueryRaw = {};
  if (params.page && params.page !== INITIAL_PARAMS.page) out.page = String(params.page);
  if (params.size && params.size !== INITIAL_PARAMS.size) out.size = String(params.size);
  if (params.ordering && params.ordering !== INITIAL_PARAMS.ordering) out.ordering = params.ordering;
  if (params.search) out.search = params.search;
  if (params.is_active === false) out.is_active = 'false';
  if (params.role) out.role = params.role;
  if (params.id) out.id = params.id;
  for (const key of TEXT_FILTER_KEYS) {
    const val = params[key];
    if (typeof val === 'string' && val) out[key] = val;
  }
  for (const key of DATE_FILTER_KEYS) {
    const val = params[key];
    if (typeof val === 'string' && val) out[key] = val;
  }
  return out;
}

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const params = computed(() => parseUserFilterFromQuery(route.query));

const formOpen = ref(false);
const editingUser = ref<User | null>(null);
const detailTarget = ref<{ id: string; isActive: boolean } | null>(null);
const confirmAction = ref<{ type: 'delete' | 'restore'; user: User } | null>(null);
const selectionResetTick = ref(0);
const bannerError = ref<string | null>(null);
const formError = ref<string | null>(null);
const isExporting = ref(false);

const listQuery = userQueries.useList(params);
const detailQuery = userQueries.useDetail(
  () => detailTarget.value?.id ?? null,
  () => detailTarget.value?.isActive ?? true,
);
const createMutation = userQueries.useCreate();
const updateMutation = userQueries.useUpdate();
const deleteMutation = userQueries.useDelete();
const restoreMutation = userQueries.useRestore();

function handleParamsChange(patch: Partial<UserFilter>) {
  const next = { ...params.value, ...patch };
  void router.replace({ query: serializeUserFilterToQuery(next) });
}

function handleClearFilters() {
  const next: UserFilter = {
    ...INITIAL_PARAMS,
    page: 1,
    size: params.value.size,
    ordering: params.value.ordering,
  };
  void router.replace({ query: serializeUserFilterToQuery(next) });
}

function extractError(err: unknown): string {
  return err instanceof ApiRequestError || err instanceof Error ? err.message : t('error.generic');
}

let saving = false;

async function handleSubmitForm(payload: Partial<User>) {
  if (saving) return;
  saving = true;
  formError.value = null;
  try {
    if (editingUser.value?.id) {
      await updateMutation.mutateAsync({ id: editingUser.value.id, payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
    formOpen.value = false;
    editingUser.value = null;
  } catch (err) {
    formError.value = extractError(err);
  } finally {
    saving = false;
  }
}

function handleDelete(user: User) {
  if (!user.id) return;
  confirmAction.value = { type: 'delete', user };
}

function handleRestore(user: User) {
  if (!user.id) return;
  confirmAction.value = { type: 'restore', user };
}

async function executeConfirm() {
  const action = confirmAction.value;
  if (!action?.user.id) return;
  confirmAction.value = null;
  bannerError.value = null;
  try {
    if (action.type === 'delete') {
      await deleteMutation.mutateAsync(action.user.id);
    } else {
      await restoreMutation.mutateAsync(action.user.id);
    }
    selectionResetTick.value += 1;
    if (detailTarget.value?.id === action.user.id) detailTarget.value = null;
  } catch (err) {
    bannerError.value = extractError(err);
  }
}

async function handleExport(payload: ExportPayload, selectedIds: string[]) {
  bannerError.value = null;
  isExporting.value = true;
  try {
    const exportParams: UserFilter =
      selectedIds.length > 0 ? { ...params.value, id: selectedIds.join(',') } : params.value;
    await userService.exportUsers(
      exportParams,
      payload,
      t('user.exportEmpty'),
      (max, total) => t('table.exportLimitExceeded', { max, total }),
    );
  } catch (err) {
    bannerError.value = extractError(err);
  } finally {
    isExporting.value = false;
  }
}

const pageError = computed(
  () => bannerError.value ?? (listQuery.error.value ? extractError(listQuery.error.value) : null),
);
</script>

<template>
  <TblCrudPage :title="t('nav.users')">
    <div v-if="pageError" class="p-3 pb-0">
      <UiAlert variant="danger">{{ pageError }}</UiAlert>
    </div>

    <UserList
      :data="listQuery.data.value"
      :is-loading="listQuery.isLoading.value || listQuery.isFetching.value"
      :is-exporting="isExporting"
      :params="params"
      :selection-reset-tick="selectionResetTick"
      @params-change="handleParamsChange"
      @clear-filters="handleClearFilters"
      @refresh="bannerError = null; listQuery.refetch()"
      @create="editingUser = null; formError = null; formOpen = true"
      @export="handleExport"
      @detail="$event.id && (detailTarget = { id: $event.id, isActive: $event.is_active ?? true })"
      @edit="editingUser = $event; formError = null; formOpen = true"
      @delete="handleDelete"
      @restore="handleRestore"
    />

    <UiModal
      :open="formOpen"
      :title="editingUser ? t('user.editTitle') : t('user.new')"
      @close="formOpen = false; editingUser = null; formError = null"
    >
      <UserForm
        :key="editingUser?.id ?? 'new'"
        :initial="editingUser"
        :submitting="createMutation.isPending.value || updateMutation.isPending.value"
        :server-error="formError"
        @submit="handleSubmitForm"
        @cancel="formOpen = false; editingUser = null; formError = null"
      />
    </UiModal>

    <UiModal
      :open="Boolean(detailTarget)"
      :title="t('user.detailTitle')"
      @close="detailTarget = null"
    >
      <UiLoading v-if="detailQuery.isLoading.value" :label="t('common.loading')" />
      <UiAlert v-else-if="detailQuery.error.value" variant="danger">
        {{ extractError(detailQuery.error.value) }}
      </UiAlert>
      <UserDetail
        v-else-if="detailQuery.data.value"
        :user="detailQuery.data.value"
        :busy="deleteMutation.isPending.value || restoreMutation.isPending.value"
        @edit="editingUser = detailQuery.data.value; detailTarget = null; formError = null; formOpen = true"
        @delete="handleDelete(detailQuery.data.value)"
        @restore="handleRestore(detailQuery.data.value)"
      />
    </UiModal>

    <UiModal
      :open="Boolean(confirmAction)"
      :title="t('common.confirmTitle')"
      max-width-class="max-w-sm"
      @close="confirmAction = null"
    >
      <div class="space-y-4">
        <p class="text-sm text-foreground">
          {{ confirmAction?.type === 'delete' ? t('common.confirmDelete') : t('common.confirmRestore') }}
        </p>
        <div class="flex items-center justify-end gap-2">
          <FrmButton variant="secondary" size="sm" @click="confirmAction = null">
            {{ t('common.cancel') }}
          </FrmButton>
          <FrmButton
            :variant="confirmAction?.type === 'delete' ? 'danger' : 'primary'"
            size="sm"
            :disabled="deleteMutation.isPending.value || restoreMutation.isPending.value"
            @click="executeConfirm"
          >
            {{ t('common.confirm') }}
          </FrmButton>
        </div>
      </div>
    </UiModal>
  </TblCrudPage>
</template>
