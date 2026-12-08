import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { ROLE_PROFILES } from '@/constants/role-permissions';
import type { RoleId, RoleProfile } from '@/types/domain.types';

export type LoaderMode = 'login' | 'logout' | 'switch-role';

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
  const loaderMode = ref<LoaderMode>('login');
  const loaderTargetProfile = ref<RoleProfile | null>(null);
  let activeLoaderRunId = 0;
  let activeRafId: number | null = null;
  let activeTimerId: number | null = null;

  const clearLoaderHandles = (): void => {
    if (activeRafId !== null) {
      window.cancelAnimationFrame(activeRafId);
      activeRafId = null;
    }
    if (activeTimerId !== null) {
      window.clearTimeout(activeTimerId);
      activeTimerId = null;
    }
  };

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

  const computeSmoothProgress = (t: number): number => {
    const clamped = Math.max(0, Math.min(1, t));
    const sineEase = 0.5 - 0.5 * Math.cos(Math.PI * clamped);
    const subtleMomentum = clamped + 0.06 * Math.sin(Math.PI * 2 * clamped) * (1 - clamped);
    return Math.max(0, Math.min(1, sineEase * 0.72 + subtleMomentum * 0.28));
  };

  const runTransitionLoader = async (
    mode: LoaderMode,
    durationMs = 900,
    targetProfile?: RoleProfile,
  ): Promise<void> => {
    clearLoaderHandles();
    const runId = ++activeLoaderRunId;
    loaderMode.value = mode;
    loaderTargetProfile.value = targetProfile ?? currentProfile.value;
    loadingProgress.value = 0;
    isPageLoading.value = true;

    const enterLeadMs = 110;
    const holdAtFullMs = 220;

    await new Promise<void>((resolve) => {
      activeTimerId = window.setTimeout(() => {
        activeTimerId = null;
        if (runId !== activeLoaderRunId) {
          resolve();
          return;
        }
        let virtualElapsed = 0;
        let lastTime = performance.now();
        const step = (now: number): void => {
          if (runId !== activeLoaderRunId) {
            resolve();
            return;
          }
          const delta = Math.max(0, Math.min(now - lastTime, 32));
          lastTime = now;
          virtualElapsed += delta;
          const ratio = Math.min(1, virtualElapsed / durationMs);
          loadingProgress.value = ratio >= 1 ? 1 : computeSmoothProgress(ratio);

          if (ratio < 1) {
            activeRafId = window.requestAnimationFrame(step);
          } else {
            activeRafId = null;
            activeTimerId = window.setTimeout(() => {
              activeTimerId = null;
              if (runId === activeLoaderRunId) {
                isPageLoading.value = false;
              }
              resolve();
            }, holdAtFullMs);
          }
        };
        activeRafId = window.requestAnimationFrame(step);
      }, enterLeadMs);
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
    await runTransitionLoader('login', 920, ROLE_PROFILES[nextRole]);
  };

  const switchRole = async (nextRole: RoleId): Promise<string> => {
    roleId.value = nextRole;
    if (nextRole === 'hospital' || nextRole === 'executive') {
      hospitalId.value = ROLE_PROFILES[nextRole].defaultHospitalId;
    }
    isAuthenticated.value = true;
    persist();
    await runTransitionLoader('switch-role', 780, ROLE_PROFILES[nextRole]);
    return ROLE_PROFILES[nextRole].homeRoute;
  };

  const setHospital = (nextHospitalId: string): void => {
    if (isHospitalScoped.value) {
      return;
    }
    hospitalId.value = nextHospitalId;
    persist();
  };

  const logout = async (): Promise<void> => {
    const outgoingProfile = currentProfile.value;
    await runTransitionLoader('logout', 740, outgoingProfile);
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
    loaderMode,
    loaderTargetProfile,
    currentProfile,
    isHospitalScoped,
    runTransitionLoader,
    login,
    switchRole,
    setHospital,
    logout,
  };
});
