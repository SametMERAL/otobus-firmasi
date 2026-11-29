import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.sametmeral.otobusfirmasi',
  appName: 'Otobüs Firması',
  webDir: 'dist',
  backgroundColor: '#0d1220',
  android: { allowMixedContent: false },
  ios: { contentInset: 'never' },
};

export default config;
