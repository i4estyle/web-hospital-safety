<template>
  <q-page class="hs-page-canvas">
    <section class="hs-page-inner">
      <header class="row items-center justify-between q-mb-sm q-gutter-y-sm hs-fade-section">
        <section class="column">
          <h1 class="text-h5 text-weight-bold text-primary q-ma-none">
            {{ t('equipment.title') }}
          </h1>
          <section
            v-if="$q.screen.gt.xs"
            class="row items-center q-gutter-xs q-mt-xs text-caption text-grey-7"
          >
            <span>{{ t('equipment.step1') }}</span>
            <q-icon name="chevron_right" size="14px" />
            <q-chip dense color="green-1" text-color="primary" class="text-weight-bold">
              {{ t('equipment.step2') }}
            </q-chip>
            <q-icon name="chevron_right" size="14px" />
            <span>{{ t('equipment.step3') }}</span>
            <q-icon name="chevron_right" size="14px" />
            <span>{{ t('equipment.step4') }}</span>
          </section>
        </section>

        <q-btn
          v-if="authStore.roleId === 'inspector'"
          no-caps
          unelevated
          icon-right="arrow_forward"
          :label="t('equipment.saveAndContinue')"
          class="hs-btn-primary q-px-md"
          to="/checklist"
        />
      </header>

      <section class="row q-col-gutter-md q-my-md hs-fade-section hs-stagger-1">
        <article class="col-6 col-md-3">
          <kpi-card
            :title="t('equipment.kpiRegistered')"
            :value="`${baselineCount} ${t('equipment.unitMachine')}`"
            icon="inventory_2"
            icon-bg="#eef7f1"
            icon-color="#1b4332"
          />
        </article>
        <article class="col-6 col-md-3">
          <kpi-card
            :title="t('equipment.kpiActual')"
            :value="`${activeCount} ${t('equipment.unitMachine')}`"
            :caption="deltaText"
            icon="fact_check"
            icon-bg="#d8f3dc"
            icon-color="#1b4332"
          />
        </article>
        <article class="col-6 col-md-3">
          <kpi-card
            :title="t('equipment.kpiAdded')"
            :value="`${addedCount} ${t('equipment.unitItem')}`"
            icon="add_circle"
            icon-bg="#dcfce7"
            icon-color="#15803d"
          />
        </article>
        <article class="col-6 col-md-3">
          <kpi-card
            :title="t('equipment.kpiRemoved')"
            :value="`${removedCount} ${t('equipment.unitItem')}`"
            icon="history"
            icon-bg="#f1f5f9"
            icon-color="#475569"
          />
        </article>
      </section>

      <q-card flat class="hs-card hs-action-bar q-mb-md hs-fade-section hs-stagger-2">
        <section class="hs-filter-group hs-filter-rail">
          <button
            v-for="cat in categoryFilterList"
            :key="cat"
            type="button"
            :class="['hs-filter-pill', selectedCategory === cat ? 'hs-filter-pill-active' : '']"
            @click="selectedCategory = cat"
          >
            {{ cat === 'all' ? t('equipment.allCategory') : formatCategoryLabel(cat) }}
          </button>
        </section>

        <section class="hs-align-end-md hs-mobile-stack-1col">
          <q-btn
            flat
            no-caps
            icon="upload_file"
            :label="t('equipment.importCsvBtn')"
            class="hs-btn-outline q-px-md text-caption hs-nowrap"
            style="min-height: 38px"
            @click="onImportCsv"
          />
          <q-btn
            v-if="authStore.roleId === 'inspector'"
            no-caps
            unelevated
            icon="add_circle"
            :label="t('equipment.addEquipmentBtn')"
            class="hs-btn-primary q-px-md text-caption hs-nowrap"
            style="min-height: 38px"
            @click="openAddDialog"
          />
        </section>
      </q-card>

      <q-card v-if="$q.screen.gt.xs" flat class="hs-card q-pa-md hs-fade-section hs-stagger-3">
        <table-toolbar
          v-model="searchQuery"
          :total-count="filteredEquipment.length"
          @update:model-value="eqPagination.page = 1"
        />
        <q-table
          v-model:pagination="eqPagination"
          flat
          wrap-cells
          :rows="filteredEquipment"
          :columns="columns"
          row-key="id"
          class="hs-table"
        >
          <template #body-cell-code="props">
            <q-td :props="props" class="text-weight-bold text-primary hs-tabular hs-nowrap">
              {{ props.row.code }}
            </q-td>
          </template>
          <template #body-cell-assetNo="props">
            <q-td :props="props" class="hs-tabular hs-nowrap">
              {{ props.row.assetNo }}
            </q-td>
          </template>
          <template #body-cell-lastCalibrated="props">
            <q-td :props="props" class="hs-nowrap">
              {{ props.row.lastCalibrated }}
            </q-td>
          </template>
          <template #body-cell-name="props">
            <q-td :props="props">
              <span class="text-weight-medium">{{ props.row.name }}</span>
              <q-badge
                v-if="props.row.addedOnSite"
                color="green-1"
                text-color="positive"
                class="q-ml-xs text-weight-bold"
              >
                {{ t('equipment.newTag') }}
              </q-badge>
            </q-td>
          </template>
          <template #body-cell-status="props">
            <q-td :props="props">
              <status-badge
                :tone="statusTone(props.row.status)"
                :label="statusLabel(props.row)"
                :tooltip="props.row.removeNote"
              />
            </q-td>
          </template>
          <template #body-cell-action="props">
            <q-td :props="props">
              <q-btn
                v-if="props.row.status !== 'removed' && authStore.roleId === 'inspector'"
                flat
                round
                dense
                icon="remove_circle_outline"
                color="negative"
                @click="openRemoveDialog(props.row)"
              >
                <q-tooltip class="bg-negative text-white text-caption">
                  {{ t('equipment.removeModalTitle') }}
                </q-tooltip>
              </q-btn>
              <q-btn
                v-if="props.row.status === 'removed' && authStore.roleId === 'inspector'"
                flat
                round
                dense
                icon="restore"
                color="primary"
                @click="onRestore(props.row)"
              >
                <q-tooltip class="bg-primary text-white text-caption">
                  {{ t('equipment.restoreBtn') }}
                </q-tooltip>
              </q-btn>
            </q-td>
          </template>
          <template #bottom>
            <table-pagination
              v-model:page="eqPagination.page"
              v-model:rows-per-page="eqPagination.rowsPerPage"
              :total-rows="filteredEquipment.length"
            />
          </template>
        </q-table>
      </q-card>

      <section v-else class="hs-fade-section hs-stagger-3">
        <q-card flat class="hs-card q-pa-sm q-mb-sm">
          <table-toolbar
            v-model="searchQuery"
            :total-count="filteredEquipment.length"
            @update:model-value="eqPagination.page = 1"
          />
        </q-card>
        <section class="hs-mobile-card-list">
          <article v-for="item in paginatedEquipment" :key="item.id" class="hs-mobile-row-card">
            <header class="hs-mobile-row-head">
              <section class="column" style="min-width: 0">
                <span class="text-caption text-weight-bold text-primary hs-tabular">
                  {{ item.code }} · {{ item.assetNo }}
                </span>
                <span class="text-body2 text-weight-bold text-primary">
                  {{ item.name }}
                  <q-badge
                    v-if="item.addedOnSite"
                    color="green-1"
                    text-color="positive"
                    class="q-ml-xs text-weight-bold"
                  >
                    {{ t('equipment.newTag') }}
                  </q-badge>
                </span>
              </section>
              <status-badge :tone="statusTone(item.status)" :label="statusLabel(item)" />
            </header>
            <section class="hs-mobile-meta-grid">
              <section class="hs-mobile-meta-item">
                <span class="hs-mobile-meta-label">{{ t('equipment.colLocation') }}</span>
                <span class="hs-mobile-meta-val">{{ item.location }}</span>
              </section>
              <section class="hs-mobile-meta-item">
                <span class="hs-mobile-meta-label">{{ t('equipment.colCalibration') }}</span>
                <span class="hs-mobile-meta-val hs-tabular">{{ item.lastCalibrated }}</span>
              </section>
            </section>
            <footer v-if="authStore.roleId === 'inspector'" class="hs-mobile-row-actions">
              <q-btn
                v-if="item.status !== 'removed'"
                flat
                dense
                no-caps
                icon="remove_circle_outline"
                color="negative"
                :label="t('equipment.removeModalTitle')"
                class="hs-btn-outline q-px-sm text-caption"
                @click="openRemoveDialog(item)"
              />
              <q-btn
                v-else
                flat
                dense
                no-caps
                icon="restore"
                color="primary"
                :label="t('equipment.restoreBtn')"
                class="hs-btn-outline q-px-sm text-caption"
                @click="onRestore(item)"
              />
            </footer>
          </article>
        </section>
        <table-pagination
          v-model:page="eqPagination.page"
          v-model:rows-per-page="eqPagination.rowsPerPage"
          :total-rows="filteredEquipment.length"
        />
      </section>
    </section>

    <q-dialog v-model="addDialog" persistent>
      <q-card>
        <q-card-section class="row items-center justify-between no-wrap">
          <span class="hs-dialog-title">
            {{ t('equipment.addModalTitle') }}
          </span>
          <q-btn v-close-popup flat round dense icon="close" aria-label="Close dialog" />
        </q-card-section>
        <q-form ref="addFormRef" @submit.prevent="onAddConfirm">
          <q-card-section class="column" style="gap: 14px">
            <q-input
              v-model="draftCode"
              outlined
              dense
              hide-bottom-space
              :label="t('equipment.colCode')"
              :rules="[uniqueCodeRule(existingCodes)]"
            />
            <q-input
              v-model="draftAssetNo"
              outlined
              dense
              hide-bottom-space
              :label="t('equipment.colAssetNo')"
              :rules="[requiredTextRule(4, 32)]"
            />
            <q-select
              v-model="draftCategory"
              :options="EQUIPMENT_CATEGORIES"
              outlined
              dense
              hide-bottom-space
              :label="t('criteria.colCategory')"
            />
            <q-input
              v-model="draftName"
              outlined
              dense
              hide-bottom-space
              :label="t('equipment.colName')"
              :rules="[requiredTextRule(3, 120)]"
            />
            <q-input
              v-model="draftLocation"
              outlined
              dense
              hide-bottom-space
              :label="t('equipment.colLocation')"
              :rules="[requiredTextRule(3, 120)]"
            />
          </q-card-section>
          <q-card-actions align="right">
            <q-btn v-close-popup flat no-caps :label="t('common.cancel')" />
            <q-btn
              type="submit"
              no-caps
              unelevated
              class="hs-btn-primary"
              :label="t('common.save')"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>

    <q-dialog v-model="removeDialog" persistent>
      <q-card>
        <q-card-section class="row items-center justify-between no-wrap">
          <span class="hs-dialog-title text-negative">
            {{ t('equipment.removeModalTitle') }}
          </span>
          <q-btn v-close-popup flat round dense icon="close" aria-label="Close dialog" />
        </q-card-section>
        <q-form ref="removeFormRef" @submit.prevent="onRemoveConfirm">
          <q-card-section class="column" style="gap: 14px">
            <q-banner rounded class="bg-green-1 text-primary text-caption">
              {{ t('equipment.removeHint') }}
            </q-banner>
            <p v-if="targetRemove" class="text-body2 text-weight-bold text-primary q-ma-none">
              {{ targetRemove.code }} — {{ targetRemove.name }}
            </p>
            <q-select
              v-model="removeReason"
              :options="removeReasonOptions"
              outlined
              dense
              hide-bottom-space
              :label="t('equipment.removeReasonLabel')"
              :rules="[requiredTextRule(2, 60)]"
            />
            <q-input
              v-model="removeNote"
              type="textarea"
              rows="2"
              outlined
              dense
              hide-bottom-space
              :label="t('equipment.removeNoteLabel')"
              :rules="[optionalTextRule(200)]"
            />
          </q-card-section>
          <q-card-actions align="right">
            <q-btn v-close-popup flat no-caps :label="t('common.cancel')" />
            <q-btn type="submit" no-caps unelevated color="negative" :label="t('common.confirm')" />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import type { QForm, QTableColumn } from 'quasar';
