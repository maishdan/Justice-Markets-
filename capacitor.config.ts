import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.justicemarkets.kenya',
  appName: 'Justice Markets Kenya',
  webDir: 'dist',
  plugins: {
    DeepLinks: {
      schemes: ['com.justiceautomotive.kenya']
    }
  }
};

export default config;