<template>
  <q-page class="hs-page-canvas">
    <section class="hs-page-inner">
      <header
        class="hs-no-print row items-center justify-between q-mb-md q-gutter-y-sm hs-fade-section"
      >
        <section class="row items-center q-gutter-sm">
          <q-btn
            v-if="authStore.roleId === 'inspector'"
            flat
            no-caps
            icon="arrow_back"
            :label="t('report.backToChecklist')"
            class="hs-btn-outline q-px-md"
            to="/checklist"
          />
          <q-select
            v-model="selectedSessionId"
            :options="sessionOptions"
            emit-value
            map-options
            outlined
            rounded
            dense
            bg-color="white"
            class="hs-mobile-full-select"
            style="min-width: 240px"
          />
        </section>

        <section class="row items-center q-gutter-sm hs-mobile-stack-actions">
          <q-btn
            flat
            no-caps
            icon="grid_on"
            :label="t('report.exportExcel')"
            class="hs-btn-outline q-px-md"
            @click="onExportCsv"
          />
          <q-btn
            flat
            no-caps
            icon="picture_as_pdf"
            :label="t('report.exportPdf')"
            class="hs-btn-outline q-px-md"
            @click="onExportPdf"
          />
          <q-btn
            v-if="
              authStore.roleId === 'inspector' &&
              !currentSession.locked &&
              currentSession.status !== 'pending-approval'
            "
            no-caps
            unelevated
            icon-right="send"
            :label="t('report.submitApproval')"
            class="hs-btn-primary q-px-md"
            @click="onSubmitApproval"
          />
        </section>
      </header>

      <q-card flat class="hs-card q-pa-md q-pa-sm-lg q-pa-md-xl hs-fade-section hs-stagger-1">
        <q-banner
          v-if="currentSession.status === 'returned' && currentSession.returnReason"
          rounded
          class="bg-red-1 text-negative q-mb-md"
        >
          <template #avatar>
            <q-icon name="feedback" color="negative" />
          </template>
          <strong>{{ currentSession.returnReason }}:</strong> {{ currentSession.returnComment }}
        </q-banner>

        <section class="bg-green-1 rounded-borders q-pa-lg q-mb-lg">
          <span class="text-caption text-weight-bold text-secondary">
            {{ t('app.ministry') }}
          </span>
          <h1 class="text-h5 text-weight-bold text-primary q-my-xs">
            {{ t('report.title') }}
          </h1>
          <p class="text-body2 text-grey-8 q-mb-sm">
            {{ hospital.name }} ({{
              hospital.buildingType === 'A' ? t('admin.hospitalTypeA') : t('admin.hospitalTypeB')
            }}
            · {{ hospital.beds }} {{ t('common.beds') }}) · {{ currentSession.reportNo }} (Rev.{{
              currentSession.revision
            }})
          </p>
          <status-badge :tone="reportTone" :label="reportStatusText" />
        </section>

        <section class="q-mb-lg">
          <h2 class="text-subtitle1 text-weight-bold text-primary q-mt-none q-mb-md">
            {{ t('report.section1') }}
          </h2>
          <section class="row q-col-gutter-md q-mb-sm">
            <article class="col-6 col-sm-3">
              <q-card flat bordered class="rounded-borders q-pa-md">
                <span class="text-caption text-grey-7">{{ t('report.totalChecked') }}</span>
                <p class="text-h5 text-weight-bold text-primary q-ma-none hs-tabular">
                  {{ reportItems.length }}
                </p>
              </q-card>
            </article>
            <article class="col-6 col-sm-3">
              <q-card flat bordered class="rounded-borders q-pa-md bg-green-1">
                <span class="text-caption text-positive text-weight-bold">{{
                  t('report.passedStd')
                }}</span>
                <p class="text-h5 text-weight-bold text-positive q-ma-none hs-tabular">
                  {{ passCount }} ({{ passPct }}%)
                </p>
              </q-card>
            </article>
            <article class="col-6 col-sm-3">
              <q-card flat bordered class="rounded-borders q-pa-md bg-red-1">
                <span class="text-caption text-negative text-weight-bold">{{
                  t('report.failedRed')
                }}</span>
                <p class="text-h5 text-weight-bold text-negative q-ma-none hs-tabular">
                  {{ failItems.length }} ({{ failPct }}%)
                </p>
              </q-card>
            </article>
            <article class="col-6 col-sm-3">
              <q-card flat bordered class="rounded-borders q-pa-md">
                <span class="text-caption text-grey-7">{{ t('report.naLabel') }}</span>
                <p class="text-h5 text-weight-bold text-grey-8 q-ma-none hs-tabular">
                  {{ naCount }}
                </p>
              </q-card>
            </article>
          </section>
          <p class="text-caption text-grey-7 q-ma-none">
            {{ currentSession.inspectedDate }} · {{ currentSession.inspectorName }} ({{
              currentSession.inspectorLicense
            }})
          </p>
        </section>

        <section class="q-mb-lg">
          <h2 class="text-subtitle1 text-weight-bold text-primary q-mt-none q-mb-sm">
            {{ t('report.section2') }}
          </h2>
          <table-toolbar
            v-model="mainSearch"
            :total-count="filteredReportItems.length"
            @update:model-value="mainPagination.page = 1"
          />
          <q-table
            v-if="$q.screen.gt.xs"
            v-model:pagination="mainPagination"
            flat
            bordered
            wrap-cells
            :rows="filteredReportItems"
            :columns="mainColumns"
            row-key="id"
            class="hs-table rounded-borders"
          >
            <template #body-cell-code="props">
              <q-td
                :props="props"
                :class="[
                  'text-weight-bold hs-tabular hs-nowrap',
                  props.row.status === 'fail' ? 'text-negative bg-red-1' : 'text-primary',
                ]"
              >
                {{ props.row.code }}
              </q-td>
            </template>
            <template #body-cell-measured="props">
              <q-td
                :props="props"
                :class="[
                  'text-weight-bold hs-tabular hs-nowrap',
                  props.row.status === 'fail' ? 'text-negative' : 'text-primary',
                ]"
              >
                {{ props.row.measuredValue ? `${props.row.measuredValue} ${props.row.unit}` : '-' }}
              </q-td>
            </template>
            <template #body-cell-status="props">
              <q-td :props="props" class="hs-nowrap">
                <status-badge
                  :tone="
                    props.row.status === 'pass'
                      ? 'pass'
                      : props.row.status === 'fail'
                        ? 'fail'
                        : 'pending'
                  "
                  :label="
                    props.row.status === 'pass'
                      ? t('checklist.btnPass')
                      : props.row.status === 'fail'
                        ? t('checklist.btnFail')
                        : props.row.status === 'na'
                          ? 'N/A'
                          : t('checklist.statusPending')
                  "
                />
              </q-td>
            </template>
            <template #bottom>
              <table-pagination
                v-model:page="mainPagination.page"
                v-model:rows-per-page="mainPagination.rowsPerPage"
                :total-rows="filteredReportItems.length"
              />
            </template>
          </q-table>

          <section v-else>
            <section class="hs-mobile-card-list">
              <article
                v-for="item in paginatedReportItems"
                :key="item.id"
                :class="[
                  'hs-mobile-row-card',
                  item.status === 'fail' ? 'hs-mobile-row-card-danger' : '',
                ]"
              >
                <header class="hs-mobile-row-head">
                  <section class="column" style="min-width: 0">
                    <span
                      :class="[
                        'text-caption text-weight-bold hs-tabular',
                        item.status === 'fail' ? 'text-negative' : 'text-primary',
                      ]"
                    >
                      {{ item.code }}
                    </span>
                    <span class="text-body2 text-weight-bold text-primary">{{ item.title }}</span>
                  </section>
                  <status-badge
                    :tone="
                      item.status === 'pass' ? 'pass' : item.status === 'fail' ? 'fail' : 'pending'
                    "
                    :label="
                      item.status === 'pass'
                        ? t('checklist.btnPass')
                        : item.status === 'fail'
                          ? t('checklist.btnFail')
                          : item.status === 'na'
                            ? 'N/A'
                            : t('checklist.statusPending')
                    "
                  />
                </header>
                <section class="hs-mobile-meta-grid">
                  <section class="hs-mobile-meta-item">
                    <span class="hs-mobile-meta-label">{{ t('dashboard.colMeasured') }}</span>
                    <span
                      :class="[
                        'hs-mobile-meta-val hs-tabular',
                        item.status === 'fail' ? 'text-negative' : 'text-primary',
                      ]"
                    >
                      {{ item.measuredValue ? `${item.measuredValue} ${item.unit}` : '-' }}
                    </span>
                  </section>
                  <section class="hs-mobile-meta-item">
                    <span class="hs-mobile-meta-label">{{ t('dashboard.colCriteria') }}</span>
                    <span class="hs-mobile-meta-val">{{ item.criteriaText }}</span>
                  </section>
                  <section class="hs-mobile-meta-item hs-mobile-meta-span-2">
                    <span class="hs-mobile-meta-label">{{ t('criteria.colLaw') }}</span>
                    <span class="text-caption text-grey-7">{{ item.lawRef }}</span>
                  </section>
                </section>
              </article>
            </section>
            <table-pagination
              v-model:page="mainPagination.page"
              v-model:rows-per-page="mainPagination.rowsPerPage"
              :total-rows="filteredReportItems.length"
            />
          </section>
        </section>

        <section class="q-mb-lg">
          <h2 class="text-subtitle1 text-weight-bold text-negative q-mt-none q-mb-sm">
            {{ t('report.section3') }}
          </h2>
          <table-toolbar
            v-model="redSearch"
            :total-count="filteredFailItems.length"
            @update:model-value="redPagination.page = 1"
          />
          <q-table
            v-if="$q.screen.gt.xs"
            v-model:pagination="redPagination"
            flat
            bordered
            wrap-cells
            :rows="filteredFailItems"
            :columns="redColumns"
            row-key="id"
            class="rounded-borders"
          >
            <template #header="props">
              <q-tr :props="props" class="bg-red-1 text-negative">
                <q-th
                  v-for="col in props.cols"
                  :key="col.name"
                  :props="props"
                  class="text-weight-bold"
                >
                  {{ col.label }}
                </q-th>
              </q-tr>
            </template>
            <template #body-cell-cause="props">
              <q-td :props="props">
                {{ props.row.investigating ? t('checklist.investigatingCheck') : props.row.cause }}
              </q-td>
            </template>
            <template #bottom>
              <table-pagination
                v-model:page="redPagination.page"
                v-model:rows-per-page="redPagination.rowsPerPage"
                :total-rows="filteredFailItems.length"
              />
            </template>
          </q-table>

          <section v-else>
            <section class="hs-mobile-card-list">
              <article
                v-for="item in paginatedFailItems"
                :key="item.id"
                class="hs-mobile-row-card hs-mobile-row-card-danger"
              >
                <header class="hs-mobile-row-head">
                  <span class="text-body2 text-weight-bold text-primary">{{ item.title }}</span>
                  <span class="text-caption text-weight-bold text-negative hs-tabular">
                    {{ item.measuredValue }} {{ item.unit }}
                  </span>
                </header>
                <section class="hs-mobile-meta-grid">
                  <section class="hs-mobile-meta-item hs-mobile-meta-span-2">
                    <span class="hs-mobile-meta-label">{{ t('checklist.causeLabel') }}</span>
                    <span class="hs-mobile-meta-val">
                      {{ item.investigating ? t('checklist.investigatingCheck') : item.cause }}
                    </span>
                  </section>
                  <section class="hs-mobile-meta-item hs-mobile-meta-span-2">
                    <span class="hs-mobile-meta-label">{{ t('checklist.recommendationLabel') }}</span>
                    <span class="hs-mobile-meta-val">{{ item.recommendation }}</span>
                  </section>
                </section>
              </article>
            </section>
            <table-pagination
              v-model:page="redPagination.page"
              v-model:rows-per-page="redPagination.rowsPerPage"
              :total-rows="filteredFailItems.length"
            />
          </section>
        </section>

        <q-separator class="q-my-md" />

        <footer class="row q-col-gutter-md">
          <article class="col-12 col-sm-6">
            <q-card flat bordered class="rounded-borders q-pa-md">
              <span class="text-caption text-grey-7">{{ t('report.inspectorSign') }}</span>
              <p class="text-subtitle2 text-weight-bold text-primary q-my-xs">
                {{ currentSession.inspectorName }} ({{ currentSession.inspectorLicense }})
              </p>
              <span class="text-caption text-grey-6">{{ currentSession.inspectedDate }}</span>
            </q-card>
          </article>
          <article class="col-12 col-sm-6">
            <q-card
              flat
              bordered
              :class="['rounded-borders q-pa-md', currentSession.locked ? 'bg-green-1' : '']"
            >
              <span class="text-caption text-grey-7">{{ t('report.approverSign') }}</span>
              <p
                v-if="currentSession.approvedBy"
                class="text-subtitle2 text-weight-bold text-primary q-my-xs row items-center no-wrap"
                style="gap: 6px"
              >
                <span>{{ currentSession.approvedBy }}</span>
                <q-icon name="verified" color="positive" size="18px" />
                <span class="text-caption text-positive text-weight-bold">(e-Signature)</span>
              </p>
              <p v-else class="text-body2 text-grey-6 q-my-xs">{{ t('report.awaitingSign') }}</p>
              <span v-if="currentSession.approvedAt" class="text-caption text-positive">
                {{ currentSession.approvedAt }}
              </span>
            </q-card>
          </article>
        </footer>
      </q-card>
    </section>
  </q-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import type { QTableColumn } from 'quasar';
