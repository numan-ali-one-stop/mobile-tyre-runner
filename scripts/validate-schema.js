// Validates the structured data (JSON-LD) and the basic SEO tags of every page.
//
//   node scripts/validate-schema.js            check the generated HTML in the repo root
//   node scripts/validate-schema.js --dist     check dist/ (run `npm run build` first)
//   node scripts/validate-schema.js --live     also check every URL in the live sitemap
//   node scripts/validate-schema.js --live-only
//   node scripts/validate-schema.js --verbose  also print INFO lines
//
// Checks: JSON-LD parses; every @type and property exists in the schema.org vocabulary and the property
// applies to the type (inheritance via rdfs:subClassOf); Google rich-result requirements for LocalBusiness,
// Organization logo, BreadcrumbList and FAQPage (answers must be visible on the page); @id references resolve;
// no conflicting duplicate @id; image URLs point at real files with matching width/height; canonical ==
// og:url == WebPage url; sitemap vs pages vs noindex; title/description length.
// The schema.org vocabulary is downloaded once to .cache/ (gitignored). No npm dependencies.
// Exit code 1 if there is any ERROR.

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://mobiletyrerunner.com';
const VOCAB_URL = 'https://schema.org/version/latest/schemaorg-current-https.jsonld';
const VOCAB_FILE = path.join(ROOT, '.cache', 'schemaorg-current-https.jsonld');
const TITLE_MAX = 60;
const DESC_MAX = 160;

const args = process.argv.slice(2);
const opt = {
  dist: args.includes('--dist'),
  live: args.includes('--live') || args.includes('--live-only'),
  local: !args.includes('--live-only'),
  verbose: args.includes('--verbose'),
};
const SRC = opt.dist ? path.join(ROOT, 'dist') : ROOT;

/* ------------------------------------------------------------ vocabulary */

async function loadVocab() {
  if (!fs.existsSync(VOCAB_FILE)) {
    console.log(`Downloading ${VOCAB_URL} ...`);
    const res = await fetch(VOCAB_URL);
    if (!res.ok) throw new Error(`Could not download the schema.org vocabulary (HTTP ${res.status})`);
    fs.mkdirSync(path.dirname(VOCAB_FILE), { recursive: true });
    fs.writeFileSync(VOCAB_FILE, await res.text());
  }
  const graph = JSON.parse(fs.readFileSync(VOCAB_FILE, 'utf8'))['@graph'];
  const arr = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
  const short = id => String(id).replace(/^schema:/, '');
  const classes = new Map(); // name -> { parents: [], superseded }
  const props = new Map();   // name -> { domains: [], ranges: [], superseded }
  const enumMembers = new Set();
  for (const n of graph) {
    const types = arr(n['@type']);
    const name = short(n['@id']);
    if (types.includes('rdfs:Class')) {
      classes.set(name, { parents: arr(n['rdfs:subClassOf']).map(p => short(p['@id'])), superseded: !!n['schema:supersededBy'] });
    } else if (types.includes('rdf:Property')) {
      props.set(name, {
        domains: arr(n['schema:domainIncludes']).map(p => short(p['@id'])),
        ranges: arr(n['schema:rangeIncludes']).map(p => short(p['@id'])),
        superseded: !!n['schema:supersededBy'],
      });
    } else if (types.some(t => t.startsWith('schema:'))) {
      enumMembers.add(name);
    }
  }
  const ancestors = new Map();
  const up = name => {
    if (ancestors.has(name)) return ancestors.get(name);
    const set = new Set([name]);
    ancestors.set(name, set);
    for (const p of (classes.get(name) || { parents: [] }).parents) for (const a of up(p)) set.add(a);
    return set;
  };
  const isA = (type, sup) => up(type).has(sup);
  return { classes, props, enumMembers, isA, up };
}

/* ------------------------------------------------------------ helpers */

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', pound: '£' };
const decode = s => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) =>
  e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENTITIES[e.toLowerCase()] ?? m));
