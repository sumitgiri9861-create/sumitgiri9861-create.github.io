/* Home v4: word-flash intro, focus list, deck offsets. Respects reduced motion. */
(function () {
  const reduced = () =>
    document.documentElement.dataset.motion === 'reduce' ||
    (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // Deck: nudge each sticky card down a little so the stack shows.
  document.querySelectorAll('.deck__card').forEach((c, i) => c.style.setProperty('--i', i));

  // Intro: once per session, only with motion on.
  const intro = document.querySelector('.intro');
  let seen = false;
  try { seen = sessionStorage.getItem('introSeen') === '1'; } catch (e) {}
  if (intro && !reduced() && !seen) {
    const word = intro.querySelector('.intro__word');
    const words = ['Older adults.', 'Blind walkers.', 'Shared tablets.', 'People tech forgets.', 'Meet Sumit.'];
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
})();
