# Search Console "Page indexing" issues: 18 Dec 2026

Source: the owner's Search Console export (Page indexing, data to 16 Dec 2026): **21 indexed, 15 not indexed**.
The sitemap filter in that export said "All known pages", which usually means no sitemap has been submitted or processed yet.

Live checks on 18 Dec 2026 (plain GET/HEAD):

| Check | Result |
|---|---|
| All 36 URLs in `sitemap.xml` | 200, `index, follow`, self-canonical, no `X-Robots-Tag` header |
| `http://mobiletyrerunner.com/*` | 308 → `https://mobiletyrerunner.com/*` (1 hop) |
| `https://www.mobiletyrerunner.com/` | 308 → `https://mobiletyrerunner.com/` (1 hop) |
| `http://www.mobiletyrerunner.com/` | 308 → `https://www.…/` → 308 → `https://mobiletyrerunner.com/` (2 hops, see 2 below) |
| `/areas/derbyshire`, `/areas/leicestershire` | 404 before this change (pages removed on 23 Nov 2026, commit `a4a02f4`) |
| `robots.txt` | allows everything except `/api/` and `/thank-you`; points at the sitemap |

---

## 1. Alternate page with proper canonical tag (10 URLs)

**What it means:** Google crawled a URL, found a canonical tag that points at another URL, and indexed that one instead.
All 10 examples are `http://` versions (crawled 14–17 Nov), for example `http://mobiletyrerunner.com/contact`. Each one now
redirects to the `https://` page, whose canonical is itself.

**Is it a problem?** No. This is Google confirming that it has picked the right `https://` version. The report is a record of
old URLs Google knows about, not a list of pages that are missing from search. The 2 `http://` URLs for Derbyshire and
Leicestershire are the exception: those pages no longer exist, so they now redirect (see 4).

**Fixed in code:** nothing to fix for the 8 live pages. Every internal link, canonical, `og:url`, schema URL, sitemap entry and
`llms.txt` link uses `https://mobiletyrerunner.com`, no `www`, no `.html`, no trailing slash (checked by grep over all
generated files, and by `scripts/validate-schema.js`).

**Owner action:** none. Do **not** use "Validate fix" here: the `http://` URLs will always be alternates, so validation would
"fail" and it means nothing. These entries drop off by themselves as Google recrawls.

## 2. Page with redirect (1 URL: `http://mobiletyrerunner.com/`)

**What it means:** the URL redirects, so Google indexes the destination (`https://mobiletyrerunner.com/`, which is indexed).

**Is it a problem?** No. This is how it should look.

**`http://www` takes 2 hops.** The first hop (`http://www` → `https://www`) is Vercel's automatic HTTPS upgrade. It runs at the
edge before any `vercel.json` rule, so it can't be turned into one hop in code. The second hop is the `www` → apex redirect
(`vercel.json` and/or the Vercel domain setting). Google follows up to 10 hops, so 2 is fine.
Keep the Vercel setting as it is: **Project → Settings → Domains → `www.mobiletyrerunner.com` → Redirect to
`mobiletyrerunner.com` (308)**. No action needed.

**Owner action:** none. Don't validate.

## 3. Crawled – currently not indexed (4 URLs)

| URL | Last crawl | Verdict |
|---|---|---|
| `https://www.mobiletyrerunner.com/` | 31 Aug | Normal. Old `www` crawl from before the redirect; it now redirects to the apex. It will drop off. |
| `http://www.mobiletyrerunner.com/` | 14 Sep | Normal, same as above. |
| `https://mobiletyrerunner.com/areas/hucknall` | 16 Dec | Real page that should be indexed. See below. |
| `https://mobiletyrerunner.com/services/emergency-tyre-fitting` | 16 Dec | Real page that should be indexed. See below. |

**What it means:** Google fetched the page and decided not to index it *yet*. It is not a technical error.

**What we checked on the two real pages:**