import { useAuthRoleStore } from '@/stores/auth-role.store';
import { useSafetyDemoStore } from '@/stores/safety-demo.store';
import { useValidation } from '@/composables/use-validation';
import { useNotify } from '@/composables/use-notify';
import KpiCard from '@/components/base/kpi-card.vue';
import StatusBadge from '@/components/base/status-badge.vue';
import TableToolbar from '@/components/base/table-toolbar.vue';
import TablePagination from '@/components/base/table-pagination.vue';
import type { EquipmentItem, EquipmentStatus } from '@/types/domain.types';

const EQUIPMENT_CATEGORIES = [
  'เครื่องให้สารละลาย (Infusion Pump)',
  'เครื่องกระตุกหัวใจ',
  'เครื่องช่วยหายใจ',
  'ถังดับเพลิง',
  'จุดจ่ายออกซิเจน',
];

const EQUIPMENT_CATEGORY_EN: Record<string, string> = {
  'เครื่องให้สารละลาย (Infusion Pump)': 'Infusion Pump',
  เครื่องกระตุกหัวใจ: 'Defibrillator',
  เครื่องช่วยหายใจ: 'Ventilator',
  ถังดับเพลิง: 'Fire Extinguisher',
  จุดจ่ายออกซิเจน: 'Oxygen Outlet',
};

