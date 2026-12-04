/* "See it their way" lens: a scoped demo inside #lens only. Normal is the default; Esc resets. */
(function () {
  const root = document.querySelector('[data-lens-stage]');
  if (!root) return;

  const screen = root.querySelector('.lens-screen');
  const tiles = root.querySelector('.lens-tiles');
  const note = root.querySelector('[data-lens-note]');
  const fixBtn = root.querySelector('[data-lens-fix]');
  const link = root.querySelector('[data-lens-link]');
  const modeBtns = Array.from(root.querySelectorAll('[data-lens]'));
  const original = Array.from(tiles.children);
  let timers = [];

  const reduced = () =>
    document.documentElement.dataset.motion === 'reduce' ||
    (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const VIEWS = {
    normal: {
      problem: 'Normal view. Pick one of the other views to see the problem it simulates.',
    },
    tablet: {
      problem: "Aisha is an illustrative persona from Homescreen+, a home screen for people living with dementia. Here an update moves her tiles and puts HOME at the top. Our co-designers stopped trusting launchers that moved things around after updates.",
      fixed: 'Fixed: Homescreen+ never rearranges itself, and HOME stays at the bottom. 3 of 5 testers missed it when it sat at the top.',
      fix: 'Fix it: lock the layout',
      href: 'case-studies/homescreen/',
      label: 'Read the Homescreen+ case study',
    },
    vision: {
      problem: 'A rough blur and low-contrast simulation. It is not what every person with low vision sees, but small, faint text fails a lot of people.',
      fixed: 'Fixed: bigger text and strong contrast. In AccoBus I designed to WCAG 2.2 AAA contrast from the start, not as an extra.',
      fix: 'Fix it: AAA contrast and bigger text',
      href: 'case-studies/accobus/',
      label: 'Read the AccoBus case study',
    },
    street: {
      problem: 'Your phone describes everything around you, one line after another. Two of these seven lines are about things that could trip you.',
      fixed: 'Filtered: only the two urgent alerts are left. My dissertation is testing whether filtering like this helps blind and partially sighted walkers. The results are not in yet.',
      fix: 'Fix it: urgent alerts only',
      href: 'case-studies/dissertation/',
      label: 'Read about the dissertation',
    },
  };

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function restoreTiles() {
    original.forEach((li) => tiles.appendChild(li));
  }

  function shuffleTiles() {
    const items = Array.from(tiles.children);
    // Rotate by a varying amount so every shuffle visibly moves each tile.
    const shift = 1 + Math.floor(Math.random() * (items.length - 1));
    items.slice(0, shift).forEach((li) => tiles.appendChild(li));
  }

  function render(view, fixed) {
    clearTimers();
    restoreTiles();
    const cfg = VIEWS[view];
    screen.dataset.view = view;
    screen.dataset.fixed = String(fixed);
    modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lens === view)));

    if (view === 'normal') {
      note.textContent = cfg.problem;
      fixBtn.hidden = true;
      link.hidden = true;
      return;
    }

    note.textContent = fixed ? cfg.fixed : cfg.problem;
    fixBtn.hidden = false;
    fixBtn.textContent = fixed ? 'Show the problem again' : cfg.fix;
    link.hidden = false;
    link.href = cfg.href;
    link.textContent = cfg.label;

    if (view === 'tablet' && !fixed) {
      if (reduced()) {
        shuffleTiles();
      } else {
        // Three reshuffles, then it stops (well under 5 seconds of change).
        [0, 1300, 2600].forEach((t) => timers.push(setTimeout(shuffleTiles, t)));
      }
    }
  }

  let current = 'normal';
  let isFixed = false;

  modeBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      current = btn.dataset.lens;
      isFixed = false;
      render(current, isFixed);
    })
  );

  fixBtn.addEventListener('click', () => {
    isFixed = !isFixed;
    render(current, isFixed);
  });

  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && current !== 'normal') {
      current = 'normal';
      isFixed = false;
      render(current, isFixed);
      root.querySelector('[data-lens="normal"]').focus();
    }
  });

  render('normal', false);
})();
