<template>
  <q-layout view="lHh Lpr lFf">
    <q-page-container>
      <q-page class="hs-login-page row no-wrap">
        <aside
          v-if="$q.screen.gt.sm"
          class="col-md-6 hs-login-hero column justify-between q-pa-xl text-white"
        >
          <span class="hs-login-orb hs-login-orb-1" />
          <span class="hs-login-orb hs-login-orb-2" />

          <header class="row items-center justify-between no-wrap q-gutter-x-sm hs-fade-section">
            <section class="row items-center no-wrap q-gutter-x-md" style="min-width: 0">
              <span class="hs-login-emblem">
                <img src="/favicon.svg" :alt="t('app.brandShort')" class="hs-brand-svg" />
              </span>
              <section class="column" style="min-width: 0">
                <span class="text-subtitle1 text-weight-bold text-white ellipsis">
                  {{ t('app.ministry') }}
                </span>
                <span class="text-caption ellipsis" style="color: #b7e4c7">{{
                  t('app.englishSub')
                }}</span>
              </section>
            </section>
            <q-chip
              dense
              class="q-px-sm text-weight-bold"
              style="
                flex-shrink: 0;
                background: rgba(255, 255, 255, 0.14);
                color: #e9f5ee;
                border: 1px solid rgba(183, 228, 199, 0.35);
              "
            >
              {{ t('app.version') }}
            </q-chip>
          </header>

          <section class="q-my-auto q-py-lg hs-fade-section hs-stagger-1" style="max-width: 540px">
            <span class="hs-login-badge q-mb-md">
              <span class="hs-login-pulse-dot" />
              <span>{{ t('login.badge') }}</span>
            </span>

            <h1
              class="text-h3 text-weight-bold q-mt-sm q-mb-md text-white"
              style="line-height: 1.24; letter-spacing: -0.015em"
            >
              {{ t('app.title') }}
            </h1>

            <p class="text-body1 q-mb-lg" style="color: #d8f3dc; line-height: 1.65">
              {{ t('app.subtitle') }}
            </p>

            <section class="hs-login-glass-panel q-pa-md q-mb-lg hs-fade-section hs-stagger-2">
              <section class="row q-col-gutter-sm items-stretch">
                <article class="col-4">
                  <section class="hs-login-stat-tile full-height">
                    <span class="text-caption block" style="color: #b7e4c7">
                      {{ t('login.statCategories') }}
                    </span>
                    <span class="text-h6 text-weight-bold text-white hs-tabular no-wrap">
                      {{ t('login.statCategoriesVal') }}
                    </span>
                  </section>
                </article>
                <article class="col-4">
                  <section class="hs-login-stat-tile full-height">
                    <span class="text-caption block" style="color: #b7e4c7">
                      {{ t('login.statItems') }}
                    </span>
                    <span class="text-h6 text-weight-bold text-white hs-tabular no-wrap">
                      {{ t('login.statItemsVal') }}
                    </span>
                  </section>
                </article>
                <article class="col-4">
                  <section class="hs-login-stat-tile full-height">
                    <span class="text-caption block" style="color: #b7e4c7">
                      {{ t('login.statRoles') }}
                    </span>
                    <span class="text-h6 text-weight-bold text-white hs-tabular no-wrap">
                      {{ t('login.statRolesVal') }}
                    </span>
                  </section>
                </article>
              </section>
            </section>

            <section class="row q-gutter-sm hs-fade-section hs-stagger-3">
              <span class="hs-login-feature-chip">
                <q-icon name="fact_check" size="18px" style="color: #95d5b2" />
                <span>{{ t('login.pill1') }}</span>
              </span>
              <span class="hs-login-feature-chip">
                <q-icon name="tune" size="18px" style="color: #95d5b2" />
                <span>{{ t('login.pill2') }}</span>
              </span>
              <span class="hs-login-feature-chip">
                <q-icon name="notifications_active" size="18px" style="color: #95d5b2" />
                <span>{{ t('login.pill3') }}</span>
              </span>
            </section>
          </section>

          <footer class="row items-center q-gutter-x-sm text-caption" style="color: #b7e4c7">
            <q-icon name="verified" size="16px" style="color: #95d5b2" />
            <span>{{ t('app.pdpaFooter') }}</span>
          </footer>
        </aside>

        <main class="col-12 col-md-6 hs-login-stage column justify-between">
          <section v-if="$q.screen.lt.md" class="hs-login-mobile-hero full-width hs-fade-section">
            <header class="row items-center justify-between q-mb-md">
              <section class="row items-center q-gutter-x-sm">
                <span
                  class="hs-login-emblem"
                  style="width: 42px; height: 42px; border-radius: 13px"
                >
                  <img src="/favicon.svg" :alt="t('app.brandShort')" class="hs-brand-svg-sm" />
                </span>
                <section class="column">
                  <span class="text-caption" style="color: #b7e4c7">{{ t('app.brandSub') }}</span>
                  <span class="text-subtitle1 text-weight-bold text-white">
                    {{ t('app.brandShort') }}
                  </span>
                </section>
              </section>
              <section class="row items-center no-wrap" style="gap: 8px">
                <locale-switcher />
                <q-btn
                  v-if="isFullscreenSupported && $q.screen.gt.xs"
                  flat
                  round
                  dense
                  :icon="isFullscreen ? 'fullscreen_exit' : 'fullscreen'"
                  color="primary"
                  :class="[
                    'hs-topbar-icon-btn hs-fullscreen-btn',
                    isFullscreen ? 'hs-topbar-icon-btn-active' : '',
                  ]"
                  :aria-label="isFullscreen ? t('app.exitFullscreen') : t('app.enterFullscreen')"
                  :aria-pressed="isFullscreen"
                  @click="onToggleFullscreen"
                >
                  <q-tooltip
                    ref="mobileFullscreenTooltipRef"
                    anchor="bottom end"
                    self="top end"
                    :offset="[0, 10]"
                    :delay="180"
                    class="hs-nav-tooltip"
                  >
                    {{ isFullscreen ? t('app.exitFullscreen') : t('app.enterFullscreen') }}
                  </q-tooltip>
                </q-btn>
              </section>
            </header>
            <p class="text-body2 q-ma-none" style="color: #d8f3dc">
              {{ t('login.badge') }}
            </p>
          </section>

          <header
            v-if="$q.screen.gt.sm"
            class="row items-center justify-end full-width q-pa-lg q-pb-none"
            style="gap: 8px"
          >
            <locale-switcher />
            <q-btn
              v-if="isFullscreenSupported"
              flat
              round
              dense
              :icon="isFullscreen ? 'fullscreen_exit' : 'fullscreen'"
              color="primary"
              :class="[
                'hs-topbar-icon-btn hs-fullscreen-btn',
                isFullscreen ? 'hs-topbar-icon-btn-active' : '',
              ]"
              :aria-label="isFullscreen ? t('app.exitFullscreen') : t('app.enterFullscreen')"
              :aria-pressed="isFullscreen"
              @click="onToggleFullscreen"
            >
              <q-tooltip
                ref="desktopFullscreenTooltipRef"
                anchor="bottom end"
                self="top end"
                :offset="[0, 10]"
                :delay="180"
                class="hs-nav-tooltip"
              >
                {{ isFullscreen ? t('app.exitFullscreen') : t('app.enterFullscreen') }}
              </q-tooltip>
            </q-btn>
          </header>

          <section
            :class="[
              'col column items-center q-px-md q-pb-xl',
              $q.screen.lt.md ? 'justify-start hs-login-mobile-overlap' : 'justify-center q-py-lg',
            ]"
          >
            <q-card
              flat
              class="hs-login-card full-width hs-fade-section hs-stagger-1"
              style="max-width: 440px"
            >
              <q-card-section class="q-pa-md q-pa-sm-xl">
                <header class="column items-start q-mb-md">
                  <span class="hs-login-card-emblem q-mb-sm">
                    <img src="/favicon.svg" :alt="t('app.brandShort')" class="hs-brand-svg" />
                  </span>
                  <h2 class="text-h5 text-weight-bold text-primary q-ma-none">
                    {{ t('login.ssoTitle') }}
                  </h2>
                  <p class="text-body2 text-grey-7 q-mt-xs q-mb-none">
                    {{ t('login.ssoSubtitle') }}
                  </p>
                </header>

                <q-form ref="formRef" class="column" style="gap: 14px" @submit.prevent="onSubmit">
                  <section>
                    <label class="hs-login-field-label" for="hs-username">
                      {{ t('login.usernameLabel') }}
                    </label>
                    <q-input
                      id="hs-username"
                      v-model="username"
                      outlined
                      hide-bottom-space
                      placeholder="name@moph.go.th"
                      :rules="[ssoUserRule()]"
                      lazy-rules
                    >
                      <template #prepend>
                        <q-icon name="badge" color="primary" />
                      </template>
                    </q-input>
                  </section>

                  <section>
                    <label class="hs-login-field-label" for="hs-password">
                      {{ t('login.passwordLabel') }}
                    </label>
                    <q-input
                      id="hs-password"
                      v-model="password"
                      outlined
                      hide-bottom-space
                      :type="showPassword ? 'text' : 'password'"
                      placeholder="••••••••"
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
                  </section>

                  <section class="row items-center justify-between q-mt-xs">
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
                      class="text-weight-bold"
                      :label="t('login.forgotPassword')"
                      @click="showInfo(t('login.forgotToast'))"
                    />
                  </section>

                  <q-btn
                    type="submit"
                    no-caps
                    unelevated
                    icon="login"
                    icon-right="arrow_forward"
                    :label="t('login.submitBtn')"
                    class="hs-btn-primary hs-login-submit full-width q-mt-sm"
                  />

                  <footer class="hs-login-security-note q-mt-md">
                    <q-icon name="verified_user" color="primary" size="20px" />
                    <span>{{ t('login.auditBanner') }}</span>
                  </footer>
                </q-form>
              </q-card-section>
            </q-card>
          </section>

          <footer v-if="$q.screen.gt.sm" class="text-center text-caption text-grey-6 q-pb-md">
            {{ t('app.brandShort') }} · HS4 &amp; HA
          </footer>
        </main>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import type { QForm, QTooltip } from 'quasar';
