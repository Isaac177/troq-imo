const path = require("path");

const resolveFrom = (id) => {
  try { return require(id); } catch {
    const p = path.dirname(module.parent.filename);
    return require(require.resolve(id, { paths: [p] }));
  }
};

const { withPodfile } = resolveFrom("@expo/config-plugins");

const MODULAR_HEADERS = "use_modular_headers!";
const TARGET_LINE = /^target '/m;

function ensureModularHeaders(contents) {
  if (contents.includes(MODULAR_HEADERS)) return contents;
  if (!TARGET_LINE.test(contents)) return contents;
  return contents.replace(TARGET_LINE, (match) => `${MODULAR_HEADERS}\n\n${match}`);
}

module.exports = function withFirebaseIosPodfile(config) {
  return withPodfile(config, (config) => {
    config.modResults.contents = ensureModularHeaders(config.modResults.contents);
    return config;
  });
};
