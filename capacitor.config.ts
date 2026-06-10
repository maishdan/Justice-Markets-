import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ultimateplatinum.carsltd',
  appName: 'Ultimate Platinum Cars Ltd',
  webDir: 'dist',
  plugins: {
    DeepLinks: {
      schemes: ['com.ultimateplatinum.carsltd']
    }
  }
};

export default config;