import { defineRouter } from '#q-app/wrappers';
import {
  createMemoryHistory,
  createRouter,
  createWebHashHistory,
  createWebHistory,
} from 'vue-router';
import { Notify } from 'quasar';
import routes from './routes';
import { canRoleAccessPath, ROLE_PROFILES } from 'src/constants/role-permissions';
import { useAuthRoleStore } from 'src/stores/auth-role.store';

export default defineRouter(function ({ store }) {
  const createHistory = process.env.SERVER
    ? createMemoryHistory
    : process.env.VUE_ROUTER_MODE === 'history'
      ? createWebHistory
      : createWebHashHistory;

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,
    history: createHistory(process.env.VUE_ROUTER_BASE),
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
