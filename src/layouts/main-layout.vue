<template>
  <q-layout view="lHh Lpr lFf">
    <q-header flat class="hs-topbar">
      <q-toolbar class="hs-topbar-toolbar">
        <q-btn
          v-if="isDrawerMobile"
          flat
          round
          dense
          icon="menu"
          color="primary"
          class="hs-topbar-menu-btn"
          :aria-label="t('nav.expandSidebar')"
          @click="leftDrawerOpen = !leftDrawerOpen"
        />

        <section class="hs-topbar-identity row items-center no-wrap col">
          <span v-if="isDrawerMobile" class="hs-brand-logo-wrap hs-brand-logo-sm">
            <img src="/favicon.svg" :alt="t('app.brandShort')" class="hs-brand-svg-sm" />
          </span>
          <section class="column col" style="min-width: 0; overflow: hidden">
            <span class="hs-topbar-hospital-name text-weight-bold text-primary ellipsis">
              {{ $q.screen.width < 920 ? shortHospitalName : currentHospital.name }}
            </span>
            <span v-if="$q.screen.gt.xs" class="text-caption text-grey-7 ellipsis">
              {{
                currentHospital.buildingType === 'A'
                  ? t('admin.hospitalTypeA')
                  : t('admin.hospitalTypeB')
              }}
              · {{ currentHospital.beds }} {{ t('common.beds') }}
            </span>
          </section>
        </section>

        <section class="hs-topbar-actions row items-center no-wrap">
          <q-btn-dropdown
            v-if="$q.screen.gt.md && !authStore.isHospitalScoped"
            flat
            dense
            no-caps
            rounded
            icon="local_hospital"
            dropdown-icon="expand_more"
            :label="currentHospitalLabel"
            class="hs-btn-outline hs-topbar-pill hs-nowrap"
            menu-anchor="bottom end"
            menu-self="top end"
            :menu-offset="[0, 8]"
          >
            <q-list style="min-width: 288px" class="q-py-sm">
              <q-item
                v-for="h in demoStore.hospitals"
                :key="h.id"
                clickable
                v-close-popup
                :active="authStore.hospitalId === h.id"
                class="hs-dropdown-item"
                active-class="hs-dropdown-item-active"
                @click="onHospitalChange(h.id)"
              >
                <q-item-section avatar style="min-width: 34px">
                  <q-icon name="local_hospital" color="primary" size="18px" />
                </q-item-section>
                <q-item-section>
                  <q-item-label class="text-weight-bold">{{ h.name }}</q-item-label>
                  <q-item-label caption>
                    {{
                      h.buildingType === 'A'
                        ? t('common.buildingTypeShortA')
                        : t('common.buildingTypeShortB')
                    }}
                    · {{ h.beds }}
                    {{ t('common.beds') }}
                  </q-item-label>
                </q-item-section>
                <q-item-section v-if="authStore.hospitalId === h.id" side>
                  <q-icon name="check_circle" color="primary" size="18px" />
                </q-item-section>
              </q-item>
            </q-list>
          </q-btn-dropdown>

          <role-switcher :compact="$q.screen.lt.md" :avatar-only="$q.screen.width < 920" />
          <locale-switcher />

          <span v-if="$q.screen.gt.xs" class="hs-topbar-divider" aria-hidden="true" />

          <section class="hs-topbar-util-group row items-center no-wrap">
            <q-btn
              flat
              round
              dense
              icon="notifications_none"
              color="primary"
              class="hs-topbar-icon-btn"
              :aria-label="t('audit.notificationsTitle')"
              @click="notiOpen = true"
            >
              <q-badge
                v-if="unreadCount > 0"
                floating
                rounded
                color="negative"
                :label="unreadCount"
              />
              <q-tooltip
                anchor="bottom middle"
                self="top middle"
                :offset="[0, 10]"
                :delay="180"
                class="hs-nav-tooltip"
              >
                {{ t('audit.notificationsTitle') }}
              </q-tooltip>
            </q-btn>

            <q-btn
              v-if="$q.screen.gt.xs"
              flat
              round
              dense
              icon="restart_alt"
              color="primary"
              class="hs-topbar-icon-btn"
              :aria-label="t('app.resetDemo')"
              @click="onResetDemo"
            >
              <q-tooltip
                anchor="bottom middle"
                self="top middle"
                :offset="[0, 10]"
                :delay="180"
                class="hs-nav-tooltip"
              >
                {{ t('app.resetDemo') }}
              </q-tooltip>
            </q-btn>

            <q-btn
              v-if="isFullscreenSupported && $q.screen.gt.xs"
              flat
              round
              dense
              :icon="isFullscreen ? 'fullscreen_exit' : 'fullscreen'"
              color="primary"
              :class="['hs-topbar-icon-btn hs-fullscreen-btn', isFullscreen ? 'hs-topbar-icon-btn-active' : '']"
              :aria-label="isFullscreen ? t('app.exitFullscreen') : t('app.enterFullscreen')"
              :aria-pressed="isFullscreen"
              @click="onToggleFullscreen"
            >
              <q-tooltip
                ref="fullscreenTooltipRef"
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
        </section>
      </q-toolbar>
    </q-header>

    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      no-mini-animation
      :mini="isMini"
      :width="272"
      :mini-width="80"
      :breakpoint="767"
      :class="[
        'hs-sidebar column justify-between',
        isMini ? 'hs-sidebar-mini' : '',
        isSidebarTransitioning ? 'hs-sidebar-animating' : '',
      ]"
    >
      <button
        v-if="!isDrawerMobile"
        type="button"
        class="hs-sidebar-toggle"
        :aria-label="isMini ? t('nav.expandSidebar') : t('nav.collapseSidebar')"
        :aria-expanded="!isMini"
        @click="toggleSidebarMini"
      >
        <q-icon
          name="chevron_left"
          size="18px"
          :class="['hs-toggle-chevron', isMini ? 'hs-toggle-chevron-flip' : '']"
        />
        <q-tooltip
          ref="toggleTooltipRef"
          :disable="isSidebarTransitioning"
          :delay="240"
          anchor="center right"
          self="center left"
          :offset="[12, 0]"
          transition-show="jump-right"
          transition-hide="fade"
          :transition-duration="150"
          class="hs-nav-tooltip hs-nav-tooltip-arrow"
        >
          {{ isMini ? t('nav.expandSidebar') : t('nav.collapseSidebar') }}
        </q-tooltip>
      </button>

      <section class="column col no-wrap hs-sidebar-shell">
        <header class="hs-sidebar-brand">
          <span class="hs-brand-logo-wrap">
            <img src="/favicon.svg" :alt="t('app.brandShort')" class="hs-brand-svg" />
          </span>
          <section class="hs-brand-text column">
            <span class="hs-brand-title ellipsis">
              {{ t('app.brandShort') }}
            </span>
            <span class="hs-brand-sub ellipsis">
              {{ t('app.brandSub') }}
            </span>
          </section>
          <q-tooltip
            :disable="!isMini || isSidebarTransitioning"
            :delay="100"
            anchor="center right"
            self="center left"
            :offset="[12, 0]"
            transition-show="jump-right"
            transition-hide="fade"
            :transition-duration="150"
            class="hs-nav-tooltip hs-nav-tooltip-arrow"
          >
            <span class="column">
              <span class="text-weight-bold">{{ t('app.brandShort') }}</span>
              <span class="text-caption" style="opacity: 0.84">{{ t('app.brandSub') }}</span>
            </span>
          </q-tooltip>
        </header>

        <div class="hs-sidebar-divider" />

        <section
          v-if="$q.screen.lt.lg && !authStore.isHospitalScoped && !isMini"
          class="hs-drawer-hospital"
        >
          <q-select
            :model-value="authStore.hospitalId"
            :options="hospitalSelectOptions"
            emit-value
            map-options
            dense
            outlined
            options-dense
            bg-color="white"
            dropdown-icon="expand_more"
            :aria-label="t('login.hospitalLabel')"
            class="hs-drawer-hospital-select"
            @update:model-value="onHospitalChange"
          >
            <template #prepend>
              <q-icon name="local_hospital" color="primary" size="18px" />
            </template>
          </q-select>
        </section>

        <q-scroll-area class="col hs-sidebar-scroll">
          <q-list class="hs-nav-list">
            <q-item
              v-for="item in visibleMenuItems"
              :key="item.id"
              clickable
              :to="item.to"
              :class="[
                'hs-nav-item',
                getBadgeCount(item) > 0 ? 'hs-nav-item-has-badge' : '',
              ]"
              active-class="hs-nav-item-active"
            >
              <span class="hs-nav-row">
                <span
                  :class="[
                    'hs-nav-icon-tile',
                    item.badgeType === 'red' ? 'hs-nav-icon-tile-red' : '',
                  ]"
                >
                  <q-icon :name="item.icon" size="19px" />
                  <span
                    v-if="getBadgeCount(item) > 0"
                    :class="[
                      'hs-nav-mini-badge',
                      item.badgeType === 'red' ? 'hs-mini-badge-red' : 'hs-mini-badge-amber',
                    ]"
                  >
                    {{ getBadgeCount(item) }}
                  </span>
                </span>

                <span class="hs-nav-label ellipsis">{{ t(item.labelKey) }}</span>

                <span
                  v-if="getBadgeCount(item) > 0"
                  :class="[
                    'hs-nav-count',
                    item.badgeType === 'red' ? 'hs-nav-count-red' : 'hs-nav-count-amber',
                  ]"
                >
                  {{ getBadgeCount(item) }}
                </span>
              </span>

              <q-tooltip
                :disable="!isMini || isSidebarTransitioning"
                :delay="90"
                anchor="center right"
                self="center left"
                :offset="[16, 0]"
                transition-show="jump-right"
                transition-hide="fade"
                :transition-duration="150"
                class="hs-nav-tooltip hs-nav-tooltip-arrow"
              >
                <span class="row items-center no-wrap q-gutter-x-xs">
                  <span>{{ t(item.labelKey) }}</span>
                  <span
                    v-if="getBadgeCount(item) > 0"
                    :class="[
                      'hs-tooltip-pill',
                      item.badgeType === 'red' ? 'hs-tooltip-pill-red' : 'hs-tooltip-pill-amber',
                    ]"
                  >
                    {{ getBadgeCount(item) }}
                  </span>
                </span>
              </q-tooltip>
            </q-item>
          </q-list>
        </q-scroll-area>

        <div class="hs-sidebar-divider" />

        <footer class="hs-profile-footer">
          <section class="hs-profile-card">
            <span class="hs-profile-avatar-wrap">
              <img
                :src="authStore.currentProfile.avatarUrl"
                :alt="authStore.currentProfile.userName"
                class="hs-profile-avatar"
              />
              <span class="hs-avatar-dot" />
            </span>
            <section class="hs-profile-meta column">
              <span class="hs-profile-name ellipsis">
                {{ authStore.currentProfile.userName }}
              </span>
              <span class="hs-profile-role ellipsis">
                {{ authStore.currentProfile.licenseOrTitle }}
              </span>
              <span class="hs-profile-status">
                <span class="hs-status-pulse" />
                {{ t('nav.onlineStatus') }}
              </span>
            </section>
            <q-tooltip
              :disable="!isMini || isSidebarTransitioning"
              :delay="90"
              anchor="center right"
              self="center left"
              :offset="[16, 0]"
              transition-show="jump-right"
              transition-hide="fade"
              :transition-duration="150"
              class="hs-nav-tooltip hs-nav-tooltip-arrow"
            >
              <span class="column">
                <span class="text-weight-bold">{{ authStore.currentProfile.userName }}</span>
                <span class="text-caption" style="opacity: 0.84">
                  {{ authStore.currentProfile.licenseOrTitle }}
                </span>
              </span>
            </q-tooltip>
          </section>

          <q-btn
            flat
            dense
            no-caps
            :aria-label="t('nav.backToLogin')"
            class="hs-logout-btn full-width"
            @click="onLogout"
          >
            <span class="hs-logout-row">
              <span class="hs-logout-icon-wrap">
                <q-icon name="logout" size="18px" />
              </span>
              <span class="hs-logout-label ellipsis">{{ t('nav.backToLogin') }}</span>
            </span>
            <q-tooltip
              :disable="!isMini || isSidebarTransitioning"
              :delay="90"
              anchor="center right"
              self="center left"
              :offset="[16, 0]"
              transition-show="jump-right"
              transition-hide="fade"
              :transition-duration="150"
              class="hs-nav-tooltip hs-nav-tooltip-arrow"
            >
              {{ t('nav.backToLogin') }}
            </q-tooltip>
          </q-btn>
        </footer>
      </section>
    </q-drawer>

    <q-page-container>
      <router-view #default="{ Component, route }">
        <component :is="Component" :key="route.fullPath" />
      </router-view>
    </q-page-container>

    <q-footer v-if="isDrawerMobile" class="hs-mobile-nav text-primary">
      <q-tabs
        dense
        active-color="primary"
        indicator-color="transparent"
        align="justify"
        no-caps
        class="hs-mobile-tabs"
      >
        <q-route-tab
          v-for="mItem in mobileNavItems"
          :key="mItem.id"
          :to="mItem.to"
          :icon="mItem.icon"
          :label="t(mItem.mobileLabelKey ?? mItem.labelKey)"
          class="hs-mobile-tab"
          active-class="hs-mobile-tab-active"
        >
          <q-badge
            v-if="mItem.badgeType === 'red' && openDefectCount > 0"
            floating
            rounded
            color="negative"
            :label="openDefectCount"
            class="hs-mobile-tab-badge"
          />
        </q-route-tab>
      </q-tabs>
    </q-footer>

    <notification-drawer v-model="notiOpen" />
  </q-layout>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useQuasar } from 'quasar';
