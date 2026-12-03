const path = require("path");

const resolveFrom = (id) => {
  try { return require(id); } catch {
    const p = path.dirname(module.parent.filename);
    return require(require.resolve(id, { paths: [p] }));
  }
};

const { withGradleProperties } = resolveFrom("@expo/config-plugins");

const PROPERTIES = {
  "android.enableMinifyInReleaseBuilds": "true",
  "android.enableShrinkResourcesInReleaseBuilds": "true",
};

function setProperty(items, key, value) {
  const existing = items.find((i) => i.type === "property" && i.key === key);
  if (existing) {
    existing.value = value;
    return;
  }
  items.push({ type: "property", key, value });
}

module.exports = function withAndroidR8(config) {
  return withGradleProperties(config, (config) => {
    Object.entries(PROPERTIES).forEach(([key, value]) =>
      setProperty(config.modResults, key, value)
    );
    return config;
  });
};
