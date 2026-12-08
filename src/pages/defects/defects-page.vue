<template>
  <q-page class="hs-page-canvas">
    <section class="hs-page-inner">
      <header class="row items-center justify-between q-gutter-y-sm q-mb-md hs-fade-section">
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

      <section class="hs-scope-banner q-mb-md hs-fade-section hs-stagger-1">
        <span class="hs-banner-icon" aria-hidden="true">
          <q-icon name="verified_user" size="19px" />
        </span>
        <span class="text-body2 text-weight-bold text-primary">
          {{ t('defects.scopeBanner', { hospital: currentHospital.name }) }}
        </span>
      </section>

      <section class="hs-filter-bar hs-filter-rail q-mb-md hs-fade-section hs-stagger-1">
        <button
          v-for="tab in filterTabs"
          :key="tab.value"
          type="button"
          :class="['hs-filter-pill', statusFilter === tab.value ? 'hs-filter-pill-active' : '']"
          @click="statusFilter = tab.value"
        >
          <span v-if="tab.dotClass" :class="['hs-filter-dot', tab.dotClass]" aria-hidden="true" />
          <span>{{ tab.label }}</span>
          <span class="hs-filter-count hs-tabular">{{ tab.count }}</span>
        </button>
      </section>

      <section class="row q-col-gutter-lg hs-fade-section hs-stagger-2">
        <section ref="defectListRef" class="col-12 col-md-7 column" style="gap: 14px">
          <div
            v-for="d in filteredDefects"
            :key="d.id"
            :ref="(el) => setDefectCardRef(d.id, el)"
            class="hs-defect-card-anchor"
          >
            <q-card
              flat
              :class="[
                d.status === 'closed' ? 'hs-card' : 'hs-card-red',
                'hs-card-hover q-pa-md cursor-pointer',
                selectedDefectId === d.id ? 'hs-defect-selected' : '',
                focusedDefectId === d.id ? 'hs-focus-spotlight' : '',
              ]"
              @click="selectDefect(d)"
            >
              <header class="row items-center justify-between q-mb-xs" style="gap: 8px">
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
          </div>
        </section>

        <aside ref="detailPanelRef" class="col-12 col-md-5">
          <q-card
            v-if="activeDefect"
            flat
            :class="[
              'hs-card q-pa-md q-pa-sm-lg',
              focusedPanel ? 'hs-focus-panel-pulse' : '',
            ]"
            style="position: sticky; top: 84px"
          >
            <section class="hs-mobile-back-bar">
              <q-btn
                flat
                dense
                no-caps
                icon="arrow_upward"
                :label="t('defects.title')"
                class="hs-btn-outline q-px-sm text-caption"
                @click="scrollToList"
              />
            </section>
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
              {{ t('defects.executiveBanner') }}
            </q-banner>

            <q-form ref="defectFormRef" class="hs-defect-form" @submit.prevent="onSaveDefect">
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

              <section class="hs-evidence-grid">
                <article class="hs-evidence-tile">
                  <span class="text-caption text-weight-bold text-negative">
                    {{ t('defects.beforeLabel') }} ({{ activeDefect.measuredText }})
                  </span>
                  <button
                    type="button"
                    class="hs-evidence-thumb hs-evidence-thumb-before"
                    :aria-label="`${t('defects.beforeLabel')} ${activeDefect.code}`"
                    @click="openPreview('before')"
                  >
                    <img
                      :src="beforePhotoSrc"
                      :alt="`${activeDefect.code} ${t('defects.beforeLabel')}`"
                      class="hs-evidence-photo"
                    />
                    <span class="hs-evidence-zoom-pill">
                      <q-icon name="zoom_in" size="16px" />
                    </span>
                  </button>
                </article>
                <article class="hs-evidence-tile">
                  <span class="text-caption text-weight-bold text-positive">
                    {{ t('defects.afterLabel') }}
                  </span>
                  <button
                    v-if="hasAfterPhoto"
                    type="button"
                    class="hs-evidence-thumb hs-evidence-thumb-after"
                    :aria-label="`${t('defects.afterLabel')} ${activeDefect.code}`"
                    @click="openPreview('after')"
                  >
                    <img
                      :src="afterPhotoSrc"
                      :alt="`${activeDefect.code} ${t('defects.afterLabel')}`"
                      class="hs-evidence-photo"
                    />
                    <span class="hs-evidence-zoom-pill">
                      <q-icon name="zoom_in" size="16px" />
                    </span>
                  </button>
                  <button
                    v-else-if="authStore.roleId !== 'executive'"
                    type="button"
                    class="hs-evidence-empty-btn"
                    @click="hasAfterPhoto = true"
                  >
                    <q-icon name="add_a_photo" size="22px" color="primary" />
                    <span class="text-caption text-weight-bold text-primary">
                      {{ t('defects.attachAfterBtn') }}
                    </span>
                  </button>
                  <section v-else class="hs-evidence-empty-box">
                    <q-icon name="hourglass_empty" size="20px" color="primary" />
                    <span class="text-caption text-primary">
                      {{ t('defects.awaitingAfterPhoto') }}
                    </span>
                  </section>
                </article>
              </section>

              <q-btn
                v-if="authStore.roleId !== 'executive'"
                type="submit"
                no-caps
                unelevated
                icon="save"
                :label="t('defects.saveUpdateBtn')"
                class="hs-btn-primary full-width hs-nowrap"
                style="min-height: 46px"
              />
            </q-form>
          </q-card>
        </aside>
      </section>
    </section>

    <q-dialog v-model="previewOpen">
      <q-card v-if="activeDefect" class="hs-lightbox-card">
        <q-card-section class="hs-lightbox-header row items-center justify-between no-wrap">
          <section class="row items-center no-wrap" style="gap: 10px; min-width: 0">
            <status-badge
              :tone="previewKind === 'before' ? 'fail' : 'pass'"
              :label="
                previewKind === 'before'
                  ? `${t('defects.beforeLabel')} (${activeDefect.measuredText})`
                  : t('defects.afterLabel')
              "
            />
            <span class="text-subtitle2 text-weight-bold text-primary ellipsis">
              {{ activeDefect.code }} · {{ activeDefect.title }}
            </span>
          </section>
          <q-btn v-close-popup flat round dense icon="close" color="primary" />
        </q-card-section>

        <q-card-section class="q-pa-md bg-grey-1">
          <img
            :src="previewKind === 'before' ? beforePhotoSrc : afterPhotoSrc"
            :alt="activeDefect.title"
            class="hs-lightbox-img"
          />
        </q-card-section>

        <q-card-actions
          class="row items-center justify-between q-px-md q-py-sm bg-white"
          style="border-top: 1px solid rgba(45, 106, 79, 0.12)"
        >
          <span class="text-caption text-grey-7">
            {{ activeDefect.building }} · {{ t('common.criteriaShort') }}
            {{ activeDefect.criteriaText }}
          </span>
          <section class="row items-center" style="gap: 8px">
            <q-btn
              v-if="hasAfterPhoto"
              flat
              dense
              no-caps
              icon="compare"
              :label="
                t('defects.viewPhotoLabel', {
                  label:
                    previewKind === 'before' ? t('defects.afterLabel') : t('defects.beforeLabel'),
                })
              "
              class="hs-btn-outline q-px-md text-caption"
              @click="previewKind = previewKind === 'before' ? 'after' : 'before'"
            />
            <q-btn
              v-close-popup
              unelevated
              dense
              no-caps
              :label="t('common.close')"
              class="hs-btn-primary q-px-md text-caption"
            />
          </section>
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { ComponentPublicInstance } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useQuasar } from 'quasar';
import type { QForm } from 'quasar';
import { useAuthRoleStore } from '@/stores/auth-role.store';
import { useSafetyDemoStore } from '@/stores/safety-demo.store';
import { getCategoryEvidencePhotos } from '@/constants/mock-seed';
import { useValidation } from '@/composables/use-validation';
import { useExport } from '@/composables/use-export';
import { useNotify } from '@/composables/use-notify';
import StatusBadge from '@/components/base/status-badge.vue';
import type { DefectItem, DefectStatus } from '@/types/domain.types';

