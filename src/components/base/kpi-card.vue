<template>
  <q-card
    flat
    :class="[
      danger ? 'hs-card-red hs-kpi-card hs-kpi-card-danger' : 'hs-card hs-kpi-card',
      clickable ? 'hs-card-hover cursor-pointer' : '',
      'full-height',
    ]"
    @click="clickable && emit('click')"
  >
    <q-card-section class="hs-kpi-body q-pa-md">
      <header class="row items-center justify-between no-wrap q-mb-sm" style="gap: 8px">
        <span
          :class="[
            'hs-kpi-title text-body2 text-weight-bold',
            danger ? 'text-negative' : 'text-grey-8',
          ]"
        >
          {{ title }}
        </span>
        <span class="hs-kpi-jewel" :style="jewelStyle" aria-hidden="true">
          <q-icon :name="icon" size="22px" />
        </span>
      </header>
      <p
        :class="[
          'hs-kpi-value text-h4 text-weight-bold q-my-xs hs-tabular',
          danger ? 'text-negative' : 'text-primary',
        ]"
      >
        {{ value }}
      </p>
      <footer class="row items-center justify-between q-mt-xs" style="gap: 6px">
        <span
          :class="['text-caption text-weight-medium', danger ? 'text-negative' : 'text-grey-7']"
        >
          {{ caption }}
        </span>
        <slot name="footer" />
      </footer>
    </q-card-section>
    <q-tooltip v-if="tooltip" class="bg-primary text-white text-caption">
      {{ tooltip }}
    </q-tooltip>
  </q-card>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  title: string;
  value: string;
  caption?: string;
  icon: string;
  iconBg?: string;
  iconColor?: string;
  danger?: boolean;
  clickable?: boolean;
  tooltip?: string;
}>();

const emit = defineEmits<{
  click: [];
}>();

const jewelStyle = computed<Record<string, string>>(() => {
  if (props.danger) {
    return {
      background: 'linear-gradient(135deg, #f87171 0%, #dc2626 100%)',
      color: '#ffffff',
    };
  }
  if (props.iconBg === '#fef3c7' || props.iconColor === '#b45309') {
    return {
      background: 'linear-gradient(135deg, #fbbf24 0%, #d97706 100%)',
      color: '#ffffff',
    };
  }
  return {
    background: 'linear-gradient(135deg, #40916c 0%, #1b4332 100%)',
    color: '#ffffff',
  };
});
</script>
