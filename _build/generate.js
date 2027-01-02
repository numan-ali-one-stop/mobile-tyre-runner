// Generates every HTML page and sitemap.xml from the data below.
// Edit here, then run: node _build/generate.js  (output is plain HTML; nothing here is deployed).
const fs = require('fs');
const path = require('path');
const guides = require('./guides.js'); // tyre guides content (Day 7); pages are built near the end of this file

const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://mobiletyrerunner.com';
const PHONE = '07923 141938';
const TEL = 'tel:07923141938';
const WA_NUMBER = '447923141938'; // same number as PHONE, in international format for wa.me
const WA = `https://wa.me/${WA_NUMBER}?text=` + encodeURIComponent('Hi, I need a mobile tyre fitter. My location is: ');
const GTM = 'GTM-NR4KJX53';
// Search engine ownership tokens (see docs/SEARCH-CONSOLE-BING-SETUP.md). Leave empty when the site is verified by DNS;
// when set, every page gets the matching <meta> tag.
const GSC_VERIFICATION = '';  // Google Search Console, HTML tag method: the content="..." value of google-site-verification
const BING_VERIFICATION = ''; // Bing Webmaster Tools, meta tag method: the content="..." value of msvalidate.01
// Per-page "last modified" date (sitemap <lastmod> and WebPage dateModified). The generator hashes each page's
// title, description, canonical and <main> content and keeps the hashes in _build/lastmod.json; only pages whose
// hash changed get the UPDATED date, the rest keep their previous date. So: set UPDATED to today's date whenever you
// edit content, run the generator, and commit _build/lastmod.json with the HTML. (Header/footer-only changes don't
// count as a page change.)
const UPDATED = '2027-01-02';
const LASTMOD_FILE = path.join(__dirname, 'lastmod.json');
const LASTMOD_TOKEN = '__LASTMOD__';
const LASTMOD_TEXT_TOKEN = '__LASTMOD_TEXT__'; // the same date written out, e.g. 29 December 2026
const dateText = iso => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const lastmodOld = fs.existsSync(LASTMOD_FILE) ? JSON.parse(fs.readFileSync(LASTMOD_FILE, 'utf8')) : {};
const GUIDE_CARD_RE = /\s*<a class="guide-card"[\s\S]*?<\/a>/g; // links to other guides: ignored by the hash, so a new guide doesn't re-date old pages
const UPDATED_LINE_TOKEN = '__UPDATED_LINE__'; // guide pages: " Updated <date>.", only when changed since publication
const lastmodNew = {};
// LASTMOD_KEEP=1 node _build/generate.js: refresh the hashes but keep every page's previous date. Use it only for
// markup-only changes inside <main> that don't change what the page says (e.g. the Day 5 <picture>/srcset change).
const LASTMOD_KEEP = process.env.LASTMOD_KEEP === '1';
// Cache busting: styles.css and script.js are linked as ?v=<content hash> and cached for a year (vercel.json), so
// re-run this generator after every edit to them (scripts/build-cloudflare.js refuses to build if a hash is stale).
// Line endings are normalised to LF before hashing, so a Windows checkout (CRLF) and the Linux build on Vercel (LF)
// get the same hash; scripts/build-cloudflare.js hashes the same way. Keep the two in step.
const assetHash = file => require('crypto').createHash('sha256').update(fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 10);
const ASSET_V = Object.fromEntries(['styles.css', 'script.js'].map(f => [f, assetHash(path.join(ROOT, f))]));

// Public company details (Companies House, company no. 16153839).
const COMPANY = {
  legalName: 'Mobile Tyre Runner Ltd',
  number: '16153839',
  founded: '2024-12-27',
  street: '93 Vale Crescent South',
  locality: 'Nottingham',
  region: 'Nottinghamshire',
  postcode: 'NG8 3PQ',
  lat: 52.960288,
  lng: -1.187237,
};
const ADDRESS_TEXT = `${COMPANY.street}, ${COMPANY.locality}, ${COMPANY.postcode}`;

// Real pixel sizes of every image, so width/height attributes match the files (no layout shift).
const IMG = {
  'car-park-tesla.jpg': [768, 1024],
  'home-driveway-kia.jpg': [768, 1024],
  'kerbside-wheel-off.jpg': [768, 1024],
  'night-call-out.jpg': [800, 600],
  'roadside-mercedes.jpg': [768, 1024],
  'roadside-tyre-change.jpg': [800, 600],
  'van-and-citroen.jpg': [1024, 931],
  'van-driveway-home.jpg': [800, 600],
  'workplace-car-park-bmw.jpg': [600, 800],
};
const dims = f => `width="${IMG[f][0]}" height="${IMG[f][1]}"`;
// Responsive AVIF/WebP copies made by scripts/optimize-images.py: images/<name>-<width>.avif/.webp at 400, 800 (when
// narrower than the original) and the original width. The JPEG stays the <img> fallback and the og:image/schema image.
const respWidths = w => [400, 800].filter(x => x < w).concat(w);
const srcset = (f, ext) => respWidths(IMG[f][0]).map(w => `/images/${f.replace(/\.jpg$/, '')}-${w}.${ext} ${w}w`).join(', ');
for (const f of Object.keys(IMG)) for (const w of respWidths(IMG[f][0])) for (const ext of ['avif', 'webp']) {
  const file = path.join(ROOT, 'images', `${f.replace(/\.jpg$/, '')}-${w}.${ext}`);
  if (!fs.existsSync(file)) throw new Error(`Missing ${file}: run python scripts/optimize-images.py`);
}
// <img sizes> for each layout in styles.css (.container content is at most 1160 - 2 x 20 = 1120px wide).
const SIZES = {
  hero: '100vw', // .hero-bg covers the whole hero
  grid3: '(min-width: 1160px) 359px, (min-width: 1000px) calc(33.3vw - 28px), (min-width: 700px) calc(50vw - 31px), calc(100vw - 40px)',
  grid4: '(min-width: 1160px) 264px, (min-width: 1000px) calc(25vw - 27px), (min-width: 700px) calc(50vw - 31px), calc(100vw - 40px)',
  split: '(min-width: 1160px) 532px, (min-width: 900px) calc(50vw - 48px), calc(100vw - 40px)', // .split .photo
};
// .gallery cells are square, so a landscape photo (object-fit: cover) is drawn wider than its cell.
const gallerySizes = f => {
  const k = Math.max(1, IMG[f][0] / IMG[f][1]);
  const x = v => (k === 1 ? v : `calc((${v.replace(/^calc\((.*)\)$/, '$1')}) * ${k.toFixed(3)})`);
  return `(min-width: 1160px) ${Math.ceil(273 * k)}px, (min-width: 800px) ${x('calc(25vw - 18px)')}, ${x('calc(50vw - 25px)')}`;
};
// <picture> with AVIF and WebP sources and the JPEG as fallback. lcp: the hero image (fetched early, not lazy).
const pic = (f, alt, sizes, lcp = false) => `<picture><source type="image/avif" srcset="${srcset(f, 'avif')}" sizes="${sizes}"><source type="image/webp" srcset="${srcset(f, 'webp')}" sizes="${sizes}"><img src="/images/${f}" alt="${alt}" ${dims(f)} ${lcp ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}></picture>`;
const heroPic = f => pic(f, '', SIZES.hero, true);

const icon = {
  phone: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>',
  wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3z"/></svg>',
  waLogo: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.47-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.59-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.42.25-.69.25-1.29.18-1.41-.08-.13-.28-.2-.57-.35m-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>',
  tick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
};
const tick = `<span class="tick">${icon.tick}</span>`;

// Google Business Profile. Update rating/count from the profile now and then (last checked 2026-12-14).
const GBP = 'https://g.page/r/CYRQVM-MCtgoEBM';
const REVIEWS = {
  rating: '4.9',
  count: 133,
  url: GBP,                 // opens the profile on Google, where all reviews are listed
  write: GBP + '/review',   // opens Google's "write a review" box
  // Real Google reviews only, copied word for word, newest first: [first name + initial, review text, month posted].
  // Paragraph breaks are written as \n\n inside the text. The first 6 are shown. Dates were converted from Google's "x weeks/months ago" on 2026-12-14.
  items: [
    ["Jess", "Amazing experience, got to me in 20 minutes! A really lovely guy as well - thank you!!", "Nov 2026"],
    ["Newbay Security", "Absolutely brilliant can't praise these guys enough. Stuck on the side of the M1 turned up within 40mins as promised and got us on our way. Really nice guys highly recommended 👍🏻", "Nov 2026"],
    ["Richard G.", "I had a nightmare morning popping my tyre at work, he came out within the hour changed my tyre, really saved the day. Price was fair. I'm very happy with the service.", "Oct 2026"],
    ["Lou G.", "Brilliant service yesterday and will definitely be using this company again. Received a WhatsApp after making an initial enquiry about replacing a tyre and my appointment was booked for later in the day. Really convenient as the work was done at home. Professional, friendly and a great price so I'm more than happy to recommend - thankyou 😊", "Sep 2026"],
    ["Lauren", "Amazing service! Contacted them first thing this morning due to a really flat tyre with not being able to drive it at all, had an instant response and got me booked in today! Managed to squeeze me in earlier than planned and messaged to ask if this was okay! Amazing!\n\nOn arrival to my house, very friendly, replaced my tire with a brand new one within 10 minutes, showed me the damage. Also send me a receipt! Amazing service! Will definitely use again!", "May 2026"],
    ["Ayesha S.", "Absolutely brilliant service. Had a flat tyre on the way to work and the gentleman arrived so quick fitted a new tyre, and balanced it in under an hour. I was back on the road in no time. Friendly and efficient and very helpful Highly recommend!", "Apr 2026"],
    ["Fifi N.", "Highly recommend Mobile Tyre Runner!\n\nI never write a review to be honest, but the experience of tyre rescue from Mobile Tyre Runner worth me to write the 1st review on Google.\n\nReached them thru phone, confirmed type size in what’s app, they promised to arrive in 40 mins, and finally they arrived in 20mins.\n\nWe all know how devastated it is when you got a complete flat tyre in middle of the road.  Especially when you are with kids.\nIt’s so thankful to have them, kind and helpful staff, very responsive, efficient & reliable service to fit a new tyre for me!\n\nBig thank you to your team!", "Dec 2025"],
  ],
};
const escHtml = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const star = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z"/></svg>';
const stars = `<span class="stars">${star.repeat(5)}</span>`;
const gLogo = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.8h3.6c2.1-1.9 3.3-4.8 3.3-8.1z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.9A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7H2.1a11 11 0 0 0 0 10z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4z"/></svg>';
const reviewsSection = ({ alt = false } = {}) => `<section class="section${alt ? ' section-alt' : ''} reviews" id="reviews">
  <div class="container">
    <div class="reviews-head">
      <div class="section-head">
        <p class="kicker">Google reviews</p>
        <h2>What our customers say</h2>
        <p class="lead">Real reviews from drivers we’ve helped at the roadside, at home and at work.</p>
      </div>
      <a class="rating-badge" href="${REVIEWS.url}" target="_blank" rel="noopener">
        <span class="g">${gLogo}</span>
        <span><strong>${REVIEWS.rating}</strong> ${stars}<small>${REVIEWS.count}+ Google reviews</small></span>
      </a>
    </div>${REVIEWS.items.length ? `
    <div class="grid grid-3 review-grid">${REVIEWS.items.slice(0, 6).map(([name, text, when]) => `
      <figure class="review-card">
        <div class="review-top">${stars}<span class="g">${gLogo}</span></div>
        <blockquote class="review-text">${text.split('\n\n').map(para => `<p>${escHtml(para).replace(/\n/g, '<br>')}</p>`).join('')}</blockquote>
        <button class="review-more" type="button" aria-expanded="false" hidden>Read more</button>
        <figcaption><strong>${escHtml(name)}</strong>${when ? ` · ${when}` : ''}<span class="review-src">on Google</span></figcaption>
      </figure>`).join('')}
    </div>` : ''}
    <div class="btn-row reviews-btns">
      <a class="btn btn-dark" href="${REVIEWS.url}" target="_blank" rel="noopener">${stars} See all ${REVIEWS.count}+ reviews on Google</a>
      <a class="btn btn-outline" href="${REVIEWS.write}" target="_blank" rel="noopener">Leave us a review</a>
    </div>
  </div>
</section>
`;
const callBtn = (cls = '') => `<a class="btn btn-call ${cls}" href="${TEL}">${icon.phone} Call ${PHONE}</a>`;
const waBtn = (cls = '') => `<a class="btn btn-wa ${cls}" href="${WA}">${icon.wa} WhatsApp us</a>`;

/* ------------------------------------------------------------------ data */

const services = [
  {
    slug: 'emergency-tyre-fitting',
    nav: 'Emergency Tyre Fitting',
    name: '24 Hour Emergency Tyre Fitting',
    short: 'Flat tyre, puncture or blowout, day or night? Our 24 hour emergency mobile tyre fitters come to you and get you moving again.',
    img: 'night-call-out.jpg',
    alt: '24 hour emergency tyre fitting call-out at night, Mobile Tyre Runner van headlights on beside a 4x4',
    title: '24 Hour Emergency Tyre Fitting Near You | Mobile Tyre Runner',
    desc: '24 hour emergency tyre fitting near you in Nottinghamshire & Lincolnshire. Flat tyre, puncture or blowout? Mobile fitters with you in 30–45 mins. Call now.',
    keywords: ['emergency tyre fitting', '24 hour emergency tyre fitting', 'emergency tyre fitting near me', 'emergency mobile tyre fitting', '24 hour mobile tyre fitting', 'emergency tyre replacement', 'emergency puncture repair', 'emergency tyre change', 'emergency call out tyre fitter', 'emergency tyre fitting Nottingham', 'emergency tyre fitting Lincoln'],
    h1: '24 hour emergency tyre fitting near you',
    intro: 'Flat tyre, puncture or blowout in the middle of the night? Our emergency mobile tyre fitters come to your exact location across Nottinghamshire and Lincolnshire, usually within 30–45 minutes, and fit a new tyre at the roadside, at home or at work.',
    what: [
      'Emergency tyre replacement, supplied and fitted where you are',
      'Emergency puncture repair to BS AU 159 when the tyre is safe to repair',
      'Blowouts, sidewall damage, slow punctures and flat tyres',
      'Locking wheel nut removal if the key is lost or broken',
      'Cars, 4x4s, SUVs and light vans, all common tyre sizes and brands',
      'Price agreed over the phone before we set off',
    ],
    types: [
      ['roadside-mercedes.jpg', 'Emergency tyre replacement on a Mercedes at the roadside', 'Emergency tyre replacement', 'Blowout, sidewall damage or a tyre torn up by a pothole at 2am? We bring a new tyre and fit it where the car is, 24 hours a day.', '/services/roadside-tyre-fitting', 'Roadside tyre fitting'],
      ['kerbside-wheel-off.jpg', 'Wheel removed at the kerbside for an emergency puncture repair', 'Emergency puncture repair', 'If the puncture is in the repairable part of the tread, we repair it on the spot to British Standard BS AU 159 instead of selling you a new tyre.', '/services/puncture-repair', 'Puncture repair'],
      ['home-driveway-kia.jpg', 'Emergency tyre fitting on a home driveway', 'Emergency tyres at home or work', 'Woken up to a flat on the driveway, or found one in the work car park? We fit your emergency tyre where the car is parked.', '/services/home-work-tyre-fitting', 'Tyre fitting at home or work'],
    ],
    why: [
      ['Genuinely 24 hours a day.', 'Our emergency tyre line is answered day and night, including weekends and bank holidays.'],
      ['Fast response.', 'We aim to reach you within 30–45 minutes and give you an honest arrival time when you call.'],
      ['Price agreed upfront.', 'You get a clear quote for the tyre and fitting over the phone before the van leaves. No call-out surprises.'],
      ['Tyres on the van.', 'We carry quality budget, mid-range and premium tyres in the most popular sizes for cars, SUVs and vans.'],
      ['Fully equipped mobile fitters.', 'Experienced technicians with the jacks, tools and equipment to fit tyres safely at the roadside.'],
      ['Local to you.', 'A Nottingham-based company covering Nottinghamshire and Lincolnshire, not a national call centre.'],
    ],
    seo: [
      ['What is emergency tyre fitting?', [
        'Emergency tyre fitting is a mobile service that brings a replacement tyre, and the tools to fit it, to wherever your vehicle has stopped. Instead of waiting for a tow truck or driving on a damaged tyre to a garage, a mobile tyre fitter comes to you, removes the damaged tyre and fits a new one on the spot, or repairs the puncture if it is safe to do so.',
        'Mobile Tyre Runner offers 24 hour emergency tyre fitting across Nottinghamshire and Lincolnshire, 7 days a week. Whether it is a blowout on the A1, a puncture on the M1, or a flat tyre on your driveway first thing in the morning, our emergency call-out tyre fitters come to you.',
      ]],
      ['Emergency tyre fitting near me, wherever you are', [
        'Our vans cover <a href="/areas/nottinghamshire">Nottinghamshire</a> and <a href="/areas/lincolnshire">Lincolnshire</a>, including <a href="/areas/nottingham">Nottingham</a>, <a href="/areas/west-bridgford">West Bridgford</a>, <a href="/areas/beeston">Beeston</a>, <a href="/areas/arnold">Arnold</a>, <a href="/areas/hucknall">Hucknall</a>, <a href="/areas/mansfield">Mansfield</a>, <a href="/areas/newark">Newark</a>, <a href="/areas/worksop">Worksop</a>, <a href="/areas/lincoln">Lincoln</a>, <a href="/areas/grantham">Grantham</a> and <a href="/areas/boston">Boston</a>. We regularly attend emergency tyre call-outs on the M1, A1, A46, A52 and A17.',
        'When you search for “emergency tyre fitting near me”, you want someone who is actually nearby. We are a local company based in Nottingham, so we can give you an honest arrival time, usually 30–45 minutes, rather than passing your job to a national network.',
      ]],
      ['When to call an emergency tyre fitter', [
        'Call us straight away if you have a blowout, a flat tyre, a tyre that keeps losing pressure, visible damage such as a bulge, cut or exposed cord, or a nail or screw in the tread. Driving on a flat or badly damaged tyre is dangerous and can ruin the wheel, and in the UK a tyre with a cut, lump or bulge, or tread below 1.6mm, is illegal to use on the road.',
        'If your car has a space-saver spare, it is only meant for short, slow journeys. Our emergency tyre replacement service fits a proper tyre so you can carry on as normal.',
      ]],
      ['Emergency call-out or booked fitting?', [
        'If you are stuck now, with a flat, a blowout or a tyre you can’t drive on, call us and treat it as an emergency: we send the nearest van straight away, whatever the time. That covers the roadside, a car park or your own street. Our <a href="/services/roadside-tyre-fitting">roadside tyre fitting</a> page explains how we change a tyre where the car has stopped.',
        'If the car is parked safely and the tyre can wait a few hours, for example tread worn close to the 1.6mm limit or a slow puncture you have spotted on the drive, you can book a time instead and we fit the tyre <a href="/services/home-work-tyre-fitting">at home or at work</a>. If a nail or screw is in the tread, ask about <a href="/services/puncture-repair">puncture repair</a> first; it is often cheaper than a new tyre. Lost the locking wheel nut key? Tell us when you call, so we bring the tools for <a href="/services/locking-wheel-nut-removal">locking wheel nut removal</a>.',
      ]],
    ],
    steps: [
      ['Call or WhatsApp us', 'Tell us where you are (postcode, road name, junction or a WhatsApp location pin), your car and your tyre size. A photo of the tyre helps.'],
      ['Get a fixed price and ETA', 'We confirm the price and an honest arrival time over the phone, then dispatch the nearest van. We aim to be with you in 30–45 minutes.'],
      ['We fix it where you are', 'We repair the puncture or fit a new tyre on the spot, set the pressures and torque the wheel nuts. Pay by card when the job’s done.'],
    ],
    faqs: [
      ['Can I get an emergency tyre fitted 24 hours a day?', 'Yes. Our emergency tyre fitting service runs 24 hours a day, 7 days a week, including weekends and bank holidays. Call any time and we’ll send the nearest available mobile tyre fitter.'],
      ['How quickly can an emergency tyre fitter reach me?', 'We aim to be with you within 30–45 minutes. The exact time depends on where you are, traffic and the tyre size you need, and we’ll give you an honest estimate when you call.'],
      ['How much does emergency tyre fitting cost?', 'It depends on your tyre size, the brand you choose and the job. We give you a price over the phone before we set off, so you know the cost before we arrive.'],
      ['Do you carry emergency tyres in my size?', 'Our van carries the most popular car, SUV and van sizes in budget, mid-range and premium brands. Give us the size on the tyre sidewall (e.g. 205/55 R16) and we’ll confirm straight away. For less common sizes we’ll source one as quickly as we can.'],
      ['Can you repair the puncture instead of replacing the tyre?', 'Often, yes. If the damage is in the central part of the tread and the tyre is otherwise sound, we repair it to BS AU 159. Damage to the sidewall or shoulder, or a tyre that has been driven on flat, needs replacing.'],
      ['What should I do if I get a flat tyre on the motorway?', 'Don’t try to change a tyre on the hard shoulder or in a live lane. If you can, leave at the next exit or pull into services. If you can’t, get out on the side away from traffic, stand behind the barrier and follow National Highways’ advice. Once you’re somewhere safe, call us and we’ll come to you.'],
      ['Do you offer emergency tyre fitting in Nottingham and Lincoln?', 'Yes. We provide 24 hour emergency tyre fitting across Nottingham, Lincoln and the whole of Nottinghamshire and Lincolnshire, including Mansfield, Newark, Worksop, West Bridgford, Grantham and Boston.'],
      ['What details do I need when I call?', 'Your location (postcode, road name, junction or a WhatsApp location pin), your tyre size or car make and model, and whether you have your locking wheel nut key.'],
    ],
    extraImg: 'roadside-tyre-change.jpg',
    extraAlt: 'Emergency roadside tyre change with the Mobile Tyre Runner van parked beside the car',
  },
  {
    slug: 'roadside-tyre-fitting',
    nav: 'Roadside Tyre Fitting',
    name: 'Roadside Tyre Change, Supply & Fitting',
    short: 'Flat, blown or damaged tyre? We bring a new tyre to the roadside and fit it there and then, 24 hours a day.',
    img: 'roadside-tyre-change.jpg',
    alt: 'Mobile Tyre Runner van parked beside a car having a tyre changed on a residential road',
    title: '24 Hour Roadside Tyre Fitting | Mobile Tyre Runner',
    desc: 'Emergency roadside tyre change, supply and fitting across Nottinghamshire and Lincolnshire. 24/7, we aim to reach you in 30–45 minutes.',
    h1: 'Roadside tyre change, supply & fitting',
    intro: 'A flat or blown tyre never happens at a good time. Call us and we’ll bring the right tyre to wherever you’re stuck, fit it on the spot and get you moving again, day or night.',
    what: [
      'New tyres supplied and fitted at the roadside',
      'All common brands and sizes, from budget to premium',
      'Old tyre removed and taken away',
      'Wheel refitted and nuts torqued to spec',
      'Tyre pressures set before you drive off',
    ],
    steps: [
      ['Call or WhatsApp us', 'Tell us where you are, your car and your tyre size (it’s printed on the side of the tyre, e.g. 205/55 R16). A photo on WhatsApp works too.'],
      ['Get a free quote and ETA', 'We give you a price for the tyre and fitting over the phone, plus an honest arrival time. We aim to be with you in 30–45 minutes.'],
      ['We fit it where you are', 'Our fitted-out van carries the tools to change the tyre by the roadside. Pay by card when the job’s done.'],
    ],
    faqs: [
      ['Is it safe to wait by the road?', 'If you’re on a motorway or fast road, get out of the car on the side away from traffic, stand behind the barrier and put your hazard lights on. Tell us exactly where you are (junction number, marker post or what3words) and we’ll come to you.'],
      ['Do you carry tyres in the van?', 'We carry quality tyres in all popular sizes. If your size is less common, we’ll tell you when you call and source it as quickly as we can.'],
      ['Can I use my spare instead?', 'If you have a space-saver spare, it’s only meant for short, slow journeys. We can fit a proper replacement so you don’t have to drive on it.'],
    ],
    extraImg: 'car-park-tesla.jpg',
    extraAlt: 'Mobile Tyre Runner van with its hi-vis rear chevrons beside a Tesla in a car park',
  },
  {
    slug: 'puncture-repair',
    nav: 'Puncture Repair',
    name: 'Roadside Puncture Repair',
    short: 'Picked up a nail or screw? If the tyre can be safely repaired, we’ll fix it where you are. If not, we’ll replace it.',
    img: 'kerbside-wheel-off.jpg',
    alt: 'Car jacked up at the kerb with its wheel removed for a puncture repair, Mobile Tyre Runner van behind',
    title: 'Mobile Puncture Repair, 24/7 | Mobile Tyre Runner',
    desc: 'Mobile puncture repair at the roadside, at home or at work across Nottinghamshire and Lincolnshire. Repairs to BS AU 159. Call for a free quote.',
    h1: 'Mobile puncture repair',
    intro: 'Slow puncture, nail in the tread, tyre going down overnight? We’ll come to you, check the damage and repair it properly if it’s safe to do so. No need to drive on a flat to a garage.',
    what: [
      'Tyre removed from the rim and inspected inside and out',
      'Safe punctures repaired properly, not just plugged from outside',
      'Honest advice if the tyre can’t be repaired',
      'Replacement tyre supplied and fitted if needed',
      'Pressures checked and set before we leave',
    ],
    steps: [
      ['Send us the details', 'Call or WhatsApp a photo of the puncture and tell us where the car is.'],
      ['We inspect the tyre', 'Not every puncture can be repaired. We check where the damage is and whether the tyre has been driven on flat.'],
      ['Repair or replace', 'If it’s safe, we repair it. If it isn’t, we explain why and can fit a new tyre there and then.'],
    ],
    faqs: [
      ['Can every puncture be repaired?', 'No. The British Standard for car tyre repairs (BS AU 159) only allows repairs in the central part of the tread, and only for damage below a certain size. Punctures near the sidewall, large cuts, or tyres that have been driven on flat usually need replacing. We’ll always tell you straight.'],
      ['I’ve got a slow puncture. Is it OK to drive?', 'Driving on an under-inflated tyre can damage it beyond repair and affects braking and handling. It’s better to call us out to where the car is than to drive it.'],
      ['Can you repair run-flat tyres?', 'Tyre makers’ rules on repairing run-flats vary. Call us with the make and size and we’ll advise.'],
    ],
    extraImg: 'roadside-mercedes.jpg',
    extraAlt: 'Mercedes on a trolley jack at the roadside with a wheel removed, Mobile Tyre Runner van parked behind',
  },
  {
    slug: 'home-work-tyre-fitting',
    nav: 'Tyre Fitting at Home or Work',
    name: 'Tyre Fitting at Home or Work',
    short: 'Skip the garage waiting room. We fit new tyres on your driveway or in your work car park while you get on with your day.',
    img: 'home-driveway-kia.jpg',
    alt: 'Mobile Tyre Runner van on a home driveway next to a red Kia having its tyre changed',
    title: 'Mobile Tyre Fitting at Home or Work | Mobile Tyre Runner',
    desc: 'New tyres fitted on your driveway or at your workplace across Nottinghamshire and Lincolnshire. All brands and sizes. Call for a free quote.',
    h1: 'Tyre fitting at home or at work',
    intro: 'Tyres worn down to the legal limit, or a warning light that won’t go away? Book us to come to your home or workplace and fit new tyres while the car is parked. No trip to the garage, no waiting around.',
    what: [
      'Fitting on your driveway, outside your house or in a work car park',
      'All brands and sizes, from budget to premium',
      'One tyre or a full set',
      'Old tyres taken away',
      'Book a time that suits you, including evenings and weekends',
    ],
    steps: [
      ['Tell us your tyre size', 'It’s on the tyre sidewall, e.g. 205/55 R16 91V. Or send a photo on WhatsApp and we’ll read it for you.'],
      ['Pick a time and place', 'Home, work or anywhere the car is safely parked. We confirm a price upfront.'],
      ['We fit, you carry on', 'We fit the tyres where the car is parked. Pay by card when we’re finished.'],
    ],
    faqs: [
      ['Do I need to be there?', 'Usually we’ll need the car keys (and the locking wheel nut key, if your car has one). Let us know how to reach you and we’ll arrange it.'],
      ['How much space do you need?', 'Enough room to park the van nearby and to jack the car up safely on firm, level ground. Most driveways and car parks are fine.'],
      ['What’s the legal minimum tread depth?', 'In the UK it’s 1.6mm across the central three-quarters of the tread, all the way round. Many drivers replace tyres at around 3mm because grip in the wet drops off as tyres wear.'],
    ],
    extraImg: 'workplace-car-park-bmw.jpg',
    extraAlt: 'BMW on a trolley jack in an office car park with the Mobile Tyre Runner van alongside',
  },
  {
    slug: 'locking-wheel-nut-removal',
    nav: 'Locking Wheel Nut Removal',
    name: 'Locking Wheel Nut Removal',
    short: 'Lost or broken your locking wheel nut key? We can remove locking nuts at the roadside or at home so the wheel can come off.',
    img: 'roadside-mercedes.jpg',
    alt: 'Wheel removed from a Mercedes at the roadside with tools on the ground',
    title: 'Locking Wheel Nut Removal, 24/7 | Mobile Tyre Runner',
    desc: 'Lost your locking wheel nut key? Mobile locking wheel nut removal at the roadside, home or work across Nottinghamshire and Lincolnshire.',
    h1: 'Locking wheel nut removal',
    intro: 'A flat tyre is bad enough. Finding the locking wheel nut key is missing, or the nut is damaged, means the wheel won’t come off at all. We can remove locking wheel nuts where the car is, then change or repair the tyre on the same visit.',
    what: [
      'Removal of locking wheel nuts when the key is lost or broken',
      'Damaged or rounded locking nuts',
      'Tyre change or puncture repair on the same visit',
      'Available 24 hours, at the roadside, at home or at work',
    ],
    steps: [
      ['Call us', 'Tell us the car make and model and whether the key is lost or the nut is damaged.'],
      ['We remove the nut', 'We use specialist removal tools to take the locking nut off.'],
      ['Sort the tyre', 'With the wheel free, we can repair or replace the tyre there and then.'],
    ],
    faqs: [
      ['Where is my locking wheel nut key usually kept?', 'Check the glovebox, the boot floor near the spare wheel or jack, the side pockets of the boot and the door pockets. Some owners keep it in the car’s handbook wallet.'],
      ['Will removing it damage my wheel?', 'We take care to protect the alloy. Tell us if the wheels are special or high-value so we can plan the job.'],
      ['What should I use afterwards?', 'Once the locking nut is off, a standard wheel bolt can go in its place, or you can buy a new set of locking nuts with a new key.'],
    ],
    extraImg: 'kerbside-wheel-off.jpg',
    extraAlt: 'Car at the kerb with its front wheel removed and a trolley jack underneath',
  },
];

