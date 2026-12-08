<template>
  <q-page class="hs-page-wrap">
    <section class="hs-page-inner">
      <section class="row items-center justify-between q-col-gutter-md q-mb-md hs-fade-up">
        <header class="col-12 col-md-auto">
          <h1 class="text-h6 text-weight-bold text-dark q-ma-none">{{ t('archive.title') }}</h1>
          <p class="text-caption text-grey-7 q-ma-none q-mt-xs">
            {{ t('dashboard.fiscalYear') }} · {{ t('report.lockedBadge') }}
          </p>
        </header>
        <nav class="col-12 col-md-auto row items-center q-gutter-sm">
          <q-btn
            color="primary"
            unelevated
            no-caps
            rounded
            icon="folder_zip"
            :label="t('archive.bulkExportBtn')"
            :disable="filteredReports.length === 0"
            @click="handleBulkExport"
          />
        </nav>
      </section>

      <section class="row q-col-gutter-md q-mb-md hs-fade-up hs-stagger-1">
        <article class="col-6 col-md-3">
          <kpi-card
            :title="t('dashboard.kpiApproved')"
            :value="`${approvedSessions.length} ${t('dashboard.reportsUnit')}`"
            icon="verified"
          />
        </article>
        <article class="col-6 col-md-3">
          <kpi-card
            :title="t('archive.latestOnly')"
            :value="`${latestApprovedCount} ${t('dashboard.reportsUnit')}`"
            icon="lock"
          />
        </article>
        <article class="col-6 col-md-3">
          <kpi-card
            :title="t('dashboard.kpiPassRate')"
            :value="`${passRatePercent}%`"
            icon="check_circle"
          />
        </article>
        <article class="col-6 col-md-3">
          <kpi-card
            :title="t('dashboard.kpiRedAlerts')"
            :value="`${openRedCount} ${t('dashboard.itemsUnit')}`"
            icon="warning"
            :danger="openRedCount > 0"
          />
        </article>
      </section>

      <q-card flat class="hs-surface-card q-pa-md hs-fade-up hs-stagger-2">
        <table-toolbar
          v-model="searchQuery"
          :placeholder="t('sessions.searchPlaceholder')"
          :total-count="filteredReports.length"
          @update:model-value="archivePagination.page = 1"
        >
          <q-select
            v-model="hospitalFilter"
            outlined
            dense
            emit-value
            map-options
            bg-color="white"
            class="hs-mobile-full-select"
            style="min-width: 210px"
            :disable="isHospitalScoped"
            :options="hospitalOptions"
            :label="t('archive.colHospital')"
            @update:model-value="archivePagination.page = 1"
          />
          <q-toggle
            v-model="latestOnly"
            color="primary"
            :label="t('archive.latestOnly')"
            @update:model-value="archivePagination.page = 1"
          />
        </table-toolbar>

        <q-table
          v-if="$q.screen.gt.xs"
          v-model:pagination="archivePagination"
          flat
          :rows="filteredReports"
          :columns="columns"
          row-key="id"
          :no-data-label="t('common.noData')"
          wrap-cells
        >
          <template #body-cell-reportNo="props">
            <q-td :props="props" class="hs-nowrap">
              <span class="text-weight-bold text-primary">{{
                (props.row as InspectionSession).reportNo
              }}</span>
              <p class="text-caption text-grey-6 q-ma-none">
                {{ (props.row as InspectionSession).id }}
              </p>
            </q-td>
          </template>
          <template #body-cell-approvedAt="props">
            <q-td :props="props" class="hs-nowrap">
              {{
                (props.row as InspectionSession).approvedAt ??
                (props.row as InspectionSession).inspectedDate
              }}
            </q-td>
          </template>
          <template #body-cell-hospital="props">
            <q-td :props="props">
              <span class="text-weight-medium text-dark">
                {{ store.getHospitalById((props.row as InspectionSession).hospitalId).name }}
              </span>
              <p class="text-caption text-grey-7 q-ma-none">
                {{ (props.row as InspectionSession).areaSummary }}
              </p>
            </q-td>
          </template>
          <template #body-cell-approver="props">
            <q-td :props="props">
              <status-badge
                tone="locked"
                :label="(props.row as InspectionSession).approvedBy ?? 'e-Sign'"
                :tooltip="t('report.lockedBadge')"
              />
            </q-td>
          </template>
          <template #body-cell-version="props">
            <q-td :props="props">
              <q-chip dense color="green-1" text-color="primary" class="text-weight-bold">
                Rev.{{ (props.row as InspectionSession).revision }} ·
                {{ (props.row as InspectionSession).formVersion }}
              </q-chip>
            </q-td>
          </template>
          <template #body-cell-summary="props">
            <q-td :props="props" class="hs-nowrap">
              <span class="text-positive text-weight-bold">
                {{ t('dashboard.passLabel') }}
                {{ getSessionCounts((props.row as InspectionSession).id).pass }}
              </span>
              <span class="q-mx-xs text-grey-5">/</span>
              <span class="text-negative text-weight-bold">
                {{ t('dashboard.failLabel') }}
                {{ getSessionCounts((props.row as InspectionSession).id).fail }}
              </span>
            </q-td>
          </template>
          <template #body-cell-action="props">
            <q-td :props="props" class="q-gutter-xs hs-nowrap">
              <q-btn
                flat
                dense
                no-caps
                color="primary"
                icon="description"
                :label="t('common.view')"
                @click="openReport((props.row as InspectionSession).id)"
              />
              <q-btn
                flat
                dense
                round
                color="positive"
                icon="table_view"
                :aria-label="t('report.exportExcel')"
                @click="exportSingleCsv(props.row as InspectionSession)"
              >
                <q-tooltip class="bg-primary text-white">{{ t('report.exportExcel') }}</q-tooltip>
              </q-btn>
              <q-btn
                flat
                dense
                round
                color="grey-8"
                icon="picture_as_pdf"
                :aria-label="t('report.exportPdf')"
                @click="exportSinglePdf(props.row as InspectionSession)"
              >
                <q-tooltip class="bg-primary text-white">{{ t('report.exportPdf') }}</q-tooltip>
              </q-btn>
            </q-td>
          </template>
          <template #bottom>
            <table-pagination
              v-model:page="archivePagination.page"
              v-model:rows-per-page="archivePagination.rowsPerPage"
              :total-rows="filteredReports.length"
            />
          </template>
        </q-table>

        <section v-else>
          <section class="hs-mobile-card-list">
            <article v-for="rep in paginatedReports" :key="rep.id" class="hs-mobile-row-card">
              <header class="hs-mobile-row-head">
                <section class="column" style="min-width: 0">
                  <span class="text-caption text-weight-bold text-primary hs-tabular">
                    {{ rep.reportNo }} · {{ rep.id }}
                  </span>
                  <span class="text-body2 text-weight-bold text-primary">
                    {{ store.getHospitalById(rep.hospitalId).name }}
                  </span>
                  <span class="text-caption text-grey-7">{{ rep.areaSummary }}</span>
                </section>
                <status-badge tone="locked" :label="rep.approvedBy ?? 'e-Sign'" />
              </header>
              <section class="hs-mobile-meta-grid">
                <section class="hs-mobile-meta-item">
                  <span class="hs-mobile-meta-label">{{ t('archive.colApprovedAt') }}</span>
                  <span class="hs-mobile-meta-val hs-tabular">
                    {{ rep.approvedAt ?? rep.inspectedDate }}
                  </span>
                </section>
                <section class="hs-mobile-meta-item">
                  <span class="hs-mobile-meta-label">{{ t('archive.colVersion') }}</span>
                  <span class="hs-mobile-meta-val hs-tabular">
                    Rev.{{ rep.revision }} · {{ rep.formVersion }}
                  </span>
                </section>
                <section class="hs-mobile-meta-item hs-mobile-meta-span-2">
                  <span class="hs-mobile-meta-label">{{ t('archive.colSummary') }}</span>
                  <span class="hs-mobile-meta-val">
                    <span class="text-positive text-weight-bold">
                      {{ t('dashboard.passLabel') }} {{ getSessionCounts(rep.id).pass }}
                    </span>
                    <span class="q-mx-xs text-grey-5">/</span>
                    <span class="text-negative text-weight-bold">
                      {{ t('dashboard.failLabel') }} {{ getSessionCounts(rep.id).fail }}
                    </span>
                  </span>
                </section>
              </section>
              <footer class="hs-mobile-row-actions">
                <q-btn
                  flat
                  dense
                  no-caps
                  icon="description"
                  :label="t('common.view')"
                  class="hs-btn-outline q-px-sm text-caption"
                  @click="openReport(rep.id)"
                />
                <q-btn
                  flat
                  dense
                  no-caps
                  icon="table_view"
                  :label="t('report.exportExcel')"
                  class="hs-btn-outline q-px-sm text-caption"
                  @click="exportSingleCsv(rep)"
                />
                <q-btn
                  flat
                  dense
                  no-caps
                  icon="picture_as_pdf"
                  :label="t('report.exportPdf')"
                  class="hs-btn-outline q-px-sm text-caption"
                  @click="exportSinglePdf(rep)"
                />
              </footer>
            </article>
          </section>
          <table-pagination
            v-model:page="archivePagination.page"
            v-model:rows-per-page="archivePagination.rowsPerPage"
            :total-rows="filteredReports.length"
          />
        </section>
      </q-card>
    </section>
  </q-page>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import type { QTableColumn } from 'quasar';
