<template>
  <main class="hs-page-canvas flex flex-center column text-center" style="min-height: 100dvh">
    <q-card flat class="hs-card q-pa-xl" style="max-width: 420px; width: 90vw">
      <q-icon name="find_in_page" size="56px" color="primary" class="q-mb-md" />
      <p class="text-h4 text-weight-bold text-primary q-mb-xs">404</p>
      <p class="text-body1 text-grey-7 q-mb-lg">{{ t('common.noData') }}</p>
      <q-btn no-caps class="hs-btn-primary q-px-lg" :label="t('nav.dashboard')" to="/dashboard" />
    </q-card>
  </main>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';

const { t } = useI18n();
</script>
