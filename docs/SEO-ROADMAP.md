# SEO, AEO & Google Ads roadmap: mobiletyrerunner.com

Eight working days. **Status (29 Dec 2026):** Days 1, 2, 3, 5, 6 and 7 are done in code. Day 4 (Google Business Profile) needs the owner's input; Day 8 has review requests set up, with the final audit still to do.
Business details come from the website and the public Companies House record (company no. 16153839), as the owner asked.

---

## Day 1: Schema, local pages and technical fixes ✅ Done (9 Dec 2026)

**10 new pages**
- Town pages, each with its own local content, roads, neighbourhoods, postcodes and FAQs:
  `/areas/nottingham`, `/areas/west-bridgford`, `/areas/mansfield`, `/areas/newark`, `/areas/worksop`,
  `/areas/lincoln`, `/areas/grantham`, `/areas/boston`
- `/about` (AboutPage, company details, E-E-A-T)
- `/terms` (terms and conditions)

**Schema upgraded on all pages**
- `AutoRepair` business: legal name, Companies House number, registered address, geo, map link, price range, contact point,
  founding date, `sameAs`, `knowsAbout`, an `OfferCatalog` of all services, and `areaServed` (2 counties and 8 towns)
- `WebSite` and `WebPage` / `AboutPage` / `ContactPage` added on every indexable page, all linked by `@id`
- `Service` schema: richer on the service pages, and new on the county and town pages
- `FAQPage` on the town pages; `BreadcrumbList` (Home → County → Town) with `@id`

**Technical and tracking**
- Privacy policy: placeholders replaced with the company number and registered office
- Footer: legal company line (company name, number and registered office, which the Companies Act requires)
- `phone_click` and `whatsapp_click` dataLayer events for Google Ads (`script.js`)
- `llms.txt` for AI assistants and answer engines
- Sitemap: all 17 URLs, with `<lastmod>`
- Real image width/height everywhere (fixes layout shift), OG image size and alt, Twitter tags, robots meta
- 404 page: canonical removed
- Puncture repair page: "East Midlands" wording fixed; now mentions BS AU 159
- Internal links: navigation, footer, homepage "Popular towns", county → town, service → town

## Day 2 (part 1): Main pages schema and on-page SEO ✅ Done (10 Dec 2026)

**7 main pages:** home, the 4 service pages, and the Nottinghamshire and Lincolnshire county pages
- `WebPage`: `mainEntity`, plus `speakable` (H1 and intro) for voice and answer engines
- Home: `HowTo` (the three steps), `ItemList` of services, `ItemList` of all 10 area pages, and `mentions` of each service
- Service pages: richer `Service` (alternate name, category, audience, image size, terms, related services, an offer with area served) and `HowTo` built from the visible steps
- County pages: `Service` now has a description, image, phone channel and every town in the county (`containsPlace`); `ItemList` of that county's town pages; 2 new visible FAQs (towns covered, home or work fitting) included in `FAQPage`
- County titles and meta descriptions shortened to fit Google's limits; home and puncture repair descriptions trimmed
- Sitemap `<lastmod>` and `dateModified` bumped to 2026-12-10

**Site-wide**
- Buttons resized (smaller height, padding and text) on every page, the sticky mobile bar and the cookie banner
- Callback form now opens WhatsApp to 07923 141938 with the customer's details typed in; the email copy is still sent in the background

---

## Day 3 (part 1): Schema on the remaining pages ✅ Done (11 Dec 2026)
- 8 town pages: `WebPage` `mainEntity` and `speakable`; `Service` now has a category, image size, phone channel, free-quote offer, terms, and links to its county and nearby towns; new `HowTo` built from the visible "How it works" steps
- Contact: `ContactPage` with `mainEntity` (the business) and call/WhatsApp `CommunicateAction`s; clearer title and description
- About: `AboutPage` with `mainEntity`, `speakable` and key links; description trimmed to 159 characters
- Terms and privacy: publisher, author and genre added
- 404 and thank-you stay `noindex` with only the business entity (deliberate)

