<template>
  <q-page class="hs-page-canvas">
    <section class="hs-page-inner">
      <header class="row items-center justify-between q-mb-md q-gutter-y-sm hs-fade-section">
        <h1 class="text-h5 text-weight-bold text-primary q-ma-none">
          {{ t('dashboard.title') }}
        </h1>
        <section class="row items-center q-gutter-sm">
          <q-btn
            v-if="authStore.roleId === 'inspector'"
            no-caps
            unelevated
            icon="add_circle_outline"
            :label="t('dashboard.openSession')"
            class="hs-btn-primary q-px-md"
            to="/sessions"
          />
          <q-btn
            v-if="authStore.roleId === 'executive'"
            no-caps
            unelevated
            icon="folder_open"
            :label="t('nav.archive')"
            class="hs-btn-primary q-px-md"
            to="/archive"
          />
        </section>
      </header>

      <q-card flat class="hs-hero-banner q-pa-lg q-mb-md hs-fade-section hs-stagger-1">
        <section class="hs-hero-row">
          <article class="hs-hero-copy">
            <section class="row items-center q-gutter-sm q-mb-sm">
              <span
                class="row items-center q-gutter-x-xs q-px-md q-py-xs text-caption text-weight-bold"
                style="
                  border-radius: 999px;
                  background: rgba(255, 255, 255, 0.14);
                  border: 1px solid rgba(216, 243, 220, 0.28);
                  color: #f0faf4;
                "
              >
                <q-icon name="local_hospital" size="15px" style="color: #95d5b2" />
                <span
                  >{{ currentHospital.name }} · {{ currentHospital.beds }}
                  {{ t('common.beds') }}</span
                >
              </span>
              <span
                class="q-px-md q-py-xs text-caption text-weight-bold hs-tabular"
                style="
                  border-radius: 999px;
                  background: rgba(255, 255, 255, 0.12);
                  border: 1px solid rgba(216, 243, 220, 0.22);
                  color: #d8f3dc;
                "
              >
                {{ demoStore.activeSession.id }}
              </span>
            </section>
            <h2 class="text-h5 text-weight-bold q-my-xs text-white" style="line-height: 1.3">
              {{ t('dashboard.heroTitle') }}
            </h2>
            <p class="text-body2 q-mb-none" style="color: #d8f3dc">
              {{
                t('dashboard.heroDesc', {
                  redCount: openDefects.length,
                  approvedCount: approvedSessions.length,
                })
              }}
            </p>
          </article>
          <section class="hs-hero-actions">
            <q-btn
              v-if="authStore.roleId === 'inspector'"
              no-caps
              unelevated
              color="white"
              text-color="primary"
              icon="fact_check"
              :label="t('dashboard.enterChecklist')"
              class="text-weight-bold q-px-md hs-nowrap"
              style="border-radius: 12px; min-height: 42px"
              to="/checklist"
            />
            <q-btn
              v-if="authStore.roleId !== 'admin'"
              no-caps
              outline
              color="white"
              icon="table_chart"
              :label="t('dashboard.viewReport')"
              class="q-px-md hs-nowrap"
              style="border-radius: 12px; min-height: 42px; background: rgba(255, 255, 255, 0.08)"
              to="/report"
            />
          </section>
        </section>
      </q-card>

      <section class="hs-context-bar q-mb-md hs-fade-section hs-stagger-2">
        <section class="hs-context-left">
          <q-select
            v-model="selectedBuilding"
            :options="buildingOptions"
            emit-value
            map-options
            outlined
            dense
            rounded
            hide-bottom-space
            dropdown-icon="expand_more"
            bg-color="white"
            class="hs-context-select"
            :aria-label="t('dashboard.allBuildings')"
          >
            <template #prepend>
              <q-icon name="apartment" color="primary" size="18px" />
            </template>
          </q-select>

          <span class="hs-context-divider" />

          <span class="hs-meta-pill">
            <q-icon name="calendar_today" size="15px" />
            <span>{{ t('dashboard.fiscalYear') }}</span>
          </span>

          <span class="hs-meta-pill hs-meta-pill-live">
            <span class="hs-live-dot" />
            <span>{{ t('dashboard.latestRound') }}</span>
          </span>
        </section>

        <section class="hs-context-callout">
          <span class="hs-context-callout-icon">
            <q-icon name="water_drop" size="15px" />
          </span>
          <span class="hs-tabular">
            {{
              locale === 'en-US'
                ? currentHospital.buildingType === 'A'
                  ? 'Effluent: Type A (BOD ≤ 20, TSS ≤ 30)'
                  : 'Effluent: Type B (BOD ≤ 30, TSS ≤ 40)'
                : currentHospital.wastewaterNote
            }}
          </span>
          <q-tooltip class="bg-primary text-white text-caption">
            {{ t('dashboard.wastewaterLawTooltip') }}
          </q-tooltip>
        </section>
      </section>

      <section class="row q-col-gutter-md q-mb-md hs-fade-section hs-stagger-2">
        <article class="col-6 col-md-3">
          <kpi-card
            :title="t('dashboard.kpiPassRate')"
            :value="`${passRate}%`"
            :caption="t('dashboard.kpiPassTrend')"
            icon="verified_user"
            icon-bg="#d8f3dc"
            icon-color="#1b4332"
            :tooltip="`${passedCount} / ${evaluatedCount}`"
          >
            <template #footer>
              <q-circular-progress
                :value="passRate"
                size="34px"
                :thickness="0.22"
                color="primary"
                track-color="green-1"
              />
            </template>
          </kpi-card>
        </article>

        <article class="col-6 col-md-3">
          <kpi-card
            :title="t('dashboard.kpiRedAlerts')"
            :value="`${openDefects.length} ${t('dashboard.itemsUnit')}`"
            :caption="t('dashboard.kpiManageRed')"
            icon="warning"
            icon-bg="#dc2626"
            icon-color="#ffffff"
            danger
            :clickable="
              authStore.roleId === 'inspector' ||
              authStore.roleId === 'hospital' ||
              authStore.roleId === 'executive'
            "
            @click="goToDefects"
          />
        </article>

        <article class="col-6 col-md-3">
          <kpi-card
            :title="t('dashboard.kpiFixProgress')"
            :value="`${fixedOrProgressCount} / ${hospitalDefects.length}`"
            :caption="`${fixPercent}%`"
            icon="build"
            icon-bg="#fef3c7"
            icon-color="#b45309"
          >
            <template #footer>
              <section
                class="hs-meter-track hs-meter-track-sm"
                role="progressbar"
                :aria-valuenow="fixPercent"
                aria-valuemin="0"
                aria-valuemax="100"
              >
                <span
                  :class="[
                    'hs-meter-fill',
                    fixPercent >= 80 ? 'hs-meter-fill-full' : 'hs-meter-fill-amber',
                  ]"
                  :style="{ width: `${Math.max(fixPercent, 6)}%`, display: 'block' }"
                />
              </section>
            </template>
          </kpi-card>
        </article>

        <article class="col-6 col-md-3">
          <kpi-card
            :title="t('dashboard.kpiApproved')"
            :value="`${approvedSessions.length} ${t('dashboard.reportsUnit')}`"
            :caption="t('dashboard.kpiPendingApproval', { count: pendingSessions.length })"
            icon="description"
            icon-bg="#d8f3dc"
            icon-color="#1b4332"
            :clickable="
              authStore.roleId === 'executive' ||
              authStore.roleId === 'inspector' ||
              authStore.roleId === 'hospital' ||
              authStore.roleId === 'approver'
            "
            @click="goToArchive"
          />
        </article>
      </section>

      <section class="row q-col-gutter-md q-mb-md hs-fade-section hs-stagger-3">
        <article class="col-12 col-md-7">
          <q-card flat class="hs-card q-pa-lg full-height">
            <header class="row items-center justify-between q-mb-md" style="gap: 12px">
              <section class="row items-center no-wrap" style="gap: 12px">
                <span class="hs-section-jewel" aria-hidden="true">
                  <q-icon name="analytics" size="20px" />
                </span>
                <section class="column">
                  <span class="text-subtitle1 text-weight-bold text-primary">
                    {{ t('dashboard.chartTitle') }}
                  </span>
                  <span class="text-caption text-grey-7">{{ t('dashboard.chartSub') }}</span>
                </section>
              </section>
              <q-btn
                v-if="authStore.roleId === 'inspector'"
                flat
                dense
                no-caps
                icon="open_in_new"
                class="hs-btn-outline q-px-md text-caption"
                :label="t('dashboard.openForm')"
                to="/checklist"
              />
            </header>

            <section class="column" style="gap: 11px">
              <article v-for="(cat, idx) in categoryStats" :key="cat.id" class="hs-cat-row">
                <header class="row items-center justify-between q-mb-sm" style="gap: 8px">
                  <span
                    class="text-body2 text-weight-bold text-primary row items-center"
                    style="gap: 9px; min-width: 0; flex: 1 1 190px"
                  >
                    <span
                      :class="[
                        'hs-cat-icon-badge',
                        cat.failCount > 0 ? 'hs-cat-icon-badge-fail' : '',
                      ]"
                      aria-hidden="true"
                    >
                      <q-icon :name="cat.icon" size="15px" />
                    </span>
                    <span style="min-width: 0">{{
                      locale === 'en-US' ? cat.labelEn : cat.labelTh
                    }}</span>
                  </span>
                  <section class="row items-center no-wrap" style="gap: 6px">
                    <span class="hs-meter-pill-pass hs-tabular">
                      <q-icon
                        v-if="cat.failCount === 0"
                        name="check_circle"
                        size="14px"
                        color="positive"
                      />
                      <span>{{ t('dashboard.passLabel') }} {{ cat.passPct }}%</span>
                    </span>
                    <span v-if="cat.failCount > 0" class="hs-meter-pill-fail hs-tabular">
                      <span class="hs-filter-dot hs-dot-fail" aria-hidden="true" />
                      <span>{{ t('dashboard.failLabel') }} {{ cat.failCount }}</span>
                    </span>
                  </section>
                </header>
                <section
                  :class="['hs-meter-track', cat.failCount > 0 ? 'hs-meter-track-risk' : '']"
                  role="progressbar"
                  :aria-valuenow="cat.passPct"
                  aria-valuemin="0"
                  aria-valuemax="100"
                >
                  <span
                    :class="['hs-meter-fill', cat.failCount === 0 ? 'hs-meter-fill-full' : '']"
                    :style="{
                      width: `${cat.passPct}%`,
                      display: 'block',
                      animationDelay: `${idx * 65}ms`,
                    }"
                  />
                </section>
              </article>
            </section>
          </q-card>
        </article>

        <article class="col-12 col-md-5">
          <q-card flat class="hs-card q-pa-lg full-height">
            <header class="row items-center no-wrap q-mb-md" style="gap: 12px">
              <span class="hs-section-jewel hs-section-jewel-danger" aria-hidden="true">
                <q-icon name="domain_verification" size="20px" />
              </span>
              <section class="column">
                <p class="text-subtitle1 text-weight-bold text-primary q-ma-none">
                  {{ t('dashboard.buildingRiskTitle') }}
                </p>
                <span class="text-caption text-grey-7">{{ t('dashboard.buildingRiskSub') }}</span>
              </section>
            </header>
            <section class="column" style="gap: 10px">
              <article
                v-for="b in buildingRiskSummary"
                :key="b.building"
                :class="['hs-risk-tile', b.items.length === 0 ? 'hs-risk-tile-safe' : '']"
              >
                <header class="row items-center justify-between q-mb-xs" style="gap: 8px">
                  <span class="text-body2 text-weight-bold text-primary">{{ b.building }}</span>
                  <status-badge
                    :tone="b.items.length > 0 ? 'fail' : 'pass'"
                    :label="`${b.items.length} ${t('dashboard.pointsUnit')}`"
                  />
                </header>
                <section v-if="b.items.length > 0" class="row wrap q-pt-xs" style="gap: 6px">
                  <button
                    v-for="it in b.items"
                    :key="it.id"
                    type="button"
                    class="hs-defect-tag hs-defect-tag-btn hs-tabular"
                    @click="openDefectDetail(it.id)"
                  >
                    {{ it.code }} ({{ it.measuredText }})
                  </button>
                </section>
              </article>
            </section>
          </q-card>
        </article>
      </section>

      <q-card flat class="hs-card hs-fade-section hs-stagger-4">
        <q-card-section class="row items-center justify-between" style="gap: 12px">
          <section class="row items-center no-wrap" style="gap: 12px">
            <span class="hs-section-jewel hs-section-jewel-danger" aria-hidden="true">
              <q-icon name="priority_high" size="20px" />
            </span>
            <section class="column">
              <span class="text-subtitle1 text-weight-bold text-negative">
                {{ t('dashboard.topRedTitle') }}
              </span>
              <span class="text-caption text-grey-7">{{ t('dashboard.topRedSub') }}</span>
            </section>
          </section>
          <q-btn
            v-if="authStore.roleId === 'inspector' || authStore.roleId === 'hospital'"
            flat
            dense
            no-caps
            icon-right="arrow_forward"
            class="hs-btn-outline q-px-md text-caption"
            :label="t('dashboard.viewAllRed', { count: hospitalDefects.length })"
            to="/defects"
          />
        </q-card-section>

        <q-card-section class="q-px-md q-pt-none q-pb-sm">
          <table-toolbar
            v-model="defectSearch"
            :total-count="filteredTopDefects.length"
            @update:model-value="defectPagination.page = 1"
          />
        </q-card-section>

        <q-table
          v-if="$q.screen.gt.xs"
          v-model:pagination="defectPagination"
          flat
          wrap-cells
          :rows="filteredTopDefects"
          :columns="defectColumns"
          row-key="id"
          class="hs-table"
        >
          <template #body-cell-point="props">
            <q-td :props="props">
              <span class="text-weight-bold text-primary block">{{ props.row.title }}</span>
              <span class="text-caption text-grey-7">
                {{ props.row.code }} · {{ props.row.categoryLabel }}
              </span>
            </q-td>
          </template>
          <template #body-cell-measured="props">
            <q-td :props="props" class="text-negative text-weight-bold hs-tabular hs-nowrap">
              {{ props.row.measuredText }}
            </q-td>
          </template>
          <template #body-cell-criteria="props">
            <q-td :props="props">
              <span class="text-weight-medium block hs-nowrap">{{ props.row.criteriaText }}</span>
              <span class="text-caption text-grey-7">{{ props.row.lawRef }}</span>
            </q-td>
          </template>
          <template #body-cell-status="props">
            <q-td :props="props" class="hs-nowrap">
              <status-badge
                :tone="defectTone(props.row.status)"
                :label="defectStatusLabel(props.row.status)"
              />
            </q-td>
          </template>
          <template #body-cell-action="props">
            <q-td :props="props" class="hs-nowrap">
              <q-btn
                flat
                round
                dense
                icon="visibility"
                color="primary"
                :aria-label="t('common.view')"
                @click="openDefectDetail(props.row.id)"
              >
                <q-tooltip class="bg-primary text-white text-caption">
                  {{ t('common.view') }}
                </q-tooltip>
              </q-btn>
            </q-td>
          </template>
          <template #bottom>
            <table-pagination
              v-model:page="defectPagination.page"
              v-model:rows-per-page="defectPagination.rowsPerPage"
              :total-rows="filteredTopDefects.length"
            />
          </template>
        </q-table>

        <section v-else class="q-px-sm q-pb-md">
          <section class="hs-mobile-card-list">
            <article
              v-for="row in paginatedTopDefects"
              :key="row.id"
              class="hs-mobile-row-card hs-mobile-row-card-danger"
            >
              <header class="hs-mobile-row-head">
                <section class="column" style="min-width: 0">
                  <span class="text-caption text-weight-bold text-negative hs-tabular">
                    {{ row.code }} · {{ row.building }}
                  </span>
                  <span class="text-body2 text-weight-bold text-primary">{{ row.title }}</span>
                  <span class="text-caption text-grey-7">{{ row.categoryLabel }}</span>
                </section>
                <status-badge
                  :tone="defectTone(row.status)"
                  :label="defectStatusLabel(row.status)"
                />
              </header>

              <section class="hs-mobile-meta-grid">
                <section class="hs-mobile-meta-item">
                  <span class="hs-mobile-meta-label">{{ t('dashboard.colMeasured') }}</span>
                  <span class="hs-mobile-meta-val text-negative hs-tabular">
                    {{ row.measuredText }}
                  </span>
                </section>
                <section class="hs-mobile-meta-item">
                  <span class="hs-mobile-meta-label">{{ t('dashboard.colCriteria') }}</span>
                  <span class="hs-mobile-meta-val hs-tabular">{{ row.criteriaText }}</span>
                </section>
                <section class="hs-mobile-meta-item hs-mobile-meta-span-2">
                  <span class="text-caption text-grey-7">{{ row.lawRef }}</span>
                </section>
              </section>

              <footer class="hs-mobile-row-actions">
                <q-btn
                  flat
                  dense
                  no-caps
                  icon="visibility"
                  :label="t('common.view')"
                  class="hs-btn-outline q-px-md text-caption"
                  @click="openDefectDetail(row.id)"
                />
              </footer>
            </article>
          </section>

          <table-pagination
            v-model:page="defectPagination.page"
            v-model:rows-per-page="defectPagination.rowsPerPage"
            :total-rows="filteredTopDefects.length"
          />
        </section>
      </q-card>
    </section>
  </q-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import type { QTableColumn } from 'quasar';
