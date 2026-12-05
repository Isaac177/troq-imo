const fs = require("fs");
const path = require("path");

const source = process.env.GOOGLE_SERVICES_JSON;

if (!source || !fs.existsSync(source)) {
  console.error("GOOGLE_SERVICES_JSON is not set or points to a missing file");
  process.exit(1);
}

const root = path.join(__dirname, "..");
const targets = [
  path.join(root, "google-services.json"),
  path.join(root, "android", "app", "google-services.json"),
];

for (const target of targets) {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(source, target);
}
