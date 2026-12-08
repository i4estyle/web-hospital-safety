import { dispatchToast } from '@/utils/notify-service';

export function useNotify() {
  const showSuccess = (message: string): void => {
    dispatchToast('success', message);
  };

  const showError = (message: string): void => {
    dispatchToast('error', message);
  };

  const showWarning = (message: string): void => {
    dispatchToast('warning', message);
  };

  const showInfo = (message: string): void => {
    dispatchToast('info', message);
  };

  return { showSuccess, showError, showWarning, showInfo };
}