import { INSPECTION_CATEGORIES } from '@/constants/mock-seed';
import { useAuthRoleStore } from '@/stores/auth-role.store';
import { useSafetyDemoStore } from '@/stores/safety-demo.store';
import KpiCard from '@/components/base/kpi-card.vue';
import StatusBadge from '@/components/base/status-badge.vue';
import TableToolbar from '@/components/base/table-toolbar.vue';
import TablePagination from '@/components/base/table-pagination.vue';
import type { DefectStatus } from '@/types/domain.types';

const router = useRouter();
const { t, locale } = useI18n();
const authStore = useAuthRoleStore();
const demoStore = useSafetyDemoStore();

const selectedBuilding = ref<string>('all');
const defectSearch = ref<string>('');
const defectPagination = ref<{ page: number; rowsPerPage: number }>({ page: 1, rowsPerPage: 5 });

const currentHospital = computed(() => demoStore.getHospitalById(authStore.hospitalId));

const buildingOptions = computed(() => [
  { label: t('dashboard.allBuildings'), value: 'all' },
  ...currentHospital.value.buildings.map((b) => ({ label: b, value: b })),
]);

const hospitalChecklist = computed(() =>
  demoStore.checklist.filter(
    (c) =>
      c.hospitalId === authStore.hospitalId &&
      (selectedBuilding.value === 'all' || c.building === selectedBuilding.value),
  ),
);

