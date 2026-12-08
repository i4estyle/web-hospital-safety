<template>
  <q-page class="hs-page-wrap">
    <section class="hs-page-inner">
      <section class="row items-center justify-between q-col-gutter-md q-mb-md hs-fade-up">
        <header class="col-12 col-md-auto">
          <h1 class="text-h6 text-weight-bold text-dark q-ma-none">{{ t('admin.title') }}</h1>
          <p class="text-caption text-grey-7 q-ma-none q-mt-xs">
            {{ t('app.ministry') }} · MOPH SSO & RBAC
          </p>
        </header>
        <nav class="col-12 col-md-auto row items-center q-gutter-sm hs-mobile-stack-actions">
          <q-btn
            outline
            no-caps
            rounded
            color="primary"
            icon="policy"
            :label="t('admin.goAuditBtn')"
            to="/audit"
          />
          <q-btn
            outline
            no-caps
            rounded
            color="negative"
            icon="restart_alt"
            :label="t('app.resetDemo')"
            @click="handleResetDemo"
          />
        </nav>
      </section>

      <section
        class="row items-center justify-between q-col-gutter-sm q-mb-md hs-fade-up hs-stagger-1"
      >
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
          v-if="activeTab === 'hospitals'"
          color="primary"
          unelevated
          no-caps
          rounded
          icon="add_business"
          :label="t('admin.addHospitalBtn')"
          @click="openHospitalDialog"
        />
        <q-btn
          v-else-if="activeTab === 'instruments'"
          color="primary"
          unelevated
          no-caps
          rounded
          icon="biotech"
          :label="t('admin.addInstrumentBtn')"
          @click="openInstrumentDialog"
        />
      </section>

      <q-card
        v-if="activeTab === 'hospitals'"
        flat
        class="hs-surface-card q-pa-md hs-fade-up hs-stagger-2"
      >
        <table-toolbar
          v-model="hospitalSearch"
          :total-count="filteredHospitals.length"
          @update:model-value="hospitalPagination.page = 1"
        />
        <q-table
          v-if="$q.screen.gt.xs"
          v-model:pagination="hospitalPagination"
          flat
          :rows="filteredHospitals"
          :columns="hospitalColumns"
          row-key="id"
          :no-data-label="t('common.noData')"
          wrap-cells
        >
          <template #body-cell-code="props">
            <q-td :props="props" class="hs-nowrap">
              <span class="text-weight-bold text-primary">{{
                (props.row as HospitalItem).code
              }}</span>
            </q-td>
          </template>
          <template #body-cell-beds="props">
            <q-td :props="props" class="hs-nowrap hs-tabular">
              {{ (props.row as HospitalItem).beds }}
            </q-td>
          </template>
          <template #body-cell-buildingType="props">
            <q-td :props="props">
              <status-badge
                :tone="(props.row as HospitalItem).buildingType === 'A' ? 'info' : 'warn'"
                :label="
                  (props.row as HospitalItem).buildingType === 'A'
                    ? t('admin.hospitalTypeA')
                    : t('admin.hospitalTypeB')
                "
              />
            </q-td>
          </template>
          <template #body-cell-buildings="props">
            <q-td :props="props" class="q-gutter-xs">
              <q-chip
                v-for="b in (props.row as HospitalItem).buildings"
                :key="b"
                dense
                size="sm"
                color="green-1"
                text-color="primary"
              >
                {{ b }}
              </q-chip>
            </q-td>
          </template>
          <template #bottom>
            <table-pagination
              v-model:page="hospitalPagination.page"
              v-model:rows-per-page="hospitalPagination.rowsPerPage"
              :total-rows="filteredHospitals.length"
            />
          </template>
        </q-table>

        <section v-else>
          <section class="hs-mobile-card-list">
            <article v-for="h in paginatedHospitals" :key="h.id" class="hs-mobile-row-card">
              <header class="hs-mobile-row-head">
                <section class="column" style="min-width: 0">
                  <span class="text-caption text-weight-bold text-primary hs-tabular">
                    {{ h.code }}
                  </span>
                  <span class="text-body2 text-weight-bold text-primary">{{ h.name }}</span>
                </section>
                <status-badge
                  :tone="h.buildingType === 'A' ? 'info' : 'warn'"
                  :label="h.buildingType === 'A' ? t('admin.hospitalTypeA') : t('admin.hospitalTypeB')"
                />
              </header>
              <section class="hs-mobile-meta-grid">
                <section class="hs-mobile-meta-item">
                  <span class="hs-mobile-meta-label">{{ t('common.beds') }}</span>
                  <span class="hs-mobile-meta-val hs-tabular">{{ h.beds }}</span>
                </section>
                <section class="hs-mobile-meta-item hs-mobile-meta-span-2">
                  <span class="hs-mobile-meta-label">{{ t('admin.colBuildings') }}</span>
                  <section class="row wrap q-gutter-xs q-mt-xs">
                    <q-chip
                      v-for="b in h.buildings"
                      :key="b"
                      dense
                      size="sm"
                      color="green-1"
                      text-color="primary"
                    >
                      {{ b }}
                    </q-chip>
                  </section>
                </section>
                <section class="hs-mobile-meta-item hs-mobile-meta-span-2">
                  <span class="hs-mobile-meta-label">{{ t('admin.colWastewaterRule') }}</span>
                  <span class="text-caption text-grey-7">{{ h.wastewaterNote }}</span>
                </section>
              </section>
            </article>
          </section>
          <table-pagination
            v-model:page="hospitalPagination.page"
            v-model:rows-per-page="hospitalPagination.rowsPerPage"
            :total-rows="filteredHospitals.length"
          />
        </section>
      </q-card>

      <q-card
        v-else-if="activeTab === 'users'"
        flat
        class="hs-surface-card q-pa-md hs-fade-up hs-stagger-2"
      >
        <table-toolbar
          v-model="userSearch"
          :total-count="filteredUsers.length"
          @update:model-value="userPagination.page = 1"
        />
        <q-table
          v-if="$q.screen.gt.xs"
          v-model:pagination="userPagination"
          flat
          :rows="filteredUsers"
          :columns="userColumns"
          row-key="id"
          :no-data-label="t('common.noData')"
          wrap-cells
        >
          <template #body-cell-username="props">
            <q-td :props="props">
              <span class="text-weight-bold text-dark">{{
                (props.row as SystemUserItem).fullName
              }}</span>
              <p class="text-caption text-grey-7 q-ma-none">
                {{ (props.row as SystemUserItem).username }}
              </p>
            </q-td>
          </template>
          <template #body-cell-roles="props">
            <q-td :props="props" class="q-gutter-xs">
              <q-chip
                v-for="r in (props.row as SystemUserItem).roles"
                :key="r"
                dense
                size="sm"
                color="green-1"
                text-color="primary"
                class="text-weight-bold"
              >
                {{ t(`roles.${r}`) }}
              </q-chip>
            </q-td>
          </template>
          <template #body-cell-hospitals="props">
            <q-td :props="props">
              {{ formatHospitalScope((props.row as SystemUserItem).hospitalIds) }}
            </q-td>
          </template>
          <template #body-cell-sso="props">
            <q-td :props="props">
              <status-badge
                :tone="(props.row as SystemUserItem).ssoLinked ? 'pass' : 'pending'"
                :label="(props.row as SystemUserItem).ssoLinked ? 'MOPH SSO' : 'Local'"
              />
            </q-td>
          </template>
          <template #body-cell-active="props">
            <q-td :props="props">
              <q-toggle
                :model-value="(props.row as SystemUserItem).active"
                color="primary"
                @update:model-value="toggleUser((props.row as SystemUserItem).id)"
              >
                <q-tooltip class="bg-primary text-white">
                  {{ (props.row as SystemUserItem).active ? 'Active' : 'Suspended' }}
                </q-tooltip>
              </q-toggle>
            </q-td>
          </template>
          <template #bottom>
            <table-pagination
              v-model:page="userPagination.page"
              v-model:rows-per-page="userPagination.rowsPerPage"
              :total-rows="filteredUsers.length"
            />
          </template>
        </q-table>

        <section v-else>
          <section class="hs-mobile-card-list">
            <article v-for="u in paginatedUsers" :key="u.id" class="hs-mobile-row-card">
              <header class="hs-mobile-row-head">
                <section class="column" style="min-width: 0">
                  <span class="text-body2 text-weight-bold text-primary">{{ u.fullName }}</span>
                  <span class="text-caption text-grey-7">{{ u.username }} · {{ u.department }}</span>
                </section>
                <status-badge
                  :tone="u.ssoLinked ? 'pass' : 'pending'"
                  :label="u.ssoLinked ? 'MOPH SSO' : 'Local'"
                />
              </header>
              <section class="hs-mobile-meta-grid">
                <section class="hs-mobile-meta-item hs-mobile-meta-span-2">
                  <span class="hs-mobile-meta-label">{{ t('admin.colRoles') }}</span>
                  <section class="row wrap q-gutter-xs q-mt-xs">
                    <q-chip
                      v-for="r in u.roles"
                      :key="r"
                      dense
                      size="sm"
                      color="green-1"
                      text-color="primary"
                      class="text-weight-bold"
                    >
                      {{ t(`roles.${r}`) }}
                    </q-chip>
                  </section>
                </section>
                <section class="hs-mobile-meta-item hs-mobile-meta-span-2">
                  <span class="hs-mobile-meta-label">{{ t('admin.colHospitalScope') }}</span>
                  <span class="hs-mobile-meta-val">{{ formatHospitalScope(u.hospitalIds) }}</span>
                </section>
              </section>
              <footer class="hs-mobile-row-actions">
                <q-toggle
                  :model-value="u.active"
                  color="primary"
                  :label="u.active ? t('admin.statusActive') : t('admin.statusSuspended')"
                  @update:model-value="toggleUser(u.id)"
                />
              </footer>
            </article>
          </section>
          <table-pagination
            v-model:page="userPagination.page"
            v-model:rows-per-page="userPagination.rowsPerPage"
            :total-rows="filteredUsers.length"
          />
        </section>
      </q-card>

      <q-card v-else flat class="hs-surface-card q-pa-md hs-fade-up hs-stagger-2">
        <table-toolbar
          v-model="instrumentSearch"
          :total-count="filteredInstruments.length"
          @update:model-value="instrumentPagination.page = 1"
        />
        <q-table
          v-if="$q.screen.gt.xs"
          v-model:pagination="instrumentPagination"
          flat
          :rows="filteredInstruments"
          :columns="instrumentColumns"
          row-key="id"
          :no-data-label="t('common.noData')"
          wrap-cells
        >
          <template #body-cell-code="props">
            <q-td :props="props" class="hs-nowrap">
              <span class="text-weight-bold text-primary">{{
                (props.row as InstrumentItem).code
              }}</span>
            </q-td>
          </template>
          <template #body-cell-certificateNo="props">
            <q-td :props="props" class="hs-nowrap hs-tabular">
              {{ (props.row as InstrumentItem).certificateNo }}
            </q-td>
          </template>
          <template #body-cell-calibratedAt="props">
            <q-td :props="props" class="hs-nowrap">
              {{ (props.row as InstrumentItem).calibratedAt }}
            </q-td>
          </template>
          <template #body-cell-expiresAt="props">
            <q-td :props="props" class="hs-nowrap">
              {{ (props.row as InstrumentItem).expiresAt }}
            </q-td>
          </template>
          <template #body-cell-status="props">
            <q-td :props="props" class="hs-nowrap">
              <status-badge
                :tone="calibrationTone((props.row as InstrumentItem).status)"
                :label="calibrationLabel((props.row as InstrumentItem).status)"
              />
            </q-td>
          </template>
          <template #bottom>
            <table-pagination
              v-model:page="instrumentPagination.page"
              v-model:rows-per-page="instrumentPagination.rowsPerPage"
              :total-rows="filteredInstruments.length"
            />
          </template>
        </q-table>

        <section v-else>
          <section class="hs-mobile-card-list">
            <article
              v-for="inst in paginatedInstruments"
              :key="inst.id"
              :class="[
                'hs-mobile-row-card',
                inst.status === 'expired' ? 'hs-mobile-row-card-danger' : '',
              ]"
            >
              <header class="hs-mobile-row-head">
                <section class="column" style="min-width: 0">
                  <span class="text-caption text-weight-bold text-primary hs-tabular">
                    {{ inst.code }}
                  </span>
                  <span class="text-body2 text-weight-bold text-primary">{{ inst.name }}</span>
                  <span class="text-caption text-grey-7">{{ inst.model }}</span>
                </section>
                <status-badge
                  :tone="calibrationTone(inst.status)"
                  :label="calibrationLabel(inst.status)"
                />
              </header>
              <section class="hs-mobile-meta-grid">
                <section class="hs-mobile-meta-item hs-mobile-meta-span-2">
                  <span class="hs-mobile-meta-label">{{ t('admin.colCertNo') }}</span>
                  <span class="hs-mobile-meta-val hs-tabular">{{ inst.certificateNo }}</span>
                </section>
                <section class="hs-mobile-meta-item">
                  <span class="hs-mobile-meta-label">{{ t('admin.colCalibratedAt') }}</span>
                  <span class="hs-mobile-meta-val hs-tabular">{{ inst.calibratedAt }}</span>
                </section>
                <section class="hs-mobile-meta-item">
                  <span class="hs-mobile-meta-label">{{ t('admin.colExpiresAt') }}</span>
                  <span class="hs-mobile-meta-val hs-tabular">{{ inst.expiresAt }}</span>
                </section>
              </section>
            </article>
          </section>
          <table-pagination
            v-model:page="instrumentPagination.page"
            v-model:rows-per-page="instrumentPagination.rowsPerPage"
            :total-rows="filteredInstruments.length"
          />
        </section>
      </q-card>
    </section>

    <q-dialog v-model="hospitalDialog">
      <q-card>
        <q-card-section class="row items-center justify-between no-wrap">
          <span class="hs-dialog-title">{{ t('admin.addHospitalBtn') }}</span>
          <q-btn
            flat
            round
            dense
            icon="close"
            aria-label="Close dialog"
            @click="hospitalDialog = false"
          />
        </q-card-section>
        <q-form ref="hospitalFormRef" @submit.prevent="submitHospital">
          <q-card-section class="column" style="gap: 14px">
            <q-input
              v-model="hospitalForm.code"
              outlined
              dense
              hide-bottom-space
              bg-color="white"
              :label="t('admin.fieldHospitalCode')"
              placeholder="HOSP-RY01"
              :rules="[uniqueCodeRule(existingHospitalCodes)]"
            />
            <q-input
              v-model="hospitalForm.name"
              outlined
              dense
              hide-bottom-space
              bg-color="white"
              :label="t('archive.colHospital')"
              :rules="[requiredTextRule(3, 140)]"
            />
            <q-input
              v-model="hospitalForm.beds"
              outlined
              dense
              hide-bottom-space
              bg-color="white"
              type="number"
              :label="t('common.beds')"
              :rules="[numericRangeRule(10, 2000)]"
            />
            <q-banner dense rounded class="bg-green-1 text-primary text-caption">
              {{
                Number(hospitalForm.beds) >= 30
                  ? t('admin.hospitalTypeA')
                  : t('admin.hospitalTypeB')
              }}
            </q-banner>
            <q-input
              v-model="hospitalForm.buildingsText"
              outlined
              dense
              hide-bottom-space
              bg-color="white"
              :label="t('admin.fieldBuildings')"
              :placeholder="t('admin.fieldBuildingsPlaceholder')"
              :rules="[requiredTextRule(3, 240)]"
            />
          </q-card-section>
          <q-card-actions align="right">
            <q-btn flat no-caps :label="t('common.cancel')" @click="hospitalDialog = false" />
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

    <q-dialog v-model="instrumentDialog">
      <q-card>
        <q-card-section class="row items-center justify-between no-wrap">
          <span class="hs-dialog-title">{{ t('admin.addInstrumentBtn') }}</span>
          <q-btn
            flat
            round
            dense
            icon="close"
            aria-label="Close dialog"
            @click="instrumentDialog = false"
          />
        </q-card-section>
        <q-form ref="instrumentFormRef" @submit.prevent="submitInstrument">
          <q-card-section class="column" style="gap: 14px">
            <q-input
              v-model="instrumentForm.code"
              outlined
              dense
              hide-bottom-space
              bg-color="white"
              :label="t('admin.fieldInstCode')"
              placeholder="SLM-03"
              :rules="[uniqueCodeRule(existingInstrumentCodes)]"
            />
            <q-input
              v-model="instrumentForm.name"
              outlined
              dense
              hide-bottom-space
              bg-color="white"
              :label="t('admin.fieldInstName')"
              :rules="[requiredTextRule(3, 140)]"
            />
            <q-input
              v-model="instrumentForm.model"
              outlined
              dense
              hide-bottom-space
              bg-color="white"
              :label="t('admin.colInstModel')"
              :rules="[requiredTextRule(2, 100)]"
            />
            <q-input
              v-model="instrumentForm.certificateNo"
              outlined
              dense
              hide-bottom-space
              bg-color="white"
              :label="t('admin.fieldCertNo')"
              placeholder="CAL-2569-9901"
              :rules="[requiredTextRule(3, 60)]"
            />
            <section class="row q-col-gutter-sm">
              <q-input
                v-model="instrumentForm.calibratedAt"
                outlined
                dense
                hide-bottom-space
                bg-color="white"
                class="col-12 col-sm-6"
                :label="t('admin.fieldCalDate')"
                :rules="[requiredTextRule(4, 30)]"
              />
              <q-input
                v-model="instrumentForm.expiresAt"
                outlined
                dense
                hide-bottom-space
                bg-color="white"
                class="col-12 col-sm-6"
                :label="t('admin.fieldExpDate')"
                :rules="[requiredTextRule(4, 30)]"
              />
            </section>
            <q-select
              v-model="instrumentForm.status"
              outlined
              dense
              hide-bottom-space
              emit-value
              map-options
              bg-color="white"
              :label="t('admin.colCalStatus')"
              :options="calibrationStatusOptions"
            />
          </q-card-section>
          <q-card-actions align="right">
            <q-btn flat no-caps :label="t('common.cancel')" @click="instrumentDialog = false" />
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
import { useAuthRoleStore } from '@/stores/auth-role.store';
import { useSafetyDemoStore } from '@/stores/safety-demo.store';
import { useValidation } from '@/composables/use-validation';
import { useNotify } from '@/composables/use-notify';
import type {
  CalibrationStatus,
  HospitalItem,
  InstrumentItem,
  SystemUserItem,
} from '@/types/domain.types';

