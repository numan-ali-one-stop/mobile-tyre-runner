const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

const rootFiles = fs
  .readdirSync(root)
  .filter((name) => name.endsWith(".html"));

// IndexNow key file (<32 hex chars>.txt), served at the site root; see scripts/indexnow.js.
const indexNowKeyFiles = fs
  .readdirSync(root)
  .filter((name) => /^[0-9a-f]{32}\.txt$/.test(name));

for (const name of [
  ...rootFiles,
  ...indexNowKeyFiles,
  "styles.css",
  "script.js",
  "favicon.svg",
  "apple-touch-icon.png",
  "robots.txt",
  "llms.txt",
  "sitemap.xml",
]) {
  fs.copyFileSync(path.join(root, name), path.join(dist, name));
}

for (const dir of ["areas", "services", "images"]) {
  fs.cpSync(path.join(root, dir), path.join(dist, dir), { recursive: true });
}

fs.writeFileSync(
  path.join(dist, "_headers"),
  `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
`
);

console.log("Cloudflare static assets built in dist/");