import KpiCard from '@/components/base/kpi-card.vue';
import StatusBadge from '@/components/base/status-badge.vue';
import TableToolbar from '@/components/base/table-toolbar.vue';
import TablePagination from '@/components/base/table-pagination.vue';
import { useAuthRoleStore } from '@/stores/auth-role.store';
import { useSafetyDemoStore } from '@/stores/safety-demo.store';
import { useExport } from '@/composables/use-export';
import { useNotify } from '@/composables/use-notify';
import type { InspectionSession } from '@/types/domain.types';

const { t } = useI18n();
const router = useRouter();
const auth = useAuthRoleStore();
const store = useSafetyDemoStore();
const { downloadCsv, printReportPdf } = useExport();
const notify = useNotify();

const isHospitalScoped = computed<boolean>(
  () => auth.roleId === 'hospital' || auth.roleId === 'executive',
);

const searchQuery = ref<string>('');
const hospitalFilter = ref<string>(isHospitalScoped.value ? auth.hospitalId : 'all');
const latestOnly = ref<boolean>(true);
const archivePagination = ref<{ page: number; rowsPerPage: number }>({ page: 1, rowsPerPage: 10 });

watch(
  () => [auth.roleId, auth.hospitalId],
  () => {
    hospitalFilter.value = isHospitalScoped.value ? auth.hospitalId : 'all';
  },
);

