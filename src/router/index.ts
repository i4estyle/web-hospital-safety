import { defineRouter } from '#q-app';
import {
  createMemoryHistory,
  createRouter,
  createWebHashHistory,
  createWebHistory,
} from 'vue-router';
import { Notify } from 'quasar';
import routes from './routes';
import { canRoleAccessPath, ROLE_PROFILES } from '@/constants/role-permissions';
import { useAuthRoleStore } from '@/stores/auth-role.store';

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
      Notify.create({
        message: 'บทบาทปัจจุบันไม่มีสิทธิ์เข้าถึงหน้านี้ ระบบนำกลับหน้าหลักของบทบาทแล้ว',
        icon: 'lock',
        color: 'warning',
        textColor: 'white',
        position: 'top',
        timeout: 3000,
        classes: 'hs-notify-toast',
      });
      return ROLE_PROFILES[authStore.roleId].homeRoute;
    }
    return true;
  });

  return Router;
});
