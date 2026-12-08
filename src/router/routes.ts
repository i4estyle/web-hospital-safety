import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/pages/login-page.vue'),
  },
  {
    path: '/',
    component: () => import('@/layouts/main-layout.vue'),
    children: [
      { path: '', redirect: '/dashboard' },
      {
        path: 'dashboard',
        name: 'dashboard',
        component: () => import('@/pages/dashboard-page.vue'),
      },
      { path: 'sessions', name: 'sessions', component: () => import('@/pages/sessions-page.vue') },
      {
        path: 'equipment',
        name: 'equipment',
        component: () => import('@/pages/equipment-page.vue'),
      },
      {
        path: 'checklist',
        name: 'checklist',
        component: () => import('@/pages/checklist-page.vue'),
      },
      { path: 'report', name: 'report', component: () => import('@/pages/report-page.vue') },
      { path: 'approval', name: 'approval', component: () => import('@/pages/approval-page.vue') },
      { path: 'defects', name: 'defects', component: () => import('@/pages/defects-page.vue') },
      { path: 'criteria', name: 'criteria', component: () => import('@/pages/criteria-page.vue') },
      { path: 'archive', name: 'archive', component: () => import('@/pages/archive-page.vue') },
      { path: 'admin', name: 'admin', component: () => import('@/pages/admin-page.vue') },
      { path: 'audit', name: 'audit', component: () => import('@/pages/audit-pdpa-page.vue') },
    ],
  },
  {
    path: '/:catchAll(.*)*',
    component: () => import('@/pages/error-not-found.vue'),
  },
];

export default routes;
