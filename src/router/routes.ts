import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/pages/auth/login-page.vue'),
  },
  {
    path: '/',
    component: () => import('@/layouts/main-layout.vue'),
    children: [
      { path: '', redirect: '/dashboard' },
      {
        path: 'dashboard',
        name: 'dashboard',
        component: () => import('@/pages/dashboard/dashboard-page.vue'),
      },
      {
        path: 'sessions',
        name: 'sessions',
        component: () => import('@/pages/inspection/sessions-page.vue'),
      },
      {
        path: 'equipment',
        name: 'equipment',
        component: () => import('@/pages/inspection/equipment-page.vue'),
      },
      {
        path: 'checklist',
        name: 'checklist',
        component: () => import('@/pages/inspection/checklist-page.vue'),
      },
      {
        path: 'report',
        name: 'report',
        component: () => import('@/pages/reporting/report-page.vue'),
      },
      {
        path: 'approval',
        name: 'approval',
        component: () => import('@/pages/reporting/approval-page.vue'),
      },
      {
        path: 'defects',
        name: 'defects',
        component: () => import('@/pages/defects/defects-page.vue'),
      },
      {
        path: 'criteria',
        name: 'criteria',
        component: () => import('@/pages/standards/criteria-page.vue'),
      },
      {
        path: 'archive',
        name: 'archive',
        component: () => import('@/pages/reporting/archive-page.vue'),
      },
      {
        path: 'admin',
        name: 'admin',
        component: () => import('@/pages/admin/admin-page.vue'),
      },
      {
        path: 'audit',
        name: 'audit',
        component: () => import('@/pages/admin/audit-pdpa-page.vue'),
      },
    ],
  },
  {
    path: '/:catchAll(.*)*',
    component: () => import('@/pages/error/error-not-found.vue'),
  },
];

export default routes;