- `index, follow` robots meta, no `X-Robots-Tag` header, self-referencing canonical, HTTP 200, listed in the sitemap.
- Titles, descriptions and H1s are unique across the site (no duplicates).
- Both are linked from every page (header menu and footer), the homepage (services grid and "Popular towns") and every service page.
- Both were crawled on 16 Dec, the day **before** that version was replaced (sitemap `lastmod` 2026-12-17). The site is
  young, and Google often waits before indexing new local pages on a new domain.
- Text similarity (5-word shingles, Jaccard). "Full page" includes the header, footer, reviews and form that every page
  shares. "Main content" leaves those shared blocks out.

| Page | Full page, highest vs a sibling | Main content, highest vs a sibling |
|---|---|---|
| Hucknall (before) | 0.64 (Worksop) | 0.28 (Cotgrave) |
| **Hucknall (after)** | **0.56** | **0.21** |
| Emergency tyre fitting (before) | 0.35 (roadside) | 0.04 (roadside) |
| Emergency tyre fitting (after) | 0.33 | 0.04 |
| Nottinghamshire / Lincolnshire county pages (before) | 0.76 (each other) | 0.45 |
| **County pages (after)** | **0.61** | **0.25** |
| Other town pages | 0.61–0.66 | 0.25–0.31 |
| Other service pages | 0.51–0.52 | ≤ 0.05 |

The full-page figure over 0.6 comes from the shared template, mainly the menu and footer listing all 26 area pages and
the 6 Google reviews on every page. Google expects shared template blocks and ignores them. No page's main content is close
to a duplicate. The emergency page is the most distinct page on the site (about 1,400 words of its own). So neither
page has a technical or duplicate-content problem. Most likely Google needs another crawl of the new version and a little
more trust in the site.

**Improved in code anyway** (`_build/generate.js`):

- Hucknall gets its own local section (real geography only: Ashfield District, Robin Hood Line station, tram line 1
  terminus and park and ride, Market Place and St Mary Magdalene church, Butler's Hill, Broomhill, Linby, Papplewick,
  Newstead, Bestwood Country Park), with contextual links to 3 services, plus a new FAQ: `local` data at line 430,
  new FAQ at line 427, rendered at line 1660. Main content grew from about 600 to 890 words.
- The emergency page gets a new section, "Emergency call-out or booked fitting?" (line 169). It separates the emergency page
  from the roadside and home/work pages and links all 4 other services in context. Its "near me" paragraph now also links
  Beeston, Arnold and Hucknall (line 162).
- The county pages had templated intros. They now have their own (Nottinghamshire line 324, Lincolnshire line 335, rendered at line 1515)
  and a full "Our local pages in …" list that links **every** town page in the county (line 1537). Before, 13 of the 21
  Nottinghamshire town pages had no link from the county page. "Carlton" now links to the Carlton & Gedling page (line 1535).
- "We also cover" on town pages now links both ways (`nearbyFor`, line 1587, used at line 1713). If Bulwell lists Hucknall,
  Hucknall now lists Bulwell. The pages with the fewest in-content links went from 8 to at least 10. Hucknall went from 13 to 14.
- Per-page `lastmod`: see 5.

**Owner action (after deploy):** URL Inspection → `https://mobiletyrerunner.com/areas/hucknall` → **Request indexing**. Do the
same for `https://mobiletyrerunner.com/services/emergency-tyre-fitting`. Then open the "Crawled – currently not indexed"
reason and click **Validate fix**. The 2 `www` URLs will "fail" validation because they redirect. That is expected and
harmless, and they drop off over time.

## 4. Derbyshire and Leicestershire (404s Google still knows about)

`/areas/derbyshire` and `/areas/leicestershire` were in the sitemap until 23 Nov 2026 and now return 404. They show up as
`http://` alternates in reason 1. A full search of the git history (every sitemap version, every `href`, every
`mobiletyrerunner.com` URL in every commit) found **no other** URL that was ever published and is now missing. The old
county pages listed towns (Derby, Leicester, Chesterfield and others) only as plain text, without their own pages.

