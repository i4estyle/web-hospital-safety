<template>
  <q-card
    flat
    :class="[
      danger ? 'hs-card-red' : 'hs-card',
      clickable ? 'hs-card-hover cursor-pointer' : '',
      'full-height',
    ]"
    @click="clickable && emit('click')"
  >
    <q-card-section class="q-pa-md">
      <header class="row items-center justify-between no-wrap q-mb-sm">
        <span :class="['text-body2 text-weight-bold', danger ? 'text-negative' : 'text-grey-8']">
          {{ title }}
        </span>
        <q-avatar
          size="40px"
          :style="{
            backgroundColor: iconBg ?? (danger ? '#fee2e2' : '#d6efe0'),
            color: iconColor ?? (danger ? '#dc2626' : '#1b4332'),
          }"
        >
          <q-icon :name="icon" size="22px" />
        </q-avatar>
      </header>
      <p
        :class="[
          'text-h4 text-weight-bold q-my-xs hs-tabular',
          danger ? 'text-negative' : 'text-primary',
        ]"
      >
        {{ value }}
      </p>
      <footer class="row items-center justify-between q-mt-xs">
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
defineProps<{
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
</script>