const { t } = useI18n();
const auth = useAuthRoleStore();
const store = useSafetyDemoStore();
const { requiredTextRule, numericRangeRule, uniqueCodeRule } = useValidation();
const notify = useNotify();

const activeTab = ref<'hospitals' | 'users' | 'instruments'>('hospitals');
const hospitalSearch = ref<string>('');
const userSearch = ref<string>('');
const instrumentSearch = ref<string>('');
const hospitalPagination = ref<{ page: number; rowsPerPage: number }>({
  page: 1,
  rowsPerPage: 10,
});
const userPagination = ref<{ page: number; rowsPerPage: number }>({ page: 1, rowsPerPage: 10 });
const instrumentPagination = ref<{ page: number; rowsPerPage: number }>({
  page: 1,
  rowsPerPage: 10,
});

const filteredHospitals = computed<HospitalItem[]>(() => {
  const q = hospitalSearch.value.trim().toLowerCase();
  if (!q) return store.hospitals;
  return store.hospitals.filter(
    (h) =>
      h.code.toLowerCase().includes(q) ||
      h.name.toLowerCase().includes(q) ||
      h.buildings.some((b) => b.toLowerCase().includes(q)),
  );
});

const filteredUsers = computed<SystemUserItem[]>(() => {
  const q = userSearch.value.trim().toLowerCase();
  if (!q) return store.users;
  return store.users.filter(
    (u) =>
      u.fullName.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(q) ||
      u.department.toLowerCase().includes(q),
  );
});

