<template>
  <q-page class="hs-page-canvas">
    <section class="q-mx-auto" style="max-width: 1220px">
      <header class="row items-center justify-between q-mb-md hs-fade-section">
        <h1 class="text-h5 text-weight-bold text-primary q-ma-none">{{ t('defects.title') }}</h1>
        <q-btn
          flat
          no-caps
          icon="download"
          :label="t('defects.downloadSummary')"
          class="hs-btn-outline q-px-md text-caption"
          @click="onExportDefects"
        />
      </header>

      <q-banner rounded class="bg-green-1 text-primary q-mb-md hs-fade-section hs-stagger-1">
        <template #avatar>
          <q-icon name="shield" color="primary" />
        </template>
        <span class="text-weight-medium">
          {{ t('defects.scopeBanner', { hospital: currentHospital.name }) }}
        </span>
      </q-banner>

      <section class="row q-gutter-xs q-mb-md hs-fade-section hs-stagger-1">
        <q-chip
          v-for="tab in filterTabs"
          :key="tab.value"
          clickable
          dense
          :color="statusFilter === tab.value ? 'primary' : 'white'"
          :text-color="statusFilter === tab.value ? 'white' : 'primary'"
          class="q-px-md q-py-sm text-caption text-weight-bold"
          style="border: 1px solid #d4e8dc"
          @click="statusFilter = tab.value"
        >
          {{ tab.label }} ({{ tab.count }})
        </q-chip>
      </section>

      <section class="row q-col-gutter-lg hs-fade-section hs-stagger-2">
        <section class="col-12 col-md-7 column" style="gap: 14px">
          <q-card
            v-for="d in filteredDefects"
            :key="d.id"
            flat
            :class="[
              d.status === 'closed' ? 'hs-card' : 'hs-card-red',
              'hs-card-hover q-pa-md cursor-pointer',
              selectedDefectId === d.id ? 'shadow-4' : '',
            ]"
            @click="selectDefect(d)"
          >
            <header class="row items-center justify-between q-mb-xs">
              <span
                :class="[
                  'text-caption text-weight-bold hs-tabular',
                  d.status === 'closed' ? 'text-positive' : 'text-negative',
                ]"
              >
                {{ d.code }} · {{ d.categoryLabel }}
              </span>
              <status-badge :tone="defectTone(d.status)" :label="defectLabel(d.status)" />
            </header>
            <h2 class="text-subtitle1 text-weight-bold text-primary q-my-xs">
              {{ d.title }} ({{ d.measuredText }} / {{ d.criteriaText }})
            </h2>
            <p class="text-body2 text-grey-8 q-mb-xs">{{ d.recommendation }}</p>
            <span class="text-caption text-grey-6"> {{ d.assignee }} · {{ d.dueDate }} </span>
          </q-card>
        </section>

        <aside class="col-12 col-md-5">
          <q-card
            v-if="activeDefect"
            flat
            class="hs-card q-pa-lg"
            style="position: sticky; top: 84px"
          >
            <header class="row items-center justify-between q-mb-md">
              <h2 class="text-subtitle1 text-weight-bold text-primary q-ma-none">
                {{ t('defects.updatePanelTitle') }}
              </h2>
              <status-badge tone="info" :label="activeDefect.code" />
            </header>

            <q-banner
              v-if="authStore.roleId === 'executive'"
              dense
              rounded
              class="bg-green-1 text-primary text-caption q-mb-md"
            >
              <template #avatar>
                <q-icon name="visibility" color="primary" size="20px" />
              </template>
              โหมดติดตามสำหรับผู้บริหาร / ทีมพัฒนาคุณภาพ HA (ดูความคืบหน้าและหลักฐานภาพก่อน–หลังแก้ไข)
            </q-banner>

            <q-form
              ref="defectFormRef"
              class="column"
              style="gap: 14px"
              @submit.prevent="onSaveDefect"
            >
              <q-select
                v-model="draftStatus"
                :options="statusOptions"
                :disable="authStore.roleId === 'executive'"
                emit-value
                map-options
                outlined
                dense
                hide-bottom-space
                :label="t('defects.statusLabel')"
              />
              <q-input
                v-model="draftAssignee"
                :readonly="authStore.roleId === 'executive'"
                outlined
                dense
                hide-bottom-space
                :label="t('defects.assigneeLabel')"
                :rules="[requiredTextRule(3, 120)]"
              />
              <q-input
                v-model="draftFixDetail"
                :readonly="authStore.roleId === 'executive'"
                type="textarea"
                rows="3"
                outlined
                dense
                hide-bottom-space
                :label="t('defects.fixDetailLabel')"
                :rules="[requiredTextRule(5, 320)]"
              />

              <section class="row q-col-gutter-md q-pt-xs">
                <article class="col-6">
                  <span class="text-caption text-weight-bold text-negative block q-mb-xs">
                    {{ t('defects.beforeLabel') }} ({{ activeDefect.measuredText }})
                  </span>
                  <q-img
                    :src="beforePhotoSrc"
                    :ratio="16 / 9"
                    class="rounded-borders hs-evidence-img"
                    style="border: 1px solid rgba(220, 38, 38, 0.28)"
                  />
                </article>
                <article class="col-6">
                  <span class="text-caption text-weight-bold text-positive block q-mb-xs">
                    {{ t('defects.afterLabel') }}
                  </span>
                  <q-img
                    v-if="hasAfterPhoto"
                    :src="afterPhotoSrc"
                    :ratio="16 / 9"
                    class="rounded-borders hs-evidence-img"
                    style="border: 1px solid rgba(22, 163, 74, 0.3)"
                  />
                  <q-btn
                    v-else-if="authStore.roleId !== 'executive'"
                    flat
                    no-caps
                    icon="add_a_photo"
                    label="แนบภาพหลังซ่อม"
                    class="hs-btn-outline full-width q-py-md text-caption"
                    @click="hasAfterPhoto = true"
                  />
                  <q-banner v-else dense rounded class="bg-green-1 text-primary text-caption">
                    รอแนบภาพหลังแก้ไข
                  </q-banner>
                </article>
              </section>

              <q-btn
                v-if="authStore.roleId !== 'executive'"
                type="submit"
                no-caps
                unelevated
                icon="save"
                :label="t('defects.saveUpdateBtn')"
                class="hs-btn-primary full-width q-mt-xs hs-nowrap"
                style="min-height: 46px"
              />
            </q-form>
          </q-card>
        </aside>
      </section>
    </section>
  </q-page>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import type { QForm } from 'quasar';
