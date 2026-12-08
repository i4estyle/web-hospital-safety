<template>
  <q-layout view="lHh Lpr lFf">
    <q-page-container>
      <q-page class="hs-login-page row no-wrap">
        <aside
          v-if="$q.screen.gt.sm"
          class="col-md-6 hs-login-hero column justify-between q-pa-xl text-white"
        >
          <header class="row items-center justify-between">
            <section class="row items-center q-gutter-x-md">
              <q-avatar size="46px" class="hs-hero-glass">
                <q-icon name="verified_user" size="24px" color="white" />
              </q-avatar>
              <section class="column">
                <span class="text-subtitle1 text-weight-bold">{{ t('app.ministry') }}</span>
                <span class="text-caption" style="opacity: 0.8">{{ t('app.englishSub') }}</span>
              </section>
            </section>
            <q-chip dense outline color="white" text-color="white" class="q-px-sm">
              {{ t('app.version') }}
            </q-chip>
          </header>

          <section class="hs-fade-section">
            <q-chip dense class="hs-hero-glass text-white q-mb-md q-px-md" icon="shield">
              {{ t('login.badge') }}
            </q-chip>
            <h1 class="text-h3 text-weight-bold q-my-none q-mb-md" style="line-height: 1.25">
              {{ t('app.title') }}
            </h1>
            <p class="text-body1 q-mb-lg" style="opacity: 0.9; max-width: 520px">
              {{ t('app.subtitle') }}
            </p>

            <q-card flat class="hs-hero-glass q-pa-md q-mb-md" style="border-radius: 16px">
              <section class="row q-col-gutter-md">
                <article class="col-4">
                  <span class="text-caption" style="opacity: 0.8">{{
                    t('login.statCategories')
                  }}</span>
                  <p class="text-h5 text-weight-bold q-ma-none">
                    {{ t('login.statCategoriesVal') }}
                  </p>
                </article>
                <article class="col-4">
                  <span class="text-caption" style="opacity: 0.8">{{ t('login.statItems') }}</span>
                  <p class="text-h5 text-weight-bold q-ma-none">{{ t('login.statItemsVal') }}</p>
                </article>
                <article class="col-4">
                  <span class="text-caption" style="opacity: 0.8">{{ t('login.statRoles') }}</span>
                  <p class="text-h5 text-weight-bold q-ma-none">{{ t('login.statRolesVal') }}</p>
                </article>
              </section>
            </q-card>

            <section class="row q-gutter-sm">
              <q-chip dense class="hs-hero-glass text-white q-px-md" icon="fact_check">
                {{ t('login.pill1') }}
              </q-chip>
              <q-chip dense class="hs-hero-glass text-white q-px-md" icon="tune">
                {{ t('login.pill2') }}
              </q-chip>
              <q-chip dense class="hs-hero-glass text-white q-px-md" icon="notifications_active">
                {{ t('login.pill3') }}
              </q-chip>
            </section>
          </section>

          <footer class="text-caption" style="opacity: 0.78">
            {{ t('app.pdpaFooter') }}
          </footer>
        </aside>

        <main class="col-12 col-md-6 column justify-center items-center q-pa-md q-pa-md-xl">
          <section
            v-if="$q.screen.lt.md"
            class="hs-hero-banner full-width q-pa-lg q-mb-md hs-fade-section"
          >
            <header class="row items-center justify-between q-mb-sm">
              <section class="row items-center q-gutter-x-sm">
                <q-avatar size="38px" class="hs-hero-glass">
                  <q-icon name="verified_user" size="20px" color="white" />
                </q-avatar>
                <section class="column">
                  <span class="text-caption" style="opacity: 0.85">{{ t('app.brandSub') }}</span>
                  <span class="text-subtitle1 text-weight-bold">{{ t('app.brandShort') }}</span>
                </section>
              </section>
              <locale-switcher />
            </header>
            <section class="row q-col-gutter-sm text-center q-mt-sm">
              <article class="col-4 hs-hero-glass rounded-borders q-pa-xs">
                <p class="text-subtitle1 text-weight-bold q-ma-none">6</p>
                <span class="text-caption" style="opacity: 0.85">{{
                  t('login.statCategories')
                }}</span>
              </article>
              <article class="col-4 hs-hero-glass rounded-borders q-pa-xs">
                <p class="text-subtitle1 text-weight-bold q-ma-none">40</p>
                <span class="text-caption" style="opacity: 0.85">{{ t('login.statItems') }}</span>
              </article>
              <article class="col-4 hs-hero-glass rounded-borders q-pa-xs">
                <p class="text-subtitle1 text-weight-bold q-ma-none">5</p>
                <span class="text-caption" style="opacity: 0.85">{{ t('login.statRoles') }}</span>
              </article>
            </section>
          </section>

          <section
            v-if="$q.screen.gt.sm"
            class="row justify-end full-width q-mb-md"
            style="max-width: 460px"
          >
            <locale-switcher />
          </section>

          <q-card
            flat
            class="hs-card hs-login-card full-width hs-fade-section hs-stagger-1"
            style="max-width: 460px"
          >
            <q-card-section class="q-pa-lg">
              <header class="row items-center q-gutter-x-md q-mb-lg">
                <q-avatar size="44px" color="green-1" text-color="primary">
                  <q-icon name="security" size="24px" />
                </q-avatar>
                <section class="column">
                  <span class="text-h6 text-weight-bold text-primary">
                    {{ t('login.ssoTitle') }}
                  </span>
                  <span class="text-caption text-grey-7">{{ t('login.ssoSubtitle') }}</span>
                </section>
              </header>

              <q-form ref="formRef" class="q-gutter-y-md" @submit.prevent="onSubmit">
                <q-input
                  v-model="username"
                  outlined
                  rounded
                  dense
                  :label="t('login.usernameLabel')"
                  :rules="[ssoUserRule()]"
                  lazy-rules
                >
                  <template #prepend>
                    <q-icon name="person_outline" color="primary" />
                  </template>
                </q-input>

                <q-input
                  v-model="password"
                  outlined
                  rounded
                  dense
                  :type="showPassword ? 'text' : 'password'"
                  :label="t('login.passwordLabel')"
                  :rules="[requiredTextRule(6, 64)]"
                  lazy-rules
                >
                  <template #prepend>
                    <q-icon name="lock_outline" color="primary" />
                  </template>
                  <template #append>
                    <q-icon
                      :name="showPassword ? 'visibility_off' : 'visibility'"
                      class="cursor-pointer"
                      color="grey-7"
                      @click="showPassword = !showPassword"
                    />
                  </template>
                </q-input>

                <q-select
                  v-model="selectedHospital"
                  :options="hospitalOptions"
                  emit-value
                  map-options
                  outlined
                  rounded
                  dense
                  :label="t('login.hospitalLabel')"
                >
                  <template #prepend>
                    <q-icon name="local_hospital" color="primary" />
                  </template>
                </q-select>

                <q-select
                  v-model="selectedRole"
                  :options="roleOptions"
                  emit-value
                  map-options
                  outlined
                  rounded
                  dense
                  bg-color="green-1"
                  :label="t('login.roleSelectLabel')"
                >
                  <template #prepend>
                    <q-icon :name="ROLE_PROFILES[selectedRole].icon" color="primary" />
                  </template>
                </q-select>

                <section class="row items-center justify-between">
                  <q-checkbox
                    v-model="rememberMe"
                    dense
                    :label="t('login.rememberMe')"
                    color="primary"
                  />
                  <q-btn
                    flat
                    dense
                    no-caps
                    color="secondary"
                    size="sm"
                    :label="t('login.forgotPassword')"
                    @click="showInfo(t('login.forgotToast'))"
                  />
                </section>

                <q-banner dense rounded class="bg-green-1 text-primary text-caption">
                  <template #avatar>
                    <q-icon name="verified_user" color="primary" size="18px" />
                  </template>
                  {{ t('login.auditBanner') }}
                </q-banner>

                <q-btn
                  type="submit"
                  no-caps
                  unelevated
                  icon="login"
                  icon-right="arrow_forward"
                  :label="t('login.submitBtn')"
                  class="hs-btn-primary full-width q-py-sm text-subtitle2"
                />
              </q-form>

              <q-separator class="q-my-md" />

              <section>
                <p class="text-caption text-weight-bold text-grey-7 q-mb-xs">
                  {{ t('login.quickSwitchTitle') }}
                </p>
                <section class="row q-gutter-xs">
                  <q-chip
                    v-for="rId in ROLE_ORDER"
                    :key="rId"
                    clickable
                    dense
                    :icon="ROLE_PROFILES[rId].icon"
                    :color="selectedRole === rId ? 'primary' : 'green-1'"
                    :text-color="selectedRole === rId ? 'white' : 'primary'"
                    class="text-caption text-weight-medium"
                    @click="quickLaunchRole(rId)"
                  >
                    {{ locale === 'en-US' ? ROLE_PROFILES[rId].nameEn : ROLE_PROFILES[rId].nameTh }}
                    <q-tooltip class="bg-primary text-white text-caption">
                      {{ ROLE_PROFILES[rId].userName }}
                    </q-tooltip>
                  </q-chip>
                </section>
              </section>
            </q-card-section>
          </q-card>
        </main>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import type { QForm } from 'quasar';