const evaluatedCount = computed<number>(
  () => hospitalChecklist.value.filter((c) => c.status === 'pass' || c.status === 'fail').length,
);

const passedCount = computed<number>(
  () => hospitalChecklist.value.filter((c) => c.status === 'pass').length,
);

const passRate = computed<number>(() => {
  if (evaluatedCount.value === 0) return 100;
  return Number(((passedCount.value / evaluatedCount.value) * 100).toFixed(1));
});

const hospitalDefects = computed(() =>
  demoStore.defects.filter(
    (d) =>
      d.hospitalId === authStore.hospitalId &&
      (selectedBuilding.value === 'all' || d.building === selectedBuilding.value),
  ),
);

const openDefects = computed(() => hospitalDefects.value.filter((d) => d.status !== 'closed'));

const fixedOrProgressCount = computed<number>(
  () =>
    hospitalDefects.value.filter(
      (d) => d.status === 'fixed-pending-verify' || d.status === 'closed',
    ).length,
);

const fixPercent = computed<number>(() => {
  if (hospitalDefects.value.length === 0) return 100;
  return Math.round((fixedOrProgressCount.value / hospitalDefects.value.length) * 100);
});

const approvedSessions = computed(() => demoStore.sessions.filter((s) => s.status === 'approved'));

const pendingSessions = computed(() =>
  demoStore.sessions.filter((s) => s.status === 'pending-approval'),
);

