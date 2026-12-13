<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { type Locale, useI18n } from '../../../cor/i18n';
import { useTheme } from '../../../cor/theme';
import UiIcon from '../../uix/UiIcon.vue';
import UiIconButton from '../../uix/UiIconButton.vue';

const LOCALE_OPTIONS: ReadonlyArray<{ value: Locale; label: string }> = [
  { value: 'es', label: 'Español' },
  { value: 'en', label: 'English' },
];

const route = useRoute();
const router = useRouter();
const { locale, setLocale, t } = useI18n();
const { theme, toggleTheme } = useTheme();
const isFullscreen = ref(false);
const langOpen = ref(false);
const langRef = ref<HTMLElement | null>(null);

const isRegister = computed(() => route.path.startsWith('/register'));

function onFullscreenChange() {
  isFullscreen.value = Boolean(document.fullscreenElement);
}

function onOutsideClick(e: MouseEvent) {
  const target = e.target as Node;
  if (langOpen.value && langRef.value && !langRef.value.contains(target)) {
    langOpen.value = false;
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
</script>

<template>
  <header class="z-20 flex h-10 shrink-0 items-center justify-end gap-3 bg-transparent px-2.5">
    <div class="flex shrink-0 items-center gap-3">
      <div ref="langRef" class="relative">
        <UiIconButton
          name="languages"
          :label="t('common.language')"
          :size="15"
          @click="langOpen = !langOpen"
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

      <UiIconButton
        :name="isRegister ? 'logIn' : 'userPlus'"
        :label="isRegister ? t('auth.goLogin') : t('auth.goRegister')"
        :size="15"
        @click="router.push(isRegister ? '/login' : '/register')"
      />
    </div>
  </header>
</template>
