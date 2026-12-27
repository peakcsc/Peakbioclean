/* Peak Bio Clean site script: navigation, estimate form, analytics events, gallery.
   Analytics: events are pushed to window.dataLayer (and sent with gtag() if it exists).
   No form contents or other personal information are ever included in events. */
(function () {
  'use strict';

  function track(name, params) {
    params = params || {};
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: name }, params));
    if (typeof window.gtag === 'function') window.gtag('event', name, params);
  }

  /* ---------- Navigation ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('navMenu');
  function closeDropdowns(except) {
    document.querySelectorAll('.has-dropdown.is-open').forEach(function (li) {
      if (li === except) return;
      li.classList.remove('is-open');
      var b = li.querySelector('.nav-label');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (!open) closeDropdowns();
    });
  }
  document.querySelectorAll('.nav-label').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var li = btn.parentElement;
      var open = !li.classList.contains('is-open');
      closeDropdowns(li);
      li.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var openLi = document.querySelector('.has-dropdown.is-open');
    if (openLi) { closeDropdowns(); var b = openLi.querySelector('.nav-label'); if (b) b.focus(); return; }
    if (menu && menu.classList.contains('is-open')) { menu.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); toggle.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.has-dropdown')) closeDropdowns();
  });

  /* ---------- Phone click tracking ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="tel:"]');
    if (!a) return;
    track('phone_click', { link_location: a.getAttribute('data-call') || 'inline', page_path: location.pathname });
  });

  /* ---------- Campaign parameters (kept for this browser session only) ---------- */
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'];
  var utm = {};
  try {
    var qs = new URLSearchParams(location.search);
    UTM_KEYS.forEach(function (k) { var v = qs.get(k); if (v) utm[k] = v.slice(0, 100); });
    if (Object.keys(utm).length) {
      utm.landing_page = location.pathname;
      sessionStorage.setItem('pbc_utm', JSON.stringify(utm));
    } else {
      utm = JSON.parse(sessionStorage.getItem('pbc_utm') || '{}');
    }
  } catch (err) { utm = {}; }

  /* ---------- Estimate form ---------- */
  function setError(form, field, msg) {
    var input = form.elements[field];
    var err = form.querySelector('#lf-' + field + '-err');
    if (!input || !err) return;
    err.textContent = msg || '';
    if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
  }
  function validate(form) {
    var errors = [];
    var v = function (n) { return (form.elements[n].value || '').trim(); };
    var checks = [
      ['name', v('name').length >= 2, 'Please enter your name.'],
      ['phone', v('phone').replace(/\D/g, '').length >= 10, 'Please enter a phone number with area code.']
    ];
    checks.forEach(function (c) { setError(form, c[0], c[1] ? '' : c[2]); if (!c[1]) errors.push(c[0]); });
    return errors;
  }
  document.querySelectorAll('form[data-lead-form]').forEach(function (form) {
    var status = form.querySelector('.form-status');
    var button = form.querySelector('button[type=submit]');
    var started = false;
    form.addEventListener('input', function () {
      if (!started) { started = true; track('lead_form_start', { form_location: form.elements.formLocation.value }); }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.className = 'form-status'; status.textContent = '';
      var errors = validate(form);
      if (errors.length) {
        status.className = 'form-status is-error';
        status.textContent = 'Please fix the highlighted field' + (errors.length > 1 ? 's' : '') + ' and try again.';
        form.elements[errors[0]].focus();
        return;
      }
      var fd = new FormData(form);
      var payload = {};
      fd.forEach(function (val, key) { payload[key] = String(val); });
      payload.page = location.pathname;
      payload.utm = utm;
      button.disabled = true;
      var label = button.textContent;
      button.textContent = 'Sending…';
      var formLocation = payload.formLocation;
      fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) })
        .then(function (res) { return res.json().catch(function () { return {}; }).then(function (j) { return { ok: res.ok && j && j.ok === true, status: res.status, body: j }; }); })
        .then(function (r) {
          if (!r.ok) throw r;
          track('lead_submit_success', { form_location: formLocation, service: payload.service });
          var wrap = form.closest('[data-form-wrap]');
          wrap.innerHTML = '<div class="form-success" tabindex="-1" role="status"><h3>Thank you. We received your request.</h3><p>We’ll contact you as soon as possible. If this is urgent, please call <a href="tel:+14077580682" data-call="form_success">(407) 758-0682</a>.</p></div>';
          wrap.querySelector('.form-success').focus();
        })
        .catch(function (r) {
          track('lead_submit_error', { form_location: formLocation, status: (r && r.status) || 0 });
          status.className = 'form-status is-error';
          var msg = (r && r.body && r.body.error && r.status === 400) ? r.body.error + ' ' : '';
          status.innerHTML = msg + 'Your request was not sent. Please try again, or call <a href="tel:+14077580682" data-call="form_error">(407) 758-0682</a>.';
          button.disabled = false;
          button.textContent = label;
        });
    });
  });

  /* ---------- Gallery ---------- */
  var filters = document.querySelectorAll('.gallery-filter');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      filters.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      document.querySelectorAll('.gallery-item').forEach(function (it) { it.hidden = !(f === 'all' || it.getAttribute('data-cat') === f); });
    });
  });
  var lb = document.getElementById('lightbox');
  if (lb) {
    var lbImg = lb.querySelector('img'), lbText = lb.querySelector('p'), lbLink = lb.querySelector('a'), lbClose = lb.querySelector('.lightbox-close'), opener = null;
    var close = function () { lb.hidden = true; document.body.style.overflow = ''; if (opener) opener.focus(); };
    document.querySelectorAll('.gallery-item').forEach(function (it) {
      it.addEventListener('click', function () {
        opener = it;
        var img = it.querySelector('img');
        lbImg.src = it.getAttribute('data-full'); lbImg.alt = img.alt;
        lbText.textContent = img.alt;
        lbLink.href = it.getAttribute('data-href'); lbLink.textContent = 'View ' + it.getAttribute('data-label');
        lb.hidden = false; document.body.style.overflow = 'hidden'; lbClose.focus();
      });
    });
    lbClose.addEventListener('click', close);
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lb.hidden) close(); });
  }

  /* ---------- Lite YouTube embeds ---------- */
  document.querySelectorAll('.yt-short[data-yt-id]').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + b.getAttribute('data-yt-id') + '?autoplay=1';
      f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.title = b.getAttribute('aria-label') || 'Video';
      b.replaceWith(f);
    });
  });

  /* ---------- Home hero slideshow (3s per photo; pausable; off for reduced motion) ---------- */
  var heroWrap = document.querySelector('[data-hero-slides]');
  if (heroWrap) {
    var slides = heroWrap.querySelectorAll('.hero-slide');
    var heroToggle = document.querySelector('[data-hero-toggle]');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (slides.length > 1 && !reduce) {
      var idx = 0, timer = null, paused = false, ready = false;
      var hydrate = function (s) {
        s.querySelectorAll('[data-srcset],[data-src]').forEach(function (el) {
          if (el.hasAttribute('data-srcset')) { el.setAttribute('srcset', el.getAttribute('data-srcset')); el.removeAttribute('data-srcset'); }
          if (el.hasAttribute('data-src')) { el.setAttribute('src', el.getAttribute('data-src')); el.removeAttribute('data-src'); }
        });
        var img = s.querySelector('img'); if (img) img.loading = 'eager';
      };
      var show = function (n) {
        var next = slides[n], img = next.querySelector('img');
        var go = function () {
          slides[idx].classList.remove('is-active'); slides[idx].setAttribute('aria-hidden', 'true');
          next.classList.add('is-active'); next.removeAttribute('aria-hidden'); idx = n;
          hydrate(slides[(n + 1) % slides.length]); // fetch the next photo during this one's 3s
        };
        if (img && !img.complete) { img.addEventListener('load', go, { once: true }); } else { go(); }
      };
      var tick = function () { show((idx + 1) % slides.length); };
      var start = function () { if (!timer && !paused && ready && !document.hidden) timer = setInterval(tick, 3000); };
      var stop = function () { clearInterval(timer); timer = null; };
      var begin = function () {
        hydrate(slides[1]);
        ready = true; start();
      };
      if (document.readyState === 'complete') { setTimeout(begin, 300); } else { window.addEventListener('load', function () { setTimeout(begin, 300); }); }
      document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
      if (heroToggle) {
        heroToggle.hidden = false;
        heroToggle.addEventListener('click', function () {
          paused = !paused;
          heroToggle.setAttribute('aria-pressed', paused ? 'true' : 'false');
          heroToggle.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
          paused ? stop() : start();
        });
      }
    }
  }
  /* ---------- Scroll reveal + header shadow ---------- */
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var sel = 'main .section-head, main .svc-group-head, main .card, main .steps li, main .photo-grid figure, main .faq details, main .owner-bio, main .creds, main .split > *, main .check-list li, main .side-card';
    var els = Array.prototype.slice.call(document.querySelectorAll(sel));
    var vh = window.innerHeight;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    els.forEach(function (el) {
      if (el.closest('.hero') || el.getBoundingClientRect().top < vh) return; // never hide what's already on screen
      var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty('--d', (Math.min(sib, 5) * 0.09) + 's');
      el.classList.add('reveal');
      io.observe(el);
    });
  }
  /* ---------- Motion layer: parallax, wipes, progress bar, cursor effects (all off for reduced motion) ---------- */
  if (!reduceMotion) {
    // Photos wipe open as they scroll in (only ones below the fold, so nothing on screen is hidden).
    if ('IntersectionObserver' in window) {
      var wipeIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); wipeIO.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -10% 0px', threshold: 0.15 });
      document.querySelectorAll('main .split > figure, main .split > picture, main .owner-bio > figure, main .photo-grid figure').forEach(function (el) {
        if (el.closest('.hero') || el.getBoundingClientRect().top < window.innerHeight) return;
        if (el.classList.contains('reveal') && typeof io !== 'undefined') { io.unobserve(el); el.classList.remove('reveal'); }
        el.classList.add('reveal-wipe'); wipeIO.observe(el);
      });
    }
    // Reading progress bar + parallax, updated once per frame.
    var bar = document.createElement('div');
    bar.className = 'scroll-progress'; bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var plxEls = Array.prototype.slice.call(document.querySelectorAll('.hero-slides, .page-hero'));
    var ticking = false;
    var frame = function () {
      ticking = false;
      var y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.setProperty('--sp', max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
      plxEls.forEach(function (el) {
        if (y > (el.offsetTop + el.offsetHeight + 200)) return;
        el.style.setProperty('--plx', (y * (el.classList.contains('hero-slides') ? 0.3 : 0.15)).toFixed(1) + 'px');
      });
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
    window.addEventListener('resize', frame, { passive: true });
    frame();

    // Cursor effects: only for a mouse or trackpad.
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      document.addEventListener('pointermove', function (e) {
        var card = e.target.closest && e.target.closest('.card, .side-card');
        if (card) {
          var r = card.getBoundingClientRect();
          card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
          card.style.setProperty('--my', (e.clientY - r.top) + 'px');
        }
      }, { passive: true });
      document.querySelectorAll('main .btn-primary, .hero .btn').forEach(function (btn) {
        btn.classList.add('magnetic');
        btn.addEventListener('pointermove', function (e) {
          var r = btn.getBoundingClientRect();
          var dx = (e.clientX - (r.left + r.width / 2)) / r.width, dy = (e.clientY - (r.top + r.height / 2)) / r.height;
          btn.style.transform = 'translate(' + (dx * 8).toFixed(1) + 'px,' + (dy * 6).toFixed(1) + 'px)';
        });
        btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
      });
      var offer = document.querySelector('.hero-offer');
      if (offer) {
        offer.addEventListener('pointermove', function (e) {
          var r = offer.getBoundingClientRect();
          offer.style.setProperty('--rx', (((e.clientX - r.left) / r.width - 0.5) * 6).toFixed(2) + 'deg');
          offer.style.setProperty('--ry', ((0.5 - (e.clientY - r.top) / r.height) * 6).toFixed(2) + 'deg');
        });
        offer.addEventListener('pointerleave', function () { offer.style.setProperty('--rx', '0deg'); offer.style.setProperty('--ry', '0deg'); });
      }
    }
  }

  /* ---------- Homepage photo strip: continuous scroll you can swipe, drag or pause ---------- */
  var mq = document.querySelector('[data-marquee]');
  if (mq) {
    var mqTrack = mq.querySelector('.marquee-track');
    var mqToggle = document.querySelector('[data-mq-toggle]');
    var mqAuto = !reduceMotion;
    var mqPos = 0, mqLast = null, mqHover = false, mqDown = false, mqUserPaused = false, mqVisible = false, mqResumeAt = 0;
    var mqHalf = function () { return mqTrack.scrollWidth / 2; };
    var mqWrap = function () {
      var h = mqHalf();
      if (mq.scrollLeft >= h) mq.scrollLeft -= h;
      else if (mq.scrollLeft <= 0) mq.scrollLeft += h;
      mqPos = mq.scrollLeft;
    };
    var mqHold = function (ms) { mqResumeAt = performance.now() + (ms || 2500); };
    var mqFrame = function (t) {
      if (mqLast !== null && mqAuto && !mqHover && !mqDown && !mqUserPaused && mqVisible && !document.hidden && t > mqResumeAt) {
        mqPos += 38 * Math.min(t - mqLast, 50) / 1000;           // ~38px per second
        if (mqPos >= mqHalf()) mqPos -= mqHalf();
        mq.scrollLeft = mqPos;
      }
      mqLast = t;
      requestAnimationFrame(mqFrame);
    };
    mq.addEventListener('scroll', function () {
      if (Math.abs(mq.scrollLeft - mqPos) > 2) { mqHold(); mqWrap(); } // user swiped/scrolled
    }, { passive: true });
    mq.addEventListener('mouseenter', function () { mqHover = true; });
    mq.addEventListener('mouseleave', function () { mqHover = false; });
    mq.addEventListener('touchstart', function () { mqDown = true; }, { passive: true });
    mq.addEventListener('touchend', function () { mqDown = false; mqHold(); }, { passive: true });
    mq.addEventListener('focusin', function () { mqHover = true; });
    mq.addEventListener('focusout', function () { mqHover = false; });
    // Drag to scroll with a mouse
    var dragX = 0, dragStart = 0;
    mq.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      mqDown = true; dragX = e.clientX; dragStart = mq.scrollLeft; mq.classList.add('is-dragging'); mq.setPointerCapture(e.pointerId);
    });
    mq.addEventListener('pointermove', function (e) {
      if (!mqDown || e.pointerType !== 'mouse') return;
      mq.scrollLeft = dragStart - (e.clientX - dragX); mqWrap(); dragStart = mq.scrollLeft; dragX = e.clientX;
    });
    var endDrag = function () { if (mq.classList.contains('is-dragging')) { mqDown = false; mq.classList.remove('is-dragging'); mqHold(1500); } };
    mq.addEventListener('pointerup', endDrag); mq.addEventListener('pointercancel', endDrag);
    // Arrow buttons and keyboard
    var step = function (dir) {
      var li = mqTrack.querySelector('li'); var w = li ? li.getBoundingClientRect().width + 16 : 300;
      if (dir < 0 && mq.scrollLeft < w) { mq.scrollLeft += mqHalf(); }
      if (dir > 0 && mq.scrollLeft + w * 2 > mqHalf() * 2 - mq.clientWidth) { mq.scrollLeft -= mqHalf(); }
      mqPos = mq.scrollLeft; mqHold(3000);
      mq.scrollBy({ left: dir * w, behavior: reduceMotion ? 'auto' : 'smooth' });
    };
    var prevBtn = document.querySelector('[data-mq-prev]'), nextBtn = document.querySelector('[data-mq-next]');
    if (prevBtn) prevBtn.addEventListener('click', function () { step(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { step(1); });
    mq.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    });
    if (mqToggle && mqAuto) {
      mqToggle.hidden = false;
      mqToggle.addEventListener('click', function () {
        mqUserPaused = !mqUserPaused;
        mqToggle.setAttribute('aria-pressed', mqUserPaused ? 'true' : 'false');
        mqToggle.setAttribute('aria-label', mqUserPaused ? 'Play scrolling photos' : 'Pause scrolling photos');
      });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { mqVisible = en[0].isIntersecting; }).observe(mq);
    } else { mqVisible = true; }
    requestAnimationFrame(mqFrame);
  }
  /* ---------- Hero offer: always open on desktop, tap to open on phones ---------- */
  var heroOffer = document.querySelector('[data-hero-offer]');
  if (heroOffer && window.matchMedia) {
    var hoDesk = window.matchMedia('(min-width: 1024px)');
    var hoSum = heroOffer.querySelector('summary');
    var hoSync = function () {
      if (hoDesk.matches) { heroOffer.open = true; hoSum.tabIndex = -1; }
      else { hoSum.removeAttribute('tabindex'); }
    };
    hoSum.addEventListener('click', function (e) { if (hoDesk.matches) e.preventDefault(); });
    if (hoDesk.addEventListener) hoDesk.addEventListener('change', hoSync); else if (hoDesk.addListener) hoDesk.addListener(hoSync);
    hoSync();
  }
})();
