<template>
  <transition name="hs-loader-fade" appear>
    <section
      v-if="visible"
      class="hs-loader-overlay flex flex-center column"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span class="hs-loader-orb hs-loader-orb-a" aria-hidden="true" />
      <span class="hs-loader-orb hs-loader-orb-b" aria-hidden="true" />
      <span class="hs-loader-grid" aria-hidden="true" />

      <q-card
        flat
        :class="['hs-loader-card text-center', isDone ? 'hs-loader-card-done' : '']"
      >
        <span class="hs-loader-card-sheen" aria-hidden="true" />

        <section class="hs-loader-emblem-wrap">
          <span class="hs-loader-pulse-ring" aria-hidden="true" />
          <span class="hs-loader-orbit-arc" aria-hidden="true" />

          <svg
            class="hs-loader-ring-svg"
            viewBox="0 0 104 104"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="hsLoaderRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#173c2c" />
                <stop offset="55%" stop-color="#2d6a4f" />
                <stop offset="100%" stop-color="#52b788" />
              </linearGradient>
            </defs>
            <circle
              class="hs-loader-ring-track"
              cx="52"
              cy="52"
              r="46"
            />
            <circle
              class="hs-loader-ring-fill"
              cx="52"
              cy="52"
              r="46"
              :stroke-dasharray="RING_CIRCUMFERENCE"
              :stroke-dashoffset="ringDashOffset"
            />
          </svg>

          <span class="hs-loader-medallion">
            <img src="/favicon.svg" :alt="t('app.brandShort')" class="hs-loader-logo" />
          </span>
        </section>

        <span class="hs-loader-eyebrow">{{ t('app.brandSub') }}</span>

        <p class="hs-loader-title">
          {{ t('app.loadingTitle') }}
        </p>

        <section class="hs-loader-stage-wrap">
          <transition name="hs-stage-swap" mode="out-in">
            <span :key="stageKey" class="hs-loader-stage-pill">
              <q-icon
                v-if="isDone"
                name="check_circle"
                size="15px"
                class="hs-loader-stage-check"
              />
              <span v-else class="hs-loader-stage-dot" />
              <span class="hs-loader-stage-text">{{ t(stageKey) }}</span>
            </span>
          </transition>
        </section>

        <section
          class="hs-loader-meter"
          role="progressbar"
          :aria-valuenow="percent"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-label="t('app.loadingTitle')"
        >
          <section class="hs-loader-meter-head">
            <section class="hs-loader-milestones">
              <span
                v-for="milestone in MILESTONES"
                :key="milestone.label"
                :class="[
                  'hs-loader-chip',
                  clampedProgress >= milestone.threshold ? 'hs-loader-chip-active' : '',
                ]"
              >
                <span class="hs-loader-chip-dot" />
                {{ milestone.label }}
              </span>
            </section>
            <span class="hs-loader-percent hs-tabular">{{ percent }}%</span>
          </section>

          <section class="hs-loader-track">
            <span
              class="hs-loader-bar"
              :style="{ transform: `scaleX(${clampedProgress})` }"
            />
            <span
              class="hs-loader-spark-rail"
              :style="{ transform: `translate3d(${clampedProgress * 100}%, 0, 0)` }"
            >
              <span
                :class="[
                  'hs-loader-spark',
                  clampedProgress > 0.015 && clampedProgress < 0.995
                    ? 'hs-loader-spark-visible'
                    : '',
                ]"
              />
            </span>
          </section>
        </section>
      </q-card>
    </section>
  </transition>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

interface LoaderMilestone {
  label: string;
  threshold: number;
}

const RING_RADIUS = 46;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const MILESTONES: readonly LoaderMilestone[] = [
  { label: 'RBAC', threshold: 0.2 },
  { label: 'HS4 · HA', threshold: 0.55 },
  { label: 'PDPA', threshold: 0.88 },
];

const props = defineProps<{
  visible: boolean;
  progress: number;
}>();

const { t } = useI18n();

const clampedProgress = computed<number>(() => Math.max(0, Math.min(1, props.progress)));

const percent = computed<number>(() => Math.round(clampedProgress.value * 100));

const isDone = computed<boolean>(() => clampedProgress.value >= 0.995);

const ringDashOffset = computed<number>(
  () => RING_CIRCUMFERENCE * (1 - clampedProgress.value),
);

const stageKey = computed<string>(() => {
  if (clampedProgress.value >= 0.95) return 'app.loadingStage4';
  if (clampedProgress.value >= 0.64) return 'app.loadingStage3';
  if (clampedProgress.value >= 0.3) return 'app.loadingStage2';
  return 'app.loadingStage1';
});
</script>
