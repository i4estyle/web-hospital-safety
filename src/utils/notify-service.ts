import { Notify } from 'quasar';
import { createToastGuard, type ToastTone } from '@/utils/toast-guard';

export type { ToastTone };

interface ToastPreset {
  icon: string;
  timeout: number;
  className: string;
}

interface ActiveToastEntry {
  key: string;
  dismiss: () => void;
}

const PRESETS: Record<ToastTone, ToastPreset> = {
  success: {
    icon: 'check_circle',
    timeout: 2600,
    className: 'hs-notify-toast hs-toast-success',
  },
  error: {
    icon: 'cancel',
    timeout: 3600,
    className: 'hs-notify-toast hs-toast-error',
  },
  warning: {
    icon: 'warning_amber',
    timeout: 3100,
    className: 'hs-notify-toast hs-toast-warning',
  },
  info: {
    icon: 'info',
    timeout: 2600,
    className: 'hs-notify-toast hs-toast-info',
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
    position: 'top',
    timeout: preset.timeout,
    progress: true,
    group: false,
    classes: preset.className,
    actions: [
      {
        icon: 'close',
        round: true,
        dense: true,
        size: 'sm',
        'aria-label': 'Close notification',
      },
    ],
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
