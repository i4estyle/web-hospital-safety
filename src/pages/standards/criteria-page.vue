<template>
  <q-page class="hs-page-wrap">
    <section class="hs-page-inner">
      <section class="row items-center justify-between q-col-gutter-md q-mb-md hs-fade-up">
        <header class="col-12 col-md-auto">
          <h1 class="text-h6 text-weight-bold text-dark q-ma-none">{{ t('criteria.title') }}</h1>
          <p class="text-caption text-grey-7 q-ma-none q-mt-xs">
            {{ t('sessions.activeFormBadge') }} · HS4 / HA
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
            v-if="canEditCriteria"
            color="primary"
            unelevated
            no-caps
            rounded
            icon="add_circle"
            :label="t('criteria.addCriteriaBtn')"
            @click="openAddDialog"
          />
        </nav>
      </section>

    <section v-if="activeTab === 'forms'" class="row q-col-gutter-md hs-fade-up hs-stagger-1">
      <article v-for="cat in INSPECTION_CATEGORIES" :key="cat.id" class="col-12 col-sm-6 col-md-4">
        <q-card
          flat
          class="hs-surface-card hs-card-hover full-height column justify-between q-pa-md"
        >
          <section>
            <header class="row items-center justify-between q-mb-sm">
              <q-avatar size="40px" color="green-1" text-color="primary">
                <q-icon :name="cat.icon" size="22px" />
              </q-avatar>
              <status-badge tone="pass" :label="t('criteria.activeVersion')" />
            </header>
            <h2 class="text-subtitle1 text-weight-bold text-dark q-ma-none q-mb-xs">
              {{ locale === 'en-US' ? cat.labelEn : cat.labelTh }}
            </h2>
            <p class="text-caption text-grey-7 q-ma-none q-mb-sm">
              {{ cat.lawSummary }}
            </p>
          </section>
          <footer
            class="row items-center justify-between q-pt-sm"
            style="border-top: 1px solid var(--hs-border-subtle)"
          >
            <q-chip
              dense
              color="green-1"
              text-color="primary"
              icon="checklist"
              class="text-weight-bold"
            >
              {{ t('criteria.itemsCount', { count: cat.itemCount }) }}
            </q-chip>
            <span class="row q-gutter-xs">
              <q-btn
                flat
                dense
                no-caps
                color="grey-7"
                icon="history"
                :label="t('criteria.versionHistoryBtn')"
                @click="openVersionHistory(cat)"
              />
              <q-btn
                flat
                dense
                no-caps
                color="primary"
                icon="gavel"
                :label="t('common.view')"
                @click="jumpToCategoryStandards(cat.id)"
              />
            </span>
          </footer>
        </q-card>
      </article>
    </section>

    <q-card v-else flat class="hs-surface-card q-pa-md hs-fade-up hs-stagger-1">
      <table-toolbar
        v-model="searchQuery"
        :total-count="filteredStandards.length"
        @update:model-value="stdPagination.page = 1"
      >
        <q-select
          v-model="selectedCategory"
          outlined
          dense
          emit-value
          map-options
          bg-color="white"
          class="hs-mobile-full-select"
          style="min-width: 190px"
          :options="categoryFilterOptions"
          :label="t('criteria.colCategory')"
          @update:model-value="stdPagination.page = 1"
        />
        <q-select
          v-model="selectedStatus"
          outlined
          dense
          emit-value
          map-options
          bg-color="white"
          class="hs-mobile-full-select"
          style="min-width: 165px"
          :options="statusFilterOptions"
          :label="t('criteria.colStatus')"
          @update:model-value="stdPagination.page = 1"
        />
      </table-toolbar>

      <q-table
        v-if="$q.screen.gt.xs"
        v-model:pagination="stdPagination"
        flat
        :rows="filteredStandards"
        :columns="columns"
        row-key="id"
        :no-data-label="t('common.noData')"
        wrap-cells
      >
        <template #body-cell-code="props">
          <q-td :props="props" class="hs-nowrap">
            <span class="text-weight-bold text-primary">{{
              (props.row as LegalStandardItem).code
            }}</span>
            <q-badge color="green-1" text-color="primary" class="q-ml-xs">
              {{ (props.row as LegalStandardItem).version }}
            </q-badge>
          </q-td>
        </template>
        <template #body-cell-category="props">
          <q-td :props="props" class="hs-nowrap">
            {{ getCategoryLabel((props.row as LegalStandardItem).categoryId) }}
          </q-td>
        </template>
        <template #body-cell-threshold="props">
          <q-td :props="props" class="hs-nowrap">
            <span class="text-weight-bold text-dark">
              {{ (props.row as LegalStandardItem).threshold }}
            </span>
            <span class="text-caption text-grey-7 q-ml-xs">
              {{ (props.row as LegalStandardItem).unit }}
            </span>
          </q-td>
        </template>
        <template #body-cell-status="props">
          <q-td :props="props" class="hs-nowrap">
            <status-badge
              :tone="(props.row as LegalStandardItem).status === 'verified' ? 'pass' : 'warn'"
              :label="
                (props.row as LegalStandardItem).status === 'verified'
                  ? t('criteria.verified')
                  : t('criteria.pendingConfirm')
              "
            />
          </q-td>
        </template>
        <template #bottom>
          <table-pagination
            v-model:page="stdPagination.page"
            v-model:rows-per-page="stdPagination.rowsPerPage"
            :total-rows="filteredStandards.length"
          />
        </template>
      </q-table>

      <section v-else>
        <section class="hs-mobile-card-list">
          <article v-for="std in paginatedStandards" :key="std.id" class="hs-mobile-row-card">
            <header class="hs-mobile-row-head">
              <section class="column" style="min-width: 0">
                <span class="text-caption text-weight-bold text-primary hs-tabular">
                  {{ std.code }}
                  <q-badge color="green-1" text-color="primary" class="q-ml-xs">
                    {{ std.version }}
                  </q-badge>
                </span>
                <span class="text-body2 text-weight-bold text-primary">{{ std.topic }}</span>
              </section>
              <status-badge
                :tone="std.status === 'verified' ? 'pass' : 'warn'"
                :label="
                  std.status === 'verified' ? t('criteria.verified') : t('criteria.pendingConfirm')
                "
              />
            </header>
            <section class="hs-mobile-meta-grid">
              <section class="hs-mobile-meta-item">
                <span class="hs-mobile-meta-label">{{ t('criteria.colCategory') }}</span>
                <span class="hs-mobile-meta-val">{{ getCategoryLabel(std.categoryId) }}</span>
              </section>
              <section class="hs-mobile-meta-item">
                <span class="hs-mobile-meta-label">{{ t('criteria.colThreshold') }}</span>
                <span class="hs-mobile-meta-val hs-tabular">
                  {{ std.threshold }} {{ std.unit }}
                </span>
              </section>
              <section class="hs-mobile-meta-item hs-mobile-meta-span-2">
                <span class="hs-mobile-meta-label">{{ t('criteria.colLaw') }}</span>
                <span class="text-caption text-grey-7">{{ std.lawRef }}</span>
              </section>
            </section>
          </article>
        </section>
        <table-pagination
          v-model:page="stdPagination.page"
          v-model:rows-per-page="stdPagination.rowsPerPage"
          :total-rows="filteredStandards.length"
        />
      </section>
    </q-card>
    </section>

    <q-dialog v-model="historyDialog">
      <q-card>
        <q-card-section class="row items-center justify-between no-wrap">
          <span class="hs-dialog-title">
            {{ t('criteria.versionHistoryBtn') }} · {{ historyCategoryName }}
          </span>
          <q-btn
            flat
            round
            dense
            icon="close"
            aria-label="Close dialog"
            @click="historyDialog = false"
          />
        </q-card-section>
        <q-card-section class="column" style="gap: 12px">
          <q-banner rounded class="bg-green-1 text-primary">
            <template #avatar>
              <q-icon name="verified" color="primary" />
            </template>
            <strong>v1.2 (ใช้งานปัจจุบัน · 01 ธ.ค. 2569)</strong> — ปรับปรุงเกณฑ์น้ำทิ้งอาคาร ก/ข
            และอ้างอิงกฎกระทรวงไฟฟ้า 2558
          </q-banner>
          <q-banner rounded class="bg-grey-2 text-grey-8">
            <template #avatar>
              <q-icon name="history" color="grey-7" />
            </template>
            <strong>v1.1 (01 ต.ค. 2568)</strong> — เพิ่มเกณฑ์เครื่องให้สารละลาย (Infusion Pump) ±5% ตาม
            SMM 03-1
          </q-banner>
          <q-banner rounded class="bg-grey-2 text-grey-8">
            <template #avatar>
              <q-icon name="archive" color="grey-7" />
            </template>
            <strong>v1.0 (01 ม.ค. 2568)</strong> — โครงสร้างมาตรฐานเริ่มต้น 6 หมวด
            (เก็บประวัติผลตรวจย้อนหลังครบ)
          </q-banner>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat no-caps :label="t('common.close')" @click="historyDialog = false" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <q-dialog v-model="addDialog">
      <q-card>
        <q-card-section class="row items-center justify-between no-wrap">
          <span class="hs-dialog-title">
            {{ t('criteria.addCriteriaBtn') }}
          </span>
          <q-btn
            flat
            round
            dense
            icon="close"
            aria-label="Close dialog"
            @click="addDialog = false"
          />
        </q-card-section>
        <q-form ref="criteriaFormRef" @submit.prevent="submitCriteria">
          <q-card-section class="column" style="gap: 14px">
            <q-input
              v-model="newForm.code"
              outlined
              dense
              hide-bottom-space
              bg-color="white"
              :label="t('criteria.colCode')"
              placeholder="STD-21"
              :rules="[uniqueCodeRule(existingStandardCodes)]"
            />
            <q-select
              v-model="newForm.categoryId"
              outlined
              dense
              hide-bottom-space
              emit-value
              map-options
              bg-color="white"
              :label="t('criteria.colCategory')"
              :options="categorySelectOptions"
            />
            <q-input
              v-model="newForm.topic"
              outlined
              dense
              hide-bottom-space
              bg-color="white"
              :label="t('criteria.colTopic')"
              :rules="[requiredTextRule(3, 180)]"
            />
            <section class="row q-col-gutter-sm">
              <q-input
                v-model="newForm.threshold"
                outlined
                dense
                hide-bottom-space
                bg-color="white"
                class="col-12 col-sm-7"
                :label="t('criteria.colThreshold')"
                placeholder="≥ 100 / ≤ 5"
                :rules="[requiredTextRule(1, 60)]"
              />
              <q-input
                v-model="newForm.unit"
                outlined
                dense
                hide-bottom-space
                bg-color="white"
                class="col-12 col-sm-5"
                :label="t('criteria.colUnit')"
                placeholder="Lux / Ohm"
                :rules="[requiredTextRule(1, 30)]"
              />
            </section>
            <q-input
              v-model="newForm.lawRef"
              outlined
              dense
              hide-bottom-space
              bg-color="white"
              :label="t('criteria.colLaw')"
              :rules="[requiredTextRule(4, 200)]"
            />
            <q-select
              v-model="newForm.status"
              outlined
              dense
              hide-bottom-space
              emit-value
              map-options
              bg-color="white"
              :label="t('criteria.colStatus')"
              :options="newStatusOptions"
            />
          </q-card-section>
          <q-card-actions align="right">
            <q-btn flat no-caps :label="t('common.cancel')" @click="addDialog = false" />
            <q-btn
              unelevated
              no-caps
              class="hs-btn-primary"
              type="submit"
              :label="t('common.save')"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import type { QForm, QTableColumn } from 'quasar';
