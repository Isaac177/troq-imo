const path = require("path");

const resolveFrom = (id) => {
  try { return require(id); } catch {
    const p = path.dirname(module.parent.filename);
    return require(require.resolve(id, { paths: [p] }));
  }
};

const { withAppDelegate } = resolveFrom("@expo/config-plugins");

function ensureFirebaseImport(contents) {
  if (contents.includes("import FirebaseCore")) return contents;
  const marker = "import ReactAppDependencyProvider";
  const idx = contents.indexOf(marker);
  if (idx === -1) return contents;
  return contents.replace(marker, `${marker}\nimport FirebaseCore`);
}

function ensureFirebaseConfigure(contents) {
  if (contents.includes("FirebaseApp.configure()")) return contents;
  const factoryStartMarker = "factory.startReactNative(";
  if (contents.includes(factoryStartMarker)) {
    return contents.replace(
      factoryStartMarker,
      `FirebaseApp.configure()\n\n    ${factoryStartMarker}`
    );
  }

  const bindFactoryMarker = "bindReactNativeFactory(factory)";
  if (!contents.includes(bindFactoryMarker)) return contents;
  return contents.replace(
    bindFactoryMarker,
    `${bindFactoryMarker}\n\n    FirebaseApp.configure()`
  );
}

module.exports = function withFirebaseIos(config) {
  return withAppDelegate(config, (config) => {
    let contents = config.modResults.contents;
    contents = ensureFirebaseImport(contents);
    contents = ensureFirebaseConfigure(contents);
    config.modResults.contents = contents;
    return config;
  });
};
