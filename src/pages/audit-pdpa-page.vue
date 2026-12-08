<template>
  <q-page class="hs-page-wrap">
    <section class="row items-center justify-between q-col-gutter-md q-mb-md hs-fade-up">
      <header class="col-12 col-md-auto">
        <h1 class="text-h6 text-weight-bold text-dark q-ma-none">{{ t('audit.title') }}</h1>
        <p class="text-caption text-grey-7 q-ma-none q-mt-xs">
          {{ t('app.pdpaFooter') }}
        </p>
      </header>
      <nav class="col-12 col-md-auto row items-center q-gutter-sm">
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
      <section class="row q-col-gutter-sm items-center q-mb-md">
        <q-input
          v-model="searchQuery"
          outlined
          dense
          clearable
          bg-color="white"
          class="col-12 col-md-7"
          :placeholder="t('common.search')"
          :rules="[optionalTextRule(100)]"
          hide-bottom-space
        >
          <template #prepend>
            <q-icon name="search" color="primary" />
          </template>
        </q-input>
        <q-select
          v-model="severityFilter"
          outlined
          dense
          emit-value
          map-options
          bg-color="white"
          class="col-12 col-md-5"
          :options="severityOptions"
          :label="t('common.filter')"
        />
      </section>

      <q-table
        flat
        :rows="filteredLogs"
        :columns="auditColumns"
        row-key="id"
        :pagination="{ rowsPerPage: 12 }"
        :no-data-label="t('common.noData')"
        wrap-cells
      >
        <template #body-cell-actor="props">
          <q-td :props="props">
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
          <q-td :props="props">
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
      </q-table>
    </q-card>

    <section v-else class="q-gutter-md hs-fade-up hs-stagger-1">
      <q-card flat class="hs-surface-card q-pa-md">
        <header class="row items-center justify-between q-mb-sm">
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
        <h2 class="text-subtitle1 text-weight-bold text-dark q-ma-none q-mb-md">
          {{ t('audit.pdpaRequestTitle') }}
        </h2>
        <q-table
          flat
          :rows="store.pdpaRequests"
          :columns="pdpaColumns"
          row-key="id"
          :pagination="{ rowsPerPage: 8 }"
          wrap-cells
        >
          <template #body-cell-status="props">
            <q-td :props="props">
              <status-badge
                :tone="(props.row as PdpaRequestItem).status === 'completed' ? 'pass' : 'warn'"
                :label="
                  (props.row as PdpaRequestItem).status === 'completed' ? 'เสร็จสิ้น' : 'รอดำเนินการ'
                "
              />
            </q-td>
          </template>
          <template #body-cell-action="props">
            <q-td :props="props">
              <q-btn
                v-if="(props.row as PdpaRequestItem).status === 'open'"
                unelevated
                dense
                no-caps
                rounded
                color="primary"
                icon="check"
                label="ดำเนินการเสร็จสิ้น"
                @click="completeRequest((props.row as PdpaRequestItem).id)"
              />
              <span v-else class="text-caption text-grey-6">—</span>
            </q-td>
          </template>
        </q-table>
      </q-card>
    </section>

    <q-dialog v-model="diffDialog">
      <q-card
        v-if="selectedLog"
        class="hs-surface-card"
        style="min-width: 340px; max-width: 520px; width: 100%"
      >
        <q-card-section class="row items-center justify-between">
          <span class="text-subtitle1 text-weight-bold text-primary">{{
            t('audit.colDetail')
          }}</span>
          <q-btn flat round dense icon="close" @click="diffDialog = false" />
        </q-card-section>
        <q-separator />
        <q-card-section class="q-gutter-sm">
          <p class="text-body2 text-weight-bold q-ma-none">{{ selectedLog.activity }}</p>
          <p class="text-caption text-grey-7 q-ma-none">
            {{ selectedLog.timestamp }} · {{ selectedLog.actorName }} ({{
              selectedLog.hospitalName
            }})
          </p>
          <q-banner rounded class="bg-red-1 text-red-9">
            <strong>ค่าเดิม (Before):</strong> {{ selectedLog.beforeVal }}
          </q-banner>
          <q-banner rounded class="bg-green-1 text-primary">
            <strong>ค่าใหม่ (After):</strong> {{ selectedLog.afterVal }}
          </q-banner>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn
            flat
            no-caps
            color="primary"
            :label="t('common.close')"
            @click="diffDialog = false"
          />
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
import { useAuthRoleStore } from '@/stores/auth-role.store';
import { useSafetyDemoStore } from '@/stores/safety-demo.store';
import { useValidation } from '@/composables/use-validation';
import { useExport } from '@/composables/use-export';
import { useNotify } from '@/composables/use-notify';
import type { AuditLogItem, PdpaRequestItem } from '@/types/domain.types';

const { t } = useI18n();
const auth = useAuthRoleStore();
const store = useSafetyDemoStore();
const { optionalTextRule } = useValidation();
const { downloadCsv } = useExport();
const notify = useNotify();

const activeTab = ref<'audit' | 'pdpa'>('audit');
const searchQuery = ref<string>('');
const severityFilter = ref<string>('all');
const diffDialog = ref<boolean>(false);
const selectedLog = ref<AuditLogItem | null>(null);

const tabOptions = computed(() => [
  { label: t('audit.tabAudit'), value: 'audit' },
  { label: t('audit.tabPdpa'), value: 'pdpa' },
]);

const severityOptions = [
  { label: 'ทุกระดับเหตุการณ์', value: 'all' },
  { label: 'แจ้งเตือน / จุดสีแดง', value: 'alert' },
  { label: 'อนุมัติ / สำเร็จ', value: 'success' },
  { label: 'ทั่วไป', value: 'normal' },
];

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

const auditColumns = computed<QTableColumn<AuditLogItem>[]>(() => [
  { name: 'timestamp', label: t('audit.colTime'), field: 'timestamp', align: 'left' },
  { name: 'actor', label: t('audit.colActor'), field: 'actorName', align: 'left' },
  { name: 'hospital', label: t('audit.colHospital'), field: 'hospitalName', align: 'left' },
  { name: 'activity', label: t('audit.colActivity'), field: 'activity', align: 'left' },
  { name: 'detail', label: t('audit.colDetail'), field: 'id', align: 'center' },
]);

const pdpaColumns: QTableColumn<PdpaRequestItem>[] = [
  { name: 'id', label: 'รหัสคำขอ', field: 'id', align: 'left' },
  { name: 'date', label: 'วันที่ยื่นคำขอ', field: 'date', align: 'left' },
  { name: 'requester', label: 'ผู้ยื่นคำขอ', field: 'requester', align: 'left' },
  { name: 'rightType', label: 'ประเภทสิทธิ (PDPA ม.30–36)', field: 'rightType', align: 'left' },
  { name: 'status', label: 'สถานะ', field: 'status', align: 'center' },
  { name: 'action', label: 'ดำเนินการ', field: 'id', align: 'right' },
];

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