import { useAuthRoleStore } from '@/stores/auth-role.store';
import { useSafetyDemoStore } from '@/stores/safety-demo.store';
import { getCategoryEvidencePhotos } from '@/constants/mock-seed';
import { useValidation } from '@/composables/use-validation';
import { useExport } from '@/composables/use-export';
import { useNotify } from '@/composables/use-notify';
import StatusBadge from '@/components/base/status-badge.vue';
import type { DefectItem, DefectStatus } from '@/types/domain.types';

const { t } = useI18n();
const authStore = useAuthRoleStore();
const demoStore = useSafetyDemoStore();
const { requiredTextRule } = useValidation();
const { downloadCsv } = useExport();
const { showSuccess } = useNotify();

const statusFilter = ref<string>('all');
const selectedDefectId = ref<string>('');
const defectFormRef = ref<QForm | null>(null);
const draftStatus = ref<DefectStatus>('in-progress');
const draftAssignee = ref<string>('');
const draftFixDetail = ref<string>('');
const hasAfterPhoto = ref<boolean>(false);

const currentHospital = computed(() => demoStore.getHospitalById(authStore.hospitalId));

const scopedDefects = computed(() =>
  demoStore.defects.filter((d) => d.hospitalId === authStore.hospitalId),
);

const filterTabs = computed(() => [
  { value: 'all', label: t('defects.all'), count: scopedDefects.value.length },
  {
    value: 'pending',
    label: t('defects.pending'),
    count: scopedDefects.value.filter((d) => d.status === 'pending').length,
  },
  {
    value: 'in-progress',
    label: t('defects.inProgress'),
    count: scopedDefects.value.filter((d) => d.status === 'in-progress').length,
  },
  {
    value: 'fixed-pending-verify',
    label: t('defects.fixedPendingVerify'),
    count: scopedDefects.value.filter((d) => d.status === 'fixed-pending-verify').length,
  },
]);

