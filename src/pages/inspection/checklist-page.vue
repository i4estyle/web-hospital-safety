<template>
  <q-page class="hs-page-canvas">
    <section class="hs-page-inner">
      <header class="row items-center justify-between q-mb-md q-gutter-y-sm hs-fade-section">
        <section class="row items-center q-gutter-sm wrap">
          <h1 class="text-h6 text-weight-bold text-primary q-ma-none">
            {{ demoStore.activeSession.id }} · {{ currentHospital.name }}
          </h1>
          <status-badge tone="info" :label="`${evaluatedCount}/${sessionItems.length}`" />
          <status-badge tone="pass" :label="`${t('checklist.btnPass')} ${passCount}`" />
          <status-badge tone="fail" :label="`${t('checklist.btnFail')} ${failCount}`" />
          <status-badge tone="pending" :label="`N/A ${naCount}`" />
        </section>

        <section class="row q-gutter-sm hs-mobile-stack-actions">
          <q-btn
            flat
            no-caps
            icon="save"
            :label="t('checklist.btnSaveDraft')"
            class="hs-btn-outline q-px-md"
            @click="showSuccess(t('checklist.savedToast'))"
          />
          <q-btn
            no-caps
            unelevated
            icon-right="arrow_forward"
            :label="t('checklist.generateReportBtn')"
            class="hs-btn-primary q-px-md"
            @click="onGenerateReport"
          />
        </section>
      </header>

      <q-card
        flat
        :class="[
          hasExpiredInstrument ? 'bg-amber-1' : 'bg-white',
          'hs-card q-pa-sm q-mb-md hs-fade-section hs-stagger-1',
        ]"
      >
        <section class="row items-center justify-between q-col-gutter-sm">
          <section class="col-12 col-md-9 row items-center q-gutter-xs">
            <q-chip
              v-for="inst in sessionInstruments"
              :key="inst.id"
              dense
              :icon="inst.status === 'expired' ? 'error' : 'check_circle'"
              :color="inst.status === 'expired' ? 'red-1' : 'green-1'"
              :text-color="inst.status === 'expired' ? 'negative' : 'positive'"
              class="hs-wrap-chip text-caption text-weight-bold"
            >
              {{ inst.name }} #{{ inst.code }} —
              {{
                inst.status === 'expired'
                  ? `${t('admin.calExpired')} (${inst.expiresAt})`
                  : `${t('admin.calValid')} (${inst.expiresAt})`
              }}
            </q-chip>
            <span
              v-if="hasExpiredInstrument"
              class="text-caption text-negative text-weight-bold q-ml-xs"
            >
              {{ t('checklist.calibrationExpiredWarn') }}
            </span>
          </section>
          <section class="col-12 col-md-3 hs-align-end-md">
            <q-btn
              flat
              dense
              no-caps
              icon="swap_horiz"
              :label="t('checklist.changeInstrumentBtn')"
              class="hs-btn-outline q-px-sm text-caption"
              @click="instrumentDialog = true"
            />
          </section>
        </section>
      </q-card>

      <section class="row q-gutter-xs q-mb-md hs-filter-rail hs-fade-section hs-stagger-1">
        <q-chip
          v-for="cat in INSPECTION_CATEGORIES"
          :key="cat.id"
          clickable
          :icon="cat.icon"
          :color="activeCategory === cat.id ? 'primary' : 'white'"
          :text-color="activeCategory === cat.id ? 'white' : 'primary'"
          class="text-caption text-weight-bold q-px-md q-py-sm"
          style="border: 1px solid #d4e8dc"
          @click="activeCategory = cat.id"
        >
          {{ locale === 'en-US' ? cat.shortEn : cat.shortTh }}
          <q-badge v-if="failCountByCategory(cat.id) > 0" rounded color="negative" class="q-ml-xs">
            {{ failCountByCategory(cat.id) }}
          </q-badge>
        </q-chip>
      </section>

      <section class="q-gutter-y-md hs-fade-section hs-stagger-2">
        <q-card
          v-for="item in visibleItems"
          :key="item.id"
          flat
          :class="[item.status === 'fail' ? 'hs-card-red' : 'hs-card', 'q-pa-md']"
        >
          <q-banner
            v-if="item.status === 'fail'"
            dense
            rounded
            class="bg-negative text-white q-mb-md text-caption text-weight-bold"
          >
            <template #avatar>
              <q-icon name="warning" color="white" />
            </template>
            {{
              t('checklist.redAlertBanner', {
                value: item.measuredValue || '-',
                unit: item.unit,
                criteria: `${item.criteriaText} (${item.lawRef})`,
              })
            }}
          </q-banner>

          <section class="row items-start justify-between q-col-gutter-md">
            <article class="col-12 col-md-8">
              <section class="row items-center q-gutter-xs q-mb-xs">
                <span
                  :class="[
                    'text-caption text-weight-bold hs-tabular',
                    item.status === 'fail' ? 'text-negative' : 'text-secondary',
                  ]"
                >
                  {{ item.code }} · {{ item.building }}
                </span>
                <status-badge :tone="checkTone(item.status)" :label="checkLabel(item.status)" />
              </section>

              <h2 class="text-subtitle1 text-weight-bold text-primary q-my-xs">
                {{ item.title }}
              </h2>
              <p class="text-caption text-grey-7 q-mb-sm">
                {{ t('checklist.criteriaPrefix') }}
                <strong class="text-primary">{{ item.criteriaText }}</strong>
                ({{ item.lawRef }})
              </p>

              <section class="row items-center q-col-gutter-sm q-mb-sm">
                <article class="col-12 col-sm-5">
                  <q-input
                    v-if="item.operator !== 'boolean'"
                    :model-value="item.measuredValue"
                    outlined
                    rounded
                    dense
                    :disable="item.status === 'na'"
                    :bg-color="item.status === 'fail' ? 'white' : 'green-1'"
                    :label="`${t('checklist.measuredLabel')} (${item.unit})`"
                    :placeholder="t('checklist.measuredPlaceholder')"
                    :rules="[numericRangeRule(item.plausibleMin, item.plausibleMax)]"
                    @update:model-value="onValueInput(item, $event)"
                  >
                    <template #append>
                      <span class="text-caption text-grey-7">{{ item.unit }}</span>
                    </template>
                  </q-input>

                  <q-btn-toggle
                    v-else
                    :model-value="item.status"
                    spread
                    no-caps
                    unelevated
                    rounded
                    toggle-color="primary"
                    color="white"
                    text-color="primary"
                    :options="[
                      { label: t('checklist.btnPass'), value: 'pass' },
                      { label: t('checklist.btnFail'), value: 'fail' },
                      { label: t('checklist.btnNa'), value: 'na' },
                    ]"
                    @update:model-value="onManualStatus(item, $event)"
                  />
                </article>

                <article class="col-12 col-sm-7 row items-center q-gutter-xs">
                  <q-btn
                    v-if="item.operator !== 'boolean'"
                    flat
                    dense
                    no-caps
                    size="sm"
                    :color="item.status === 'na' ? 'primary' : 'grey-7'"
                    :label="t('checklist.btnNa')"
                    class="hs-btn-outline q-px-sm"
                    @click="toggleNa(item)"
                  />
                  <q-btn
                    flat
                    dense
                    no-caps
                    size="sm"
                    icon="photo_camera"
                    :label="item.photoName || t('checklist.attachPhotoBtn')"
                    class="hs-btn-outline q-px-sm"
                    @click="attachMockPhoto(item)"
                  />
                  <q-chip
                    dense
                    color="red-1"
                    text-color="negative"
                    icon="privacy_tip"
                    class="text-caption"
                  >
                    {{ t('checklist.pdpaPhotoTag') }}
                  </q-chip>
                </article>
              </section>
            </article>

            <aside v-if="item.photoUrl" class="col-12 col-md-4 hs-align-end-md">
              <q-img
                :src="item.photoUrl"
                :ratio="16 / 9"
                class="rounded-borders"
                style="max-width: 220px; border: 1px solid #d4e8dc"
              />
            </aside>
          </section>

          <transition name="hs-slide-expand">
            <q-card
              v-if="item.status === 'fail'"
              flat
              bordered
              class="bg-white rounded-borders q-pa-md q-mt-sm"
            >
              <header class="row items-center justify-between q-mb-xs">
                <span class="text-caption text-weight-bold text-negative">
                  {{ t('checklist.causeLabel') }} *
                </span>
                <q-checkbox
                  :model-value="item.investigating"
                  dense
                  size="sm"
                  color="negative"
                  :label="t('checklist.investigatingCheck')"
                  @update:model-value="
                    demoStore.updateChecklistDetails(item.id, { investigating: Boolean($event) })
                  "
                />
              </header>
              <q-input
                :model-value="item.cause"
                type="textarea"
                rows="2"
                outlined
                rounded
                dense
                :disable="item.investigating"
                :rules="item.investigating ? [] : [requiredTextRule(3, 300)]"
                class="q-mb-sm"
                @update:model-value="
                  demoStore.updateChecklistDetails(item.id, { cause: String($event ?? '') })
                "
              />
              <span class="text-caption text-weight-bold text-negative block q-mb-xs">
                {{ t('checklist.recommendationLabel') }} *
              </span>
              <q-input
                :model-value="item.recommendation"
                type="textarea"
                rows="2"
                outlined
                rounded
                dense
                :rules="[requiredTextRule(3, 300)]"
                @update:model-value="
                  demoStore.updateChecklistDetails(item.id, {
                    recommendation: String($event ?? ''),
                  })
                "
              />
              <p
                class="text-caption text-negative q-mt-sm q-mb-none row items-center q-gutter-x-xs"
              >
                <q-icon name="notifications_active" size="16px" />
                <span>{{ t('checklist.autoNotifyNote') }}</span>
              </p>
            </q-card>
          </transition>

          <transition name="hs-slide-expand">
            <section v-if="item.status === 'na'" class="q-mt-sm">
              <q-input
                :model-value="item.naReason"
                outlined
                rounded
                dense
                bg-color="grey-1"
                :label="t('checklist.naReasonLabel')"
                :rules="[requiredTextRule(3, 200)]"
                @update:model-value="
                  demoStore.updateChecklistDetails(item.id, { naReason: String($event ?? '') })
                "
              />
            </section>
          </transition>
        </q-card>
      </section>
    </section>

    <q-dialog v-model="instrumentDialog">
      <q-card>
        <q-card-section class="row items-center justify-between no-wrap">
          <span class="hs-dialog-title">
            {{ t('checklist.switchInstrumentTitle') }}
          </span>
          <q-btn v-close-popup flat round dense icon="close" aria-label="Close dialog" />
        </q-card-section>
        <q-card-section>
          <q-select
            v-model="selectedReplacementInstrument"
            :options="validInstrumentOptions"
            emit-value
            map-options
            outlined
            dense
            hide-bottom-space
          />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn v-close-popup flat no-caps :label="t('common.cancel')" />
          <q-btn
            no-caps
            unelevated
            class="hs-btn-primary"
            :label="t('common.confirm')"
            @click="onReplaceInstrument"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { INSPECTION_CATEGORIES, getCategoryEvidencePhotos } from '@/constants/mock-seed';
