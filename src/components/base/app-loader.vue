<template>
  <transition name="hs-loader-fade">
    <section v-if="visible" class="hs-loader-overlay flex flex-center column">
      <q-card flat class="hs-loader-card q-pa-xl text-center">
        <q-avatar size="74px" class="hs-loader-shield q-mb-md">
          <q-icon name="verified_user" size="38px" color="white" />
        </q-avatar>
        <p class="text-subtitle1 text-weight-bold text-primary q-mb-xs">
          {{ t('app.loadingTitle') }}
        </p>
        <p class="text-caption text-grey-7 q-mb-md">
          {{ t('app.loadingSub') }}
        </p>
        <section class="hs-loader-track q-mb-sm">
          <span
            class="hs-loader-bar"
            :style="{ transform: `scaleX(${Math.max(0.02, Math.min(1, progress))})` }"
          />
        </section>
        <span class="text-caption text-weight-bold text-primary hs-tabular">
          {{ Math.round(progress * 100) }}%
        </span>
      </q-card>
    </section>
  </transition>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';

defineProps<{
  visible: boolean;
  progress: number;
}>();

const { t } = useI18n();
</script>
