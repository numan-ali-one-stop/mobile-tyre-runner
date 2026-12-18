# Google Search Console, Bing Webmaster Tools and schema checks

Day 3 of [SEO-ROADMAP.md](SEO-ROADMAP.md). The code side is done. The steps below need the owner's Google and Microsoft accounts.

What was found on 18 Dec 2026:
- DNS for `mobiletyrerunner.com` is hosted at **Hostinger** (nameservers `*.dns-parking.com`). The `A` record already points at Vercel (`76.76.21.21`).
- The domain already has a `google-site-verification=…` TXT record, and a Search Console "Page indexing" export (data from 14 Dec) was shared. So the Google property **probably already exists**. If it does, skip to step 1.3.
- The domain has no Bing verification record yet.

---

## 1. Google Search Console

### 1.1 Add the property (skip it if it already exists)
1. Go to <https://search.google.com/search-console>, sign in with the business Google account, and click **Add property**.
2. Choose **Domain** and enter `mobiletyrerunner.com`. This one property covers `https`, `http`, `www` and every path.
3. Google shows a TXT record like `google-site-verification=XXXX`. Copy it.

### 1.2 Verify with DNS (recommended)
1. Hostinger hPanel → **Domains** → `mobiletyrerunner.com` → **DNS / Nameservers** → **DNS records**.
2. Add a record: Type `TXT`, Name `@`, Value `google-site-verification=XXXX`, TTL default.
   Don't delete the existing `google-site-verification` TXT record: it may be what verifies the current property.
3. In Search Console, click **Verify**. DNS can take from a few minutes to a few hours. If it fails, try again later.

(If the nameservers are ever moved to Vercel, add the same TXT record under Vercel → Project → Settings → **Domains** → `mobiletyrerunner.com` → DNS Records, or run `vercel dns add mobiletyrerunner.com @ TXT "google-site-verification=XXXX"`.)

**Alternative: URL-prefix property with an HTML tag.** Use this only if DNS can't be edited.
1. Add property → **URL prefix** → `https://mobiletyrerunner.com/` → **HTML tag**.
2. Copy only the `content="…"` value into `GSC_VERIFICATION` at the top of `_build/generate.js`.
3. Run `node _build/generate.js`. Every page now has `<meta name="google-site-verification" content="…">`. Commit, push and wait for the Vercel deploy, then click **Verify**.
   Keep the tag in place for as long as the property exists. If it's removed, the property becomes unverified.

### 1.3 Submit the sitemap
**Sitemaps** → add `https://mobiletyrerunner.com/sitemap.xml` → **Submit**. Expect "Success" and **36 discovered pages**.
If an old sitemap is listed, leave it. Resubmit after each deploy that adds pages.

### 1.4 Request indexing for the new pages
**URL Inspection** (search bar at the top) → paste the URL → **Request indexing**. Google allows about 10–12 requests per property per day, so spread them over 3 days in this order:

Day A (most important):
```
https://mobiletyrerunner.com/
https://mobiletyrerunner.com/services/emergency-tyre-fitting
https://mobiletyrerunner.com/areas/nottingham
https://mobiletyrerunner.com/areas/lincoln
https://mobiletyrerunner.com/areas/mansfield
https://mobiletyrerunner.com/areas/west-bridgford
https://mobiletyrerunner.com/areas/newark
https://mobiletyrerunner.com/areas/worksop
https://mobiletyrerunner.com/areas/grantham
https://mobiletyrerunner.com/areas/boston
```
Day B:
```
https://mobiletyrerunner.com/areas/beeston
https://mobiletyrerunner.com/areas/arnold
https://mobiletyrerunner.com/areas/hucknall
https://mobiletyrerunner.com/areas/carlton-gedling
https://mobiletyrerunner.com/areas/stapleford
https://mobiletyrerunner.com/areas/bulwell
https://mobiletyrerunner.com/areas/clifton
https://mobiletyrerunner.com/areas/wollaton
https://mobiletyrerunner.com/areas/bingham
https://mobiletyrerunner.com/areas/eastwood-kimberley
```
Day C:
```
https://mobiletyrerunner.com/areas/ruddington
https://mobiletyrerunner.com/areas/radcliffe-on-trent
https://mobiletyrerunner.com/areas/keyworth
https://mobiletyrerunner.com/areas/cotgrave
https://mobiletyrerunner.com/areas/calverton
https://mobiletyrerunner.com/areas/burton-joyce
https://mobiletyrerunner.com/about
https://mobiletyrerunner.com/terms
```
These are the 27 pages added since commit `5d946ca` (the Vercel launch), plus the homepage. If URL Inspection already says "URL is on Google", skip that URL.
Use **Test live URL** first if a page was changed since the last deploy.

