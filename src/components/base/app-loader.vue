<template>
  <transition name="hs-route">
    <section v-if="visible" class="hs-loader-overlay flex flex-center column">
      <q-card flat class="hs-loader-card q-pa-xl text-center">
        <q-avatar size="72px" class="hs-loader-shield q-mb-md">
          <q-icon name="verified_user" size="38px" color="white" />
        </q-avatar>
        <p class="text-subtitle1 text-weight-bold text-primary q-mb-xs">
          {{ t('app.loadingTitle') }}
        </p>
        <p class="text-caption text-grey-7 q-mb-md">
          {{ t('app.loadingSub') }}
        </p>
        <q-linear-progress
          rounded
          size="8px"
          :value="progress"
          color="secondary"
          track-color="green-1"
          class="q-mb-sm"
        />
        <span class="text-caption text-weight-medium text-secondary hs-tabular">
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

<style scoped lang="scss">
.hs-loader-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: linear-gradient(135deg, rgba(239, 247, 242, 0.96) 0%, rgba(247, 251, 249, 0.98) 100%);
  backdrop-filter: blur(12px);
}

.hs-loader-card {
  width: min(380px, 90vw);
  border-radius: 22px;
  background: #ffffff;
  border: 1px solid #d4e8dc;
  box-shadow: 0 20px 48px rgba(27, 67, 50, 0.14);
}

.hs-loader-shield {
  background: linear-gradient(135deg, #1b4332 0%, #40916c 100%);
  box-shadow: 0 10px 26px rgba(45, 106, 79, 0.3);
  animation: hsPulseShield 1.4s ease-in-out infinite;
}

@keyframes hsPulseShield {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.06);
  }
}
</style>