import { useAuthRoleStore } from '@/stores/auth-role.store';
import { useSafetyDemoStore } from '@/stores/safety-demo.store';
import { useExport } from '@/composables/use-export';
import { useNotify } from '@/composables/use-notify';
import StatusBadge from '@/components/base/status-badge.vue';
import TableToolbar from '@/components/base/table-toolbar.vue';
import TablePagination from '@/components/base/table-pagination.vue';

const { t } = useI18n();
const authStore = useAuthRoleStore();
const demoStore = useSafetyDemoStore();
const { downloadCsv, printReportPdf } = useExport();
const { showSuccess, showError } = useNotify();

const selectedSessionId = ref<string>(demoStore.activeSessionId);
const mainSearch = ref<string>('');
const redSearch = ref<string>('');
const mainPagination = ref<{ page: number; rowsPerPage: number }>({ page: 1, rowsPerPage: 10 });
const redPagination = ref<{ page: number; rowsPerPage: number }>({ page: 1, rowsPerPage: 5 });

const sessionOptions = computed(() =>
  demoStore.sessions.map((s) => ({
    label: `${s.reportNo} · Rev.${s.revision} (${demoStore.getHospitalById(s.hospitalId).name})`,
    value: s.id,
  })),
);

const currentSession = computed(
  () => demoStore.sessions.find((s) => s.id === selectedSessionId.value) ?? demoStore.activeSession,
);