const areas = [
  {
    slug: 'nottinghamshire', name: 'Nottinghamshire', town: 'Nottingham',
    towns: ['Nottingham', 'West Bridgford', 'Beeston', 'Arnold', 'Carlton', 'Hucknall', 'Mansfield', 'Sutton-in-Ashfield', 'Newark', 'Worksop', 'Retford', 'Southwell'],
    roads: 'the M1 (junctions 25–28), the A52, A46, A60, A610 and A614, and the A1 past Newark',
    blurb: 'From Nottingham city centre and West Bridgford to Mansfield, Newark and Worksop.',
    intro: [
      'Nottinghamshire is our home county. Mobile Tyre Runner is registered in Nottingham (NG8), so the city and its suburbs, from Beeston and West Bridgford to Arnold, Hucknall and Carlton, are the quickest places for our van to reach. We also cover the rest of the county: Mansfield and Ashfield, Newark and Sherwood, Bassetlaw in the north around Worksop and Retford, and the Rushcliffe towns and villages south of the Trent.',
      'The county’s main roads shape a lot of our work. The M1 runs down the western side past junctions 25 to 28, the A1 crosses the east of the county past Newark, and the A46, A52, A60 and A614 link the towns in between. Whether you have a blowout on one of those roads, a slow puncture on the driveway or tyres to replace at work, we bring the tyre and the tools to wherever the car is.',
    ],
    img: 'van-and-citroen.jpg', alt: 'Mobile Tyre Runner van next to a car on a trolley jack in a car park in Nottingham',
  },
  {
    slug: 'lincolnshire', name: 'Lincolnshire', town: 'Lincoln',
    towns: ['Lincoln', 'Grantham', 'Sleaford', 'Gainsborough', 'Boston', 'Spalding', 'Stamford', 'Market Rasen', 'Louth'],
    roads: 'the A1, A15, A17, A46, A52 and A57',
    blurb: 'Lincoln, Grantham, Sleaford, Gainsborough and the surrounding area.',
    intro: [
      'Lincolnshire is a big, mostly rural county, and we cover it from our Nottingham base: Lincoln and the villages around it, Gainsborough to the north-west, Grantham and Stamford on the A1, Sleaford, and Boston and Spalding out in the Fens, as far as Market Rasen and Louth.',
      'Distances are longer here than in Nottinghamshire, so when you call we’ll tell you honestly how long we’ll be before we set off. We help drivers on the A1 past Grantham, the A46 between Newark and Lincoln and the A17 across to Sleaford and Boston, where a flat tyre can leave you a long way from the nearest garage. We also fit tyres on driveways, farm yards and work car parks.',
    ],
    img: 'roadside-tyre-change.jpg', alt: 'Mobile Tyre Runner van at a roadside job with a spare wheel on the ground',
  },
];

