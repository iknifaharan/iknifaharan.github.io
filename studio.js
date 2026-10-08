/* Local GSAP enhancement. Content and challenge panels remain usable without it. */
(() => {
  'use strict';
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 900px)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const toggle = document.querySelector('[data-motion-toggle]');
  const progress = document.querySelector('[data-reading-progress]');
  const choices = [...document.querySelectorAll('[data-help-choice]')];
  const panels = [...document.querySelectorAll('[data-help-panel]')];
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const available = Boolean(gsap && ScrollTrigger);
  if (available) gsap.registerPlugin(ScrollTrigger);
  let paused = false;
  let context;
  let panelTween;
  let galleryTween;
  let progressFrame = 0;
  const motionOn = () => available && !paused && !reduced.matches;

  function resetChallengeMotion() {
    panelTween?.kill();
    if (available) panels.forEach(panel => gsap.set(panel.querySelectorAll('.art-object,[data-art-step],.art-link'), {
      clearProps: 'transform,opacity,strokeDasharray,strokeDashoffset'
    }));
  }

  function animateChallenge(panel) {
    resetChallengeMotion();
    if (!motionOn() || !panel) return;
    const steps = panel.querySelectorAll('[data-art-step]');
    const targets = steps.length ? steps : panel.querySelectorAll('.art-object');
    const links = panel.querySelectorAll('.art-link');
    // Finite, gentle sequences; the complete composition is the static fallback.
    panelTween = gsap.timeline({ onComplete: () => {
      gsap.set(targets, { clearProps: 'transform,opacity' });
      if (links.length) gsap.set(links, { clearProps: 'strokeDasharray,strokeDashoffset' });
    }});
    panelTween.from(targets, { y: 12, opacity: 0.25, duration: 0.55, stagger: 0.12, ease: 'power2.out' }, 0);
    if (links.length) panelTween.fromTo(links, { strokeDasharray: 1, strokeDashoffset: 1 }, {
      strokeDashoffset: 0, duration: 0.85, ease: 'power2.inOut'
    }, 0.12);
  }

  function selectChallenge(key, animate = true) {
    resetChallengeMotion();
    panels.forEach(panel => {
      panel.hidden = panel.dataset.helpPanel !== key;
    });
    choices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.helpChoice === key)));
    const panel = panels.find(item => item.dataset.helpPanel === key);
    if (animate) animateChallenge(panel);
    if (available) ScrollTrigger.refresh();
  }
  if (choices.length) {
    document.querySelector('[data-help-controls]').hidden = false;
    selectChallenge(choices[0].dataset.helpChoice, false);
    choices.forEach((button, index) => {
      button.addEventListener('click', () => selectChallenge(button.dataset.helpChoice));
      button.addEventListener('keydown', event => {
        let next = index;
        if (event.key === 'ArrowRight') next = (index + 1) % choices.length;
        else if (event.key === 'ArrowLeft') next = (index - 1 + choices.length) % choices.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = choices.length - 1;
        else return;
        event.preventDefault();
        choices[next].focus();
        selectChallenge(choices[next].dataset.helpChoice);
      });
    });
  }

  const snapshotChoices = [...document.querySelectorAll('[data-snapshot-choice]')];
  const slides = [...document.querySelectorAll('[data-snapshot-slide]')];
  const showcase = document.querySelector('[data-snapshot-showcase]');
  const snapshotStatus = document.querySelector('[data-snapshot-status]');
  function resetGalleryMotion() {
    galleryTween?.kill();
    if (available) slides.forEach(slide => gsap.set(slide.querySelector('.showcase-image'), { clearProps: 'transform,opacity' }));
  }
  function selectSnapshot(key, animate = true) {
    resetGalleryMotion();
    slides.forEach(slide => { slide.hidden = slide.dataset.snapshotSlide !== key; });
    snapshotChoices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.snapshotChoice === key)));
    const slide = slides.find(item => item.dataset.snapshotSlide === key);
    if (animate && snapshotStatus && slide) snapshotStatus.textContent = `Showing ${slide.querySelector('figcaption strong').textContent}.`;
    if (motionOn() && animate && slide) {
      const image = slide.querySelector('.showcase-image');
      galleryTween = gsap.from(image, { y: 12, opacity: 0.5, duration: 0.5, ease: 'power2.out',
        onComplete: () => gsap.set(image, { clearProps: 'transform,opacity' }) });
    }
    if (available) ScrollTrigger.refresh();
  }
  if (showcase && snapshotChoices.length) {
    showcase.classList.add('gallery-ready');
    document.querySelector('[data-snapshot-picker]').hidden = false;
    selectSnapshot(snapshotChoices[0].dataset.snapshotChoice, false);
    snapshotChoices.forEach((button, index) => {
      button.addEventListener('click', () => selectSnapshot(button.dataset.snapshotChoice));
      button.addEventListener('keydown', event => {
        let next = index;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % snapshotChoices.length;
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + snapshotChoices.length) % snapshotChoices.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = snapshotChoices.length - 1;
        else return;
        event.preventDefault();
        snapshotChoices[next].focus();
        selectSnapshot(snapshotChoices[next].dataset.snapshotChoice);
      });
    });
  }

  function updateProgress() {
    progressFrame = 0;
    const length = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.transform = `scaleX(${length > 0 ? Math.min(1, Math.max(0, scrollY / length)) : 0})`;
  }
  function requestProgress() {
    if (!progressFrame) progressFrame = requestAnimationFrame(updateProgress);
  }
  addEventListener('scroll', requestProgress, { passive: true });
  addEventListener('resize', requestProgress, { passive: true });

  function setupMotion() {
    context?.revert();
    resetChallengeMotion();
    resetGalleryMotion();
    root.classList.toggle('studio-paused', paused || reduced.matches);
    root.classList.toggle('studio-motion', motionOn());
    if (toggle) {
      toggle.hidden = !available;
      toggle.disabled = reduced.matches;
      toggle.setAttribute('aria-pressed', String(paused || reduced.matches));
      toggle.textContent = reduced.matches ? 'Reduced motion on' : paused ? 'Resume motion ↗' : 'Pause motion Ⅱ';
    }
    if (!motionOn()) return;
    context = gsap.context(() => {
      let removePointerListeners;
      gsap.from('[data-hero-line]', { y: 45, rotation: -2, opacity: 0.2, duration: 0.95, stagger: 0.1, ease: 'power3.out' });
      gsap.from('.play-node', { scale: 0.65, y: 65, opacity: 0.2, duration: 1.2, stagger: 0.12, ease: 'back.out(1.3)' });
      gsap.to('.play-spark', { rotation: 140, ease: 'none', scrollTrigger: { trigger: '.studio-hero', start: 'top top', end: 'bottom top', scrub: 0.7 } });
      gsap.to('.play-ring', { rotation: 45, ease: 'none', scrollTrigger: { trigger: '.studio-hero', start: 'top top', end: 'bottom top', scrub: 0.6 } });
      gsap.to('[data-ribbon]', { xPercent: desktop.matches ? -24 : -12, ease: 'none', scrollTrigger: { trigger: '.discipline-ribbon', start: 'top bottom', end: 'bottom top', scrub: 0.7 } });
      document.querySelectorAll('[data-skill-card]').forEach((card, index) => {
        gsap.from(card, { y: desktop.matches ? 75 : 35, rotation: desktop.matches ? (index % 2 ? 3 : -3) : 0,
          opacity: 0.25, duration: 0.85, ease: 'power3.out',
          scrollTrigger: { trigger: card, start: 'top 91%', once: true } });
        if (!card.classList.contains('skill-flow')) gsap.to(card.querySelector('.skill-glyph'), {
          rotation: index % 2 ? -18 : 18, ease: 'none',
          scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
      });
      document.querySelectorAll('.project,.about-layout,.experience-item').forEach((item, index) => {
        gsap.from(item, { y: 35, x: desktop.matches ? (index % 2 ? 30 : -30) : 0, opacity: 0.3,
          duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: item, start: 'top 93%', once: true } });
      });
      ScrollTrigger.create({ trigger: '.help-panels', start: 'top 80%', once: true,
        onEnter: () => animateChallenge(panels.find(panel => !panel.hidden)) });
      gsap.from('.brand-tile', { y: 18, opacity: 0.6, duration: 0.65, stagger: 0.07,
        ease: 'power2.out', scrollTrigger: { trigger: '.brand-wall', start: 'top 90%', once: true } });
      gsap.to('.contact-art', { rotation: 4, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom bottom', scrub: 0.8 } });
      if (desktop.matches && finePointer.matches) {
        const board = document.querySelector('.design-playground');
        const xTo = gsap.quickTo(board, 'rotationY', { duration: 0.8, ease: 'power2.out' });
        const yTo = gsap.quickTo(board, 'rotationX', { duration: 0.8, ease: 'power2.out' });
        gsap.set(board, { transformPerspective: 1000 });
        const move = event => {
          const box = board.getBoundingClientRect();
          xTo(((event.clientX - box.left) / box.width - 0.5) * 7);
          yTo(((event.clientY - box.top) / box.height - 0.5) * -7);
        };
        const leave = () => { xTo(0); yTo(0); };
        board.addEventListener('pointermove', move);
        board.addEventListener('pointerleave', leave);
        // Context reversion also removes interaction listeners on pause or resize.
        removePointerListeners = () => { board.removeEventListener('pointermove', move); board.removeEventListener('pointerleave', leave); };
      }
      return () => removePointerListeners?.();
    });
    ScrollTrigger.refresh();
    requestProgress();
  }
  toggle?.addEventListener('click', () => { paused = !paused; setupMotion(); });
  reduced.addEventListener('change', setupMotion);
  desktop.addEventListener('change', setupMotion);
  finePointer.addEventListener('change', setupMotion);
  document.querySelectorAll('.experience-item').forEach(item => item.addEventListener('toggle', () => {
    if (available) ScrollTrigger.refresh();
    requestProgress();
  }));
  addEventListener('load', () => { if (available) ScrollTrigger.refresh(); requestProgress(); }, { once: true });
  setupMotion();
  requestProgress();
})();
