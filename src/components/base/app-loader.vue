<template>
  <transition name="hs-loader-fade">
    <section
      v-if="visible"
      :class="['hs-loader-overlay flex flex-center', modeClass]"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span class="hs-loader-grid" aria-hidden="true" />

      <article :class="['hs-loader-card', isDone ? 'hs-loader-card-done' : '']">
        <span
          class="hs-loader-topline"
          :style="{ transform: `scaleX(${clampedProgress})` }"
          aria-hidden="true"
        />

        <header class="hs-loader-head">
          <span class="hs-loader-emblem">
            <svg class="hs-loader-ring" viewBox="0 0 64 64" aria-hidden="true">
              <circle class="hs-loader-ring-bg" cx="32" cy="32" r="28" />
              <circle
                class="hs-loader-ring-val"
                cx="32"
                cy="32"
                r="28"
                :stroke-dasharray="RING_CIRCUMFERENCE"
                :stroke-dashoffset="ringDashOffset"
              />
            </svg>
            <img src="/favicon.svg" :alt="t('app.brandShort')" class="hs-loader-logo" />
          </span>

          <section class="hs-loader-heading">
            <span class="hs-loader-eyebrow">{{ t(`${i18nPrefix}.eyebrow`) }}</span>
            <h2 class="hs-loader-title">{{ t(`${i18nPrefix}.title`) }}</h2>
          </section>

          <span :class="['hs-loader-mode-badge', isDone ? 'hs-loader-mode-badge-done' : '']">
            <q-icon :name="isDone ? 'check' : modeIcon" size="18px" />
          </span>
        </header>

        <section v-if="profile" class="hs-loader-identity">
          <span class="hs-loader-avatar-frame">
            <img :src="profile.avatarUrl" :alt="profile.userName" class="hs-loader-avatar-img" />
          </span>
          <section class="hs-loader-identity-meta">
            <span class="hs-loader-user-name ellipsis">{{ profile.userName }}</span>
            <span class="hs-loader-role-name ellipsis">{{ roleDisplayName }}</span>
          </section>
        </section>

        <section
          class="hs-loader-meter"
          role="progressbar"
          :aria-valuenow="percent"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-label="t(`${i18nPrefix}.title`)"
        >
          <section class="hs-loader-status-row">
            <section class="hs-loader-stage-slot">
              <span class="hs-loader-stage-line">
                <span :class="['hs-loader-indicator', isDone ? 'hs-loader-indicator-done' : '']" />
                <span class="hs-loader-stage-text">{{ t(stageKey) }}</span>
              </span>
            </section>
            <span class="hs-loader-percent hs-tabular">{{ percent }}%</span>
          </section>

          <section class="hs-loader-track">
            <span
              class="hs-loader-bar"
              :style="{ transform: `scaleX(${clampedProgress})` }"
            />
          </section>

          <section class="hs-loader-steps">
            <section
              v-for="step in phaseSteps"
              :key="step.index"
              :class="[
                'hs-loader-step',
                clampedProgress >= step.doneAt
                  ? 'hs-loader-step-done'
                  : clampedProgress >= step.activeAt
                    ? 'hs-loader-step-active'
                    : '',
              ]"
            >
              <span class="hs-loader-step-line" />
              <span class="hs-loader-step-label">
                <span class="hs-loader-step-num hs-tabular">{{ step.code }}</span>
                <span class="ellipsis">{{ t(step.labelKey) }}</span>
              </span>
            </section>
          </section>
        </section>
      </article>
    </section>
  </transition>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import type { LoaderMode } from '@/stores/auth-role.store';
import type { RoleProfile } from '@/types/domain.types';

interface PhaseStep {
  index: number;
  code: string;
  labelKey: string;
  activeAt: number;
  doneAt: number;
}

const RING_RADIUS = 28;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const props = withDefaults(
  defineProps<{
    visible: boolean;
    progress: number;
    mode?: LoaderMode;
    profile?: RoleProfile | null;
  }>(),
  {
    mode: 'login',
    profile: null,
  },
);

const { t, locale } = useI18n();

const clampedProgress = computed<number>(() => Math.max(0, Math.min(1, props.progress)));

const percent = computed<number>(() => Math.round(clampedProgress.value * 100));

const isDone = computed<boolean>(() => clampedProgress.value >= 0.995);

const ringDashOffset = computed<number>(
  () => RING_CIRCUMFERENCE * (1 - clampedProgress.value),
);

const i18nPrefix = computed<string>(() => {
  if (props.mode === 'logout') return 'app.loader.logout';
  if (props.mode === 'switch-role') return 'app.loader.switchRole';
  return 'app.loader.login';
});

const modeClass = computed<string>(() => {
  if (props.mode === 'logout') return 'hs-loader-mode-logout';
  if (props.mode === 'switch-role') return 'hs-loader-mode-switch';
  return 'hs-loader-mode-login';
});

const modeIcon = computed<string>(() => {
  if (props.mode === 'logout') return 'logout';
  if (props.mode === 'switch-role') return 'swap_horiz';
  return 'login';
});

const roleDisplayName = computed<string>(() => {
  if (!props.profile) return '';
  return locale.value === 'en-US' ? props.profile.nameEn : props.profile.nameTh;
});

const stageKey = computed<string>(() => {
  const prefix = i18nPrefix.value;
  if (clampedProgress.value >= 0.95) return `${prefix}.stage4`;
  if (clampedProgress.value >= 0.68) return `${prefix}.stage3`;
  if (clampedProgress.value >= 0.34) return `${prefix}.stage2`;
  return `${prefix}.stage1`;
});

const phaseSteps = computed<PhaseStep[]>(() => {
  const prefix = i18nPrefix.value;
  return [
    { index: 1, code: '01', labelKey: `${prefix}.step1`, activeAt: 0.02, doneAt: 0.36 },
    { index: 2, code: '02', labelKey: `${prefix}.step2`, activeAt: 0.34, doneAt: 0.72 },
    { index: 3, code: '03', labelKey: `${prefix}.step3`, activeAt: 0.7, doneAt: 0.98 },
  ];
});
</script>