import { ROLE_PROFILES } from '@/constants/role-permissions';
import { useAuthRoleStore } from '@/stores/auth-role.store';
import { useValidation } from '@/composables/use-validation';
import { useNotify } from '@/composables/use-notify';
import { useFullscreen } from '@/composables/use-fullscreen';
import LocaleSwitcher from '@/components/layout/locale-switcher.vue';

const router = useRouter();
const { t, locale } = useI18n();
const authStore = useAuthRoleStore();
const { ssoUserRule, requiredTextRule } = useValidation();
const { showSuccess, showInfo } = useNotify();
const { isFullscreen, isSupported: isFullscreenSupported, toggleFullscreen } = useFullscreen();

const formRef = ref<QForm | null>(null);
const desktopFullscreenTooltipRef = ref<InstanceType<typeof QTooltip> | null>(null);
const mobileFullscreenTooltipRef = ref<InstanceType<typeof QTooltip> | null>(null);
const username = ref<string>('kittipong.j@moph.go.th');
const password = ref<string>('Safety@2569');
const showPassword = ref<boolean>(false);
const rememberMe = ref<boolean>(true);

const onToggleFullscreen = async (): Promise<void> => {
  desktopFullscreenTooltipRef.value?.hide();
  mobileFullscreenTooltipRef.value?.hide();
  await toggleFullscreen();
};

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
