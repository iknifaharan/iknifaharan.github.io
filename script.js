(() => {
  'use strict';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('[data-header]');
  const navButton = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  const mobileNav = window.matchMedia('(max-width: 700px)');

  if (navButton && navLinks) {
    document.documentElement.classList.add('menu-ready');
    const setMenu = open => {
      navButton.setAttribute('aria-expanded', String(open));
      navButton.querySelector('[data-menu-label]').textContent = open ? 'Close' : 'Menu';
      navLinks.classList.toggle('open', open);
    };
    navButton.addEventListener('click', () => setMenu(navButton.getAttribute('aria-expanded') !== 'true'));
    navLinks.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
    document.addEventListener('click', event => {
      if (!event.target.closest('.nav') && navButton.getAttribute('aria-expanded') === 'true') setMenu(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && navButton.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        navButton.focus();
      }
    });
    mobileNav.addEventListener('change', () => setMenu(false));
  }

  const updateHeader = () => header?.classList.toggle('scrolled', window.scrollY > 16);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
  document.querySelectorAll('[data-year]').forEach(item => { item.textContent = String(new Date().getFullYear()); });

  if (!reducedMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06 });
    document.querySelectorAll('.reveal').forEach(item => observer.observe(item));
  }

  const gallery = document.querySelector('[data-gallery]');
  const previous = document.querySelector('[data-gallery-prev]');
  const next = document.querySelector('[data-gallery-next]');
  if (gallery && previous && next) {
    document.querySelector('[data-gallery-controls]').hidden = false;
    const updateControls = () => {
      const end = gallery.scrollWidth - gallery.clientWidth;
      previous.disabled = gallery.scrollLeft < 2;
      next.disabled = gallery.scrollLeft >= end - 2;
    };
    const move = direction => {
      const card = gallery.querySelector('.snapshot');
      const gap = parseFloat(getComputedStyle(gallery).columnGap) || 0;
      const distance = card ? card.getBoundingClientRect().width + gap : gallery.clientWidth;
      gallery.scrollBy({ left: direction * distance, behavior: reducedMotion ? 'auto' : 'smooth' });
    };
    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    gallery.addEventListener('scroll', updateControls, { passive: true });
    window.addEventListener('resize', updateControls);
    gallery.querySelectorAll('img').forEach(img => img.addEventListener('load', updateControls, { once: true }));
    updateControls();
  }

  /* Build a compact case-study index from the page's existing headings. */
  const caseHero = document.querySelector('.case-hero');
  const sections = [...document.querySelectorAll('.case-section[aria-labelledby]')];
  if (caseHero && sections.length) {
    const toc = document.createElement('nav');
    toc.className = 'case-toc';
    toc.setAttribute('aria-label', 'On this page');
    const label = document.createElement('span');
    label.textContent = 'In this case study';
    toc.append(label);
    sections.forEach(section => {
      const headingId = section.getAttribute('aria-labelledby');
      const title = section.querySelector('.case-rail p');
      if (!headingId || !document.getElementById(headingId)) return;
      const link = document.createElement('a');
      link.href = `#${headingId}`;
      link.textContent = title ? title.textContent.replace(/^\d+\s*\/\s*/, '') : document.getElementById(headingId).textContent;
      toc.append(link);
    });
    caseHero.querySelector('.case-hero-media')?.before(toc);
  }
})();
