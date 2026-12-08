<template>
  <q-btn-dropdown
    flat
    dense
    no-caps
    rounded
    dropdown-icon="expand_more"
    :aria-label="activeRoleLabel"
    :class="['hs-btn-outline hs-topbar-pill hs-role-pill', avatarOnly ? 'hs-role-pill-avatar-only' : '']"
    menu-anchor="bottom end"
    menu-self="top end"
  >
    <template #label>
      <span class="hs-role-pill-inner">
        <img
          :src="authStore.currentProfile.avatarUrl"
          :alt="authStore.currentProfile.userName"
          class="hs-topbar-avatar"
        />
        <span v-if="!avatarOnly" class="hs-nowrap">
          {{ compact ? t('roles.switchRole') : activeRoleLabel }}
        </span>
      </span>
    </template>
    <q-list style="min-width: min(290px, calc(100vw - 24px))" class="q-py-xs">
      <q-item-label header class="text-caption text-weight-bold text-primary">
        {{ t('roles.switchRole') }} ({{ t('app.demoMode') }})
      </q-item-label>
      <q-item
        v-for="rId in ROLE_ORDER"
        :key="rId"
        clickable
        v-close-popup
        :active="authStore.roleId === rId"
        active-class="hs-nav-item-active"
        @click="onSwitchRole(rId)"
      >
        <q-item-section avatar>
          <q-avatar size="34px" class="hs-profile-avatar-sm">
            <img :src="ROLE_PROFILES[rId].avatarUrl" :alt="ROLE_PROFILES[rId].userName" />
          </q-avatar>
        </q-item-section>
        <q-item-section>
          <q-item-label class="text-weight-medium">
            {{ locale === 'en-US' ? ROLE_PROFILES[rId].nameEn : ROLE_PROFILES[rId].nameTh }}
          </q-item-label>
          <q-item-label caption>
            {{ ROLE_PROFILES[rId].userName }}
          </q-item-label>
        </q-item-section>
      </q-item>
    </q-list>
  </q-btn-dropdown>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { ROLE_ORDER, ROLE_PROFILES } from '@/constants/role-permissions';
import { useAuthRoleStore } from '@/stores/auth-role.store';
import { useNotify } from '@/composables/use-notify';
import type { RoleId } from '@/types/domain.types';

defineProps<{
  compact?: boolean;
  avatarOnly?: boolean;
}>();

const router = useRouter();
const { t, locale } = useI18n();
const authStore = useAuthRoleStore();
const { showInfo } = useNotify();

const activeRoleLabel = computed<string>(() => {
  const p = authStore.currentProfile;
  return locale.value === 'en-US' ? p.nameEn : p.nameTh;
});

const onSwitchRole = async (nextRole: RoleId): Promise<void> => {
  if (nextRole === authStore.roleId) return;
  const home = await authStore.switchRole(nextRole);
  const label =
    locale.value === 'en-US' ? ROLE_PROFILES[nextRole].nameEn : ROLE_PROFILES[nextRole].nameTh;
  showInfo(t('login.loginSuccess', { role: label }));
  await router.push(home);
};
</script>
