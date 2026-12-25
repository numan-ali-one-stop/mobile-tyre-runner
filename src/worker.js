const MAX = {
  name: 80,
  registration: 10,
  tyreSize: 30,
  phone: 20,
  postcode: 10,
  email: 120,
  service: 80,
  message: 800,
  page: 200,
};

const UK_POSTCODE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UK_REG = /^[A-Z0-9]{2,8}$/; // checked with spaces removed

// UK number -> digits for a wa.me link (07… -> 447…).
function waDigits(phone) {
  let d = String(phone).replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  else if (d.startsWith("0")) d = "44" + d.slice(1);
  return d;
}
const RATE_MAX = 5;
const RATE_WINDOW_MS = 60 * 60 * 1000;
const hits = new Map();

function clean(value, max) {
  return String(value == null ? "" : value)
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .trim()
    .slice(0, max);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[c]);
}

function clientIp(request) {
  return (
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-real-ip") ||
    (request.headers.get("x-forwarded-for") || "").split(",")[0] ||
    "unknown"
  ).trim();
}

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);

  if (hits.size > 5000) {
    for (const [key, values] of hits) {
      if (!values.length || now - values[values.length - 1] > RATE_WINDOW_MS) {
        hits.delete(key);
      }
    }
  }

  return recent.length > RATE_MAX;
}

async function readBody(request) {
  const type = request.headers.get("content-type") || "";
  if (type.includes("application/json")) {
    return await request.json();
  }

  const form = await request.formData();
  return Object.fromEntries(form.entries());
}

function apiResponse(request, status, payload) {
  const wantsJson = (request.headers.get("content-type") || "").includes("application/json");
  if (wantsJson) {
    return Response.json(
      typeof payload === "string" ? { error: payload } : payload,
      { status }
    );
  }

  return new Response(
    typeof payload === "string" ? payload : JSON.stringify(payload),
    {
      status,
      headers: { "content-type": "text/plain; charset=utf-8" },
    }
  );
}

