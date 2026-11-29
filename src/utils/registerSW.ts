/// <reference types="vite/client" />

export const SW_UPDATE_EVENT = 'scicalc-sw-update';

let waitingWorker: ServiceWorker | null = null;
let refreshing = false;

export function applyServiceWorkerUpdate(): void {
  if (waitingWorker) {
    waitingWorker.postMessage({ type: 'SKIP_WAITING' });
  } else {
    window.location.reload();
  }
}

export function registerServiceWorker(): void {
  if (!import.meta.env.PROD || typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }

  window.addEventListener('load', () => {
    const swUrl = `${import.meta.env.BASE_URL}sw.js`;
    navigator.serviceWorker
      .register(swUrl)
      .then((reg) => {
        if (reg.waiting && navigator.serviceWorker.controller) {
          waitingWorker = reg.waiting;
          window.dispatchEvent(new CustomEvent(SW_UPDATE_EVENT));
        }

        reg.addEventListener('updatefound', () => {
          const nextWorker = reg.installing;
          if (!nextWorker) return;
          nextWorker.addEventListener('statechange', () => {
            if (nextWorker.state === 'installed' && navigator.serviceWorker.controller) {
              waitingWorker = nextWorker;
              window.dispatchEvent(new CustomEvent(SW_UPDATE_EVENT));
            }
          });
        });
      })
      .catch(() => {
        // Silent fail if SW registration is blocked by browser privacy mode
      });

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });
  });
}