import StatusBadge from '@/components/base/status-badge.vue';
import TableToolbar from '@/components/base/table-toolbar.vue';
import TablePagination from '@/components/base/table-pagination.vue';
import { INSPECTION_CATEGORIES, type CategoryMeta } from '@/constants/mock-seed';
import { useAuthRoleStore } from '@/stores/auth-role.store';
import { useSafetyDemoStore } from '@/stores/safety-demo.store';
import { useValidation } from '@/composables/use-validation';
import { useNotify } from '@/composables/use-notify';
import type { InspectionCategoryId, LegalStandardItem } from '@/types/domain.types';

const { t, locale } = useI18n();
const auth = useAuthRoleStore();
const store = useSafetyDemoStore();
const { requiredTextRule, uniqueCodeRule } = useValidation();
const notify = useNotify();

const activeTab = ref<'forms' | 'standards'>('forms');
const searchQuery = ref<string>('');
const selectedCategory = ref<string>('all');
const selectedStatus = ref<string>('all');
const stdPagination = ref<{ page: number; rowsPerPage: number }>({ page: 1, rowsPerPage: 10 });
const historyDialog = ref<boolean>(false);
const historyCategoryName = ref<string>('');
const addDialog = ref<boolean>(false);
const criteriaFormRef = ref<QForm | null>(null);

