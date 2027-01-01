/* Additive homepage enhancements. Load after the original deferred site.js. */
(() => {
  'use strict';
  const hero = document.querySelector('#main > .hero--slides');
  if (!hero || hero.querySelector('.pb-visual')) return;

  function element(tag, className, label) {
    const node = document.createElement(tag);
    node.className = className;
    if (label) node.textContent = label;
    return node;
  }

  function jump(target) {
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'start' });
  }

  // Use the original slideshow, including its controls and listeners. With
  // scripting off, the original first photograph stays in the hero instead.
  const slides = hero.querySelector('[data-hero-slides]');
  const toggle = hero.querySelector('[data-hero-toggle]');
  const process = document.querySelector('[aria-labelledby="how-heading"] > .container');
  if (slides && process) {
    const photos = element('div', 'pb-photos');
    photos.append(slides);
    if (toggle) photos.append(toggle);
    process.append(photos);
    process.classList.add('pb-process');

    const visual = element('div', 'pb-visual');
    hero.append(visual);
    const trust = document.querySelector('#main .trust');
    const cert = trust?.querySelector('img[alt*="IICRC Certified"]');
    if (cert) {
      const button = element('button', 'pb-cert');
      button.type = 'button';
      const title = element('span', '', cert.alt.split(' (')[0]);
      title.append(element('small', '', 'View credentials'));
      button.append(title);
      button.addEventListener('click', () => jump(trust));
      visual.append(button);
    }
  }

  // The heading stays a single H1. Only wrap the existing location text.
  const title = hero.querySelector('h1');
  const text = title?.lastChild;
  if (text?.nodeType === Node.TEXT_NODE) {
    const at = text.data.search(/in South Florida\s*$/i);
    if (at > 0) {
      const accent = element('span', 'pb-place');
      accent.append(text.splitText(at));
      title.append(accent);
    }
  }

  const ns = 'http://www.w3.org/2000/svg';
  const lines = document.createElementNS(ns, 'svg');
  lines.setAttribute('viewBox', '0 0 680 660');
  lines.setAttribute('aria-hidden', 'true');
  lines.setAttribute('class', 'pb-lines');
  for (let i = 0; i < 36; i++) {
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', `M${250+i*17} -80 C${220+i*18} 200 ${470+i*9} 162 ${442+i*10} 380 S${181-i*8} ${380+i*18} ${60-i*7} 750`);
    lines.append(path);
  }
  hero.append(lines);

  // Index the site's current menu links, supplemented by the descriptions
  // already in the homepage cards. Never remove, replace or hide those cards.
  const section = document.querySelector('[aria-labelledby="services-heading"]');
  const intro = section?.querySelector('.section-head');
  const entries = new Map();
  document.querySelectorAll('#dd-services ul a[href]').forEach(link => {
    entries.set(link.href, { link, label: link.textContent.trim(), description: '' });
  });
  if (!intro) return;
  section.querySelectorAll('.svc-group a.card-link[href]').forEach(link => {
    const current = entries.get(link.href) || { link, label: link.querySelector('h3')?.textContent };
    current.description = link.querySelector('p')?.textContent || '';
    entries.set(link.href, current);
  });
  if (!entries.size) return;

  const finder = element('div', 'pb-finder');
  finder.setAttribute('role', 'search');
  finder.setAttribute('aria-label', 'Services');
  const field = element('input', 'pb-query');
  field.type = 'search';
  field.placeholder = 'Search services';
  field.setAttribute('aria-label', field.placeholder);
  field.autocomplete = 'off';
  const status = element('div', 'pb-count');
  status.setAttribute('role', 'status');
  const results = element('div', 'pb-results');
  const shortcuts = element('div', 'pb-shortcuts');
  section.querySelectorAll('.svc-group-head h3').forEach(heading => {
    const button = element('button', '', heading.textContent);
    button.type = 'button';
    button.addEventListener('click', () => jump(heading.parentElement));
    shortcuts.append(button);
  });
  finder.append(field, status, results, shortcuts);
  intro.after(finder);

  function search() {
    const words = field.value.toLowerCase().trim().split(/\s+/);
    const active = Boolean(words[0]);
    shortcuts.hidden = active;
    results.replaceChildren();
    status.textContent = '';
    if (!active) return;
    for (const {link, label, description} of entries.values()) {
      const searchable = (label + ' ' + description).toLowerCase();
      if (!words.every(word => searchable.includes(word))) continue;
      const result = element('a', '', label);
      result.setAttribute('href', link.getAttribute('href'));
      results.append(result);
    }
    const count = results.childElementCount;
    status.textContent = count ? count + (count === 1 ? ' service' : ' services') :
      'No matches. Try another term or browse the services below.';
  }

  field.addEventListener('input', search);
  finder.addEventListener('keydown', event => {
    if (event.key === 'Escape' && field.value) {
      event.preventDefault();
      field.value = '';
      search();
      field.focus();
    }
    if (event.target === field && event.key === 'Enter' && results.firstChild) {
      event.preventDefault();
      results.firstChild.focus();
    }
  });
  search();
})();