## Day 2: Google Ads conversion tracking (GTM): code side ✅ Done (11 Dec 2026), account steps for the owner
- Ready-to-import GTM container: `docs/gtm/mobile-tyre-runner-gtm-import.json` (3 triggers, 3 Ads conversion tags, 3 GA4 event tags, Google tags, Conversion Linker, enhanced-conversions variable)
- Step-by-step guide: `docs/GTM-GOOGLE-ADS-SETUP.md`
- `callback_request` now also sends `click_location` and `form_service`

Original plan:
- In GTM `GTM-NR4KJX53`, create Custom Event triggers for `phone_click`, `whatsapp_click` and `callback_request`.
- Link each trigger to a Google Ads conversion action (Calls from website, WhatsApp lead, Callback form).
- Turn on enhanced conversions for `callback_request`, using the `user_data` variable.
- Add GA4 events with the `click_location` parameter. Check everything in GTM Preview and in Ads Tag Assistant.
- Set up call assets and a "Calls from ads" conversion in Google Ads.

## Day 3 (part 2): Search Console, Bing and schema checks: code side ✅ Done (18 Dec 2026), account steps for the owner
Step-by-step guide: `docs/SEARCH-CONSOLE-BING-SETUP.md`

**Done in code**
- `scripts/validate-schema.js` (`npm run validate:schema`, add `--live` for the live sitemap) checks every page:
  - JSON-LD parses, and every type and property exists in schema.org and applies to its type
  - Google's LocalBusiness, logo, breadcrumb and FAQ rules, including that FAQ answers are visible on the page
  - `@id` links resolve, and images exist with the right sizes
  - canonical = `og:url` = WebPage `url`; sitemap vs noindex; title and description length
- Result: 0 errors on all 38 pages, both locally and on the live site (all 36 sitemap URLs return 200). Since 18 Dec, 0 warnings as well.
- Fixes:
  - `FAQPage` now has `@id`, `url` and `isPartOf` (its page), so it no longer reads as a second, URL-less page
  - 5 titles over 60 characters shortened (About, Nottinghamshire, West Bridgford, Carlton & Gedling, Radcliffe-on-Trent)
  - Terms and privacy now have a visible breadcrumb that matches their `BreadcrumbList`
- Optional `GSC_VERIFICATION` and `BING_VERIFICATION` constants in `_build/generate.js` (meta-tag verification; empty = no tag)
- IndexNow: key file `418ea92904fb9f6dc832f15a5543b4b7.txt` (copied by the build) and `scripts/indexnow.js` (dry run by default, `--submit` after deploy)

**Left for the owner (needs account access)**
- Google Search Console: the domain already has a Google TXT record, so the property probably exists. Confirm, submit `sitemap.xml` and request indexing for 28 URLs over 3 days (list in the guide).
- Bing Webmaster Tools: import from Search Console and submit the sitemap. After deploying, run `node scripts/indexnow.js --submit`.
- Spot-check one page per type in the Rich Results Test and the Schema.org validator (links in the guide).
- ✅ Fixed (18 Dec 2026): the `geo` warning. It now uses the 6-decimal NG8 3PQ postcode coordinates (52.960288, -1.187237). Optionally replace them with the exact Google Business Profile pin later.
- Note: Google shows FAQ rich results only for government and health sites (since 2023) and no longer shows HowTo. Both are kept because they are valid and help Bing and AI answers.

## Search Console indexing fixes ✅ Done and deployed (18 Dec 2026), account steps for the owner
Details: `docs/SEARCH-CONSOLE-ISSUES-2026-12-18.md`
- The 16 Dec Page indexing export showed 21 indexed and 15 not. *Alternate page with proper canonical tag* (`http://` copies) and *Page with redirect* are normal. 2 of the 4 *Crawled – currently not indexed* URLs are old `www` URLs (also normal). The other 2 are Hucknall and emergency tyre fitting.
- 308 redirects: `/areas/derbyshire` and `/areas/leicestershire` (plus `.html`) → `/areas/nottinghamshire`, in `vercel.json` and `src/worker.js`. Git history shows no other published URL that now 404s.
- Hucknall: new local section and FAQ. Emergency page: new "Emergency call-out or booked fitting?" section with contextual service links. Both county pages: their own intros and links to every town page. Town pages: "We also cover" links now go both ways.
- Sitemap `lastmod` is now per page (content hash in `_build/lastmod.json`). 20 changed pages are dated 2026-12-18.
- ✅ Verified live (19 Dec 2026): `/areas/derbyshire` returns a 308 redirect to `/areas/nottinghamshire`, `/areas/hucknall` returns 200, and the IndexNow key file is live. `node scripts/indexnow.js --submit` can now be run.
- Owner: submit `sitemap.xml` in Search Console, request indexing for Hucknall and emergency tyre fitting, and click Validate fix on "Crawled – currently not indexed".

