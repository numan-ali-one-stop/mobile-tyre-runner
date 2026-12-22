'use strict';

/*
 * POST /api/callback
 *
 * Receives the "Get Your Instant Quote" form (name, vehicle registration, tyre size,
 * postcode, contact number) and emails it to the business through Resend. No npm dependencies: it calls Resend's plain HTTPS API.
 *
 * Environment variables (set in Vercel > Project > Settings > Environment Variables):
 *   RESEND_API_KEY   Resend API key
 *   MAIL_FROM        e.g. Mobile Tyre Runner <leads@mobiletyrerunner.com>
 *   NOTIFY_EMAIL     where new callback requests go (comma-separated ok)
 *
 * Accepts JSON (from script.js) or a normal form post (no-JS fallback, which is
 * redirected to /thank-you). Only whitelisted fields are read from the body.
 */

const MAX = { name: 80, registration: 10, tyreSize: 30, postcode: 10, phone: 20, email: 120, service: 80, message: 800, page: 200 };
const UK_POSTCODE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UK_REG = /^[A-Z0-9]{2,8}$/; // checked with spaces removed

// UK number -> digits for a wa.me link (07… -> 447…).
function waDigits(phone) {
  let d = String(phone).replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  else if (d.startsWith('0')) d = '44' + d.slice(1);
  return d;
}

function clean(value, max) {
  return String(value == null ? '' : value)
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .trim()
    .slice(0, max);
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const raw = typeof req.body === 'string' ? req.body : await new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => { data += chunk; if (data.length > 20000) req.destroy(); });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
  const type = String(req.headers['content-type'] || '');
  if (type.includes('application/json')) return JSON.parse(raw || '{}');
  return Object.fromEntries(new URLSearchParams(raw));
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const isJson = String(req.headers['content-type'] || '').includes('application/json');
  const fail = (status, error) => (isJson ? res.status(status).json({ error }) : res.status(status).send(error));

  let body;
  try {
    body = await readBody(req);
  } catch (e) {
    return fail(400, 'Invalid request.');
  }

  // Honeypot: real people never fill the hidden "company" field. Pretend success.
  if (clean(body.company, 100)) {
    return isJson ? res.status(200).json({ ok: true }) : res.redirect(303, '/thank-you');
  }

  const f = {};
  for (const key of Object.keys(MAX)) f[key] = clean(body[key], MAX[key]);
  f.postcode = f.postcode.toUpperCase();
  f.registration = f.registration.toUpperCase().replace(/\s+/g, ' ');

  const digits = f.phone.replace(/\D/g, '');
  if (!f.name) return fail(400, 'Please enter your name.');
  if (!UK_REG.test(f.registration.replace(/\s+/g, ''))) return fail(400, 'Please enter a valid vehicle registration.');
  if (digits.length < 10 || digits.length > 15) return fail(400, 'Please enter a valid phone number.');
  if (!UK_POSTCODE.test(f.postcode)) return fail(400, 'Please enter a valid UK postcode.');
  if (f.email && !EMAIL.test(f.email)) return fail(400, 'Please check your email address.');

  const { RESEND_API_KEY, MAIL_FROM, NOTIFY_EMAIL } = process.env;
  if (!RESEND_API_KEY || !MAIL_FROM || !NOTIFY_EMAIL) {
    console.error('callback: missing RESEND_API_KEY, MAIL_FROM or NOTIFY_EMAIL');
    return fail(500, 'Our form is temporarily unavailable.');
  }

  const rows = [
    ['Name', f.name],
    ['Registration', f.registration],
    ['Tyre size', f.tyreSize || '(not given)'],
    ['Postcode', f.postcode],
    ['Phone', f.phone],
    ...(f.service ? [['Service', f.service]] : []),
    ...(f.email ? [['Email', f.email]] : []),
    ...(f.message ? [['Details', f.message]] : []),
    ['Sent from page', f.page || '(unknown)'],
  ];
  const telHref = 'tel:' + f.phone.replace(/[^\d+]/g, '');
  const waHref = 'https://wa.me/' + waDigits(f.phone);
  const html =
    `<h2 style="font-family:Arial,sans-serif">New quote request</h2>` +
    `<p style="font-family:Arial,sans-serif;font-size:18px"><a href="${escapeHtml(waHref)}">Reply on WhatsApp</a> &nbsp;·&nbsp; <a href="${escapeHtml(telHref)}">Call ${escapeHtml(f.name)} on ${escapeHtml(f.phone)}</a></p>` +
    `<table style="font-family:Arial,sans-serif;border-collapse:collapse">` +
    rows.map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;font-weight:bold;vertical-align:top">${k}</td><td style="padding:6px 0;white-space:pre-wrap">${escapeHtml(v)}</td></tr>`).join('') +
    `</table>`;
  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n');

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: MAIL_FROM,
        to: NOTIFY_EMAIL.split(',').map(s => s.trim()).filter(Boolean),
        reply_to: f.email || undefined,
        subject: `Quote request: ${f.name}, ${f.registration}, ${f.postcode}`,
        html,
        text,
      }),
    });
    if (!r.ok) {
      console.error('callback: Resend error', r.status, await r.text());
      return fail(502, 'We couldn’t send your request.');
    }
  } catch (e) {
    console.error('callback: Resend request failed', e);
    return fail(502, 'We couldn’t send your request.');
  }

  return isJson ? res.status(200).json({ ok: true }) : res.redirect(303, '/thank-you');
};
