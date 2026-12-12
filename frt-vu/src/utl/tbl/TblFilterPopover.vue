<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useI18n } from '../../cor/i18n';
import FrmButton from '../frm/FrmButton.vue';
import { FILTER_DATE_INPUT_CLASS } from '../ui/classes';
import UiIcon from '../uix/UiIcon.vue';

const { t } = useI18n();

export type ColumnFilterConfig =
  | { type: 'text'; keyPrefix: string; placeholder?: string }
  | { type: 'select'; key: string; options: { value: string; label: string }[] }
  | { type: 'date'; keyPrefix: string };

const props = defineProps<{
  columnLabel: string;
  filter: ColumnFilterConfig;
  values: Record<string, string | number | boolean | undefined>;
}>();

const emit = defineEmits<{
  apply: [patch: Record<string, string | undefined>];
}>();

const open = ref(false);
const containerRef = ref<HTMLElement | null>(null);
const popoverStyle = ref<{ top: string; left: string }>({ top: '0px', left: '0px' });

const keys = computed(() => {
  if (props.filter.type === 'text') {
    const p = props.filter.keyPrefix;
    return [`${p}__contains`, `${p}__startswith`, `${p}__endswith`, `${p}__exact`];
  }
  if (props.filter.type === 'select') return [props.filter.key];
  const p = props.filter.keyPrefix;
  return [p, `${p}__gte`, `${p}__lte`];
});

const isActive = computed(() =>
  keys.value.some((k) => props.values[k] !== undefined && props.values[k] !== ''),
);

const textMode = ref<'contains' | 'startswith' | 'endswith' | 'exact'>('contains');
const textDraft = ref('');
const selectedSet = ref<Set<string>>(new Set());
const dateExact = ref('');
const dateGte = ref('');
const dateLte = ref('');

function syncDrafts() {
  if (props.filter.type === 'text') {
    const p = props.filter.keyPrefix;
    const mode = props.values[`${p}__startswith`]
      ? 'startswith'
      : props.values[`${p}__endswith`]
        ? 'endswith'
        : props.values[`${p}__exact`]
          ? 'exact'
          : 'contains';
    textMode.value = mode;
    textDraft.value = String(props.values[`${p}__${mode}`] ?? '');
  } else if (props.filter.type === 'select') {
    const raw = String(props.values[props.filter.key] ?? '');
    selectedSet.value = new Set(raw ? raw.split(',').filter(Boolean) : []);
  } else {
    const p = props.filter.keyPrefix;
    dateExact.value = String(props.values[p] ?? '');
    dateGte.value = String(props.values[`${p}__gte`] ?? '');
    dateLte.value = String(props.values[`${p}__lte`] ?? '');
  }
}

watch(open, (val) => {
  if (val) {
    syncDrafts();
    const rect = containerRef.value?.getBoundingClientRect();
    if (rect) {
      popoverStyle.value = {
        top: `${rect.bottom + 4}px`,
        left: `${Math.min(rect.left, window.innerWidth - 252)}px`,
      };
    }
  }
});

function onOutside(e: MouseEvent) {
  if (open.value && containerRef.value && !containerRef.value.contains(e.target as Node)) {
    open.value = false;
  }
}

onMounted(() => window.addEventListener('mousedown', onOutside));
onBeforeUnmount(() => window.removeEventListener('mousedown', onOutside));

function applyText() {
  if (props.filter.type !== 'text') return;
  const p = props.filter.keyPrefix;
  const patch: Record<string, string | undefined> = {
    [`${p}__contains`]: undefined,
    [`${p}__startswith`]: undefined,
    [`${p}__endswith`]: undefined,
    [`${p}__exact`]: undefined,
  };
  const val = textDraft.value.trim();
  if (val) patch[`${p}__${textMode.value}`] = val;
  emit('apply', patch);
  open.value = false;
}

function clearText() {
  if (props.filter.type !== 'text') return;
  const p = props.filter.keyPrefix;
  emit('apply', {
    [`${p}__contains`]: undefined,
    [`${p}__startswith`]: undefined,
    [`${p}__endswith`]: undefined,
    [`${p}__exact`]: undefined,
  });
  open.value = false;
}

function toggleOption(val: string) {
  const next = new Set(selectedSet.value);
  if (next.has(val)) next.delete(val);
  else next.add(val);
  selectedSet.value = next;
}

function applySelect() {
  if (props.filter.type !== 'select') return;
  emit('apply', {
    [props.filter.key]:
      selectedSet.value.size > 0 ? Array.from(selectedSet.value).join(',') : undefined,
  });
  open.value = false;
}

function clearSelect() {
  if (props.filter.type !== 'select') return;
  emit('apply', { [props.filter.key]: undefined });
  open.value = false;
}

