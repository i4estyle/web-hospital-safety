<template>
  <q-btn-dropdown
    flat
    dense
    no-caps
    rounded
    class="hs-btn-outline q-px-sm"
    icon="translate"
    :label="currentLabel"
    menu-anchor="bottom end"
    menu-self="top end"
  >
    <q-tooltip class="bg-primary text-white text-caption">
      {{ t('common.language') }}
    </q-tooltip>
    <q-list dense style="min-width: 148px">
      <q-item
        v-for="opt in OPTIONS"
        :key="opt.value"
        clickable
        v-close-popup
        :active="locale === opt.value"
        active-class="hs-nav-item-active"
        @click="selectLocale(opt.value)"
      >
        <q-item-section avatar style="min-width: 28px">
          <span class="text-weight-bold text-caption">{{ opt.short }}</span>
        </q-item-section>
        <q-item-section>{{ opt.label }}</q-item-section>
      </q-item>
    </q-list>
  </q-btn-dropdown>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import type { MessageLanguages } from 'src/boot/i18n';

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

const currentLabel = computed<string>(() => (locale.value === 'en-US' ? 'EN' : 'ไทย'));

const selectLocale = (next: MessageLanguages): void => {
  locale.value = next;
  localStorage.setItem('hs_locale', next);
};
</script>