// Town landing pages. Each has its own local copy, roads, neighbourhoods and FAQs (not templated doorway pages).
const towns = [
  {
    slug: 'nottingham', name: 'Nottingham', county: 'nottinghamshire', pc: ['NG1', 'NG2', 'NG3', 'NG4', 'NG5', 'NG6', 'NG7', 'NG8', 'NG9', 'NG11'],
    img: 'van-and-citroen.jpg', alt: 'Mobile Tyre Runner van beside a car on a trolley jack in a Nottingham car park',
    desc: '24 hour mobile tyre fitting and puncture repair in Nottingham. Roadside, home or work across NG1–NG9 and NG11. Call 07923 141938 for a free quote.',
    lead: 'Flat tyre on the ring road, a nail in your tyre on the driveway, or a blowout outside work? Our Nottingham-based van comes to you, day or night.',
    intro: [
      'Mobile Tyre Runner is a Nottingham company, registered in the city, so Nottingham is our home patch. We cover the whole city, from the centre and Lenton out to Clifton, Bulwell, Wollaton and Mapperley, plus the suburbs just over the boundary.',
      'Most Nottingham call-outs are punctures picked up on the way to work, tyres damaged on city kerbs and potholes, and cars stuck in residential streets or office car parks with a flat. We bring the tyre and the tools, fit it where the car is, and you pay by card when the job is done.',
    ],
    places: ['City Centre', 'Lenton', 'Radford', 'Hyson Green', 'Sherwood', 'Mapperley', 'St Ann’s', 'Sneinton', 'The Meadows', 'Clifton', 'Wollaton', 'Bilborough', 'Aspley', 'Bulwell', 'Basford', 'Bestwood'],
    roads: 'the A6514 ring road, the A52, A60, A610, A611 and A453, and M1 junctions 24–26',
    faqs: [
      ['Can you fit a tyre in a Nottingham city-centre car park?', 'Usually, yes. Tell us which car park and which level the car is on. Some multi-storeys have height barriers, so we check access before we set off and, if the van can’t get in, we agree a safe place to do the job.'],
      ['Do you cover the ring road and the A52 near the QMC?', 'Yes. If you’re stuck on the A6514 ring road or the A52 near the Queen’s Medical Centre, pull in somewhere safe, put your hazards on and tell us the nearest junction or landmark.'],
    ],
    near: ['west-bridgford', 'mansfield', 'newark'],
  },
  {
    slug: 'west-bridgford', name: 'West Bridgford', county: 'nottinghamshire', pc: ['NG2', 'NG11', 'NG12'],
    img: 'van-driveway-home.jpg', alt: 'Mobile Tyre Runner van on a home driveway in West Bridgford next to a red hatchback',
    desc: 'Mobile tyre fitting in West Bridgford, Edwalton, Gamston and Ruddington. New tyres and puncture repair on your driveway or at work, 24/7. Call 07923 141938.',
    lead: 'Need new tyres or a puncture repaired in West Bridgford? We fit them on your driveway or outside work, so you don’t lose half a day at a garage.',
    intro: [
      'West Bridgford sits just south of the Trent, a few minutes from our Nottingham base. We cover the whole of Rushcliffe’s northern edge, from Lady Bay and Trent Bridge out to Edwalton, Gamston, Compton Acres and Ruddington.',
      'A lot of our West Bridgford work is booked fitting at home: tyres worn close to the legal limit, a slow puncture that keeps going down, or a set of four before winter. We fit them on the drive or at the kerb, take the old tyres away and set the pressures before we leave.',
    ],
    places: ['Lady Bay', 'Trent Bridge', 'Gamston', 'Edwalton', 'Compton Acres', 'Wilford', 'Ruddington', 'Tollerton', 'Radcliffe-on-Trent', 'Cotgrave'],
    roads: 'the A52, the A60 Loughborough Road, the A6011 Radcliffe Road and the A606 Melton Road',
    faqs: [
      ['My car is parked on the street, not a driveway. Is that OK?', 'Yes, as long as it’s parked legally on firm, level ground with a little room around the wheel we’re working on. Tell us the street and we’ll let you know if we see any problem.'],
      ['Can you fit tyres while I’m at work in West Bridgford?', 'Yes. Let us know where the car is parked and how to get the keys (and the locking wheel nut key, if you have one), and we’ll fit the tyres while you work.'],
    ],
    near: ['nottingham', 'newark', 'grantham'],
  },
  // Nottingham sub-locations (parent: 'nottingham'): breadcrumb and schema sit under the Nottingham page.
  {
    slug: 'beeston', name: 'Beeston', county: 'nottinghamshire', parent: 'nottingham', borough: 'Broxtowe', pc: ['NG7', 'NG9'],
    img: 'workplace-car-park-bmw.jpg', alt: 'Mobile tyre fitting in a workplace car park',
    desc: 'Mobile tyre fitting in Beeston, Chilwell, Attenborough and Toton. 24/7 roadside tyre change, puncture repair and fitting at home or work. Call 07923 141938.',
    lead: 'Flat tyre in Beeston, a puncture on the drive in Chilwell, or a blowout on the A52? We come to you with the tyre and the tools, 24 hours a day.',
    intro: [
      'Beeston is only a few miles from our base in the west of Nottingham, so it’s one of the quickest places for us to reach. We cover the whole town and the Broxtowe neighbourhoods around it, from Beeston Rylands and Attenborough to Chilwell, Toton and Bramcote.',
      'We come to car parks and driveways, whether you’ve found a flat at the end of a day at work or on the university campus, or you have a slow puncture at home. We also help drivers stuck on the A52 and on the roads out to M1 junction 25.',
    ],
    places: ['Beeston town centre', 'Beeston Rylands', 'Chilwell', 'Attenborough', 'Toton', 'Bramcote', 'Lenton Abbey', 'Dunkirk', 'University Park'],
    roads: 'the A52 Brian Clough Way, the A6005 through Beeston, Chilwell and Toton, and M1 junction 25',
    faqs: [
      ['Can you fit a tyre at the university or a Beeston workplace car park?', 'Yes. Tell us which car park and where the car is, and let us know about any barrier or permit system so we can get the van to it. If you can leave us the keys and the locking wheel nut key, you don’t need to wait with the car.'],
      ['Do you cover Chilwell, Toton and Attenborough?', 'Yes. Chilwell, Toton, Attenborough and Bramcote are all part of our Beeston area, along with the streets around the tram stops.'],
    ],
    near: ['stapleford', 'nottingham', 'west-bridgford'],
  },
  {
    slug: 'arnold', name: 'Arnold', county: 'nottinghamshire', parent: 'nottingham', borough: 'Gedling', pc: ['NG3', 'NG5', 'NG6', 'NG14'],
    img: 'home-driveway-kia.jpg', alt: 'Tyre being fitted on a home driveway by Mobile Tyre Runner',
    desc: 'Mobile tyre fitting in Arnold, Daybrook, Redhill and Woodthorpe. 24/7 puncture repair and new tyres at home, work or the roadside. Call 07923 141938.',
    lead: 'Puncture on the driveway in Arnold, or a flat on the A60 Mansfield Road? We come to you, day or night, and fit the tyre on the spot.',
    intro: [
      'We cover Arnold and the north side of Nottingham in Gedling borough, including Daybrook, Redhill, Woodthorpe, Arno Vale and Killisick, out to Bestwood Village and Calverton.',
      'We come to homes, to shop and work car parks around Front Street, and to drivers caught out on the A60 Mansfield Road or the A614 heading north. We give you a price and an honest arrival time before we set off.',
    ],
    places: ['Arnold town centre', 'Daybrook', 'Redhill', 'Woodthorpe', 'Arno Vale', 'Killisick', 'Mapperley Plains', 'Bestwood Village', 'Calverton'],
    roads: 'the A60 Mansfield Road, the A614 towards Ollerton and the B684 Mapperley Plains',
    faqs: [
      ['Can you come out to Calverton and Bestwood Village?', 'Yes. Calverton, Bestwood Village and the lanes between them and Arnold are all covered. If you’re on a country lane, pull in somewhere safe and send us a WhatsApp location pin.'],
      ['I’ve got a slow puncture on the drive in Arnold. Is it worth repairing?', 'Often, yes. If the nail or screw is in the central part of the tread and the tyre hasn’t been driven on flat, we can usually repair it to BS AU 159 on your driveway. If it can’t be repaired safely, we’ll tell you and can fit a new tyre there and then.'],
    ],
    near: ['carlton-gedling', 'hucknall', 'nottingham'],
  },
  {
    slug: 'hucknall', name: 'Hucknall', county: 'nottinghamshire', parent: 'nottingham', district: 'Ashfield District', pc: ['NG15', 'NG16'],
    img: 'roadside-mercedes.jpg', alt: 'Roadside tyre change with the wheel off and the Mobile Tyre Runner van behind',
    desc: 'Mobile tyre fitting in Hucknall, Linby, Papplewick and Bestwood. 24/7 roadside tyre change, puncture repair and fitting at home. Call 07923 141938.',
    lead: 'Flat tyre in Hucknall, on the A611 bypass or near M1 junction 27? We bring the tyre to you and fit it where you are, 24 hours a day.',
    intro: [
      'We cover Hucknall and the villages around it, including Butler’s Hill, Broomhill, Linby, Papplewick and Bestwood, up towards Annesley and across to Watnall. Hucknall is a short drive up the A611 from our base in the north-west of Nottingham.',
      'As well as fitting tyres on driveways and at work, we come out to drivers on the A611 Hucknall bypass and the A608 towards M1 junction 27. If you come back to a flat at the tram park and ride, we can sort that too.',
    ],
    places: ['Hucknall town centre', 'Butler’s Hill', 'Broomhill', 'Linby', 'Papplewick', 'Bestwood', 'Watnall', 'Annesley'],
    roads: 'the A611 Hucknall bypass, the A608 to M1 junction 27 and the roads around the tram terminus',
    faqs: [
      ['Can you help if I get a flat at the Hucknall tram park and ride?', 'Yes. Tell us roughly where in the car park the car is and the registration. If you can’t wait around, let us know and we’ll arrange a time to meet you back at the car.'],
      ['Do you cover M1 junction 27?', 'Yes. If you have a flat near junction 27, leave the motorway if you safely can and stop somewhere away from traffic. On the motorway itself, wait behind the barrier and follow National Highways’ advice. Once you’re somewhere safe, we’ll come to you.'],
      ['Do you cover Linby, Papplewick and Newstead?', 'Yes. Linby, Papplewick, Newstead and Annesley are all covered from the same number, day and night. If the car is on a country lane, pull in somewhere safe and send us a WhatsApp location pin.'],
    ],
    // Extra local section (rendered after the intro): real local geography only.
    local: [
      ['Around Hucknall', [
        'Hucknall is a market town in Ashfield District, about seven miles north of Nottingham city centre. It has a station on the Robin Hood Line and is the northern end of tram line 1, with a park and ride beside the station, so a lot of cars are left there during the day.',
        'The town centre is built around the Market Place and the Church of St Mary Magdalene, where Lord Byron is buried. Around it are residential areas such as Butler’s Hill and Broomhill, with Linby, Papplewick and Newstead to the north and Bestwood Country Park to the east.',
      ]],
      ['Tyre help in Hucknall, wherever the car is', [
        '<strong>At home.</strong> On the drive or the street outside, we can repair a puncture or fit new tyres while you get on with your day. See <a href="/services/home-work-tyre-fitting">tyre fitting at home or work</a>.',
        '<strong>On the road.</strong> If a tyre goes on the A611 bypass, the A608 or the M1 near junction 27, get somewhere safe first, then call. Our <a href="/services/emergency-tyre-fitting">24 hour emergency tyre fitting</a> covers Hucknall day and night.',
        '<strong>In a car park.</strong> At the tram park and ride, a supermarket or a work car park, tell us where the car is, the registration, and whether you can wait with it.',
        '<strong>Lost the locking wheel nut key?</strong> We can <a href="/services/locking-wheel-nut-removal">remove the locking nut</a> and sort the tyre on the same visit.',
      ]],
    ],
    near: ['arnold', 'nottingham', 'mansfield'],
  },
  {
    slug: 'carlton-gedling', name: 'Carlton & Gedling', members: [['Carlton', 'Carlton,_Nottinghamshire'], ['Gedling', 'Gedling']], county: 'nottinghamshire', parent: 'nottingham', borough: 'Gedling', pc: ['NG3', 'NG4', 'NG14'],
    img: 'kerbside-wheel-off.jpg', alt: 'Car at the kerb with a wheel off for a puncture repair',
    desc: 'Mobile tyre fitting in Carlton, Gedling, Netherfield, Colwick and Mapperley. 24/7 puncture repair and new tyres at home, work or roadside. Call 07923 141938.',
    lead: 'Flat tyre in Carlton, Gedling or Netherfield? A puncture in a Colwick car park? We come to you, 24 hours a day.',
    intro: [
      'We cover the east side of Nottingham in Gedling borough: Carlton, Gedling, Netherfield, Colwick and Mapperley, out to Burton Joyce, Lambley and Stoke Bardolph.',
      'This side of the city mixes busy work and shopping areas, such as Colwick and the retail parks at Netherfield, with quiet residential streets. We fit tyres in work and retail car parks, on driveways and at the roadside on the A612 and the Gedling Access Road.',
    ],
    places: ['Carlton', 'Gedling', 'Netherfield', 'Colwick', 'Mapperley', 'Westdale Lane', 'Burton Joyce', 'Lambley', 'Stoke Bardolph'],
    roads: 'the A612 through Colwick and Netherfield to Burton Joyce, the Gedling Access Road, Carlton Hill and the B684 Mapperley Plains',
    faqs: [
      ['Do you cover Netherfield and the Colwick industrial estate?', 'Yes. We fit tyres in work and retail car parks in Netherfield and Colwick. Tell us the business name or unit number and where the car is parked.'],
      ['Can you get to Burton Joyce and Lambley?', 'Yes. Burton Joyce, Lambley, Stoke Bardolph and the villages east of Gedling are all covered. Send us a WhatsApp location pin if the car is on a lane or in a field entrance.'],
    ],
    near: ['arnold', 'nottingham', 'west-bridgford'],
  },
  {
    slug: 'stapleford', name: 'Stapleford', county: 'nottinghamshire', parent: 'nottingham', borough: 'Broxtowe', pc: ['NG9'],
    img: 'roadside-tyre-change.jpg', alt: 'Roadside tyre change with the Mobile Tyre Runner van parked alongside',
    desc: 'Mobile tyre fitting in Stapleford, Bramcote and Trowell, near M1 junction 25 and the A52. 24/7 roadside tyre change and puncture repair. Call 07923 141938.',
    lead: 'Blowout near M1 junction 25, a flat by Bardills roundabout, or a puncture on the drive in Stapleford? We come to you, day or night.',
    intro: [
      'We cover Stapleford and the west of Broxtowe, including Bramcote, Bramcote Hills, Trowell and the edge of Toton, a short drive from our base in the west of Nottingham.',
      'Stapleford sits right next to M1 junction 25 and the A52 Brian Clough Way, so it’s a common place to pull off with a blowout or a puncture. We can meet you near the junction, off the A52 or by Bardills roundabout. We also fit tyres on driveways and in work car parks across the town.',
    ],
    places: ['Stapleford town centre', 'Bramcote', 'Bramcote Hills', 'Trowell', 'Toton', 'Trowell services (M1)'],
    roads: 'M1 junction 25 and the stretch past Trowell services, the A52 Brian Clough Way, the B6003 at Bardills roundabout and the A6007',
    faqs: [
      ['I’ve got a flat near M1 junction 25. What should I do?', 'Don’t try to change a tyre on the hard shoulder. Leave at the junction if you safely can and stop somewhere away from traffic, such as a side road or car park. If you can’t, get out on the side away from traffic, wait behind the barrier and follow National Highways’ advice. Once you’re safe, tell us where you are and we’ll come to you.'],
      ['Do you cover Trowell services?', 'Yes. If you’ve pulled into Trowell services on the M1 with a puncture or a damaged tyre, tell us which side of the motorway you’re on and where you’ve parked, and we’ll come to you.'],
    ],
    near: ['beeston', 'nottingham', 'hucknall'],
  },
  {
    slug: 'bulwell', name: 'Bulwell', county: 'nottinghamshire', parent: 'nottingham', cityDistrict: true, pc: ['NG5', 'NG6', 'NG8'],
    img: 'van-driveway-home.jpg', alt: 'Mobile Tyre Runner van on a home driveway next to a red hatchback',
    desc: 'Mobile tyre fitting in Bulwell, Top Valley, Rise Park and Cinderhill. 24/7 puncture repair and new tyres at home, work or roadside. Call 07923 141938.',
    lead: 'Flat tyre in Bulwell, Top Valley or Rise Park? We bring the tyre to your street, your work or the roadside, 24 hours a day.',
    intro: [
      'Bulwell is a market town in its own right and one of the biggest communities in the City of Nottingham. We cover all of it, from the town centre and Highbury Vale to Bulwell Hall, Snape Wood and Hempshill Vale, plus Top Valley and Rise Park.',
      'If your car is parked on the street with a flat, there’s no need to get it to a garage. We can repair or replace the tyre at the kerb, on the drive or in a work car park. We also come out to drivers on the A6002 and the roads towards M1 junction 26.',
    ],
    places: ['Bulwell town centre', 'Bulwell Forest', 'Bulwell Hall', 'Highbury Vale', 'Hempshill Vale', 'Snape Wood', 'Cinderhill', 'Top Valley', 'Rise Park'],
    roads: 'the A6002, the B682 through Bulwell, the A611 and the A610 to M1 junction 26',
    faqs: [
      ['Can you change a tyre on a terraced street in Bulwell?', 'Usually, yes. We need firm, level ground and enough room to work safely around the wheel. If the street is narrow or busy, send us a WhatsApp photo of where the car is parked and we’ll tell you if it needs moving a short way first.'],
      ['Do you cover Top Valley and Rise Park?', 'Yes. Top Valley, Rise Park, Bulwell Forest and Highbury Vale are all covered from the same number, day and night.'],
    ],
    near: ['hucknall', 'eastwood-kimberley', 'arnold', 'nottingham'],
  },
  {
    slug: 'clifton', name: 'Clifton', county: 'nottinghamshire', parent: 'nottingham', cityDistrict: true, pc: ['NG11'],
    img: 'night-call-out.jpg', alt: 'Evening tyre call-out with the van’s headlights on beside a 4x4',
    desc: 'Mobile tyre fitting in Clifton, Nottingham, Wilford and Gotham. 24/7 roadside tyre change on the A453, puncture repair and home fitting. Call 07923 141938.',
    lead: 'Puncture on the A453, or a flat outside the house in Clifton? We come to you south of the Trent, day or night.',
    intro: [
      'We cover the whole of Clifton, from the main estate and Clifton Village to Clifton Grove and Silverdale, along with Wilford and the villages to the south such as Barton in Fabis and Gotham.',
      'The A453 is the main road between Nottingham and the M1 to the south, so a puncture here can leave you stuck on a fast dual carriageway. Get somewhere safe, tell us where you are and we’ll bring the tyre to you. We also fit tyres at home, at work and for students and staff at the Clifton campus.',
    ],
    places: ['Clifton estate', 'Clifton Village', 'Clifton Grove', 'Silverdale', 'Wilford', 'Barton in Fabis', 'Gotham'],
    roads: 'the A453 between Nottingham and M1 junction 24, and the A52 at Clifton Bridge',
    faqs: [
      ['What should I do if I get a flat on the A453?', 'Leave the dual carriageway at the next junction if you safely can. If you have to stop, put your hazard lights on, get everyone out on the side away from traffic and wait well clear of the road. If you’re in danger, call 999. Once you’re safe, send us a WhatsApp location pin and say which direction you were heading.'],
      ['Can you come to the Clifton park and ride or the university campus?', 'Yes, as long as the site allows us in and there’s safe, level space around the car. Tell us which car park you’re in and whether there’s a barrier or permit system.'],
    ],
    near: ['west-bridgford', 'beeston', 'wollaton', 'nottingham'],
  },
  {
    slug: 'wollaton', name: 'Wollaton', county: 'nottinghamshire', parent: 'nottingham', cityDistrict: true, pc: ['NG8', 'NG9'],
    img: 'home-driveway-kia.jpg', alt: 'Mobile Tyre Runner van on a home driveway next to a red Kia having its tyre changed',
    desc: 'Mobile tyre fitting in Wollaton, Wollaton Vale and Bilborough. 24/7 puncture repair and new tyres on your drive, at work or roadside. Call 07923 141938.',
    lead: 'Need new tyres or a puncture repaired in Wollaton? We’re based in NG8 too, and we’ll fit them on your drive at a time that suits you, or come straight out in an emergency.',
    intro: [
      'Wollaton shares the NG8 postcode with our registered office, so this is as local as it gets for us. We cover Wollaton Village, Wollaton Park and Wollaton Vale, and neighbouring Bilborough, Strelley and Lenton Abbey.',
      'Home fitting works well here: leave the car on the drive, tell us the tyre size and carry on with your day while we fit one tyre or a full set. If you’re out and about, we also cover the ring road, Derby Road and the area around the Queen’s Medical Centre.',
    ],
    places: ['Wollaton Village', 'Wollaton Park', 'Wollaton Vale', 'Bilborough', 'Strelley', 'Lenton Abbey'],
    roads: 'the A609 through Wollaton, the A6514 ring road, the A52 Derby Road and the A6002',
    faqs: [
      ['Can you fit a full set of tyres on my drive in Wollaton?', 'Yes. Send us the size from the tyre sidewall (or a photo on WhatsApp) and tell us if you want budget, mid-range or premium. We agree a price and a time, fit all four on the drive and take the old tyres away.'],
      ['I’ve come back to a flat at the QMC. Can you help?', 'Yes, if we can get to the car. Hospital car parks can have height limits and tight spaces, so tell us which car park and level you’re on. If the van can’t get in, we’ll agree a safe way to do the job before we set off.'],
    ],
    near: ['beeston', 'stapleford', 'bulwell', 'nottingham'],
  },
  {
    slug: 'bingham', name: 'Bingham', county: 'nottinghamshire', parent: 'nottingham', borough: 'Rushcliffe', pc: ['NG13'],
    img: 'car-park-tesla.jpg', alt: 'Mobile Tyre Runner van with its hi-vis rear chevrons beside a Tesla in a car park',
    desc: 'Mobile tyre fitting in Bingham, East Bridgford, Aslockton and Whatton. 24/7 roadside help on the A46 and A52, plus home fitting. Call 07923 141938.',
    lead: 'Flat tyre in Bingham, or a blowout on the A46 or A52? We come out to the town, the villages and the roadside, 24 hours a day.',
    intro: [
      'Bingham is a market town in Rushcliffe, about 11 miles east of Nottingham. We cover the town and the Vale of Belvoir villages around it, including East Bridgford, Newton, Aslockton, Whatton, Orston and Langar.',
      'The town sits by the junction of two busy roads: the A46 between Leicester and Newark, and the A52 between Nottingham and Grantham. If a tyre goes on either, we bring the replacement to you. In the villages, we can fit tyres on your drive and save you the trip into town.',
    ],
    places: ['Bingham town centre', 'East Bridgford', 'Newton', 'Saxondale', 'Scarrington', 'Aslockton', 'Whatton', 'Orston', 'Langar'],
    roads: 'the A46 between Leicester and Newark, and the A52 between Nottingham and Grantham',
    faqs: [
      ['How do I tell you where I am on the A46 or A52?', 'A WhatsApp location pin is best. If you have no signal for that, tell us the road, the direction you were travelling and the last junction or village sign you passed. Wait well away from the traffic while we’re on our way.'],
      ['Do you come out to the villages around Bingham?', 'Yes. East Bridgford, Aslockton, Whatton, Orston, Langar and the villages in between are covered. It’s a little further from our base than the city, so we’ll give you a realistic arrival time when you call.'],
    ],
    near: ['west-bridgford', 'carlton-gedling', 'newark', 'grantham'],
  },
  {
    slug: 'eastwood-kimberley', name: 'Eastwood & Kimberley', county: 'nottinghamshire', parent: 'nottingham', borough: 'Broxtowe', pc: ['NG16'],
    members: [['Eastwood', 'Eastwood,_Nottinghamshire'], ['Kimberley', 'Kimberley,_Nottinghamshire']],
    title: 'Mobile Tyres Eastwood & Kimberley, 24/7 | Mobile Tyre Runner',
    img: 'van-and-citroen.jpg', alt: 'Mobile Tyre Runner van next to a car on a trolley jack in a car park',
    desc: 'Mobile tyre fitting in Eastwood, Kimberley, Giltbrook and Nuthall, by the A610 and M1 junction 26. 24/7 tyre change and puncture repair. Call 07923 141938.',
    lead: 'Flat tyre in Eastwood or Kimberley, on the A610 or near M1 junction 26? We bring the tyre and the tools to you, day or night.',
    intro: [
      'We cover Eastwood, Kimberley and the places between and around them, including Giltbrook, Newthorpe, Awsworth, Nuthall, Watnall and Brinsley, on the north-west side of Nottingham.',
      'The A610 links both towns with Nottingham and M1 junction 26, so it’s a quick run out for our van. We can meet you at the roadside, at home, at work or in a shopping car park such as the retail park at Giltbrook, and repair or replace the tyre there.',
    ],
    places: ['Eastwood', 'Kimberley', 'Giltbrook', 'Newthorpe', 'Awsworth', 'Nuthall', 'Watnall', 'Greasley', 'Brinsley'],
    roads: 'the A610, the A608 through Eastwood, the B600 and M1 junction 26',
    faqs: [
      ['I’ve got a flat at Giltbrook Retail Park. Can you fix it there?', 'Yes, if the car is somewhere we can work safely. Tell us which shop you’re parked near and your registration. Car parks can have time limits, so let the store know you’re waiting for a tyre fitter.'],
      ['Can you help near M1 junction 26?', 'Yes. Leave the motorway at the junction if you safely can and stop away from the traffic. If you’re stuck on the motorway itself, get behind the barrier and follow National Highways’ advice first. Once you’re somewhere safe, we’ll come to you.'],
    ],
    near: ['bulwell', 'hucknall', 'stapleford', 'nottingham'],
  },
  {
    slug: 'ruddington', name: 'Ruddington', county: 'nottinghamshire', parent: 'nottingham', borough: 'Rushcliffe', pc: ['NG11'],
    img: 'van-driveway-home.jpg', alt: 'Mobile Tyre Runner van on a home driveway next to a red hatchback',
    desc: 'Mobile tyre fitting in Ruddington and Bunny, south of Nottingham. 24/7 puncture repair and new tyres at home, work or on the A60. Call 07923 141938.',
    lead: 'Puncture on the drive in Ruddington, or a flat on the A60 Loughborough Road? We come out to you, 24 hours a day.',
    intro: [
      'Ruddington is a large village in Rushcliffe, about five miles south of Nottingham. We cover the whole village, from the historic centre and The Green to the Elms Park, Manor Park and Wheatley Fields estates, and out along Brook Hill towards Clifton.',
      'The B680 runs through the middle of the village and the A60 Loughborough Road passes the edge, so we help drivers on both as well as fitting tyres on driveways. Book a time for new tyres at home, or call us straight away if you have a flat.',
    ],
    places: ['Ruddington village centre', 'The Green', 'Elms Park', 'Manor Park', 'Wheatley Fields', 'Brook Hill', 'Bunny'],
    roads: 'the A60 Loughborough Road, the B680 through the village and the A52 to the north',
    faqs: [
      ['Can you fit new tyres on my drive in Ruddington while I work from home?', 'Yes. Tell us your tyre size and when suits you, and we’ll fit them on the drive. You only need to come out to hand over the keys and the locking wheel nut key, if your car has one.'],
      ['Do you cover Bunny and the A60 towards Loughborough?', 'Yes, as far as the Nottinghamshire border. If you’re stopped on the A60, pull in somewhere safe, put your hazards on and send us a WhatsApp location pin.'],
    ],
    near: ['west-bridgford', 'clifton', 'keyworth', 'nottingham'],
  },
  {
    slug: 'radcliffe-on-trent', name: 'Radcliffe-on-Trent', county: 'nottinghamshire', parent: 'nottingham', borough: 'Rushcliffe', pc: ['NG12'],
    img: 'roadside-tyre-change.jpg', alt: 'Roadside tyre change with the Mobile Tyre Runner van parked alongside',
    desc: 'Mobile tyre fitting in Radcliffe-on-Trent, Shelford and Holme Pierrepont. 24/7 roadside help on the A52, puncture repair and home fitting. Call 07923 141938.',
    lead: 'Flat tyre in Radcliffe-on-Trent, or a blowout on the A52? We bring the tyre to your driveway, your work or the roadside, day or night.',
    intro: [
      'Radcliffe-on-Trent is a town in Rushcliffe, east of Nottingham on the south bank of the Trent. We cover the town and Harlequin, plus Shelford, Saxondale and Holme Pierrepont.',
      'The A52 between Nottingham and Grantham runs along the south of the town, so if a tyre goes on the A52 we can come out to you. In town, we fit tyres on driveways and on the street outside your house.',
    ],
    places: ['Radcliffe-on-Trent town centre', 'Harlequin', 'Shelford', 'Saxondale', 'Holme Pierrepont'],
    roads: 'the A52 between Nottingham and Grantham, and the roads into the town centre',
    faqs: [
      ['I’ve had a blowout on the A52 near Radcliffe. What should I do?', 'Get off the main carriageway as soon as it’s safe, put your hazards on and get everyone out on the side away from traffic. If you can’t move off the road or you feel unsafe, call 999. Then send us a WhatsApp location pin and tell us which way you were heading.'],
      ['Do you cover Holme Pierrepont and Shelford?', 'Yes. Holme Pierrepont, Shelford and Saxondale are covered. If you’re in a car park, tell us which one and roughly where the car is.'],
    ],
    near: ['west-bridgford', 'bingham', 'cotgrave', 'carlton-gedling'],
  },
  {
    slug: 'keyworth', name: 'Keyworth', county: 'nottinghamshire', parent: 'nottingham', borough: 'Rushcliffe', pc: ['NG12'],
    img: 'home-driveway-kia.jpg', alt: 'Mobile Tyre Runner van on a home driveway next to a red Kia having its tyre changed',
    desc: 'Mobile tyre fitting in Keyworth, Plumtree, Tollerton and Widmerpool, south-east of Nottingham. 24/7 puncture repair and home fitting. Call 07923 141938.',
    lead: 'Flat tyre in Keyworth or one of the villages nearby? No need to drive on it to a garage: we bring the tyre to you.',
    intro: [
      'Keyworth is a large village on a hilltop about six miles south-east of Nottingham. It has no railway station and the nearest tyre garages are a drive away, so a mobile fitter saves a lot of hassle. We cover the village and the villages around it, including Plumtree, Tollerton and Widmerpool.',
      'Driveway fitting suits Keyworth well. Whether it’s tyres worn close to the legal limit, a slow puncture or a full set before winter, we agree the price over the phone and fit the tyres while the car is parked at home.',
    ],
    places: ['Keyworth village centre', 'Plumtree', 'Tollerton', 'Widmerpool'],
    roads: 'the country roads linking Keyworth with the A60 and the A606',
    faqs: [
      ['How long will you take to reach Keyworth?', 'We aim to be with you within 30–45 minutes, but it depends on traffic and where our van is when you call. We’ll give you an honest arrival time before we set off.'],
      ['Can you fit tyres on a car parked on a country lane?', 'Only where it’s safe. We need firm, level ground and room to work away from passing traffic. If the lane is narrow, we may ask you to move the car to a gateway, a lay-by or the village centre first.'],
    ],
    near: ['ruddington', 'cotgrave', 'west-bridgford', 'nottingham'],
  },
  {
    slug: 'cotgrave', name: 'Cotgrave', county: 'nottinghamshire', parent: 'nottingham', borough: 'Rushcliffe', pc: ['NG12'],
    img: 'kerbside-wheel-off.jpg', alt: 'Car at the kerb with a wheel off for a puncture repair',
    desc: 'Mobile tyre fitting in Cotgrave, Cropwell Bishop and Tollerton. 24/7 puncture repair, new tyres at home and roadside help near the A46. Call 07923 141938.',
    lead: 'Flat tyre in Cotgrave, or a puncture on the A46? We come to your home, your work or the roadside, 24 hours a day.',
    intro: [
      'Cotgrave is a town in Rushcliffe about five miles south-east of Nottingham. We cover the whole town and the villages nearby, such as Cropwell Bishop, Tollerton and Owthorpe.',
      'The A46 runs just east of the town, so we can reach drivers who have stopped with a flat or a blowout on it. In town, we fit tyres on driveways and streets, and in the Cotgrave Country Park car parks if you come back to a flat after a walk.',
    ],
    places: ['Cotgrave town centre', 'Cotgrave Country Park', 'Cropwell Bishop', 'Tollerton', 'Owthorpe'],
    roads: 'the A46 to the east of the town and the A52 to the north',
    faqs: [
      ['Can you help if I find a flat at Cotgrave Country Park?', 'Yes. Tell us which car park you’re in and the registration. If the car park closes at a set time, let us know so we can get there before then.'],
      ['Do you cover Cropwell Bishop and Tollerton?', 'Yes. Cropwell Bishop, Tollerton, Owthorpe and the other villages around Cotgrave are covered from the same number, day and night.'],
    ],
    near: ['radcliffe-on-trent', 'keyworth', 'bingham', 'west-bridgford'],
  },
  {
    slug: 'calverton', name: 'Calverton', county: 'nottinghamshire', parent: 'nottingham', borough: 'Gedling', pc: ['NG14'],
    img: 'night-call-out.jpg', alt: 'Evening tyre call-out with the van’s headlights on beside a 4x4',
    desc: 'Mobile tyre fitting in Calverton and Woodborough, north-east of Nottingham. 24/7 puncture repair, home fitting and roadside help on the A614. Call 07923 141938.',
    lead: 'Flat tyre in Calverton, or a blowout on the A614? We bring the tyre to your drive, your work or the roadside, day or night.',
    intro: [
      'Calverton is a large village in Gedling borough, about seven miles north-east of Nottingham, between Arnold and the edge of Sherwood Forest. We cover the whole village and neighbouring Woodborough.',
      'The A614 runs to the west of the village, so we come out to drivers stuck on it as well as to homes and workplaces in the village. If you need new tyres and don’t want the trip into town, driveway fitting is the easiest option.',
    ],
    places: ['Calverton village centre', 'Woodborough'],
    roads: 'the A614 to the west of the village and the roads through to Arnold',
    faqs: [
      ['I’ve got a flat on the A614 near Calverton. What should I do?', 'Pull in somewhere safe as soon as you can, such as a lay-by or a junction, put your hazards on and wait away from the traffic. Send us a WhatsApp location pin and tell us which direction you were heading.'],
      ['Do you cover Woodborough?', 'Yes. Woodborough and the lanes between it and Calverton are covered, day and night.'],
    ],
    near: ['arnold', 'carlton-gedling', 'hucknall', 'nottingham'],
  },
  {
    slug: 'burton-joyce', name: 'Burton Joyce', county: 'nottinghamshire', parent: 'nottingham', borough: 'Gedling', pc: ['NG14'],
    img: 'car-park-tesla.jpg', alt: 'Mobile Tyre Runner van with its hi-vis rear chevrons beside a Tesla in a car park',
    desc: 'Mobile tyre fitting in Burton Joyce, Bulcote, Lowdham and Gunthorpe. 24/7 puncture repair, home fitting and roadside help on the A612. Call 07923 141938.',
    lead: 'Flat tyre in Burton Joyce or on the A612? We come to your driveway, your work or the roadside, 24 hours a day.',
    intro: [
      'Burton Joyce is a large village in Gedling borough, about seven miles east of Nottingham beside the River Trent. We cover the village and its neighbours, including Stoke Bardolph, Bulcote, Lowdham and Gunthorpe.',
      'The A612 runs through the village, linking it with Carlton and Netherfield to the south-west and Lowdham to the north-east. We help drivers who get a flat on it, and fit tyres on driveways and streets throughout the village.',
    ],
    places: ['Burton Joyce village centre', 'Stoke Bardolph', 'Bulcote', 'Lowdham', 'Gunthorpe'],
    roads: 'the A612 between Carlton and Lowdham',
    faqs: [
      ['Can you fit a tyre on the A612 through Burton Joyce?', 'Not in the carriageway itself. If it’s safe to drive slowly, pull into a side road or car park nearby and we’ll fit the tyre there. If you can’t move the car, put your hazards on, wait somewhere safe and tell us exactly where you are.'],
      ['Do you cover Lowdham and Gunthorpe?', 'Yes. Lowdham, Gunthorpe, Bulcote and Stoke Bardolph are all covered. They’re a little further out, so we’ll give you a realistic arrival time when you call.'],
    ],
    near: ['carlton-gedling', 'calverton', 'radcliffe-on-trent', 'nottingham'],
  },
  {
    slug: 'mansfield', name: 'Mansfield', county: 'nottinghamshire', pc: ['NG17', 'NG18', 'NG19', 'NG20', 'NG21'],
    img: 'night-call-out.jpg', alt: 'Evening tyre call-out in Mansfield with the van’s headlights on beside a 4x4',
    desc: '24/7 mobile tyre fitting and puncture repair in Mansfield, Sutton-in-Ashfield, Kirkby and Mansfield Woodhouse. We come to you. Call 07923 141938.',
    lead: 'Flat tyre in Mansfield, Sutton or Kirkby? We come to the roadside, your home or your work, 24 hours a day.',
    intro: [
      'We cover Mansfield and the whole Ashfield area, including Sutton-in-Ashfield, Kirkby-in-Ashfield and Mansfield Woodhouse, out to Rainworth, Clipstone and Warsop.',
      'Mansfield gets a lot of through traffic between the M1 and the A1, so as well as driveway and workplace fittings we get plenty of calls from drivers with a flat on the A38, A617 or A60. Tell us where you are and we’ll give you an honest arrival time before we set off.',
    ],
    places: ['Mansfield Woodhouse', 'Forest Town', 'Ladybrook', 'Oak Tree', 'Pleasley', 'Rainworth', 'Clipstone', 'Warsop', 'Sutton-in-Ashfield', 'Kirkby-in-Ashfield', 'Huthwaite', 'Blidworth'],
    roads: 'the A38 to M1 junction 28, the A60, A617, A611, A6009 and A6191',
    faqs: [
      ['Do you cover M1 junction 28 and the A38?', 'Yes. If you have a flat on the A38 between Mansfield and the M1, get to a safe place away from the traffic and tell us the nearest junction or landmark. On the motorway itself, wait behind the barrier.'],
      ['Do you cover Sutton-in-Ashfield and Kirkby?', 'Yes. Sutton-in-Ashfield, Kirkby-in-Ashfield, Huthwaite and the villages around them are all part of our Mansfield area.'],
    ],
    near: ['nottingham', 'worksop', 'newark'],
  },
  {
    slug: 'newark', name: 'Newark-on-Trent', short: 'Newark', county: 'nottinghamshire', pc: ['NG22', 'NG23', 'NG24', 'NG25'],
    img: 'roadside-tyre-change.jpg', alt: 'Roadside tyre change near Newark with the Mobile Tyre Runner van parked alongside',
    desc: '24 hour mobile tyre fitting in Newark-on-Trent, including the A1 and A46. Roadside tyre change, puncture repair and fitting at home. Call 07923 141938.',
    lead: 'Blowout on the A1 or A46 near Newark? A puncture on the driveway in Balderton? We come to you, 24 hours a day.',
    intro: [
      'Newark sits where the A1 meets the A46 and the A17, so a big share of our Newark work is roadside: drivers with a flat or a blowout who have pulled off one of those roads and need a new tyre fitted where they are.',
      'We also fit tyres at home and at work across Newark, Balderton, Fernwood and Coddington, and out to Southwell, Collingham and the villages along the Trent.',
    ],
    places: ['Balderton', 'Fernwood', 'Coddington', 'Farndon', 'Winthorpe', 'Collingham', 'North Muskham', 'Southwell', 'Ollerton', 'Bingham'],
    roads: 'the A1, A46, A17, A616 and A617',
    faqs: [
      ['I’ve got a flat on the A1 near Newark. What should I do?', 'Leave the carriageway at the next safe place if you can. If you can’t, stop as far left as possible, put your hazards on, get out on the side away from traffic and wait behind the barrier. Then call us with the direction you were travelling and the nearest junction.'],
      ['Do you come out to Southwell and the villages?', 'Yes. Southwell, Collingham, the Muskhams and the villages around Newark are all covered. Tell us the postcode and we’ll give you an arrival time.'],
    ],
    near: ['nottingham', 'grantham', 'lincoln'],
  },
  {
    slug: 'worksop', name: 'Worksop', county: 'nottinghamshire', pc: ['S80', 'S81', 'DN22'],
    img: 'car-park-tesla.jpg', alt: 'Mobile Tyre Runner van in a retail car park in Worksop next to a customer’s car',
    desc: 'Mobile tyre fitting and puncture repair in Worksop, Retford, Carlton in Lindrick and Bassetlaw. 24/7, roadside, home or work. Call 07923 141938.',
    lead: 'Flat tyre in Worksop or anywhere in Bassetlaw? We bring the tyre to you and fit it on the spot, 24 hours a day.',
    intro: [
      'We cover Worksop and the north of Nottinghamshire, including Gateford, Manton, Shireoaks, Carlton in Lindrick and Langold, and across to Retford.',
      'Worksop’s roads link the A1 with Sheffield and the M1, so we help drivers stuck on the A57 and the A60 as well as people who need new tyres fitted at home or in a work car park.',
    ],
    places: ['Gateford', 'Manton', 'Rhodesia', 'Shireoaks', 'Carlton in Lindrick', 'Langold', 'Worksop town centre', 'Clumber Park', 'Retford', 'Blyth'],
    roads: 'the A57, A60, A619 and A620, and the A1 where it meets the A57',
    faqs: [
      ['Do you cover Retford as well as Worksop?', 'Yes. Retford and the villages between Retford and Worksop are covered, as is the rest of Bassetlaw.'],
      ['Can you come to Clumber Park or a country lane?', 'Yes, if there is somewhere safe and reasonably level to work. Tell us the car park, lane or what3words location and we’ll find you.'],
    ],
    near: ['mansfield', 'newark', 'lincoln'],
  },
  {
    slug: 'sutton-in-ashfield', name: 'Sutton-in-Ashfield', county: 'nottinghamshire', district: 'Ashfield District', pc: ['NG17'],
    img: 'kerbside-wheel-off.jpg', alt: 'Car at the kerb with its wheel removed for a puncture repair, Mobile Tyre Runner van behind',
    desc: 'Mobile tyre fitting in Sutton-in-Ashfield, Huthwaite and Skegby. 24/7 roadside tyre change, puncture repair and fitting at home. Call 07923 141938.',
    lead: 'Flat tyre in Sutton-in-Ashfield, on the A38 or at King’s Mill? We come to you with the tyre and the tools, 24 hours a day.',
    intro: [
      'We cover Sutton-in-Ashfield and the villages around it, including Huthwaite, Skegby, Stanton Hill, Teversal and Sutton Junction, and across to Kirkby-in-Ashfield.',
      'Sutton sits on the A38 between Mansfield and M1 junction 28, so as well as fitting tyres on driveways and in work car parks we get calls from drivers who have picked up a puncture on the A38 and pulled in somewhere safe.',
    ],
    places: ['Sutton town centre', 'Huthwaite', 'Skegby', 'Stanton Hill', 'Teversal', 'Sutton Junction', 'Fulwood', 'Kirkby-in-Ashfield'],
    roads: 'the A38 between Mansfield and M1 junction 28 and the roads around King’s Mill',
    faqs: [
      ['Can you help if I get a flat at King’s Mill Hospital?', 'Yes. King’s Mill Hospital is next to the A38 between Sutton and Mansfield. Tell us which car park the car is in and the registration, and whether you can wait with it or want us to meet you at a set time.'],
      ['Do you cover Huthwaite, Skegby and Teversal?', 'Yes. Huthwaite, Skegby, Stanton Hill, Teversal and Kirkby-in-Ashfield are all covered from the same number, day and night.'],
    ],
    local: [
      ['Around Sutton-in-Ashfield', [
        'Sutton-in-Ashfield is the largest town in Ashfield District, on the western edge of Nottinghamshire. It is served by Sutton Parkway station on the Robin Hood Line, and the Idlewells shopping centre sits in the middle of the town.',
        'King’s Mill Hospital lies between Sutton and Mansfield beside the A38, and the road carries a lot of traffic to and from M1 junction 28, so a flat tyre here often happens on the way to work or to a hospital appointment.',
      ]],
      ['Tyre help in Sutton, wherever the car is', [
        '<strong>At home or work.</strong> We fit new tyres or repair punctures on the drive, at the kerb or in a work car park. See <a href="/services/home-work-tyre-fitting">tyre fitting at home or work</a>.',
        '<strong>On the A38.</strong> If a tyre goes, pull in somewhere safe away from traffic, then call. Our <a href="/services/emergency-tyre-fitting">24 hour emergency tyre fitting</a> covers Sutton day and night.',
        '<strong>Nail in the tread?</strong> If it can be repaired safely, we’ll <a href="/services/puncture-repair">repair the puncture</a> to BS AU 159 where the car is.',
      ]],
    ],
    near: ['mansfield', 'hucknall', 'eastwood-kimberley'],
  },
  {
    slug: 'retford', name: 'Retford', county: 'nottinghamshire', district: 'Bassetlaw District', pc: ['DN22'],
    img: 'van-driveway-home.jpg', alt: 'Mobile Tyre Runner van parked on a home driveway beside a customer’s car',
    desc: 'Mobile tyre fitting and puncture repair in Retford, Ordsall, Clarborough and the A1 at Markham Moor. 24/7, roadside, home or work. Call 07923 141938.',
    lead: 'Flat tyre in Retford, or a blowout on the A1 near Markham Moor? We come to you at the roadside, at home or at work, day or night.',
    intro: [
      'We cover Retford and the villages of north-east Nottinghamshire, including Ordsall, Clarborough, Babworth, Ranby and Barnby Moor.',
      'Retford is a short way east of the A1, so we help drivers who have had a flat on the A1 around Markham Moor or on the A620 between Worksop, Retford and Gainsborough, as well as people who need tyres fitted on the drive or at work.',
    ],
    places: ['Retford town centre', 'Ordsall', 'Clarborough', 'Babworth', 'Ranby', 'Barnby Moor', 'Sutton cum Lound', 'Gamston', 'Elkesley'],
    roads: 'the A1 around Markham Moor and the A620 between Worksop, Retford and Gainsborough',
    faqs: [
      ['I’ve got a flat on the A1 near Retford. What should I do?', 'Leave the A1 at the next safe place if you can. If you can’t, stop as far left as possible, put your hazards on, get out on the side away from traffic and wait behind the barrier. Then call us with your direction of travel and the nearest junction, such as Markham Moor.'],
      ['Do you cover the villages around Retford?', 'Yes. Ordsall, Clarborough, Babworth, Ranby, Barnby Moor and the villages towards Worksop and Gainsborough are all covered. Tell us the postcode and we’ll give you an honest arrival time.'],
    ],
    local: [
      ['Around Retford', [
        'Retford is a market town in Bassetlaw District, on the River Idle and the Chesterfield Canal. Its station is on the East Coast Main Line, so many cars are left at the station during the day.',
        'The town is split by the river into East and West Retford, with Ordsall to the south-west. Main routes out of town are the A620 west to Worksop and east towards Gainsborough, and the roads south to the A1 at Markham Moor.',
      ]],
      ['Tyre help in Retford, wherever the car is', [
        '<strong>At home.</strong> We fit tyres on the drive or at the kerb outside. See <a href="/services/home-work-tyre-fitting">tyre fitting at home or work</a>.',
        '<strong>On the A1.</strong> Get somewhere safe first, then call our <a href="/services/emergency-tyre-fitting">24 hour emergency line</a>. We’ll bring a new tyre to you.',
        '<strong>Lost the locking wheel nut key?</strong> We can <a href="/services/locking-wheel-nut-removal">remove the locking nut</a> and change the tyre on the same visit.',
      ]],
    ],
    near: ['worksop', 'gainsborough', 'newark'],
  },
  {
    slug: 'lincoln', name: 'Lincoln', county: 'lincolnshire', pc: ['LN1', 'LN2', 'LN3', 'LN4', 'LN5', 'LN6'],
    img: 'workplace-car-park-bmw.jpg', alt: 'Car on a trolley jack in an office car park in Lincoln having a tyre fitted',
    desc: '24 hour mobile tyre fitting and puncture repair in Lincoln, North Hykeham and Bracebridge Heath. Roadside, home or work. Call 07923 141938 for a free quote.',
    lead: 'Flat tyre in Lincoln, North Hykeham or on the bypass? We come to you at the roadside, at home or at work, day or night.',
    intro: [
      'We cover Lincoln and the villages around it, from uphill near the cathedral and the Bailgate down to Boultham, Birchwood, North Hykeham and Bracebridge Heath.',
      'Lincoln is further from our Nottingham base than our Nottinghamshire towns, so when you call we’ll tell you honestly how long we’ll be. Once we’re with you, we fit or repair the tyre where the car is and you pay by card when it’s done.',
    ],
    places: ['Uphill and the Bailgate', 'Birchwood', 'Boultham', 'Ermine', 'North Hykeham', 'Bracebridge Heath', 'Waddington', 'Nettleham', 'Skellingthorpe', 'Saxilby', 'Washingborough', 'Cherry Willingham'],
    roads: 'the A46 Lincoln bypass, the Lincoln Eastern Bypass (A15), and the A57 and A158',
    faqs: [
      ['Can you get to me uphill near the cathedral?', 'Yes. Streets around the cathedral and the Bailgate are narrow and parking is tight, so tell us exactly where the car is and we’ll find a safe spot to work.'],
      ['How long will it take you to reach Lincoln?', 'It depends on where our van is when you call. We’ll give you an honest arrival time on the phone before we set off, so you can decide.'],
    ],
    near: ['grantham', 'newark', 'boston'],
  },
  {
    slug: 'grantham', name: 'Grantham', county: 'lincolnshire', pc: ['NG31', 'NG32', 'NG33'],
    img: 'roadside-mercedes.jpg', alt: 'Mercedes on a trolley jack at the roadside near Grantham with a wheel removed',
    desc: 'Mobile tyre fitting in Grantham and on the A1, including Great Gonerby and Barrowby. 24/7 roadside tyre change and puncture repair. Call 07923 141938.',
    lead: 'Flat tyre on the A1 near Grantham, or a puncture on the driveway? We come to you with the tyre and the tools, 24 hours a day.',
    intro: [
      'Grantham is one of the busiest stretches of the A1, and many of our Grantham calls are drivers who have pulled off with a flat or a blowout and need a new tyre fitted to get going again.',
      'We also fit tyres at home and at work across Grantham, from Harrowby and Earlesfield to Great Gonerby, Barrowby and Manthorpe, and out to the villages around the town.',
    ],
    places: ['Harrowby', 'Earlesfield', 'Great Gonerby', 'Barrowby', 'Manthorpe', 'Londonthorpe', 'Belton', 'Ancaster', 'Colsterworth', 'Bottesford'],
    roads: 'the A1, A52 and A607',
    faqs: [
      ['I’m on the A1 near Grantham with a blowout. What should I do?', 'Get off the carriageway at the next safe place if you can. If not, stop as far left as possible, switch on your hazards, leave the car on the side away from traffic and wait behind the barrier. Call us with your direction of travel and the nearest junction.'],
      ['Do you supply tyres for vans and 4x4s in Grantham?', 'We fit tyres for most cars, 4x4s and light vans. Give us the tyre size from the sidewall when you call and we’ll confirm we can supply it.'],
    ],
    near: ['newark', 'lincoln', 'boston'],
  },
  {
    slug: 'boston', name: 'Boston', county: 'lincolnshire', pc: ['PE20', 'PE21', 'PE22'],
    img: 'kerbside-wheel-off.jpg', alt: 'Car at the kerb in Boston with its wheel removed for a tyre repair',
    desc: 'Mobile tyre fitting and puncture repair in Boston, Lincolnshire, including Kirton, Fishtoft and Wyberton. Roadside, home or farm. Call 07923 141938.',
    lead: 'Flat tyre in Boston or out in the Fens? Call us for a free quote and an honest arrival time, and we’ll fit or repair the tyre where you are.',
    intro: [
      'We cover Boston and the villages around it, including Kirton, Fishtoft, Wyberton, Sutterton, Swineshead and Frampton.',
      'Boston is one of the furthest points we cover from our Nottingham base, so we’ll always tell you how long we’ll be before we set off. Many Boston jobs are booked fittings at home or at work, but we also help drivers stuck on the A16, A52 and A17.',
    ],
    places: ['Skirbeck', 'Fishtoft', 'Wyberton', 'Kirton', 'Frampton', 'Sutterton', 'Swineshead', 'Old Leake', 'Sibsey', 'Algarkirk'],
    roads: 'the A16, A17, A52 and A1121',
    faqs: [
      ['Do you really cover Boston from Nottingham?', 'Yes. Boston is further out than most of our area, so the arrival time can be longer than in Nottinghamshire. We’ll give you an honest ETA on the phone so you can decide.'],
      ['Can you fit tyres on a farm or business yard?', 'Yes, for cars, 4x4s and light vans, as long as there’s firm, level ground to jack the vehicle up safely. Tell us how to find you.'],
    ],
    near: ['lincoln', 'grantham', 'newark'],
  },
  {
    slug: 'sleaford', name: 'Sleaford', county: 'lincolnshire', district: 'North Kesteven District', pc: ['NG34'],
    img: 'roadside-tyre-change.jpg', alt: 'Mobile Tyre Runner van parked beside a car having a tyre changed at the roadside',
    desc: 'Mobile tyre fitting in Sleaford, Quarrington and Cranwell. 24/7 roadside tyre change on the A17 and A15, puncture repair and home fitting. Call 07923 141938.',
    lead: 'Flat tyre on the A17 or A15 near Sleaford, or a puncture on the drive in Quarrington? We come to you, 24 hours a day.',
    intro: [
      'We cover Sleaford and the villages of North Kesteven around it, including Quarrington, Holdingham, Greylees, Leasingham, Ruskington, Cranwell and Heckington.',
      'Sleaford is bypassed by the A17 and the A15, and the A153 runs through it, so many of our Sleaford calls come from drivers with a flat on one of those roads. Sleaford is further from our Nottingham base than our Nottinghamshire towns, so we’ll always give you an honest arrival time before we set off.',
    ],
    places: ['Sleaford town centre', 'Quarrington', 'Holdingham', 'Old Sleaford', 'Greylees', 'Leasingham', 'Ruskington', 'Cranwell', 'Heckington', 'Kirkby la Thorpe'],
    roads: 'the A17 and A15 bypasses and the A153',
    faqs: [
      ['Do you cover Cranwell and the villages around Sleaford?', 'Yes. Cranwell, Leasingham, Ruskington, Heckington and the other villages around Sleaford are covered. If the car is on a site with controlled access, tell us so we can agree a safe place to meet you.'],
      ['I’ve got a flat on the A17 near Sleaford. What should I do?', 'Pull in somewhere safe and well away from traffic, such as a lay-by, put your hazards on and wait away from the car on the verge side. Then call or send us a WhatsApp location pin.'],
    ],
    local: [
      ['Around Sleaford', [
        'Sleaford is a market town in North Kesteven, built around its market place and St Denys’ Church. Its urban area takes in Quarrington to the south-west, Holdingham to the north-west and Old Sleaford to the east, and the town has a station on the line between Nottingham and Skegness.',
        'With the A17 and the A15 bypassing the town, Sleaford is a crossroads for traffic between Newark, Lincoln, Boston and the coast, which is why a lot of our work here is at the roadside.',
      ]],
      ['Tyre help in Sleaford, wherever the car is', [
        '<strong>On the road.</strong> For a blowout on the A17, A15 or A153, our <a href="/services/emergency-tyre-fitting">24 hour emergency tyre fitting</a> brings the tyre to you.',
        '<strong>At home or work.</strong> We fit new tyres on the drive or in a work car park. See <a href="/services/home-work-tyre-fitting">tyre fitting at home or work</a>.',
        '<strong>Slow puncture?</strong> If it’s safe to repair, we’ll <a href="/services/puncture-repair">repair it</a> to BS AU 159 where the car is.',
      ]],
    ],
    near: ['grantham', 'lincoln', 'boston'],
  },
  {
    slug: 'gainsborough', name: 'Gainsborough', county: 'lincolnshire', district: 'West Lindsey District', pc: ['DN21'],
    img: 'night-call-out.jpg', alt: 'Evening tyre call-out with the Mobile Tyre Runner van’s headlights on beside a customer’s car',
    desc: 'Mobile tyre fitting in Gainsborough, Morton and Lea. 24/7 roadside tyre change, puncture repair and fitting at home or work. Call 07923 141938 for a free quote.',
    lead: 'Flat tyre in Gainsborough, on the A631 or the A156? We come to you with the tyre and the tools, 24 hours a day.',
    intro: [
      'We cover Gainsborough and the villages around it in West Lindsey, including Morton, Lea, Blyton, Corringham and Knaith, and across the Trent into Nottinghamshire.',
      'Gainsborough sits on the east bank of the River Trent where the A631 crosses it, with the A156 and A159 running north and south. We fit tyres at home and at work, and come out to drivers with a flat on those roads. We’ll give you an honest arrival time before we set off.',
    ],
    places: ['Gainsborough town centre', 'Morton', 'Lea', 'Blyton', 'Corringham', 'Knaith', 'Upton', 'Heapham', 'Beckingham'],
    roads: 'the A631, A156 and A159, and the A620 towards Retford',
    faqs: [
      ['Do you cover both sides of the Trent at Gainsborough?', 'Yes. We cover Gainsborough on the Lincolnshire side and the villages over the river in Nottinghamshire, such as Beckingham, as well as Retford and the A620.'],
      ['Can you get to Lea, Blyton and Corringham?', 'Yes. The villages around Gainsborough are all covered. If the car is on a country lane, pull in somewhere safe and send us a WhatsApp location pin.'],
    ],
    local: [
      ['Around Gainsborough', [
        'Gainsborough is a market town in West Lindsey on the River Trent. It has two stations, Gainsborough Central and Gainsborough Lea Road, and its best-known building is Gainsborough Old Hall, on the site of the old castle.',
        'The town grew as an industrial centre, home to the boiler-makers Marshall, Sons & Co., and today the A631 bridge over the Trent links it with Bassetlaw and the A1.',
      ]],
      ['Tyre help in Gainsborough, wherever the car is', [
        '<strong>At home or work.</strong> See <a href="/services/home-work-tyre-fitting">tyre fitting at home or work</a>: new tyres fitted on the drive or in a car park.',
        '<strong>On the road.</strong> For a flat on the A631, A156 or A159, get somewhere safe, then call our <a href="/services/emergency-tyre-fitting">24 hour emergency line</a>.',
        '<strong>Locking nut problem?</strong> We can <a href="/services/locking-wheel-nut-removal">remove locking wheel nuts</a> when the key is lost or broken.',
      ]],
    ],
    near: ['retford', 'lincoln', 'worksop'],
  },
  {
    slug: 'spalding', name: 'Spalding', county: 'lincolnshire', district: 'South Holland District', pc: ['PE11', 'PE12'],
    img: 'home-driveway-kia.jpg', alt: 'Mobile Tyre Runner van on a home driveway next to a red Kia having its tyre changed',
    desc: 'Mobile tyre fitting in Spalding, Pinchbeck and Holbeach. 24/7 roadside tyre change on the A16 and A17, puncture repair and home fitting. Call 07923 141938.',
    lead: 'Flat tyre in Spalding or out in South Holland? Call us for a free quote and an honest arrival time, and we’ll fit or repair the tyre where you are.',
    intro: [
      'We cover Spalding and the villages of South Holland, including Pinchbeck, Moulton, Weston, Cowbit, Surfleet and Gosberton, out to Holbeach and Crowland.',
      'Spalding is one of the furthest towns we cover from our Nottingham base, so we always tell you how long we’ll be before we set off. Many Spalding jobs are booked fittings at home, at work or on a business yard, and we also help drivers on the A16 and A17.',
    ],
    places: ['Spalding town centre', 'Pinchbeck', 'Moulton', 'Weston', 'Cowbit', 'Surfleet', 'Gosberton', 'Holbeach', 'Crowland', 'Donington'],
    roads: 'the A16 between Peterborough, Spalding and Boston, and the A17 across the Fens',
    faqs: [
      ['How long will it take you to reach Spalding?', 'It depends on where our van is when you call. Spalding is further out than most of our area, so we give you an honest arrival time on the phone before we set off, and you can decide.'],
      ['Can you fit tyres at Springfields or a business park?', 'Yes. Tell us which car park the car is in and the registration. We fit tyres in retail and business car parks wherever there’s room to jack the car up safely.'],
    ],
    local: [
      ['Around Spalding', [
        'Spalding is a market town on the River Welland in South Holland, in the Fens of south Lincolnshire. It is known for Ayscoughfee Hall and its gardens, and for its history of bulb growing and the Flower Parade.',
        'The A16 now runs from Peterborough past Spalding to Boston, replacing the old A1073, and Springfields Outlet Shopping & Leisure sits on the edge of the town.',
      ]],
      ['Tyre help in Spalding, wherever the car is', [
        '<strong>Booked fitting.</strong> New tyres fitted on the drive, at work or on a yard. See <a href="/services/home-work-tyre-fitting">tyre fitting at home or work</a>.',
        '<strong>On the A16 or A17.</strong> Get somewhere safe, then call our <a href="/services/emergency-tyre-fitting">24 hour emergency line</a>.',
        '<strong>Nail in the tyre?</strong> We’ll check it and <a href="/services/puncture-repair">repair it</a> if it’s safe under BS AU 159.',
      ]],
    ],
    near: ['boston', 'stamford', 'grantham'],
  },
  {
    slug: 'stamford', name: 'Stamford', county: 'lincolnshire', district: 'South Kesteven District', pc: ['PE9'],
    img: 'roadside-mercedes.jpg', alt: 'Mercedes on a trolley jack at the roadside with a wheel removed, Mobile Tyre Runner van behind',
    desc: 'Mobile tyre fitting in Stamford and on the A1, including the A43 and Market Deeping road. 24/7 roadside tyre change and puncture repair. Call 07923 141938.',
    lead: 'Blowout on the A1 near Stamford, or a puncture on the drive in town? We come to you with the tyre and the tools, 24 hours a day.',
    intro: [
      'We cover Stamford, on the southern edge of Lincolnshire, and the villages on the Lincolnshire side around it, such as Uffington, Tallington and Barholm.',
      'The A1 bypasses Stamford to the west, and the A43 and A1175 run out of the town, so a lot of our Stamford work is roadside. We also fit tyres at home and at work. Stamford is one of the furthest points we cover, so we’ll give you an honest arrival time before we set off.',
    ],
    places: ['Stamford town centre', 'Uffington', 'Tallington', 'Barholm', 'Greatford', 'Carlby', 'Market Deeping'],
    roads: 'the A1 Stamford bypass, the A43 and the A1175 towards Market Deeping',
    faqs: [
      ['I’m on the A1 near Stamford with a flat. What should I do?', 'Get off the carriageway at the next safe place if you can. If not, stop as far left as possible, switch on your hazards, leave the car on the side away from traffic and wait behind the barrier. Call us with your direction of travel and the nearest junction.'],
      ['Do you cover villages over the Rutland or Peterborough border?', 'Our area is Nottinghamshire and Lincolnshire, so we cover Stamford and the Lincolnshire villages around it. If you’re just over the border, call us and we’ll tell you honestly whether we can help.'],
    ],
    local: [
      ['Around Stamford', [
        'Stamford is a stone-built market town on the River Welland in South Kesteven, where Lincolnshire meets Rutland, Northamptonshire and Peterborough. Burghley House stands just south of the town and hosts several big events each year.',
        'The old A16 through the town is now the A1175 to Market Deeping, which meets the A43 Kettering Road in the south of the town, and the A1 runs past on the western side.',
      ]],
      ['Tyre help in Stamford, wherever the car is', [
        '<strong>On the A1.</strong> Our <a href="/services/roadside-tyre-fitting">roadside tyre change</a> brings a new tyre to you once you’re somewhere safe.',
        '<strong>At home or work.</strong> We fit tyres on the drive or in a work car park. See <a href="/services/home-work-tyre-fitting">tyre fitting at home or work</a>.',
        '<strong>Lost the locking nut key?</strong> We can <a href="/services/locking-wheel-nut-removal">remove locking wheel nuts</a> on the same visit.',
      ]],
    ],
    near: ['grantham', 'spalding', 'boston'],
  },
  {
    slug: 'louth', name: 'Louth', county: 'lincolnshire', district: 'East Lindsey District', pc: ['LN11'],
    img: 'car-park-tesla.jpg', alt: 'Mobile Tyre Runner van with 24 hour emergency call-out livery parked in a car park',
    desc: 'Mobile tyre fitting in Louth, Keddington, Legbourne and the Wolds. 24/7 roadside tyre change on the A16, puncture repair and home fitting. Call 07923 141938.',
    lead: 'Flat tyre in Louth, on the A16 bypass or out on a Wolds lane? Call us for a free quote and an honest arrival time.',
    intro: [
      'We cover Louth and the villages around it in East Lindsey, including Keddington, Legbourne, Fotherby, Grimoldby, Manby and Alvingham, and out into the Lincolnshire Wolds.',
      'Louth is the furthest town we cover from our Nottingham base, so we’ll always tell you how long we’ll be before we set off. Most Louth jobs are booked fittings at home or at work, but we also help drivers with a flat on the A16 and on the lanes of the Wolds.',
    ],
    places: ['Louth town centre', 'Keddington', 'Legbourne', 'Fotherby', 'Grimoldby', 'Manby', 'Alvingham', 'Kenwick', 'Stewton'],
    roads: 'the A16 Louth bypass and the lanes of the Lincolnshire Wolds',
    faqs: [
      ['How long will it take you to reach Louth?', 'Louth is the furthest point we cover, so the arrival time is longer than in Nottinghamshire. We’ll give you an honest ETA on the phone before we set off. For non-urgent jobs, booking a fitting at a time that suits you is often easiest.'],
      ['My car has a flat on a lane in the Wolds. Can you find me?', 'Yes. Pull in somewhere safe and as level as possible, then send us a WhatsApp location pin or a what3words address so we can find you.'],
    ],
    local: [
      ['Around Louth', [
        'Louth is a market town in East Lindsey, on the eastern edge of the Lincolnshire Wolds. Its skyline is dominated by the spire of St James’ Church, and Hubbard’s Hills and Lincolnshire’s last remaining cattle market bring visitors to the town.',
        'The A16 Louth bypass opened in 1991, taking through traffic around the town, while the old route through the centre is now the B1520. Louth serves a large rural area, so many customers are in villages a few miles out.',
      ]],
      ['Tyre help in Louth, wherever the car is', [
        '<strong>Booked fitting.</strong> New tyres fitted on the drive or at work. See <a href="/services/home-work-tyre-fitting">tyre fitting at home or work</a>.',
        '<strong>On the A16.</strong> Get somewhere safe, then call our <a href="/services/emergency-tyre-fitting">24 hour emergency line</a>.',
        '<strong>Puncture?</strong> If it’s safe to repair, we’ll <a href="/services/puncture-repair">repair it</a> where the car is.',
      ]],
    ],
    near: ['lincoln', 'boston', 'gainsborough'],
  },
];
const townBySlug = Object.fromEntries(towns.map(t => [t.slug, t]));
const shortName = t => t.short || t.name;
const townByName = Object.fromEntries(towns.map(t => [t.name, t]));

