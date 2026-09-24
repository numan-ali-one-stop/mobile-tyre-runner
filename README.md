# Mobile Tyre Runner website

Production hosting is **Cloudflare Workers + Static Assets**.

The site is plain HTML/CSS/JS. Cloudflare serves the static pages and images globally, while `src/worker.js` handles `/api/callback` and `/healthz`.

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
| `src/worker.js` | Cloudflare API Worker |
| `scripts/build-cloudflare.js` | Builds deployable static assets into `dist/` |
| `wrangler.jsonc` | Cloudflare Worker/static-assets configuration |

**Edit `_build/generate.js`, not generated HTML, when changing generated page content.**

## Cloudflare deployment

Cloudflare Git integration should use:

```text
Build command:   npm run build
Deploy command:  npx wrangler deploy
Preview command: npx wrangler dev
Root directory:  /
```

`wrangler.jsonc` configures:

- `dist/` as the static asset directory;
- clean extensionless HTML URLs with trailing slashes removed;
- `404.html` as the custom 404 page;
- `/api/*` and `/healthz` to execute the Worker first.

Cloudflare Static Assets serves the rest directly from the edge.

## Required Worker secrets

In Cloudflare:

```text
Workers & Pages
→ mobile-tyre-runner
→ Settings
→ Variables and Secrets
```

Add these as **Secret** values:

```text
RESEND_API_KEY
MAIL_FROM
NOTIFY_EMAIL
```

Example `MAIL_FROM`:

```text
Mobile Tyre Runner <leads@mobiletyrerunner.com>
```

The Resend sending domain must be verified before callback emails will work.

## Health check

After deployment:

```bash
curl https://<worker-host>/healthz
```

Expected:

```text
ok
```

Then submit the callback form and verify the notification email arrives.

## Custom domain

After the generated `workers.dev` deployment is verified, attach:

```text
mobiletyrerunner.com
```

as a Cloudflare Worker Custom Domain. Add `www.mobiletyrerunner.com` separately if required, normally redirecting it to the apex domain.

## Local development

Install Wrangler and build the static output:

```bash
npm install
npm run dev
```

For local callback testing, copy `.env.example` to `.dev.vars` and add development credentials. Never commit real credentials.

## Google Ads / consent

The site retains the existing Google Tag Manager container and Consent Mode behavior. The callback form pushes the `callback_request` event and user-provided data into `dataLayer` after a successful submission.

## Before launch

- Complete the privacy-policy company/address/email placeholders.
- Confirm service-area town lists.
- Add only genuine reviews.
- Verify the Resend domain and callback secrets.
- Test the site, callback form, `robots.txt`, and `sitemap.xml` on the final domain.

## Legacy self-host files

`Dockerfile`, `docker-compose.yml`, and `server.js` remain only as a fallback/local reference. They are **not** used by the production Cloudflare deployment.

Kubernetes deployment manifests and the Kubernetes GitHub Actions workflow have been removed.