## Search Console "15 not indexed" check ✅ Done in code (1 Jan 2027)
- The 15 are almost certainly old `http://`/`www.`/redirect addresses (the count has been flat since mid-December), which is expected. All 51 sitemap pages are indexable.
- Fixed: `robots.txt` no longer blocks the `noindex` thank-you page; the contact page has real content and FAQ schema; the homepage links the guides.
- Details and Search Console steps: `docs/SEARCH-CONSOLE-NOT-INDEXED-2027-01-01.md`.

## Day 4: Google Business Profile and citations ⏳ Waiting on the owner (needs Google Business Profile access)
- Claim or optimise the Google Business Profile as a service-area business (hide the address, add the 8 towns as service areas).
- Add services, photos of the van and jobs, 24/7 hours, and the website link with UTM tags.
- ✅ The GBP URL is already in `sameAs` and `hasMap` in `_build/generate.js`.
- Create consistent NAP listings on Bing Places, Apple Business Connect, Yell, Thomson Local, FreeIndex and Cylex.

## Backlinks: audit and website fixes ✅ Done (21 Dec 2026)
- Report: `docs/BACKLINK-REPORT-2026-12-21.md`. Only 1 working backlink (Trustindex, dofollow); 2 old links point to the dead `mobiletyrerunner.co.uk`; no spam links.
- Website: 0 broken links on all 38 pages; `vercel.json` forwards `mobiletyrerunner.co.uk` (and `www.`) to the main site once the domain is re-added; Trustindex added to schema `sameAs`.
- Re-checked 30 Dec 2026: Word report `docs/Backlink-Report-2026-12-30.docx`. 2 sites link to mobiletyrerunner.com (Trustindex dofollow, GitHub nofollow); the 2 old-domain links are still broken; a new Cylex listing shows the wrong postcode (NG1 3LH instead of NG8 3PQ).
- Listing kit for the owner: `docs/BACKLINK-LISTING-KIT.md` (exact business details, descriptions, fix-the-2-links steps, 10 directories to create).

## Day 5: Performance and Core Web Vitals ✅ Done in code (19 Dec 2026)
- Photos: AVIF and WebP copies at 400px, 800px and full width (`scripts/optimize-images.py`), served with `<picture>`, `srcset` and `sizes` that match the CSS layout. The JPEG stays as the fallback and as the `og:image`/schema image. Full-size AVIF is about 50% smaller than the JPEG; the 400px copies are about 87% smaller. The JPEGs were already compact (recompressing saved under 3%), so they are unchanged.
- Hero image on each page: `fetchpriority="high"`, not lazy, and preloaded (AVIF). Other images: `loading="lazy"` and `decoding="async"`. The contact page hero now has `fetchpriority="high"` too.
- Fonts: Barlow (400, 500, 600, 700) and Barlow Condensed (700) are now self-hosted in `/fonts` as WOFF2 (Latin subset, SIL OFL licence). The two fonts used above the fold are preloaded. The Google Fonts links and preconnects are removed, so no render-blocking request goes to another site.
- Caching (`vercel.json`, Cloudflare `_headers`, `server.js`): fonts, `styles.css` and `script.js` are cached for 1 year as immutable. The CSS and JS are linked as `?v=<content hash>`, and the build stops if a hash is out of date. Images stay at 30 days. HTML is still always revalidated.
- Local Lighthouse (mobile, median of 3 runs, the old and new build on the same machine): home FCP 2.8 s → 1.4 s, LCP 3.7 s → 2.4 s, image bytes 537 KB → 284 KB. Beeston FCP 2.8 s → 1.4 s, LCP 3.2 s → 2.0 s, CLS 0.15 → 0.002. The PageSpeed Insights API was over its quota on 19 Dec.
- Left to do: after the deploy, re-test both pages in PageSpeed Insights (mobile) and check the Core Web Vitals report in Search Console after about 28 days.
- Left to do: Total Blocking Time is still high (0.9–1.5 s in the lab). The two causes are Google Tag Manager and Google Ads (about 330 KB of script) and the infinite `box-shadow` pulse animations on the call and WhatsApp buttons, which repaint every frame. Changing either one is a decision for the owner.

