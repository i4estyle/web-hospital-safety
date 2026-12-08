<template>
  <q-btn-dropdown
    flat
    dense
    no-caps
    rounded
    :aria-label="t('common.language')"
    dropdown-icon="expand_more"
    class="hs-btn-outline hs-locale-pill"
    menu-anchor="bottom end"
    menu-self="top end"
    :menu-offset="[0, 8]"
  >
    <template #label>
      <span class="hs-locale-inner">
        <q-icon name="language" size="18px" color="primary" class="hs-locale-globe" />
        <span class="hs-locale-code">{{ currentCode }}</span>
      </span>
    </template>
    <q-list dense style="min-width: 172px" class="q-py-sm">
      <q-item
        v-for="opt in OPTIONS"
        :key="opt.value"
        clickable
        v-close-popup
        :active="locale === opt.value"
        class="hs-dropdown-item"
        active-class="hs-dropdown-item-active"
        @click="selectLocale(opt.value)"
      >
        <q-item-section avatar style="min-width: 34px">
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

const { t, locale } = useI18n();

const currentCode = computed<string>(() => (locale.value === 'en-US' ? 'EN' : 'TH'));

const selectLocale = (next: MessageLanguages): void => {
  locale.value = next;
  localStorage.setItem('hs_locale', next);
};
</script>
