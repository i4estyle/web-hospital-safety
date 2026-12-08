<template>
  <span :class="['hs-status-pill', `hs-status-${tone}`]">
    <span class="hs-status-jewel" aria-hidden="true">
      <q-icon :name="config.icon" size="12px" />
    </span>
    <span class="hs-status-text">{{ label }}</span>
    <q-tooltip v-if="tooltip" class="bg-primary text-white text-caption">
      {{ tooltip }}
    </q-tooltip>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';

type Tone = 'pass' | 'fail' | 'warn' | 'pending' | 'info' | 'locked';

const props = defineProps<{
  tone: Tone;
  label: string;
  tooltip?: string;
}>();

interface ToneConfig {
  icon: string;
}

const TONE_MAP: Record<Tone, ToneConfig> = {
  pass: { icon: 'check' },
  fail: { icon: 'priority_high' },
  warn: { icon: 'schedule' },
  pending: { icon: 'more_horiz' },
  info: { icon: 'bookmark' },
  locked: { icon: 'lock' },
};

const config = computed<ToneConfig>(() => TONE_MAP[props.tone]);
</script>