const filteredDefects = computed(() =>
  scopedDefects.value.filter(
    (d) => statusFilter.value === 'all' || d.status === statusFilter.value,
  ),
);

const activeDefect = computed<DefectItem | null>(
  () =>
    filteredDefects.value.find((d) => d.id === selectedDefectId.value) ??
    filteredDefects.value[0] ??
    null,
);

const beforePhotoSrc = computed<string>(() => {
  if (!activeDefect.value) return '/images/stair-before.jpg';
  return (
    activeDefect.value.beforePhoto ||
    getCategoryEvidencePhotos(activeDefect.value.categoryId).before
  );
});

const afterPhotoSrc = computed<string>(() => {
  if (!activeDefect.value) return '/images/stair-after.jpg';
  return (
    activeDefect.value.afterPhoto || getCategoryEvidencePhotos(activeDefect.value.categoryId).after
  );
});

const syncFormFromDefect = (d: DefectItem | null): void => {
  if (!d) return;
  selectedDefectId.value = d.id;
  draftStatus.value = d.status;
  draftAssignee.value = `${d.assignee} · ${d.dueDate}`;
  draftFixDetail.value = d.fixDetail;
  hasAfterPhoto.value = Boolean(d.afterPhoto);
};

watch(activeDefect, (next) => syncFormFromDefect(next), { immediate: true });

const statusOptions = computed(() => {
  const base = [
    { label: t('defects.pending'), value: 'pending' as DefectStatus },
    { label: t('defects.inProgress'), value: 'in-progress' as DefectStatus },
    { label: t('defects.fixedPendingVerify'), value: 'fixed-pending-verify' as DefectStatus },
  ];
  if (authStore.roleId === 'inspector') {
    base.push({ label: t('defects.closed'), value: 'closed' });
  }
  return base;
});

const defectTone = (status: DefectStatus): 'fail' | 'warn' | 'info' | 'pass' => {
  if (status === 'pending') return 'fail';
  if (status === 'in-progress') return 'warn';
  if (status === 'fixed-pending-verify') return 'info';
  return 'pass';
};

const defectLabel = (status: DefectStatus): string => {
  if (status === 'pending') return t('defects.pending');
  if (status === 'in-progress') return t('defects.inProgress');
  if (status === 'fixed-pending-verify') return t('defects.fixedPendingVerify');
  return t('defects.closed');
};

const selectDefect = (d: DefectItem): void => {
  syncFormFromDefect(d);
};

const onSaveDefect = async (): Promise<void> => {
  const valid = await defectFormRef.value?.validate();
  if (!valid || !activeDefect.value) return;
  demoStore.updateDefectProgress(
    activeDefect.value.id,
    {
      status: draftStatus.value,
      assignee: draftAssignee.value,
      dueDate: activeDefect.value.dueDate,
      fixDetail: draftFixDetail.value,
      hasAfterPhoto: hasAfterPhoto.value,
    },
    authStore.currentProfile.userName,
  );
  showSuccess(t('defects.updatedToast', { code: activeDefect.value.code }));
};

const onExportDefects = (): void => {
  const headers = ['Code', 'Title', 'Measured', 'Criteria', 'Status', 'Assignee', 'Fix Detail'];
  const rows = scopedDefects.value.map((d) => [
    d.code,
    d.title,
    d.measuredText,
    d.criteriaText,
    d.status,
    d.assignee,
    d.fixDetail,
  ]);
  downloadCsv(`defects_${currentHospital.value.code}.csv`, headers, rows);
  showSuccess(t('report.exportedCsvToast'));
};
</script>
