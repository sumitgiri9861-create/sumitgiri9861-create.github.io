/* Home v4: word-flash intro, focus list, deck offsets. Respects reduced motion. */
(function () {
  const reduced = () =>
    document.documentElement.dataset.motion === 'reduce' ||
    (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // Deck: nudge each sticky card down a little so the stack shows.
  const cards = Array.from(document.querySelectorAll('.deck__card'));
  cards.forEach((c, i) => c.style.setProperty('--i', i));
  // As later cards stick on top, earlier ones shrink and dim so the stack stays readable.
  if (cards.length && !reduced()) {
    let ticking = false;
    // Sticky offsets only change on resize, so read them once instead of every frame.
    let tops = [];
    const measure = () => { tops = cards.map((c) => parseFloat(getComputedStyle(c).top) || 0); };
    measure();
    const update = () => {
      ticking = false;
      cards.forEach((card, i) => {
        let depth = 0;
        for (let j = i + 1; j < cards.length; j++) {
          const r = cards[j].getBoundingClientRect();
          const start = tops[j] + innerHeight * 0.6;
          // 0 when card j is well below, 1 once it has stuck in place.
          depth += Math.min(1, Math.max(0, (start - r.top) / (innerHeight * 0.6)));
        }
        const d = Math.min(depth, 4);
        card.style.setProperty('--s', (1 - d * 0.05).toFixed(3));
        card.style.setProperty('--b', (1 - d * 0.08).toFixed(3));
      });
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', () => { measure(); update(); });
    update();
  }

  // Intro: once per session, only with motion on.
  const intro = document.querySelector('.intro');
  let seen = false;
  try { seen = sessionStorage.getItem('introSeen') === '1'; } catch (e) {}
  if (intro && !reduced() && !seen) {
    const word = intro.querySelector('.intro__word');
    const words = ['Hi.', 'Sketch it.', 'Test it.', 'Fix it.', 'Meet Sumit.'];
    const timers = [];
    let done = false;
    const end = () => {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      intro.classList.add('is-out');
      setTimeout(() => { intro.hidden = true; }, 720);
      try { sessionStorage.setItem('introSeen', '1'); } catch (e) {}
      document.removeEventListener('keydown', onKey);
    };
    const onKey = () => end();
    intro.hidden = false;
    words.forEach((w, i) => timers.push(setTimeout(() => { word.textContent = w; }, i * 420)));
    timers.push(setTimeout(end, words.length * 420 + 500));
    intro.addEventListener('click', end);
    document.addEventListener('keydown', onKey);
  }

  // Focus list: the line nearest the middle of the screen is sharp, the rest blur.
  const focus = document.querySelector('.focus');
  if (focus && !reduced() && 'IntersectionObserver' in window) {
    focus.classList.add('is-live');
    const items = focus.querySelectorAll('.focus__list li');
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle('is-on', e.isIntersecting)),
      { rootMargin: '-45% 0px -45% 0px' }
    );
    items.forEach((li) => io.observe(li));
  }
  // About photo: black and white until it scrolls in, then colour fades in.
  const photo = document.querySelector('.ask__photo');
  if (photo && 'IntersectionObserver' in window) {
    photo.classList.add('is-live');
    const pio = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { photo.classList.add('is-in'); pio.disconnect(); }
    }), { threshold: 0.45 });
    pio.observe(photo);
  }

  // Section titles and blocks fade in and grow as they arrive.
  // Armed on the first scroll, so nothing is hidden for people (or tools) who never scroll.
  const armGrow = () => {
    const grow = document.querySelectorAll('.focus__intro, .deck__head, .lens .section-head, .ask__title, .ask__list li, .contact-grid > div:first-child');
    const gio = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); gio.unobserve(e.target); }
    }), { rootMargin: '0px 0px -12% 0px' });
    grow.forEach((el, i) => {
      if (el.getBoundingClientRect().top < innerHeight * 0.88) return;
      el.classList.add('grow-in');
      if (el.matches('.ask__list li')) el.style.transitionDelay = `${(i % 5) * 70}ms`;
      gio.observe(el);
    });
  };
  if (!reduced() && 'IntersectionObserver' in window) {
    addEventListener('scroll', armGrow, { once: true, passive: true });
  }
})();