**Fixed in code:** permanent redirects to the nearest covered county page, `/areas/nottinghamshire` (it borders both, and it
doesn't claim to cover them):

| From | To | Where |
|---|---|---|
| `/areas/derbyshire` | `/areas/nottinghamshire` | `vercel.json:30` (308), `src/worker.js:212` (301) |
| `/areas/derbyshire.html` | `/areas/nottinghamshire` | `vercel.json:35`, `src/worker.js:213` |
| `/areas/leicestershire` | `/areas/nottinghamshire` | `vercel.json:40`, `src/worker.js:214` |
| `/areas/leicestershire.html` | `/areas/nottinghamshire` | `vercel.json:45`, `src/worker.js:215` |

`http://` and `www` versions reach these through the existing upgrades (up to 3 hops for `http://www…`, which is still fine).
For the Cloudflare worker (not used in production), `wrangler.jsonc:11-12` sends these paths to the worker first.

**Tested:** `vercel.json` sources were checked with path-to-regexp 6 (the matcher Vercel uses, strict and case-sensitive).
All 4 match, and `/areas/derbyshire-x`, `/areas/nottinghamshire`, `/` and `/areas/hucknall` don't. The worker was run in a
Node harness: 301 for all 4 (plus trailing-slash and query-string variants), and other paths passed through. The Vercel CLI
isn't installed, so check live after deploy (below).

**Owner action (after deploy):**

1. Check with `curl -I https://mobiletyrerunner.com/areas/derbyshire`. You should see `308` and
   `location: /areas/nottinghamshire`. Do the same for `/areas/leicestershire`.
2. In Search Console, run URL Inspection → *Test live URL* on both. It should say "Page with redirect".
   Don't request indexing for them.

## 5. Sitemap

- `sitemap.xml` parses as XML (checked with a real XML parser) and has 36 URLs. Every one returns 200, is self-canonical and
  is indexable. Noindex pages (`/thank-you`, `/404`) aren't in it. `robots.txt` points at it.
- **Per-page `lastmod` (new):** the generator hashes each page's title, description, canonical and `<main>` content into
  `_build/lastmod.json` (`stampLastmod`, `_build/generate.js:1175`). Only pages whose hash changed get the `UPDATED` date
  (line 22). The others keep their previous date, so `lastmod` stays truthful, and Google pays attention to `lastmod` only when it
  is reliable. This run changed 20 URLs to 2026-12-18. The other 16 stay at 2026-12-17. `WebPage.dateModified` in the schema
  uses the same date.
  Workflow: set `UPDATED` to today, run `node _build/generate.js`, and commit `_build/lastmod.json` along with the HTML.

**Owner action (after deploy), in this order:**

1. Search Console → **Sitemaps** → enter `sitemap.xml` (the full URL is `https://mobiletyrerunner.com/sitemap.xml`) → Submit.
   Within a day or two, the status should show "Success" with 36 discovered pages.
2. Request indexing for Hucknall and emergency tyre fitting (see 3), then click **Validate fix** on
   "Crawled – currently not indexed".
3. Check the Derbyshire and Leicestershire redirects (see 4).
4. Leave "Alternate page with proper canonical tag" and "Page with redirect" alone. They are normal.
5. Check again in 2–4 weeks. Use the "Sitemap: https://mobiletyrerunner.com/sitemap.xml" filter at the top of the Page
   indexing report: that view shows only the pages that matter.

## Files changed

`_build/generate.js`, `_build/lastmod.json` (new), the generated HTML, `sitemap.xml`, `vercel.json`, `src/worker.js`,
`wrangler.jsonc`, `.gitignore` and `.vercelignore` (`/*.csv`, `/Screenshot *.png`, which cover the owner's Search Console
exports in the repo root), `README.md`, `docs/SEARCH-CONSOLE-BING-SETUP.md`, `docs/SEO-ROADMAP.md`, and this file.