const { t, locale } = useI18n();

const formatCategoryLabel = (cat: string): string =>
  locale.value === 'en-US' ? (EQUIPMENT_CATEGORY_EN[cat] ?? cat) : cat;
const authStore = useAuthRoleStore();
const demoStore = useSafetyDemoStore();
const { requiredTextRule, optionalTextRule, uniqueCodeRule } = useValidation();
const { showSuccess } = useNotify();

const removeReasonOptions = computed<string[]>(() => [
  t('equipment.reasonRelocated'),
  t('equipment.reasonDisposed'),
  t('equipment.reasonExternalRepair'),
  t('equipment.reasonNotFound'),
]);

const selectedCategory = ref<string>('all');
const searchQuery = ref<string>('');
const eqPagination = ref<{ page: number; rowsPerPage: number }>({ page: 1, rowsPerPage: 10 });
const addDialog = ref<boolean>(false);
const removeDialog = ref<boolean>(false);
const addFormRef = ref<QForm | null>(null);
const removeFormRef = ref<QForm | null>(null);
const targetRemove = ref<EquipmentItem | null>(null);

const draftCode = ref<string>('');
const draftAssetNo = ref<string>('6515-001-0106');
const draftCategory = ref<string>(EQUIPMENT_CATEGORIES[0]!);
const draftName = ref<string>('Infusion Pump Mindray BeneFusion VP5');
const draftLocation = ref<string>('อาคารผู้ป่วยใน 9 ชั้น - ICU เตียง 6');
const removeReason = ref<string>(t('equipment.reasonRelocated'));
const removeNote = ref<string>('');

