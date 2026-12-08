<template>
  <q-page class="hs-page-wrap">
    <section class="hs-page-inner">
      <section class="row items-center justify-between q-col-gutter-md q-mb-md hs-fade-up">
        <header class="col-12 col-md-auto">
          <h1 class="text-h6 text-weight-bold text-dark q-ma-none">{{ t('audit.title') }}</h1>
          <p class="text-caption text-grey-7 q-ma-none q-mt-xs">
            {{ t('app.pdpaFooter') }}
          </p>
        </header>
        <nav class="col-12 col-md-auto row items-center q-gutter-sm">
          <section class="hs-segmented-wrap">
            <q-btn-toggle
              v-model="activeTab"
              unelevated
              no-caps
              rounded
              toggle-color="primary"
              color="white"
              text-color="primary"
              class="hs-surface-card"
              :options="tabOptions"
            />
          </section>
          <q-btn
            outline
            no-caps
            rounded
            color="primary"
            icon="download"
            :label="t('report.exportExcel')"
            @click="exportAuditCsv"
          />
        </nav>
      </section>

      <q-card
        v-if="activeTab === 'audit'"
        flat
        class="hs-surface-card q-pa-md hs-fade-up hs-stagger-1"
      >
        <table-toolbar
          v-model="searchQuery"
          :total-count="filteredLogs.length"
          @update:model-value="auditPagination.page = 1"
        >
          <q-select
            v-model="severityFilter"
            outlined
            dense
            emit-value
            map-options
            bg-color="white"
            class="hs-mobile-full-select"
            style="min-width: 190px"
            :options="severityOptions"
            :label="t('common.filter')"
            @update:model-value="auditPagination.page = 1"
          />
        </table-toolbar>

        <q-table
          v-if="$q.screen.gt.xs"
          v-model:pagination="auditPagination"
          flat
          :rows="filteredLogs"
          :columns="auditColumns"
          row-key="id"
          :no-data-label="t('common.noData')"
          wrap-cells
        >
          <template #body-cell-timestamp="props">
            <q-td :props="props" class="hs-nowrap hs-tabular">
              {{ (props.row as AuditLogItem).timestamp }}
            </q-td>
          </template>
          <template #body-cell-actor="props">
            <q-td :props="props" class="hs-nowrap">
              <span class="text-weight-bold text-dark">{{
                (props.row as AuditLogItem).actorName
              }}</span>
              <p class="text-caption text-grey-7 q-ma-none">
                {{ (props.row as AuditLogItem).roleLabel }}
              </p>
            </q-td>
          </template>
          <template #body-cell-activity="props">
            <q-td :props="props">
              <status-badge
                :tone="severityTone((props.row as AuditLogItem).severity)"
                :label="(props.row as AuditLogItem).activity"
              />
            </q-td>
          </template>
          <template #body-cell-detail="props">
            <q-td :props="props" class="hs-nowrap">
              <q-btn
                flat
                dense
                no-caps
                color="primary"
                icon="compare_arrows"
                :label="t('common.view')"
                @click="openDiffModal(props.row as AuditLogItem)"
              />
            </q-td>
          </template>
          <template #bottom>
            <table-pagination
              v-model:page="auditPagination.page"
              v-model:rows-per-page="auditPagination.rowsPerPage"
              :total-rows="filteredLogs.length"
            />
          </template>
        </q-table>

        <section v-else>
          <section class="hs-mobile-card-list">
            <article
              v-for="log in paginatedLogs"
              :key="log.id"
              :class="[
                'hs-mobile-row-card',
                log.severity === 'alert' ? 'hs-mobile-row-card-danger' : '',
              ]"
            >
              <header class="hs-mobile-row-head">
                <section class="column" style="min-width: 0">
                  <span class="text-caption text-grey-7 hs-tabular">{{ log.timestamp }}</span>
                  <span class="text-body2 text-weight-bold text-primary">{{ log.actorName }}</span>
                  <span class="text-caption text-grey-7">{{ log.roleLabel }}</span>
                </section>
                <status-badge :tone="severityTone(log.severity)" :label="log.activity" />
              </header>
              <section class="hs-mobile-meta-grid">
                <section class="hs-mobile-meta-item hs-mobile-meta-span-2">
                  <span class="hs-mobile-meta-label">{{ t('audit.colHospital') }}</span>
                  <span class="hs-mobile-meta-val">{{ log.hospitalName }}</span>
                </section>
              </section>
              <footer class="hs-mobile-row-actions">
                <q-btn
                  flat
                  dense
                  no-caps
                  icon="compare_arrows"
                  :label="t('common.view')"
                  class="hs-btn-outline q-px-md text-caption"
                  @click="openDiffModal(log)"
                />
              </footer>
            </article>
          </section>
          <table-pagination
            v-model:page="auditPagination.page"
            v-model:rows-per-page="auditPagination.rowsPerPage"
            :total-rows="filteredLogs.length"
          />
        </section>
      </q-card>

      <section v-else class="q-gutter-md hs-fade-up hs-stagger-1">
        <q-card flat class="hs-surface-card q-pa-md">
          <header class="row items-center justify-between q-gutter-y-xs q-mb-sm">
            <span class="text-subtitle1 text-weight-bold text-primary">
              {{ t('audit.pdpaNoticeVer') }}
            </span>
            <status-badge tone="pass" label="Active · PDPA 2562" />
          </header>
          <q-banner rounded class="bg-amber-1 text-amber-10">
            <template #avatar>
              <q-icon name="gpp_maybe" color="warning" />
            </template>
            {{ t('audit.pdpaBreachBanner') }}
          </q-banner>
        </q-card>

        <q-card flat class="hs-surface-card q-pa-md">
          <h2 class="text-subtitle1 text-weight-bold text-dark q-ma-none q-mb-sm">
            {{ t('audit.pdpaRequestTitle') }}
          </h2>
          <table-toolbar
            v-model="pdpaSearch"
            :total-count="filteredPdpaRequests.length"
            @update:model-value="pdpaPagination.page = 1"
          />
          <q-table
            v-if="$q.screen.gt.xs"
            v-model:pagination="pdpaPagination"
            flat
            :rows="filteredPdpaRequests"
            :columns="pdpaColumns"
            row-key="id"
            :no-data-label="t('common.noData')"
            wrap-cells
          >
            <template #body-cell-id="props">
              <q-td :props="props" class="hs-nowrap text-weight-bold text-primary hs-tabular">
                {{ (props.row as PdpaRequestItem).id }}
              </q-td>
            </template>
            <template #body-cell-date="props">
              <q-td :props="props" class="hs-nowrap">
                {{ (props.row as PdpaRequestItem).date }}
              </q-td>
            </template>
            <template #body-cell-status="props">
              <q-td :props="props" class="hs-nowrap">
                <status-badge
                  :tone="(props.row as PdpaRequestItem).status === 'completed' ? 'pass' : 'warn'"
                  :label="
                    (props.row as PdpaRequestItem).status === 'completed'
                      ? t('audit.pdpaStatusDone')
                      : t('audit.pdpaStatusPending')
                  "
                />
              </q-td>
            </template>
            <template #body-cell-action="props">
              <q-td :props="props" class="hs-nowrap">
                <q-btn
                  v-if="(props.row as PdpaRequestItem).status === 'open'"
                  unelevated
                  dense
                  no-caps
                  rounded
                  color="primary"
                  icon="check"
                  :label="t('audit.pdpaCompleteBtn')"
                  @click="completeRequest((props.row as PdpaRequestItem).id)"
                />
                <span v-else class="text-caption text-grey-6">—</span>
              </q-td>
            </template>
            <template #bottom>
              <table-pagination
                v-model:page="pdpaPagination.page"
                v-model:rows-per-page="pdpaPagination.rowsPerPage"
                :total-rows="filteredPdpaRequests.length"
              />
            </template>
          </q-table>

          <section v-else>
            <section class="hs-mobile-card-list">
              <article
                v-for="req in paginatedPdpaRequests"
                :key="req.id"
                class="hs-mobile-row-card"
              >
                <header class="hs-mobile-row-head">
                  <section class="column" style="min-width: 0">
                    <span class="text-caption text-weight-bold text-primary hs-tabular">
                      {{ req.id }} · {{ req.date }}
                    </span>
                    <span class="text-body2 text-weight-bold text-primary">{{ req.requester }}</span>
                  </section>
                  <status-badge
                    :tone="req.status === 'completed' ? 'pass' : 'warn'"
                    :label="
                      req.status === 'completed'
                        ? t('audit.pdpaStatusDone')
                        : t('audit.pdpaStatusPending')
                    "
                  />
                </header>
                <section class="hs-mobile-meta-grid">
                  <section class="hs-mobile-meta-item hs-mobile-meta-span-2">
                    <span class="hs-mobile-meta-label">{{ t('audit.pdpaColRight') }}</span>
                    <span class="hs-mobile-meta-val">{{ req.rightType }}</span>
                  </section>
                </section>
                <footer v-if="req.status === 'open'" class="hs-mobile-row-actions">
                  <q-btn
                    unelevated
                    dense
                    no-caps
                    rounded
                    color="primary"
                    icon="check"
                    :label="t('audit.pdpaCompleteBtn')"
                    @click="completeRequest(req.id)"
                  />
                </footer>
              </article>
            </section>
            <table-pagination
              v-model:page="pdpaPagination.page"
              v-model:rows-per-page="pdpaPagination.rowsPerPage"
              :total-rows="filteredPdpaRequests.length"
            />
          </section>
        </q-card>
      </section>
    </section>

    <q-dialog v-model="diffDialog">
      <q-card v-if="selectedLog">
        <q-card-section class="row items-center justify-between no-wrap">
          <span class="hs-dialog-title">{{ t('audit.colDetail') }}</span>
          <q-btn
            flat
            round
            dense
            icon="close"
            aria-label="Close dialog"
            @click="diffDialog = false"
          />
        </q-card-section>
        <q-card-section class="column" style="gap: 12px">
          <p class="text-body1 text-weight-bold q-ma-none">{{ selectedLog.activity }}</p>
          <p class="text-caption text-grey-7 q-ma-none">
            {{ selectedLog.timestamp }} · {{ selectedLog.actorName }} ({{
              selectedLog.hospitalName
            }})
          </p>
          <q-banner rounded class="bg-red-1 text-red-9">
            <strong>{{ t('audit.beforeValLabel') }}:</strong> {{ selectedLog.beforeVal }}
          </q-banner>
          <q-banner rounded class="bg-green-1 text-primary">
            <strong>{{ t('audit.afterValLabel') }}:</strong> {{ selectedLog.afterVal }}
          </q-banner>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat no-caps :label="t('common.close')" @click="diffDialog = false" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import type { QTableColumn } from 'quasar';