const hospitalOptions = computed(() => [
  { label: t('dashboard.allHospitals'), value: 'all' },
  ...store.hospitals.map((h) => ({ label: h.name, value: h.id })),
]);

const approvedSessions = computed<InspectionSession[]>(() =>
  store.sessions.filter((s) => {
    if (s.status !== 'approved') return false;
    if (isHospitalScoped.value && s.hospitalId !== auth.hospitalId) return false;
    return true;
  }),
);

const latestApprovedCount = computed<number>(() => {
  const map = new Map<string, InspectionSession>();
  for (const s of approvedSessions.value) {
    const existing = map.get(s.reportNo);
    if (!existing || s.revision > existing.revision) {
      map.set(s.reportNo, s);
    }
  }
  return map.size;
});

const filteredReports = computed<InspectionSession[]>(() => {
  const q = (searchQuery.value ?? '').trim().toLowerCase();
  let list = approvedSessions.value.filter((s) => {
    const hospName = store.getHospitalById(s.hospitalId).name.toLowerCase();
    const matchHosp = hospitalFilter.value === 'all' || s.hospitalId === hospitalFilter.value;
    const matchQ =
      !q ||
      s.reportNo.toLowerCase().includes(q) ||
      s.id.toLowerCase().includes(q) ||
      hospName.includes(q);
    return matchHosp && matchQ;
  });

  if (latestOnly.value) {
    const latestMap = new Map<string, InspectionSession>();
    for (const item of list) {
      const prev = latestMap.get(item.reportNo);
      if (!prev || item.revision > prev.revision) {
        latestMap.set(item.reportNo, item);
      }
    }
    list = Array.from(latestMap.values());
  }
  return list;
});

