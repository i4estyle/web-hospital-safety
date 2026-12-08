<template>
  <q-layout view="lHh Lpr lFf">
    <q-header flat class="hs-topbar">
      <q-toolbar class="q-px-md" style="min-height: 64px">
        <q-btn
          v-if="$q.screen.lt.md"
          flat
          round
          dense
          icon="menu"
          color="primary"
          class="q-mr-xs"
          @click="leftDrawerOpen = !leftDrawerOpen"
        />

        <section
          class="row items-center q-gutter-x-sm no-wrap col"
          style="min-width: 0; overflow: hidden"
        >
          <q-avatar v-if="$q.screen.lt.md" size="30px" color="primary" text-color="white">
            <q-icon name="verified_user" size="16px" />
          </q-avatar>
          <section v-if="$q.screen.gt.xs" class="column" style="min-width: 0; overflow: hidden">
            <span class="text-subtitle1 text-weight-bold text-primary ellipsis">
              {{ currentHospital.name }}
            </span>
            <span class="text-caption text-grey-7 ellipsis">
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
          >
            <q-list style="min-width: 280px" class="q-py-xs">
              <q-item
                v-for="h in demoStore.hospitals"
                :key="h.id"
                clickable
                v-close-popup
                :active="authStore.hospitalId === h.id"
                active-class="hs-nav-item-active"
                @click="onHospitalChange(h.id)"
              >
                <q-item-section avatar style="min-width: 34px">
                  <q-icon name="local_hospital" color="primary" size="18px" />
                </q-item-section>
                <q-item-section>
                  <q-item-label class="text-weight-bold">{{ h.name }}</q-item-label>
                  <q-item-label caption>
                    {{ h.buildingType === 'A' ? 'อาคาร ก' : 'อาคาร ข' }} · {{ h.beds }}
                    {{ t('common.beds') }}
                  </q-item-label>
                </q-item-section>
                <q-item-section v-if="authStore.hospitalId === h.id" side>
                  <q-icon name="check_circle" color="primary" size="18px" />
                </q-item-section>
              </q-item>
            </q-list>
          </q-btn-dropdown>

          <role-switcher :compact="$q.screen.lt.md" />
          <locale-switcher />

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
            <q-tooltip class="bg-primary text-white text-caption">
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
            <q-tooltip class="bg-primary text-white text-caption">
              {{ t('app.resetDemo') }}
            </q-tooltip>
          </q-btn>
        </section>
      </q-toolbar>
    </q-header>

    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      :width="272"
      :breakpoint="768"
      class="hs-sidebar column justify-between"
    >
      <section class="column col no-wrap">
        <header class="row items-center q-pa-md q-gutter-x-sm">
          <q-avatar size="40px" color="primary" text-color="white">
            <q-icon name="verified_user" size="22px" />
          </q-avatar>
          <section class="column">
            <span class="text-subtitle2 text-weight-bold text-primary">
              {{ t('app.brandShort') }}
            </span>
            <span class="text-caption text-grey-7">{{ t('app.brandSub') }}</span>
          </section>
        </header>

        <q-separator class="q-mb-sm" />

        <q-scroll-area class="col">
          <q-list padding>
            <q-item
              v-for="item in visibleMenuItems"
              :key="item.id"
              clickable
              :to="item.to"
              class="hs-nav-item"
              active-class="hs-nav-item-active"
            >
              <q-item-section avatar style="min-width: 34px">
                <q-icon
                  :name="item.icon"
                  size="20px"
                  :color="item.badgeType === 'red' ? 'negative' : undefined"
                />
              </q-item-section>
              <q-item-section>
                <q-item-label class="text-body2">{{ t(item.labelKey) }}</q-item-label>
              </q-item-section>
              <q-item-section v-if="item.badgeType === 'red' && openDefectCount > 0" side>
                <q-badge rounded color="red-1" text-color="negative" class="text-weight-bold">
                  {{ openDefectCount }}
                </q-badge>
              </q-item-section>
              <q-item-section v-if="item.badgeType === 'pending' && pendingApprovalCount > 0" side>
                <q-badge rounded color="amber-1" text-color="warning" class="text-weight-bold">
                  {{ pendingApprovalCount }}
                </q-badge>
              </q-item-section>
            </q-item>
          </q-list>
        </q-scroll-area>

        <q-separator />

        <footer class="q-pa-md">
          <section class="row items-center q-gutter-x-sm q-mb-sm">
            <q-avatar size="36px" color="primary" text-color="white" class="text-weight-bold">
              {{ authStore.currentProfile.userInitials }}
            </q-avatar>
            <section class="column col">
              <span class="text-body2 text-weight-bold text-primary ellipsis">
                {{ authStore.currentProfile.userName }}
              </span>
              <span class="text-caption text-grey-7 ellipsis">
                {{ authStore.currentProfile.licenseOrTitle }}
              </span>
            </section>
          </section>
          <q-btn
            flat
            dense
            no-caps
            icon="logout"
            :label="t('nav.backToLogin')"
            class="hs-btn-outline full-width q-py-xs text-caption"
            @click="onLogout"
          />
        </footer>
      </section>
    </q-drawer>

    <q-page-container>
      <router-view #default="{ Component, route }">
        <component :is="Component" :key="route.fullPath" />
      </router-view>
    </q-page-container>

    <q-footer v-if="$q.screen.lt.md" class="hs-mobile-nav text-primary">
      <q-tabs
        dense
        active-color="primary"
        indicator-color="transparent"
        align="justify"
        no-caps
        class="q-py-xs"
      >
        <q-route-tab
          v-for="mItem in mobileNavItems"
          :key="mItem.id"
          :to="mItem.to"
          :icon="mItem.icon"
          :label="t(mItem.mobileLabelKey ?? mItem.labelKey)"
          class="text-caption"
        />
      </q-tabs>
    </q-footer>

    <notification-drawer v-model="notiOpen" />
  </q-layout>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { NAV_MENU_ITEMS } from '@/constants/role-permissions';
import { useAuthRoleStore } from '@/stores/auth-role.store';
import { useSafetyDemoStore } from '@/stores/safety-demo.store';
import { useNotify } from '@/composables/use-notify';
import RoleSwitcher from '@/components/layout/role-switcher.vue';
import LocaleSwitcher from '@/components/layout/locale-switcher.vue';
import NotificationDrawer from '@/components/layout/notification-drawer.vue';
import type { NavMenuItem } from '@/types/domain.types';

const router = useRouter();
const { t } = useI18n();
const authStore = useAuthRoleStore();
const demoStore = useSafetyDemoStore();
const { showSuccess } = useNotify();

const leftDrawerOpen = ref<boolean>(false);
const notiOpen = ref<boolean>(false);

const currentHospital = computed(() => demoStore.getHospitalById(authStore.hospitalId));

const currentHospitalLabel = computed<string>(
  () =>
    `${currentHospital.value.name} (${currentHospital.value.buildingType === 'A' ? 'อาคาร ก' : 'อาคาร ข'})`,
);

const visibleMenuItems = computed<NavMenuItem[]>(() =>
  NAV_MENU_ITEMS.filter((item) => item.roles.includes(authStore.roleId)),
);

const mobileNavItems = computed<NavMenuItem[]>(() => visibleMenuItems.value.slice(0, 5));

const openDefectCount = computed<number>(
  () =>
    demoStore.defects.filter((d) => d.hospitalId === authStore.hospitalId && d.status !== 'closed')
      .length,
);

const pendingApprovalCount = computed<number>(
  () => demoStore.sessions.filter((s) => s.status === 'pending-approval').length,
);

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
  authStore.logout();
  await router.push('/login');
};
</script>