---

## 2. Bing Webmaster Tools

1. Go to <https://www.bing.com/webmasters> and sign in with a Microsoft account. A Google account also works.
2. **Fastest:** choose **Import from Google Search Console**, allow access and pick `mobiletyrerunner.com`. This verifies the site and imports the sitemap in one step.
3. **Or verify manually:** Add site `https://mobiletyrerunner.com/` and choose one of:
   - **DNS:** add the `CNAME` record Bing shows (Hostinger DNS records, as in 1.2).
   - **Meta tag:** put the `msvalidate.01` content value into `BING_VERIFICATION` in `_build/generate.js`, regenerate, deploy, then click Verify.
4. **Sitemaps** → submit `https://mobiletyrerunner.com/sitemap.xml` (skip this if it was imported).
5. **IndexNow** (instant crawl requests to Bing, Yandex, Seznam and others). The key file `418ea92904fb9f6dc832f15a5543b4b7.txt` is in the repo root and the build copies it.
   After the next deploy:
   ```bash
   curl https://mobiletyrerunner.com/418ea92904fb9f6dc832f15a5543b4b7.txt   # must print the key
   node scripts/indexnow.js            # dry run: shows what would be sent
   node scripts/indexnow.js --submit   # sends all sitemap URLs
   ```
   Run `--submit` again after each deploy that changes pages, or pass only the changed URLs:
   `node scripts/indexnow.js --submit https://mobiletyrerunner.com/areas/x`.
   Bing Webmaster Tools → **IndexNow** shows the URLs it received.

---

## 3. Rich Results Test and Schema.org validator

First run the local check. It covers every page and the live site, and must show 0 errors:
```bash
npm run validate:schema                       # generated HTML in the repo
node scripts/validate-schema.js --live        # also every URL in the live sitemap
```
Then spot-check one page of each type by hand (after deploying):