const categoryStats = computed(() =>
  INSPECTION_CATEGORIES.map((cat) => {
    const items = hospitalChecklist.value.filter(
      (c) => c.categoryId === cat.id && (c.status === 'pass' || c.status === 'fail'),
    );
    const passCount = items.filter((c) => c.status === 'pass').length;
    const failCount = items.filter((c) => c.status === 'fail').length;
    const passPct = items.length === 0 ? 100 : Math.round((passCount / items.length) * 100);
    return { ...cat, passPct, failCount };
  }),
);

const buildingRiskSummary = computed(() =>
  currentHospital.value.buildings.map((building) => ({
    building,
    items: openDefects.value.filter((d) => d.building === building),
  })),
);

const filteredTopDefects = computed(() => {
  const q = defectSearch.value.trim().toLowerCase();
  if (!q) return hospitalDefects.value;
  return hospitalDefects.value.filter(
    (d) =>
      d.code.toLowerCase().includes(q) ||
      d.title.toLowerCase().includes(q) ||
      d.categoryLabel.toLowerCase().includes(q) ||
      d.building.toLowerCase().includes(q),
  );
});

const paginatedTopDefects = computed(() => {
  const start = (defectPagination.value.page - 1) * defectPagination.value.rowsPerPage;
  return filteredTopDefects.value.slice(start, start + defectPagination.value.rowsPerPage);
});

