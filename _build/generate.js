// Generates every HTML page and sitemap.xml from the data below.
// Edit here, then run: node _build/generate.js  (output is plain HTML; nothing here is deployed).
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://mobiletyrerunner.com';
const PHONE = '07923 141938';
const TEL = 'tel:07923141938';
const WA = 'https://wa.me/447923141938?text=' + encodeURIComponent('Hi, I need a mobile tyre fitter. My location is: ');
const GTM = 'GTM-NR4KJX53';

const icon = {
  phone: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>',
  wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3z"/></svg>',
  tick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
};
const tick = `<span class="tick">${icon.tick}</span>`;
const callBtn = (cls = '') => `<a class="btn btn-call ${cls}" href="${TEL}">${icon.phone} Call ${PHONE}</a>`;
const waBtn = (cls = '') => `<a class="btn btn-wa ${cls}" href="${WA}">${icon.wa} WhatsApp us</a>`;

/* ------------------------------------------------------------------ data */

const services = [
  {
    slug: 'roadside-tyre-fitting',
    nav: 'Roadside Tyre Fitting',
    name: 'Roadside Tyre Change, Supply & Fitting',
    short: 'Flat, blown or damaged tyre? We bring a new tyre to the roadside and fit it there and then, 24 hours a day.',
    img: 'roadside-tyre-change.jpg',
    alt: 'Mobile Tyre Runner van parked beside a car having a tyre changed on a residential road',
    title: '24 Hour Roadside Tyre Fitting | Mobile Tyre Runner',
    desc: 'Emergency roadside tyre change, supply and fitting across Nottinghamshire, Leicestershire, Derbyshire and Lincolnshire. 24/7, we aim to reach you in 30–45 minutes.',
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
    desc: 'Mobile puncture repair at the roadside, at home or at work across the East Midlands and Lincolnshire. Honest advice on repair vs replace. Call for a free quote.',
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
    desc: 'New tyres fitted on your driveway or at your workplace across Nottinghamshire, Leicestershire, Derbyshire and Lincolnshire. All brands and sizes. Call for a free quote.',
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
    desc: 'Lost your locking wheel nut key? Mobile locking wheel nut removal at the roadside, home or work across Nottinghamshire, Leicestershire, Derbyshire and Lincolnshire.',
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
    img: 'van-and-citroen.jpg', alt: 'Mobile Tyre Runner van next to a car on a trolley jack in a car park in Nottingham',
  },
  {
    slug: 'leicestershire', name: 'Leicestershire', town: 'Leicester',
    towns: ['Leicester', 'Loughborough', 'Hinckley', 'Coalville', 'Melton Mowbray', 'Market Harborough', 'Wigston', 'Oadby', 'Ashby-de-la-Zouch', 'Lutterworth', 'Shepshed'],
    roads: 'the M1 (junctions 20–24), the M69, the A6, A46, A47 and A50',
    blurb: 'Leicester, Loughborough, Hinckley, Coalville, Melton Mowbray and beyond.',
    img: 'car-park-tesla.jpg', alt: 'Mobile Tyre Runner van with hi-vis chevrons parked beside a Tesla',
  },
  {
    slug: 'derbyshire', name: 'Derbyshire', town: 'Derby',
    towns: ['Derby', 'Chesterfield', 'Ilkeston', 'Long Eaton', 'Heanor', 'Ripley', 'Belper', 'Alfreton', 'Swadlincote', 'Matlock'],
    roads: 'the M1 (junctions 24–30), the A38, A50, A52, A61 and A6',
    blurb: 'Derby, Chesterfield, Ilkeston, Long Eaton, Belper, Ripley and more.',
    img: 'night-call-out.jpg', alt: 'Mobile Tyre Runner van with headlights on at an evening call-out next to a Land Rover',
  },
  {
    slug: 'lincolnshire', name: 'Lincolnshire', town: 'Lincoln',
    towns: ['Lincoln', 'Grantham', 'Sleaford', 'Gainsborough', 'Boston', 'Spalding', 'Stamford', 'Market Rasen', 'Louth'],
    roads: 'the A1, A15, A17, A46, A52 and A57',
    blurb: 'Lincoln, Grantham, Sleaford, Gainsborough and the surrounding area.',
    img: 'roadside-tyre-change.jpg', alt: 'Mobile Tyre Runner van at a roadside job with a spare wheel on the ground',
  },
];