// Postcode districts. pcSort keeps area prefixes in the order first listed (NG before S80 before DN22) and orders
// numbers within one (NG2 before NG11); pcRuns collapses 3+ consecutive districts (NG1–NG9) for the hero line.
const pcParts = p => { const m = p.match(/^([A-Z]+)(\d+)$/); return [m[1], +m[2]]; };
const pcSort = list => { const order = [...new Set(list.map(p => pcParts(p)[0]))]; return [...new Set(list)].sort((a, b) => { const [pa, na] = pcParts(a), [pb, nb] = pcParts(b); return pa === pb ? na - nb : order.indexOf(pa) - order.indexOf(pb); }); };
const pcRuns = list => {
  const runs = [];
  for (const p of pcSort(list)) {
    const [pre, num] = pcParts(p), last = runs[runs.length - 1];
    if (last && last.pre === pre && last.to === num - 1) last.to = num;
    else runs.push({ pre, from: num, to: num });
  }
  return runs.flatMap(r => r.to - r.from >= 2 ? [`${r.pre}${r.from}–${r.pre}${r.to}`] : Array.from({ length: r.to - r.from + 1 }, (_, i) => `${r.pre}${r.from + i}`));
};
const pcText = list => { const l = pcSort(list); return l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0]; };
const HERO_PC_RUNS = 4;
const heroPostcodes = list => {
  const runs = pcRuns(list), shown = runs.slice(0, HERO_PC_RUNS);
  return `<div class="hero-postcodes"><span class="hero-postcodes-label">${icon.pin} Postcodes we cover:</span>${shown.map(r => `<span class="pc-chip">${r}</span>`).join('')}${runs.length > HERO_PC_RUNS ? '<a class="pc-more" href="#postcodes">+ more</a>' : ''}</div>`;
};
const postcodeBlock = (list, place) => `
    <div class="postcode-box" id="postcodes">
      <h3>All postcodes we cover in ${place}</h3>
      <ul class="pc-list">${pcSort(list).map(p => `<li>${p}</li>`).join('')}</ul>
    </div>`;

