// Reklam ve satın alma katmanı.
// Uygulamada (Capacitor) gerçek AdMob ödüllü reklamı, tarayıcıda oyunun kendi sahte reklam penceresi.
// Yayından önce: aşağıdaki test kimliklerini AdMob panelindeki kendi kimliklerinle değiştir
// (ayrıca AndroidManifest.xml ve Info.plist içindeki uygulama kimliği). Ayrıntılar: docs/MAGAZA.md
import { Capacitor } from '@capacitor/core';

const TEST_REWARDED = {
  android: 'ca-app-pub-3940256099942544/5224354917',
  ios: 'ca-app-pub-3940256099942544/1712485313',
};
const IS_TESTING = true;
/** Gerçek AdMob kimlikleri girilene kadar kapalı: uygulamada ödül reklamsız verilir. */
export const ADS_LIVE = false;

let ready: Promise<boolean> | null = null;

export function nativeAds() {
  return Capacitor.isNativePlatform();
}

/** Uygulamada reklamlar kapalıyken ödül doğrudan verilir. */
export function adsOff() {
  return nativeAds() && !ADS_LIVE;
}

async function init() {
  const { AdMob } = await import('@capacitor-community/admob');
  try {
    await AdMob.trackingAuthorizationStatus().then(async (st) => {
      if (st.status === 'notDetermined') await AdMob.requestTrackingAuthorization();
    });
  } catch {
    /* Android'de yok */
  }
  await AdMob.initialize({ initializeForTesting: IS_TESTING });
  return true;
}

/** Ödüllü reklam göster. Kullanıcı sonuna kadar izlediyse true. */
export async function showRewarded(): Promise<boolean> {
  if (!nativeAds()) return false;
  try {
    ready ??= init();
    await ready;
    const { AdMob } = await import('@capacitor-community/admob');
    const platform = Capacitor.getPlatform() === 'ios' ? 'ios' : 'android';
    await AdMob.prepareRewardVideoAd({ adId: TEST_REWARDED[platform], isTesting: IS_TESTING });
    const reward = await AdMob.showRewardVideoAd();
    return !!reward;
  } catch {
    return false;
  }
}