## Day 6 (part 1): Nottingham sub-location pages ✅ Done (15 Dec 2026)
- 5 new pages under Nottingham, each with its own local content, estates, roads, postcodes and FAQs:
  `/areas/beeston`, `/areas/arnold`, `/areas/hucknall`, `/areas/carlton-gedling`, `/areas/stapleford`
- Breadcrumb (page and schema): Home → Nottinghamshire → Nottingham → town
- Schema on every town page: the town is placed in its borough and county and linked to its Wikipedia page (`sameAs`); `areaServed` lists each neighbourhood; `isRelatedTo` links county, parent, child and nearby town services
- Nottingham page: new "Local pages around Nottingham" links plus an `ItemList` of the 5 sub-location pages

## Day 6 (part 2): Nottingham sub-location pages, second batch ✅ Done (16 Dec 2026)
- 5 more pages: `/areas/bulwell`, `/areas/clifton`, `/areas/wollaton`, `/areas/bingham`, `/areas/eastwood-kimberley`
- Schema: city districts sit inside the City of Nottingham; towns sit inside their council area; two-town pages list both towns
- Corrections to part 1: Ashfield is a district, not a borough; Bardills roundabout is A52/B6003; surrounding villages are no longer marked as inside the town
- Reviews heading no longer names the town, because the reviews are from all customers

## Day 6 (part 3): Villages and small towns around Nottingham ✅ Done (17 Dec 2026)
- 6 pages: `/areas/ruddington` (NG11), `/areas/radcliffe-on-trent`, `/areas/keyworth`, `/areas/cotgrave` (NG12), `/areas/calverton`, `/areas/burton-joyce` (NG14)
- Postcodes checked against postcodes.io (ONS data); every town page now carries its postcode districts in the schema (`address.postalCode`)
- Place names on a town page now link to that place’s own page where one exists (e.g. Ruddington on West Bridgford)

## Day 6: Town pages, second batch ✅ Done (Nottinghamshire 22 Dec 2026, Lincolnshire 23 Dec 2026)
- ✅ Hucknall, Beeston and Arnold (Day 6 part 1), plus 13 more Nottingham-area pages (parts 2 and 3)
- ✅ Live in code (22 Dec): `/areas/sutton-in-ashfield` (NG17, Ashfield) and `/areas/retford` (DN22, Bassetlaw)
- ✅ Live in code (23 Dec, written 22 Dec and held back one day): `/areas/sleaford` (NG34, North Kesteven), `/areas/gainsborough` (DN21, West Lindsey), `/areas/spalding` (PE11–PE12, South Holland), `/areas/stamford` (PE9, South Kesteven) and `/areas/louth` (LN11, East Lindsey). Retford's "We also cover" links Gainsborough again.
- Facts checked against Wikipedia (roads, stations, landmarks) and postcodes.io (ONS) for postcode districts and councils. Anything that couldn't be confirmed was left out.
- Schema on each: `Service`, `FAQPage`, `HowTo`, `BreadcrumbList`, with the town placed in its district and county, linked to its Wikipedia page, and listed in the business's `areaServed`
- Links: county pages, menu, footer, `llms.txt` and the sitemap (now 43 URLs) pick them up automatically; "We also cover" links run both ways
- Each page has about 1,300 words; the highest overlap with any other page is 0.51–0.56 (5-word shingles of the main content)
- Validator: 45 pages, 0 errors, 0 warnings. Production build passes (33 area pages). Sitemap `lastmod` set to 2026-12-23 for pages whose content changed (the 5 new pages, the Lincolnshire hub, nearby towns, and pages that list the service areas).
- Owner: after deploy, request indexing for the new URLs in Search Console and run `node scripts/indexnow.js --submit`

