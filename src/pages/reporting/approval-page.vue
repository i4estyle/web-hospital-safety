<template>
  <q-page class="hs-page-canvas">
    <section class="hs-page-inner">
      <header class="row items-center justify-between q-mb-md hs-fade-section">
        <h1 class="text-h5 text-weight-bold text-primary q-ma-none">{{ t('approval.title') }}</h1>
        <status-badge tone="info" :label="authStore.currentProfile.userName" />
      </header>

      <section class="row q-col-gutter-md hs-fade-section hs-stagger-1">
        <aside ref="queueListRef" class="col-12 col-md-4">
          <q-card flat class="hs-card q-pa-md">
            <section class="row wrap hs-filter-rail q-mb-md" style="gap: 8px">
              <button
                v-for="tab in [
                  {
                    label: t('approval.tabPending'),
                    count: pendingList.length,
                    value: 'pending-approval' as const,
                    dotClass: 'hs-dot-warn',
                  },
                  {
                    label: t('approval.tabReturned'),
                    count: returnedList.length,
                    value: 'returned' as const,
                    dotClass: 'hs-dot-fail',
                  },
                  {
                    label: t('approval.tabApproved'),
                    count: approvedList.length,
                    value: 'approved' as const,
                    dotClass: 'hs-dot-pass',
                  },
                ]"
                :key="tab.value"
                type="button"
                :class="['hs-filter-pill', queueTab === tab.value ? 'hs-filter-pill-active' : '']"
                @click="queueTab = tab.value"
              >
                <span :class="['hs-filter-dot', tab.dotClass]" aria-hidden="true" />
                <span>{{ tab.label }}</span>
                <span class="hs-filter-count hs-tabular">{{ tab.count }}</span>
              </button>
            </section>

            <section class="q-gutter-y-sm">
              <q-card
                v-for="s in currentQueue"
                :key="s.id"
                flat
                bordered
                clickable
                :class="[
                  'rounded-borders q-pa-md cursor-pointer hs-card-hover',
                  selectedId === s.id ? 'bg-green-1' : 'bg-white',
                ]"
                @click="selectQueueSession(s.id)"
              >
                <header class="row items-center justify-between q-mb-xs">
                  <span class="text-caption text-weight-bold text-primary hs-tabular">
                    {{ s.reportNo }} (Rev.{{ s.revision }})
                  </span>
                  <status-badge
                    :tone="
                      s.status === 'approved' ? 'locked' : s.status === 'returned' ? 'fail' : 'warn'
                    "
                    :label="
                      s.status === 'approved'
                        ? t('approval.tabApproved')
                        : s.status === 'returned'
                          ? t('approval.tabReturned')
                          : t('approval.tabPending')
                    "
                  />
                </header>
                <p class="text-body2 text-weight-bold text-primary q-my-xs">
                  {{ demoStore.getHospitalById(s.hospitalId).name }}
                </p>
                <span class="text-caption text-grey-7"
                  >{{ s.inspectorName }} · {{ s.inspectedDate }}</span
                >
              </q-card>
              <p
                v-if="currentQueue.length === 0"
                class="text-center text-caption text-grey-6 q-pa-md"
              >
                {{ t('common.noData') }}
              </p>
            </section>
          </q-card>
        </aside>

        <section ref="reviewPanelRef" class="col-12 col-md-8">
          <q-card v-if="selectedSession" flat class="hs-card q-pa-md q-pa-sm-lg">
            <section class="hs-mobile-back-bar">
              <q-btn
                flat
                dense
                no-caps
                icon="arrow_upward"
                :label="t('approval.title')"
                class="hs-btn-outline q-px-sm text-caption"
                @click="scrollToQueue"
              />
            </section>
            <section class="row q-gutter-xs q-mb-md bg-green-1 rounded-borders q-pa-sm">
              <q-chip
                dense
                color="white"
                text-color="positive"
                icon="check_circle"
                class="text-caption"
              >
                {{ t('approval.checkCalibration') }}
              </q-chip>
              <q-chip
                dense
                color="white"
                text-color="positive"
                icon="check_circle"
                class="text-caption"
              >
                {{ t('approval.checkRedFilled') }}
              </q-chip>
              <q-chip
                dense
                color="white"
                text-color="positive"
                icon="check_circle"
                class="text-caption"
              >
                {{ t('approval.checkPdpa') }}
              </q-chip>
            </section>

            <header class="row items-center justify-between q-mb-md q-gutter-y-sm">
              <section class="column">
                <span class="text-h6 text-weight-bold text-primary">
                  {{ selectedSession.reportNo }} (Rev.{{ selectedSession.revision }}) —
                  {{ demoStore.getHospitalById(selectedSession.hospitalId).name }}
                </span>
                <span class="text-caption text-grey-7">
                  {{ selectedSession.areaSummary }} · {{ selectedSession.inspectedDate }}
                </span>
              </section>
              <q-btn
                flat
                dense
                no-caps
                icon="open_in_new"
                :label="t('approval.openFullReport')"
                class="hs-btn-outline q-px-md text-caption"
                @click="openFullReport(selectedSession.id)"
              />
            </header>

            <section class="row q-col-gutter-md q-mb-md">
              <article class="col-12 col-sm-6">
                <q-card flat bordered class="rounded-borders q-pa-sm">
                  <q-img
                    src="/images/stair-before.jpg?v=5"
                    :ratio="16 / 9"
                    class="rounded-borders"
                  />
                  <footer class="row items-center justify-between q-mt-xs">
                    <span class="text-caption text-grey-7">ENV-L02: บันไดชั้น 4 (72 Lux)</span>
                    <status-badge tone="pass" label="PDPA ผ่าน" />
                  </footer>
                </q-card>
              </article>
              <article class="col-12 col-sm-6">
                <q-card flat class="hs-card-red q-pa-md full-height">
                  <p class="text-caption text-weight-bold text-negative q-mt-none q-mb-sm">
                    {{ t('approval.redListTitle') }}
                  </p>
                  <section class="q-gutter-y-xs">
                    <q-card
                      v-for="item in failedItems.slice(0, 4)"
                      :key="item.id"
                      flat
                      class="bg-white rounded-borders q-px-sm q-py-xs row items-center justify-between"
                    >
                      <span class="text-caption text-weight-medium"
                        >{{ item.code }} · {{ item.title }}</span
                      >
                      <span class="text-caption text-weight-bold text-negative hs-tabular">
                        {{ item.measuredValue }} {{ item.unit }}
                      </span>
                    </q-card>
                  </section>
                </q-card>
              </article>
            </section>

            <q-separator class="q-my-md" />

            <footer class="row items-center justify-between q-gutter-sm">
              <template v-if="!selectedSession.locked">
                <q-btn
                  flat
                  no-caps
                  icon="undo"
                  color="negative"
                  :label="t('approval.returnBtn')"
                  class="rounded-borders q-px-md"
                  style="border: 1px solid #fca5a5"
                  @click="returnDialog = true"
                />
                <q-btn
                  no-caps
                  unelevated
                  icon="draw"
                  :label="t('approval.approveBtn')"
                  class="hs-btn-primary q-px-lg"
                  @click="openEsignDialog"
                />
              </template>
              <template v-else>
                <status-badge
                  tone="locked"
                  :label="`${t('report.lockedBadge')} · ${selectedSession.approvedBy ?? ''}`"
                />
                <q-btn
                  flat
                  no-caps
                  icon="post_add"
                  :label="t('approval.newRevisionBtn')"
                  class="hs-btn-outline q-px-md"
                  @click="revisionDialog = true"
                />
              </template>
            </footer>
          </q-card>
        </section>
      </section>
    </section>

    <q-dialog v-model="returnDialog" persistent>
      <q-card>
        <q-card-section class="row items-center justify-between no-wrap">
          <span class="hs-dialog-title text-negative">
            {{ t('approval.returnModalTitle') }}
          </span>
          <q-btn v-close-popup flat round dense icon="close" aria-label="Close dialog" />
        </q-card-section>
        <q-form ref="returnFormRef" @submit.prevent="onConfirmReturn">
          <q-card-section class="column" style="gap: 14px">
            <q-select
              v-model="returnReason"
              :options="RETURN_REASONS"
              outlined
              dense
              hide-bottom-space
              :label="t('approval.returnReasonLabel')"
              :rules="[requiredTextRule(2, 100)]"
            />
            <q-input
              v-model="returnComment"
              type="textarea"
              rows="3"
              outlined
              dense
              hide-bottom-space
              :label="t('approval.returnCommentLabel')"
              :rules="[requiredTextRule(5, 300)]"
            />
          </q-card-section>
          <q-card-actions align="right">
            <q-btn v-close-popup flat no-caps :label="t('common.cancel')" />
            <q-btn
              type="submit"
              no-caps
              unelevated
              color="negative"
              :label="t('approval.returnBtn')"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>

    <q-dialog v-model="esignDialog" persistent>
      <q-card>
        <q-card-section class="row items-center justify-between no-wrap">
          <span class="hs-dialog-title">
            {{ t('approval.esignModalTitle') }}
          </span>
          <q-btn v-close-popup flat round dense icon="close" aria-label="Close dialog" />
        </q-card-section>
        <q-form ref="esignFormRef" @submit.prevent="onConfirmApprove">
          <q-card-section class="column" style="gap: 14px">
            <q-banner rounded class="bg-green-1 text-primary text-caption">
              {{ t('approval.esignLegalNote') }}
            </q-banner>
            <q-input
              v-model="signerName"
              outlined
              dense
              hide-bottom-space
              :label="t('approval.esignSignerLabel')"
              :rules="[requiredTextRule(3, 80)]"
            />
            <q-input
              v-model="signerPin"
              outlined
              dense
              hide-bottom-space
              type="password"
              maxlength="6"
              :label="t('approval.esignPinLabel')"
              :rules="[pinRule()]"
            />
          </q-card-section>
          <q-card-actions align="right">
            <q-btn v-close-popup flat no-caps :label="t('common.cancel')" />
            <q-btn
              type="submit"
              no-caps
              unelevated
              class="hs-btn-primary"
              :label="t('approval.approveBtn')"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>

    <q-dialog v-model="revisionDialog" persistent>
      <q-card>
        <q-card-section class="row items-center justify-between no-wrap">
          <span class="hs-dialog-title">
            {{ t('approval.revisionModalTitle') }}
          </span>
          <q-btn v-close-popup flat round dense icon="close" aria-label="Close dialog" />
        </q-card-section>
        <q-form ref="revFormRef" @submit.prevent="onConfirmRevision">
          <q-card-section>
            <q-input
              v-model="revisionReason"
              type="textarea"
              rows="3"
              outlined
              dense
              hide-bottom-space
              :label="t('approval.revisionReasonLabel')"
              :rules="[requiredTextRule(5, 250)]"
            />
          </q-card-section>
          <q-card-actions align="right">
            <q-btn v-close-popup flat no-caps :label="t('common.cancel')" />
            <q-btn
              type="submit"
              no-caps
              unelevated
              class="hs-btn-primary"
              :label="t('common.confirm')"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useQuasar } from 'quasar';
