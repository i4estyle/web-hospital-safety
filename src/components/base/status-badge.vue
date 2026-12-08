<template>
  <q-chip
    dense
    :icon="config.icon"
    :style="{ backgroundColor: config.bg, color: config.fg }"
    class="text-weight-bold q-ma-none q-px-sm"
    size="md"
  >
    {{ label }}
    <q-tooltip v-if="tooltip" class="bg-primary text-white text-caption">
      {{ tooltip }}
    </q-tooltip>
  </q-chip>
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
  bg: string;
  fg: string;
  icon: string;
}

const TONE_MAP: Record<Tone, ToneConfig> = {
  pass: { bg: '#dcfce7', fg: '#15803d', icon: 'check_circle' },
  fail: { bg: '#fee2e2', fg: '#dc2626', icon: 'error' },
  warn: { bg: '#fef3c7', fg: '#b45309', icon: 'schedule' },
  pending: { bg: '#f1f5f9', fg: '#475569', icon: 'hourglass_empty' },
  info: { bg: '#d6efe0', fg: '#1b4332', icon: 'info' },
  locked: { bg: '#d8f3dc', fg: '#143627', icon: 'lock' },
};

const config = computed<ToneConfig>(() => TONE_MAP[props.tone]);
</script>
