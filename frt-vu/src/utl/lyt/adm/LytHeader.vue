<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { type Locale, useI18n } from '../../../cor/i18n';
import { useTheme } from '../../../cor/theme';
import { authService } from '../../../mod/bse/bse.service';
import { MENU_ITEM_CLASS } from '../../ui/classes';
import UiIcon from '../../uix/UiIcon.vue';
import UiIconButton from '../../uix/UiIconButton.vue';
import UiModal from '../../uix/UiModal.vue';

defineProps<{
  sidebarOpen: boolean;
}>();

const emit = defineEmits<{
  toggleSidebar: [];
}>();

const LOCALE_OPTIONS: ReadonlyArray<{ value: Locale; label: string }> = [
  { value: 'es', label: 'Español' },
  { value: 'en', label: 'English' },
];

const router = useRouter();
const { locale, setLocale, t } = useI18n();
const { theme, toggleTheme } = useTheme();
const isFullscreen = ref(false);
const langOpen = ref(false);
const userOpen = ref(false);
const modalTitle = ref<string | null>(null);
const langRef = ref<HTMLElement | null>(null);
const userRef = ref<HTMLElement | null>(null);

function onFullscreenChange() {
  isFullscreen.value = Boolean(document.fullscreenElement);
}

function onOutsideClick(e: MouseEvent) {
  const target = e.target as Node;
  if (langOpen.value && langRef.value && !langRef.value.contains(target)) {
    langOpen.value = false;
  }
  if (userOpen.value && userRef.value && !userRef.value.contains(target)) {
    userOpen.value = false;
  }
}

onMounted(() => {
  document.addEventListener('fullscreenchange', onFullscreenChange);
  document.addEventListener('mousedown', onOutsideClick);
});

onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', onFullscreenChange);
  document.removeEventListener('mousedown', onOutsideClick);
});

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    void document.documentElement.requestFullscreen?.().catch(() => {});
  } else {
    void document.exitFullscreen?.().catch(() => {});
  }
}

function selectLocale(value: Locale) {
  setLocale(value);
  langOpen.value = false;
}

function openUserModal(title: string) {
  userOpen.value = false;
  modalTitle.value = title;
}

function handleLogout() {
  userOpen.value = false;
  void authService.logout().finally(() => router.replace('/login'));
}
</script>

<template>
  <header class="z-20 flex h-10 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-2.5">
    <div class="flex min-w-0 items-center gap-2">
      <UiIconButton
        :name="sidebarOpen ? 'close' : 'menu'"
        :label="sidebarOpen ? t('layout.hideMenu') : t('layout.showMenu')"
        :size="15"
        @click="emit('toggleSidebar')"
      />
      <div class="flex min-w-0 select-none items-center gap-2">
        <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-xs">
          <UiIcon name="layers" :size="13" />
        </span>
        <span class="truncate text-sm font-bold tracking-tight text-foreground">CoreOps</span>
      </div>
    </div>

    <div class="flex shrink-0 items-center gap-3">
      <div ref="langRef" class="relative">
        <UiIconButton
          name="languages"
          :label="t('common.language')"
          :size="15"
          @click="
            userOpen = false;
            langOpen = !langOpen;
          "
        />
        <div
          v-if="langOpen"
          role="menu"
          class="animate-scale-in absolute right-0 z-50 mt-1.5 w-36 rounded-xl border border-border bg-popover py-1 text-popover-foreground shadow-lg"
        >
          <button
            v-for="opt in LOCALE_OPTIONS"
            :key="opt.value"
            type="button"
            role="menuitem"
            :class="[
              'flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-1.5 text-left text-xs transition-colors',
              locale === opt.value
                ? 'font-medium text-primary hover:bg-primary/10'
                : 'text-foreground hover:bg-accent',
            ]"
            @click="selectLocale(opt.value)"
          >
            <span>{{ opt.label }}</span>
            <UiIcon v-if="locale === opt.value" name="check" :size="13" class="text-primary" />
          </button>
        </div>
      </div>

      <UiIconButton
        :name="isFullscreen ? 'minimize' : 'maximize'"
        :label="isFullscreen ? t('layout.exitFullscreen') : t('layout.fullscreen')"
        :size="15"
        @click="toggleFullscreen"
      />

      <UiIconButton
        :name="theme === 'dark' ? 'sun' : 'moon'"
        :label="t('common.theme')"
        :size="15"
        @click="toggleTheme"
      />

      <div ref="userRef" class="relative">
        <UiIconButton
          name="user"
          :label="t('layout.accountMenu')"
          :size="15"
          @click="
            langOpen = false;
            userOpen = !userOpen;
          "
        />
        <div
          v-if="userOpen"
          role="menu"
          class="animate-scale-in absolute right-0 z-50 mt-1.5 w-44 rounded-xl border border-border bg-popover py-1 text-popover-foreground shadow-lg"
        >
          <div class="py-0.5">
            <button
              type="button"
              role="menuitem"
              :class="MENU_ITEM_CLASS"
              @click="openUserModal(t('layout.accountInfo'))"
            >
              <UiIcon name="info" :size="14" class="text-muted" />
              <span>{{ t('layout.info') }}</span>
            </button>
            <button
              type="button"
              role="menuitem"
              :class="MENU_ITEM_CLASS"
              @click="openUserModal(t('layout.changePassword'))"
            >
              <UiIcon name="keyRound" :size="14" class="text-muted" />
              <span>{{ t('layout.changePassword') }}</span>
            </button>
          </div>
          <div class="border-t border-border pt-1">
            <button
              type="button"
              role="menuitem"
              class="flex w-full cursor-pointer items-center gap-2.5 px-3 py-1.5 text-left text-xs text-danger transition-colors hover:bg-danger/10"
              @click="handleLogout"
            >
              <UiIcon name="logOut" :size="14" />
              <span>{{ t('layout.logout') }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </header>

  <UiModal
    :open="modalTitle !== null"
    :title="modalTitle ?? ''"
    max-width-class="max-w-sm"
    @close="modalTitle = null"
  >
    <p class="py-4 text-center text-xs text-muted">
      {{ t('layout.notImplemented') }}
    </p>
  </UiModal>
</template>