const defectColumns = computed<QTableColumn[]>(() => [
  { name: 'point', label: t('dashboard.colPoint'), field: 'title', align: 'left' },
  { name: 'measured', label: t('dashboard.colMeasured'), field: 'measuredText', align: 'left' },
  { name: 'criteria', label: t('dashboard.colCriteria'), field: 'criteriaText', align: 'left' },
  { name: 'status', label: t('dashboard.colStatus'), field: 'status', align: 'center' },
  { name: 'action', label: t('dashboard.colAction'), field: 'id', align: 'center' },
]);

const defectTone = (status: DefectStatus): 'fail' | 'warn' | 'info' | 'pass' => {
  if (status === 'pending') return 'fail';
  if (status === 'in-progress') return 'warn';
  if (status === 'fixed-pending-verify') return 'info';
  return 'pass';
};

const defectStatusLabel = (status: DefectStatus): string => {
  if (status === 'pending') return t('defects.pending');
  if (status === 'in-progress') return t('defects.inProgress');
  if (status === 'fixed-pending-verify') return t('defects.fixedPendingVerify');
  return t('defects.closed');
};

const goToDefects = async (): Promise<void> => {
  await router.push('/defects');
};

const goToArchive = async (): Promise<void> => {
  await router.push('/archive');
};

const openDefectDetail = async (defectId?: string): Promise<void> => {
  if (
    authStore.roleId === 'inspector' ||
    authStore.roleId === 'hospital' ||
    authStore.roleId === 'executive'
  ) {
    await router.push(defectId ? { path: '/defects', query: { focus: defectId } } : '/defects');
    return;
  }
  if (authStore.roleId === 'approver') {
    await router.push('/approval');
    return;
  }
  await router.push('/audit');
};
</script>
