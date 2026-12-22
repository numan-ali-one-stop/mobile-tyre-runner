/* Mobile Tyre Runner — shared behaviour: mobile menu, cookie consent, instant quote form. */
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

  /* ---------------- instant quote form ---------------- */
  function toE164UK(raw) {
    var d = String(raw || '').replace(/[^\d+]/g, '');
    if (d.indexOf('+') === 0) return '+' + d.slice(1).replace(/\D/g, '');
    if (d.indexOf('00') === 0) return '+' + d.slice(2);
    if (d.indexOf('0') === 0) return '+44' + d.slice(1);
    if (d.indexOf('44') === 0) return '+' + d;
    return d;
  }

  var UK_POSTCODE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;
  var UK_REG = /^[A-Z0-9]{2,8}$/i; // any UK plate once spaces are removed (current, prefix, suffix, dateless)

  // Instant quote form: validates, opens WhatsApp to the business number with the details
  // typed in, emails a copy via /api/callback, and pushes "callback_request" for GTM.
  document.querySelectorAll('form.callback-form').forEach(function (form) {
    var status = form.querySelector('.form-status');
    var card = form.closest('.quote-card');
    var done = card && card.querySelector('.quote-done');
    var again = done && done.querySelector('.quote-wa-again');
    var reg = form.elements.registration;
    var postcode = form.elements.postcode;

    function check(input, ok, msg) {
      if (!input) return;
      input.setCustomValidity(input.value.trim() && !ok(input.value.trim()) ? msg : '');
    }
    function validateFormats() {
      check(reg, function (v) { return UK_REG.test(v.replace(/\s+/g, '')); }, 'Please enter a valid UK registration, e.g. AB12 CDE');
      check(postcode, function (v) { return UK_POSTCODE.test(v); }, 'Please enter a valid UK postcode, e.g. NG1 5FS');
    }
    form.addEventListener('input', function (e) {
      if (e.target.getAttribute('aria-invalid')) e.target.removeAttribute('aria-invalid');
      if (e.target === reg || e.target === postcode) validateFormats();
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.textContent = '';
      status.classList.remove('error');
      validateFormats();

      if (!form.checkValidity()) {
        Array.prototype.forEach.call(form.querySelectorAll('input:invalid'), function (el) { el.setAttribute('aria-invalid', 'true'); });
        form.reportValidity();
        return;
      }

      var data = {};
      new FormData(form).forEach(function (value, key) { data[key] = String(value).trim(); });
      data.page = location.pathname;
      data.registration = (data.registration || '').toUpperCase();
      data.postcode = (data.postcode || '').toUpperCase();

      // 1. WhatsApp to the business number (the one shown on the site), details typed in.
      //    Runs inside the click so pop-up blockers allow it.
      var lines = [
        'New quote request – Mobile Tyre Runner',
        '',
        'Name: ' + data.name,
        'Registration: ' + data.registration,
        'Tyre size: ' + (data.tyreSize || 'Not given'),
        'Postcode: ' + data.postcode,
        'Phone: ' + data.phone
      ];
      if (data.service) lines.push('Service: ' + data.service);
      lines.push('Page: mobiletyrerunner.com' + location.pathname);
      var waUrl = 'https://wa.me/' + (form.getAttribute('data-wa') || '447923141938') +
        '?text=' + encodeURIComponent(lines.join('\n'));
      var win = window.open(waUrl, '_blank');
      if (win) { try { win.opener = null; } catch (err) {} } else { location.href = waUrl; }

      // 2. Email copy (Resend, /api/callback). Background only: if email isn't set up,
      //    the WhatsApp message still reaches the business.
      fetch('/api/callback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        keepalive: true
      }).catch(function () {});

      // 3. Google Ads enhanced conversions: GTM reads user_data from the "callback_request" event.
      var parts = (data.name || '').split(/\s+/);
      var userData = { phone_number: toE164UK(data.phone), address: { postal_code: data.postcode, country: 'GB' } };
      if (parts.length > 1) {
        userData.address.first_name = parts[0];
        userData.address.last_name = parts.slice(1).join(' ');
      } else if (parts[0]) {
        userData.address.first_name = parts[0];
      }
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: 'callback_request', contact_method: 'whatsapp_form', click_location: 'form',
        form_service: data.service || '', tyre_size_given: data.tyreSize ? 'yes' : 'no',
        user_data: userData, form_page: location.pathname
      });

      // 4. Confirmation, with a way back to edit the details.
      if (done) {
        if (again) again.href = waUrl;
        form.hidden = true;
        done.hidden = false;
        done.setAttribute('tabindex', '-1');
        done.focus();
      } else {
        status.textContent = 'Thanks, WhatsApp should now be open with your details. Press send and we’ll reply with a quote.';
      }
    });

    var edit = done && done.querySelector('.quote-edit');
    if (edit) edit.addEventListener('click', function () {
      done.hidden = true;
      form.hidden = false;
      if (form.elements.name) form.elements.name.focus();
    });
  });

  // Quote card entrance: fields fade up the first time the card scrolls into view.
  var cards = document.querySelectorAll('.quote-card');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduceMotion) {
    var cardObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('will-reveal');
        entry.target.classList.add('is-visible');
        cardObserver.unobserve(entry.target);
      });
    }, { threshold: 0.2 });
    Array.prototype.forEach.call(cards, function (c) { c.classList.add('will-reveal'); cardObserver.observe(c); });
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