const filteredInstruments = computed<InstrumentItem[]>(() => {
  const q = instrumentSearch.value.trim().toLowerCase();
  if (!q) return store.instruments;
  return store.instruments.filter(
    (i) =>
      i.code.toLowerCase().includes(q) ||
      i.name.toLowerCase().includes(q) ||
      i.model.toLowerCase().includes(q) ||
      i.certificateNo.toLowerCase().includes(q),
  );
});
const hospitalDialog = ref<boolean>(false);
const instrumentDialog = ref<boolean>(false);
const hospitalFormRef = ref<QForm | null>(null);
const instrumentFormRef = ref<QForm | null>(null);

const hospitalForm = reactive({
  code: '',
  name: '',
  beds: '120',
  buildingsText: 'อาคารผู้ป่วยนอก (OPD), อาคารผู้ป่วยใน (IPD)',
});

const instrumentForm = reactive<{
  code: string;
  name: string;
  model: string;
  certificateNo: string;
  calibratedAt: string;
  expiresAt: string;
  status: CalibrationStatus;
}>({
  code: '',
  name: '',
  model: '',
  certificateNo: 'CAL-2569-8841',
  calibratedAt: '01 พ.ย. 2569',
  expiresAt: '01 พ.ย. 2570',
  status: 'valid',
});

