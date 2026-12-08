import { Notify } from 'quasar';
import { createToastGuard, type ToastTone } from '@/utils/toast-guard';

export type { ToastTone };

interface ToastPreset {
  icon: string;
  color: string;
  timeout: number;
}

interface ActiveToastEntry {
  key: string;
  dismiss: () => void;
}

const PRESETS: Record<ToastTone, ToastPreset> = {
  success: {
    icon: 'check_circle',
    color: 'positive',
    timeout: 2600,
  },
  error: {
    icon: 'error',
    color: 'negative',
    timeout: 3400,
  },
  warning: {
    icon: 'warning',
    color: 'warning',
    timeout: 3000,
  },
  info: {
    icon: 'info',
    color: 'primary',
    timeout: 2600,
  },
};

const MAX_ACTIVE_TOASTS = 2;
const guard = createToastGuard(1400, 180);
const activeQueue: ActiveToastEntry[] = [];

export function dispatchToast(tone: ToastTone, message: string, customIcon?: string): void {
  const normalized = message.trim();
  if (!guard.shouldAllow(tone, normalized, Date.now())) {
    return;
  }

  const key = `${tone}:${normalized}`;
  const existingIdx = activeQueue.findIndex((entry) => entry.key === key);
  if (existingIdx !== -1) {
    const [existing] = activeQueue.splice(existingIdx, 1);
    existing?.dismiss();
  }

  while (activeQueue.length >= MAX_ACTIVE_TOASTS) {
    const oldest = activeQueue.shift();
    oldest?.dismiss();
  }

  const preset = PRESETS[tone];
  const entry: ActiveToastEntry = {
    key,
    dismiss: () => undefined,
  };

  const dismiss = Notify.create({
    message: normalized,
    icon: customIcon ?? preset.icon,
    color: preset.color,
    textColor: 'white',
    position: 'top',
    timeout: preset.timeout,
    progress: true,
    group: false,
    classes: 'hs-notify-toast',
    onDismiss: () => {
      const idx = activeQueue.indexOf(entry);
      if (idx !== -1) {
        activeQueue.splice(idx, 1);
      }
    },
  });

  entry.dismiss = dismiss;
  activeQueue.push(entry);
}