import type { QTooltip } from 'quasar';
import { NAV_MENU_ITEMS } from '@/constants/role-permissions';
import { useAuthRoleStore } from '@/stores/auth-role.store';
import { useSafetyDemoStore } from '@/stores/safety-demo.store';
import { useNotify } from '@/composables/use-notify';
import { useFullscreen } from '@/composables/use-fullscreen';
import RoleSwitcher from '@/components/layout/role-switcher.vue';
import LocaleSwitcher from '@/components/layout/locale-switcher.vue';
import NotificationDrawer from '@/components/layout/notification-drawer.vue';
import type { NavMenuItem } from '@/types/domain.types';

const SIDEBAR_MINI_KEY = 'hs_sidebar_mini';
const SIDEBAR_TRANSITION_MS = 300;

const $q = useQuasar();
const router = useRouter();
const { t } = useI18n();
const authStore = useAuthRoleStore();
const demoStore = useSafetyDemoStore();
const { showSuccess } = useNotify();
const { isFullscreen, isSupported: isFullscreenSupported, toggleFullscreen } = useFullscreen();

const leftDrawerOpen = ref<boolean>(false);
const notiOpen = ref<boolean>(false);
const sidebarMini = ref<boolean>(localStorage.getItem(SIDEBAR_MINI_KEY) === '1');
const isSidebarTransitioning = ref<boolean>(false);
const toggleTooltipRef = ref<InstanceType<typeof QTooltip> | null>(null);
const fullscreenTooltipRef = ref<InstanceType<typeof QTooltip> | null>(null);
let sidebarTransitionTimer: number | null = null;