const hospitalEquipment = computed(() =>
  demoStore.equipment.filter((e) => e.hospitalId === authStore.hospitalId),
);

const categoryFilterList = computed<string[]>(() => ['all', ...EQUIPMENT_CATEGORIES]);

const filteredEquipment = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return hospitalEquipment.value.filter((e) => {
    const matchCat = selectedCategory.value === 'all' || e.category === selectedCategory.value;
    const matchQ =
      !q ||
      e.code.toLowerCase().includes(q) ||
      e.assetNo.toLowerCase().includes(q) ||
      e.name.toLowerCase().includes(q) ||
      e.location.toLowerCase().includes(q);
    return matchCat && matchQ;
  });
});

const existingCodes = computed<string[]>(() => demoStore.equipment.map((e) => e.code));

const paginatedEquipment = computed(() => {
  const start = (eqPagination.value.page - 1) * eqPagination.value.rowsPerPage;
  return filteredEquipment.value.slice(start, start + eqPagination.value.rowsPerPage);
});

const baselineCount = computed<number>(
  () => hospitalEquipment.value.filter((e) => !e.addedOnSite).length,
);

const activeCount = computed<number>(
  () => hospitalEquipment.value.filter((e) => e.status !== 'removed').length,
);

const addedCount = computed<number>(
  () => hospitalEquipment.value.filter((e) => e.addedOnSite).length,
);