import { ROLE_ORDER, ROLE_PROFILES } from '@/constants/role-permissions';
import { useAuthRoleStore } from '@/stores/auth-role.store';
import { useSafetyDemoStore } from '@/stores/safety-demo.store';
import { useValidation } from '@/composables/use-validation';
import { useNotify } from '@/composables/use-notify';
import LocaleSwitcher from '@/components/base/locale-switcher.vue';
import type { RoleId } from '@/types/domain.types';

const router = useRouter();
const { t, locale } = useI18n();
const authStore = useAuthRoleStore();
const demoStore = useSafetyDemoStore();
const { ssoUserRule, requiredTextRule } = useValidation();
const { showSuccess, showInfo } = useNotify();

const formRef = ref<QForm | null>(null);
const username = ref<string>('kittipong.j@moph.go.th');
const password = ref<string>('Safety@2569');
const showPassword = ref<boolean>(false);
const rememberMe = ref<boolean>(true);
const selectedHospital = ref<string>('hosp-chonburi');
const selectedRole = ref<RoleId>('inspector');

const hospitalOptions = computed(() =>
  demoStore.hospitals.map((h) => ({
    label: `${h.name} (${h.buildingType === 'A' ? 'อาคาร ก' : 'อาคาร ข'} · ${h.beds} ${t('common.beds')})`,
    value: h.id,
  })),
);

