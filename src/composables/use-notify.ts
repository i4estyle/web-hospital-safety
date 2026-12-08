import { Notify } from 'quasar';

export function useNotify() {
  const showSuccess = (message: string): void => {
    Notify.create({
      message,
      icon: 'check_circle',
      color: 'positive',
      textColor: 'white',
      position: 'top',
      timeout: 2800,
      progress: true,
      classes: 'hs-notify-toast',
    });
  };

  const showError = (message: string): void => {
    Notify.create({
      message,
      icon: 'error',
      color: 'negative',
      textColor: 'white',
      position: 'top',
      timeout: 3600,
      progress: true,
      classes: 'hs-notify-toast',
    });
  };

  const showWarning = (message: string): void => {
    Notify.create({
      message,
      icon: 'warning',
      color: 'warning',
      textColor: 'white',
      position: 'top',
      timeout: 3200,
      progress: true,
      classes: 'hs-notify-toast',
    });
  };

  const showInfo = (message: string): void => {
    Notify.create({
      message,
      icon: 'info',
      color: 'primary',
      textColor: 'white',
      position: 'top',
      timeout: 2600,
      progress: true,
      classes: 'hs-notify-toast',
    });
  };

  return { showSuccess, showError, showWarning, showInfo };
}
