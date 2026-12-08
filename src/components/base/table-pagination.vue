<template>
  <footer class="hs-table-footer row items-center justify-between full-width">
    <section class="hs-table-footer-meta row items-center">
      <span class="hs-page-range-pill hs-tabular">
        {{ t('common.showingRange', { start: startIndex, end: endIndex, total: totalRows }) }}
      </span>
      <section class="hs-page-size-wrap row items-center no-wrap">
        <span class="hs-page-size-label">{{ t('common.rowsPerPage') }}</span>
        <q-select
          :model-value="rowsPerPage"
          :options="PAGE_SIZE_OPTIONS"
          dense
          outlined
          options-dense
          dropdown-icon="expand_more"
          bg-color="white"
          class="hs-page-size-select"
          :aria-label="t('common.rowsPerPage')"
          @update:model-value="onRowsPerPageChange"
        />
      </section>
    </section>
    <q-pagination
      v-if="pagesNumber > 1"
      :model-value="page"
      :max="pagesNumber"
      :max-pages="$q.screen.lt.sm ? 3 : 5"
      boundary-links
      direction-links
      ellipses
      flat
      active-design="unelevated"
      dense
      color="primary"
      active-color="primary"
      active-text-color="white"
      class="hs-pagination"
      @update:model-value="onPageChange"
    />
  </footer>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50, 100];

const props = defineProps<{
  page: number;
  rowsPerPage: number;
  totalRows: number;
}>();

const emit = defineEmits<{
  'update:page': [page: number];
  'update:rowsPerPage': [size: number];
}>();

const { t } = useI18n();

const pagesNumber = computed<number>(() => {
  if (props.rowsPerPage <= 0) return 1;
  return Math.max(1, Math.ceil(props.totalRows / props.rowsPerPage));
});

const startIndex = computed<number>(() => {
  if (props.totalRows === 0) return 0;
  return (props.page - 1) * props.rowsPerPage + 1;
});

const endIndex = computed<number>(() => {
  if (props.totalRows === 0) return 0;
  if (props.rowsPerPage <= 0) return props.totalRows;
  return Math.min(props.page * props.rowsPerPage, props.totalRows);
});

const onPageChange = (nextPage: number): void => {
  emit('update:page', nextPage);
};

const onRowsPerPageChange = (nextSize: number): void => {
  emit('update:rowsPerPage', nextSize);
  emit('update:page', 1);
};
</script>
