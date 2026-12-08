<template>
  <q-dialog
    :model-value="modelValue"
    position="right"
    full-height
    @update:model-value="emit('update:modelValue', $event)"
  >
    <q-card style="width: min(400px, 94vw)" class="column no-wrap">
      <q-card-section class="row items-center justify-between bg-green-1">
        <span class="text-subtitle1 text-weight-bold text-primary">
          {{ t('audit.notificationsTitle') }}
        </span>
        <q-btn
          flat
          dense
          no-caps
          size="sm"
          color="primary"
          :label="t('audit.markAllRead')"
          @click="demoStore.markAllNotificationsRead()"
        />
      </q-card-section>
      <q-separator />
      <q-card-section class="col scroll q-pa-sm">
        <q-list separator>
          <q-item
            v-for="item in roleNotifications"
            :key="item.id"
            clickable
            class="rounded-borders q-my-xs"
            :class="item.read ? '' : 'bg-green-1'"
            @click="openTarget(item.targetRoute)"
          >
            <q-item-section avatar>
              <q-avatar
                size="36px"
                :color="
                  item.type === 'red-alert'
                    ? 'red-1'
                    : item.type === 'calibration'
                      ? 'amber-1'
                      : 'green-2'
                "
                :text-color="
                  item.type === 'red-alert'
                    ? 'negative'
                    : item.type === 'calibration'
                      ? 'warning'
                      : 'primary'
                "
              >
                <q-icon
                  :name="
                    item.type === 'red-alert'
                      ? 'warning'
                      : item.type === 'calibration'
                        ? 'build'
                        : 'description'
                  "
                  size="18px"
                />
              </q-avatar>
            </q-item-section>
            <q-item-section>
              <q-item-label class="text-weight-bold text-body2">
                {{ locale === 'en-US' && item.titleEn ? item.titleEn : item.title }}
              </q-item-label>
              <q-item-label caption lines="2">
                {{ locale === 'en-US' && item.detailEn ? item.detailEn : item.detail }}
              </q-item-label>
              <q-item-label caption class="text-grey-6 q-mt-xs">
                {{ locale === 'en-US' && item.timestampEn ? item.timestampEn : item.timestamp }}
              </q-item-label>
            </q-item-section>
          </q-item>
          <q-item v-if="roleNotifications.length === 0">
            <q-item-section class="text-center text-grey-6 q-pa-lg">
              {{ t('audit.noNotifications') }}
            </q-item-section>
          </q-item>
        </q-list>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useAuthRoleStore } from '@/stores/auth-role.store';
import { useSafetyDemoStore } from '@/stores/safety-demo.store';
import type { NotificationItem } from '@/types/domain.types';

defineProps<{
  modelValue: boolean;
}>();

const emit = defineEmits<{
  'update:modelValue': [val: boolean];
}>();

const router = useRouter();
const { t, locale } = useI18n();
const authStore = useAuthRoleStore();
const demoStore = useSafetyDemoStore();

const roleNotifications = computed<NotificationItem[]>(() =>
  demoStore.notifications.filter((n) => n.roles.includes(authStore.roleId)),
);

const openTarget = async (routePath: string): Promise<void> => {
  emit('update:modelValue', false);
  await router.push(routePath);
};
</script>
