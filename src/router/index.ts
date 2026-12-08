import { defineRouter } from '#q-app';
import {
  createMemoryHistory,
  createRouter,
  createWebHashHistory,
  createWebHistory,
} from 'vue-router';
import routes from './routes';
import { canRoleAccessPath, ROLE_PROFILES } from '@/constants/role-permissions';
import { useAuthRoleStore } from '@/stores/auth-role.store';
import { dispatchToast } from '@/utils/notify-service';
import { i18n } from '@/boot/i18n';

export default defineRouter(function ({ store }) {
  const createHistory = import.meta.env.QUASAR_SERVER
    ? createMemoryHistory
    : import.meta.env.QUASAR_VUE_ROUTER_MODE === 'history'
      ? createWebHistory
      : createWebHashHistory;

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,
    history: createHistory(import.meta.env.QUASAR_VUE_ROUTER_BASE),
  });

  Router.beforeEach((to) => {
    const authStore = useAuthRoleStore(store);
    if (to.path === '/login') {
      return true;
    }
    if (!authStore.isAuthenticated) {
      return '/login';
    }
    if (!canRoleAccessPath(authStore.roleId, to.path)) {
      dispatchToast('warning', i18n.global.t('roles.unauthorized'), 'lock');
      return ROLE_PROFILES[authStore.roleId].homeRoute;
    }
    return true;
  });

  return Router;
});