import type { QForm } from 'quasar';
import { useAuthRoleStore } from '@/stores/auth-role.store';
import { useSafetyDemoStore } from '@/stores/safety-demo.store';
import { useValidation } from '@/composables/use-validation';
import { useNotify } from '@/composables/use-notify';
import StatusBadge from '@/components/base/status-badge.vue';
import type { SessionStatus } from '@/types/domain.types';

const RETURN_REASONS = [
  'หลักฐานภาพถ่ายไม่ชัดเจนหรือเข้าข่ายข้อมูลส่วนบุคคล (PDPA)',
  'ข้อมูลสาเหตุหรือคำแนะนำจุดสีแดงยังไม่ครบถ้วน',
  'หน่วยวัดหรือเกณฑ์มาตรฐานไม่สอดคล้องกับประเภทพื้นที่',
];

const $q = useQuasar();
const router = useRouter();
const { t } = useI18n();
const authStore = useAuthRoleStore();
const demoStore = useSafetyDemoStore();
const { requiredTextRule, pinRule } = useValidation();
const { showSuccess, showWarning } = useNotify();

const queueTab = ref<SessionStatus>('pending-approval');
const selectedId = ref<string>('INS-2569-013');
const queueListRef = ref<HTMLElement | null>(null);
const reviewPanelRef = ref<HTMLElement | null>(null);