function applyDate() {
  if (props.filter.type !== 'date') return;
  const p = props.filter.keyPrefix;
  emit('apply', {
    [p]: dateExact.value || undefined,
    [`${p}__gte`]: dateExact.value ? undefined : dateGte.value || undefined,
    [`${p}__lte`]: dateExact.value ? undefined : dateLte.value || undefined,
  });
  open.value = false;
}

function clearDate() {
  if (props.filter.type !== 'date') return;
  const p = props.filter.keyPrefix;
  emit('apply', {
    [p]: undefined,
    [`${p}__gte`]: undefined,
    [`${p}__lte`]: undefined,
  });
  open.value = false;
}
</script>

<template>
  <div ref="containerRef" class="relative inline-flex items-center">
    <button
      type="button"
      :aria-label="t('table.filterColumn', { column: columnLabel })"
      :class="[
        'rounded p-0.5 transition-opacity hover:bg-accent',
        isActive ? 'text-primary opacity-100' : 'text-muted opacity-0 group-hover/th:opacity-100 focus-visible:opacity-100',
      ]"
      @click.stop="open = !open"
    >
      <UiIcon name="filter" :size="11" />
    </button>

    <div
      v-if="open"
      :style="popoverStyle"
      class="fixed z-50 mt-1 w-60 animate-scale-in whitespace-normal rounded-xl border border-border bg-popover p-3 text-left font-normal text-popover-foreground shadow-xl"
      @click.stop
    >
      <div v-if="filter.type === 'text'" class="flex flex-col gap-2">
        <div class="grid grid-cols-2 gap-1">
          <label
            v-for="m in [
              { value: 'contains', label: t('table.filterMode.contains') },
              { value: 'startswith', label: t('table.filterMode.startswith') },
              { value: 'endswith', label: t('table.filterMode.endswith') },
              { value: 'exact', label: t('table.filterMode.exact') },
            ]"
            :key="m.value"
            :class="[
              'flex cursor-pointer items-center gap-1.5 rounded border px-2 py-1 text-2xs transition-colors',
              textMode === m.value
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border text-foreground hover:bg-secondary',
            ]"
          >
            <input
              v-model="textMode"
              type="radio"
              :value="m.value"
              class="size-3 accent-primary"
            />
            <span class="truncate">{{ m.label }}</span>
          </label>
        </div>
        <input
          v-model="textDraft"
          type="text"
          :placeholder="filter.placeholder ?? t('table.filterValuePlaceholder')"
          class="block h-6.25 w-full rounded-md border border-input bg-surface px-2 text-xs text-foreground"
          @keydown.enter.prevent="applyText"
        />
        <div class="flex justify-end gap-1 pt-1">
          <FrmButton variant="ghost" size="sm" @click="clearText">{{ t('common.clear') }}</FrmButton>
          <FrmButton variant="primary" size="sm" @click="applyText">{{ t('common.apply') }}</FrmButton>
        </div>
      </div>

      <div v-else-if="filter.type === 'select'" class="flex flex-col gap-2">
        <div class="space-y-1">
          <label
            v-for="opt in filter.options"
            :key="opt.value"
            class="flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 text-xs hover:bg-secondary"
          >
            <input
              type="checkbox"
              :checked="selectedSet.has(opt.value)"
              class="size-3.5 rounded border-input accent-primary"
              @change="toggleOption(opt.value)"
            />
            <span>{{ opt.label }}</span>
          </label>
        </div>
        <div class="flex justify-end gap-1 pt-1">
          <FrmButton variant="ghost" size="sm" @click="clearSelect">{{ t('common.clear') }}</FrmButton>
          <FrmButton variant="primary" size="sm" @click="applySelect">{{ t('common.apply') }}</FrmButton>
        </div>
      </div>

      <div v-else class="flex flex-col gap-2">
        <div class="space-y-1">
          <span class="text-2xs text-muted">{{ t('table.dateExact') }}</span>
          <input
            v-model="dateExact"
            type="date"
            :class="FILTER_DATE_INPUT_CLASS"
            @change="dateExact && ((dateGte = ''), (dateLte = ''))"
          />
        </div>
        <div class="space-y-1">
          <span class="text-2xs text-muted">{{ t('table.dateFrom') }}</span>
          <input
            v-model="dateGte"
            type="date"
            :class="FILTER_DATE_INPUT_CLASS"
            @change="dateGte && (dateExact = '')"
          />
        </div>
        <div class="space-y-1">
          <span class="text-2xs text-muted">{{ t('table.dateTo') }}</span>
          <input
            v-model="dateLte"
            type="date"
            :class="FILTER_DATE_INPUT_CLASS"
            @change="dateLte && (dateExact = '')"
          />
        </div>
        <div class="flex justify-end gap-1 pt-1">
          <FrmButton variant="ghost" size="sm" @click="clearDate">{{ t('common.clear') }}</FrmButton>
          <FrmButton variant="primary" size="sm" @click="applyDate">{{ t('common.apply') }}</FrmButton>
        </div>
      </div>
    </div>
  </div>
</template>