const homeSteps = [
  ['Call or WhatsApp us', 'Tell us where you are, your car and your tyre size. A photo on WhatsApp helps.'],
  ['Get a free quote and ETA', 'We give you a price upfront and an honest arrival time. We aim for 30–45 minutes.'],
  ['We fix it where you are', 'Roadside, driveway or work car park. Pay by card when the job’s done.'],
];

const homeFaqs = [
  ['How quickly can you get to me?', 'We aim to be with you within 30–45 minutes. When you call, we’ll give you an honest ETA based on where you are and where our van is.'],
  ['Are you really open 24 hours?', 'Yes. Our helpline is open 24 hours a day, 7 days a week, including weekends and bank holidays.'],
  ['How much does it cost?', 'It depends on your tyre size, the brand you want and the job. Call or WhatsApp us for a free, no-obligation quote before we set off.'],
  ['What areas do you cover?', 'Nottinghamshire and Lincolnshire. Not sure if we cover your location? Call us to check.'],
  ['How can I pay?', 'We accept card payments, including Visa, Mastercard and Maestro, when the job is done.'],
  ['What information do you need from me?', 'Your location, your car make and model, and your tyre size if you can find it (it’s on the tyre sidewall, e.g. 205/55 R16). A photo sent on WhatsApp is perfect.'],
];

/* ------------------------------------------------------------ fragments */

const BIZ = SITE + '/#business';
const countyPlace = a => ({ '@type': 'AdministrativeArea', name: a.name, containedInPlace: { '@type': 'Country', name: 'United Kingdom' } });
// Wikipedia pages that identify each town for search engines (all checked 2026-12-15).
const WIKI = {
  nottingham: 'Nottingham', 'west-bridgford': 'West_Bridgford', beeston: 'Beeston,_Nottinghamshire', arnold: 'Arnold,_Nottinghamshire',
  hucknall: 'Hucknall', bulwell: 'Bulwell', clifton: 'Clifton,_Nottingham', wollaton: 'Wollaton', bingham: 'Bingham,_Nottinghamshire',
  ruddington: 'Ruddington', 'radcliffe-on-trent': 'Radcliffe-on-Trent', keyworth: 'Keyworth', cotgrave: 'Cotgrave', calverton: 'Calverton,_Nottinghamshire', 'burton-joyce': 'Burton_Joyce', stapleford: 'Stapleford,_Nottinghamshire', mansfield: 'Mansfield',
  newark: 'Newark-on-Trent', worksop: 'Worksop', lincoln: 'Lincoln,_England', grantham: 'Grantham', boston: 'Boston,_Lincolnshire',
  'sutton-in-ashfield': 'Sutton-in-Ashfield', retford: 'Retford', sleaford: 'Sleaford', gainsborough: 'Gainsborough,_Lincolnshire',
  spalding: 'Spalding,_Lincolnshire', stamford: 'Stamford,_Lincolnshire', louth: 'Louth,_Lincolnshire',
};
const countyOf = t => ({ '@type': 'AdministrativeArea', name: areas.find(a => a.slug === t.county).name });
// Returns a list, because a page such as Carlton & Gedling covers two separate places (`members`).
const cityPlaces = t => {
  const county = countyOf(t);
  const council = t.district || (t.borough && `Borough of ${t.borough}`);
  const within = t.cityDistrict ? { '@type': 'City', name: 'Nottingham', sameAs: 'https://en.wikipedia.org/wiki/Nottingham', containedInPlace: county }
    : council ? { '@type': 'AdministrativeArea', name: council, containedInPlace: county } : county;
  const codes = pcSort(t.pc || []);
  return (t.members || [[t.name, WIKI[t.slug]]]).map(([name, wiki]) => ({
    '@type': t.cityDistrict ? 'Place' : 'City', name, containedInPlace: within,
    ...(codes.length ? { address: { '@type': 'PostalAddress', addressLocality: name, addressRegion: county.name, postalCode: codes.length > 1 ? codes : codes[0], addressCountry: 'GB' } } : {}),
    ...(wiki ? { sameAs: 'https://en.wikipedia.org/wiki/' + wiki } : {}),
  }));
};
// Neighbourhoods and villages listed on a town page. Some are separate villages, so they sit in the county, not "inside" the town.
const localPlaces = t => {
  const main = (t.members || []).map(m => m[0]);
  return t.places.filter(name => !main.includes(name)).map(name => ({ '@type': 'Place', name, containedInPlace: countyOf(t) }));
};

const business = {
  '@type': 'AutoRepair',
  '@id': BIZ,
  name: 'Mobile Tyre Runner',
  legalName: COMPANY.legalName,
  alternateName: 'Mobile Tyre Runner Ltd',
  url: SITE + '/',
  telephone: '+447923141938',
  image: [SITE + '/images/van-driveway-home.jpg', SITE + '/images/roadside-tyre-change.jpg', SITE + '/images/car-park-tesla.jpg'],
  logo: { '@type': 'ImageObject', url: SITE + '/images/logo.png', width: 241, height: 158 },
  description: '24 hour mobile tyre fitting, roadside tyre change, puncture repair and locking wheel nut removal across Nottinghamshire and Lincolnshire. We come to you at the roadside, at home or at work.',
  slogan: 'Flat tyre? We’ll come to you.',
  foundingDate: COMPANY.founded,
  identifier: { '@type': 'PropertyValue', propertyID: 'Companies House company number', value: COMPANY.number },
  address: {
    '@type': 'PostalAddress',
    streetAddress: COMPANY.street,
    addressLocality: COMPANY.locality,
    addressRegion: COMPANY.region,
    postalCode: COMPANY.postcode,
    addressCountry: 'GB',
  },
  geo: { '@type': 'GeoCoordinates', latitude: COMPANY.lat, longitude: COMPANY.lng },
  hasMap: GBP,
  openingHoursSpecification: [{
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: '00:00', closes: '23:59',
  }],
  contactPoint: [{
    '@type': 'ContactPoint', telephone: '+447923141938', contactType: 'customer service',
    areaServed: 'GB', availableLanguage: 'English', hoursAvailable: { '@type': 'OpeningHoursSpecification', opens: '00:00', closes: '23:59' },
  }],
  areaServed: [...areas.map(countyPlace), ...towns.flatMap(cityPlaces)],
  priceRange: '££',
  currenciesAccepted: 'GBP',
  paymentAccepted: 'Credit Card, Debit Card',
  knowsAbout: ['Mobile tyre fitting', 'Emergency roadside tyre change', 'Puncture repair to BS AU 159', 'Locking wheel nut removal', 'Run-flat tyres', 'UK tyre tread depth law'],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Mobile tyre services',
    itemListElement: services.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, url: `${SITE}/services/${s.slug}` } })),
  },
  sameAs: [GBP, 'https://www.trustindex.io/reviews/mobiletyrerunner.com', 'https://about.me/mobiletyrerunner', `https://find-and-update.company-information.service.gov.uk/company/${COMPANY.number}`],
};

const website = {
  '@type': 'WebSite', '@id': SITE + '/#website', name: 'Mobile Tyre Runner', url: SITE + '/',
  inLanguage: 'en-GB', publisher: { '@id': BIZ },
};

function head({ title, desc, url, image = 'van-driveway-home.jpg', imageAlt = 'Mobile Tyre Runner van at a mobile tyre fitting job', schema = [], noindex = false, pageType = 'WebPage', crumbs = null, pageExtra = {}, article = null }) {
  const canonical = SITE + url;
  const [iw, ih] = IMG[image];
  const page = {
    '@type': pageType, '@id': canonical + '#webpage', url: canonical, name: title, description: desc,
    inLanguage: 'en-GB', isPartOf: { '@id': SITE + '/#website' }, about: { '@id': BIZ },
    primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE}/images/${image}`, width: iw, height: ih },
    dateModified: LASTMOD_TOKEN, // replaced per page in writePage()
    ...pageExtra,
  };
  if (crumbs) page.breadcrumb = { '@id': canonical + '#breadcrumb' };
  const graph = noindex ? [business] : [business, website, page, ...schema];
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
${noindex ? '<meta name="robots" content="noindex">\n' : `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">\n<link rel="canonical" href="${canonical}">\n`}<meta name="theme-color" content="#16181b">
${GSC_VERIFICATION ? `<meta name="google-site-verification" content="${escHtml(GSC_VERIFICATION)}">\n` : ''}${BING_VERIFICATION ? `<meta name="msvalidate.01" content="${escHtml(BING_VERIFICATION)}">\n` : ''}${article ? `<meta property="og:type" content="article">\n<meta property="article:published_time" content="${article.published}">\n<meta property="article:modified_time" content="${LASTMOD_TOKEN}">` : '<meta property="og:type" content="website">'}
<meta property="og:site_name" content="Mobile Tyre Runner">
<meta property="og:locale" content="en_GB">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE}/images/${image}">
<meta property="og:image:width" content="${iw}">
<meta property="og:image:height" content="${ih}">
<meta property="og:image:alt" content="${imageAlt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="${SITE}/images/${image}">
<meta name="geo.region" content="GB-NTT">
<meta name="geo.placename" content="Nottingham">
<meta name="geo.position" content="${COMPANY.lat};${COMPANY.lng}">
<meta name="ICBM" content="${COMPANY.lat}, ${COMPANY.lng}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="alternate" type="application/rss+xml" title="Mobile Tyre Runner tyre guides" href="/feed.xml">
<link rel="preload" href="/fonts/barlow-condensed-700-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/barlow-400-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css?v=${ASSET_V['styles.css']}">
<script>
  // Google Consent Mode v2: everything off until the visitor accepts cookies.
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  var mtrConsent = null; try { mtrConsent = localStorage.getItem('mtr_consent'); } catch (e) {}
  var mtrState = mtrConsent === 'granted' ? 'granted' : 'denied';
  gtag('consent', 'default', { ad_storage: mtrState, ad_user_data: mtrState, ad_personalization: mtrState, analytics_storage: mtrState, wait_for_update: 500 });
  gtag('set', 'ads_data_redaction', true);
</script>
<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM}');</script>
<!-- End Google Tag Manager -->
<script type="application/ld+json">
${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 1)}
</script>
</head>
<body>
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<a class="skip-link" href="#main">Skip to content</a>
`;
}

function header(active) {
  const cur = key => (active === key ? ' aria-current="page"' : '');
  return `<div class="topbar">24/7 emergency helpline, <a href="${TEL}">${PHONE}</a>. We aim to reach you in 30–45 minutes.</div>
<header class="site-header">
  <div class="container header-inner">
    <a class="logo" href="/" aria-label="Mobile Tyre Runner home"><img src="/images/logo.png" alt="Mobile Tyre Runner" width="241" height="158"></a>
    <nav class="nav" aria-label="Main">
      <ul>
        <li><a href="/"${cur('home')}>Home</a></li>
        <li class="has-sub"><a href="/#services"${cur('services')}>Services</a>
          <div class="sub">${services.map(s => `<a href="/services/${s.slug}"${cur(s.slug)}>${s.nav}</a>`).join('')}</div>
        </li>
        <li class="has-sub"><a href="/#areas"${cur('areas')}>Areas</a>
          <div class="sub sub-wide">${areas.map(a => `<a href="/areas/${a.slug}"${cur(a.slug)}>${a.name}</a>`).join('')}${towns.map(t => `<a href="/areas/${t.slug}"${cur(t.slug)}>${shortName(t)}</a>`).join('')}</div>
        </li>
        <li><a href="/guides"${cur('guides')}>Guides</a></li>
        <li><a href="/about"${cur('about')}>About</a></li>
        <li><a href="/#faq">FAQ</a></li>
        <li><a href="/contact"${cur('contact')}>Request a callback</a></li>
      </ul>
    </nav>
    ${callBtn('header-call')}
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-nav" aria-label="Menu">${icon.menu}</button>
  </div>
  <nav class="mobile-nav" id="mobile-nav" aria-label="Mobile">
    <ul>
      <li><a href="/">Home</a></li>
      <li class="label">Services</li>
      ${services.map(s => `<li class="indent"><a href="/services/${s.slug}">${s.nav}</a></li>`).join('\n      ')}
      <li class="label">Areas we cover</li>
      ${areas.map(a => `<li class="indent"><a href="/areas/${a.slug}">${a.name}</a></li>`).join('\n      ')}
      ${towns.map(t => `<li class="indent"><a href="/areas/${t.slug}">${shortName(t)}</a></li>`).join('')}
      <li><a href="/guides">Tyre guides</a></li>
      <li><a href="/about">About us</a></li>
      <li><a href="/#faq">FAQ</a></li>
      <li><a href="/contact">Request a callback</a></li>
    </ul>
  </nav>
</header>
`;
}

function footer() {
  return `<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div>
        <img src="/images/logo.png" alt="Mobile Tyre Runner" width="140" height="92" loading="lazy" decoding="async">
        <p style="margin-top:14px">24 hour mobile tyre fitting and repair. We come to you at the roadside, at home or at work.</p>
        <a class="footer-phone" href="${TEL}">${PHONE}</a><br>
        <a href="${WA}">WhatsApp us</a>
        <div><span class="payments"><img src="/images/card-payments.png" alt="Card payments accepted: Visa, Visa Electron, Mastercard, Maestro, Cirrus, Solo, Switch" width="405" height="35" loading="lazy" decoding="async"></span></div>
      </div>
      <div>
        <h3>Services</h3>
        <ul>${services.map(s => `<li><a href="/services/${s.slug}">${s.nav}</a></li>`).join('')}</ul>
      </div>
      <div>
        <h3>Areas</h3>
        <ul>${areas.map(a => `<li><a href="/areas/${a.slug}">${a.name}</a></li>`).join('')}${towns.map(t => `<li><a href="/areas/${t.slug}">Mobile tyres ${shortName(t)}</a></li>`).join('')}</ul>
      </div>
      <div>
        <h3>Help</h3>
        <ul>
          <li><a href="/contact">Request a callback</a></li>
          <li><a href="/about">About us</a></li>
          <li><a href="/guides">Tyre guides</a></li>
          <li><a href="/#faq">FAQ</a></li>
          <li><a href="/terms">Terms &amp; conditions</a></li>
          <li><a href="/privacy-policy">Privacy policy</a></li>
          <li><a href="#" data-cookie-settings>Cookie settings</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>&copy; <span id="year">2026</span> ${COMPANY.legalName}. Registered in England and Wales, company no. ${COMPANY.number}. Registered office: ${ADDRESS_TEXT}.</span>
      <span>Open 24 hours, 7 days a week</span>
    </div>
  </div>
</footer>

<a class="wa-float" href="${WA}" aria-label="Chat with us on WhatsApp">${icon.waLogo}<span class="wa-float-label">Chat with us</span></a>

<div class="callbar">
  ${callBtn()}
  ${waBtn()}
</div>

