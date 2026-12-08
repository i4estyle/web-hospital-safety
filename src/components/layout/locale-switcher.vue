<template>
  <q-btn-dropdown
    flat
    dense
    no-caps
    rounded
    class="hs-btn-outline hs-locale-pill"
    menu-anchor="bottom end"
    menu-self="top end"
  >
    <template #label>
      <span class="row items-center no-wrap q-gutter-x-xs">
        <q-icon name="language" size="19px" color="primary" />
        <span class="hs-locale-badge">{{ currentCode }}</span>
      </span>
    </template>
    <q-tooltip class="bg-primary text-white text-caption">
      {{ t('common.language') }}
    </q-tooltip>
    <q-list dense style="min-width: 170px" class="q-py-xs">
      <q-item
        v-for="opt in OPTIONS"
        :key="opt.value"
        clickable
        v-close-popup
        :active="locale === opt.value"
        active-class="hs-nav-item-active"
        @click="selectLocale(opt.value)"
      >
        <q-item-section avatar style="min-width: 36px">
          <span class="hs-locale-badge">{{ opt.short }}</span>
        </q-item-section>
        <q-item-section class="text-weight-medium">{{ opt.label }}</q-item-section>
        <q-item-section v-if="locale === opt.value" side>
          <q-icon name="check_circle" size="18px" color="primary" />
        </q-item-section>
      </q-item>
    </q-list>
  </q-btn-dropdown>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import type { MessageLanguages } from '@/boot/i18n';

interface LocaleOption {
  value: MessageLanguages;
  short: string;
  label: string;
}

const OPTIONS: LocaleOption[] = [
  { value: 'th-TH', short: 'TH', label: 'ภาษาไทย' },
  { value: 'en-US', short: 'EN', label: 'English' },
];

const { locale, t } = useI18n();

const currentCode = computed<string>(() => (locale.value === 'en-US' ? 'EN' : 'TH'));

const selectLocale = (next: MessageLanguages): void => {
  locale.value = next;
  localStorage.setItem('hs_locale', next);
};
</script>