const norm = s => decode(String(s).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const visibleText = html => norm(html
  .replace(/<head[\s\S]*?<\/head>/i, ' ')
  .replace(/<(script|style|noscript|template)[\s\S]*?<\/\1>/gi, ' '));
const attr = (html, re) => { const m = html.match(re); return m ? decode(m[1]) : null; };
const metaName = (html, name) => attr(html, new RegExp(`<meta\\s+name="${name}"\\s+content="([^"]*)"`, 'i'));
const metaProp = (html, prop) => attr(html, new RegExp(`<meta\\s+property="${prop}"\\s+content="([^"]*)"`, 'i'));
const arr = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
const typesOf = n => arr(n && n['@type']);
const isRef = v => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 1 && '@id' in v;
const stable = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(key => [key, x[key]])) : x));
const stripUrl = u => u.split('#')[0].split('?')[0];

// URL path for a file under SRC: index.html -> /, about.html -> /about, areas/x.html -> /areas/x (Vercel cleanUrls).
const urlForFile = rel => {
  const p = '/' + rel.replace(/\\/g, '/').replace(/\.html$/, '');
  return p === '/index' ? '/' : p;
};

// Width/height of a PNG or JPEG file.
function imageSize(file) {
  const b = fs.readFileSync(file);
  if (b.slice(1, 4).toString() === 'PNG') return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  return null;
}

/* ------------------------------------------------------------ page parsing */

function parsePage(url, html) {
  const page = { url, html, issues: [], blocks: [], nodes: [] };
  page.title = attr(html, /<title>([^<]*)<\/title>/i);
  page.desc = metaName(html, 'description');
  page.robots = metaName(html, 'robots') || '';
  page.noindex = /noindex/i.test(page.robots);
  page.canonical = attr(html, /<link\s+rel="canonical"\s+href="([^"]*)"/i);
  page.ogUrl = metaProp(html, 'og:url');
  page.text = visibleText(html);
  const re = /<script\s+type="application\/ld\+json"\s*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html))) {
    try { page.blocks.push(JSON.parse(m[1])); }
    catch (e) { page.issues.push(['ERROR', `JSON-LD block ${page.blocks.length + 1} does not parse: ${e.message}`]); }
  }
  // Top-level entities: the @graph members, or the block itself.
  page.top = page.blocks.flatMap(b => (b['@graph'] ? arr(b['@graph']) : [b]));
  // Every typed object anywhere, with its path.
  const walk = (v, where) => {
    if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${where}[${i}]`));
    if (!v || typeof v !== 'object') return;
    if (v['@type'] || (v['@id'] && !isRef(v))) page.nodes.push({ node: v, where });
    for (const [k, x] of Object.entries(v)) if (k !== '@context') walk(x, `${where}.${k}`);
  };
  page.top.forEach((n, i) => walk(n, `${typesOf(n).join('/') || 'node'}#${i}`));
  return page;
}

/* ------------------------------------------------------------ checks */

function checkVocab(page, V) {
  const add = (lvl, msg) => page.issues.push([lvl, msg]);
  for (const { node, where } of page.nodes) {
    const types = typesOf(node);
    for (const t of types) {
      if (!V.classes.has(t)) add('ERROR', `${where}: unknown @type "${t}"`);
      else if (V.classes.get(t).superseded) add('WARN', `${where}: @type "${t}" is superseded in schema.org`);
    }
    const known = types.filter(t => V.classes.has(t));
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith('@')) {
        if (!['@id', '@type', '@context', '@graph'].includes(k)) add('ERROR', `${where}: unsupported keyword "${k}"`);
        continue;
      }
      const p = V.props.get(k);
      if (!p) { add('ERROR', `${where}: "${k}" is not a schema.org property`); continue; }
      if (p.superseded) add('WARN', `${where}: property "${k}" is superseded in schema.org`);
      if (known.length && !known.some(t => p.domains.some(d => V.isA(t, d))))
        add('ERROR', `${where}: property "${k}" is not defined for ${known.join('/')} (allowed on ${p.domains.join(', ')})`);
      // Range: nested typed objects must be one of the expected types (Role is always allowed).
      for (const x of arr(v)) {
        const xt = typesOf(x).filter(t => V.classes.has(t));
        if (!xt.length || isRef(x)) continue;
        if (!xt.some(t => t === 'Role' || V.isA(t, 'Role') || p.ranges.some(r => V.isA(t, r))))
          add('WARN', `${where}.${k}: value type ${xt.join('/')} is not an expected type (${p.ranges.join(', ')})`);
      }
    }
  }
}