import StatusBadge from '@/components/base/status-badge.vue';
import TableToolbar from '@/components/base/table-toolbar.vue';
import TablePagination from '@/components/base/table-pagination.vue';
import { useAuthRoleStore } from '@/stores/auth-role.store';
import { useSafetyDemoStore } from '@/stores/safety-demo.store';
import { useExport } from '@/composables/use-export';
import { useNotify } from '@/composables/use-notify';
import type { AuditLogItem, PdpaRequestItem } from '@/types/domain.types';

const { t } = useI18n();
const auth = useAuthRoleStore();
const store = useSafetyDemoStore();
const { downloadCsv } = useExport();
const notify = useNotify();

const activeTab = ref<'audit' | 'pdpa'>('audit');
const searchQuery = ref<string>('');
const pdpaSearch = ref<string>('');
const severityFilter = ref<string>('all');
const auditPagination = ref<{ page: number; rowsPerPage: number }>({ page: 1, rowsPerPage: 10 });
const pdpaPagination = ref<{ page: number; rowsPerPage: number }>({ page: 1, rowsPerPage: 10 });
const diffDialog = ref<boolean>(false);
const selectedLog = ref<AuditLogItem | null>(null);

const filteredPdpaRequests = computed<PdpaRequestItem[]>(() => {
  const q = pdpaSearch.value.trim().toLowerCase();
  if (!q) return store.pdpaRequests;
  return store.pdpaRequests.filter(
    (r) =>
      r.id.toLowerCase().includes(q) ||
      r.requester.toLowerCase().includes(q) ||
      r.rightType.toLowerCase().includes(q),
  );
});

