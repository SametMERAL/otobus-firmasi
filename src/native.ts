// Uygulama (Capacitor) içinde çalışırken: ekranı yatay kilitle, durum çubuğunu gizle.
import { Capacitor } from '@capacitor/core';

export async function initNative() {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const { ScreenOrientation } = await import('@capacitor/screen-orientation');
    await ScreenOrientation.lock({ orientation: 'landscape' });
  } catch {
    /* manifest zaten yatay kilitli */
  }
}

/** GitHub Pages sürümünde çevrimdışı önbelleği kur (Claude önizlemesinde ve uygulamada değil). */
export function registerSW() {
  if (Capacitor.isNativePlatform() || !('serviceWorker' in navigator)) return;
  if (!location.hostname.endsWith('github.io')) return;
  navigator.serviceWorker.register('sw.js').catch(() => undefined);
}