async function handleCallback(request, env) {
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed." }), {
      status: 405,
      headers: {
        "content-type": "application/json",
        "allow": "POST",
      },
    });
  }

  if (rateLimited(clientIp(request))) {
    return apiResponse(request, 429, "Too many requests.");
  }

  let body;
  try {
    body = await readBody(request);
  } catch {
    return apiResponse(request, 400, "Invalid request.");
  }

  if (clean(body.company, 100)) {
    const isJson = (request.headers.get("content-type") || "").includes("application/json");
    return isJson
      ? Response.json({ ok: true })
      : Response.redirect(new URL("/thank-you", request.url), 303);
  }

  const fields = {};
  for (const key of Object.keys(MAX)) {
    fields[key] = clean(body[key], MAX[key]);
  }
  fields.postcode = fields.postcode.toUpperCase();
  fields.registration = fields.registration.toUpperCase().replace(/\s+/g, " ");

  const digits = fields.phone.replace(/\D/g, "");
  if (!fields.name) return apiResponse(request, 400, "Please enter your name.");
  if (!UK_REG.test(fields.registration.replace(/\s+/g, ""))) {
    return apiResponse(request, 400, "Please enter a valid vehicle registration.");
  }
  if (digits.length < 10 || digits.length > 15) {
    return apiResponse(request, 400, "Please enter a valid phone number.");
  }
  if (!UK_POSTCODE.test(fields.postcode)) {
    return apiResponse(request, 400, "Please enter a valid UK postcode.");
  }
  if (fields.email && !EMAIL.test(fields.email)) {
    return apiResponse(request, 400, "Please check your email address.");
  }

  const { RESEND_API_KEY, MAIL_FROM, NOTIFY_EMAIL } = env;
  if (!RESEND_API_KEY || !MAIL_FROM || !NOTIFY_EMAIL) {
    console.error("callback: missing RESEND_API_KEY, MAIL_FROM or NOTIFY_EMAIL");
    return apiResponse(request, 500, "Our form is temporarily unavailable.");
  }

  const rows = [
    ["Name", fields.name],
    ["Registration", fields.registration],
    ["Tyre size", fields.tyreSize || "(not given)"],
    ["Postcode", fields.postcode],
    ["Phone", fields.phone],
    ...(fields.service ? [["Service", fields.service]] : []),
    ...(fields.email ? [["Email", fields.email]] : []),
    ...(fields.message ? [["Details", fields.message]] : []),
    ["Sent from page", fields.page || "(unknown)"],
  ];

  const telHref = "tel:" + fields.phone.replace(/[^\d+]/g, "");
  const waHref = "https://wa.me/" + waDigits(fields.phone);
  const html =
    '<h2 style="font-family:Arial,sans-serif">New quote request</h2>' +
    '<p style="font-family:Arial,sans-serif;font-size:18px"><a href="' +
    escapeHtml(waHref) +
    '">Reply on WhatsApp</a> &nbsp;·&nbsp; <a href="' +
    escapeHtml(telHref) +
    '">Call ' +
    escapeHtml(fields.name) +
    " on " +
    escapeHtml(fields.phone) +
    "</a></p>" +
    '<table style="font-family:Arial,sans-serif;border-collapse:collapse">' +
    rows
      .map(
        ([key, value]) =>
          '<tr><td style="padding:6px 12px 6px 0;font-weight:bold;vertical-align:top">' +
          key +
          '</td><td style="padding:6px 0;white-space:pre-wrap">' +
          escapeHtml(value) +
          "</td></tr>"
      )
      .join("") +
    "</table>";

  const text = rows.map(([key, value]) => `${key}: ${value}`).join("\n");

  let resend;
  try {
    resend = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${RESEND_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from: MAIL_FROM,
        to: NOTIFY_EMAIL.split(",").map((s) => s.trim()).filter(Boolean),
        reply_to: fields.email || undefined,
        subject: `Quote request: ${fields.name}, ${fields.registration}, ${fields.postcode}`,
        html,
        text,
      }),
    });
  } catch (error) {
    console.error("callback: Resend request failed", error);
    return apiResponse(request, 502, "We couldn’t send your request.");
  }

  if (!resend.ok) {
    console.error("callback: Resend error", resend.status, await resend.text());
    return apiResponse(request, 502, "We couldn’t send your request.");
  }

  const isJson = (request.headers.get("content-type") || "").includes("application/json");
  return isJson
    ? Response.json({ ok: true })
    : Response.redirect(new URL("/thank-you", request.url), 303);
}

// Permanent redirects for URLs that used to exist (keep in step with "redirects" in vercel.json).
// Derbyshire and Leicestershire were removed from the service area on 2026-11-23.
const REDIRECTS = {
  "/areas/derbyshire": "/areas/nottinghamshire",
  "/areas/derbyshire.html": "/areas/nottinghamshire",
  "/areas/leicestershire": "/areas/nottinghamshire",
  "/areas/leicestershire.html": "/areas/nottinghamshire",
};

// Short links for customers (temporary 302, so the target can change). Keep in step with vercel.json and server.js.
// /review opens Google's "write a review" box for the business profile (used in review-request messages and the QR code).
const SHORT_LINKS = {
  "/review": "https://g.page/r/CYRQVM-MCtgoEBM/review",
  "/reviews": "https://g.page/r/CYRQVM-MCtgoEBM/review",
};

function redirectFor(url) {
  const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : url.pathname;
  if (SHORT_LINKS[path]) return Response.redirect(SHORT_LINKS[path], 302);
  const to = REDIRECTS[path];
  return to ? Response.redirect(new URL(to, url.origin).toString(), 301) : null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    const redirect = redirectFor(url);
    if (redirect) return redirect;

    if (url.pathname === "/healthz") {
      return new Response("ok", {
        status: 200,
        headers: { "content-type": "text/plain; charset=utf-8" },
      });
    }

    if (url.pathname === "/api/callback") {
      return handleCallback(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};