const homeFaqs = [
  ['How quickly can you get to me?', 'We aim to be with you within 30–45 minutes. When you call, we’ll give you an honest ETA based on where you are and where our van is.'],
  ['Are you really open 24 hours?', 'Yes. Our helpline is open 24 hours a day, 7 days a week, including weekends and bank holidays.'],
  ['How much does it cost?', 'It depends on your tyre size, the brand you want and the job. Call or WhatsApp us for a free, no-obligation quote before we set off.'],
  ['What areas do you cover?', 'Nottinghamshire, Leicestershire, Derbyshire and Lincolnshire. If you found us on Google, we cover your area.'],
  ['How can I pay?', 'We accept card payments, including Visa, Mastercard and Maestro, when the job is done.'],
  ['What information do you need from me?', 'Your location, your car make and model, and your tyre size if you can find it (it’s on the tyre sidewall, e.g. 205/55 R16). A photo sent on WhatsApp is perfect.'],
];

/* ------------------------------------------------------------ fragments */

const business = {
  '@type': 'AutoRepair',
  '@id': SITE + '/#business',
  name: 'Mobile Tyre Runner Ltd',
  url: SITE + '/',
  telephone: '+447923141938',
  image: SITE + '/images/van-driveway-home.jpg',
  logo: SITE + '/images/logo.png',
  description: '24 hour mobile tyre fitting, roadside tyre change and puncture repair across Nottinghamshire, Leicestershire, Derbyshire and Lincolnshire.',
  openingHoursSpecification: [{
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: '00:00', closes: '23:59',
  }],
  areaServed: areas.map(a => ({ '@type': 'AdministrativeArea', name: a.name })),
  paymentAccepted: 'Credit Card, Debit Card',
};

function head({ title, desc, url, image = 'van-driveway-home.jpg', schema = [], noindex = false }) {
  const canonical = SITE + url;
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
${noindex ? '<meta name="robots" content="noindex">\n' : ''}<link rel="canonical" href="${canonical}">
<meta name="theme-color" content="#16181b">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Mobile Tyre Runner">
<meta property="og:locale" content="en_GB">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE}/images/${image}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700&family=Barlow:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css">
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
${JSON.stringify({ '@context': 'https://schema.org', '@graph': [business, ...schema] }, null, 1)}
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
          <div class="sub">${areas.map(a => `<a href="/areas/${a.slug}"${cur(a.slug)}>${a.name}</a>`).join('')}</div>
        </li>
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
        <img src="/images/logo.png" alt="Mobile Tyre Runner" width="140" height="92" loading="lazy">
        <p style="margin-top:14px">24 hour mobile tyre fitting and repair. We come to you at the roadside, at home or at work.</p>
        <a class="footer-phone" href="${TEL}">${PHONE}</a><br>
        <a href="${WA}">WhatsApp us</a>
        <div><span class="payments"><img src="/images/card-payments.png" alt="Card payments accepted: Visa, Visa Electron, Mastercard, Maestro, Cirrus, Solo, Switch" width="405" height="35" loading="lazy"></span></div>
      </div>
      <div>
        <h3>Services</h3>
        <ul>${services.map(s => `<li><a href="/services/${s.slug}">${s.nav}</a></li>`).join('')}</ul>
      </div>
      <div>
        <h3>Areas</h3>
        <ul>${areas.map(a => `<li><a href="/areas/${a.slug}">${a.name}</a></li>`).join('')}</ul>
      </div>
      <div>
        <h3>Help</h3>
        <ul>
          <li><a href="/contact">Request a callback</a></li>
          <li><a href="/#faq">FAQ</a></li>
          <li><a href="/privacy-policy">Privacy policy</a></li>
          <li><a href="#" data-cookie-settings>Cookie settings</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>&copy; <span id="year">2026</span> Mobile Tyre Runner Ltd. All rights reserved.</span>
      <span>Open 24 hours, 7 days a week</span>
    </div>
  </div>
</footer>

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

