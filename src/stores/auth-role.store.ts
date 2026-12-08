import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { ROLE_PROFILES } from '@/constants/role-permissions';
import type { RoleId, RoleProfile } from '@/types/domain.types';

const AUTH_STORAGE_KEY = 'hs_demo_auth_v1';

interface PersistedAuth {
  isAuthenticated: boolean;
  roleId: RoleId;
  hospitalId: string;
  username: string;
}

export const useAuthRoleStore = defineStore('auth-role', () => {
  const isAuthenticated = ref<boolean>(false);
  const roleId = ref<RoleId>('inspector');
  const hospitalId = ref<string>('hosp-chonburi');
  const username = ref<string>('kittipong.j@moph.go.th');
  const isPageLoading = ref<boolean>(false);
  const loadingProgress = ref<number>(0);

  const hydrate = (): void => {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return;
    }
    try {
      const parsed = JSON.parse(raw) as Partial<PersistedAuth>;
      if (typeof parsed.isAuthenticated === 'boolean') {
        isAuthenticated.value = parsed.isAuthenticated;
      }
      if (parsed.roleId && parsed.roleId in ROLE_PROFILES) {
        roleId.value = parsed.roleId;
      }
      if (typeof parsed.hospitalId === 'string' && parsed.hospitalId.length > 0) {
        hospitalId.value = parsed.hospitalId;
      }
      if (typeof parsed.username === 'string' && parsed.username.length > 0) {
        username.value = parsed.username;
      }
    } catch {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  };

  const persist = (): void => {
    const payload: PersistedAuth = {
      isAuthenticated: isAuthenticated.value,
      roleId: roleId.value,
      hospitalId: hospitalId.value,
      username: username.value,
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(payload));
  };

  hydrate();

  const currentProfile = computed<RoleProfile>(() => ROLE_PROFILES[roleId.value]);

  const isHospitalScoped = computed<boolean>(
    () => roleId.value === 'hospital' || roleId.value === 'executive',
  );

  const runTransitionLoader = async (durationMs = 460): Promise<void> => {
    isPageLoading.value = true;
    loadingProgress.value = 0.04;
    await new Promise<void>((resolve) => {
      const start = performance.now();
      const step = (now: number): void => {
        const elapsed = now - start;
        const ratio = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - ratio, 3);
        loadingProgress.value = Math.max(0.04, eased);
        if (ratio < 1) {
          window.requestAnimationFrame(step);
        } else {
          window.setTimeout(() => {
            isPageLoading.value = false;
            loadingProgress.value = 0;
            resolve();
          }, 90);
        }
      };
      window.requestAnimationFrame(step);
    });
  };

  const login = async (
    nextRole: RoleId,
    nextHospitalId: string,
    ssoUsername: string,
  ): Promise<void> => {
    roleId.value = nextRole;
    hospitalId.value = nextHospitalId;
    username.value = ssoUsername;
    isAuthenticated.value = true;
    persist();
    await runTransitionLoader(380);
  };

  const switchRole = async (nextRole: RoleId): Promise<string> => {
    roleId.value = nextRole;
    if (nextRole === 'hospital' || nextRole === 'executive') {
      hospitalId.value = ROLE_PROFILES[nextRole].defaultHospitalId;
    }
    isAuthenticated.value = true;
    persist();
    await runTransitionLoader(260);
    return ROLE_PROFILES[nextRole].homeRoute;
  };

  const setHospital = (nextHospitalId: string): void => {
    if (isHospitalScoped.value) {
      return;
    }
    hospitalId.value = nextHospitalId;
    persist();
  };

  const logout = (): void => {
    isAuthenticated.value = false;
    persist();
  };

  return {
    isAuthenticated,
    roleId,
    hospitalId,
    username,
    isPageLoading,
    loadingProgress,
    currentProfile,
    isHospitalScoped,
    runTransitionLoader,
    login,
    switchRole,
    setHospital,
    logout,
  };
});