const passRatePercent = computed<number>(() => {
  const checked = store.checklist.filter((c) => c.status === 'pass' || c.status === 'fail');
  if (checked.length === 0) return 100;
  const passed = checked.filter((c) => c.status === 'pass').length;
  return Math.round((passed / checked.length) * 100);
});

const paginatedReports = computed<InspectionSession[]>(() => {
  const start = (archivePagination.value.page - 1) * archivePagination.value.rowsPerPage;
  return filteredReports.value.slice(start, start + archivePagination.value.rowsPerPage);
});

const openRedCount = computed<number>(
  () => store.defects.filter((d) => d.status !== 'closed').length,
);

const columns = computed<QTableColumn<InspectionSession>[]>(() => [
  {
    name: 'reportNo',
    label: t('archive.colReportNo'),
    field: 'reportNo',
    align: 'left',
    sortable: true,
  },
  { name: 'hospital', label: t('archive.colHospital'), field: 'hospitalId', align: 'left' },
  {
    name: 'approvedAt',
    label: t('archive.colApprovedAt'),
    field: (r) => r.approvedAt ?? r.inspectedDate,
    align: 'left',
  },
  {
    name: 'approver',
    label: t('archive.colApprover'),
    field: (r) => r.approvedBy ?? '-',
    align: 'left',
  },
  { name: 'version', label: t('archive.colVersion'), field: 'revision', align: 'center' },
  { name: 'summary', label: t('archive.colSummary'), field: 'status', align: 'center' },
  { name: 'action', label: t('archive.colAction'), field: 'id', align: 'right' },
]);

const getSessionCounts = (sessionId: string): { pass: number; fail: number } => {
  const items = store.checklist.filter((c) => c.sessionId === sessionId);
  if (items.length === 0) {
    return { pass: 38, fail: 2 };
  }
  return {
    pass: items.filter((c) => c.status === 'pass').length,
    fail: items.filter((c) => c.status === 'fail').length,
  };
};

const openReport = async (sessionId: string): Promise<void> => {
  store.activeSessionId = sessionId;
  await router.push('/report');
};

const exportSingleCsv = (session: InspectionSession): void => {
  const hosp = store.getHospitalById(session.hospitalId);
  const counts = getSessionCounts(session.id);
  downloadCsv(
    `${session.reportNo}-Rev${session.revision}.csv`,
    ['Report No', 'Hospital', 'Date', 'Approver (e-Sign)', 'Revision', 'Pass', 'Red Alert'],
    [
      [
        session.reportNo,
        hosp.name,
        session.approvedAt ?? session.inspectedDate,
        session.approvedBy ?? '-',
        `Rev.${session.revision}`,
        String(counts.pass),
        String(counts.fail),
      ],
    ],
  );
  notify.showSuccess(t('report.exportedCsvToast'));
};

const exportSinglePdf = (session: InspectionSession): void => {
  store.activeSessionId = session.id;
  printReportPdf();
  notify.showInfo(t('report.exportedPdfToast'));
};

const handleBulkExport = (): void => {
  const rows = filteredReports.value.map((s) => {
    const counts = getSessionCounts(s.id);
    return [
      s.reportNo,
      store.getHospitalById(s.hospitalId).name,
      s.approvedAt ?? s.inspectedDate,
      s.approvedBy ?? '-',
      `Rev.${s.revision} (${s.formVersion})`,
      `${counts.pass} pass / ${counts.fail} fail`,
    ];
  });
  downloadCsv(
    'HS4-HA-SAR-Pack-2569.csv',
    ['Report No', 'Hospital', 'Approved Date', 'Approver', 'Version', 'Summary'],
    rows,
  );
  notify.showSuccess(t('archive.bulkExportToast', { count: rows.length }));
};
</script>
