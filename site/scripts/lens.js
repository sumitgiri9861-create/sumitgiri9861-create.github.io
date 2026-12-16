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
  const dialWrap = root.querySelector('[data-lens-dial]');
  const dialKnob = root.querySelector('[data-lens-knob]');
  const dialInput = root.querySelector('#lens-dial-input');
  const dialVal = root.querySelector('[data-lens-dial-val]');
  const captionItems = Array.from(root.querySelectorAll('.lens-captions li'));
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
      problem: "Aisha is the persona from Homescreen+, a tablet home screen for people living with dementia. An update has just shuffled her tiles and moved HOME to the top. For Aisha, that can be enough to miss her daughter's call.",
      fixed: 'Homescreen+ locks the layout. The tiles stay where they are and HOME is always at the bottom.',
      fix: 'Fix it: lock the layout',
      href: 'case-studies/homescreen/',
      label: 'Read the Homescreen+ case study',
    },
    vision: {
      problem: 'This is a rough blur with weak contrast. Low vision is different for everyone, but small, faint text is hard for a lot of people.',
      fixed: 'Bigger text and strong contrast. AccoBus used WCAG 2.2 AAA contrast from the first sketch.',
      fix: 'Fix it: AAA contrast and bigger text',
      href: 'case-studies/accobus/',
      label: 'Read the AccoBus case study',
    },
    street: {
      problem: 'Your phone describes everything around you, one line after another. Two of these seven lines are about things that could trip you.',
      fixed: 'Now only the two urgent alerts are left. My dissertation tests whether filtering like this helps blind and partially sighted walkers. No results yet.',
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

  function syncDial(val) {
    const n = Math.max(0, Math.min(10, Math.round(Number(val) || 0)));
    if (dialInput) dialInput.value = String(n);
    if (dialVal) dialVal.textContent = `${n} / 10`;
    if (dialWrap) {
      dialWrap.style.setProperty('--dial-angle', `${-135 + (n / 10) * 270}deg`);
      dialWrap.style.setProperty('--dial-pct', `${n * 10}%`);
      dialWrap.classList.toggle('is-active', n > 0);
    }
    screen.style.setProperty('--noise-level', (n / 10).toFixed(2));
  }

  function applyCaptionDensity(level) {
    if (!captionItems.length) return;
    if (level === null) {
      captionItems.forEach((li) => { li.hidden = false; });
      return;
    }
    const maxVisible = Math.max(2, Math.ceil((level / 10) * captionItems.length));
    let shown = 0;
    captionItems.forEach((li) => {
      if (li.dataset.priority === 'high') {
        li.hidden = false;
        shown++;
      }
    });
    captionItems.forEach((li) => {
      if (li.dataset.priority === 'high') return;
      if (shown < maxVisible) {
        li.hidden = false;
        shown++;
      } else {
        li.hidden = true;
      }
    });
  }

  function render(view, fixed, dialLevel = null) {
    clearTimers();
    restoreTiles();
    const cfg = VIEWS[view];
    screen.dataset.view = view;
    screen.dataset.fixed = String(fixed);
    modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lens === view)));

    if (view === 'street') {
      const targetLevel = dialLevel !== null ? dialLevel : (fixed ? 2 : 7);
      syncDial(targetLevel);
      applyCaptionDensity(dialLevel !== null ? dialLevel : null);
    } else {
      syncDial(0);
      applyCaptionDensity(null);
    }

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

  const applyDialValue = (raw) => {
    const val = Math.max(0, Math.min(10, Math.round(Number(raw) || 0)));
    if (val === 0) {
      current = 'normal';
      isFixed = false;
      render('normal', false, 0);
    } else {
      current = 'street';
      isFixed = val <= 2;
      render('street', isFixed, val);
    }
  };

  dialInput?.addEventListener('input', () => applyDialValue(dialInput.value));

  // Tactile vertical/rotary drag & wheel support on the dial knob itself
  if (dialKnob && dialInput) {
    let dragging = false;
    let startY = 0;
    let startVal = 0;

    dialKnob.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      dragging = true;
      startY = e.clientY;
      startVal = Number(dialInput.value) || 0;
      dialKnob.classList.add('is-dragging');
      dialKnob.setPointerCapture?.(e.pointerId);
      e.preventDefault();
    });

    dialKnob.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dy = startY - e.clientY; // drag up = louder, down = quieter
      const next = Math.max(0, Math.min(10, Math.round(startVal + dy / 14)));
      if (next !== Number(dialInput.value)) applyDialValue(next);
    });

    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      dialKnob.classList.remove('is-dragging');
      if (Math.abs(startY - e.clientY) < 4) {
        // Simple click steps through 0 -> 4 -> 7 -> 10 -> 0 cleanly
        const cur = Number(dialInput.value) || 0;
        const step = cur < 4 ? 4 : cur < 7 ? 7 : cur < 10 ? 10 : 0;
        applyDialValue(step);
      }
    };
    dialKnob.addEventListener('pointerup', endDrag);
    dialKnob.addEventListener('pointercancel', endDrag);
    dialKnob.addEventListener('wheel', (e) => {
      e.preventDefault();
      const cur = Number(dialInput.value) || 0;
      applyDialValue(cur + (e.deltaY < 0 ? 1 : -1));
    }, { passive: false });
  }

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
