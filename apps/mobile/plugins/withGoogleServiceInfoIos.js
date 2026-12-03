const fs = require("fs");
const path = require("path");

const resolveFrom = (id) => {
  try { return require(id); } catch {
    const p = path.dirname(module.parent.filename);
    return require(require.resolve(id, { paths: [p] }));
  }
};

const { IOSConfig, withXcodeProject } = resolveFrom("@expo/config-plugins");

const PLIST_NAME = "GoogleService-Info.plist";

function copyGoogleServiceInfo(projectRoot) {
  const src = path.join(projectRoot, PLIST_NAME);
  if (!fs.existsSync(src)) {
    throw new Error(
      `withGoogleServiceInfoIos: Missing ${src}. Download the iOS config for the iOS bundle identifier from the Firebase console and place it at the mobile app root.`
    );
  }
  const sourceRoot = IOSConfig.Paths.getSourceRoot(projectRoot);
  fs.mkdirSync(sourceRoot, { recursive: true });
  fs.copyFileSync(src, path.join(sourceRoot, PLIST_NAME));
  return path.basename(sourceRoot);
}

module.exports = function withGoogleServiceInfoIos(config) {
  return withXcodeProject(config, (config) => {
    const { projectRoot } = config.modRequest;
    const projectName = copyGoogleServiceInfo(projectRoot);
    const plistProjectPath = `${projectName}/${PLIST_NAME}`;
    let project = config.modResults;
    if (!project.hasFile(plistProjectPath)) {
      project = IOSConfig.XcodeUtils.addResourceFileToGroup({
        filepath: plistProjectPath,
        groupName: projectName,
        project,
        isBuildFile: true,
        verbose: true,
      });
    }
    config.modResults = project;
    return config;
  });
};