const newForm = reactive<{
  code: string;
  categoryId: InspectionCategoryId;
  topic: string;
  threshold: string;
  unit: string;
  lawRef: string;
  status: 'verified' | 'pending';
}>({
  code: '',
  categoryId: 'building',
  topic: '',
  threshold: '',
  unit: '',
  lawRef: '',
  status: 'verified',
});

const canEditCriteria = computed<boolean>(
  () => auth.roleId === 'inspector' || auth.roleId === 'admin',
);

const tabOptions = computed(() => [
  { label: t('criteria.tabForms'), value: 'forms' },
  { label: t('criteria.tabStandards'), value: 'standards' },
]);

const categorySelectOptions = computed(() =>
  INSPECTION_CATEGORIES.map((c) => ({
    label: locale.value === 'en-US' ? c.shortEn : c.shortTh,
    value: c.id,
  })),
);

const categoryFilterOptions = computed(() => [
  { label: t('equipment.allCategory'), value: 'all' },
  ...categorySelectOptions.value,
]);

const statusFilterOptions = computed(() => [
  { label: t('defects.all'), value: 'all' },
  { label: t('criteria.verified'), value: 'verified' },
  { label: t('criteria.pendingConfirm'), value: 'pending' },
]);

const newStatusOptions = computed(() => [
  { label: t('criteria.verified'), value: 'verified' },
  { label: t('criteria.pendingConfirm'), value: 'pending' },
]);

