import type { CapacitorConfig } from '@capacitor/cli';

// appId จะเปลี่ยนไม่ได้หลังอัปโหลดขึ้น Google Play ครั้งแรก
// เปลี่ยนเป็นโดเมนของเจ้าของแอปก่อนเผยแพร่ เช่น th.co.yourcompany.jotdee
const config: CapacitorConfig = {
  appId: 'com.jotdee.app',
  appName: 'จดดี',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
  },
};

export default config;