const isDrawerMobile = computed<boolean>(() => $q.screen.width < 768);
const isMini = computed<boolean>(() => sidebarMini.value && !isDrawerMobile.value);

const hospitalSelectOptions = computed(() =>
  demoStore.hospitals.map((h) => ({
    label: `${h.name} (${h.buildingType === 'A' ? t('common.buildingTypeShortA') : t('common.buildingTypeShortB')})`,
    value: h.id,
  })),
);

const toggleSidebarMini = (): void => {
  toggleTooltipRef.value?.hide();
  isSidebarTransitioning.value = true;
  if (sidebarTransitionTimer !== null) {
    window.clearTimeout(sidebarTransitionTimer);
  }
  sidebarMini.value = !sidebarMini.value;
  localStorage.setItem(SIDEBAR_MINI_KEY, sidebarMini.value ? '1' : '0');
  sidebarTransitionTimer = window.setTimeout(() => {
    isSidebarTransitioning.value = false;
    sidebarTransitionTimer = null;
  }, SIDEBAR_TRANSITION_MS);
};

const onToggleFullscreen = async (): Promise<void> => {
  fullscreenTooltipRef.value?.hide();
  await toggleFullscreen();
};

onBeforeUnmount(() => {
  if (sidebarTransitionTimer !== null) {
    window.clearTimeout(sidebarTransitionTimer);
    sidebarTransitionTimer = null;
  }
});