const tabOptions = computed(() => [
  { label: t('admin.tabHospitals'), value: 'hospitals' },
  { label: t('admin.tabUsers'), value: 'users' },
  { label: t('admin.tabInstruments'), value: 'instruments' },
]);

const calibrationStatusOptions = computed(() => [
  { label: t('admin.calValid'), value: 'valid' },
  { label: t('admin.calExpiring'), value: 'expiring' },
  { label: t('admin.calExpired'), value: 'expired' },
]);

const existingHospitalCodes = computed<string[]>(() => store.hospitals.map((h) => h.code));
const existingInstrumentCodes = computed<string[]>(() => store.instruments.map((i) => i.code));

const paginatedHospitals = computed<HospitalItem[]>(() => {
  const start = (hospitalPagination.value.page - 1) * hospitalPagination.value.rowsPerPage;
  return filteredHospitals.value.slice(start, start + hospitalPagination.value.rowsPerPage);
});

const paginatedUsers = computed<SystemUserItem[]>(() => {
  const start = (userPagination.value.page - 1) * userPagination.value.rowsPerPage;
  return filteredUsers.value.slice(start, start + userPagination.value.rowsPerPage);
});

const paginatedInstruments = computed<InstrumentItem[]>(() => {
  const start = (instrumentPagination.value.page - 1) * instrumentPagination.value.rowsPerPage;
  return filteredInstruments.value.slice(start, start + instrumentPagination.value.rowsPerPage);
});