const FOCUS_HIGHLIGHT_MS = 2600;

const $q = useQuasar();
const route = useRoute();
const { t } = useI18n();
const authStore = useAuthRoleStore();
const demoStore = useSafetyDemoStore();
const { requiredTextRule } = useValidation();
const { downloadCsv } = useExport();
const { showSuccess } = useNotify();

const statusFilter = ref<string>('all');
const selectedDefectId = ref<string>('');
const focusedDefectId = ref<string>('');
const focusedPanel = ref<boolean>(false);
const defectFormRef = ref<QForm | null>(null);
const defectListRef = ref<HTMLElement | null>(null);
const detailPanelRef = ref<HTMLElement | null>(null);
const defectCardMap = new Map<string, HTMLElement>();
let focusTimer: ReturnType<typeof setTimeout> | null = null;

const setDefectCardRef = (id: string, el: Element | ComponentPublicInstance | null): void => {
  if (el instanceof HTMLElement) {
    defectCardMap.set(id, el);
  } else {
    defectCardMap.delete(id);
  }
};
const draftStatus = ref<DefectStatus>('in-progress');
const draftAssignee = ref<string>('');
const draftFixDetail = ref<string>('');
const hasAfterPhoto = ref<boolean>(false);
const previewOpen = ref<boolean>(false);
const previewKind = ref<'before' | 'after'>('before');