const hospital = computed(() => demoStore.getHospitalById(currentSession.value.hospitalId));

const reportItems = computed(() => demoStore.checklist);

const filteredReportItems = computed(() => {
  const q = mainSearch.value.trim().toLowerCase();
  if (!q) return reportItems.value;
  return reportItems.value.filter(
    (i) =>
      i.code.toLowerCase().includes(q) ||
      i.title.toLowerCase().includes(q) ||
      i.lawRef.toLowerCase().includes(q) ||
      i.building.toLowerCase().includes(q),
  );
});

const passCount = computed<number>(
  () => reportItems.value.filter((i) => i.status === 'pass').length,
);

const failItems = computed(() => reportItems.value.filter((i) => i.status === 'fail'));

const filteredFailItems = computed(() => {
  const q = redSearch.value.trim().toLowerCase();
  if (!q) return failItems.value;
  return failItems.value.filter(
    (i) =>
      i.code.toLowerCase().includes(q) ||
      i.title.toLowerCase().includes(q) ||
      i.cause.toLowerCase().includes(q) ||
      i.recommendation.toLowerCase().includes(q),
  );
});

const paginatedReportItems = computed(() => {
  const start = (mainPagination.value.page - 1) * mainPagination.value.rowsPerPage;
  return filteredReportItems.value.slice(start, start + mainPagination.value.rowsPerPage);
});