const currentHospital = computed(() => demoStore.getHospitalById(authStore.hospitalId));

const shortHospitalName = computed<string>(() =>
  currentHospital.value.name.replace(/^โรงพยาบาล/, 'รพ.'),
);

const currentHospitalLabel = computed<string>(
  () =>
    `${currentHospital.value.name} (${currentHospital.value.buildingType === 'A' ? t('common.buildingTypeShortA') : t('common.buildingTypeShortB')})`,
);

const visibleMenuItems = computed<NavMenuItem[]>(() =>
  NAV_MENU_ITEMS.filter((item) => item.roles.includes(authStore.roleId)),
);

const mobileNavItems = computed<NavMenuItem[]>(() => {
  const items = visibleMenuItems.value;
  if (items.length <= 5) return items;
  const firstFour = items.slice(0, 4);
  const defectsItem = items.find((i) => i.id === 'defects');
  if (defectsItem && !firstFour.some((i) => i.id === 'defects')) {
    return [...firstFour, defectsItem];
  }
  return items.slice(0, 5);
});

const openDefectCount = computed<number>(
  () =>
    demoStore.defects.filter((d) => d.hospitalId === authStore.hospitalId && d.status !== 'closed')
      .length,
);

const pendingApprovalCount = computed<number>(
  () => demoStore.sessions.filter((s) => s.status === 'pending-approval').length,
);

const getBadgeCount = (item: NavMenuItem): number => {
  if (item.badgeType === 'red') return openDefectCount.value;
  if (item.badgeType === 'pending') return pendingApprovalCount.value;
  return 0;
};

const unreadCount = computed<number>(
  () => demoStore.notifications.filter((n) => !n.read && n.roles.includes(authStore.roleId)).length,
);

const onHospitalChange = (val: string): void => {
  authStore.setHospital(val);
};

const onResetDemo = (): void => {
  demoStore.resetDemo();
  showSuccess(t('app.resetDemoDone'));
};

const onLogout = async (): Promise<void> => {
  await authStore.logout();
  await router.push('/login');
};
</script>