function checkPage(page, ctx) {
  const add = (lvl, msg) => page.issues.push([lvl, msg]);
  const { V, pages, sitemap, imageOk, live } = ctx;
  const canonicalUrl = SITE + (page.url === '/' ? '/' : page.url);

  // Head tags
  if (!page.title) add('ERROR', 'missing <title>');
  else if (page.title.length > TITLE_MAX) add('WARN', `title is ${page.title.length} chars (aim for <= ${TITLE_MAX}): "${page.title}"`);
  if (!page.desc) add('ERROR', 'missing meta description');
  else if (page.desc.length > DESC_MAX) add('WARN', `meta description is ${page.desc.length} chars (aim for <= ${DESC_MAX})`);
  const inSitemap = sitemap.has(canonicalUrl);
  if (page.noindex) {
    if (inSitemap) add('ERROR', 'page is noindex but listed in sitemap.xml');
    if (page.canonical) add('WARN', 'noindex page also has a canonical link');
  } else {
    if (!page.canonical) add('ERROR', 'missing <link rel="canonical">');
    else if (page.canonical !== canonicalUrl) add('ERROR', `canonical ${page.canonical} != page URL ${canonicalUrl}`);
    if (page.ogUrl !== page.canonical) add('ERROR', `og:url ${page.ogUrl} != canonical ${page.canonical}`);
    if (!inSitemap) add('WARN', 'indexable page is not in sitemap.xml');
  }
  if (metaName(page.html, 'google-site-verification')) add('INFO', 'google-site-verification meta tag present');
  if (metaName(page.html, 'msvalidate.01')) add('INFO', 'msvalidate.01 (Bing) meta tag present');
  if (!page.blocks.length) { add(page.noindex ? 'INFO' : 'ERROR', 'no JSON-LD on the page'); return; }

  checkVocab(page, V);

  // @id definitions on this page; conflicting duplicates are errors.
  const defs = new Map();
  for (const { node, where } of page.nodes) {
    if (!node['@id'] || isRef(node)) continue;
    if (defs.has(node['@id']) && stable(defs.get(node['@id'])) !== stable(node))
      add('ERROR', `${where}: @id ${node['@id']} is defined twice with different content`);
    defs.set(node['@id'], node);
  }
  // @id references
  const refs = new Set();
  const walkRefs = v => {
    if (Array.isArray(v)) return v.forEach(walkRefs);
    if (!v || typeof v !== 'object') return;
    if (isRef(v)) return refs.add(v['@id']);
    Object.values(v).forEach(walkRefs);
  };
  page.top.forEach(walkRefs);
  let elsewhere = 0;
  for (const id of refs) {
    if (defs.has(id)) continue;
    if (ctx.globalDefs.has(id)) elsewhere++;
    else add('ERROR', `@id reference ${id} is not defined on this page or any other page`);
  }
  if (elsewhere) add('INFO', `${elsewhere} @id reference(s) point at entities defined on other pages of the site (fine for Google)`);

  // WebPage url/canonical
  const webPages = page.top.filter(n => typesOf(n).some(t => V.isA(t, 'WebPage')));
  if (!page.noindex) {
    const main = webPages.find(wp => wp['@id'] === page.canonical + '#webpage');
    if (!main) add('WARN', `no WebPage entity with @id ${page.canonical}#webpage`);
    else if (main.name && page.title && main.name !== page.title) add('WARN', 'WebPage name differs from <title>');
    for (const wp of webPages) {
      // FAQPage and other WebPage subtypes describe this same page, so they must carry its URL too.
      if (!wp.url) add('WARN', `${typesOf(wp).join('/')} has no url (should be ${page.canonical})`);
      else if (wp.url !== page.canonical) add('ERROR', `${typesOf(wp).join('/')} url ${wp.url} != canonical ${page.canonical}`);
      if (wp.breadcrumb && wp.breadcrumb['@id'] && !defs.has(wp.breadcrumb['@id'])) add('ERROR', `WebPage breadcrumb ${wp.breadcrumb['@id']} not on this page`);
    }
  }

  // Every URL in the data that points at this site must exist.
  const strings = [];
  const walkStr = (v, where) => {
    if (Array.isArray(v)) return v.forEach((x, i) => walkStr(x, `${where}[${i}]`));
    if (v && typeof v === 'object') return Object.entries(v).forEach(([k, x]) => k !== '@id' && walkStr(x, `${where}.${k}`));
    if (typeof v === 'string' && v.startsWith(SITE)) strings.push([v, where]);
  };
  page.top.forEach((n, i) => walkStr(n, `${typesOf(n).join('/')}#${i}`));
  for (const [u, where] of strings) {
    const p = stripUrl(u).slice(SITE.length) || '/';
    if (p.startsWith('/images/')) {
      if (!imageOk(p)) add('ERROR', `${where}: image ${u} does not exist`);
    } else if (!pages.has(p)) add('ERROR', `${where}: ${u} is not a page on the site`);
    else if (pages.get(p).noindex) add('WARN', `${where}: ${u} points at a noindex page`);
  }

  // ImageObject width/height must match the file (local files only).
  for (const { node, where } of page.nodes) {
    if (!typesOf(node).includes('ImageObject') || !node.url) continue;
    const p = stripUrl(node.url).slice(SITE.length);
    const f = path.join(ROOT, p);
    if (!p.startsWith('/images/') || !fs.existsSync(f)) continue;
    const size = imageSize(f);
    if (size && node.width && node.height && (size[0] !== +node.width || size[1] !== +node.height))
      add('ERROR', `${where}: ImageObject ${p} says ${node.width}x${node.height}, file is ${size[0]}x${size[1]}`);
  }

  // Google: LocalBusiness
  for (const { node, where } of page.nodes) {
    const t = typesOf(node);
    if (!t.some(x => V.isA(x, 'LocalBusiness')) || isRef(node)) continue;
    if (!node.name) add('ERROR', `${where}: LocalBusiness needs name`);
    const a = node.address;
    if (!a) add('ERROR', `${where}: LocalBusiness needs address`);
    else for (const k of ['streetAddress', 'addressLocality', 'postalCode', 'addressCountry'])
      if (!a[k]) add('WARN', `${where}: address.${k} recommended`);
    for (const k of ['telephone', 'url', 'geo', 'openingHoursSpecification', 'priceRange', 'image'])
      if (!node[k]) add('WARN', `${where}: LocalBusiness: ${k} recommended`);
    if (node.geo) {
      const dec = x => ((String(x).split('.')[1] || '').length);
      if (node.geo.latitude == null || node.geo.longitude == null) add('ERROR', `${where}: geo needs latitude and longitude`);
      else if (dec(node.geo.latitude) < 5 || dec(node.geo.longitude) < 5)
        add('WARN', `${where}: geo has ${dec(node.geo.latitude)}/${dec(node.geo.longitude)} decimal places; Google asks for at least 5`);
    }
    for (const o of arr(node.openingHoursSpecification)) {
      if (!o.dayOfWeek || !o.opens || !o.closes) add('ERROR', `${where}: openingHoursSpecification needs dayOfWeek, opens and closes`);
      for (const k of ['opens', 'closes']) if (o[k] && !/^\d\d:\d\d(:\d\d)?$/.test(o[k])) add('ERROR', `${where}: ${k} "${o[k]}" is not hh:mm`);
    }
    if (node.priceRange && String(node.priceRange).length > 100) add('WARN', `${where}: priceRange must be under 100 characters`);
    if (node.aggregateRating || node.review) add('WARN', `${where}: self-serving review markup on LocalBusiness is ignored by Google`);
  }
  // Google: Organization logo
  for (const { node, where } of page.nodes) {
    if (!typesOf(node).some(x => V.isA(x, 'Organization')) || isRef(node)) continue;
    if (!node.logo) { add('WARN', `${where}: Organization logo recommended`); continue; }
    const u = typeof node.logo === 'string' ? node.logo : node.logo.url || node.logo.contentUrl;
    if (!u) add('ERROR', `${where}: logo has no url`);
    else if (u.startsWith(SITE) && !live) {
      const f = path.join(ROOT, stripUrl(u).slice(SITE.length));
      const s = fs.existsSync(f) && imageSize(f);
      if (s && (s[0] < 112 || s[1] < 112)) add('ERROR', `${where}: logo is ${s[0]}x${s[1]}; Google needs at least 112x112`);
    }
  }
  // Google: BreadcrumbList
  for (const { node, where } of page.nodes) {
    if (!typesOf(node).includes('BreadcrumbList')) continue;
    const items = arr(node.itemListElement);
    if (items.length < 2) add('WARN', `${where}: breadcrumb has fewer than 2 items`);
    items.forEach((li, i) => {
      if (!typesOf(li).includes('ListItem')) add('ERROR', `${where}[${i}]: must be a ListItem`);
      if (li.position !== i + 1) add('ERROR', `${where}[${i}]: position should be ${i + 1}`);
      if (!li.name) add('ERROR', `${where}[${i}]: name missing`);
      const item = typeof li.item === 'string' ? li.item : li.item && li.item['@id'];
      if (!item) { if (i < items.length - 1) add('ERROR', `${where}[${i}]: item missing`); return; }
      if (!/^https?:\/\//.test(item)) add('ERROR', `${where}[${i}]: item ${item} must be an absolute URL`);
      if (i === items.length - 1 && item !== page.canonical) add('ERROR', `${where}: last item ${item} != canonical ${page.canonical}`);
    });
    const visible = page.html.match(/<(p|nav|ol|div)[^>]*class="[^"]*breadcrumb[^"]*"[^>]*>([\s\S]*?)<\/\1>/i);
    if (!visible) add('WARN', `${where}: no visible breadcrumb on the page`);
    else for (const li of items) if (li.name && !norm(visible[2]).includes(norm(li.name)))
      add('WARN', `${where}: breadcrumb name "${li.name}" is not in the visible breadcrumb`);
  }
  // Google: FAQPage
  const faqs = page.nodes.filter(({ node }) => typesOf(node).includes('FAQPage'));
  if (faqs.length > 1) add('ERROR', `${faqs.length} FAQPage entities; Google allows one per page`);
  for (const { node, where } of faqs) {
    const qs = arr(node.mainEntity);
    if (!qs.length) add('ERROR', `${where}: FAQPage has no mainEntity`);
    qs.forEach((q, i) => {
      if (!typesOf(q).includes('Question')) add('ERROR', `${where}.mainEntity[${i}]: must be a Question`);
      if (!q.name) add('ERROR', `${where}.mainEntity[${i}]: Question name missing`);
      const text = q.acceptedAnswer && q.acceptedAnswer.text;
      if (!text) add('ERROR', `${where}.mainEntity[${i}]: acceptedAnswer.text missing`);
      if (q.name && !page.text.includes(norm(q.name))) add('ERROR', `FAQ question not visible on the page: "${norm(q.name)}"`);
      if (text && !page.text.includes(norm(text))) add('ERROR', `FAQ answer not visible on the page: "${norm(text).slice(0, 80)}..."`);
    });
    add('INFO', 'FAQPage: since 2023 Google shows FAQ rich results only for well-known government and health sites; the markup stays valid for other search and answer engines');
  }
  if (page.nodes.some(({ node }) => typesOf(node).includes('HowTo'))) add('INFO', 'HowTo: Google no longer shows HowTo rich results (2023); markup is still valid schema.org');
}

/* ------------------------------------------------------------ run */

function readSitemap(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => decode(m[1].trim()));
}