import { useAuthRoleStore } from '@/stores/auth-role.store';
import { useSafetyDemoStore } from '@/stores/safety-demo.store';
import { useValidation } from '@/composables/use-validation';
import { useNotify } from '@/composables/use-notify';
import { isChecklistRedAlertValid } from '@/utils/criteria-evaluator';
import { validateNumericMeasurement } from '@/utils/validators';
import StatusBadge from '@/components/base/status-badge.vue';
import type { CheckStatus, ChecklistItem, InspectionCategoryId } from '@/types/domain.types';

const router = useRouter();
const { t, locale } = useI18n();
const authStore = useAuthRoleStore();
const demoStore = useSafetyDemoStore();
const { requiredTextRule, numericRangeRule } = useValidation();
const { showSuccess, showError, showWarning } = useNotify();

const activeCategory = ref<InspectionCategoryId>('environment');
const instrumentDialog = ref<boolean>(false);
const selectedReplacementInstrument = ref<string>('inst-pg05');

const currentHospital = computed(() => demoStore.getHospitalById(authStore.hospitalId));

const sessionItems = computed(() =>
  demoStore.checklist.filter((c) => c.hospitalId === authStore.hospitalId),
);

const visibleItems = computed(() =>
  sessionItems.value.filter((c) => c.categoryId === activeCategory.value),
);

