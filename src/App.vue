<template>
  <app-loader
    :visible="authStore.isPageLoading"
    :progress="authStore.loadingProgress"
    :mode="authStore.loaderMode"
    :profile="authStore.loaderTargetProfile"
  />
  <router-view />
</template>

<script setup lang="ts">
import { useAuthRoleStore } from '@/stores/auth-role.store';
import AppLoader from '@/components/base/app-loader.vue';

const authStore = useAuthRoleStore();
</script>