const removedCount = computed<number>(
  () => hospitalEquipment.value.filter((e) => e.status === 'removed').length,
);

const deltaText = computed<string>(() => {
  const diff = activeCount.value - baselineCount.value;
  return diff >= 0 ? `(+${diff})` : `(${diff})`;
});

const columns = computed<QTableColumn[]>(() => [
  { name: 'code', label: t('equipment.colCode'), field: 'code', align: 'left' },
  { name: 'assetNo', label: t('equipment.colAssetNo'), field: 'assetNo', align: 'left' },
  { name: 'name', label: t('equipment.colName'), field: 'name', align: 'left' },
  { name: 'location', label: t('equipment.colLocation'), field: 'location', align: 'left' },
  {
    name: 'lastCalibrated',
    label: t('equipment.colCalibration'),
    field: 'lastCalibrated',
    align: 'left',
  },
  { name: 'status', label: t('equipment.colStatus'), field: 'status', align: 'center' },
  { name: 'action', label: t('equipment.colAction'), field: 'id', align: 'center' },
]);

const statusTone = (status: EquipmentStatus): 'pass' | 'fail' | 'warn' | 'pending' => {
  if (status === 'normal') return 'pass';
  if (status === 'broken') return 'fail';
  if (status === 'calibrating') return 'warn';
  return 'pending';
};

const statusLabel = (item: EquipmentItem): string => {
  if (item.status === 'normal') return t('equipment.statusNormal');
  if (item.status === 'broken') return t('equipment.statusBroken');
  if (item.status === 'calibrating') return t('equipment.statusCalibrating');
  return item.removeReason
    ? t('equipment.statusRemovedWithReason', { reason: item.removeReason })
    : t('equipment.statusRemoved');
};

const openAddDialog = (): void => {
  draftCode.value = `INF-0${demoStore.equipment.length + 1}`;
  addDialog.value = true;
};

const onAddConfirm = async (): Promise<void> => {
  const valid = await addFormRef.value?.validate();
  if (!valid) return;
  const created = demoStore.addEquipmentItem(
    {
      code: draftCode.value,
      assetNo: draftAssetNo.value,
      name: draftName.value,
      category: draftCategory.value,
      hospitalId: authStore.hospitalId,
      location: draftLocation.value,
      lastCalibrated: t('equipment.statusCalibrating'),
      status: 'normal',
    },
    authStore.currentProfile.userName,
  );
  addDialog.value = false;
  showSuccess(t('equipment.addedSuccess', { code: created.code }));
};

const openRemoveDialog = (item: EquipmentItem): void => {
  targetRemove.value = item;
  removeReason.value = removeReasonOptions.value[0]!;
  removeNote.value = '';
  removeDialog.value = true;
};

const onRemoveConfirm = async (): Promise<void> => {
  const valid = await removeFormRef.value?.validate();
  if (!valid || !targetRemove.value) return;
  const code = targetRemove.value.code;
  demoStore.removeEquipmentSoft(
    targetRemove.value.id,
    removeReason.value,
    removeNote.value,
    authStore.currentProfile.userName,
  );
  removeDialog.value = false;
  showSuccess(t('equipment.removedSuccess', { code }));
};

const onRestore = (item: EquipmentItem): void => {
  demoStore.restoreEquipment(item.id, authStore.currentProfile.userName);
  showSuccess(t('equipment.restoredSuccess', { code: item.code }));
};

const onImportCsv = (): void => {
  demoStore.importSampleCsvEquipment(authStore.hospitalId, authStore.currentProfile.userName);
  showSuccess(t('equipment.importSuccess'));
};
</script>