<script src="/script.js" defer></script>
</body>
</html>
`;
}

let formCount = 0;
function callbackForm({ heading = 'Can’t talk right now?', tag = 'h2', service = '' } = {}) {
  const n = ++formCount;
  const opts = ['Not sure / other', ...services.map(s => s.name)];
  return `<div class="callback">
  <${tag}>${heading}</${tag}>
  <p class="sub">Leave your number and we’ll call you back. For a roadside emergency, calling <a href="${TEL}">${PHONE}</a> is always fastest.</p>
  <form class="callback-form" action="/api/callback" method="post" novalidate>
    <div class="field"><label for="cb-name-${n}">Your name</label><input id="cb-name-${n}" name="name" type="text" autocomplete="name" required maxlength="80"></div>
    <div class="field-row">
      <div class="field"><label for="cb-phone-${n}">Phone number</label><input id="cb-phone-${n}" name="phone" type="tel" autocomplete="tel" inputmode="tel" required pattern="[0-9+()\\s-]{10,20}" maxlength="20"></div>
      <div class="field"><label for="cb-postcode-${n}">Postcode</label><input id="cb-postcode-${n}" name="postcode" type="text" autocomplete="postal-code" required maxlength="10" style="text-transform:uppercase"></div>
    </div>
    <div class="field"><label for="cb-email-${n}">Email <span class="opt">(optional, for your quote)</span></label><input id="cb-email-${n}" name="email" type="email" autocomplete="email" maxlength="120"></div>
    <div class="field"><label for="cb-service-${n}">What do you need?</label>
      <select id="cb-service-${n}" name="service">${opts.map(o => `<option${o === service ? ' selected' : ''}>${o}</option>`).join('')}</select>
    </div>
    <div class="field"><label for="cb-msg-${n}">Tyre size or details <span class="opt">(optional)</span></label><textarea id="cb-msg-${n}" name="message" maxlength="800" placeholder="e.g. 205/55 R16, nail in rear tyre, car is at work until 5pm"></textarea></div>
    <div class="hp" aria-hidden="true"><label for="cb-company-${n}">Company</label><input id="cb-company-${n}" name="company" type="text" tabindex="-1" autocomplete="off"></div>
    <p class="consent">We’ll only use your details to get back to you about this request. See our <a href="/privacy-policy">privacy policy</a>.</p>
    <button class="btn btn-call" type="submit">Request a callback</button>
    <p class="form-status" role="alert"></p>
  </form>
</div>`;
}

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

const faqSchema = items => ({
  '@type': 'FAQPage',
  mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});

const crumbSchema = list => ({
  '@type': 'BreadcrumbList',
  itemListElement: list.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + url })),
});

const serviceCards = (exclude) => services.filter(s => s.slug !== exclude).map(s => `
    <a class="service-card" href="/services/${s.slug}">
      <div class="media"><img src="/images/${s.img}" alt="${s.alt}" width="800" height="600" loading="lazy"></div>
      <div class="body"><h3>${s.name}</h3><p>${s.short}</p><span class="more">Find out more →</span></div>
    </a>`).join('');

const areaCards = (exclude) => areas.filter(a => a.slug !== exclude).map(a => `
    <a class="area-card" href="/areas/${a.slug}">
      <h3>${a.name}</h3><p>${a.blurb}</p><span class="more">Mobile tyres in ${a.name} →</span>
    </a>`).join('');

/* ------------------------------------------------------------------ pages */

function writePage(rel, html) {
  const file = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  console.log('wrote', rel);
}

// Home
writePage('index.html',
  head({
    title: '24 Hour Mobile Tyre Fitting & Repair | Mobile Tyre Runner',
    desc: '24/7 mobile tyre fitting, roadside tyre change and puncture repair across Nottinghamshire, Leicestershire, Derbyshire and Lincolnshire. We aim to reach you in 30–45 minutes. Call 07923 141938.',
    url: '/',
    schema: [faqSchema(homeFaqs), { '@type': 'WebSite', name: 'Mobile Tyre Runner', url: SITE + '/' }],
  }) + header('home') + `
<main id="main">
<section class="hero">
  <div class="hero-bg"><img src="/images/van-driveway-home.jpg" alt="" width="800" height="600" fetchpriority="high"></div>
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
<section class="trust" aria-label="Why drivers call us">
  <div class="container">
    <ul>
      <li><div><strong>24/7</strong>Open every day and night</div></li>
      <li><div><strong>30–45 min</strong>Typical arrival time</div></li>
      <li><div><strong>4 counties</strong>Notts, Leics, Derbys, Lincs</div></li>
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
    <div class="grid grid-4">${serviceCards()}
    </div>
  </div>
</section>