const passCount = computed<number>(
  () => sessionItems.value.filter((c) => c.status === 'pass').length,
);

const failCount = computed<number>(
  () => sessionItems.value.filter((c) => c.status === 'fail').length,
);

const naCount = computed<number>(() => sessionItems.value.filter((c) => c.status === 'na').length);

const evaluatedCount = computed<number>(() => passCount.value + failCount.value + naCount.value);

const sessionInstruments = computed(() =>
  demoStore.activeSession.instrumentIds
    .map((id) => demoStore.instruments.find((inst) => inst.id === id))
    .filter((i): i is NonNullable<typeof i> => Boolean(i)),
);

const hasExpiredInstrument = computed<boolean>(() =>
  sessionInstruments.value.some((i) => i.status === 'expired'),
);

const validInstrumentOptions = computed(() =>
  demoStore.instruments
    .filter((i) => i.status === 'valid')
    .map((i) => ({
      label: `#${i.code} · ${i.name} (${t('checklist.validUntil', { date: i.expiresAt })})`,
      value: i.id,
    })),
);

const failCountByCategory = (catId: InspectionCategoryId): number =>
  sessionItems.value.filter((c) => c.categoryId === catId && c.status === 'fail').length;

const checkTone = (status: CheckStatus): 'pass' | 'fail' | 'pending' => {
  if (status === 'pass') return 'pass';
  if (status === 'fail') return 'fail';
  return 'pending';
};

