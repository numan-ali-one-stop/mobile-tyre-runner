// Tells Bing, Yandex, Seznam, Naver and other IndexNow engines that the site's URLs have changed.
// https://www.indexnow.org/documentation
//
//   node scripts/indexnow.js                 dry run (default): print the payload, send nothing
//   node scripts/indexnow.js --submit        POST every URL in sitemap.xml to api.indexnow.org
//   node scripts/indexnow.js --submit <url> [<url> ...]   submit only these URLs
//
// Run --submit only AFTER a deploy: the engines fetch https://mobiletyrerunner.com/<key>.txt to check the key,
// and the script refuses to submit until that file is live. The key file sits in the repo root and
// scripts/build-cloudflare.js copies it into dist/. No npm dependencies (uses Node 18+ fetch).

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://mobiletyrerunner.com';
const HOST = new URL(SITE).host;
const ENDPOINT = 'https://api.indexnow.org/indexnow';

const args = process.argv.slice(2);
const submit = args.includes('--submit');
const onlyUrls = args.filter(a => !a.startsWith('--'));

function findKey() {
  const files = fs.readdirSync(ROOT).filter(n => /^[0-9a-f]{32}\.txt$/.test(n));
  if (files.length !== 1) throw new Error(`Expected exactly one IndexNow key file (<32 hex>.txt) in the repo root, found ${files.length}`);
  const key = files[0].slice(0, -4);
  const content = fs.readFileSync(path.join(ROOT, files[0]), 'utf8').trim();
  if (content !== key) throw new Error(`${files[0]} must contain exactly its own key`);
  return key;
}

function sitemapUrls() {
  const xml = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim());
}

(async () => {
  const key = findKey();
  const keyLocation = `${SITE}/${key}.txt`;
  const urlList = onlyUrls.length ? onlyUrls : sitemapUrls();
  const bad = urlList.filter(u => new URL(u).host !== HOST);
  if (bad.length) throw new Error(`URLs must be on ${HOST}: ${bad.join(', ')}`);
  if (!urlList.length) throw new Error('No URLs to submit');
  if (urlList.length > 10000) throw new Error('IndexNow accepts at most 10,000 URLs per request');
  const payload = { host: HOST, key, keyLocation, urlList };

  if (!submit) {
    console.log(`DRY RUN (nothing sent). ${urlList.length} URLs would be POSTed to ${ENDPOINT}:\n`);
    console.log(JSON.stringify(payload, null, 2));
    console.log('\nAfter deploying, run: node scripts/indexnow.js --submit');
    return;
  }

  // The engines verify the key by fetching keyLocation; make sure it is deployed first.
  const check = await fetch(keyLocation, { redirect: 'manual' });
  const body = check.status === 200 ? (await check.text()).trim() : '';
  if (body !== key) throw new Error(`${keyLocation} returned HTTP ${check.status}${body ? ' with the wrong content' : ''}. Deploy the key file first.`);

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });
  const meaning = {
    200: 'OK, URLs submitted',
    202: 'Accepted; the key is still being validated',
    400: 'Bad request (invalid format)',
    403: 'Forbidden: key not valid (key file not found or content does not match)',
    422: 'Unprocessable: URLs do not belong to the host or the key does not match',
    429: 'Too many requests (try again later)',
  }[res.status] || '';
  console.log(`IndexNow responded HTTP ${res.status} ${meaning} for ${urlList.length} URLs`);
  if (res.status !== 200 && res.status !== 202) {
    const text = await res.text().catch(() => '');
    if (text) console.log(text.slice(0, 500));
    process.exit(1);
  }
})().catch(e => { console.error('Error:', e.message); process.exit(1); });
