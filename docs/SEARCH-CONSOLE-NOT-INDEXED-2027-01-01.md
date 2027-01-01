# Search Console "Not indexed: 15 (2 reasons)": 1 Jan 2027

Source: the manager's screenshot of Search Console → Pages (31 Dec 2026): **43 indexed, 15 not indexed, 2 reasons**.
The screenshot doesn't show the 2 reasons. This note explains what the 15 most likely are, what was checked and fixed, and
what to do in Search Console.

## Confirmed (second screenshot, 1 Jan 2027)

| Reason | Pages | Validation | Action |
|---|---|---|---|
| Alternate page with proper canonical tag | 8 | Not started | None. Expected: old `http://` and other duplicate addresses that point to the real page. |
| Page with redirect | 7 | Not started | None. Expected: `www.`, `http://`, `.html` and the Derbyshire and Leicestershire redirects. |
| Not found (404) | 0 | N/A | Fixed by the 18 Dec redirects. |
| Crawled – currently not indexed | 0 | N/A | Fixed: Hucknall and emergency tyre fitting are now indexed. |

**Don't click Validate fix on either reason.** These addresses will always redirect or point elsewhere, so validation would
"fail", and that means nothing.

## What the 15 most likely are

- The grey "Not indexed" bar has stayed at about 15 since mid-December, before any of the new pages (Lincolnshire towns,
  guides) went live. The 18 Dec export (`docs/SEARCH-CONSOLE-ISSUES-2026-12-18.md`) also had 15 not indexed: old
  `http://` and `www.` addresses and one redirect.
- So the 15 are almost certainly the same old addresses, under **"Alternate page with proper canonical tag"** and
  **"Page with redirect"**. These are **correct**: each one redirects to, or names, the real `https://mobiletyrerunner.com`
  page, and that page is the one Google indexes. Every website has some of these. They can't be "fixed" to 0 and drop off
  slowly as Google recrawls.

## Live check (1 Jan 2027)

| Check | Result |
|---|---|
| All 51 sitemap URLs | 200, `index, follow`, self-canonical, no `X-Robots-Tag`, unique titles and descriptions |
| `http://`, `www.`, `.html`, trailing slash, `/areas/derbyshire`, `/areas/leicestershire` | 308 redirect to the right `https://` page (1–2 hops) |
| `?utm_source=…` links (e.g. from Google Business Profile) | 200 with canonical to the clean URL ("Alternate page with proper canonical", expected) |
| Internal links | 9,056 checked, 0 broken, none point at a redirecting address |

## Fixed

1. **`robots.txt` no longer blocks `/thank-you`.** The page has `noindex`, but Google can't read that tag while robots.txt
   blocks the page, so it could be listed as "Blocked by robots.txt" or "Indexed, though blocked by robots.txt". Now Google
   can see the `noindex` and will report it as "Excluded by 'noindex' tag", which is the intended result. `/api/` stays blocked.
2. **Contact page content.** It had about 110 words of content (a candidate for "Crawled – currently not indexed"). It now
   has contact details, what to have ready, what happens next, and 5 FAQs with `FAQPage` schema (about 600 words).
3. **Homepage links the guides.** A new "Tyre guides" section links 6 guides plus `/guides`, so Google finds the newest
   pages from the strongest page on the site.

Not changed: `/404` returns 200 with `noindex` if opened directly. Nothing links to it, so Google has no reason to find it.

## What to do in Search Console (after the deploy)

1. **Pages → scroll to "Why pages aren't indexed"** and click each of the 2 reasons to see its URL list.
   - "Page with redirect" or "Alternate page with proper canonical tag": **no action**. Don't click Validate fix; these
     addresses will always redirect, so validation "fails" and means nothing.
   - "Crawled – currently not indexed", "Discovered – currently not indexed" or "Blocked by robots.txt": after the deploy,
     click **Validate fix**.
2. **Sitemaps:** resubmit `https://mobiletyrerunner.com/sitemap.xml` (51 URLs).
3. **URL inspection → Request indexing** for the newest pages: `/guides`, the 7 guide pages, `/contact` and the 5
   Lincolnshire town pages (Sleaford, Gainsborough, Spalding, Stamford, Louth). There is a daily limit of roughly 10, so
   spread them over 2 days.
4. Run `node scripts/indexnow.js --submit` to tell Bing.
5. Check again in 1–2 weeks. Expect "Indexed" to rise towards 51. The old-address count will shrink slowly but will
   probably never reach exactly 0.