const hospitalColumns = computed<QTableColumn<HospitalItem>[]>(() => [
  { name: 'code', label: t('admin.colHospitalCode'), field: 'code', align: 'left', sortable: true },
  { name: 'name', label: t('admin.colHospitalName'), field: 'name', align: 'left' },
  {
    name: 'buildingType',
    label: t('admin.colBuildingType'),
    field: 'buildingType',
    align: 'center',
  },
  { name: 'beds', label: t('admin.colBeds'), field: 'beds', align: 'right', sortable: true },
  { name: 'buildings', label: t('admin.colBuildings'), field: 'buildings', align: 'left' },
  {
    name: 'wastewaterNote',
    label: t('admin.colWastewaterRule'),
    field: 'wastewaterNote',
    align: 'left',
  },
]);

const userColumns = computed<QTableColumn<SystemUserItem>[]>(() => [
  { name: 'username', label: t('admin.colUsername'), field: 'fullName', align: 'left' },
  { name: 'department', label: t('admin.colDepartment'), field: 'department', align: 'left' },
  { name: 'roles', label: t('admin.colRoles'), field: 'roles', align: 'left' },
  { name: 'hospitals', label: t('admin.colHospitalScope'), field: 'hospitalIds', align: 'left' },
  { name: 'sso', label: t('admin.colAuth'), field: 'ssoLinked', align: 'center' },
  { name: 'active', label: t('admin.colActive'), field: 'active', align: 'center' },
]);