const selectQueueSession = (id: string): void => {
  selectedId.value = id;
  if ($q.screen.lt.md) {
    reviewPanelRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

const scrollToQueue = (): void => {
  queueListRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};
const returnDialog = ref<boolean>(false);
const esignDialog = ref<boolean>(false);
const revisionDialog = ref<boolean>(false);

const returnFormRef = ref<QForm | null>(null);
const esignFormRef = ref<QForm | null>(null);
const revFormRef = ref<QForm | null>(null);

const returnReason = ref<string>(RETURN_REASONS[0]!);
const returnComment = ref<string>('');
const signerName = ref<string>(authStore.currentProfile.userName);
const signerPin = ref<string>('123456');
const revisionReason = ref<string>('');

const pendingList = computed(() =>
  demoStore.sessions.filter((s) => s.status === 'pending-approval'),
);

const returnedList = computed(() => demoStore.sessions.filter((s) => s.status === 'returned'));

const approvedList = computed(() => demoStore.sessions.filter((s) => s.status === 'approved'));

const currentQueue = computed(() => {
  if (queueTab.value === 'pending-approval') return pendingList.value;
  if (queueTab.value === 'returned') return returnedList.value;
  return approvedList.value;
});

watch(currentQueue, (list) => {
  if (list.length > 0 && !list.some((s) => s.id === selectedId.value)) {
    selectedId.value = list[0]!.id;
  }
});

const selectedSession = computed(
  () => currentQueue.value.find((s) => s.id === selectedId.value) ?? currentQueue.value[0] ?? null,
);

const failedItems = computed(() => demoStore.checklist.filter((c) => c.status === 'fail'));

const openFullReport = async (sessionId: string): Promise<void> => {
  demoStore.activeSessionId = sessionId;
  await router.push('/report');
};

const openEsignDialog = (): void => {
  signerName.value = authStore.currentProfile.userName;
  signerPin.value = '123456';
  esignDialog.value = true;
};

const onConfirmApprove = async (): Promise<void> => {
  const valid = await esignFormRef.value?.validate();
  if (!valid || !selectedSession.value) return;
  const rpt = selectedSession.value.reportNo;
  demoStore.approveSessionReport(selectedSession.value.id, signerName.value);
  esignDialog.value = false;
  queueTab.value = 'approved';
  showSuccess(t('approval.approvedToast', { id: rpt }));
};

const onConfirmReturn = async (): Promise<void> => {
  const valid = await returnFormRef.value?.validate();
  if (!valid || !selectedSession.value) return;
  const rpt = selectedSession.value.reportNo;
  demoStore.returnSessionReport(
    selectedSession.value.id,
    returnReason.value,
    returnComment.value,
    authStore.currentProfile.userName,
  );
  returnDialog.value = false;
  returnComment.value = '';
  queueTab.value = 'returned';
  showWarning(t('approval.returnedToast', { id: rpt }));
};

const onConfirmRevision = async (): Promise<void> => {
  const valid = await revFormRef.value?.validate();
  if (!valid || !selectedSession.value) return;
  const created = demoStore.createNewRevision(
    selectedSession.value.id,
    revisionReason.value,
    authStore.currentProfile.userName,
  );
  revisionDialog.value = false;
  revisionReason.value = '';
  if (created) {
    showSuccess(t('approval.revisionCreatedToast', { rev: `Rev.${created.revision}` }));
    await router.push('/report');
  }
};
</script>
