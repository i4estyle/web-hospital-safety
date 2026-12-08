<template>
  <section class="hs-table-toolbar row items-center justify-between q-col-gutter-sm q-mb-md">
    <section class="col-12 col-sm-6 col-md-5">
      <q-input
        :model-value="modelValue"
        outlined
        dense
        clearable
        bg-color="white"
        :placeholder="placeholder ?? t('common.searchTable')"
        :rules="[optionalTextRule(100)]"
        hide-bottom-space
        class="hs-table-search"
        @update:model-value="onUpdate"
      >
        <template #prepend>
          <q-icon name="search" color="primary" size="20px" />
        </template>
      </q-input>
    </section>
    <section class="col-12 col-sm-6 col-md-7 row items-center justify-sm-end q-gutter-sm">
      <slot />
      <q-chip
        dense
        color="green-1"
        text-color="primary"
        class="text-weight-bold q-px-sm hs-tabular"
      >
        {{ t('common.totalCount', { count: totalCount }) }}
      </q-chip>
    </section>
  </section>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { useValidation } from '@/composables/use-validation';

defineProps<{
  modelValue: string;
  totalCount: number;
  placeholder?: string;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

const { t } = useI18n();
const { optionalTextRule } = useValidation();

const onUpdate = (val: string | number | null): void => {
  emit('update:modelValue', String(val ?? ''));
};
</script>
