# Mobile Tyre Runner website

Live domain: **https://mobiletyrerunner.com**
Production hosting: **Vercel** (static site + Node serverless functions).

The site is plain HTML/CSS/JS. Vercel serves the static pages from `dist/` and runs the functions in `api/`.

## Site content

| Path | Purpose |
|---|---|
| `index.html` | Home page |
| `services/*.html` | Service pages |
| `areas/*.html` | County/local SEO pages |
| `guides.html`, `guides/*.html` | Tyre guides hub and guides (content in `_build/guides.js`) |
| `contact.html` | Callback form |
| `privacy-policy.html` | Privacy and cookie policy |
| `thank-you.html`, `404.html` | Utility pages |
| `_build/generate.js` | Generates the HTML pages |
| `api/callback.js` | `POST /api/callback` – emails callback requests via Resend |
| `api/healthz.js` | `GET /healthz` – uptime check (returns `ok`) |
| `scripts/build-cloudflare.js` | Copies only the public files into `dist/` (used by Vercel and Cloudflare) |
| `scripts/validate-schema.js` | Checks JSON-LD and SEO tags on every page (`npm run validate:schema`; `--live` also checks the live sitemap) |
| `scripts/optimize-images.py` | Makes the responsive AVIF/WebP copies of the photos in `images/` (see *Performance* below) |
| `fonts/` | Self-hosted Barlow / Barlow Condensed WOFF2 files (Latin subset) and their licence, `OFL.txt` |
| `scripts/indexnow.js` | Sends sitemap URLs to Bing/IndexNow (dry run by default; `--submit` after a deploy) |
| `<key>.txt` (32 hex chars) | IndexNow key file, copied to `dist/` by the build |
| `vercel.json` | Vercel build, clean URLs, headers, www → apex redirect |

**Edit `_build/generate.js`, not generated HTML, when changing generated page content.**

## Deploying on Vercel

1. **Import the repo** – Vercel → *Add New… → Project* → import
   `numan-ali-one-stop/mobile-tyre-runner`.
   Leave Framework Preset as **Other**; build settings come from `vercel.json`:
   - Install: none (no dependencies)
   - Build: `node scripts/build-cloudflare.js`
   - Output directory: `dist`
2. **Environment variables** – *Project → Settings → Environment Variables* (Production + Preview):

   | Name | Example |
   |---|---|
   | `RESEND_API_KEY` | `re_xxxxxxxxx` |
   | `MAIL_FROM` | `Mobile Tyre Runner <leads@mobiletyrerunner.com>` |
   | `NOTIFY_EMAIL` | address(es) that receive callback requests, comma-separated |

   Redeploy after adding them.
3. **Custom domain** – *Project → Settings → Domains*: add `mobiletyrerunner.com`
   and `www.mobiletyrerunner.com` (set www to redirect to the apex; `vercel.json`
   also enforces this).
4. **DNS** – at your domain registrar (or move nameservers to Vercel):

   | Type | Name | Value |
   |---|---|---|
   | `A` | `@` | `76.76.21.21` |
   | `CNAME` | `www` | `cname.vercel-dns.com` |

   Use the exact values Vercel shows on the Domains page if they differ. Remove any
   old `A`/`AAAA`/`CNAME` records for `@` and `www` that point elsewhere. HTTPS is
   issued automatically once DNS resolves.
5. **Resend** – verify `mobiletyrerunner.com` as a sending domain in Resend
   (add the DNS records it gives you) or callback emails will fail.

Every push to `main` deploys to production; other branches get preview URLs.

### Check after going live

```bash
curl https://mobiletyrerunner.com/healthz   # → ok
```

Then submit the callback form on `/contact` and confirm the email arrives. Also
check `https://mobiletyrerunner.com/robots.txt` and `/sitemap.xml`.

## Local development

```bash
npm i -g vercel
vercel dev
```

Create `.env.local` from `.env.example` for local callback testing. Never commit real credentials.

## Google Ads / consent

The site retains the existing Google Tag Manager container and Consent Mode behavior. The "Get Your Instant Quote Now" form asks for full name, vehicle registration, tyre size (optional), postcode and contact number. When it is submitted, it opens WhatsApp to 07923 141938 (`WA_NUMBER` in `_build/generate.js`) with those details prefilled; the customer presses Send. It also emails a copy through `/api/callback` in the background (if Resend is set up) and pushes the `callback_request` event and user-provided data into `dataLayer`.

