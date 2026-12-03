const path = require("path");

const resolveFrom = (id) => {
  try { return require(id); } catch {
    const p = path.dirname(module.parent.filename);
    return require(require.resolve(id, { paths: [p] }));
  }
};

const { withAndroidManifest } = resolveFrom("@expo/config-plugins");

const COLOR_META = "com.google.firebase.messaging.default_notification_color";

module.exports = function withFirebaseNotificationColor(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;
    manifest.$ = manifest.$ || {};
    manifest.$["xmlns:tools"] = "http://schemas.android.com/tools";
    const application = manifest.application?.[0];
    const entry = application?.["meta-data"]?.find((item) => item.$?.["android:name"] === COLOR_META);
    if (entry) entry.$["tools:replace"] = "android:resource";
    return config;
  });
};