function localPages() {
  const files = fs.readdirSync(SRC).filter(f => f.endsWith('.html'));
  for (const dir of ['areas', 'services', 'guides']) {
    const d = path.join(SRC, dir);
    if (fs.existsSync(d)) files.push(...fs.readdirSync(d).filter(f => f.endsWith('.html')).map(f => `${dir}/${f}`));
  }
  return files.map(rel => parsePage(urlForFile(rel), fs.readFileSync(path.join(SRC, rel), 'utf8')));
}

function crossPageChecks(list, label) {
  // The same @id on different pages should carry the same data (e.g. the business entity).
  const seen = new Map();
  const site = [];
  for (const p of list) for (const { node } of p.nodes) {
    if (!node['@id'] || isRef(node)) continue;
    const s = stable(node);
    const prev = seen.get(node['@id']);
    if (!prev) seen.set(node['@id'], { s, url: p.url });
    else if (prev.s !== s && prev.url !== p.url) site.push(['WARN', `@id ${node['@id']} differs between ${prev.url} and ${p.url}`]);
  }
  const dupe = (key, what) => {
    const by = new Map();
    for (const p of list.filter(x => !x.noindex && x[key])) by.set(p[key], [...(by.get(p[key]) || []), p.url]);
    for (const [v, urls] of by) if (urls.length > 1) site.push(['WARN', `duplicate ${what} on ${urls.join(', ')}: "${v}"`]);
  };
  dupe('title', 'title');
  dupe('desc', 'meta description');
  return site;
}