<div class="cookie" id="cookie-banner" role="dialog" aria-label="Cookie preferences" hidden>
  <p>We use cookies to measure how our adverts perform. Nothing is set until you accept. <a href="/privacy-policy#cookies">More info</a></p>
  <div class="btn-row">
    <button class="btn btn-call" type="button" data-consent="accept">Accept</button>
    <button class="btn btn-ghost" type="button" data-consent="decline">Decline</button>
  </div>
</div>

<script src="/script.js?v=${ASSET_V['script.js']}" defer></script>
</body>
</html>
`;
}

let formCount = 0;
// Instant quote card (same design and fields as the One Stop Mobile Tyres quote form).
// script.js opens WhatsApp to WA_NUMBER with the details and emails a copy via /api/callback.
// Without JavaScript the form posts to /api/callback and lands on /thank-you.
function callbackForm({ service = '', titleTag = 'h2' } = {}) {
  const n = ++formCount;
  const id = `qq-${n}`;
  return `<div class="quote-card">
  <div class="quote-card-inner">
    <div class="quote-head">
      <span class="quote-bolt" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg></span>
      <${titleTag} class="quote-title" id="${id}-title">Get Your <span class="accent">Instant Quote</span> Now</${titleTag}>
      <p class="quote-sub">Fill in your details and we’ll send you a price</p>
    </div>
    <form class="callback-form quote-form" action="/api/callback" method="post" data-wa="${WA_NUMBER}" aria-labelledby="${id}-title" novalidate>
      <div class="quote-grid">
        <div class="qf"><label for="${id}-name">Full Name</label><input id="${id}-name" name="name" type="text" autocomplete="name" required maxlength="80" placeholder="e.g. John Smith"></div>
        <div class="qf"><label for="${id}-reg">Vehicle Registration</label><input id="${id}-reg" name="registration" type="text" autocomplete="off" autocapitalize="characters" required maxlength="10" placeholder="e.g. AB12 CDE"></div>
        <div class="qf"><label for="${id}-size">Tyre Size</label><input id="${id}-size" name="tyreSize" type="text" autocomplete="off" maxlength="30" placeholder="e.g. 205/55 R16 (if known)"></div>
        <div class="qf"><label for="${id}-postcode">Postcode</label><input id="${id}-postcode" name="postcode" type="text" autocomplete="postal-code" autocapitalize="characters" required maxlength="10" placeholder="e.g. NG1 5FS"></div>
        <div class="qf qf-wide"><label for="${id}-phone">Contact Number</label><input id="${id}-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required pattern="[0-9+()\\s-]{10,20}" maxlength="20" title="Please enter a valid phone number" placeholder="07XXX XXXXXX"></div>
      </div>
      ${service ? `<input type="hidden" name="service" value="${service}">` : ''}
      <div class="hp" aria-hidden="true"><label for="${id}-company">Company</label><input id="${id}-company" name="company" type="text" tabindex="-1" autocomplete="off"></div>
      <button class="quote-submit" type="submit">Get My Quote</button>
      <p class="quote-note">We’ll reply on WhatsApp with a price. No obligation.</p>
      <p class="form-status" role="alert"></p>
    </form>
    <div class="quote-done" role="status" hidden>
      <p class="quote-done-title">Thanks, WhatsApp should now be open with your details.</p>
      <p>Press send and we’ll reply with a quote. Prefer to talk? <a href="${TEL}">Call ${PHONE}</a>.</p>
      <p class="quote-done-actions"><a class="btn btn-wa quote-wa-again" href="${WA}" target="_blank" rel="noopener">${icon.wa} Open WhatsApp again</a> <button class="quote-edit" type="button">Edit details</button></p>
    </div>
  </div>
</div>`;
}

// Callback form placed straight after the hero on every main page.
const formSection = ({ service = '' } = {}) => `<section class="form-section" id="callback">
  <div class="container">
    ${callbackForm({ service })}
  </div>
</section>`;

// "Get a free quote" block, the last section before the footer.
const quoteSection = ({ place = '' } = {}) => `<section class="quote-section">
  <div class="container quote-inner">
    <div>
      <p class="kicker">Free quote, no obligation</p>
      <h2>Get a free quote${place ? ` in ${place}` : ''}</h2>
      <p class="lead">Call or WhatsApp us for a price and an honest arrival time, or <a href="#callback">get an instant quote</a> using the form.</p>
      <ul class="checklist">
        <li>${tick} <span>Price agreed before we set off</span></li>
        <li>${tick} <span>We aim to be with you in 30–45 minutes</span></li>
        <li>${tick} <span>Open 24 hours, 7 days a week</span></li>
      </ul>
    </div>
    <div>
      <p class="quote-note">Stuck at the roadside right now? Calling is fastest.</p>
      <div class="btn-row">${callBtn('btn-big')}${waBtn('btn-big')}</div>
    </div>
  </div>
</section>`;

const ctaBand = (line = 'Flat tyre? We’ll come to you.') => `<section class="cta-band">
  <div class="container cta-inner">
    <div>
      <h2>${line}</h2>
      <p style="margin:0">Free 24/7 helpline. Call now for a free quote.</p>
    </div>
    <div class="btn-row">${callBtn('btn-big')}${waBtn('btn-big')}</div>
  </div>
</section>`;

const faqBlock = (items, id = 'faq') => `<div class="faq" id="${id}-list">
${items.map(([q, a]) => `  <details><summary>${q}</summary><p>${a}</p></details>`).join('\n')}
</div>`;

// The FAQ is part of the page at `url`, so it gets the page URL and points at the main WebPage entity.
const faqSchema = (items, url) => ({
  '@type': 'FAQPage', '@id': SITE + url + '#faq', url: SITE + url, isPartOf: { '@id': SITE + url + '#webpage' }, inLanguage: 'en-GB',
  mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});

// Voice / answer-engine hint: the H1 and the intro paragraph answer "what is this page about".
const speakable = { '@type': 'SpeakableSpecification', cssSelector: ['h1', '.hero-lead'] };
const howToSchema = (id, name, steps) => ({
  '@type': 'HowTo', '@id': id, name,
  step: steps.map(([n, t], i) => ({ '@type': 'HowToStep', position: i + 1, name: n, text: t })),
});
const itemListSchema = (id, name, items) => ({
  '@type': 'ItemList', '@id': id, name, numberOfItems: items.length,
  itemListElement: items.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, url: SITE + u })),
});
const imageObj = f => ({ '@type': 'ImageObject', url: `${SITE}/images/${f}`, width: IMG[f][0], height: IMG[f][1] });
const serviceCatalog = name => ({ '@type': 'OfferCatalog', name, itemListElement: services.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, url: `${SITE}/services/${s.slug}` } })) });

// Area page title; drops ", 24/7" for long place names so the title stays within ~60 characters (Google truncates longer ones).
const areaTitle = n => [`Mobile Tyre Fitting ${n}, 24/7 | Mobile Tyre Runner`, `Mobile Tyre Fitting ${n} | Mobile Tyre Runner`].find(x => x.length <= 60) || `Mobile Tyre Fitting ${n} | Mobile Tyre Runner`;

const crumbSchema = list => ({
  '@type': 'BreadcrumbList',
  '@id': SITE + list[list.length - 1][1] + '#breadcrumb',
  itemListElement: list.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + url })),
});

// grid-4 when another service page lists the rest (exclude set), grid-3 everywhere else.
const serviceCards = (exclude) => services.filter(s => s.slug !== exclude).map(s => `
    <a class="service-card" href="/services/${s.slug}">
      <div class="media">${pic(s.img, s.alt, exclude ? SIZES.grid4 : SIZES.grid3)}</div>
      <div class="body"><h3>${s.name}</h3><p>${s.short}</p><span class="more">Find out more →</span></div>
    </a>`).join('');

const areaCards = (exclude) => areas.filter(a => a.slug !== exclude).map(a => `
    <a class="area-card" href="/areas/${a.slug}">
      <h3>${a.name}</h3><p>${a.blurb}</p><span class="more">Mobile tyres in ${a.name} →</span>
    </a>`).join('');

const guideUrl = g => `/guides/${g.slug}`;
const guidesFor = slug => guides.filter(g => g.services.includes(slug)).slice(0, 6); // newest first
const guideCards = list => list.map(g => `
    <a class="guide-card" href="${guideUrl(g)}">
      <h3>${g.nav}</h3><p>${g.short}</p><span class="more">Read the guide →</span>
    </a>`).join('');

// Tyre advice block on county and town pages: the newest guide plus two that vary from page to page, so every guide gets
// links from local pages. The two come from the seven oldest guides, which keeps them the same when a guide is added.
const localGuides = (i, name) => {
  const pool = guides.slice(-7);
  const list = [...new Set([guides[0], pool[(i * 2) % pool.length], pool[(i * 2 + 1) % pool.length]])];
  return `<section class="section">
  <div class="container">
    <div class="section-head"><p class="kicker">Tyre advice</p><h2>Tyre guides for ${name} drivers</h2></div>
    <div class="grid grid-3">${guideCards(list)}
    </div>
    <p style="margin-top:20px"><a href="/guides">See all tyre guides →</a></p>
  </div>
</section>

`;
};

/* ------------------------------------------------------------------ pages */

// URL path of a generated HTML file (areas/x.html -> /areas/x, index.html -> /).
const urlOfFile = rel => rel === 'index.html' ? '/' : '/' + rel.replace(/\\/g, '/').replace(/\.html$/, '');
function stampLastmod(rel, html, published) {
  if (!rel.endsWith('.html')) return html;
  const url = urlOfFile(rel);
  const pick = re => (html.match(re) || [''])[0];
  const fingerprint = [pick(/<title>[\s\S]*?<\/title>/), pick(/<meta name="description"[^>]*>/), pick(/<link rel="canonical"[^>]*>/), pick(/<main[\s\S]*<\/main>/).replace(GUIDE_CARD_RE, '').replace(/\bqq-\d+/g, 'qq') /* form ids are a running count */].join('\n');
  const hash = require('crypto').createHash('sha256').update(fingerprint).digest('hex').slice(0, 16);
  const prev = lastmodOld[url];
  const date = prev && (prev.hash === hash || LASTMOD_KEEP) ? prev.lastmod : !prev && published ? published : UPDATED;
  lastmodNew[url] = { lastmod: date, hash };
  html = html.split(UPDATED_LINE_TOKEN).join(date === published ? '' : ` Updated <time datetime="${LASTMOD_TOKEN}">${LASTMOD_TEXT_TOKEN}</time>.`);
  return html.split(LASTMOD_TEXT_TOKEN).join(dateText(date)).split(LASTMOD_TOKEN).join(date);
}

function writePage(rel, html, published) {
  html = stampLastmod(rel, html, published);
  // Preload the hero (LCP) image so it starts downloading with the CSS. AVIF only: browsers without AVIF skip it.
  const hero = html.match(/<div class="hero-bg"><picture><source type="image\/avif" srcset="([^"]+)" sizes="([^"]+)">/);
  if (hero) html = html.replace('<link rel="stylesheet" href="/styles.css', `<link rel="preload" as="image" type="image/avif" imagesrcset="${hero[1]}" imagesizes="${hero[2]}" fetchpriority="high">\n<link rel="stylesheet" href="/styles.css`);
  const file = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  console.log('wrote', rel);
}

// Home
writePage('index.html',
  head({
    title: '24 Hour Mobile Tyre Fitting & Repair | Mobile Tyre Runner',
    desc: '24/7 mobile tyre fitting, roadside tyre change and puncture repair in Nottinghamshire & Lincolnshire. With you in 30–45 mins. Call 07923 141938.',
    url: '/',
    imageAlt: 'Mobile Tyre Runner van on a driveway beside a car having a new tyre fitted',
    pageExtra: { mainEntity: { '@id': BIZ }, speakable, mentions: services.map(sv => ({ '@id': `${SITE}/services/${sv.slug}#service` })) },
    schema: [
      faqSchema(homeFaqs, '/'),
      howToSchema(SITE + '/#howto', 'How to get a mobile tyre fitter from Mobile Tyre Runner', homeSteps),
      itemListSchema(SITE + '/#services-list', 'Mobile tyre services', services.map(sv => [sv.name, `/services/${sv.slug}`])),
      itemListSchema(SITE + '/#areas-list', 'Areas covered', [...areas, ...towns].map(x => [x.name, `/areas/${x.slug}`])),
    ],
  }) + header('home') + `
<main id="main">
<section class="hero">
  <div class="hero-bg">${heroPic('van-driveway-home.jpg')}</div>
  <div class="container">
    <span class="hero-eyebrow"><span class="pulse" aria-hidden="true"></span> Open now, 24 hours a day</span>
    <h1>24 hour mobile <span class="accent">tyre fitting</span> &amp; repair</h1>
    <p class="hero-lead">Flat tyre, puncture or blowout? We come to you at the roadside, at home or at work, day or night.</p>
    <div class="btn-row">${callBtn('btn-big')}${waBtn('btn-big')}</div>
    <p class="hero-phone">Free 24/7 helpline. Call for a free quote.</p>
    <ul class="hero-points">
      <li>${tick} We aim to be with you in 30–45 minutes</li>
      <li>${tick} Roadside tyre change, fitting or puncture repair</li>
      <li>${tick} Quality tyres, all brands &amp; sizes</li>
    </ul>
  </div>
</section>
<div class="chevrons" aria-hidden="true"></div>
${formSection()}
<section class="trust" aria-label="Why drivers call us">
  <div class="container">
    <ul>
      <li><div><strong>24/7</strong>Open every day and night</div></li>
      <li><div><strong>30–45 min</strong>Typical arrival time</div></li>
      <li><div><strong>2 counties</strong>Notts &amp; Lincs</div></li>
      <li><div><strong>Card</strong>Card payments accepted</div></li>
    </ul>
  </div>
</section>

<section class="section" id="services">
  <div class="container">
    <div class="section-head">
      <p class="kicker">Our 24 hour services</p>
      <h2>Whatever’s wrong with your tyre, we come to you</h2>
      <p class="lead">No tow truck, no garage queue. Our fitted-out van brings everything needed to get you back on the road.</p>
    </div>
    <div class="grid grid-3">${serviceCards()}
    </div>
  </div>
</section>

${reviewsSection({ alt: true })}
<section class="section section-dark">
  <div class="container split">
    <div>
      <p class="kicker">How it works</p>
      <h2>Back on the road in three steps</h2>
      <ol class="steps grid" style="gap:28px">
        ${homeSteps.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('\n        ')}
      </ol>
      <div class="btn-row" style="margin-top:28px">${callBtn()}</div>
    </div>
    <div class="photo tall">${pic('car-park-tesla.jpg', 'Mobile Tyre Runner van with 24 hour emergency call out livery parked beside a Tesla', SIZES.split)}</div>
  </div>
</section>

<section class="section" id="areas">
  <div class="container">
    <div class="section-head">
      <p class="kicker">Areas we cover</p>
      <h2>Across Nottinghamshire and Lincolnshire</h2>
      <p class="lead">We aim to be with you in 30–45 minutes. Not sure if we cover your location? Call us to check.</p>
    </div>
    <div class="grid grid-4" style="--x:0">${areaCards()}
    </div>
    <h3 style="margin-top:32px">Popular towns</h3>
    <ul class="towns">${towns.map(t => `<li><a href="/areas/${t.slug}">Mobile tyre fitting ${shortName(t)}</a></li>`).join('')}</ul>
  </div>
</section>

<section class="section section-alt" id="why-choose-us">
  <div class="container split reverse">
    <div>
      <p class="kicker">Why choose us</p>
      <h2>A local tyre fitter you can rely on at 3am</h2>
      <ul class="checklist">
        <li>${tick} <span><strong>Fast response.</strong> We aim to reach you in 30–45 minutes.</span></li>
        <li>${tick} <span><strong>Experienced tyre technicians</strong> who do this every day.</span></li>
        <li>${tick} <span><strong>Mobile service.</strong> We come to you, wherever the car is.</span></li>
        <li>${tick} <span><strong>Competitive prices</strong>, quoted before we set off.</span></li>
        <li>${tick} <span><strong>24 hour service</strong> you can rely on, every day of the year.</span></li>
      </ul>
      <div class="btn-row">${callBtn()}${waBtn()}</div>
    </div>
    <div class="photo">${pic('van-and-citroen.jpg', 'Mobile Tyre Runner van parked next to a car on a trolley jack', SIZES.split)}</div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head">
      <p class="kicker">Recent jobs</p>
      <h2>Out on the road</h2>
    </div>
    <div class="gallery">
      <figure>${pic('roadside-tyre-change.jpg', 'Roadside tyre change on a hill with the van parked alongside', gallerySizes('roadside-tyre-change.jpg'))}</figure>
      <figure>${pic('workplace-car-park-bmw.jpg', 'BMW on a jack in an office car park', gallerySizes('workplace-car-park-bmw.jpg'))}</figure>
      <figure>${pic('night-call-out.jpg', 'Evening call-out with van headlights on beside a Land Rover', gallerySizes('night-call-out.jpg'))}</figure>
      <figure>${pic('home-driveway-kia.jpg', 'Tyre fitting on a home driveway', gallerySizes('home-driveway-kia.jpg'))}</figure>
      <figure>${pic('kerbside-wheel-off.jpg', 'Wheel removed at the kerbside', gallerySizes('kerbside-wheel-off.jpg'))}</figure>
      <figure>${pic('roadside-mercedes.jpg', 'Mercedes on a jack at the roadside', gallerySizes('roadside-mercedes.jpg'))}</figure>
      <figure>${pic('van-driveway-home.jpg', 'Van on a new-build driveway next to a red Ford Fiesta', gallerySizes('van-driveway-home.jpg'))}</figure>
      <figure>${pic('car-park-tesla.jpg', 'Van beside a Tesla in a retail car park', gallerySizes('car-park-tesla.jpg'))}</figure>
    </div>
  </div>
</section>

<section class="section section-alt" id="faq">
  <div class="container">
    <div class="section-head">
      <p class="kicker">Questions</p>
      <h2>Frequently asked questions</h2>
    </div>
    ${faqBlock(homeFaqs)}
  </div>
</section>

<section class="section" id="guides">
  <div class="container">
    <div class="section-head">
      <p class="kicker">Tyre advice</p>
      <h2>Tyre guides</h2>
      <p class="lead">Straight answers to the tyre questions we’re asked every day, from a flat on the motorway to the UK tread depth law.</p>
    </div>
    <div class="grid grid-3">${guideCards(guides.slice(0, 6))}
    </div>
    <p style="margin-top:20px"><a href="/guides">See all tyre guides →</a></p>
  </div>
</section>

${ctaBand()}
${quoteSection()}
</main>
` + footer());

// Service pages
for (const s of services) {
  const url = `/services/${s.slug}`;
  writePage(`services/${s.slug}.html`,
    head({
      title: s.title, desc: s.desc, url, image: s.img, imageAlt: s.alt, crumbs: true,
      pageExtra: { mainEntity: { '@id': SITE + url + '#service' }, speakable, ...(s.keywords ? { keywords: s.keywords.join(', ') } : {}) },
      schema: [
        {
          '@type': 'Service', '@id': SITE + url + '#service', name: s.name, alternateName: s.h1, serviceType: s.nav, description: s.intro,
          category: 'Mobile tyre fitting and repair',
          url: SITE + url, image: imageObj(s.img), mainEntityOfPage: { '@id': SITE + url + '#webpage' },
          audience: { '@type': 'Audience', audienceType: 'Drivers of cars, 4x4s and light vans' },
          termsOfService: SITE + '/terms',
          isRelatedTo: services.filter(o => o.slug !== s.slug).map(o => ({ '@id': `${SITE}/services/${o.slug}#service` })),
          provider: { '@id': BIZ }, brand: { '@id': BIZ },
          areaServed: [...areas.map(countyPlace), ...towns.flatMap(cityPlaces)],
          hoursAvailable: business.openingHoursSpecification,
          availableChannel: { '@type': 'ServiceChannel', servicePhone: { '@type': 'ContactPoint', telephone: '+447923141938' }, serviceUrl: SITE + '/contact' },
          offers: { '@type': 'Offer', priceCurrency: 'GBP', availability: 'https://schema.org/InStock', description: 'Free, no-obligation quote by phone or WhatsApp before we set off.', areaServed: areas.map(countyPlace), seller: { '@id': BIZ } },
        },
        howToSchema(SITE + url + '#howto', `How our ${s.nav.toLowerCase()} works`, s.steps),
        faqSchema(s.faqs, url),
        crumbSchema([['Home', '/'], [s.nav, url]]),
      ],
    }) + header(s.slug) + `
<main id="main">
<section class="hero page-hero">
  <div class="hero-bg">${heroPic(s.img)}</div>
  <div class="container">
    <p class="breadcrumb"><a href="/">Home</a> / <a href="/#services">Services</a> / ${s.nav}</p>
    <span class="hero-eyebrow"><span class="pulse" aria-hidden="true"></span> Available 24/7</span>
    <h1>${s.h1}</h1>
    <p class="hero-lead">${s.intro}</p>
    <div class="btn-row">${callBtn('btn-big')}${waBtn('btn-big')}</div>
  </div>
</section>
<div class="chevrons" aria-hidden="true"></div>
${formSection({ service: s.name })}

<section class="section">
  <div class="container split">
    <div>
      <p class="kicker">What’s included</p>
      <h2>${s.name}</h2>
      <ul class="checklist">
        ${s.what.map(w => `<li>${tick} <span>${w}</span></li>`).join('\n        ')}
      </ul>
      <p>Covering Nottinghamshire and Lincolnshire, 24 hours a day. We aim to be with you in 30–45 minutes.</p>
      <div class="btn-row">${callBtn()}</div>
    </div>
    <div class="photo">${pic(s.extraImg, s.extraAlt, SIZES.split)}</div>
  </div>
</section>
${s.types ? `
<section class="section section-alt">
  <div class="container">
    <div class="section-head">
      <p class="kicker">Our emergency services</p>
      <h2>24 hour emergency tyre services</h2>
      <p class="lead">A fully equipped mobile tyre workshop sent to your vehicle any time of day or night, at the roadside, on your driveway or in the work car park.</p>
    </div>
    <div class="grid grid-3">${s.types.map(([img, alt, h, p, href, label]) => `
    <a class="service-card" href="${href}">
      <div class="media">${pic(img, alt, SIZES.grid3)}</div>
      <div class="body"><h3>${h}</h3><p>${p}</p><span class="more">${label} →</span></div>
    </a>`).join('')}
    </div>
  </div>
</section>
` : ''}${s.why ? `
<section class="section">
  <div class="container split reverse">
    <div>
      <p class="kicker">Why choose us</p>
      <h2>Why drivers call us for emergency tyre fitting</h2>
      <ul class="checklist">
        ${s.why.map(([b, t]) => `<li>${tick} <span><strong>${b}</strong> ${t}</span></li>`).join('\n        ')}
      </ul>
      <div class="btn-row">${callBtn()}${waBtn()}</div>
    </div>
    <div class="photo">${pic('car-park-tesla.jpg', 'Mobile Tyre Runner van with 24 hour emergency call out livery parked beside a Tesla', SIZES.split)}</div>
  </div>
</section>
` : ''}<section class="section section-dark">
  <div class="container">
    <div class="section-head"><p class="kicker">How it works</p><h2>${s.types ? 'Get your emergency tyre fitted in 3 simple steps' : 'Simple, fast, done where you are'}</h2></div>
    <ol class="steps grid grid-3">
      ${s.steps.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('\n      ')}
    </ol>
  </div>
</section>

${s.seo ? `<section class="section">
  <div class="container prose">
    ${s.seo.map(([h, ps]) => `<h2>${h}</h2>
    ${ps.map(p => `<p>${p}</p>`).join('\n    ')}`).join('\n    ')}
    <div class="btn-row">${callBtn()}${waBtn()}</div>
  </div>
</section>

` : ''}${reviewsSection()}
<section class="section section-alt">
  <div class="container">
    <div class="section-head">
      <p class="kicker">Questions</p>
      <h2>${s.nav}: FAQs</h2>
    </div>
    ${faqBlock(s.faqs)}
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head"><p class="kicker">Areas</p><h2>Where we cover</h2></div>
    <ul class="towns">${areas.map(a => `<li><a href="/areas/${a.slug}">${a.name}</a></li>`).join('')}${towns.map(t => `<li><a href="/areas/${t.slug}">${s.nav} ${shortName(t)}</a></li>`).join('')}</ul>
    <div class="section-head" style="margin-top:56px"><p class="kicker">Other services</p><h2>We can also help with</h2></div>
    <div class="grid grid-4">${serviceCards(s.slug)}
    </div>${guidesFor(s.slug).length ? `
    <div class="section-head" style="margin-top:56px"><p class="kicker">Tyre advice</p><h2>Helpful guides</h2></div>
    <div class="grid grid-3">${guideCards(guidesFor(s.slug))}
    </div>
    <p style="margin-top:20px"><a href="/guides">See all tyre guides →</a></p>` : ''}
  </div>
</section>

${ctaBand()}
${quoteSection()}
</main>
` + footer());
}