const existingStandardCodes = computed<string[]>(() => store.standards.map((s) => s.code));

const paginatedStandards = computed<LegalStandardItem[]>(() => {
  const start = (stdPagination.value.page - 1) * stdPagination.value.rowsPerPage;
  return filteredStandards.value.slice(start, start + stdPagination.value.rowsPerPage);
});

const filteredStandards = computed<LegalStandardItem[]>(() => {
  const q = (searchQuery.value ?? '').trim().toLowerCase();
  return store.standards.filter((item) => {
    const matchCat = selectedCategory.value === 'all' || item.categoryId === selectedCategory.value;
    const matchStatus = selectedStatus.value === 'all' || item.status === selectedStatus.value;
    const matchQ =
      !q ||
      item.code.toLowerCase().includes(q) ||
      item.topic.toLowerCase().includes(q) ||
      item.lawRef.toLowerCase().includes(q);
    return matchCat && matchStatus && matchQ;
  });
});

const columns = computed<QTableColumn<LegalStandardItem>[]>(() => [
  { name: 'code', label: t('criteria.colCode'), field: 'code', align: 'left', sortable: true },
  { name: 'category', label: t('criteria.colCategory'), field: 'categoryId', align: 'left' },
  { name: 'topic', label: t('criteria.colTopic'), field: 'topic', align: 'left' },
  { name: 'threshold', label: t('criteria.colThreshold'), field: 'threshold', align: 'left' },
  { name: 'lawRef', label: t('criteria.colLaw'), field: 'lawRef', align: 'left' },
  { name: 'status', label: t('criteria.colStatus'), field: 'status', align: 'center' },
]);

const getCategoryLabel = (id: InspectionCategoryId): string => {
  const found = INSPECTION_CATEGORIES.find((c) => c.id === id);
  if (!found) return id;
  return locale.value === 'en-US' ? found.shortEn : found.shortTh;
};

const openVersionHistory = (cat: CategoryMeta): void => {
  historyCategoryName.value = locale.value === 'en-US' ? cat.shortEn : cat.shortTh;
  historyDialog.value = true;
};

const jumpToCategoryStandards = (catId: InspectionCategoryId): void => {
  selectedCategory.value = catId;
  activeTab.value = 'standards';
};

const openAddDialog = (): void => {
  newForm.code = `STD-${store.standards.length + 10}`;
  newForm.categoryId = 'building';
  newForm.topic = '';
  newForm.threshold = '';
  newForm.unit = '';
  newForm.lawRef = '';
  newForm.status = 'verified';
  addDialog.value = true;
};

const submitCriteria = async (): Promise<void> => {
  const valid = await criteriaFormRef.value?.validate();
  if (!valid) return;
  store.addLegalStandard(
    {
      code: newForm.code,
      categoryId: newForm.categoryId,
      topic: newForm.topic,
      threshold: newForm.threshold,
      unit: newForm.unit,
      lawRef: newForm.lawRef,
      status: newForm.status,
    },
    auth.currentProfile.userName,
  );
  addDialog.value = false;
  activeTab.value = 'standards';
  notify.showSuccess(t('criteria.addedCriteriaToast'));
};
</script>
