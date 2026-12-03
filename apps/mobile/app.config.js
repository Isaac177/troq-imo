const fs = require('fs');
const path = require('path');

const hasIosFirebaseConfig = fs.existsSync(path.join(__dirname, 'GoogleService-Info.plist'));

module.exports = ({ config }) => ({
  ...config,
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