// Area pages
for (const a of areas) {
  const url = `/areas/${a.slug}`;
  const faqs = [
    [`How fast can you reach me in ${a.name}?`, `We aim to be with you within 30–45 minutes. When you call, we’ll give you an honest arrival time based on exactly where you are in ${a.name}.`],
    [`Do you cover the motorways and main roads in ${a.name}?`, `Yes. We regularly help drivers on ${a.roads}. If you’re on a motorway, get behind the barrier and tell us the junction or marker post number.`],
    [`Is your ${a.name} service really 24/7?`, 'Yes. Our helpline is open 24 hours a day, 7 days a week, including weekends and bank holidays.'],
    ['How much will it cost?', 'It depends on your tyre size, brand and the job. Call or WhatsApp us for a free quote before we set off.'],
    [`Which towns in ${a.name} do you cover?`, `All of ${a.name}, including ${a.towns.slice(0, -1).join(', ')} and ${a.towns[a.towns.length - 1]}, plus the villages in between. Not sure? Call ${PHONE} and we’ll check.`],
    [`Can you fit tyres at my home or work in ${a.name}?`, 'Yes. We fit tyres on driveways, on the street outside your house and in work car parks, as long as there’s safe, level ground to jack the car up. You don’t need to be with the car the whole time.'],
  ];
  const countyTowns = towns.filter(t => t.county === a.slug);
  const countyPc = pcSort(countyTowns.flatMap(t => t.pc));
  writePage(`areas/${a.slug}.html`,
    head({
      title: areaTitle(a.name),
      desc: `24/7 mobile tyre fitting & puncture repair across ${a.name}: ${a.towns.slice(0, 3).join(', ')} and more. Roadside, home or work, with you in 30–45 mins.`,
      url, image: a.img, imageAlt: a.alt, crumbs: true,
      pageExtra: { mainEntity: { '@id': SITE + url + '#service' }, speakable },
      schema: [
        {
          '@type': 'Service', '@id': SITE + url + '#service', name: `Mobile tyre fitting in ${a.name}`, serviceType: 'Mobile tyre fitting and repair',
          description: `24 hour mobile tyre fitting, roadside tyre change, puncture repair and locking wheel nut removal across ${a.name}, including ${a.towns.slice(0, 6).join(', ')}. We come to you at the roadside, at home or at work.`,
          url: SITE + url, image: imageObj(a.img), mainEntityOfPage: { '@id': SITE + url + '#webpage' },
          provider: { '@id': BIZ },
          areaServed: { ...countyPlace(a), containsPlace: a.towns.map(n => ({ '@type': 'City', name: n })) },
          hoursAvailable: business.openingHoursSpecification,
          availableChannel: { '@type': 'ServiceChannel', servicePhone: { '@type': 'ContactPoint', telephone: '+447923141938' }, serviceUrl: SITE + '/contact' },
          hasOfferCatalog: serviceCatalog(`Mobile tyre services in ${a.name}`),
        },
        itemListSchema(SITE + url + '#towns-list', `Town pages in ${a.name}`, countyTowns.map(t => [t.name, `/areas/${t.slug}`])),
        faqSchema(faqs, url),
        crumbSchema([['Home', '/'], [a.name, url]]),
      ],
    }) + header(a.slug) + `
<main id="main">
<section class="hero page-hero">
  <div class="hero-bg">${heroPic(a.img)}</div>
  <div class="container">
    <p class="breadcrumb"><a href="/">Home</a> / <a href="/#areas">Areas</a> / ${a.name}</p>
    <span class="hero-eyebrow"><span class="pulse" aria-hidden="true"></span> Covering ${a.name} 24/7</span>
    <h1>24 hour mobile tyre fitting in ${a.name}</h1>
    <p class="hero-lead">Flat tyre in ${a.town} or anywhere in ${a.name}? We come to you at the roadside, at home or at work, day or night.</p>
    <div class="btn-row">${callBtn('btn-big')}${waBtn('btn-big')}</div>
    ${heroPostcodes(countyPc)}
  </div>
</section>
<div class="chevrons" aria-hidden="true"></div>
${formSection()}

<section class="section">
  <div class="container split">
    <div>
      <p class="kicker">Mobile tyres, ${a.name}</p>
      <h2>Your local 24 hour tyre fitter</h2>
      ${a.intro.map(p => `<p>${p}</p>`).join('\n      ')}
      <ul class="checklist">
        <li>${tick} <span>Roadside tyre change, supply and fitting</span></li>
        <li>${tick} <span>Puncture repair where it’s safe to repair</span></li>
        <li>${tick} <span>Tyre fitting at home or at work</span></li>
        <li>${tick} <span>Locking wheel nut removal</span></li>
      </ul>
      <div class="btn-row">${callBtn()}</div>
    </div>
    <div class="photo">${pic(a.img, a.alt, SIZES.split)}</div>
  </div>
</section>

<section class="section section-alt">
  <div class="container">
    <div class="section-head">
      <p class="kicker">Towns we cover</p>
      <h2>Across ${a.name}</h2>
      <p class="lead">Including these towns and everywhere in between. Not listed? Call us, we probably cover you.</p>
    </div>
    <ul class="towns">${a.towns.map(name => { const t = towns.find(x => shortName(x) === name || (x.members || []).some(m => m[0] === name)); return t ? `<li><a href="/areas/${t.slug}">${name}</a></li>` : `<li>${name}</li>`; }).join('')}</ul>
    <p style="margin-top:24px">We also cover ${a.roads}.</p>
    <h3 style="margin-top:32px">Our local pages in ${a.name}</h3>
    <ul class="towns">${countyTowns.filter(t => !t.parent).map(t => `<li><a href="/areas/${t.slug}">Mobile tyre fitting ${shortName(t)}</a></li>`).join('')}</ul>${countyTowns.some(t => t.parent) ? `
    <p style="margin-top:16px">Around ${shortName(townBySlug[countyTowns.find(t => t.parent).parent])}:</p>
    <ul class="towns">${countyTowns.filter(t => t.parent).map(t => `<li><a href="/areas/${t.slug}">Mobile tyre fitting ${shortName(t)}</a></li>`).join('')}</ul>` : ''}${postcodeBlock(countyPc, a.name)}
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head"><p class="kicker">Services in ${a.name}</p><h2>What we can do for you</h2></div>
    <div class="grid grid-3">${serviceCards()}
    </div>
  </div>
</section>

${reviewsSection()}
<section class="section section-alt">
  <div class="container">
    <div class="section-head">
      <p class="kicker">Questions</p>
      <h2>Mobile tyres in ${a.name}: FAQs</h2>
    </div>
    ${faqBlock(faqs)}
  </div>
</section>

<section class="section section-dark">
  <div class="container">
    <div class="section-head"><p class="kicker">Nearby</p><h2>We also cover</h2></div>
    <div class="grid grid-3">${areaCards(a.slug)}
    </div>
  </div>
</section>

${localGuides(areas.indexOf(a), a.name)}${ctaBand(`Flat tyre in ${a.name}? We’ll come to you.`)}
${quoteSection({ place: a.name })}
</main>
` + footer());
}

// Town pages
const townFaqsFor = t => {
  const n = shortName(t);
  return [
    ...t.faqs,
    [`Are you open 24 hours in ${n}?`, `Yes. Our helpline is open 24 hours a day, 7 days a week, including weekends and bank holidays, and we cover ${n} day and night.`],
    [`How much does mobile tyre fitting cost in ${n}?`, `It depends on your tyre size, the brand you choose and the job. Call or WhatsApp us on ${PHONE} for a free, no-obligation quote. You’ll know the price before we set off, and you pay by card when the job is done.`],
  ];
};
// "We also cover" links: the town's own `near` list, then towns that list this one as near (so links go both ways).
const nearbyFor = t => [...new Set([...t.near, ...towns.filter(o => o !== t && o.near.includes(t.slug)).map(o => o.slug)])].filter(sl => sl !== t.slug);
for (const t of towns) {
  const url = `/areas/${t.slug}`;
  const county = areas.find(a => a.slug === t.county);
  const n = shortName(t);
  const faqs = townFaqsFor(t);
  const parent = t.parent ? townBySlug[t.parent] : null;
  const children = towns.filter(c => c.parent === t.slug);
  const crumbs = [['Home', '/'], [county.name, `/areas/${county.slug}`], ...(parent ? [[shortName(parent), `/areas/${parent.slug}`]] : []), [n, url]];
  const steps = [
    ['Call or WhatsApp us', `Tell us where you are in ${n}, your car and your tyre size (e.g. 205/55 R16 on the sidewall). A WhatsApp photo is perfect.`],
    ['Free quote and honest ETA', 'We give you a price and a realistic arrival time before we set off, so there are no surprises.'],
    ['We fix it where you are', 'Roadside, driveway or work car park. We fit or repair the tyre on the spot and you pay by card.'],
  ];
  writePage(`areas/${t.slug}.html`,
    head({
      title: t.title || areaTitle(n),
      desc: t.desc,
      url, image: t.img, imageAlt: t.alt, crumbs: true,
      pageExtra: { mainEntity: { '@id': SITE + url + '#service' }, speakable },
      schema: [
        {
          '@type': 'Service', '@id': SITE + url + '#service', name: `Mobile tyre fitting in ${t.name}`, serviceType: 'Mobile tyre fitting and repair',
          category: 'Mobile tyre fitting and repair',
          description: t.intro[0], url: SITE + url, image: imageObj(t.img), mainEntityOfPage: { '@id': SITE + url + '#webpage' },
          provider: { '@id': BIZ }, areaServed: [...cityPlaces(t), ...localPlaces(t)],
          hoursAvailable: business.openingHoursSpecification,
          availableChannel: { '@type': 'ServiceChannel', servicePhone: { '@type': 'ContactPoint', telephone: '+447923141938' }, serviceUrl: SITE + '/contact' },
          offers: { '@type': 'Offer', priceCurrency: 'GBP', availability: 'https://schema.org/InStock', description: 'Free, no-obligation quote by phone or WhatsApp before we set off.', seller: { '@id': BIZ } },
          termsOfService: SITE + '/terms',
          isRelatedTo: [...new Set([county.slug, ...(parent ? [parent.slug] : []), ...children.map(c => c.slug), ...t.near])].map(sl => ({ '@id': `${SITE}/areas/${sl}#service` })),
          hasOfferCatalog: serviceCatalog(`Mobile tyre services in ${n}`),
        },
        howToSchema(SITE + url + '#howto', `How to get a mobile tyre fitter in ${n}`, steps),
        faqSchema(faqs, url),
        crumbSchema(crumbs),
        ...(children.length ? [itemListSchema(SITE + url + '#local-areas', `Mobile tyre fitting areas around ${n}`, children.map(c => [`Mobile tyre fitting ${shortName(c)}`, `/areas/${c.slug}`]))] : []),
      ],
    }) + header(t.slug) + `
<main id="main">
<section class="hero page-hero">
  <div class="hero-bg">${heroPic(t.img)}</div>
  <div class="container">
    <p class="breadcrumb"><a href="/">Home</a> / <a href="/areas/${county.slug}">${county.name}</a> / ${parent ? `<a href="/areas/${parent.slug}">${shortName(parent)}</a> / ` : ''}${n}</p>
    <span class="hero-eyebrow"><span class="pulse" aria-hidden="true"></span> Covering ${n} 24/7</span>
    <h1>Mobile tyre fitting in ${t.name}</h1>
    <p class="hero-lead">${t.lead}</p>
    <div class="btn-row">${callBtn('btn-big')}${waBtn('btn-big')}</div>
    ${heroPostcodes(t.pc)}
  </div>
</section>
<div class="chevrons" aria-hidden="true"></div>
${formSection()}

<section class="section">
  <div class="container split">
    <div>
      <p class="kicker">24 hour tyres, ${n}</p>
      <h2>Your mobile tyre fitter in ${n}</h2>
      ${t.intro.map(p => `<p>${p}</p>`).join('\n      ')}
      <ul class="checklist">
        <li>${tick} <span><a href="/services/emergency-tyre-fitting">24 hour emergency tyre fitting</a> in ${n} for flat tyres, punctures and blowouts</span></li>
        <li>${tick} <span><a href="/services/roadside-tyre-fitting">Roadside tyre change, supply and fitting</a> in ${n}</span></li>
        <li>${tick} <span><a href="/services/puncture-repair">Puncture repair</a> to British Standard BS AU 159, where it’s safe to repair</span></li>
        <li>${tick} <span><a href="/services/home-work-tyre-fitting">Tyre fitting at home or at work</a></span></li>
        <li>${tick} <span><a href="/services/locking-wheel-nut-removal">Locking wheel nut removal</a> when the key is lost or broken</span></li>
      </ul>
      <div class="btn-row">${callBtn()}</div>
    </div>
    <div class="photo">${pic(t.img, t.alt, SIZES.split)}</div>
  </div>
</section>

${t.local ? `<section class="section">
  <div class="container prose">
    ${t.local.map(([h, ps]) => `<h2>${h}</h2>
    ${ps.map(p => `<p>${p}</p>`).join('\n    ')}`).join('\n    ')}
  </div>
</section>

` : ''}<section class="section section-alt">
  <div class="container">
    <div class="section-head">
      <p class="kicker">Where we cover</p>
      <h2>Areas around ${n} we cover</h2>
      <p class="lead">Including these areas (postcodes ${pcText(t.pc)}) and everywhere in between. Not listed? Call us to check.</p>
    </div>
    <ul class="towns">${t.places.map(p => townByName[p] && townByName[p] !== t ? `<li><a href="/areas/${townByName[p].slug}">${p}</a></li>` : `<li>${p}</li>`).join('')}</ul>
    <p style="margin-top:24px">On the road, we help drivers on ${t.roads}.</p>${postcodeBlock(t.pc, n)}${children.length ? `
    <h3 style="margin-top:32px">Local pages around ${n}</h3>
    <ul class="towns">${children.map(c => `<li><a href="/areas/${c.slug}">Mobile tyre fitting ${shortName(c)}</a></li>`).join('')}</ul>` : ''}${parent ? `
    <p style="margin-top:16px">Part of our <a href="/areas/${parent.slug}">mobile tyre fitting service across ${shortName(parent)}</a>.</p>` : ''}
  </div>
</section>

<section class="section section-dark">
  <div class="container">
    <div class="section-head"><p class="kicker">How it works</p><h2>Back on the road in ${n} in three steps</h2></div>
    <ol class="steps grid grid-3">
      ${steps.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('\n      ')}
    </ol>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head"><p class="kicker">Services in ${n}</p><h2>What we can do for you</h2></div>
    <div class="grid grid-3">${serviceCards()}
    </div>
  </div>
</section>

${reviewsSection()}
<section class="section section-alt">
  <div class="container">
    <div class="section-head">
      <p class="kicker">Questions</p>
      <h2>Mobile tyre fitting in ${n}: FAQs</h2>
    </div>
    ${faqBlock(faqs)}
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head"><p class="kicker">Nearby</p><h2>We also cover</h2></div>
    <ul class="towns"><li><a href="/areas/${county.slug}">All of ${county.name}</a></li>${nearbyFor(t).map(s => `<li><a href="/areas/${s}">Mobile tyre fitting ${shortName(townBySlug[s])}</a></li>`).join('')}</ul>
  </div>
</section>

${localGuides(areas.length + towns.indexOf(t), shortName(t))}${ctaBand(`Flat tyre in ${n}? We’ll come to you.`)}
${quoteSection({ place: n })}
</main>
` + footer());
}

// Contact / callback
const contactFaqs = [
  ['What is the fastest way to get help?', `Call ${PHONE}. Our phone line is answered 24 hours a day, 7 days a week, and calling lets us send the nearest van straight away. WhatsApp is just as good if you can’t talk, especially with a location pin and a photo of the tyre.`],
  ['How quickly will you reply to the quote form?', 'The form opens WhatsApp with your details filled in, so your request reaches us as soon as you press send. We reply with a price on WhatsApp or by phone. If you are stuck at the roadside, call instead: it is quicker.'],
  ['Do you have a workshop I can drive to?', 'No. We are a mobile-only business, so there is no walk-in workshop. We come to you at the roadside, at home or at work, anywhere in Nottinghamshire and Lincolnshire.'],
  ['Which areas do you cover?', 'All of Nottinghamshire and Lincolnshire, including Nottingham, Mansfield, Newark, Worksop, Retford, Lincoln, Grantham, Boston, Sleaford, Spalding, Stamford and Louth. Call and tell us where you are, and we will give you an honest arrival time.'],
  ['How do I pay?', 'By card when the job is done. You agree the price with us before we set off, so there are no surprises when we arrive.'],
];
writePage('contact.html',
  head({
    title: 'Contact Us & Request a Callback | Mobile Tyre Runner',
    desc: 'Call 07923 141938 or WhatsApp us 24/7 for mobile tyre fitting or puncture repair, or send your details through our quick form for a free quote.',
    url: '/contact', image: 'night-call-out.jpg', pageType: 'ContactPage', crumbs: true,
    pageExtra: {
      mainEntity: { '@id': BIZ }, speakable,
      potentialAction: [
        { '@type': 'CommunicateAction', name: 'Call Mobile Tyre Runner', target: TEL, recipient: { '@id': BIZ } },
        { '@type': 'CommunicateAction', name: 'WhatsApp Mobile Tyre Runner', target: `https://wa.me/${WA_NUMBER}`, recipient: { '@id': BIZ } },
      ],
    },
    schema: [faqSchema(contactFaqs, '/contact'), crumbSchema([['Home', '/'], ['Request a callback', '/contact']])],
  }) + header('contact') + `
<main id="main">
<section class="hero page-hero">
  <div class="hero-bg">${heroPic('night-call-out.jpg')}</div>
  <div class="container split" style="align-items:start">
    <div>
      <p class="breadcrumb"><a href="/">Home</a> / Request a callback</p>
      <h1>Get in touch</h1>
      <p class="hero-lead">Stuck at the roadside? Call us now. That’s always the fastest way to get help.</p>
      <div class="btn-row">${callBtn('btn-big')}${waBtn('btn-big')}</div>
      <ul class="hero-points">
        <li>${tick} Free 24/7 helpline</li>
        <li>${tick} Free quote before we set off</li>
        <li>${tick} We aim to be with you in 30–45 minutes</li>
      </ul>
    </div>
    ${callbackForm()}
  </div>
</section>
<div class="chevrons" aria-hidden="true"></div>

<section class="section">
  <div class="container split" style="align-items:start">
    <div>
      <p class="kicker">Contact details</p>
      <h2>Call, WhatsApp or request a quote</h2>
      <ul class="checklist">
        <li>${tick} <span><strong>Phone, 24/7:</strong> <a href="${TEL}">${PHONE}</a>. The fastest way to get help if you are stuck.</span></li>
        <li>${tick} <span><strong>WhatsApp:</strong> <a href="${WA}">message us</a> with your location pin and a photo of the tyre.</span></li>
        <li>${tick} <span><strong>Quote form:</strong> fill in the form above and we reply with a price.</span></li>
        <li>${tick} <span><strong>Opening hours:</strong> 24 hours a day, 7 days a week, including weekends and bank holidays.</span></li>
        <li>${tick} <span><strong>Areas covered:</strong> <a href="/areas/nottinghamshire">Nottinghamshire</a> and <a href="/areas/lincolnshire">Lincolnshire</a>.</span></li>
      </ul>
      <p>We are a mobile-only business with no walk-in workshop: we come to you. ${COMPANY.legalName} is registered in England and Wales (company no. ${COMPANY.number}), registered office ${ADDRESS_TEXT}.</p>
    </div>
    <div>
      <p class="kicker">Before you call</p>
      <h2>What to have ready</h2>
      <p>A few details help us bring the right tyre and tools first time, and give you an accurate price and arrival time:</p>
      <ul class="checklist">
        <li>${tick} <span><strong>Where you are:</strong> postcode, road name, junction or landmark, or a WhatsApp location pin.</span></li>
        <li>${tick} <span><strong>Your tyre size:</strong> it is on the tyre sidewall, for example 205/55 R16 91V. Not sure? See <a href="/guides/how-to-read-tyre-size">how to read your tyre size</a>, or send us a photo.</span></li>
        <li>${tick} <span><strong>Your car:</strong> the make, model and registration.</span></li>
        <li>${tick} <span><strong>What happened:</strong> puncture, blowout, bulge, worn tyres or a warning light.</span></li>
        <li>${tick} <span><strong>Your locking wheel nut key:</strong> tell us if it is missing, so we bring the <a href="/services/locking-wheel-nut-removal">removal tools</a>.</span></li>
      </ul>
    </div>
  </div>
</section>

<section class="section section-dark">
  <div class="container">
    <div class="section-head"><p class="kicker">What happens next</p><h2>From your call to back on the road</h2></div>
    <ol class="steps grid grid-3">
      <li><h3>You get in touch</h3><p>Call, WhatsApp or send the form with your location, car and tyre size.</p></li>
      <li><h3>We agree a price and time</h3><p>You get a clear price and an honest arrival time before we set off. We aim to reach you in 30–45 minutes.</p></li>
      <li><h3>We fix it where you are</h3><p>We repair the puncture or fit a new tyre on the spot. You pay by card when the job is done.</p></li>
    </ol>
  </div>
</section>

<section class="section section-alt">
  <div class="container">
    <div class="section-head"><p class="kicker">Questions</p><h2>Contact FAQs</h2></div>
    ${faqBlock(contactFaqs)}
  </div>
</section>
</main>
` + footer());

