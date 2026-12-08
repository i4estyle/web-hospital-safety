<template>
  <app-loader :visible="authStore.isPageLoading" :progress="authStore.loadingProgress" />
  <router-view />
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useAuthRoleStore } from 'src/stores/auth-role.store';
import AppLoader from 'src/components/base/app-loader.vue';

const authStore = useAuthRoleStore();

onMounted(() => {
  void authStore.runTransitionLoader(480);
});
</script>