const roleOptions = computed(() =>
  ROLE_ORDER.map((rId) => ({
    label: locale.value === 'en-US' ? ROLE_PROFILES[rId].nameEn : ROLE_PROFILES[rId].nameTh,
    value: rId,
  })),
);

const enterWorkspace = async (role: RoleId): Promise<void> => {
  const hospId =
    role === 'hospital' || role === 'executive'
      ? ROLE_PROFILES[role].defaultHospitalId
      : selectedHospital.value;
  await authStore.login(role, hospId, username.value.trim());
  const roleLabel =
    locale.value === 'en-US' ? ROLE_PROFILES[role].nameEn : ROLE_PROFILES[role].nameTh;
  showSuccess(t('login.loginSuccess', { role: roleLabel }));
  await router.push(ROLE_PROFILES[role].homeRoute);
};

const onSubmit = async (): Promise<void> => {
  const valid = await formRef.value?.validate();
  if (!valid) return;
  await enterWorkspace(selectedRole.value);
};

const quickLaunchRole = async (role: RoleId): Promise<void> => {
  selectedRole.value = role;
  await enterWorkspace(role);
};
</script>

<style scoped lang="scss">
.hs-login-page {
  min-height: 100vh;
}

.hs-login-hero {
  background: linear-gradient(155deg, #133526 0%, #1d4e39 55%, #2b6b4f 100%);
  position: relative;
  overflow: hidden;
}

.hs-login-hero::before {
  content: '';
  position: absolute;
  width: 340px;
  height: 340px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.05);
  right: -90px;
  top: -80px;
}

.hs-login-hero::after {
  content: '';
  position: absolute;
  width: 380px;
  height: 380px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.05);
  left: -120px;
  bottom: -120px;
}

.hs-hero-glass {
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.hs-login-card {
  border-top: 4px solid #2d6a4f;
}
</style>
