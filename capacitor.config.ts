// Capacitor configuration template for future Android APK packaging.
// To build an Android APK locally:
// 1. npm install @capacitor/core @capacitor/cli @capacitor/android
// 2. npm run build
// 3. npx cap add android && npx cap sync android && npx cap open android
const config = {
  appId: 'com.alimni.alquran.app',
  appName: 'عـلّـمـنـي الـقـرآن',
  webDir: 'dist',
  bundledWebRuntime: false,
  backgroundColor: '#0E3B2E',
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      backgroundColor: '#0E3B2E',
      showSpinner: false,
      androidScaleType: 'CENTER_CROP',
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_icon_config_sample',
      iconColor: '#0E3B2E',
    },
  },
};

export default config;
