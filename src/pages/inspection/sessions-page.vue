<template>
  <q-page class="hs-page-canvas">
    <section class="hs-page-inner">
      <header class="row items-center justify-between q-mb-md q-gutter-y-sm hs-fade-section">
        <h1 class="text-h5 text-weight-bold text-primary q-ma-none">{{ t('sessions.title') }}</h1>
        <section class="row q-gutter-sm hs-mobile-stack-actions">
          <q-btn
            flat
            no-caps
            icon="privacy_tip"
            :label="t('sessions.pdpaGuideBtn')"
            class="hs-btn-outline q-px-md"
            @click="pdpaInfoDialog = true"
          />
          <q-btn
            no-caps
            unelevated
            icon="add_circle"
            :label="t('sessions.newSessionBtn')"
            class="hs-btn-primary q-px-md"
            @click="newSessionDialog = true"
          />
        </section>
      </header>

      <q-card flat class="hs-card q-px-lg q-py-md q-mb-lg hs-fade-section hs-stagger-1">
        <section class="row items-center justify-between q-col-gutter-md">
          <article class="col-12 col-sm-6 col-md-4">
            <q-input
              v-model="searchQuery"
              outlined
              dense
              clearable
              hide-bottom-space
              bg-color="white"
              :placeholder="t('sessions.searchPlaceholder')"
              :rules="[optionalTextRule(80)]"
            >
              <template #prepend>
                <q-icon name="search" color="primary" />
              </template>
            </q-input>
          </article>
          <article class="col-12 col-sm-6 col-md-3">
            <q-select
              v-model="statusFilter"
              :options="statusFilterOptions"
              emit-value
              map-options
              outlined
              dense
              hide-bottom-space
              bg-color="white"
            />
          </article>
          <article class="col-12 col-md-5 hs-align-end-md">
            <q-chip
              color="green-1"
              text-color="primary"
              icon="verified"
              class="text-caption text-weight-bold q-px-md q-ma-none"
              style="height: 40px; max-width: 100%"
            >
              <span class="ellipsis">{{ t('sessions.activeFormBadge') }}</span>
            </q-chip>
          </article>
        </section>
      </q-card>

      <section class="column hs-fade-section hs-stagger-2" style="gap: 16px">
        <q-card
          v-for="session in filteredSessions"
          :key="session.id"
          flat
          class="hs-card hs-card-hover q-pa-lg"
        >
          <section class="row items-center justify-between q-col-gutter-md">
            <article class="col-12 col-lg">
              <section class="row items-center q-gutter-xs q-mb-sm">
                <status-badge tone="info" :label="session.id" />
                <status-badge :tone="sessionTone(session.status)" :label="sessionLabel(session)" />
                <status-badge
                  v-if="redCountForSession(session.id) > 0"
                  tone="fail"
                  :label="t('sessions.defectCountBadge', { count: redCountForSession(session.id) })"
                />
              </section>
              <h2 class="text-h6 text-weight-bold text-primary q-mt-none q-mb-xs">
                {{ demoStore.getHospitalById(session.hospitalId).name }}
                <span class="text-body2 text-weight-medium text-grey-7">
                  ({{
                    demoStore.getHospitalById(session.hospitalId).buildingType === 'A'
                      ? t('admin.hospitalTypeA')
                      : t('admin.hospitalTypeB')
                  }})
                </span>
              </h2>
              <p class="text-body2 text-grey-7 q-ma-none">
                {{ session.areaSummary }} · {{ session.inspectorName }} ·
                {{ session.inspectedDate }}
              </p>
            </article>

            <section
              class="col-12 col-lg-auto hs-align-end-md"
              style="gap: 10px; flex-shrink: 0"
            >
              <q-btn
                v-if="!session.locked"
                flat
                no-caps
                class="hs-btn-outline q-px-md hs-nowrap"
                style="min-height: 40px"
                :label="t('sessions.equipmentTabBtn')"
                @click="openSessionPath(session.id, '/equipment')"
              />
              <q-btn
                flat
                no-caps
                class="hs-btn-outline q-px-md hs-nowrap"
                style="min-height: 40px"
                :label="
                  session.locked ? t('sessions.approvedReportBtn') : t('sessions.viewReportBtn')
                "
                @click="openSessionPath(session.id, '/report')"
              />
              <q-btn
                v-if="!session.locked"
                no-caps
                unelevated
                icon-right="arrow_forward"
                :label="t('sessions.startChecklistBtn')"
                class="hs-btn-primary q-px-lg hs-nowrap"
                style="min-height: 40px"
                @click="openSessionPath(session.id, '/checklist')"
              />
            </section>
          </section>
        </q-card>
      </section>
    </section>

    <q-dialog v-model="newSessionDialog" persistent>
      <q-card>
        <q-card-section class="row items-center justify-between no-wrap">
          <span class="hs-dialog-title">
            {{ t('sessions.newModalTitle') }}
          </span>
          <q-btn v-close-popup flat round dense icon="close" aria-label="Close dialog" />
        </q-card-section>
        <q-form ref="newFormRef" @submit.prevent="onCreateSession">
          <q-card-section class="column" style="gap: 14px">
            <q-select
              v-model="draftHospitalId"
              :options="hospitalOptions"
              emit-value
              map-options
              outlined
              dense
              hide-bottom-space
              :label="t('sessions.selectHospital')"
            />
            <q-input
              v-model="draftArea"
              outlined
              dense
              hide-bottom-space
              :label="t('sessions.selectBuilding')"
              :rules="[requiredTextRule(3, 120)]"
            />
            <q-select
              v-model="draftInstrumentId"
              :options="instrumentOptions"
              emit-value
              map-options
              outlined
              dense
              hide-bottom-space
              :label="t('sessions.selectInstrument')"
            />
            <q-banner rounded class="bg-green-1 text-primary q-pa-md">
              <p class="text-subtitle2 text-weight-bold q-mt-none q-mb-xs">
                {{ t('sessions.pdpaModalTitle') }}
              </p>
              <p class="text-caption q-mb-sm">{{ t('sessions.pdpaNoticeBody') }}</p>
              <q-checkbox
                v-model="pdpaAccepted"
                dense
                color="primary"
                :label="t('sessions.pdpaCheck')"
              />
            </q-banner>
          </q-card-section>
          <q-card-actions align="right">
            <q-btn v-close-popup flat no-caps :label="t('common.cancel')" />
            <q-btn
              type="submit"
              no-caps
              unelevated
              :disable="!pdpaAccepted"
              :label="t('sessions.confirmCreate')"
              class="hs-btn-primary"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>

    <q-dialog v-model="pdpaInfoDialog">
      <q-card>
        <q-card-section class="row items-center justify-between no-wrap">
          <span class="hs-dialog-title">
            {{ t('sessions.pdpaModalTitle') }}
          </span>
          <q-btn v-close-popup flat round dense icon="close" aria-label="Close dialog" />
        </q-card-section>
        <q-card-section>
          <p class="text-body2 text-grey-8 q-ma-none" style="line-height: 1.65">
            {{ t('sessions.pdpaNoticeBody') }}
          </p>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn
            v-close-popup
            no-caps
            unelevated
            class="hs-btn-primary"
            :label="t('common.close')"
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
import type { QForm } from 'quasar';
import { useAuthRoleStore } from '@/stores/auth-role.store';
import { useSafetyDemoStore } from '@/stores/safety-demo.store';
import { useValidation } from '@/composables/use-validation';
import { useNotify } from '@/composables/use-notify';
import StatusBadge from '@/components/base/status-badge.vue';
import type { InspectionSession, SessionStatus } from '@/types/domain.types';

