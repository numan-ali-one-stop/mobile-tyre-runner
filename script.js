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
    var button = form.querySelector('button[type="submit"]');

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

      button.disabled = true;
      var label = button.innerHTML;
      button.textContent = 'Sending…';

      fetch('/api/callback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (body) {
            if (!res.ok) throw new Error(body.error || 'Something went wrong.');
            return body;
          });
        })
        .then(function () {
          // Customer details for Google Ads enhanced conversions. GTM picks these
          // up from the "callback_request" event (see README, section 4).
          var parts = (data.name || '').split(/\s+/);
          var userData = { phone_number: toE164UK(data.phone), address: { postal_code: data.postcode.toUpperCase(), country: 'GB' } };
          if (data.email) userData.email = data.email.toLowerCase();
          if (parts.length > 1) {
            userData.address.first_name = parts[0];
            userData.address.last_name = parts.slice(1).join(' ');
          } else if (parts[0]) {
            userData.address.first_name = parts[0];
          }
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push({ event: 'callback_request', user_data: userData, form_page: location.pathname });

          form.innerHTML =
            '<div class="form-success" role="status">' +
            '<h3>Thanks, we’ve got it</h3>' +
            '<p>We’ll call you back on <strong>' + escapeHtml(data.phone) + '</strong> as soon as we can.</p>' +
            '<p>Stuck at the roadside right now? Calling is fastest:</p>' +
            '<a class="btn btn-call" href="tel:07923141938">Call 07923 141938</a>' +
            '</div>';
        })
        .catch(function (err) {
          status.textContent = err.message + ' Please call us on 07923 141938 instead.';
          status.classList.add('error');
          button.disabled = false;
          button.innerHTML = label;
        });
    });
  });

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