const checkLabel = (status: CheckStatus): string => {
  if (status === 'pass') return t('checklist.statusPass');
  if (status === 'fail') return t('checklist.statusFail');
  if (status === 'na') return t('checklist.statusNa');
  return t('checklist.statusPending');
};

const onValueInput = (item: ChecklistItem, val: string | number | null): void => {
  const raw = String(val ?? '');
  const err = validateNumericMeasurement(raw, item.plausibleMin, item.plausibleMax);
  if (err) {
    return;
  }
  const nextStatus = demoStore.updateChecklistMeasurement(
    item.id,
    raw,
    authStore.currentProfile.userName,
  );
  if (nextStatus === 'fail') {
    showWarning(`${item.code}: ${t('checklist.statusFail')} (${raw} ${item.unit})`);
  }
};

const onManualStatus = (item: ChecklistItem, next: CheckStatus): void => {
  demoStore.setChecklistStatusManual(item.id, next);
};

const toggleNa = (item: ChecklistItem): void => {
  demoStore.setChecklistStatusManual(item.id, item.status === 'na' ? 'pending' : 'na');
};

const attachMockPhoto = (item: ChecklistItem): void => {
  const pair = getCategoryEvidencePhotos(item.categoryId);
  demoStore.updateChecklistDetails(item.id, {
    photoName: `${item.code.toLowerCase()}_evidence.jpg`,
    photoUrl: item.status === 'fail' ? pair.before : pair.after,
  });
  showSuccess(`${item.code}: ${t('checklist.attachPhotoBtn')}`);
};

const onReplaceInstrument = (): void => {
  demoStore.replaceSessionExpiredInstrument(
    demoStore.activeSession.id,
    selectedReplacementInstrument.value,
    authStore.currentProfile.userName,
  );
  instrumentDialog.value = false;
  showSuccess(t('checklist.switchInstrumentDone'));
};

const onGenerateReport = async (): Promise<void> => {
  if (hasExpiredInstrument.value) {
    showError(t('checklist.expiredInstrumentBlock'));
    return;
  }
  const invalidRed = sessionItems.value.find((item) => !isChecklistRedAlertValid(item));
  if (invalidRed) {
    activeCategory.value = invalidRed.categoryId;
    showError(t('checklist.incompleteRedToast'));
    return;
  }
  await router.push('/report');
};
</script>