const instrumentColumns = computed<QTableColumn<InstrumentItem>[]>(() => [
  { name: 'code', label: t('admin.colInstCode'), field: 'code', align: 'left', sortable: true },
  { name: 'name', label: t('admin.colInstName'), field: 'name', align: 'left' },
  { name: 'model', label: t('admin.colInstModel'), field: 'model', align: 'left' },
  { name: 'certificateNo', label: t('admin.colCertNo'), field: 'certificateNo', align: 'left' },
  { name: 'calibratedAt', label: t('admin.colCalibratedAt'), field: 'calibratedAt', align: 'left' },
  { name: 'expiresAt', label: t('admin.colExpiresAt'), field: 'expiresAt', align: 'left' },
  { name: 'status', label: t('admin.colCalStatus'), field: 'status', align: 'center' },
]);

const formatHospitalScope = (ids: string[]): string => {
  if (ids.includes('all')) return t('dashboard.allHospitals');
  return ids.map((id) => store.getHospitalById(id).name).join(', ');
};

const calibrationTone = (status: CalibrationStatus): 'pass' | 'warn' | 'fail' => {
  if (status === 'valid') return 'pass';
  if (status === 'expiring') return 'warn';
  return 'fail';
};

const calibrationLabel = (status: CalibrationStatus): string => {
  if (status === 'valid') return t('admin.calValid');
  if (status === 'expiring') return t('admin.calExpiring');
  return t('admin.calExpired');
};

