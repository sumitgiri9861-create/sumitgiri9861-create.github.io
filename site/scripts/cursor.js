/* Dot cursor with a short trail. White on dark areas, blue on light ones.
   Fine pointers only; no trail when motion is reduced. */
(function () {
  if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  // People using high contrast or forced colours keep their own (often enlarged) system cursor.
  if (matchMedia('(forced-colors: active), (prefers-contrast: more)').matches) return;
  const reduced = () =>
    document.documentElement.dataset.motion === 'reduce' ||
    matchMedia('(prefers-reduced-motion: reduce)').matches;

  const root = document.documentElement;
  const wrap = document.createElement('div');
  wrap.className = 'dot-cursor';
  wrap.setAttribute('aria-hidden', 'true');
  const TRAIL = reduced() ? 0 : 5;
  const trail = [];
  for (let i = 0; i < TRAIL; i++) {
    const t = document.createElement('span');
    t.className = 'dot-cursor__trail';
    const k = 1 - i / TRAIL;
    t.style.setProperty('--k', k.toFixed(3));
    wrap.appendChild(t);
    trail.push({ el: t, x: -50, y: -50 });
  }
  const dot = document.createElement('span');
  dot.className = 'dot-cursor__dot';
  wrap.appendChild(dot);
  document.body.appendChild(wrap);
  root.classList.add('has-dot-cursor');

  let mx = -50, my = -50, dx = -50, dy = -50, seen = false, raf = 0, last = 0;
  const HOT = 'a, button, [role="button"], summary, label, select, .deck__card';

  // Light background under the pointer? Walk up until we find a painted background.
  const isLight = (el) => {
    while (el && el !== document.documentElement) {
      const bg = getComputedStyle(el).backgroundColor;
      const m = bg && bg.match(/rgba?\(([^)]+)\)/);
      if (m) {
        const [r, g, b, a = 1] = m[1].split(',').map(Number);
        if (a > 0.5) return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.6;
      }
      el = el.parentElement;
    }
    return true;
  };

  const syncDialog = () => {
    const hasOpen = Boolean(document.querySelector('dialog[open]'));
    root.classList.toggle('has-open-dialog', hasOpen);
    if (hasOpen) wrap.classList.remove('is-visible');
    else if (seen) wrap.classList.add('is-visible');
    return hasOpen;
  };

  const mo = new MutationObserver(syncDialog);
  mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] });

  const sample = () => {
    if (syncDialog()) return;
    const el = document.elementFromPoint(mx, my);
    if (!el) return;
    wrap.classList.toggle('is-on-light', isLight(el));
    wrap.classList.toggle('is-hot', Boolean(el.closest(HOT)));
  };

  const frame = (t) => {
    raf = 0;
    if (syncDialog()) return;
    dx += (mx - dx) * 0.55;
    dy += (my - dy) * 0.55;
    dot.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    let px = dx, py = dy, moving = Math.abs(mx - dx) + Math.abs(my - dy) > 0.3;
    trail.forEach((p) => {
      p.x += (px - p.x) * 0.5;
      p.y += (py - p.y) * 0.5;
      p.el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
      if (Math.abs(px - p.x) + Math.abs(py - p.y) > 0.3) moving = true;
      px = p.x; py = p.y;
    });
    if (t - last > 140) { last = t; sample(); }
    if (moving) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  addEventListener('pointermove', (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY;
    if (syncDialog()) {
      dx = mx; dy = my;
      trail.forEach((p) => { p.x = mx; p.y = my; });
      return;
    }
    if (!seen) {
      seen = true;
      dx = mx; dy = my;
      trail.forEach((p) => { p.x = mx; p.y = my; });
      wrap.classList.add('is-visible');
    }
    kick();
  }, { passive: true });
  addEventListener('scroll', () => { last = 0; kick(); }, { passive: true });
  document.addEventListener('pointerleave', () => wrap.classList.remove('is-visible'));
  document.addEventListener('pointerenter', () => { if (seen && !syncDialog()) wrap.classList.add('is-visible'); });
  addEventListener('pointerdown', () => wrap.classList.add('is-down'));
  addEventListener('pointerup', () => wrap.classList.remove('is-down'));
  syncDialog();
})();