<section class="section section-dark">
  <div class="container split">
    <div>
      <p class="kicker">How it works</p>
      <h2>Back on the road in three steps</h2>
      <ol class="steps grid" style="gap:28px">
        <li><h3>Call or WhatsApp us</h3><p>Tell us where you are, your car and your tyre size. A photo on WhatsApp helps.</p></li>
        <li><h3>Get a free quote and ETA</h3><p>We give you a price upfront and an honest arrival time. We aim for 30–45 minutes.</p></li>
        <li><h3>We fix it where you are</h3><p>Roadside, driveway or work car park. Pay by card when the job’s done.</p></li>
      </ol>
      <div class="btn-row" style="margin-top:28px">${callBtn()}</div>
    </div>
    <div class="photo tall"><img src="/images/car-park-tesla.jpg" alt="Mobile Tyre Runner van with 24 hour emergency call out livery parked beside a Tesla" width="768" height="1024" loading="lazy"></div>
  </div>
</section>

<section class="section" id="areas">
  <div class="container">
    <div class="section-head">
      <p class="kicker">Areas we cover</p>
      <h2>Across the East Midlands and Lincolnshire</h2>
      <p class="lead">We aim to be with you in 30–45 minutes. If you found us on Google, we cover your area.</p>
    </div>
    <div class="grid grid-4" style="--x:0">${areaCards()}
    </div>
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
    <div class="photo"><img src="/images/van-and-citroen.jpg" alt="Mobile Tyre Runner van parked next to a car on a trolley jack" width="1024" height="931" loading="lazy"></div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head">
      <p class="kicker">Recent jobs</p>
      <h2>Out on the road</h2>
    </div>
    <div class="gallery">
      <figure><img src="/images/roadside-tyre-change.jpg" alt="Roadside tyre change on a hill with the van parked alongside" width="800" height="600" loading="lazy"></figure>
      <figure><img src="/images/workplace-car-park-bmw.jpg" alt="BMW on a jack in an office car park" width="600" height="800" loading="lazy"></figure>
      <figure><img src="/images/night-call-out.jpg" alt="Evening call-out with van headlights on beside a Land Rover" width="800" height="600" loading="lazy"></figure>
      <figure><img src="/images/home-driveway-kia.jpg" alt="Tyre fitting on a home driveway" width="768" height="1024" loading="lazy"></figure>
      <figure><img src="/images/kerbside-wheel-off.jpg" alt="Wheel removed at the kerbside" width="768" height="1024" loading="lazy"></figure>
      <figure><img src="/images/roadside-mercedes.jpg" alt="Mercedes on a jack at the roadside" width="768" height="1024" loading="lazy"></figure>
      <figure><img src="/images/van-driveway-home.jpg" alt="Van on a new-build driveway next to a red Ford Fiesta" width="800" height="600" loading="lazy"></figure>
      <figure><img src="/images/car-park-tesla.jpg" alt="Van beside a Tesla in a retail car park" width="768" height="1024" loading="lazy"></figure>
    </div>
  </div>
</section>

<section class="section section-alt" id="faq">
  <div class="container split" style="align-items:start">
    <div>
      <p class="kicker">Questions</p>
      <h2>Frequently asked questions</h2>
      ${faqBlock(homeFaqs)}
    </div>
    <div id="callback">${callbackForm()}</div>
  </div>
</section>

${ctaBand()}
</main>
` + footer());

// Service pages
for (const s of services) {
  const url = `/services/${s.slug}`;
  writePage(`services/${s.slug}.html`,
    head({
      title: s.title, desc: s.desc, url, image: s.img,
      schema: [
        { '@type': 'Service', name: s.name, serviceType: s.name, description: s.desc, provider: { '@id': SITE + '/#business' }, areaServed: areas.map(a => a.name) },
        faqSchema(s.faqs),
        crumbSchema([['Home', '/'], [s.nav, url]]),
      ],
    }) + header(s.slug) + `
<main id="main">
<section class="hero page-hero">
  <div class="hero-bg"><img src="/images/${s.img}" alt="" width="800" height="600" fetchpriority="high"></div>
  <div class="container">
    <p class="breadcrumb"><a href="/">Home</a> / <a href="/#services">Services</a> / ${s.nav}</p>
    <span class="hero-eyebrow"><span class="pulse" aria-hidden="true"></span> Available 24/7</span>
    <h1>${s.h1}</h1>
    <p class="hero-lead">${s.intro}</p>
    <div class="btn-row">${callBtn('btn-big')}${waBtn('btn-big')}</div>
  </div>
</section>
<div class="chevrons" aria-hidden="true"></div>