const openHospitalDialog = (): void => {
  hospitalForm.code = `HOSP-0${store.hospitals.length + 1}`;
  hospitalForm.name = '';
  hospitalForm.beds = '120';
  hospitalForm.buildingsText = 'อาคารผู้ป่วยนอก (OPD), อาคารผู้ป่วยใน (IPD)';
  hospitalDialog.value = true;
};

const submitHospital = async (): Promise<void> => {
  const valid = await hospitalFormRef.value?.validate();
  if (!valid) return;
  store.addHospital(
    {
      code: hospitalForm.code,
      name: hospitalForm.name,
      beds: Number(hospitalForm.beds),
      buildingsText: hospitalForm.buildingsText,
    },
    auth.currentProfile.userName,
  );
  hospitalDialog.value = false;
  notify.showSuccess(t('admin.savedToast'));
};

const toggleUser = (userId: string): void => {
  store.toggleUserActive(userId, auth.currentProfile.userName);
  notify.showSuccess(t('admin.savedToast'));
};

const openInstrumentDialog = (): void => {
  instrumentForm.code = `CAL-0${store.instruments.length + 1}`;
  instrumentForm.name = '';
  instrumentForm.model = '';
  instrumentForm.certificateNo = `CAL-2569-0${store.instruments.length + 11}`;
  instrumentForm.calibratedAt = '01 พ.ย. 2569';
  instrumentForm.expiresAt = '01 พ.ย. 2570';
  instrumentForm.status = 'valid';
  instrumentDialog.value = true;
};

const submitInstrument = async (): Promise<void> => {
  const valid = await instrumentFormRef.value?.validate();
  if (!valid) return;
  store.addInstrument(
    {
      code: instrumentForm.code,
      name: instrumentForm.name,
      model: instrumentForm.model,
      certificateNo: instrumentForm.certificateNo,
      calibratedAt: instrumentForm.calibratedAt,
      expiresAt: instrumentForm.expiresAt,
      status: instrumentForm.status,
    },
    auth.currentProfile.userName,
  );
  instrumentDialog.value = false;
  notify.showSuccess(t('admin.savedToast'));
};

const handleResetDemo = (): void => {
  store.resetDemo();
  notify.showInfo(t('app.resetDemoDone'));
};
</script>
