const fs = require("fs");
const path = require("path");

const resolveFrom = (id) => {
  try { return require(id); } catch {
    const p = path.dirname(module.parent.filename);
    return require(require.resolve(id, { paths: [p] }));
  }
};

const {
  withProjectBuildGradle,
  withAppBuildGradle,
  withDangerousMod,
} = resolveFrom("@expo/config-plugins");

function ensureProjectGradleHasGoogleServicesClasspath(contents) {
  if (contents.includes("com.google.gms:google-services")) return contents;
  const marker = "dependencies {";
  const idx = contents.indexOf(marker);
  if (idx === -1) return contents;
  const insertAt = idx + marker.length;
  return (
    contents.slice(0, insertAt) +
    "\n    classpath 'com.google.gms:google-services:4.4.1'" +
    contents.slice(insertAt)
  );
}

function ensureAppGradleAppliesGoogleServices(contents) {
  if (contents.includes("com.google.gms.google-services")) return contents;
  const marker = 'apply plugin: "com.facebook.react"';
  const idx = contents.indexOf(marker);
  if (idx === -1) return contents;
  return contents + "\napply plugin: 'com.google.gms.google-services'\n";
}

function copyGoogleServicesJson(projectRoot, androidProjectRoot) {
  const src = path.join(projectRoot, "google-services.json");
  const dest = path.join(androidProjectRoot, "app", "google-services.json");

  if (!fs.existsSync(src)) {
    throw new Error(
      `withFirebaseAndroid: Missing ${src}. Place your Firebase google-services.json at the project root.`
    );
  }

  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

module.exports = function withFirebaseAndroid(config) {
  config = withProjectBuildGradle(config, (config) => {
    if (config.modResults.language !== "groovy") return config;
    config.modResults.contents = ensureProjectGradleHasGoogleServicesClasspath(
      config.modResults.contents
    );
    return config;
  });

  config = withAppBuildGradle(config, (config) => {
    if (config.modResults.language !== "groovy") return config;
    config.modResults.contents = ensureAppGradleAppliesGoogleServices(
      config.modResults.contents
    );
    return config;
  });

  config = withDangerousMod(config, [
    "android",
    async (config) => {
      copyGoogleServicesJson(
        config.modRequest.projectRoot,
        config.modRequest.platformProjectRoot
      );
      return config;
    },
  ]);

  return config;
};