function report(label, list, siteIssues) {
  const count = { ERROR: 0, WARN: 0, INFO: 0 };
  console.log(`\n=== ${label} ===`);
  for (const p of list.sort((a, b) => a.url.localeCompare(b.url))) {
    const shown = p.issues.filter(([l]) => opt.verbose || l !== 'INFO');
    p.issues.forEach(([l]) => count[l]++);
    const status = p.issues.some(([l]) => l === 'ERROR') ? 'ERROR' : p.issues.some(([l]) => l === 'WARN') ? 'WARN ' : 'PASS ';
    const types = [...new Set(p.top.flatMap(typesOf))].join(', ');
    console.log(`${status} ${p.url}${p.noindex ? ' (noindex)' : ''}  [${types}]`);
    for (const [l, msg] of shown) console.log(`        ${l.padEnd(5)} ${msg}`);
  }
  if (siteIssues.length) {
    console.log('SITE');
    for (const [l, msg] of siteIssues) { count[l]++; console.log(`        ${l.padEnd(5)} ${msg}`); }
  }
  console.log(`--- ${label}: ${list.length} pages, ${count.ERROR} errors, ${count.WARN} warnings, ${count.INFO} info`);
  return count;
}

function buildCtx(list, sitemapUrls, V, extra = {}) {
  const pages = new Map(list.map(p => [p.url, p]));
  const globalDefs = new Map();
  for (const p of list) for (const { node } of p.nodes) if (node['@id'] && !isRef(node) && !globalDefs.has(node['@id'])) globalDefs.set(node['@id'], p.url);
  return { V, pages, sitemap: new Set(sitemapUrls), globalDefs, imageOk: p => fs.existsSync(path.join(ROOT, p)), ...extra };
}

