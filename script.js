/* Mobile Tyre Runner — shared behaviour: mobile menu, cookie consent, callback form. */
(function () {
  'use strict';

  var CONSENT_KEY = 'mtr_consent';

  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* private mode: ignore */ }
  }
  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  /* ---------------- mobile menu ---------------- */
  var toggle = document.querySelector('.menu-toggle');
  var mobileNav = document.getElementById('mobile-nav');
  if (toggle && mobileNav) {
    toggle.addEventListener('click', function () {
      var open = mobileNav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* ---------------- cookie consent (Google Consent Mode v2) ----------------
     The page <head> sets every consent type to "denied" by default before GTM
     loads. Accepting here upgrades it; the choice is remembered per browser. */
  var banner = document.getElementById('cookie-banner');
  function setConsent(granted) {
    var v = granted ? 'granted' : 'denied';
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v
      });
    }
    store(CONSENT_KEY, v);
    if (banner) banner.hidden = true;
  }
  if (banner) {
    if (!read(CONSENT_KEY)) banner.hidden = false;
    banner.querySelector('[data-consent="accept"]').addEventListener('click', function () { setConsent(true); });
    banner.querySelector('[data-consent="decline"]').addEventListener('click', function () { setConsent(false); });
  }
  document.querySelectorAll('[data-cookie-settings]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      if (banner) banner.hidden = false;
    });
  });

  /* ---------------- call & WhatsApp click tracking (Google Ads / GA4 via GTM) ----------------
     Pushes "phone_click" and "whatsapp_click" events into the dataLayer. In GTM, create
     Custom Event triggers with these names and attach the Google Ads conversion tags.
     Consent Mode still applies: tags respect the visitor's cookie choice. */
  function clickLocation(el) {
    if (el.closest('.callbar')) return 'sticky_callbar';
    if (el.closest('.wa-float')) return 'floating_whatsapp';
    if (el.closest('.site-header, .topbar')) return 'header';
    if (el.closest('.site-footer')) return 'footer';
    if (el.closest('.hero')) return 'hero';
    if (el.closest('.cta-band, .quote-section')) return 'cta';
    if (el.closest('form, .form-success')) return 'form';
    return 'content';
  }
  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('a[href^="tel:"], a[href*="wa.me/"]');
    if (!link) return;
    var isPhone = link.getAttribute('href').indexOf('tel:') === 0;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: isPhone ? 'phone_click' : 'whatsapp_click',
      contact_method: isPhone ? 'phone' : 'whatsapp',
      click_location: clickLocation(link),
      page_path: location.pathname
    });
  }, true);

  /* ---------------- callback form ---------------- */
  function toE164UK(raw) {
    var d = String(raw || '').replace(/[^\d+]/g, '');
    if (d.indexOf('+') === 0) return '+' + d.slice(1).replace(/\D/g, '');
    if (d.indexOf('00') === 0) return '+' + d.slice(2);
    if (d.indexOf('0') === 0) return '+44' + d.slice(1);
    if (d.indexOf('44') === 0) return '+' + d;
    return d;
  }

  document.querySelectorAll('form.callback-form').forEach(function (form) {
    var status = form.querySelector('.form-status');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.textContent = '';
      status.classList.remove('error');

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var data = {};
      new FormData(form).forEach(function (value, key) { data[key] = String(value).trim(); });
      data.page = location.pathname;
      data.postcode = (data.postcode || '').toUpperCase();

      // 1. WhatsApp: open a chat with the business number (the same number shown
      //    on the site) with the customer's details already typed in. This runs
      //    straight away, inside the click, so pop-up blockers allow it.
      var lines = [
        'Hi Mobile Tyre Runner, I’d like a quote / callback.',
        '',
        'Name: ' + data.name,
        'Phone: ' + data.phone,
        'Postcode: ' + data.postcode
      ];
      if (data.email) lines.push('Email: ' + data.email);
      if (data.service) lines.push('Service: ' + data.service);
      if (data.message) lines.push('Details: ' + data.message);
      lines.push('', '(Sent from mobiletyrerunner.com' + location.pathname + ')');
      var waUrl = 'https://wa.me/' + (form.getAttribute('data-wa') || '447923141938') +
        '?text=' + encodeURIComponent(lines.join('\n'));
      var win = window.open(waUrl, '_blank');
      if (win) { try { win.opener = null; } catch (err) {} } else { location.href = waUrl; }

      // 2. Email copy of the same request (Resend, /api/callback). Background only:
      //    if email isn't set up, the WhatsApp message still reaches the business.
      fetch('/api/callback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        keepalive: true
      }).catch(function () {});

      // 3. Customer details for Google Ads enhanced conversions. GTM picks these
      //    up from the "callback_request" event (see README, section 4).
      var parts = (data.name || '').split(/\s+/);
      var userData = { phone_number: toE164UK(data.phone), address: { postal_code: data.postcode, country: 'GB' } };
      if (data.email) userData.email = data.email.toLowerCase();
      if (parts.length > 1) {
        userData.address.first_name = parts[0];
        userData.address.last_name = parts.slice(1).join(' ');
      } else if (parts[0]) {
        userData.address.first_name = parts[0];
      }
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'callback_request', contact_method: 'whatsapp_form', click_location: 'form', form_service: data.service || '', user_data: userData, form_page: location.pathname });

      form.innerHTML =
        '<div class="form-success" role="status">' +
        '<h3>Nearly done: press Send in WhatsApp</h3>' +
        '<p>WhatsApp has opened with your details. Press <strong>Send</strong> so your request reaches us on 07923 141938, and we’ll get back to you on <strong>' + escapeHtml(data.phone) + '</strong>.</p>' +
        '<div class="btn-row">' +
        '<a class="btn btn-wa" href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener">WhatsApp didn’t open? Tap here</a>' +
        '<a class="btn btn-call" href="tel:07923141938">Call 07923 141938</a>' +
        '</div>' +
        '</div>';
    });
  });

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------------- review cards: "Read more" for long reviews ---------------- */
  var reviewTexts = document.querySelectorAll('.review-card .review-text');
  function checkReviews() {
    for (var i = 0; i < reviewTexts.length; i++) {
      var t = reviewTexts[i];
      var btn = t.parentNode.querySelector('.review-more');
      if (!btn || t.classList.contains('is-open')) continue;
      var long = t.scrollHeight > t.clientHeight + 2;
      t.classList.toggle('is-long', long);
      btn.hidden = !long;
    }
  }
  if (reviewTexts.length) {
    for (var r = 0; r < reviewTexts.length; r++) {
      reviewTexts[r].classList.add('is-clamped');
      (function (t) {
        var btn = t.parentNode.querySelector('.review-more');
        if (!btn) return;
        btn.addEventListener('click', function () {
          var open = t.classList.toggle('is-open');
          t.classList.toggle('is-clamped', !open);
          btn.setAttribute('aria-expanded', open ? 'true' : 'false');
          btn.textContent = open ? 'Show less' : 'Read more';
          if (!open) checkReviews();
        });
      })(reviewTexts[r]);
    }
    checkReviews();
    window.addEventListener('resize', checkReviews);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(checkReviews);
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