const tabOptions = computed(() => [
  { label: t('audit.tabAudit'), value: 'audit' },
  { label: t('audit.tabPdpa'), value: 'pdpa' },
]);

const severityOptions = computed(() => [
  { label: t('audit.sevAll'), value: 'all' },
  { label: t('audit.sevAlert'), value: 'alert' },
  { label: t('audit.sevSuccess'), value: 'success' },
  { label: t('audit.sevNormal'), value: 'normal' },
]);

const filteredLogs = computed<AuditLogItem[]>(() => {
  const q = (searchQuery.value ?? '').trim().toLowerCase();
  return store.auditLogs.filter((log) => {
    const matchSev = severityFilter.value === 'all' || log.severity === severityFilter.value;
    const matchQ =
      !q ||
      log.actorName.toLowerCase().includes(q) ||
      log.activity.toLowerCase().includes(q) ||
      log.hospitalName.toLowerCase().includes(q);
    return matchSev && matchQ;
  });
});

const paginatedLogs = computed<AuditLogItem[]>(() => {
  const start = (auditPagination.value.page - 1) * auditPagination.value.rowsPerPage;
  return filteredLogs.value.slice(start, start + auditPagination.value.rowsPerPage);
});

const paginatedPdpaRequests = computed<PdpaRequestItem[]>(() => {
  const start = (pdpaPagination.value.page - 1) * pdpaPagination.value.rowsPerPage;
  return filteredPdpaRequests.value.slice(start, start + pdpaPagination.value.rowsPerPage);
});