## Day 7: Content for AEO and SEO (guides) ✅ Done in code (29 Dec 2026)
- 5 guides plus a hub page, `/guides`:
  - `/guides/flat-tyre-on-motorway`: Flat tyre on the motorway: what to do (about 1,150 words)
  - `/guides/can-my-puncture-be-repaired`: Can my puncture be repaired? BS AU 159 explained (about 940 words)
  - `/guides/uk-tyre-tread-depth-law`: UK tyre tread depth law: the 1.6mm limit explained (about 970 words)
  - `/guides/lost-locking-wheel-nut-key`: Lost locking wheel nut key: your options (about 760 words)
  - `/guides/how-to-read-tyre-size`: How to read your tyre size (about 900 words)
- Built for answer engines: each guide opens with a direct answer and a "Quick answer" box, then question-led headings, step lists and 5 FAQs.
- Schema: `Article` (author and publisher = the business, published and modified dates, `about`, `mentions` of the related services), `FAQPage`, `HowTo` (4 of the 5), `BreadcrumbList` (Home → Tyre guides → guide), and `speakable` on the H1, intro and Quick answer. The hub is a `CollectionPage` with an `ItemList` of the guides.
- Facts checked against official sources (29 Dec 2026): the Highway Code (rules 274–287), National Highways breakdown advice, the Road Vehicles (Construction and Use) Regulations 1986, regulation 27, and GOV.UK "Check your vehicle is safe to drive". Anything that varies by car or tyre maker says so.
- Links:
  - Each service page has a "Helpful guides" block for its related guides.
  - Guides link back to their services and to each other.
  - "Guides" was added to the desktop menu, mobile menu and footer.
  - `llms.txt` has a "Tyre guides" section, and the sitemap now has 49 URLs.
- Content lives in `_build/guides.js`. The `guides/` folder was added to `scripts/build-cloudflare.js`, `server.js` and `scripts/validate-schema.js`.
- Checks:
  - Validator: 51 pages, 0 errors, 0 warnings.
  - 0 broken internal links (8,699 checked).
  - Production build passes.
  - Local server serves `/guides` and every guide with a 200.
  - Screenshots checked at 1000px, 1140px, 1280px and mobile width. Menu links now stay on one line at 1000–1139px.
- Owner: after deploy, request indexing for `/guides` and the 5 guide URLs in Search Console and run `node scripts/indexnow.js --submit`.

## Day 8: Reviews, trust and final audit 🟡 Review requests set up (25 Dec 2026); final audit still to do
- ✅ Review link and requests (25 Dec 2026): short link `https://mobiletyrerunner.com/review` (and `/reviews`) opens Google's "write a review" box (302 in `vercel.json`, `src/worker.js` and `server.js`; tested locally). QR code in `docs/review-qr.png` / `.svg`. WhatsApp and SMS templates, reply templates and the review rules are in `docs/REVIEW-REQUEST-KIT.md`.
  - Owner: start sending the link after every job once deployed, and test the QR code with a phone.
- When genuine reviews exist, add a reviews section to the site. Don't add self-serving `aggregateRating` markup for the business's own reviews, because Google ignores it for LocalBusiness.
- Run a final full SEO, Ads and accessibility audit, and send the owner a report.

---

## Blog and guide traffic ✅ Done in code (2 Jan 2027)
- New guide: `/guides/new-year-tyre-checklist`.
- All 33 county and town pages now link to 3 guides (before: none). The newest guide is always one of them.
- Guides: "In this guide" contents list with jump links, WhatsApp and Facebook share links, and `og:type` article tags. The share links don't count as leads in Google Ads (they avoid `wa.me`).
- `/guides` shows publish dates. New RSS feed at `/feed.xml`, linked from every page.
- Social posts to copy: `docs/BLOG-PROMOTION-KIT.md`.
- Owner: after deploy, request indexing for the new guide and run `node scripts/indexnow.js --submit`.

---

## Needed from the owner
- Google Business Profile access or link
- A public business email address, if they want one shown
- Confirmation of the `priceRange` "££" label and the Terms wording
- Genuine customer reviews, and photos of the team or van
