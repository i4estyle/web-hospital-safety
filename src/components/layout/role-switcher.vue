<template>
  <q-btn-dropdown
    flat
    dense
    no-caps
    rounded
    dropdown-icon="expand_more"
    :aria-label="activeRoleLabel"
    :class="['hs-btn-outline hs-topbar-pill hs-role-pill', avatarOnly ? 'hs-role-pill-avatar-only' : '']"
    :menu-anchor="$q.screen.xs ? 'bottom middle' : 'bottom end'"
    :menu-self="$q.screen.xs ? 'top middle' : 'top end'"
    :menu-offset="[0, 8]"
    content-class="hs-role-menu"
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
    <q-list class="hs-role-menu-list q-py-sm">
      <q-item-label header class="text-caption text-weight-bold text-primary q-px-md q-py-xs">
        {{ t('roles.switchRole') }} ({{ t('app.demoMode') }})
      </q-item-label>
      <q-item
        v-for="rId in ROLE_ORDER"
        :key="rId"
        clickable
        v-close-popup
        :active="authStore.roleId === rId"
        class="hs-dropdown-item"
        active-class="hs-dropdown-item-active"
        @click="onSwitchRole(rId)"
      >
        <q-item-section avatar style="min-width: 44px">
          <q-avatar size="36px" class="hs-profile-avatar-sm">
            <img :src="ROLE_PROFILES[rId].avatarUrl" :alt="ROLE_PROFILES[rId].userName" />
          </q-avatar>
        </q-item-section>
        <q-item-section>
          <q-item-label class="text-weight-bold">
            {{ locale === 'en-US' ? ROLE_PROFILES[rId].nameEn : ROLE_PROFILES[rId].nameTh }}
          </q-item-label>
          <q-item-label caption>
            {{ ROLE_PROFILES[rId].userName }}
          </q-item-label>
        </q-item-section>
        <q-item-section v-if="authStore.roleId === rId" side>
          <q-icon name="check_circle" color="primary" size="18px" />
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