function sitemapChecks(urls, pages) {
  const out = [];
  const seen = new Set();
  for (const u of urls) {
    if (seen.has(u)) out.push(['ERROR', `sitemap lists ${u} twice`]);
    seen.add(u);
    if (!u.startsWith(SITE + '/')) { out.push(['ERROR', `sitemap URL ${u} is not on ${SITE}`]); continue; }
    if (!pages.has(u.slice(SITE.length) || '/')) out.push(['ERROR', `sitemap URL ${u} has no page`]);
  }
  return out;
}

async function runLocal(V) {
  const list = localPages();
  const sitemapUrls = readSitemap(fs.readFileSync(path.join(SRC, 'sitemap.xml'), 'utf8'));
  const ctx = buildCtx(list, sitemapUrls, V);
  for (const p of list) checkPage(p, ctx);
  const site = [...sitemapChecks(sitemapUrls, ctx.pages), ...crossPageChecks(list)];
  const robots = fs.readFileSync(path.join(SRC, 'robots.txt'), 'utf8');
  if (!robots.includes(`Sitemap: ${SITE}/sitemap.xml`)) site.push(['ERROR', 'robots.txt does not point at the sitemap']);
  return report(`LOCAL (${path.relative(ROOT, SRC) || 'repo root'})`, list, site);
}