// About
writePage('about.html',
  head({
    title: 'About Mobile Tyre Runner | 24/7 Mobile Tyre Fitters',
    desc: 'Mobile Tyre Runner Ltd: Nottingham-based 24 hour mobile tyre fitters covering Nottinghamshire and Lincolnshire, with over a decade of tyre industry experience.',
    url: '/about', image: 'car-park-tesla.jpg', imageAlt: 'Mobile Tyre Runner van with 24 hour emergency call out livery', pageType: 'AboutPage', crumbs: true,
    pageExtra: { mainEntity: { '@id': BIZ }, speakable, significantLink: [SITE + '/contact', ...services.map(sv => `${SITE}/services/${sv.slug}`)] },
    schema: [crumbSchema([['Home', '/'], ['About us', '/about']])],
  }) + header('about') + `
<main id="main">
<section class="hero page-hero">
  <div class="hero-bg">${heroPic('car-park-tesla.jpg')}</div>
  <div class="container">
    <p class="breadcrumb"><a href="/">Home</a> / About us</p>
    <h1>About Mobile Tyre Runner</h1>
    <p class="hero-lead">A Nottingham-based mobile tyre company that comes to you, 24 hours a day, 7 days a week.</p>
    <div class="btn-row">${callBtn('btn-big')}${waBtn('btn-big')}</div>
  </div>
</section>
<div class="chevrons" aria-hidden="true"></div>

<section class="section">
  <div class="container split">
    <div>
      <p class="kicker">Who we are</p>
      <h2>Tyres sorted where your car is</h2>
      <p>Mobile Tyre Runner Ltd is a mobile tyre fitting and repair company registered in Nottingham. Instead of you driving on a damaged tyre to a garage, or waiting for a tow, we bring the tyre and the tools to you: at the roadside, on your driveway or in your work car park.</p>
      <p>Our team has over a decade of experience in the tyre industry. We fit, repair and replace tyres every day, from a single puncture to a full set of four, on cars, 4x4s and light vans.</p>
      <p>We cover Nottinghamshire and Lincolnshire from our Nottingham base, including <a href="/areas/nottingham">Nottingham</a>, <a href="/areas/west-bridgford">West Bridgford</a>, <a href="/areas/mansfield">Mansfield</a>, <a href="/areas/newark">Newark</a>, <a href="/areas/worksop">Worksop</a>, <a href="/areas/lincoln">Lincoln</a>, <a href="/areas/grantham">Grantham</a> and <a href="/areas/boston">Boston</a>.</p>
    </div>
    <div class="photo">${pic('van-and-citroen.jpg', 'Mobile Tyre Runner van parked next to a car on a trolley jack', SIZES.split)}</div>
  </div>
</section>

<section class="section section-alt">
  <div class="container">
    <div class="section-head"><p class="kicker">How we work</p><h2>What you can expect from us</h2></div>
    <ul class="checklist">
      <li>${tick} <span><strong>Open 24/7.</strong> Our helpline is answered day and night, including weekends and bank holidays.</span></li>
      <li>${tick} <span><strong>Price first.</strong> You get a free quote by phone or WhatsApp before we set off, and an honest arrival time. We aim for 30–45 minutes.</span></li>
      <li>${tick} <span><strong>Safe repairs.</strong> We only repair punctures that can be repaired safely under British Standard BS AU 159. If a tyre can’t be repaired, we tell you why.</span></li>
      <li>${tick} <span><strong>All brands and sizes.</strong> Budget to premium tyres, supplied and fitted, with old tyres taken away.</span></li>
      <li>${tick} <span><strong>Clean-air ready.</strong> Our van is LEZ and ULEZ compliant.</span></li>
      <li>${tick} <span><strong>Card payments.</strong> Pay by card when the job is done.</span></li>
    </ul>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head"><p class="kicker">Our services</p><h2>What we do</h2></div>
    <div class="grid grid-3">${serviceCards()}
    </div>
  </div>
</section>

${reviewsSection({ alt: false })}
<section class="section section-alt">
  <div class="container prose">
    <h2>Company details</h2>
    <ul>
      <li><strong>Company name:</strong> ${COMPANY.legalName}</li>
      <li><strong>Registered in:</strong> England and Wales</li>
      <li><strong>Company number:</strong> <a href="https://find-and-update.company-information.service.gov.uk/company/${COMPANY.number}" rel="noopener">${COMPANY.number}</a></li>
      <li><strong>Registered office:</strong> ${ADDRESS_TEXT}</li>
      <li><strong>Phone:</strong> <a href="${TEL}">${PHONE}</a> (24 hours)</li>
    </ul>
    <p>We are a mobile-only business. We don’t have a walk-in workshop; we come to you.</p>
  </div>
</section>

${ctaBand()}
${formSection()}
${quoteSection()}
</main>
` + footer());

// Terms & conditions
writePage('terms.html',
  head({
    title: 'Terms & Conditions | Mobile Tyre Runner',
    desc: 'Terms and conditions for mobile tyre fitting, puncture repair and locking wheel nut removal by Mobile Tyre Runner Ltd.',
    url: '/terms', crumbs: true,
    pageExtra: { publisher: { '@id': BIZ }, author: { '@id': BIZ }, datePublished: '2026-12-09', genre: 'Terms and conditions' },
    schema: [crumbSchema([['Home', '/'], ['Terms & conditions', '/terms']])],
  }) + header('') + `
<main id="main">
<section class="section">
  <div class="container prose">
    <p class="breadcrumb"><a href="/">Home</a> / Terms &amp; conditions</p>
    <h1>Terms &amp; conditions</h1>
    <p><em>Last updated: 9 December 2026</em></p>
    <p>These terms apply when you ask ${COMPANY.legalName} (“we”, “us”) to supply, fit or repair tyres or carry out related work. ${COMPANY.legalName} is registered in England and Wales, company number ${COMPANY.number}, registered office ${ADDRESS_TEXT}. Phone: <a href="${TEL}">${PHONE}</a>.</p>

    <h2>Quotes and prices</h2>
    <ul>
      <li>We give you a quote by phone, WhatsApp or after a callback request before we set off. The quote is based on the information you give us, such as tyre size, vehicle and location.</li>
      <li>If, when we arrive, the job is different from what was described (for example, a different tyre size or a tyre that can’t be repaired), we will explain and give you a new price before doing any extra work. You can decline.</li>
    </ul>

    <h2>Payment</h2>
    <p>Payment is due when the work is finished. We accept debit and credit cards.</p>

    <h2>Puncture repairs</h2>
    <p>We only repair tyres where a repair is safe and allowed under British Standard BS AU 159. Damage outside the repairable area, large cuts, sidewall damage or a tyre that has been driven on while flat cannot be repaired, and we will recommend a replacement.</p>

    <h2>Locking wheel nut removal</h2>
    <p>Removing a locking wheel nut without its key needs specialist tools. We take care to protect the wheel, but in rare cases a damaged or seized nut can mark the alloy. We will explain any specific risk before we start.</p>

    <h2>Your responsibilities</h2>
    <ul>
      <li>Give us accurate details of your location, vehicle and tyre size.</li>
      <li>Make sure the vehicle is somewhere we can work safely and legally, on firm, level ground. If it isn’t safe to work, we may need to move the job to a safer place or rearrange it.</li>
      <li>Provide the locking wheel nut key if your vehicle has one, or tell us it is missing.</li>
      <li>If you are on a motorway or fast road, wait in a safe place away from traffic, behind the barrier where there is one.</li>
    </ul>

    <h2>Cancellations</h2>
    <p>If you no longer need us, please call us on ${PHONE} as soon as possible, ideally before we set off, so we can help the next driver.</p>

    <h2>Tyres and guarantees</h2>
    <p>New tyres come with the manufacturer’s warranty. If you have a problem with our work, contact us as soon as possible on ${PHONE} so we can put it right.</p>

    <h2>Your legal rights</h2>
    <p>Nothing in these terms affects your statutory rights as a consumer, including under the Consumer Rights Act 2015, which requires services to be carried out with reasonable care and skill.</p>

    <h2>Personal data</h2>
    <p>We handle your personal data in line with our <a href="/privacy-policy">privacy policy</a>.</p>

    <h2>Law</h2>
    <p>These terms are governed by the law of England and Wales.</p>
  </div>
</section>
</main>
` + footer());

// Thank-you (no-JS form fallback lands here)
writePage('thank-you.html',
  head({ title: 'Thanks, we’ve got your quote request | Mobile Tyre Runner', desc: 'Your quote request has been sent.', url: '/thank-you', noindex: true }) + header('') + `
<main id="main">
<section class="section">
  <div class="container prose">
    <h1>Thanks, we’ve got your request</h1>
    <p class="lead">We’ll get back to you with a price as soon as we can, on WhatsApp or by phone.</p>
    <p>Stuck at the roadside right now? Calling is fastest.</p>
    <div class="btn-row">${callBtn('btn-big')}${waBtn('btn-big')}</div>
  </div>
</section>
</main>
` + footer());

// 404
writePage('404.html',
  head({ title: 'Page not found | Mobile Tyre Runner', desc: 'This page could not be found.', url: '/404', noindex: true }) + header('') + `
<main id="main">
<section class="section">
  <div class="container prose">
    <h1>Page not found</h1>
    <p class="lead">Sorry, that page doesn’t exist. If you need a tyre fitter, we’re available 24/7.</p>
    <div class="btn-row">${callBtn('btn-big')}<a class="btn btn-dark btn-big" href="/">Go to homepage</a></div>
  </div>
</section>
</main>
` + footer());

// Privacy policy
writePage('privacy-policy.html',
  head({
    title: 'Privacy Policy | Mobile Tyre Runner',
    desc: 'How Mobile Tyre Runner Ltd collects, uses and protects your personal data.',
    url: '/privacy-policy', crumbs: true,
    pageExtra: { publisher: { '@id': BIZ }, author: { '@id': BIZ }, genre: 'Privacy policy', significantLink: [SITE + '/privacy-policy#cookies'] },
    schema: [crumbSchema([['Home', '/'], ['Privacy policy', '/privacy-policy']])],
  }) + header('') + `
<main id="main">
<section class="section">
  <div class="container prose">
    <p class="breadcrumb"><a href="/">Home</a> / Privacy policy</p>
    <h1>Privacy policy</h1>
    <p><em>Last updated: 9 December 2026</em></p>
    <p>This policy explains how Mobile Tyre Runner Ltd (“we”, “us”) collects and uses personal data when you use this website, call us or message us. We are the data controller for this information under the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018.</p>
    <p><strong>Contact:</strong> ${COMPANY.legalName}, a company registered in England and Wales (company number ${COMPANY.number}). Registered office: ${ADDRESS_TEXT}. Phone: <a href="${TEL}">${PHONE}</a> (24 hours). You can also write to us at our registered office or send a request through our <a href="/contact">callback form</a>.</p>

    <h2>What we collect</h2>
    <ul>
      <li><strong>Quote requests (the instant quote form):</strong> your full name, vehicle registration, tyre size (if you give it), postcode and contact number. When you press “Get My Quote”, WhatsApp opens with these details so you can send them to us, and a copy is emailed to us.</li>
      <li><strong>Calls and WhatsApp messages:</strong> your phone number, your location and details of the job, so we can reach you and do the work.</li>
      <li><strong>Job and payment records:</strong> the work done, vehicle details and payment confirmation. Card payments are handled by our card payment provider; we do not store full card numbers.</li>
      <li><strong>Website usage:</strong> if you accept cookies, information about how you arrived at and used the site (see Cookies below).</li>
    </ul>

    <h2>How we use it and our legal basis</h2>
    <ul>
      <li>To respond to your request, give you a quote and carry out the job. <em>Legal basis: taking steps at your request before entering a contract, and performing that contract.</em></li>
      <li>To keep business and accounting records. <em>Legal basis: legal obligation.</em></li>
      <li>To measure how well our Google adverts work, including sending Google a secure, hashed (scrambled) version of the contact details you give in the quote form so it can match them to ad clicks. This only happens if you accept cookies. <em>Legal basis: consent.</em></li>
    </ul>
    <p>We don’t sell your data and we don’t send marketing unless you ask us to.</p>

    <h2 id="cookies">Cookies</h2>
    <p>We only set advertising and analytics cookies (from Google Ads and Google Tag Manager) if you click “Accept” on our cookie banner. If you decline, Google may still receive basic, cookieless signals that don’t identify you. You can change your choice at any time using “Cookie settings” in the footer. We also store your cookie choice in your browser so we don’t ask every visit.</p>

    <h2>Who we share it with</h2>
    <ul>
      <li>Service providers who help us run the business, such as our website host (Vercel), email provider and card payment provider.</li>
      <li>Google, for advert measurement, only where you have consented.</li>
      <li>Authorities where the law requires it.</li>
    </ul>
    <p>Some of these providers may process data outside the UK. Where they do, they use approved safeguards such as the UK International Data Transfer Addendum.</p>

    <h2>How long we keep it</h2>
    <p>Callback requests that don’t lead to a job are deleted within 12 months. Job and payment records are kept for 6 years for tax purposes.</p>

    <h2>Your rights</h2>
    <p>You have the right to access, correct or delete your personal data, to object to or restrict how we use it, to data portability, and to withdraw consent at any time. To use any of these rights, contact us using the details above.</p>
    <p>If you’re unhappy with how we’ve handled your data, you can complain to the Information Commissioner’s Office (ICO) at <a href="https://ico.org.uk" rel="noopener">ico.org.uk</a> or on 0303 123 1113.</p>
  </div>
</section>
</main>
` + footer());

// Tyre guides: hub page and one page per guide (content in _build/guides.js)
const GUIDES_HUB = '/guides';
const GUIDE_PUBLISHED = '2026-12-29'; // first five guides; newer ones set `published` in _build/guides.js
const publishedOf = g => g.published || GUIDE_PUBLISHED;
const headingId = h => h.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const guideToc = g => `<nav class="guide-toc" aria-label="In this guide">
      <p>In this guide</p>
      <ul>
        ${[...g.sections.map(([h]) => h), ...(g.steps ? [g.stepsTitle] : [])].map(h => `<li><a href="#${headingId(h)}">${h}</a></li>`).join('\n        ')}
        <li><a href="#questions">Frequently asked questions</a></li>
      </ul>
    </nav>`;
// Share links. WhatsApp uses api.whatsapp.com, not wa.me: script.js counts every wa.me click as a lead (Google Ads conversion).
const shareLinks = g => {
  const u = encodeURIComponent(SITE + guideUrl(g));
  return `<p class="guide-share"><strong>Know someone who needs this?</strong> Share it: <a href="https://api.whatsapp.com/send?text=${encodeURIComponent(g.h1 + ' ')}${u}" target="_blank" rel="noopener nofollow">WhatsApp</a> <a href="https://www.facebook.com/sharer/sharer.php?u=${u}" target="_blank" rel="noopener nofollow">Facebook</a></p>`;
};
const guideBlock = b => b.startsWith('<') ? b : `<p>${b}</p>`;
writePage('guides.html',
  head({
    title: 'Tyre Guides and Advice | Mobile Tyre Runner',
    desc: 'Plain-English tyre advice from mobile tyre fitters: winter checks, warning lights, pothole damage, punctures, motorway flats, tread depth law and tyre sizes.',
    url: GUIDES_HUB, image: 'van-driveway-home.jpg', imageAlt: 'Mobile Tyre Runner van on a driveway at a mobile tyre fitting job', pageType: 'CollectionPage', crumbs: true,
    pageExtra: { mainEntity: { '@id': SITE + GUIDES_HUB + '#list' }, speakable, publisher: { '@id': BIZ } },
    schema: [
      itemListSchema(SITE + GUIDES_HUB + '#list', 'Tyre guides', guides.map(g => [g.h1, guideUrl(g)])),
      crumbSchema([['Home', '/'], ['Tyre guides', GUIDES_HUB]]),
    ],
  }) + header('guides') + `
<main id="main">
<section class="hero page-hero">
  <div class="hero-bg">${heroPic('van-driveway-home.jpg')}</div>
  <div class="container">
    <p class="breadcrumb"><a href="/">Home</a> / Tyre guides</p>
    <h1>Tyre guides and advice</h1>
    <p class="hero-lead">Straight answers to the tyre questions we’re asked every day, from mobile tyre fitters who deal with flats, punctures and worn tyres around the clock.</p>
    <div class="btn-row">${callBtn('btn-big')}${waBtn('btn-big')}</div>
  </div>
</section>
<div class="chevrons" aria-hidden="true"></div>

<section class="section">
  <div class="container">
    <div class="section-head"><p class="kicker">Guides</p><h2>Tyre advice for UK drivers</h2><p class="lead">Written for drivers in Nottinghamshire, Lincolnshire and beyond. If you’re stuck right now, call us: we’re open 24/7.</p></div>
    <div class="grid grid-3">${guides.map(g => `
    <a class="service-card" href="${guideUrl(g)}">
      <div class="media">${pic(g.img, g.imgAlt, SIZES.grid3)}</div>
      <div class="body"><time class="guide-date" datetime="${publishedOf(g)}">${dateText(publishedOf(g))}</time><h3>${g.h1}</h3><p>${g.short}</p><span class="more">Read the guide →</span></div>
    </a>`).join('')}
    </div>
  </div>
</section>

<section class="section section-alt">
  <div class="container">
    <div class="section-head"><p class="kicker">Our services</p><h2>Need a tyre fitter?</h2></div>
    <div class="grid grid-3">${serviceCards()}
    </div>
  </div>
</section>

${ctaBand()}
${formSection()}
${quoteSection()}
</main>
` + footer());

for (const g of guides) {
  const url = guideUrl(g);
  const svc = g.services.map(sl => services.find(sv => sv.slug === sl));
  writePage(`guides/${g.slug}.html`,
    head({
      title: g.title, desc: g.desc, url, image: g.img, imageAlt: g.imgAlt, crumbs: true, article: { published: publishedOf(g) },
      pageExtra: { mainEntity: { '@id': SITE + url + '#article' }, speakable: { '@type': 'SpeakableSpecification', cssSelector: ['h1', '.hero-lead', '.answer-box'] }, significantLink: svc.map(sv => `${SITE}/services/${sv.slug}`) },
      schema: [
        {
          '@type': 'Article', '@id': SITE + url + '#article', headline: g.h1, description: g.intro, url: SITE + url,
          image: imageObj(g.img), datePublished: publishedOf(g), dateModified: LASTMOD_TOKEN,
          author: { '@id': BIZ }, publisher: { '@id': BIZ }, mainEntityOfPage: { '@id': SITE + url + '#webpage' },
          inLanguage: 'en-GB', articleSection: 'Tyre guides',
          about: g.about.map(name => ({ '@type': 'Thing', name })),
          mentions: svc.map(sv => ({ '@type': 'Service', name: sv.name, url: `${SITE}/services/${sv.slug}` })),
        },
        ...(g.steps ? [howToSchema(SITE + url + '#howto', g.stepsTitle, g.steps)] : []),
        faqSchema(g.faqs, url),
        crumbSchema([['Home', '/'], ['Tyre guides', GUIDES_HUB], [g.nav, url]]),
      ],
    }) + header('guides') + `
<main id="main">
<section class="hero page-hero">
  <div class="hero-bg">${heroPic(g.img)}</div>
  <div class="container">
    <p class="breadcrumb"><a href="/">Home</a> / <a href="/guides">Tyre guides</a> / ${g.nav}</p>
    <h1>${g.h1}</h1>
    <p class="hero-lead">${g.intro}</p>
    <div class="btn-row">${callBtn('btn-big')}${waBtn('btn-big')}</div>
  </div>
</section>
<div class="chevrons" aria-hidden="true"></div>

<article class="section">
  <div class="container prose">
    <p class="guide-meta">By Mobile Tyre Runner, 24 hour mobile tyre fitters in Nottinghamshire and Lincolnshire. Published <time datetime="${publishedOf(g)}">${dateText(publishedOf(g))}</time>.${UPDATED_LINE_TOKEN}</p>
    <div class="answer-box">
      <h2>Quick answer</h2>
      <ul>
        ${g.answer.map(a => `<li>${a}</li>`).join('\n        ')}
      </ul>
    </div>
    ${guideToc(g)}
    ${g.sections.map(([h, blocks]) => `<h2 id="${headingId(h)}">${h}</h2>
    ${blocks.map(guideBlock).join('\n    ')}`).join('\n    ')}${g.steps ? `
    <h2 id="${headingId(g.stepsTitle)}">${g.stepsTitle}</h2>
    <ol class="guide-steps">
      ${g.steps.map(([n, t]) => `<li><strong>${n}.</strong> ${t}</li>`).join('\n      ')}
    </ol>` : ''}
    <div class="btn-row">${callBtn()}${waBtn()}</div>
    ${shareLinks(g)}
  </div>
</article>

<section class="section section-alt" id="questions">
  <div class="container">
    <div class="section-head"><p class="kicker">Questions</p><h2>Frequently asked questions</h2></div>
    ${faqBlock(g.faqs)}
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head"><p class="kicker">How we can help</p><h2>Related services</h2></div>
    <div class="grid grid-3">${svc.slice(0, 3).map(sv => `
    <a class="service-card" href="/services/${sv.slug}">
      <div class="media">${pic(sv.img, sv.alt, SIZES.grid3)}</div>
      <div class="body"><h3>${sv.name}</h3><p>${sv.short}</p><span class="more">Find out more →</span></div>
    </a>`).join('')}
    </div>
    <div class="section-head" style="margin-top:56px"><p class="kicker">Tyre advice</p><h2>More tyre guides</h2></div>
    <div class="grid grid-2">${guideCards(guides.filter(o => o !== g).slice(0, 6))}
    </div>
  </div>
</section>

${ctaBand()}
${formSection()}
${quoteSection()}
</main>
` + footer(), publishedOf(g));
}

// sitemap
const urls = ['/', ...services.map(s => `/services/${s.slug}`), ...areas.map(a => `/areas/${a.slug}`), ...towns.map(t => `/areas/${t.slug}`), '/guides', ...guides.map(guideUrl), '/about', '/contact', '/terms', '/privacy-policy'];
writePage('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${SITE}${u}</loc><lastmod>${lastmodNew[u].lastmod}</lastmod></url>`).join('\n')}
</urlset>
`);
// RSS feed of the guides, newest first (linked from every page; can also be submitted in Search Console as a sitemap)
const rssDate = iso => new Date(iso + 'T08:00:00Z').toUTCString();
writePage('feed.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Mobile Tyre Runner: tyre guides</title>
  <link>${SITE}/guides</link>
  <description>Plain-English tyre advice for UK drivers from mobile tyre fitters in Nottinghamshire and Lincolnshire.</description>
  <language>en-gb</language>
  <lastBuildDate>${rssDate(guides.map(publishedOf).sort().pop())}</lastBuildDate>
  <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>
${guides.map(g => `  <item><title>${escHtml(g.h1)}</title><link>${SITE}${guideUrl(g)}</link><guid>${SITE}${guideUrl(g)}</guid><pubDate>${rssDate(publishedOf(g))}</pubDate><description>${escHtml(g.short)}</description></item>`).join('\n')}
</channel>
</rss>
`);
fs.writeFileSync(LASTMOD_FILE, JSON.stringify(Object.fromEntries(Object.entries(lastmodNew).sort()), null, 1) + '\n');
console.log('wrote _build/lastmod.json');

// llms.txt: plain-language summary for AI assistants and answer engines (https://llmstxt.org)
writePage('llms.txt', `# Mobile Tyre Runner

> ${business.description} Open 24 hours a day, 7 days a week. Phone ${PHONE} (+44 7923 141938) or WhatsApp. We aim to reach customers within 30–45 minutes, and give a free quote and an honest arrival time before setting off. Payment by card when the job is done.

- Company: ${COMPANY.legalName}, registered in England and Wales, company number ${COMPANY.number}
- Registered office: ${ADDRESS_TEXT}
- Service type: mobile only (no walk-in workshop); we come to the roadside, the customer’s home or workplace
- Vehicles: cars, 4x4s and light vans
- Puncture repairs follow British Standard BS AU 159

## Services
${services.map(s => `- [${s.name}](${SITE}/services/${s.slug}): ${s.short}`).join('\n')}

## Areas covered
${areas.map(a => `- [${a.name}](${SITE}/areas/${a.slug}): ${a.blurb}`).join('\n')}
${towns.map(t => `- [Mobile tyre fitting ${shortName(t)}](${SITE}/areas/${t.slug}): ${t.desc}`).join('\n')}

## Tyre guides
- [Tyre guides and advice](${SITE}/guides): plain-English tyre advice for UK drivers
${guides.map(g => `- [${g.h1}](${SITE}${guideUrl(g)}): ${g.intro}`).join('\n')}

## Common questions
${homeFaqs.map(([q, a]) => `- ${q} ${a}`).join('\n')}

## Company
- [About us](${SITE}/about)
- [Request a callback](${SITE}/contact)
- [Terms and conditions](${SITE}/terms)
- [Privacy policy](${SITE}/privacy-policy)
`);