<section class="section">
  <div class="container split">
    <div>
      <p class="kicker">What’s included</p>
      <h2>${s.name}</h2>
      <ul class="checklist">
        ${s.what.map(w => `<li>${tick} <span>${w}</span></li>`).join('\n        ')}
      </ul>
      <p>Covering Nottinghamshire, Leicestershire, Derbyshire and Lincolnshire, 24 hours a day. We aim to be with you in 30–45 minutes.</p>
      <div class="btn-row">${callBtn()}</div>
    </div>
    <div class="photo"><img src="/images/${s.extraImg}" alt="${s.extraAlt}" width="800" height="600" loading="lazy"></div>
  </div>
</section>

<section class="section section-dark">
  <div class="container">
    <div class="section-head"><p class="kicker">How it works</p><h2>Simple, fast, done where you are</h2></div>
    <ol class="steps grid grid-3">
      ${s.steps.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('\n      ')}
    </ol>
  </div>
</section>

<section class="section section-alt">
  <div class="container split" style="align-items:start">
    <div>
      <p class="kicker">Questions</p>
      <h2>${s.nav}: FAQs</h2>
      ${faqBlock(s.faqs)}
    </div>
    <div>${callbackForm({ heading: 'Request a callback', service: s.name })}</div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head"><p class="kicker">Areas</p><h2>Where we cover</h2></div>
    <ul class="towns">${areas.map(a => `<li><a href="/areas/${a.slug}">${a.name}</a></li>`).join('')}</ul>
    <div class="section-head" style="margin-top:56px"><p class="kicker">Other services</p><h2>We can also help with</h2></div>
    <div class="grid grid-3">${serviceCards(s.slug)}
    </div>
  </div>
</section>

${ctaBand()}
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
  ];
  writePage(`areas/${a.slug}.html`,
    head({
      title: `24 Hour Mobile Tyre Fitting ${a.name} | Mobile Tyre Runner`,
      desc: `24/7 mobile tyre fitting and puncture repair in ${a.name}, including ${a.towns.slice(0, 4).join(', ')}. Roadside, home or work. We aim to reach you in 30–45 minutes.`,
      url, image: a.img,
      schema: [faqSchema(faqs), crumbSchema([['Home', '/'], [a.name, url]])],
    }) + header(a.slug) + `
<main id="main">
<section class="hero page-hero">
  <div class="hero-bg"><img src="/images/${a.img}" alt="" width="800" height="600" fetchpriority="high"></div>
  <div class="container">
    <p class="breadcrumb"><a href="/">Home</a> / <a href="/#areas">Areas</a> / ${a.name}</p>
    <span class="hero-eyebrow"><span class="pulse" aria-hidden="true"></span> Covering ${a.name} 24/7</span>
    <h1>24 hour mobile tyre fitting in ${a.name}</h1>
    <p class="hero-lead">Flat tyre in ${a.town} or anywhere in ${a.name}? We come to you at the roadside, at home or at work, day or night.</p>
    <div class="btn-row">${callBtn('btn-big')}${waBtn('btn-big')}</div>
  </div>
</section>
<div class="chevrons" aria-hidden="true"></div>

<section class="section">
  <div class="container split">
    <div>
      <p class="kicker">Mobile tyres, ${a.name}</p>
      <h2>Your local 24 hour tyre fitter</h2>
      <p>Mobile Tyre Runner covers the whole of ${a.name}, from ${a.towns[0]} to ${a.towns[a.towns.length - 1]}. Whether you’ve got a flat on ${a.roads.split(',')[0]}, a nail in your tyre on the driveway, or a blowout late at night, our fitted-out van comes to you with the tyres and tools to sort it on the spot.</p>
      <p>We aim to reach you within 30–45 minutes. When you call, we’ll give you a free quote and an honest arrival time before we set off.</p>
      <ul class="checklist">
        <li>${tick} <span>Roadside tyre change, supply and fitting</span></li>
        <li>${tick} <span>Puncture repair where it’s safe to repair</span></li>
        <li>${tick} <span>Tyre fitting at home or at work</span></li>
        <li>${tick} <span>Locking wheel nut removal</span></li>
      </ul>
      <div class="btn-row">${callBtn()}</div>
    </div>
    <div class="photo"><img src="/images/${a.img}" alt="${a.alt}" width="800" height="600" loading="lazy"></div>
  </div>
</section>

<section class="section section-alt">
  <div class="container">
    <div class="section-head">
      <p class="kicker">Towns we cover</p>
      <h2>Across ${a.name}</h2>
      <p class="lead">Including these towns and everywhere in between. Not listed? Call us, we probably cover you.</p>
    </div>
    <ul class="towns">${a.towns.map(t => `<li>${t}</li>`).join('')}</ul>
    <p style="margin-top:24px">We also cover ${a.roads}.</p>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head"><p class="kicker">Services in ${a.name}</p><h2>What we can do for you</h2></div>
    <div class="grid grid-4">${serviceCards()}
    </div>
  </div>
</section>

<section class="section section-alt">
  <div class="container split" style="align-items:start">
    <div>
      <p class="kicker">Questions</p>
      <h2>Mobile tyres in ${a.name}: FAQs</h2>
      ${faqBlock(faqs)}
    </div>
    <div>${callbackForm({ heading: 'Request a callback' })}</div>
  </div>
</section>

<section class="section section-dark">
  <div class="container">
    <div class="section-head"><p class="kicker">Nearby</p><h2>We also cover</h2></div>
    <div class="grid grid-3">${areaCards(a.slug)}
    </div>
  </div>
</section>

${ctaBand(`Flat tyre in ${a.name}? We’ll come to you.`)}
</main>
` + footer());
}