const paginatedFailItems = computed(() => {
  const start = (redPagination.value.page - 1) * redPagination.value.rowsPerPage;
  return filteredFailItems.value.slice(start, start + redPagination.value.rowsPerPage);
});

const naCount = computed<number>(() => reportItems.value.filter((i) => i.status === 'na').length);

const passPct = computed<number>(() =>
  reportItems.value.length === 0
    ? 0
    : Math.round((passCount.value / reportItems.value.length) * 100),
);

const failPct = computed<number>(() =>
  reportItems.value.length === 0
    ? 0
    : Math.round((failItems.value.length / reportItems.value.length) * 100),
);

const reportTone = computed<'locked' | 'info' | 'fail' | 'warn'>(() => {
  if (currentSession.value.status === 'approved') return 'locked';
  if (currentSession.value.status === 'pending-approval') return 'info';
  if (currentSession.value.status === 'returned') return 'fail';
  return 'warn';
});

const reportStatusText = computed<string>(() => {
  if (currentSession.value.status === 'approved') return t('report.lockedBadge');
  if (currentSession.value.status === 'pending-approval') return t('report.pendingBadge');
  if (currentSession.value.status === 'returned') return t('report.returnedBadge');
  return t('report.draftBadge');
});

const mainColumns = computed<QTableColumn[]>(() => [
  { name: 'code', label: t('criteria.colCode'), field: 'code', align: 'left' },
  { name: 'title', label: t('criteria.colTopic'), field: 'title', align: 'left' },
  { name: 'measured', label: t('dashboard.colMeasured'), field: 'measuredValue', align: 'left' },
  { name: 'criteriaText', label: t('dashboard.colCriteria'), field: 'criteriaText', align: 'left' },
  { name: 'lawRef', label: t('criteria.colLaw'), field: 'lawRef', align: 'left' },
  { name: 'status', label: t('dashboard.colStatus'), field: 'status', align: 'center' },
]);