| Page type | Rich Results Test | Schema.org validator |
|---|---|---|
| Home | [test](https://search.google.com/test/rich-results?url=https%3A%2F%2Fmobiletyrerunner.com%2F) | [validate](https://validator.schema.org/#url=https%3A%2F%2Fmobiletyrerunner.com%2F) |
| Service | [test](https://search.google.com/test/rich-results?url=https%3A%2F%2Fmobiletyrerunner.com%2Fservices%2Femergency-tyre-fitting) | [validate](https://validator.schema.org/#url=https%3A%2F%2Fmobiletyrerunner.com%2Fservices%2Femergency-tyre-fitting) |
| County | [test](https://search.google.com/test/rich-results?url=https%3A%2F%2Fmobiletyrerunner.com%2Fareas%2Fnottinghamshire) | [validate](https://validator.schema.org/#url=https%3A%2F%2Fmobiletyrerunner.com%2Fareas%2Fnottinghamshire) |
| Town | [test](https://search.google.com/test/rich-results?url=https%3A%2F%2Fmobiletyrerunner.com%2Fareas%2Flincoln) | [validate](https://validator.schema.org/#url=https%3A%2F%2Fmobiletyrerunner.com%2Fareas%2Flincoln) |
| Nottingham sub-location | [test](https://search.google.com/test/rich-results?url=https%3A%2F%2Fmobiletyrerunner.com%2Fareas%2Fbeeston) | [validate](https://validator.schema.org/#url=https%3A%2F%2Fmobiletyrerunner.com%2Fareas%2Fbeeston) |
| About | [test](https://search.google.com/test/rich-results?url=https%3A%2F%2Fmobiletyrerunner.com%2Fabout) | [validate](https://validator.schema.org/#url=https%3A%2F%2Fmobiletyrerunner.com%2Fabout) |
| Contact | [test](https://search.google.com/test/rich-results?url=https%3A%2F%2Fmobiletyrerunner.com%2Fcontact) | [validate](https://validator.schema.org/#url=https%3A%2F%2Fmobiletyrerunner.com%2Fcontact) |
| Legal (terms) | [test](https://search.google.com/test/rich-results?url=https%3A%2F%2Fmobiletyrerunner.com%2Fterms) | [validate](https://validator.schema.org/#url=https%3A%2F%2Fmobiletyrerunner.com%2Fterms) |

What to expect:
- **Rich Results Test:** "Page is eligible for rich results", with **Breadcrumbs**, **Local business** and **Organization** valid. On pages that have an FAQ, **FAQ** is valid too.
  The home page has no breadcrumb. 0 errors. A non-critical warning can appear for optional fields Google likes but we don't have, such as `aggregateRating` or `review`.
  Don't add those: self-serving ratings on a business's own site are ignored by Google and break its guidelines.
- **FAQ:** since 2023 Google shows FAQ rich results only for well-known government and health sites, so FAQs won't appear in Google results. The markup is still valid and helps Bing and AI answer engines, so keep it.
  **HowTo** rich results were also retired by Google, but HowTo is still valid schema.org.
- **Schema.org validator:** every entity is listed (AutoRepair, WebSite, WebPage/AboutPage/ContactPage, Service, FAQPage, HowTo, ItemList, BreadcrumbList) with **0 errors and 0 warnings**.

---

## 4. Checks after a few days

- **Pages (Indexing → Pages):** the "Indexed" count should rise towards 36. The 14 Dec export showed 21 indexed and 15 not indexed. Normal reasons that need no action:
  - *Alternate page with proper canonical tag*: `http://` copies of pages (the 14 Dec export showed 10 of them) and URLs with tracking parameters (`?gclid=`, `?utm_…`, `?fbclid=`), whose canonical points at the clean `https://` URL. Don't click "Validate fix" for this reason.
  - *Page with redirect*: `www.`, `http://`, `.html`, a trailing `/` or `/index`, all of which redirect (308) to the clean URL, and the removed `/areas/derbyshire` and `/areas/leicestershire`, which redirect to `/areas/nottinghamshire`.
  - `http://www.mobiletyrerunner.com/` takes 2 hops (`http://www` → `https://www` → `https://` apex). The first hop is Vercel's automatic HTTPS upgrade, which runs before `vercel.json`, so it can't be cut to one hop in code. That's fine. Keep **Vercel → Project → Settings → Domains → `www.mobiletyrerunner.com` → Redirect to `mobiletyrerunner.com` (308)** as it is.

  The issue-by-issue notes for the 16 Dec export, with the steps after deploy, are in [SEARCH-CONSOLE-ISSUES-2026-12-18.md](SEARCH-CONSOLE-ISSUES-2026-12-18.md).

  Click each reason and check the example URLs. Only the sitemap URLs need to be indexed.
  *Crawled – currently not indexed* on new town pages usually clears within a few weeks; request indexing once and give it time.
- There should be **no** "Duplicate without user-selected canonical", "Duplicate, Google chose different canonical than user", "Not found (404)" or "Blocked by robots.txt" for sitemap URLs.
  If one appears, use URL Inspection on the URL and compare "User-declared canonical" with "Google-selected canonical".
- **Enhancements:** **Breadcrumbs** should list the pages with breadcrumbs as valid. FAQ is no longer reported for most sites.
- **Sitemaps:** status "Success", 36 discovered.
- **Bing:** Site Explorer / URL Inspection shows the pages, and the IndexNow tab shows the submitted URLs.
- Re-run `node scripts/validate-schema.js --live` after every deploy.