const openPreview = (kind: 'before' | 'after'): void => {
  previewKind.value = kind;
  previewOpen.value = true;
};

const currentHospital = computed(() => demoStore.getHospitalById(authStore.hospitalId));

const scopedDefects = computed(() =>
  demoStore.defects.filter((d) => d.hospitalId === authStore.hospitalId),
);

const filterTabs = computed(() => [
  { value: 'all', label: t('defects.all'), count: scopedDefects.value.length, dotClass: '' },
  {
    value: 'pending',
    label: t('defects.pending'),
    count: scopedDefects.value.filter((d) => d.status === 'pending').length,
    dotClass: 'hs-dot-fail',
  },
  {
    value: 'in-progress',
    label: t('defects.inProgress'),
    count: scopedDefects.value.filter((d) => d.status === 'in-progress').length,
    dotClass: 'hs-dot-warn',
  },
  {
    value: 'fixed-pending-verify',
    label: t('defects.fixedPendingVerify'),
    count: scopedDefects.value.filter((d) => d.status === 'fixed-pending-verify').length,
    dotClass: 'hs-dot-info',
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
  if (!activeDefect.value) return '/images/stair-before.jpg?v=5';
  return (
    activeDefect.value.beforePhoto ||
    getCategoryEvidencePhotos(activeDefect.value.categoryId).before
  );
});

const afterPhotoSrc = computed<string>(() => {
  if (!activeDefect.value) return '/images/stair-after.jpg?v=5';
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

const triggerFocusFromQuery = async (rawFocus: unknown): Promise<void> => {
  const focusKey = typeof rawFocus === 'string' ? rawFocus.trim() : '';
  if (!focusKey) return;
  const target = scopedDefects.value.find((d) => d.id === focusKey || d.code === focusKey);
  if (!target) return;

  statusFilter.value = 'all';
  syncFormFromDefect(target);

  if (focusTimer !== null) {
    clearTimeout(focusTimer);
    focusTimer = null;
  }
  focusedDefectId.value = '';
  focusedPanel.value = false;

  await nextTick();
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const cardEl = defectCardMap.get(target.id);
      cardEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      focusedDefectId.value = target.id;
      focusedPanel.value = true;
      focusTimer = setTimeout(() => {
        focusedDefectId.value = '';
        focusedPanel.value = false;
        focusTimer = null;
      }, FOCUS_HIGHLIGHT_MS);
    });
  });
};

onMounted(() => {
  void triggerFocusFromQuery(route.query.focus);
});

watch(
  () => route.query.focus,
  (nextFocus) => {
    void triggerFocusFromQuery(nextFocus);
  },
);

onBeforeUnmount(() => {
  if (focusTimer !== null) {
    clearTimeout(focusTimer);
    focusTimer = null;
  }
});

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
  if ($q.screen.lt.md) {
    detailPanelRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

const scrollToList = (): void => {
  defectListRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
