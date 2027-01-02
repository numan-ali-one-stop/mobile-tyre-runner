const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");

// styles.css and script.js are cached for a year, so every page must link them with the current ?v=<hash>
// (written by _build/generate.js). Stop here rather than ship pages that point at a stale version.
const allHtml = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? (["areas", "services", "guides"].includes(e.name) && dir === root ? allHtml(path.join(dir, e.name)) : [])
    : e.name.endsWith(".html") ? [path.join(dir, e.name)] : []);
for (const asset of ["styles.css", "script.js"]) {
  // Same hash as _build/generate.js: line endings normalised to LF, so Windows (CRLF) and Linux (LF) checkouts agree.
  const v = crypto.createHash("sha256").update(fs.readFileSync(path.join(root, asset), "utf8").replace(/\r\n/g, "\n")).digest("hex").slice(0, 10);
  const stale = allHtml(root).filter((f) => !fs.readFileSync(f, "utf8").includes(`/${asset}?v=${v}"`));
  if (stale.length) {
    console.error(`${asset} changed but ${stale.length} page(s) still link an old version (e.g. ${path.relative(root, stale[0])}). Run: node _build/generate.js`);
    process.exit(1);
  }
}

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
  "feed.xml",
]) {
  fs.copyFileSync(path.join(root, name), path.join(dist, name));
}

for (const dir of ["areas", "services", "guides", "images", "fonts"]) {
  fs.cpSync(path.join(root, dir), path.join(dist, dir), { recursive: true });
}

// Cloudflare copy of the headers in vercel.json.
fs.writeFileSync(
  path.join(dist, "_headers"),
  `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN

/images/*
  Cache-Control: public, max-age=2592000

/fonts/*
  Cache-Control: public, max-age=31536000, immutable

/styles.css
  Cache-Control: public, max-age=31536000, immutable

/script.js
  Cache-Control: public, max-age=31536000, immutable
`
);

console.log("Cloudflare static assets built in dist/");
