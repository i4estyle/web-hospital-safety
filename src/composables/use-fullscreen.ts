import { onBeforeUnmount, onMounted, ref } from 'vue';
import type { Ref } from 'vue';

interface WebkitFullscreenDocument extends Document {
  webkitFullscreenEnabled?: boolean;
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
}

interface WebkitFullscreenElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

export interface UseFullscreenReturn {
  isFullscreen: Ref<boolean>;
  isSupported: Ref<boolean>;
  toggleFullscreen: () => Promise<void>;
}

const getDoc = (): WebkitFullscreenDocument => document;

const readFullscreenState = (): boolean => {
  const doc = getDoc();
  return Boolean(doc.fullscreenElement ?? doc.webkitFullscreenElement);
};

const readFullscreenSupport = (): boolean => {
  const doc = getDoc();
  const root: WebkitFullscreenElement = document.documentElement;
  const enabled = Boolean(doc.fullscreenEnabled ?? doc.webkitFullscreenEnabled ?? true);
  const canRequest = 'requestFullscreen' in root || 'webkitRequestFullscreen' in root;
  return enabled && canRequest;
};

export function useFullscreen(): UseFullscreenReturn {
  const isFullscreen = ref<boolean>(false);
  const isSupported = ref<boolean>(true);

  const syncState = (): void => {
    isFullscreen.value = readFullscreenState();
  };

  const toggleFullscreen = async (): Promise<void> => {
    if (!isSupported.value) return;
    const doc = getDoc();
    const root: WebkitFullscreenElement = document.documentElement;

    try {
      if (readFullscreenState()) {
        if ('exitFullscreen' in doc && typeof doc.exitFullscreen === 'function') {
          await doc.exitFullscreen();
        } else if (typeof doc.webkitExitFullscreen === 'function') {
          await doc.webkitExitFullscreen();
        }
      } else if ('requestFullscreen' in root && typeof root.requestFullscreen === 'function') {
        await root.requestFullscreen();
      } else if (typeof root.webkitRequestFullscreen === 'function') {
        await root.webkitRequestFullscreen();
      }
    } catch {
      syncState();
    } finally {
      syncState();
    }
  };

  onMounted(() => {
    isSupported.value = readFullscreenSupport();
    syncState();
    document.addEventListener('fullscreenchange', syncState);
    document.addEventListener('webkitfullscreenchange', syncState);
  });

  onBeforeUnmount(() => {
    document.removeEventListener('fullscreenchange', syncState);
    document.removeEventListener('webkitfullscreenchange', syncState);
  });

  return {
    isFullscreen,
    isSupported,
    toggleFullscreen,
  };
}
