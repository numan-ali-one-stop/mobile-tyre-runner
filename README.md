# Mobile Tyre Runner website

A static site made of plain HTML, CSS and JS, plus a tiny Node server (`server.js`) that also handles the callback form. There are no frameworks and no npm dependencies.

## What's here

| Path | What it is |
|---|---|
| `index.html` | Home page |
| `services/*.html` | One page per service (4) |
| `areas/*.html` | One page per county (4), for local SEO |
| `contact.html` | Callback form, plus call and WhatsApp buttons |
| `privacy-policy.html` | UK GDPR privacy and cookie policy (**has placeholders, see below**) |
| `thank-you.html`, `404.html` | Utility pages, both set to noindex |
| `api/callback.js` | Emails callback requests to the business via Resend |
| `_build/generate.js` | Generates all the pages. Edit the text there, then run `node _build/generate.js` |

**Always edit `_build/generate.js`, not the HTML files.** The HTML is regenerated from it, so any edit made directly in the HTML will be overwritten.

## Before launch

1. **Privacy policy:** fill in the company number, registered address and contact email. The old site's policy was copied from a different company ("JK Tyres Ltd"), so it has been rewritten.
2. **Confirm the town lists** on each county page. They're the main towns in each county. Remove any the business won't realistically reach.
3. **Reviews:** there are none on the site yet. Only add genuine Google reviews, never made-up ones.
4. **Callback emails:** create a free Resend account, verify the domain, then put these in the server's `.env` file (see `.env.example`):
   - `RESEND_API_KEY`
   - `MAIL_FROM`, e.g. `Mobile Tyre Runner <leads@mobiletyrerunner.com>`
   - `NOTIFY_EMAIL`, the inbox that receives callback requests

## Google Ads tracking

- The site loads the existing Tag Manager container `GTM-NR4KJX53`, so the current "Click To Call" and "WhatsApp Click" conversions keep working. They fire on `tel:` and `wa.me` links, and every call and WhatsApp button still uses those.
- Google Consent Mode v2 is built in. Tracking is off by default and only turns on once the visitor clicks Accept on the cookie banner, as UK law requires.
- **New callback conversion (for enhanced conversions):** when someone submits the form, the site sends a `callback_request` event to Google, along with a `user_data` object. That object holds the phone number (in +44 format), the email if given, first and last name, postcode and country. To use it:
  1. In Google Ads, create a new "Submit lead form" conversion action and note its conversion ID and label.
  2. In Tag Manager, add a Data Layer Variable called `user_data`.
  3. Add a "User-Provided Data" variable. Choose "Code", then select that `user_data` variable.
  4. Add a Google Ads Conversion Tracking tag with "Include user-provided data from your website" turned on, using the User-Provided Data variable from step 3.
  5. Set that tag to trigger on the Custom Event `callback_request`.
  6. Publish the container.

## Self-hosting (Docker behind Traefik)

The site runs as one small container. `server.js` is a Node server with no dependencies. It serves the pages with clean URLs, handles `POST /api/callback`, answers `/healthz`, and never serves source files.

```bash
git clone <repo-url> mobiletyrerunner && cd mobiletyrerunner
cp .env.example .env          # fill in the Resend values
# edit the CHANGE lines in docker-compose.yml to match your Traefik setup
docker compose up -d --build
```

- **Updating the site:** run `git pull && docker compose up -d --build`.
- **The container:** listens on port 8080. Traefik routes both `mobiletyrerunner.com` and `www.mobiletyrerunner.com` to it, and redirects www to the plain domain.
- **Rate limiting:** callback requests are limited to 5 per hour per visitor IP. The IP is read from the `CF-Connecting-IP` header when the request comes through the Cloudflare proxy.
- **Outbound access:** the server needs outbound HTTPS to `api.resend.com` for callback emails.
- **Cloudflare DNS:** create A records for `@` and `www` pointing at the public IP, with the proxy (orange cloud) switched on. That hides the home IP address and caches the images. Set SSL/TLS mode to **Full (strict)** if Traefik has a valid certificate.
- **Going live:** keep the old Hostinger site up until DNS has switched over. Then submit `https://mobiletyrerunner.com/sitemap.xml` in Google Search Console.

`vercel.json` and `.vercelignore` are only used if the site is ever moved to Vercel. The self-hosted setup ignores them.
