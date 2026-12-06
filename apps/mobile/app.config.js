const fs = require('fs');
const path = require('path');

const hasIosFirebaseConfig = fs.existsSync(path.join(__dirname, 'GoogleService-Info.plist'));

const linkPrefixes = ['/goma', '/kin', '/offers', '/favorites', '/messages', '/notifications', '/account'];

const siteHost = (() => {
  try {
    return new URL(process.env.EXPO_PUBLIC_SITE_URL ?? '').hostname;
  } catch {
    return null;
  }
})();

const linkedHost = siteHost && siteHost !== 'localhost' && siteHost !== '127.0.0.1' ? siteHost : null;

const androidIntentFilters = linkedHost
  ? [
      {
        action: 'VIEW',
        autoVerify: true,
        data: [
          { scheme: 'https', host: linkedHost, pathPattern: '/' },
          ...linkPrefixes.map((pathPrefix) => ({ scheme: 'https', host: linkedHost, pathPrefix })),
        ],
        category: ['BROWSABLE', 'DEFAULT'],
      },
    ]
  : [];

module.exports = ({ config }) => ({
  ...config,
  ios: {
    ...config.ios,
    associatedDomains: linkedHost ? [`applinks:${linkedHost}`] : [],
  },
  android: {
    ...config.android,
    intentFilters: androidIntentFilters,
  },
  plugins: [
    './plugins/withFirebaseNotificationColor',
    ...(config.plugins ?? []),
    './plugins/withFirebaseAndroid',
    './plugins/withAndroidR8',
    ...(hasIosFirebaseConfig
      ? ['./plugins/withGoogleServiceInfoIos', './plugins/withFirebaseIos', './plugins/withFirebaseIosPodfile']
      : []),
  ],
});
