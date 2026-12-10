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
| `contact.html` | Callback form |
| `privacy-policy.html` | Privacy and cookie policy |
| `thank-you.html`, `404.html` | Utility pages |
| `_build/generate.js` | Generates the HTML pages |
| `api/callback.js` | `POST /api/callback` – emails callback requests via Resend |
| `api/healthz.js` | `GET /healthz` – uptime check (returns `ok`) |
| `scripts/build-cloudflare.js` | Copies only the public files into `dist/` (used by Vercel and Cloudflare) |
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

The site retains the existing Google Tag Manager container and Consent Mode behavior. When the callback form is submitted, it opens WhatsApp to 07923 141938 (`WA_NUMBER` in `_build/generate.js`) with the customer's details prefilled; the customer presses Send. It also emails a copy through `/api/callback` in the background (if Resend is set up) and pushes the `callback_request` event and user-provided data into `dataLayer`.

`script.js` also pushes `phone_click` and `whatsapp_click` events (with `click_location` and `page_path`) on every `tel:` and WhatsApp link click. Create Custom Event triggers with these names in GTM and attach the Google Ads conversion tags.

## SEO

- Company details (Companies House number, registered office, geo) live in `COMPANY` at the top of `_build/generate.js`. They feed the schema, the footer, the privacy policy, the About page, the Terms page and `llms.txt`.
- Town pages are in the `towns` array. Add a town there (with unique copy) and it gets a page, sitemap entry, nav/footer links and schema.
- Bump `UPDATED` when content changes (sitemap `<lastmod>` and `dateModified`).
- `llms.txt` is generated and copied to `dist/`.
- See [docs/SEO-ROADMAP.md](docs/SEO-ROADMAP.md) for the plan.

## Before launch

- Privacy policy uses the Companies House details; add a public email if the owner wants one shown.
- Confirm service-area town lists.
- Add only genuine reviews.
- Verify the Resend domain and set the environment variables.
- Test the site, callback form, `robots.txt`, and `sitemap.xml` on the final domain.

## Alternative hosting (not used in production)

- **Cloudflare Workers**: `wrangler.jsonc` + `src/worker.js` (`npm run deploy`).
- **Self-host**: `Dockerfile`, `docker-compose.yml`, `server.js`.
