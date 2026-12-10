// Shared by Expo config and native autolinking. Keep the store selection identical.
const androidStore = process.env.ANDROID_STORE || 'google';
if (!['google', 'samsung'].includes(androidStore)) {
  throw new Error('ANDROID_STORE must be google or samsung.');
}
// Samsung billing always runs in production mode. It's part of the Galaxy runtime
// version (`<version>-galaxy-production`), so shipped Galaxy builds keep getting
// OTA updates only while this stays 'PRODUCTION'.
const galaxyBillingMode = 'PRODUCTION';
module.exports = { androidStore, galaxyBillingMode };