const router = useRouter();
const { t } = useI18n();
const authStore = useAuthRoleStore();
const demoStore = useSafetyDemoStore();
const { requiredTextRule, optionalTextRule } = useValidation();
const { showSuccess } = useNotify();

const searchQuery = ref<string>('');
const statusFilter = ref<string>('all');
const newSessionDialog = ref<boolean>(false);
const pdpaInfoDialog = ref<boolean>(false);
const newFormRef = ref<QForm | null>(null);
const draftHospitalId = ref<string>('hosp-chonburi');
const draftArea = ref<string>('อาคารผู้ป่วยใน 9 ชั้น และระบบออกซิเจน');
const draftInstrumentId = ref<string>('inst-pg05');
const pdpaAccepted = ref<boolean>(false);

const statusFilterOptions = computed(() => [
  { label: t('sessions.statusAll'), value: 'all' },
  { label: t('report.draftBadge'), value: 'in-progress' },
  { label: t('report.pendingBadge'), value: 'pending-approval' },
  { label: t('report.lockedBadge'), value: 'approved' },
  { label: t('report.returnedBadge'), value: 'returned' },
]);

const hospitalOptions = computed(() =>
  demoStore.hospitals.map((h) => ({
    label: `${h.name} (${h.buildingType === 'A' ? t('common.buildingTypeShortA') : t('common.buildingTypeShortB')} · ${h.beds} ${t('common.beds')})`,
    value: h.id,
  })),
);

const instrumentOptions = computed(() =>
  demoStore.instruments.map((i) => ({
    label: `${i.code} · ${i.name} (${i.status === 'expired' ? t('admin.calExpired') : t('admin.calValid')})`,
    value: i.id,
  })),
);

const filteredSessions = computed(() =>
  demoStore.sessions.filter((s) => {
    const q = (searchQuery.value ?? '').trim().toLowerCase();
    const hospName = demoStore.getHospitalById(s.hospitalId).name.toLowerCase();
    const matchText = !q || s.id.toLowerCase().includes(q) || hospName.includes(q);
    const matchStatus = statusFilter.value === 'all' || s.status === statusFilter.value;
    return matchText && matchStatus;
  }),
);

const redCountForSession = (sessionId: string): number =>
  demoStore.checklist.filter((c) => c.sessionId === sessionId && c.status === 'fail').length;

const sessionTone = (status: SessionStatus): 'warn' | 'info' | 'locked' | 'fail' => {
  if (status === 'in-progress') return 'warn';
  if (status === 'pending-approval') return 'info';
  if (status === 'approved') return 'locked';
  return 'fail';
};

const sessionLabel = (session: InspectionSession): string => {
  if (session.status === 'in-progress') return t('report.draftBadge');
  if (session.status === 'pending-approval')
    return `${t('report.pendingBadge')} (Rev.${session.revision})`;
  if (session.status === 'approved') return `${t('report.lockedBadge')} (Rev.${session.revision})`;
  return t('report.returnedBadge');
};

const openSessionPath = async (sessionId: string, path: string): Promise<void> => {
  demoStore.activeSessionId = sessionId;
  await router.push(path);
};

const onCreateSession = async (): Promise<void> => {
  const valid = await newFormRef.value?.validate();
  if (!valid || !pdpaAccepted.value) return;
  const created = demoStore.addSession({
    hospitalId: draftHospitalId.value,
    areaSummary: draftArea.value,
    instrumentId: draftInstrumentId.value,
    actorName: authStore.currentProfile.userName,
    actorLicense: authStore.currentProfile.licenseOrTitle,
  });
  newSessionDialog.value = false;
  pdpaAccepted.value = false;
  showSuccess(t('sessions.createdSuccess', { id: created.id }));
  await router.push('/equipment');
};
</script>