const auditColumns = computed<QTableColumn<AuditLogItem>[]>(() => [
  { name: 'timestamp', label: t('audit.colTime'), field: 'timestamp', align: 'left' },
  { name: 'actor', label: t('audit.colActor'), field: 'actorName', align: 'left' },
  { name: 'hospital', label: t('audit.colHospital'), field: 'hospitalName', align: 'left' },
  { name: 'activity', label: t('audit.colActivity'), field: 'activity', align: 'left' },
  { name: 'detail', label: t('audit.colDetail'), field: 'id', align: 'center' },
]);

const pdpaColumns = computed<QTableColumn<PdpaRequestItem>[]>(() => [
  { name: 'id', label: t('audit.pdpaColId'), field: 'id', align: 'left' },
  { name: 'date', label: t('audit.pdpaColDate'), field: 'date', align: 'left' },
  { name: 'requester', label: t('audit.pdpaColRequester'), field: 'requester', align: 'left' },
  { name: 'rightType', label: t('audit.pdpaColRight'), field: 'rightType', align: 'left' },
  { name: 'status', label: t('audit.pdpaColStatus'), field: 'status', align: 'center' },
  { name: 'action', label: t('audit.pdpaColAction'), field: 'id', align: 'right' },
]);

const severityTone = (sev: AuditLogItem['severity']): 'fail' | 'pass' | 'info' => {
  if (sev === 'alert') return 'fail';
  if (sev === 'success') return 'pass';
  return 'info';
};

const openDiffModal = (log: AuditLogItem): void => {
  selectedLog.value = log;
  diffDialog.value = true;
};

const completeRequest = (reqId: string): void => {
  store.completePdpaRequest(reqId, auth.currentProfile.userName);
  notify.showSuccess(t('admin.savedToast'));
};

const exportAuditCsv = (): void => {
  const rows = filteredLogs.value.map((l) => [
    l.timestamp,
    l.actorName,
    l.roleLabel,
    l.hospitalName,
    l.activity,
    l.beforeVal,
    l.afterVal,
  ]);
  downloadCsv(
    'hospital-safety-audit-log.csv',
    ['Timestamp', 'Actor', 'Role', 'Hospital', 'Activity', 'Before', 'After'],
    rows,
  );
  notify.showSuccess(t('report.exportedCsvToast'));
};
</script>