async function get(url) {
  const res = await fetch(url, { redirect: 'manual', headers: { 'User-Agent': 'mtr-schema-validator/1.0' } });
  return { status: res.status, location: res.headers.get('location'), type: res.headers.get('content-type') || '', body: res.status === 200 ? await res.text() : '' };
}

async function runLive(V, localByUrl) {
  const site = [];
  const sm = await get(SITE + '/sitemap.xml');
  if (sm.status !== 200) { site.push(['ERROR', `live sitemap.xml returned ${sm.status}`]); return report('LIVE', [], site); }
  const urls = readSitemap(sm.body);
  const robots = await get(SITE + '/robots.txt');
  if (robots.status !== 200 || !robots.body.includes(`Sitemap: ${SITE}/sitemap.xml`)) site.push(['ERROR', 'live robots.txt missing or does not point at the sitemap']);
  const list = [];
  for (const u of urls) {
    const r = await get(u);
    if (r.status !== 200) { site.push(['ERROR', `${u} returned HTTP ${r.status}${r.location ? ` -> ${r.location}` : ''}`]); continue; }
    const p = parsePage(u.slice(SITE.length) || '/', r.body);
    const local = localByUrl && localByUrl.get(p.url);
    if (localByUrl && !local) p.issues.push(['INFO', 'live page has no local equivalent']);
    else if (local && local.html !== r.body) p.issues.push(['INFO', 'live HTML differs from local output (not deployed yet?)']);
    list.push(p);
  }
  // Images referenced by live pages: one GET each.
  const imgs = new Set();
  for (const p of list) for (const m of JSON.stringify(p.blocks).matchAll(new RegExp(`${SITE.replace(/\./g, '\\.')}(/images/[^"#?]+)`, 'g'))) imgs.add(m[1]);
  const okImgs = new Set();
  for (const i of imgs) {
    const r = await fetch(SITE + i, { method: 'GET', redirect: 'manual' });
    if (r.status === 200 && /^image\//.test(r.headers.get('content-type') || '')) okImgs.add(i);
    else site.push(['ERROR', `live image ${SITE + i} returned ${r.status} ${r.headers.get('content-type') || ''}`]);
    await r.arrayBuffer().catch(() => {});
  }
  // Pages known to exist: everything in the sitemap, plus local pages (noindex pages are not in the sitemap).
  const all = new Map(list.map(p => [p.url, p]));
  if (localByUrl) for (const [u, p] of localByUrl) if (!all.has(u)) all.set(u, p);
  const ctx = buildCtx(list, urls, V, { imageOk: p => okImgs.has(p), live: true });
  ctx.pages = all;
  for (const p of list) checkPage(p, ctx);
  site.push(...crossPageChecks(list));
  return report('LIVE (' + SITE + ')', list, site);
}

(async () => {
  const V = await loadVocab();
  let errors = 0;
  let localByUrl = null;
  if (opt.local) {
    errors += (await runLocal(V)).ERROR;
  }
  if (opt.live) {
    if (fs.existsSync(path.join(SRC, 'index.html'))) localByUrl = new Map(localPages().map(p => [p.url, p]));
    errors += (await runLive(V, localByUrl)).ERROR;
  }
  process.exit(errors ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