`script.js` also pushes `phone_click` and `whatsapp_click` events (with `click_location` and `page_path`) on every `tel:` and WhatsApp link click. Create Custom Event triggers with these names in GTM and attach the Google Ads conversion tags.

## SEO

- Company details (Companies House number, registered office, geo) live in `COMPANY` at the top of `_build/generate.js`. They feed the schema, the footer, the privacy policy, the About page, the Terms page and `llms.txt`.
- Town pages are in the `towns` array. Add a town there (with unique copy) and it gets a page, sitemap entry, nav/footer links and schema.
- When content changes, set `UPDATED` to today's date and regenerate. Only pages whose content changed get the new sitemap `<lastmod>` and `dateModified`. The per-page hashes are kept in `_build/lastmod.json`; commit it with the HTML.
- Redirects for removed URLs (`/areas/derbyshire`, `/areas/leicestershire` → `/areas/nottinghamshire`) live in `vercel.json` and are mirrored in `src/worker.js`.
- `llms.txt` and `feed.xml` (RSS feed of the guides) are generated and copied to `dist/`.
- **Adding a blog/guide:** put it at the top of the array in `_build/guides.js` with `published` set to the day, set `UPDATED`, then regenerate. The hub, homepage, service, county and town pages, sitemap, feed and `llms.txt` pick it up. Older pages keep their dates. Ready-to-post social text is in [docs/BLOG-PROMOTION-KIT.md](docs/BLOG-PROMOTION-KIT.md).
- After regenerating, run `npm run validate:schema` (must show 0 errors). After a deploy, run `node scripts/validate-schema.js --live` and `node scripts/indexnow.js --submit`.
- Search Console / Bing verification: `GSC_VERIFICATION` / `BING_VERIFICATION` in `_build/generate.js` (only if not verified by DNS). See [docs/SEARCH-CONSOLE-BING-SETUP.md](docs/SEARCH-CONSOLE-BING-SETUP.md).
- See [docs/SEO-ROADMAP.md](docs/SEO-ROADMAP.md) for the plan.

## Performance

- **Photos**: each `images/<name>.jpg` has AVIF and WebP copies at 400px, 800px (when narrower than the original) and full width: `images/<name>-<width>.avif|webp`. Pages show them with `<picture>` and `srcset`/`sizes`; the JPEG stays the fallback and the `og:image`/schema image. To add or replace a photo: put the JPEG in `images/`, add its real size to `IMG` in `_build/generate.js`, run `python scripts/optimize-images.py` (needs Pillow 11.2 or newer: `pip install --user "pillow>=11.2"`), then `node _build/generate.js`. The generator stops with an error if a copy is missing. The script's `--jpeg` option also recompresses the JPEG fallbacks; only use it on a new original photo (the current JPEGs are already compact, so it would save less than 3%).
- **Fonts**: Barlow (400, 500, 600, 700) and Barlow Condensed (700) are self-hosted from `fonts/` (`@font-face` rules at the top of `styles.css`; the two fonts used above the fold are preloaded). The fonts are cached for a year as immutable, so a replaced font file needs a new file name.
- **Caching** (`vercel.json`, mirrored in the Cloudflare `_headers` written by `scripts/build-cloudflare.js` and in `server.js`): fonts, `styles.css` and `script.js` are cached for a year; images for 30 days; HTML is always revalidated (Vercel's default). Pages link `styles.css?v=<hash>` and `script.js?v=<hash>`, so **re-run `node _build/generate.js` after editing `styles.css` or `script.js`**. The build refuses to run if a page links an out-of-date hash.
- Markup-only changes inside `<main>` (no change to what a page says) can be regenerated with `LASTMOD_KEEP=1 node _build/generate.js`, so sitemap dates stay unchanged.

## Before launch

- Privacy policy uses the Companies House details; add a public email if the owner wants one shown.
- Confirm service-area town lists.
- Add only genuine reviews.
- Verify the Resend domain and set the environment variables.
- Test the site, callback form, `robots.txt`, and `sitemap.xml` on the final domain.

## Alternative hosting (not used in production)

- **Cloudflare Workers**: `wrangler.jsonc` + `src/worker.js` (`npm run deploy`).
- **Self-host**: `Dockerfile`, `docker-compose.yml`, `server.js`.
