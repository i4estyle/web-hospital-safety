export type ToastTone = 'success' | 'error' | 'warning' | 'info';

export interface ToastGuard {
  shouldAllow: (tone: ToastTone, message: string, nowMs: number) => boolean;
}

export function createToastGuard(duplicateCooldownMs = 1400, globalBurstMs = 180): ToastGuard {
  const seen = new Map<string, number>();
  let lastGlobal = -Infinity;

  const shouldAllow = (tone: ToastTone, message: string, nowMs: number): boolean => {
    const normalized = message.trim();
    if (!normalized) {
      return false;
    }
    const key = `${tone}:${normalized}`;
    const lastKeyTime = seen.get(key) ?? -Infinity;
    if (nowMs - lastKeyTime < duplicateCooldownMs) {
      return false;
    }
    if (nowMs - lastGlobal < globalBurstMs) {
      return false;
    }
    seen.set(key, nowMs);
    lastGlobal = nowMs;
    return true;
  };

  return { shouldAllow };
}
