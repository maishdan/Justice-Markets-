import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.justiceautomotive.kenya',
  appName: 'Justice Automotive Kenya',
  webDir: 'dist',
  plugins: {
    DeepLinks: {
      schemes: ['com.justiceautomotive.kenya']
    }
  }
};

export default config;