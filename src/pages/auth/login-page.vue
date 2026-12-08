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
              <q-avatar size="48px" class="hs-login-brand-icon">
                <q-icon name="verified_user" size="26px" color="primary" />
              </q-avatar>
              <section class="column">
                <span class="text-subtitle1 text-weight-bold">{{ t('app.ministry') }}</span>
                <span class="text-caption" style="color: #d8f3dc">{{ t('app.englishSub') }}</span>
              </section>
            </section>
            <q-chip dense outline color="white" text-color="white" class="q-px-sm">
              {{ t('app.version') }}
            </q-chip>
          </header>

          <section class="hs-fade-section">
            <q-chip dense class="hs-login-pill q-mb-md q-px-md" icon="shield">
              {{ t('login.badge') }}
            </q-chip>
            <h1 class="text-h3 text-weight-bold q-my-none q-mb-md" style="line-height: 1.25">
              {{ t('app.title') }}
            </h1>
            <p class="text-body1 q-mb-lg" style="color: #e9f5ee; max-width: 520px">
              {{ t('app.subtitle') }}
            </p>

            <q-card flat class="hs-hero-glass q-pa-md q-mb-md" style="border-radius: 16px">
              <section class="row q-col-gutter-md">
                <article class="col-4">
                  <span class="text-caption" style="color: #d8f3dc">{{
                    t('login.statCategories')
                  }}</span>
                  <p class="text-h5 text-weight-bold q-ma-none text-white">
                    {{ t('login.statCategoriesVal') }}
                  </p>
                </article>
                <article class="col-4">
                  <span class="text-caption" style="color: #d8f3dc">{{
                    t('login.statItems')
                  }}</span>
                  <p class="text-h5 text-weight-bold q-ma-none text-white">
                    {{ t('login.statItemsVal') }}
                  </p>
                </article>
                <article class="col-4">
                  <span class="text-caption" style="color: #d8f3dc">{{
                    t('login.statRoles')
                  }}</span>
                  <p class="text-h5 text-weight-bold q-ma-none text-white">
                    {{ t('login.statRolesVal') }}
                  </p>
                </article>
              </section>
            </q-card>

            <section class="row q-gutter-sm">
              <q-chip dense class="hs-login-pill q-px-md" icon="fact_check">
                {{ t('login.pill1') }}
              </q-chip>
              <q-chip dense class="hs-login-pill q-px-md" icon="tune">
                {{ t('login.pill2') }}
              </q-chip>
              <q-chip dense class="hs-login-pill q-px-md" icon="notifications_active">
                {{ t('login.pill3') }}
              </q-chip>
            </section>
          </section>

          <footer class="text-caption" style="color: #cde8d6">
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
                <q-avatar size="40px" class="hs-login-brand-icon">
                  <q-icon name="verified_user" size="22px" color="primary" />
                </q-avatar>
                <section class="column">
                  <span class="text-caption" style="color: #d8f3dc">{{ t('app.brandSub') }}</span>
                  <span class="text-subtitle1 text-weight-bold text-white">{{
                    t('app.brandShort')
                  }}</span>
                </section>
              </section>
              <locale-switcher />
            </header>
            <section class="row q-col-gutter-sm text-center q-mt-sm">
              <article class="col-4 hs-hero-glass rounded-borders q-pa-xs">
                <p class="text-subtitle1 text-weight-bold q-ma-none text-white">6</p>
                <span class="text-caption" style="color: #d8f3dc">{{
                  t('login.statCategories')
                }}</span>
              </article>
              <article class="col-4 hs-hero-glass rounded-borders q-pa-xs">
                <p class="text-subtitle1 text-weight-bold q-ma-none text-white">40</p>
                <span class="text-caption" style="color: #d8f3dc">{{ t('login.statItems') }}</span>
              </article>
              <article class="col-4 hs-hero-glass rounded-borders q-pa-xs">
                <p class="text-subtitle1 text-weight-bold q-ma-none text-white">5</p>
                <span class="text-caption" style="color: #d8f3dc">{{ t('login.statRoles') }}</span>
              </article>
            </section>
          </section>

          <section
            v-if="$q.screen.gt.sm"
            class="row justify-end full-width q-mb-md"
            style="max-width: 440px"
          >
            <locale-switcher />
          </section>

          <q-card
            flat
            class="hs-card hs-login-card full-width hs-fade-section hs-stagger-1"
            style="max-width: 440px"
          >
            <q-card-section class="q-pa-xl">
              <header class="row items-center q-gutter-x-md q-mb-lg">
                <q-avatar size="48px" color="green-1" text-color="primary">
                  <q-icon name="shield" size="26px" color="primary" />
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
                  :label="t('login.usernameLabel')"
                  :rules="[ssoUserRule()]"
                  lazy-rules
                >
                  <template #prepend>
                    <q-icon name="badge" color="primary" />
                  </template>
                </q-input>

                <q-input
                  v-model="password"
                  outlined
                  :type="showPassword ? 'text' : 'password'"
                  :label="t('login.passwordLabel')"
                  :rules="[requiredTextRule(6, 64)]"
                  lazy-rules
                >
                  <template #prepend>
                    <q-icon name="lock" color="primary" />
                  </template>
                  <template #append>
                    <q-icon
                      :name="showPassword ? 'visibility_off' : 'visibility'"
                      class="cursor-pointer"
                      color="primary"
                      @click="showPassword = !showPassword"
                    />
                  </template>
                </q-input>

                <section class="row items-center justify-between q-pt-xs">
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
                    <q-icon name="verified_user" color="primary" size="20px" />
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
                  class="hs-btn-primary full-width q-py-sm text-subtitle1"
                />
              </q-form>
            </q-card-section>
          </q-card>
        </main>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import type { QForm } from 'quasar';
import { ROLE_PROFILES } from '@/constants/role-permissions';
import { useAuthRoleStore } from '@/stores/auth-role.store';
import { useValidation } from '@/composables/use-validation';
import { useNotify } from '@/composables/use-notify';
import LocaleSwitcher from '@/components/layout/locale-switcher.vue';

const router = useRouter();
const { t, locale } = useI18n();
const authStore = useAuthRoleStore();
const { ssoUserRule, requiredTextRule } = useValidation();
const { showSuccess, showInfo } = useNotify();

const formRef = ref<QForm | null>(null);
const username = ref<string>('kittipong.j@moph.go.th');
const password = ref<string>('Safety@2569');
const showPassword = ref<boolean>(false);
const rememberMe = ref<boolean>(true);

const onSubmit = async (): Promise<void> => {
  const valid = await formRef.value?.validate();
  if (!valid) return;
  const defaultRole = 'inspector';
  await authStore.login(
    defaultRole,
    ROLE_PROFILES[defaultRole].defaultHospitalId,
    username.value.trim(),
  );
  const roleLabel =
    locale.value === 'en-US'
      ? ROLE_PROFILES[defaultRole].nameEn
      : ROLE_PROFILES[defaultRole].nameTh;
  showSuccess(t('login.loginSuccess', { role: roleLabel }));
  await router.push(ROLE_PROFILES[defaultRole].homeRoute);
};
</script>