// Contact / callback
writePage('contact.html',
  head({
    title: 'Request a Callback | Mobile Tyre Runner',
    desc: 'Request a callback from Mobile Tyre Runner for mobile tyre fitting or puncture repair. For roadside emergencies call 07923 141938, 24/7.',
    url: '/contact',
    schema: [crumbSchema([['Home', '/'], ['Request a callback', '/contact']])],
  }) + header('contact') + `
<main id="main">
<section class="hero page-hero">
  <div class="hero-bg"><img src="/images/night-call-out.jpg" alt="" width="800" height="600"></div>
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
    ${callbackForm({ heading: 'Or request a callback', tag: 'h2' })}
  </div>
</section>
<div class="chevrons" aria-hidden="true"></div>
</main>
` + footer());

// Thank-you (no-JS form fallback lands here)
writePage('thank-you.html',
  head({ title: 'Thanks, we’ll call you back | Mobile Tyre Runner', desc: 'Your callback request has been sent.', url: '/thank-you', noindex: true }) + header('') + `
<main id="main">
<section class="section">
  <div class="container prose">
    <h1>Thanks, we’ve got your request</h1>
    <p class="lead">We’ll call you back as soon as we can.</p>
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
    url: '/privacy-policy',
  }) + header('') + `
<main id="main">
<section class="section">
  <div class="container prose">
    <h1>Privacy policy</h1>
    <p><em>Last updated: 23 September 2026</em></p>
    <p>This policy explains how Mobile Tyre Runner Ltd (“we”, “us”) collects and uses personal data when you use this website, call us or message us. We are the data controller for this information under the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018.</p>
    <!-- TODO before launch: add company number, registered address and a contact email. -->
    <p><strong>Contact:</strong> Mobile Tyre Runner Ltd, [registered address], company number [number]. Email: [email address]. Phone: ${PHONE}.</p>

    <h2>What we collect</h2>
    <ul>
      <li><strong>Callback requests:</strong> your name, phone number, postcode, and optionally your email address and details about your vehicle or tyres.</li>
      <li><strong>Calls and WhatsApp messages:</strong> your phone number, your location and details of the job, so we can reach you and do the work.</li>
      <li><strong>Job and payment records:</strong> the work done, vehicle details and payment confirmation. Card payments are handled by our card payment provider; we do not store full card numbers.</li>
      <li><strong>Website usage:</strong> if you accept cookies, information about how you arrived at and used the site (see Cookies below).</li>
    </ul>

    <h2>How we use it and our legal basis</h2>
    <ul>
      <li>To respond to your request, give you a quote and carry out the job. <em>Legal basis: taking steps at your request before entering a contract, and performing that contract.</em></li>
      <li>To keep business and accounting records. <em>Legal basis: legal obligation.</em></li>
      <li>To measure how well our Google adverts work, including sending Google a secure, hashed (scrambled) version of the contact details you give in the callback form so it can match them to ad clicks. This only happens if you accept cookies. <em>Legal basis: consent.</em></li>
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

// sitemap
const urls = ['/', ...services.map(s => `/services/${s.slug}`), ...areas.map(a => `/areas/${a.slug}`), '/contact', '/privacy-policy'];
writePage('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}
</urlset>
`);