const redColumns = computed<QTableColumn[]>(() => [
  { name: 'title', label: t('dashboard.colPoint'), field: 'title', align: 'left' },
  {
    name: 'measuredValue',
    label: t('dashboard.colMeasured'),
    field: 'measuredValue',
    align: 'left',
  },
  { name: 'criteriaText', label: t('dashboard.colCriteria'), field: 'criteriaText', align: 'left' },
  { name: 'cause', label: t('checklist.causeLabel'), field: 'cause', align: 'left' },
  {
    name: 'recommendation',
    label: t('checklist.recommendationLabel'),
    field: 'recommendation',
    align: 'left',
  },
]);

const onExportCsv = (): void => {
  const headers = [
    'Code',
    'Checkpoint',
    'Measured',
    'Unit',
    'Criteria',
    'Law Reference',
    'Status',
    'Cause',
    'Recommendation',
  ];
  const rows = reportItems.value.map((i) => [
    i.code,
    i.title,
    i.measuredValue,
    i.unit,
    i.criteriaText,
    i.lawRef,
    i.status,
    i.cause,
    i.recommendation,
  ]);
  downloadCsv(
    `${currentSession.value.reportNo}_Rev${currentSession.value.revision}.csv`,
    headers,
    rows,
  );
  showSuccess(t('report.exportedCsvToast'));
};

const onExportPdf = (): void => {
  showSuccess(t('report.exportedPdfToast'));
  printReportPdf();
};

const onSubmitApproval = (): void => {
  const hasExpired = currentSession.value.instrumentIds.some(
    (id) => demoStore.instruments.find((inst) => inst.id === id)?.status === 'expired',
  );
  if (hasExpired) {
    showError(t('checklist.expiredInstrumentBlock'));
    return;
  }
  demoStore.submitSessionForApproval(currentSession.value.id, authStore.currentProfile.userName);
  showSuccess(t('report.submittedToast', { id: currentSession.value.reportNo }));
};
</script>
