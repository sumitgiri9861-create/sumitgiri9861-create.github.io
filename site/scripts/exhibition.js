import {
  STUDIO,
  WORKS,
  WORKS_BY_ID,
  buildSrcset,
  ISLAND_STATES,
  DRIFT_SCREENS,
  BUS_PERSONAS,
  FIELD_NOTES,
  STORIES,
  VISUAL_HIGHLIGHTS,
  DESK_SHORT_TITLES,
  WCAG_PRESETS,
} from './works-data.js';

const getMotionReduced = () =>
  document.documentElement.dataset.motion === 'reduce' ||
  (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
const ROOT = document.documentElement.dataset.root || '';

function initMotionToggle(markEgg) {
  const root = document.documentElement;
  const btns = [...document.querySelectorAll('[data-motion-toggle]')];
  if (!btns.length) return;

  const sync = () => {
    const reduce = root.dataset.motion === 'reduce';
    btns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(reduce));
      const lbl = btn.querySelector('[data-motion-label]');
      if (lbl) lbl.textContent = reduce ? 'Reduced' : 'On';
      btn.title = reduce ? 'Everything still works, it just stops bouncing.' : 'Reduce UI motion and transitions';
    });
    document.querySelectorAll('[data-video-reel] video').forEach((v) => {
      if (reduce) v.pause();
    });
  };

  btns.forEach((btn) =>
    btn.addEventListener('click', () => {
      root.dataset.motion = root.dataset.motion === 'reduce' ? 'full' : 'reduce';
      try { localStorage.setItem('motion', root.dataset.motion); } catch {}
      markEgg?.('motion-toggle');
      sync();
    })
  );

  window.matchMedia?.('(prefers-reduced-motion: reduce)')?.addEventListener?.('change', (e) => {
    let saved = null;
    try { saved = localStorage.getItem('motion'); } catch {}
    if (!saved) {
      root.dataset.motion = e.matches ? 'reduce' : 'full';
      sync();
    }
  });
  sync();
}
const assetUrl = (p) => {
  if (!p) return '';
  if (p.startsWith('http') || p.startsWith('data:') || p.startsWith('/') || p.startsWith('.')) return p;
  return `${ROOT}${p}`;
};
const rootSrcset = (w) => {
  const s = buildSrcset(w);
  if (!ROOT || !s) return s;
  return s.replaceAll('assets/', `${ROOT}assets/`);
};

function initFullscreenMenu() {
  const menu = document.getElementById('fullscreen-menu');
  const openBtn = document.querySelector('[data-menu-open]');
  const closeBtn = document.querySelector('[data-menu-close]');
  if (!menu || !openBtn) return;

  const prevImg = document.getElementById('fs-menu-preview-img');
  const prevCap = document.getElementById('fs-menu-preview-cap');

  const bgRegions = [...document.querySelectorAll('header, main, footer')];
  const setOpen = (state, { restoreFocus = true } = {}) => {
    menu.hidden = !state;
    openBtn.setAttribute('aria-expanded', String(state));
    document.body.style.overflow = state ? 'hidden' : '';
    bgRegions.forEach((el) => { el.inert = state; });
    if (state) {
      closeBtn?.focus();
    } else if (restoreFocus) {
      openBtn.focus({ preventScroll: true });
    }
  };

  openBtn.addEventListener('click', () => setOpen(true));
  closeBtn?.addEventListener('click', () => setOpen(false));
  menu.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      const isHash = a.getAttribute('href')?.startsWith('#');
      setOpen(false, { restoreFocus: !isHash });
    });
    const swapPreview = () => {
      if (prevImg && a.dataset.menuImg) prevImg.src = a.dataset.menuImg;
      if (prevCap && a.dataset.menuCaption) prevCap.textContent = a.dataset.menuCaption;
    };
    a.addEventListener('mouseenter', swapPreview);
    a.addEventListener('focus', swapPreview);
  });

  menu.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const focusables = [...menu.querySelectorAll('button:not([hidden]):not(:disabled), a[href]')];
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden && !document.querySelector('dialog[open]')) {
      setOpen(false);
    }
  });
}

function markNoop() {}

/* --------------------------------------------------------------------------
   Unified Uncropped Lightbox Viewer (#media-viewer)
   -------------------------------------------------------------------------- */
function initMediaViewer() {
  let dlg = document.getElementById('media-viewer');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'media-viewer';
    dlg.className = 'media-viewer';
    dlg.setAttribute('aria-labelledby', 'mv-title');
    dlg.innerHTML = `
      <div class="viewer-bar">
        <div style="display:flex;align-items:baseline;gap:12px;min-width:0;">
          <span class="mono" id="mv-folio" style="color:var(--navy-muted);font-size:13px;">01 / 01</span>
          <strong id="mv-title" style="font-size:16px;color:var(--paper);">Image preview</strong>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          <button class="viewer-btn" type="button" id="mv-prev-btn" hidden>Previous</button>
          <button class="viewer-btn" type="button" id="mv-next-btn" hidden>Next</button>
          <button class="viewer-btn" type="button" id="mv-zoom-btn" aria-pressed="false">Zoom (Z)</button>
          <button class="viewer-btn" type="button" id="mv-close-btn">Close (Esc)</button>
        </div>
      </div>
      <div class="viewer-stage">
        <img id="mv-img" alt="Full-size preview">
      </div>
      <div class="viewer-foot">
        <span id="mv-note"></span>
        <span id="mv-specs" class="mono"></span>
      </div>`;
    document.body.appendChild(dlg);
  }

  const mvImg = document.getElementById('mv-img');
  const mvFolio = document.getElementById('mv-folio');
  const mvTitle = document.getElementById('mv-title');
  const mvNote = document.getElementById('mv-note');
  const mvSpecs = document.getElementById('mv-specs');
  const zoomBtn = document.getElementById('mv-zoom-btn');
  const copyBtn = document.getElementById('mv-copy-btn');
  const prevBtn = document.getElementById('mv-prev-btn');
  const nextBtn = document.getElementById('mv-next-btn');
  const closeBtn = document.getElementById('mv-close-btn');

  let list = WORKS;
  let idx = 0;
  let trigger = null;

  function render(syncHash = false) {
    const item = list[idx];
    if (!item || !mvImg) return;
    mvImg.classList.remove('is-zoomed');
    zoomBtn?.setAttribute('aria-pressed', 'false');
    mvImg.src = assetUrl(item.full);
    mvImg.alt = `${item.title}${item.medium ? ` — ${item.medium}` : ''}`;
    if (mvFolio) mvFolio.textContent = `${item.folio || '01'} / ${String(list.length).padStart(2, '0')}`;
    if (mvTitle) mvTitle.textContent = item.title;
    if (mvNote) {
      mvNote.textContent = item.brief ? `${item.brief} ${item.craft}` : (item.note || '');
    }
    if (mvSpecs) {
      mvSpecs.textContent = [item.client || item.location, item.dimensions, item.tools].filter(Boolean).join(' · ');
    }
    const navDisabled = list.length <= 1;
    if (prevBtn) prevBtn.hidden = navDisabled;
    if (nextBtn) nextBtn.hidden = navDisabled;
    if (syncHash && item.id) history.replaceState(null, '', `#${item.id}`);
  }

  function open(collection, idOrIndex, el = null) {
    list = collection;
    trigger = el || document.activeElement;
    if (typeof idOrIndex === 'number') idx = idOrIndex;
    else {
      const i = collection.findIndex((x) => x.id === idOrIndex);
      idx = i >= 0 ? i : 0;
    }
    render(collection === WORKS);
    if (!dlg.open) dlg.showModal();
  }

  function close() {
    if (!dlg.open) return;
    dlg.close();
    if (history.location?.hash || location.hash) {
      history.replaceState(null, '', location.pathname + location.search);
    }
    if (trigger && typeof trigger.focus === 'function') trigger.focus({ preventScroll: true });
  }

  const toggleZoom = () => {
    if (!mvImg || !zoomBtn) return;
    const z = mvImg.classList.toggle('is-zoomed');
    zoomBtn.setAttribute('aria-pressed', String(z));
  };

  zoomBtn?.addEventListener('click', toggleZoom);
  mvImg?.addEventListener('click', toggleZoom);
  prevBtn?.addEventListener('click', () => { idx = (idx - 1 + list.length) % list.length; render(list === WORKS); });
  nextBtn?.addEventListener('click', () => { idx = (idx + 1) % list.length; render(list === WORKS); });
  closeBtn?.addEventListener('click', close);
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });

  copyBtn?.addEventListener('click', async () => {
    const item = list[idx];
    try {
      await navigator.clipboard.writeText(`${location.origin}${location.pathname}#${item.id}`);
      copyBtn.textContent = 'Copied';
      setTimeout(() => { copyBtn.textContent = 'Copy link'; }, 1400);
    } catch {}
  });

  document.addEventListener('keydown', (e) => {
    if (!dlg.open) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); prevBtn?.click(); }
    if (e.key === 'ArrowRight') { e.preventDefault(); nextBtn?.click(); }
    if (e.key.toLowerCase() === 'z') toggleZoom();
  });

  return {
    openWork: (id, el) => open(WORKS, id, el),
    openField: (id, el) => open(FIELD_NOTES, id, el),
    openCustom: (item, el) => open([item], 0, el),
  };
}

/* --------------------------------------------------------------------------
   Chapter 1: First-10-Seconds Visual Hero Showreel
   -------------------------------------------------------------------------- */
function initHeroStage(viewer, markEgg) {
  const stampBtn = document.getElementById('stamp-egg-btn');
  if (stampBtn) {
    stampBtn.addEventListener('click', () => {
      const pressed = stampBtn.classList.toggle('is-stamped');
      stampBtn.style.borderColor = pressed ? 'var(--accent)' : '';
      markEgg('stamp');
    });
  }

  document.querySelectorAll('[data-work-open]').forEach((btn) =>
    btn.addEventListener('click', () => viewer?.openWork(btn.dataset.workOpen, btn))
  );

  const reel = document.getElementById('hero-reel');
  const stage = document.getElementById('hero-reel-stage');
  const imgEl = document.getElementById('hero-reel-img');
  const counterEl = document.getElementById('hero-reel-counter');
  const titleEl = document.getElementById('hero-reel-title');
  const linkEl = document.getElementById('hero-reel-link');
  const prevBtn = document.getElementById('hero-reel-prev');
  const nextBtn = document.getElementById('hero-reel-next');
  const pauseBtn = document.getElementById('hero-reel-pause');
  if (!reel || !imgEl) return;

  const slides = [
    {
      src: 'assets/ux/homescreen-hero.webp',
      alt: 'Homescreen+ tablet interface designed to keep family photos fixed for people with dementia',
      title: 'Homescreen+ · Tablet UI for Dementia',
      href: 'case-studies/homescreen/',
      cta: 'Study →',
    },
    {
      src: 'assets/ux/drift-hero.webp',
      alt: 'Drift Dynamic Island stopping cues concept on iPhone',
      title: 'Drift · Dynamic Island Stopping Cues',
      href: '#drift-toy',
      cta: 'Try live →',
    },
    {
      src: 'assets/work/tattva-jaggery-packaging.webp',
      alt: 'Tattva Farms 600g jaggery powder flavour-coded packaging system',
      title: 'Tattva Farms · Packaging System',
      href: 'work.html#tattva-jaggery-packaging',
      cta: 'Inspect →',
    },
    {
      src: 'assets/work/gdrive-print-soaltee-magazine.webp',
      alt: 'Soaltee Hotels wedding print spread across six Nepal properties',
      title: 'Soaltee Hotels · Wedding Print Spread',
      href: 'work.html#soaltee-magazine',
      cta: 'Inspect →',
    },
    {
      src: 'assets/work/namaste-pay-brochure.webp',
      alt: 'Namaste Pay bilingual digital wallet print trifold brochure',
      title: 'Namaste Pay · Fintech Brochure',
      href: 'work.html#namaste-pay-brochure',
      cta: 'Inspect →',
    },
  ];

  let idx = 0;
  let userPaused = false;
  let hovering = false;
  let timer = null;

  const renderSlide = () => {
    const s = slides[idx];
    imgEl.src = assetUrl(s.src);
    imgEl.alt = s.alt;
    if (counterEl) counterEl.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    if (titleEl) titleEl.textContent = s.title;
    if (linkEl) {
      linkEl.href = s.href.startsWith('#') ? s.href : assetUrl(s.href);
      linkEl.textContent = s.cta || 'Open →';
    }
  };

  const syncTimer = () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    const shouldPlay = !userPaused && !hovering && !getMotionReduced();
    if (pauseBtn) {
      pauseBtn.setAttribute('aria-pressed', String(userPaused || getMotionReduced()));
      pauseBtn.textContent = userPaused || getMotionReduced() ? 'Play' : 'Pause';
    }
    if (shouldPlay) {
      timer = setInterval(() => {
        idx = (idx + 1) % slides.length;
        renderSlide();
      }, 3600);
    }
  };

  prevBtn?.addEventListener('click', () => {
    idx = (idx - 1 + slides.length) % slides.length;
    renderSlide();
  });
  nextBtn?.addEventListener('click', () => {
    idx = (idx + 1) % slides.length;
    renderSlide();
  });
  pauseBtn?.addEventListener('click', () => {
    userPaused = !userPaused;
    syncTimer();
  });

  reel.addEventListener('mouseenter', () => { hovering = true; syncTimer(); });
  reel.addEventListener('mouseleave', () => { hovering = false; imgEl.style.transform = ''; syncTimer(); });

  if (stage && window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches) {
    stage.addEventListener('pointermove', (e) => {
      if (getMotionReduced()) return;
      const r = stage.getBoundingClientRect();
      const dx = (((e.clientX - r.left) / Math.max(1, r.width)) - 0.5) * -10;
      const dy = (((e.clientY - r.top) / Math.max(1, r.height)) - 0.5) * -10;
      imgEl.style.transform = `scale(1.02) translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });
    stage.addEventListener('pointerleave', () => {
      imgEl.style.transform = '';
    });
  }

  new MutationObserver(() => {
    if (getMotionReduced()) imgEl.style.transform = '';
    syncTimer();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });

  syncTimer();
}

/* --------------------------------------------------------------------------
   Chapter 2: Selected Work (2-Tier UX Case Studies + Visual Craft Strip)
   -------------------------------------------------------------------------- */
function initStories() {
  const featuredEl = document.getElementById('stories-featured');
  const secondaryEl = document.getElementById('stories-secondary');
  const visualEl = document.getElementById('visual-work-strip');

  const cardHtml = (s, idx = 0, eager = false) => `
    <article class="project-card">
      <a class="project-card__media ${s.vtName || ''}" data-fit="${s.fit || 'cover'}" href="${assetUrl(s.deepLink)}">
        <img src="${assetUrl(s.cover)}" alt="${s.title}" width="${s.coverW}" height="${s.coverH}" loading="${eager ? 'eager' : 'lazy'}" ${eager ? 'fetchpriority="high"' : 'decoding="async"'}>
      </a>
      <div class="project-card__body">
        <div class="project-card__top">
          <span class="project-num">${String(idx + 1).padStart(2, '0')} · ${s.kicker}</span>
          ${s.award ? `<span class="tag-chip">${s.award}</span>` : `<span class="tag-chip">${s.year || '2026'}</span>`}
        </div>
        <h3 class="project-card__title"><a href="${assetUrl(s.deepLink)}">${s.title}</a></h3>
        <p class="project-card__outcome">${s.tagline}</p>
        <div class="project-card__foot">
          <span class="project-num">${s.discipline}</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${s.gameId ? `<button class="btn btn--primary game-launch-btn" type="button" data-game-launch="${s.gameId}">${s.gameLabel || 'Play demo'}</button>` : ''}
            <a class="btn btn--ghost" href="${assetUrl(s.deepLink)}" aria-label="Read case study: ${s.title}">Read case study &rarr;</a>
          </div>
        </div>
      </div>
    </article>
  `;

  if (featuredEl) {
    featuredEl.innerHTML = STORIES.filter((s) => s.tier === 'featured').map((s, idx) => cardHtml(s, idx, idx === 0)).join('');
  }
  if (secondaryEl) {
    secondaryEl.innerHTML = STORIES.filter((s) => s.tier === 'secondary').map((s, idx) => cardHtml(s, idx + 1, false)).join('');
  }
  if (visualEl) {
    visualEl.innerHTML = VISUAL_HIGHLIGHTS.map((v) => `
      <a class="project-card" href="${assetUrl('work/')}#${v.id}">
        <span class="project-card__media">
          <img src="${assetUrl(v.img)}" alt="${v.title}" width="${v.w}" height="${v.h}" loading="lazy">
        </span>
        <div class="project-card__body">
          <h3 class="project-card__title">${v.title}</h3>
          <p class="project-card__outcome">${v.client}</p>
          <div class="topic-pills" style="margin-top:8px;"><span class="topic-pill">${v.topic || 'Visual craft'}</span></div>
        </div>
      </a>
    `).join('');
  }
  return null;
}

/* --------------------------------------------------------------------------
   Toy 01: Drift Dynamic Island + Interactive Hold-to-Override
   -------------------------------------------------------------------------- */
function initDriftToy(markEgg) {
  const sims = document.querySelectorAll('[data-island-sim]');
  if (!sims.length) return;

  sims.forEach((sim) => {
    const btns = sim.querySelectorAll('[data-island-lvl]');
    const pill = sim.querySelector('[data-island-pill]');
    const badgeEl = sim.querySelector('[data-island-badge]');
    const titleEl = sim.querySelector('[data-island-title]');
    const pillsEl = sim.querySelector('[data-island-pills]');
    const codeEl = sim.querySelector('[data-island-code]');
    const bodyEl = sim.querySelector('[data-island-body]');
    const screenImg = sim.querySelector('[data-island-screen]');

    const applyLevel = (lvl) => {
      const st = ISLAND_STATES.find((s) => s.level === lvl) || ISLAND_STATES[0];
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.islandLvl === st.level)));
      if (pill) pill.dataset.mode = st.pillMode;
      if (badgeEl) badgeEl.textContent = st.badge;
      if (titleEl) titleEl.textContent = st.title;
      if (codeEl) codeEl.textContent = st.code;
      if (bodyEl) bodyEl.textContent = st.body;
      if (pillsEl) {
        pillsEl.innerHTML = `<span class="dyn-island__pill">${st.actionLeft}</span><span class="dyn-island__pill dyn-island__pill--hi">${st.actionRight}</span>`;
      }
      const scr = DRIFT_SCREENS.find((d) => d.id === st.screenId);
      if (screenImg && scr) {
        screenImg.src = assetUrl(scr.img);
        screenImg.alt = `Drift interface: ${scr.label}`;
      }
    };

    btns.forEach((btn) => btn.addEventListener('click', () => applyLevel(btn.dataset.islandLvl)));
    applyLevel('L1');

    // Interactive L4 Hold 1.5s button
    const holdBtn = document.getElementById('hold-unlock-btn');
    const holdFill = document.getElementById('hold-unlock-fill');
    const holdLabel = document.getElementById('hold-unlock-label');
    if (holdBtn && holdFill && holdLabel) {
      let timer = null;
      let start = 0;
      const DURATION = 1500;

      const finish = () => {
        cancelAnimationFrame(timer);
        holdFill.style.width = '100%';
        holdLabel.textContent = 'Opt-in pause unlocked — you felt the deliberate delay';
        applyLevel('L4');
        markEgg('drift-hold');
      };

      const step = (ts) => {
        if (!start) start = ts;
        const pct = Math.min(100, ((ts - start) / DURATION) * 100);
        holdFill.style.width = `${pct.toFixed(1)}%`;
        if (pct >= 100) finish();
        else timer = requestAnimationFrame(step);
      };

      const cancelHold = () => {
        cancelAnimationFrame(timer);
        if (parseFloat(holdFill.style.width) < 100) holdFill.style.width = '0%';
        start = 0;
      };

      holdBtn.addEventListener('pointerdown', (e) => {
        start = 0;
        try { holdBtn.setPointerCapture?.(e.pointerId); } catch {}
        timer = requestAnimationFrame(step);
      });
      holdBtn.addEventListener('pointerup', cancelHold);
      holdBtn.addEventListener('pointercancel', cancelHold);
      holdBtn.addEventListener('pointerleave', cancelHold);
      holdBtn.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
          e.preventDefault();
          finish();
        }
      });
    }
  });
}

/* --------------------------------------------------------------------------
   Toy 02: Live WCAG 2.2 Contrast & Dyslexia Reading Checker
   -------------------------------------------------------------------------- */
function initWcagGiftTool(markEgg) {
  const presetsEl = document.getElementById('wcag-presets');
  const bgPicker = document.getElementById('wcag-bg-picker');
  const bgHex = document.getElementById('wcag-bg-hex');
  const inkPicker = document.getElementById('wcag-ink-picker');
  const inkHex = document.getElementById('wcag-ink-hex');
  const zoomRange = document.getElementById('wcag-zoom-range');
  const zoomLabel = document.getElementById('wcag-zoom-label');
  const spacingBtn = document.getElementById('wcag-spacing-btn');
  const targetsBtn = document.getElementById('wcag-targets-btn');
  const preview = document.getElementById('wcag-preview');
  const sampleCopy = document.getElementById('wcag-sample-copy');
  const ratioNum = document.getElementById('wcag-ratio-num');
  const aaNormal = document.getElementById('wcag-aa-normal');
  const aaaNormal = document.getElementById('wcag-aaa-normal');
  const aaLarge = document.getElementById('wcag-aa-large');
  const copyBtn = document.getElementById('wcag-copy-btn');
  const copyStatus = document.getElementById('wcag-copy-status');
  if (!preview || !presetsEl) return;

  const normalizeHex = (val) => {
    const clean = String(val || '').trim();
    return /^#[0-9a-fA-F]{6}$/.test(clean) ? clean.toUpperCase() : null;
  };

  const relLum = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
      const v = c / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };

  const setBadge = (el, label, pass) => {
    if (!el) return;
    el.textContent = `${label} ${pass ? 'PASS' : 'FAIL'}`;
    el.classList.toggle('is-fail', !pass);
  };

  function update(bg, ink) {
    const validBg = normalizeHex(bg) || '#FBE7D0';
    const validInk = normalizeHex(ink) || '#1A1A1F';
    if (bgPicker) bgPicker.value = validBg;
    if (bgHex) bgHex.value = validBg;
    if (inkPicker) inkPicker.value = validInk;
    if (inkHex) inkHex.value = validInk;

    preview.style.background = validBg;
    preview.style.color = validInk;

    const l1 = relLum(validBg);
    const l2 = relLum(validInk);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    if (ratioNum) ratioNum.textContent = `${ratio.toFixed(2)} : 1`;
    setBadge(aaNormal, 'AA Normal (4.5)', ratio >= 4.5);
    setBadge(aaaNormal, 'AAA Normal (7.0)', ratio >= 7.0);
    setBadge(aaLarge, 'AA Large (3.0)', ratio >= 3.0);
  }

  presetsEl.innerHTML = WCAG_PRESETS.map((p, i) => `
    <button class="pill-btn" type="button" data-wcag-preset="${p.id}" aria-pressed="${i === 1}">${p.name}</button>
  `).join('');

  presetsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-wcag-preset]');
    if (!btn) return;
    const p = WCAG_PRESETS.find((x) => x.id === btn.dataset.wcagPreset);
    if (!p) return;
    presetsEl.querySelectorAll('[data-wcag-preset]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    update(p.bg, p.ink);
  });

  bgPicker?.addEventListener('input', () => update(bgPicker.value, inkHex?.value));
  inkPicker?.addEventListener('input', () => update(bgHex?.value, inkPicker.value));
  bgHex?.addEventListener('input', () => { if (normalizeHex(bgHex.value)) update(bgHex.value, inkPicker?.value); });
  inkHex?.addEventListener('input', () => { if (normalizeHex(inkHex.value)) update(bgPicker?.value, inkHex.value); });

  zoomRange?.addEventListener('input', () => {
    const z = Number(zoomRange.value);
    if (zoomLabel) zoomLabel.textContent = `${z}%`;
    if (sampleCopy) sampleCopy.style.fontSize = `${(16 * (z / 100)).toFixed(1)}px`;
  });

  spacingBtn?.addEventListener('click', () => {
    const on = preview.classList.toggle('is-dyslexia');
    spacingBtn.setAttribute('aria-pressed', String(on));
    spacingBtn.textContent = on ? 'Wide letter spacing: on' : 'Wide letter spacing: off';
  });

  targetsBtn?.addEventListener('click', () => {
    const on = preview.classList.toggle('show-targets');
    targetsBtn.setAttribute('aria-pressed', String(on));
  });

  copyBtn?.addEventListener('click', async () => {
    const cssOut = `:root {\n  --accessible-surface: ${bgHex?.value || '#FBE7D0'};\n  --accessible-ink: ${inkHex?.value || '#1A1A1F'};\n  --min-touch-target: 44px;\n}`;
    try { await navigator.clipboard.writeText(cssOut); } catch {}
    if (copyStatus) copyStatus.textContent = `Copied accessible CSS tokens (${bgHex?.value} / ${inkHex?.value}).`;
    markEgg('wcag-copy');
  });

  update('#FBE7D0', '#1A1A1F');
}

/* --------------------------------------------------------------------------
   Mobile Playground Switcher (<= 768px)
   -------------------------------------------------------------------------- */
function initMobilePlaygroundTabs() {
  const stack = document.getElementById('playground-stack');
  const tabs = document.querySelectorAll('[data-play-tab]');
  if (!stack || !tabs.length) return;

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.playTab || 'drift';
      stack.dataset.mobileToy = target;
      tabs.forEach((b) => {
        b.setAttribute('aria-selected', String(b === btn));
        b.removeAttribute('aria-pressed');
      });
    });
  });
}

/* --------------------------------------------------------------------------
   Toy 03: Tactile Studio Desk + Optical Loupe (Swipe Carousel on Mobile <= 768px)
   -------------------------------------------------------------------------- */
function initStudioDesk(viewer) {
  const stage = document.getElementById('light-table-stage');
  if (!stage) return;

  const loupeBtn = document.getElementById('lt-loupe-btn');
  const shuffleBtn = document.getElementById('lt-shuffle-btn');
  const tidyBtn = document.getElementById('lt-tidy-btn');
  const deskWorks = [
    ...WORKS.filter((w) => w.group === 'brand').slice(0, 5),
    ...WORKS.filter((w) => w.group === 'personal').slice(0, 5),
  ];
  let zTop = 20;
  const isPhone = () => window.innerWidth <= 900;

  stage.innerHTML = deskWorks.map((w, i) => `
    <article class="desk-card" data-work-id="${w.id}">
      <div class="desk-card__frame" data-loupe-box>
        <img src="${assetUrl(w.sm)}" alt="${w.title}" width="${w.w}" height="${w.h}" loading="lazy" decoding="async">
        <div class="desk-loupe" data-loupe-src="${assetUrl(w.full)}" style="background-size:220%;" aria-hidden="true"></div>
      </div>
      <div class="desk-card__foot">
        <span>${String(i + 1).padStart(2, '0')} · ${DESK_SHORT_TITLES[w.id] || w.title}</span>
        <button type="button" data-desk-inspect="${w.id}">View</button>
      </div>
    </article>
  `).join('');

  stage.querySelectorAll('.desk-card').forEach((card) => {
    let dragging = false;
    let sx = 0, sy = 0, ol = 0, ot = 0;

    card.addEventListener('pointerdown', (e) => {
      if (isPhone() || e.target.closest('[data-desk-inspect]')) return;
      dragging = true;
      zTop += 1;
      card.style.zIndex = String(zTop);
      card.classList.add('is-dragging');
      card.setPointerCapture?.(e.pointerId);
      sx = e.clientX;
      sy = e.clientY;
      ol = parseFloat(card.style.left || '20');
      ot = parseFloat(card.style.top || '20');
    });

    card.addEventListener('pointermove', (e) => {
      if (isPhone()) return;
      const box = card.querySelector('[data-loupe-box]');
      const loupe = card.querySelector('.desk-loupe');
      if (loupe && box && stage.classList.contains('is-loupe')) {
        if (!loupe.style.backgroundImage && loupe.dataset.loupeSrc) {
          loupe.style.backgroundImage = `url('${loupe.dataset.loupeSrc}')`;
        }
        const r = box.getBoundingClientRect();
        const rx = ((e.clientX - r.left) / Math.max(1, r.width)) * 100;
        const ry = ((e.clientY - r.top) / Math.max(1, r.height)) * 100;
        loupe.style.left = `${e.clientX - r.left}px`;
        loupe.style.top = `${e.clientY - r.top}px`;
        loupe.style.backgroundPosition = `${Math.max(0, Math.min(100, rx))}% ${Math.max(0, Math.min(100, ry))}%`;
      }
      if (!dragging) return;
      const maxL = Math.max(16, stage.clientWidth - card.offsetWidth - 16);
      const maxT = Math.max(16, stage.clientHeight - card.offsetHeight - 16);
      card.style.left = `${Math.max(12, Math.min(maxL, ol + (e.clientX - sx)))}px`;
      card.style.top = `${Math.max(12, Math.min(maxT, ot + (e.clientY - sy)))}px`;
    });

    const stopDrag = () => { dragging = false; card.classList.remove('is-dragging'); };
    card.addEventListener('pointerup', stopDrag);
    card.addEventListener('pointercancel', stopDrag);
  });

  stage.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-desk-inspect]');
    if (btn) {
      viewer?.openWork(btn.dataset.deskInspect, btn);
      return;
    }
    if (isPhone()) {
      const card = e.target.closest('.desk-card');
      if (card?.dataset.workId) viewer?.openWork(card.dataset.workId, card);
    }
  });

  function arrange(scattered = true) {
    const cards = [...stage.querySelectorAll('.desk-card')];
    if (isPhone()) {
      stage.style.minHeight = '';
      cards.forEach((c) => {
        c.style.left = '';
        c.style.top = '';
        c.style.transform = '';
        c.style.zIndex = '';
      });
      return;
    }
    const sw = Math.max(300, stage.clientWidth - 40);
    const cw = cards[0]?.offsetWidth || 180;
    const cols = Math.max(2, Math.floor(sw / (cw + 18)));
    const rowH = 305;
    const rows = Math.ceil(cards.length / cols);
    stage.style.minHeight = `${Math.max(540, rows * rowH + 54)}px`;

    cards.forEach((c, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cellW = sw / cols;
      let left = 20 + col * cellW + (cellW - cw) * 0.4;
      let top = 22 + row * rowH;
      let rot = 0;
      if (scattered) {
        left = Math.max(18, Math.min(stage.clientWidth - cw - 18, left + (((i * 37) % 24) - 12)));
        top = Math.max(18, top + (((i * 53) % 20) - 10));
        rot = (((i * 29) % 9) - 4) * 1.1;
      }
      c.style.left = `${Math.round(left)}px`;
      c.style.top = `${Math.round(top)}px`;
      c.style.transform = `rotate(${rot.toFixed(1)}deg)`;
      c.style.zIndex = String(10 + i);
    });
  }

  loupeBtn?.addEventListener('click', () => {
    const on = stage.classList.toggle('is-loupe');
    loupeBtn.setAttribute('aria-pressed', String(on));
  });
  shuffleBtn?.addEventListener('click', () => arrange(true));
  tidyBtn?.addEventListener('click', () => arrange(false));
  window.addEventListener('resize', () => arrange(true));
  arrange(true);
}

/* --------------------------------------------------------------------------
   Chapter 4: Daylight/Dusk Toggle, Gated Video Reels & Field Viewer
   -------------------------------------------------------------------------- */
function initHumanFieldStudio(viewer, markEgg) {
  const band = document.getElementById('human-story');
  const skyBtn = document.getElementById('sky-toggle-btn');
  skyBtn?.addEventListener('click', () => {
    if (!band) return;
    const isDusk = band.dataset.sky !== 'dusk';
    band.dataset.sky = isDusk ? 'dusk' : 'daylight';
    skyBtn.setAttribute('aria-pressed', String(isDusk));
    skyBtn.textContent = isDusk ? 'Daylight mode' : 'Dusk mode';
    if (isDusk) markEgg('sky-dusk');
  });

  const reelCards = document.querySelectorAll('[data-video-reel]');
  if (reelCards.length) {
    const saveData = navigator.connection?.saveData === true;
    const allowAutoplay = !getMotionReduced() && !saveData && window.innerWidth >= 768;

    const io = allowAutoplay && 'IntersectionObserver' in window
      ? new IntersectionObserver((entries) => {
          entries.forEach((en) => {
            const v = en.target.querySelector('video');
            if (!v || getMotionReduced()) return;
            if (en.isIntersecting && !en.target.dataset.pausedManual) {
              if (v.preload === 'none') v.preload = 'metadata';
              v.play().then(() => {
                const badge = en.target.querySelector('.video-card__status');
                if (badge) badge.textContent = 'LOOPING';
              }).catch(() => {});
            } else if (!en.isIntersecting) {
              v.pause();
            }
          });
        }, { threshold: 0.25 })
      : null;

    reelCards.forEach((card) => {
      const v = card.querySelector('video');
      const bar = card.querySelector('.video-card__progress');
      const badge = card.querySelector('.video-card__status');
      if (!v) return;
      if (!allowAutoplay && badge) badge.textContent = 'CLICK TO PLAY';

      v.addEventListener('timeupdate', () => {
        if (v.currentTime > 0.05) card.classList.add('is-playing');
        if (bar && v.duration) bar.style.transform = `scaleX(${(v.currentTime / v.duration).toFixed(3)})`;
      });

      card.querySelector('.video-card__box')?.addEventListener('click', () => {
        if (v.paused) {
          delete card.dataset.pausedManual;
          if (v.preload === 'none') v.preload = 'metadata';
          v.play().then(() => {
            if (v.currentTime > 0.05) card.classList.add('is-playing');
            if (badge) badge.textContent = 'LOOPING';
          }).catch(() => {});
        } else {
          card.dataset.pausedManual = 'true';
          v.pause();
          card.classList.remove('is-playing');
          if (badge) badge.textContent = 'PAUSED';
        }
      });

      io?.observe(card);
    });
  }

  document.querySelectorAll('[data-field-id]').forEach((btn) =>
    btn.addEventListener('click', () => viewer?.openField(btn.dataset.fieldId, btn))
  );
}

/* --------------------------------------------------------------------------
   Case Studies Stepper & NX Bus Personas
   -------------------------------------------------------------------------- */
function initCaseStudyInteractive(viewer) {
  const driftTabs = document.getElementById('drift-step-tabs');
  const driftImg = document.getElementById('drift-step-img');
  const driftTitle = document.getElementById('drift-step-title');
  const driftCap = document.getElementById('drift-step-cap');
  const driftPrev = document.getElementById('drift-step-prev');
  const driftNext = document.getElementById('drift-step-next');

  if (driftTabs && driftImg) {
    let di = 0;
    driftTabs.innerHTML = DRIFT_SCREENS.map((s, i) => `
      <button class="pill-btn" type="button" data-dstep="${i}" aria-pressed="${i === 0}">${s.label}</button>
    `).join('');

    const showDrift = (idx) => {
      di = (idx + DRIFT_SCREENS.length) % DRIFT_SCREENS.length;
      const item = DRIFT_SCREENS[di];
      driftImg.src = assetUrl(item.img);
      driftImg.alt = `Drift iOS screen — ${item.label}`;
      if (driftTitle) driftTitle.textContent = item.label;
      if (driftCap) driftCap.textContent = item.caption;
      driftTabs.querySelectorAll('[data-dstep]').forEach((b, bi) => b.setAttribute('aria-pressed', String(bi === di)));
    };

    driftTabs.addEventListener('click', (e) => {
      const b = e.target.closest('[data-dstep]');
      if (b) showDrift(Number(b.dataset.dstep));
    });
    driftPrev?.addEventListener('click', () => showDrift(di - 1));
    driftNext?.addEventListener('click', () => showDrift(di + 1));
    showDrift(0);
  }

  const busTabs = document.getElementById('bus-persona-tabs');
  const busBadge = document.getElementById('bus-p-badge');
  const busQuote = document.getElementById('bus-p-quote');
  const busWcag = document.getElementById('bus-p-wcag');
  const busWireImg = document.getElementById('bus-wire-img');
  const busWireCap = document.getElementById('bus-wire-cap');
  const wireBtns = document.querySelectorAll('[data-bus-wire]');

  if (busTabs && busWcag) {
    busTabs.innerHTML = BUS_PERSONAS.map((p, i) => `
      <button class="pill-btn" type="button" data-p-id="${p.id}" aria-pressed="${i === 0}">${p.name}</button>
    `).join('');

    const showWire = (src, cap) => {
      if (busWireImg) busWireImg.src = assetUrl(src);
      if (busWireCap && cap) busWireCap.textContent = cap;
      wireBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.busWire === src)));
    };

    const showPersona = (id) => {
      const p = BUS_PERSONAS.find((x) => x.id === id) || BUS_PERSONAS[0];
      busTabs.querySelectorAll('[data-p-id]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pId === p.id)));
      if (busBadge) busBadge.textContent = p.badge;
      if (busQuote) busQuote.textContent = `“${p.quote}”`;
      busWcag.innerHTML = p.wcag.map((c) => `<span class="egg-pill">${c}</span>`).join('');
      const match = [...wireBtns].find((b) => b.dataset.busWire === p.screenImg);
      showWire(p.screenImg, match?.dataset.busCap || p.screenCaption || '');
    };

    busTabs.addEventListener('click', (e) => {
      const b = e.target.closest('[data-p-id]');
      if (b) showPersona(b.dataset.pId);
    });
    wireBtns.forEach((b) => b.addEventListener('click', () => showWire(b.dataset.busWire, b.dataset.busCap)));
    showPersona(BUS_PERSONAS[0].id);
  }

  document.querySelectorAll('[data-ux-inspect]').forEach((btn) =>
    btn.addEventListener('click', () => {
      viewer?.openCustom({
        folio: btn.dataset.uxFolio || 'UX',
        title: btn.dataset.uxTitle || 'UX Artifact',
        client: 'BCU MSc UX Design',
        dimensions: 'High-Resolution Export',
        tools: 'Figma, Research',
        full: btn.dataset.uxInspect,
        note: btn.dataset.uxNote || '',
      }, btn);
    })
  );

  // Looping showcase videos on case studies (respect reduced motion + accessible pause/play)
  document.querySelectorAll('[data-loop-video]').forEach((vid) => {
    const plate = vid.closest('.cs-plate');
    const toggle = plate?.querySelector('[data-loop-toggle]');
    const syncBtn = () => {
      if (!toggle) return;
      const paused = vid.paused;
      toggle.setAttribute('aria-pressed', String(paused));
      toggle.textContent = paused ? 'Play loop' : 'Pause loop';
    };
    if (getMotionReduced()) {
      vid.removeAttribute('autoplay');
      vid.pause();
    } else {
      vid.play().catch(() => {});
    }
    syncBtn();
    vid.addEventListener('play', syncBtn);
    vid.addEventListener('pause', syncBtn);
    toggle?.addEventListener('click', () => {
      if (vid.paused) vid.play().catch(() => {});
      else vid.pause();
    });
  });
}

/* --------------------------------------------------------------------------
   30-Work Split Gallery (Personal Projects vs Brand & Client Work + Wall Mockups)
   -------------------------------------------------------------------------- */
function initArchiveCatalog(viewer) {
  const wrap = document.getElementById('catalog-sections');
  if (!wrap) return;

  const countEl = document.getElementById('catalog-count');
  const catBtns = document.querySelectorAll('[data-cat-btn]');
  const modeBtns = document.querySelectorAll('[data-mode-btn]');
  let activeCat = 'all';
  let activeMode = 'sheet';

  const cardMarkup = (w) => `
    <button type="button" class="cat-card" data-cat-id="${w.id}">
      <div class="cat-card__thumb">
        <img src="${assetUrl(w.thumb)}" srcset="${rootSrcset(w)}" sizes="(max-width: 600px) 92vw, 30vw" alt="${w.alt || `${w.title}, ${w.medium}`}" width="${w.w}" height="${w.h}" loading="lazy" decoding="async">
      </div>
      <div class="cat-card__headrow">
        <span style="font-size:14px;font-weight:700;color:var(--brick);">${w.discipline}</span>
      </div>
      <strong style="font-size:17px;font-weight:700;">${w.title}</strong>
      <span class="cat-card__client" style="font-size:14px;color:var(--muted);">${w.client}</span>
      <div class="topic-pills"><span class="topic-pill">${w.medium}</span></div>
    </button>
  `;

  function renderSection(id, kicker, title, desc, items) {
    return `
      <div class="work-section-group" id="section-${id}">
        <div class="work-section-head">
          <div>
            <p class="section-kicker" style="color:var(--brick);font-weight:700;">${kicker}</p>
            <h2 class="work-section-title">${title}</h2>
          </div>
          <p class="section-desc">${desc}</p>
        </div>
        <div class="catalog-grid" data-mode="${activeMode}">${items.map(cardMarkup).join('')}</div>
      </div>
    `;
  }

  function render() {
    let totalShown = 0;
    wrap.innerHTML = '';
    if (activeCat === 'all') {
      totalShown = WORKS.length;
      wrap.innerHTML = renderSection(
        'all',
        `All work · ${WORKS.length} pieces`,
        'Posters, brand & print',
        'Posters and campaigns first, then print and packaging, for clients in Nepal and Singapore including United Insurance, HAMS Hospital, Enagic, Daraz, Tattva Farms and Soaltee Hotels, plus personal posters and 3D studies.',
        WORKS
      );
    } else if (activeCat === 'brand') {
      const items = WORKS.filter((w) => w.group === 'brand');
      totalShown = items.length;
      wrap.innerHTML = renderSection(
        'brand',
        `Brand & client work · ${items.length} pieces`,
        'Brand campaigns, print & packaging',
        'Product campaigns, insurance and hospital print, packaging, hotel ads, and an event billboard.',
        items
      );
    } else if (activeCat === 'personal') {
      const items = WORKS.filter((w) => w.group === 'personal');
      totalShown = items.length;
      wrap.innerHTML = renderSection(
        'personal',
        `Personal posters & 3D · ${items.length} pieces`,
        'Personal posters & 3D studies',
        'Self-initiated posters, Formula 1 studies, music tributes, and Maya 3D work.',
        items
      );
    } else {
      const items = WORKS.filter((w) => w.isPrint);
      totalShown = items.length;
      wrap.innerHTML = renderSection(
        'print',
        `Print & packaging · ${items.length} pieces`,
        'Print, packaging & spreads',
        'Brochures, a roll-up standee, a billboard, hotel print ads, carrier bags, catalogues, and grocery packaging designed for real print specs.',
        items
      );
    }

    if (countEl) countEl.textContent = `Showing ${totalShown} of ${WORKS.length}`;
    catBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.catBtn === activeCat)));
    modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.modeBtn === activeMode)));
  }

  wrap.addEventListener('click', (e) => {
    const card = e.target.closest('.cat-card');
    if (card) viewer?.openWork(card.dataset.catId, card);
  });
  wrap.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const card = e.target.closest('.cat-card');
      if (card) { e.preventDefault(); viewer?.openWork(card.dataset.catId, card); }
    }
  });
  catBtns.forEach((b) => b.addEventListener('click', () => { activeCat = b.dataset.catBtn || 'all'; render(); }));
  modeBtns.forEach((b) => b.addEventListener('click', () => { activeMode = b.dataset.modeBtn || 'sheet'; render(); }));
  render();
}

/* --------------------------------------------------------------------------
   Always-Open Netlify Contact Form (Zero DOM XSS)
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('brief-form');
  const copyMailBtn = document.getElementById('copy-mail-btn');
  const statusEl = document.getElementById('brief-status');
  const trayEl = document.getElementById('receipt-tray');
  const slipEl = document.getElementById('receipt-slip');
  const soundToggle = document.getElementById('receipt-sound-toggle');

  const playReceiptTicks = () => {
    if (!soundToggle?.checked || getMotionReduced()) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    try {
      const ctx = new Ctx();
      setTimeout(() => ctx.close().catch(() => {}), 1200);
      [0, 0.4, 0.8].forEach((offset) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = 620;
        gain.gain.setValueAtTime(0.03, ctx.currentTime + offset);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + offset + 0.045);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + offset);
        osc.stop(ctx.currentTime + offset + 0.05);
      });
    } catch {}
  };

  const renderReceiptSlip = (topic) => {
    if (!trayEl || !slipEl) return;
    const dateStr = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date());
    slipEl.textContent = '';

    const head = document.createElement('div');
    head.className = 'receipt-slip__head';
    head.textContent = 'Message received';

    const rowTopic = document.createElement('div');
    rowTopic.className = 'receipt-slip__row';
    const tLbl = document.createElement('span');
    tLbl.textContent = 'Topic';
    const tVal = document.createElement('span');
    tVal.textContent = topic;
    rowTopic.append(tLbl, tVal);

    const rowDate = document.createElement('div');
    rowDate.className = 'receipt-slip__row';
    const dLbl = document.createElement('span');
    dLbl.textContent = 'Date';
    const dVal = document.createElement('span');
    dVal.textContent = dateStr;
    rowDate.append(dLbl, dVal);

    const reply = document.createElement('div');
    reply.className = 'receipt-slip__reply';
    reply.textContent = "I'll reply within 2 days";

    const barcode = document.createElement('div');
    barcode.className = 'receipt-barcode';
    barcode.setAttribute('aria-hidden', 'true');

    slipEl.append(head, rowTopic, rowDate, reply, barcode);
    trayEl.hidden = false;
    slipEl.classList.remove('is-printing');
    void slipEl.offsetWidth;
    if (!getMotionReduced()) slipEl.classList.add('is-printing');
    playReceiptTicks();
  };

  copyMailBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(STUDIO.email);
      copyMailBtn.textContent = 'Copied email';
      setTimeout(() => { copyMailBtn.textContent = 'Copy email'; }, 1600);
    } catch {}
  });

  if (!form) return;

  const setFallbackStatus = (prefix, mailHref) => {
    if (!statusEl) return;
    statusEl.textContent = `${prefix} — `;
    const link = document.createElement('a');
    link.href = mailHref;
    link.textContent = 'open prefilled email draft';
    statusEl.appendChild(link);
    statusEl.appendChild(document.createTextNode(` or copy ${STUDIO.email}.`));
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const submitBtn = form.querySelector('button[type="submit"]');
    const name = String(fd.get('name') || 'Friend').trim();
    const email = String(fd.get('email') || '').trim();
    const topic = String(fd.get('topic') || 'General').trim();

    if (submitBtn) submitBtn.disabled = true;
    if (statusEl) statusEl.textContent = 'Sending inquiry...';

    try {
      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(fd).toString(),
      });
      if (res.ok) {
        form.reset();
        if (statusEl) statusEl.textContent = `Sent. Thank you, ${name}. Sumit will reply to ${email || 'your email'}.`;
        renderReceiptSlip(topic);
      } else {
        if (trayEl) trayEl.hidden = true;
        if (slipEl) slipEl.textContent = '';
        if (statusEl) statusEl.textContent = `Couldn't send. Email me directly at sumitgiri9861@gmail.com.`;
      }
    } catch {
      if (trayEl) trayEl.hidden = true;
      if (slipEl) slipEl.textContent = '';
      if (statusEl) statusEl.textContent = `Couldn't send. Email me directly at sumitgiri9861@gmail.com.`;
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

function createEggTracker() {
  const FM_KEY = 'sumit_find_mum_missions_v2';
  const syncCounter = () => {
    const el = document.getElementById('egg-counter');
    if (!el) return;
    let mCount = 0;
    try {
      const m = JSON.parse(localStorage.getItem(FM_KEY) || '[]');
      mCount = Array.isArray(m) ? m.length : 0;
    } catch {}
    el.textContent = `Missions: ${mCount}/3`;
  };
  window.addEventListener('portfolio-mission-update', syncCounter);
  return {
    mark() {},
    syncCounter,
  };
}

function initRevealObserver() {
  const els = [...document.querySelectorAll('.reveal')];
  if (!els.length) return;
  if (getMotionReduced() || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('in-view'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add('in-view');
        io.unobserve(en.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach((el, idx) => {
    el.style.setProperty('--i', String(idx % 4));
    io.observe(el);
  });
}

function initMagneticCta() {
  const btn = document.getElementById('magnetic-submit-btn');
  if (!btn || !window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches) return;
  let raf = 0;
  btn.addEventListener('pointermove', (e) => {
    if (getMotionReduced()) return;
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const r = btn.getBoundingClientRect();
      const dx = Math.max(-4, Math.min(4, ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 8));
      const dy = Math.max(-4, Math.min(4, ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 8));
      btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });
  });
  btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
}

function initLiveClock() {
  const el = document.getElementById('uk-live-clock');
  if (!el) return;
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London',
    hour: '2-digit',
    minute: '2-digit',
  });
  const tick = () => { el.textContent = fmt.format(new Date()); };
  tick();
  setInterval(tick, 30000);
}

const VALID_GAMES = new Set([
  'find-mum',
  'which-way',
  'stop-scrolling',
  'catch-126',
  'too-much-talking',
  'match-palette',
]);

async function launchPortfolioGame(gameId, triggerEl) {
  if (!gameId || !VALID_GAMES.has(gameId)) return;
  if (gameId === 'find-mum') {
    const mod = await import('../games/find-mum/index.js');
    mod.launchFindMum(triggerEl, ROOT);
    return;
  }
  const [hostMod, gameMod] = await Promise.all([
    import('./games/game-host.js'),
    import(`./games/${gameId}.js`),
  ]);
  hostMod.launchGame(gameId, triggerEl, ROOT, gameMod.default);
}

function initDarkChoreography() {
  document.getElementById('back-to-top-btn')?.addEventListener('click', () => {
    if (window.__lenis && !getMotionReduced()) { window.__lenis.scrollTo(0, { force: true }); return; }
    window.scrollTo({ top: 0, behavior: getMotionReduced() ? 'instant' : 'smooth' });
  });

  if (getMotionReduced()) return;

  // Lenis smooth scroll (disabled under prefers-reduced-motion & paused while modals/menu open)
  let lenis = null;
  if (window.Lenis) {
    // Lower lerp = longer glide after the wheel stops (momentum). Touch keeps the native feel.
    lenis = new window.Lenis({
      lerp: 0.18,
      smoothWheel: true,
      wheelMultiplier: 1,
      syncTouch: false,
    });
    window.__lenis = lenis;
    // Same-page anchor links glide with Lenis and land below the sticky header.
    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.('a[href*="#"]');
      if (!a || a.classList.contains('skip-link')) return;
      const url = new URL(a.href, window.location.href);
      if (url.pathname !== window.location.pathname || url.origin !== window.location.origin || !url.hash) return;
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -84, force: true });
      history.pushState(null, '', url.hash);
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
    if (window.ScrollTrigger) {
      lenis.on('scroll', window.ScrollTrigger.update);
    }
    let wasBlocked = false;
    const raf = (time) => {
      if (getMotionReduced()) {
        lenis.stop();
        return;
      }
      const menuEl = document.getElementById('fullscreen-menu');
      const blocked = Boolean(document.querySelector('dialog[open]') || (menuEl && !menuEl.hidden));
      if (blocked) {
        if (!wasBlocked) {
          lenis.stop();
          wasBlocked = true;
        }
      } else {
        if (wasBlocked) {
          lenis.start();
          wasBlocked = false;
        }
        lenis.raf(time);
      }
    };
    // Drive Lenis from GSAP's ticker so smooth scroll and ScrollTrigger share one frame.
    if (window.gsap) {
      window.gsap.ticker.add((t) => raf(t * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const loop = (time) => { raf(time); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
  }

  // GSAP Hero lift (500ms ease-out) + ScrollTrigger work card scale 0.97 -> 1 (preserve full opacity contrast)
  if (window.gsap) {
    const heroItems = document.querySelectorAll('.hero-stagger');
    if (heroItems.length) {
      window.gsap.fromTo(
        heroItems,
        { y: 14 },
        { y: 0, duration: 0.5, stagger: 0.05, ease: 'power3.out', clearProps: 'transform' }
      );
    }
    const moon = document.querySelector('[data-moon]');
    if (moon && window.ScrollTrigger && !getMotionReduced()) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      moon.classList.add('is-live');
      const disc = moon.querySelector('.moon__disc');
      const reveal = moon.querySelector('.moon__reveal');
      const fade = moon.querySelectorAll('.moon__meta, .moon__scroll');
      // Scale needed for the disc to cover the whole viewport from its centre.
      const coverScale = () => {
        const r = disc.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const far = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
        return (far * 2) / r.width + 0.2;
      };
      // The line fades in and grows from slightly small; xPercent keeps it centred while scaling.
      window.gsap.set(reveal, { xPercent: -50, yPercent: -50, x: 0, y: 0, transformOrigin: '50% 50%' });
      const nameEl = moon.querySelector('.moon__name');
      window.gsap.timeline({
        scrollTrigger: { trigger: moon, start: 'top top', end: 'bottom bottom', scrub: 0.45, invalidateOnRefresh: true },
        defaults: { ease: 'none' },
      })
        .to(fade, { autoAlpha: 0, y: -12, duration: 0.15, ease: 'power1.out' }, 0)
        .to(disc, { opacity: 1, duration: 0.14, ease: 'power1.out' }, 0.02)
        .to(disc, { scale: () => coverScale(), ease: 'power2.inOut', duration: 0.62 }, 0.06)
        .to(nameEl, { autoAlpha: 0, scale: 1.12, transformOrigin: '0% 100%', duration: 0.22, ease: 'power1.in' }, 0.16)
        .fromTo(reveal,
          { autoAlpha: 0, scale: 0.82 },
          { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'power3.out' }, 0.52)
        .to({}, { duration: 0.18 });
      const header = document.querySelector('.site-header');
      const darks = [document.querySelector('.deck'), document.querySelector('.site-footer')].filter(Boolean);
      const setHeader = () => {
        header?.classList.toggle('is-light', scrollY > moon.offsetTop + moon.offsetHeight - innerHeight * 1.1);
        const hb = header ? header.getBoundingClientRect().bottom : 0;
        header?.classList.toggle('is-dark', darks.some((d) => { const r = d.getBoundingClientRect(); return r.top <= hb && r.bottom >= hb; }));
      };
      window.addEventListener('scroll', setHeader, { passive: true });
      setHeader();
    } else if (moon) {
      const header = document.querySelector('.site-header');
      const setHeader = () => header?.classList.toggle('is-light', scrollY > moon.offsetHeight - 80);
      window.addEventListener('scroll', setHeader, { passive: true });
      setHeader();
    }
    if (window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      document.querySelectorAll('.project-card').forEach((card) => {
        window.gsap.fromTo(
          card,
          { scale: 0.97, y: 14 },
          {
            scale: 1,
            y: 0,
            duration: 0.45,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: { trigger: card, start: 'top 90%', once: true },
          }
        );
      });
    }
  }

  // Custom painted "view" disc cursor strictly on .project-card hover (desktop fine pointer only)
  const cursorEl = document.getElementById('project-cursor');
  const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches;
  if (cursorEl && finePointer) {
    document.documentElement.classList.add('has-view-cursor');
    let cx = -120;
    let cy = -120;
    let showing = false;
    const moveCursor = () => {
      cursorEl.style.transform = `translate3d(${cx - 34}px, ${cy - 34}px, 0) scale(${showing ? 1 : 0.7})`;
    };
    document.addEventListener('pointermove', (e) => {
      cx = e.clientX;
      cy = e.clientY;
      if (showing) requestAnimationFrame(moveCursor);
    }, { passive: true });
    document.querySelectorAll('.project-card').forEach((card) => {
      card.addEventListener('pointerenter', () => {
        showing = true;
        cursorEl.classList.add('is-visible');
        moveCursor();
      });
      card.addEventListener('pointerleave', () => {
        showing = false;
        cursorEl.classList.remove('is-visible');
        moveCursor();
      });
    });
  }
}

function initFoilToy() {
  const card = document.getElementById('foil-card');
  const finishLabel = document.getElementById('foil-finish-label');
  const finishBtns = [...document.querySelectorAll('[data-foil-finish]')];
  if (!card) return;

  const LABELS = {
    cotton: 'Matte Cotton',
    foil: 'Holographic Foil',
    emboss: 'Dark Emboss',
  };

  finishBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.foilFinish || 'foil';
      card.dataset.finish = f;
      if (finishLabel) finishLabel.textContent = LABELS[f] || f;
      finishBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    });
  });

  if (!window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches) return;
  let raf = 0;
  card.addEventListener('pointermove', (e) => {
    if (getMotionReduced()) return;
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const r = card.getBoundingClientRect();
      const px = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
      const py = Math.max(0, Math.min(1, (e.clientY - r.top) / Math.max(1, r.height)));
      card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      card.style.setProperty('--rx', `${((0.5 - py) * 7).toFixed(2)}deg`);
      card.style.setProperty('--ry', `${((px - 0.5) * 9).toFixed(2)}deg`);
    });
  });
  card.addEventListener('pointerleave', () => {
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
    card.style.setProperty('--mx', '50%');
    card.style.setProperty('--my', '40%');
  });
}

function initCommandPalette() {
  let dlg = null;
  let inputEl = null;
  let listEl = null;
  let triggerEl = null;
  let activeIdx = 0;
  let filtered = [];

  const jumpSection = (id) => {
    const el = document.getElementById(id);
    if (!el) {
      window.location.href = assetUrl(`index.html#${id}`);
      return;
    }
    if (window.__lenis && !getMotionReduced()) window.__lenis.scrollTo(el, { offset: -84, force: true });
    else el.scrollIntoView({ behavior: getMotionReduced() ? 'instant' : 'smooth' });
  };

  const COMMANDS = [
    { group: 'Page Sections', label: 'Hero & availability', tag: 'Top', run: () => window.scrollTo({ top: 0, behavior: getMotionReduced() ? 'instant' : 'smooth' }) },
    { group: 'Page Sections', label: 'Selected UX projects (5 studies)', tag: 'Projects', run: () => jumpSection('projects') },
    { group: 'Page Sections', label: 'Play the research (Find Mum)', tag: 'Interactive', run: () => jumpSection('games-strip') },
    { group: 'Page Sections', label: 'Background & education (About)', tag: 'About', run: () => jumpSection('about') },
    { group: 'Page Sections', label: 'Get in touch & form', tag: 'Contact', run: () => jumpSection('contact') },

    { group: 'Playable UX Demo', label: 'Play Find Mum (Homescreen+)', tag: 'Mini-game', run: (trig) => launchPortfolioGame('find-mum', trig) },

    { group: 'Case Studies & Work', label: 'Homescreen+: dementia tablet home screen', tag: '2nd place BCU', run: () => { window.location.href = assetUrl('case-studies/homescreen/'); } },
    { group: 'Case Studies & Work', label: 'Drift: stopping cues without blocking', tag: 'iOS UI', run: () => { window.location.href = assetUrl('case-studies/drift/'); } },
    { group: 'Case Studies & Work', label: 'Spoken street alerts (MSc Dissertation)', tag: 'Voice UX', run: () => { window.location.href = assetUrl('case-studies/dissertation/'); } },
    { group: 'Case Studies & Work', label: 'AccoBus: WCAG 2.2 AAA bus ticketing', tag: 'SUS 76.7', run: () => { window.location.href = assetUrl('case-studies/accobus/'); } },
    { group: 'Case Studies & Work', label: 'Navigating the City: map vs AR vs audio', tag: '18 walks', run: () => { window.location.href = assetUrl('case-studies/navigating-the-city/'); } },
    { group: 'Case Studies & Work', label: 'Visual work archive (35 pieces)', tag: 'Brand & Print', run: () => { window.location.href = assetUrl('work/'); } },
    { group: 'Case Studies & Work', label: 'Clicked on my phone', tag: 'Photos', run: () => { window.location.href = assetUrl('photos/'); } },

    {
      group: 'Quick Actions',
      label: 'Toggle Motion (On / Reduced)',
      tag: 'Accessibility',
      run: () => {
        const next = getMotionReduced() ? '' : 'reduce';
        document.documentElement.dataset.motion = next;
        try { localStorage.setItem('sumit_motion_pref', next); } catch {}
        if (next === 'reduce') document.documentElement.classList.remove('has-view-cursor');
      },
    },
    { group: 'Quick Actions', label: 'Copy email (sumitgiri9861@gmail.com)', tag: 'Contact', run: () => navigator.clipboard?.writeText('sumitgiri9861@gmail.com') },
    { group: 'Quick Actions', label: 'Open CV (PDF)', tag: 'Resume', run: () => window.open(assetUrl('assets/cv/Sumit-Raj-Giri-CV.pdf?v=20261204'), '_blank', 'noopener,noreferrer') },
  ];

  const ensurePalette = () => {
    if (dlg) return dlg;
    dlg = document.createElement('dialog');
    dlg.id = 'cmd-palette';
    dlg.className = 'cmd-dialog';
    dlg.setAttribute('aria-label', 'Command menu');
    dlg.innerHTML = `
      <div class="cmd-head">
        <label class="sr-only" for="cmd-input">Search prototypes, case studies, and actions</label>
        <input class="cmd-input" id="cmd-input" type="search" role="combobox" aria-autocomplete="list" aria-controls="cmd-list" aria-expanded="true" placeholder="Jump to case study, demo, or action..." autocomplete="off">
        <button class="cmd-close" type="button" id="cmd-close-btn">Esc</button>
      </div>
      <div class="cmd-list" id="cmd-list" role="listbox" aria-label="Command results"></div>
    `;
    document.body.appendChild(dlg);
    inputEl = dlg.querySelector('#cmd-input');
    listEl = dlg.querySelector('#cmd-list');

    dlg.querySelector('#cmd-close-btn')?.addEventListener('click', closePalette);
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); closePalette(); });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) closePalette(); });

    inputEl.addEventListener('input', () => {
      activeIdx = 0;
      renderList();
    });

    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (filtered.length) {
          activeIdx = (activeIdx + 1) % filtered.length;
          renderList();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (filtered.length) {
          activeIdx = (activeIdx - 1 + filtered.length) % filtered.length;
          renderList();
        }
      } else if (e.key === 'Enter' && filtered[activeIdx]) {
        e.preventDefault();
        runCommand(filtered[activeIdx]);
      }
    });

    listEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cmd-idx]');
      if (!btn) return;
      const item = filtered[Number(btn.dataset.cmdIdx)];
      if (item) runCommand(item);
    });

    return dlg;
  };

  const renderList = () => {
    if (!listEl) return;
    const q = (inputEl?.value || '').trim().toLowerCase();
    filtered = q
      ? COMMANDS.filter((c) => `${c.group} ${c.label} ${c.tag}`.toLowerCase().includes(q))
      : COMMANDS;
    if (activeIdx >= filtered.length) activeIdx = 0;

    if (!filtered.length) {
      listEl.innerHTML = '<div class="cmd-group-label">No matching commands</div>';
      inputEl?.removeAttribute('aria-activedescendant');
      return;
    }

    let lastGroup = '';
    listEl.innerHTML = filtered.map((c, i) => {
      const heading = c.group !== lastGroup ? `<div class="cmd-group-label" role="presentation">${c.group}</div>` : '';
      lastGroup = c.group;
      const isAct = i === activeIdx;
      return `${heading}<button class="cmd-item${isAct ? ' is-active' : ''}" id="cmd-opt-${i}" type="button" role="option" aria-selected="${isAct}" data-cmd-idx="${i}"><span>${c.label}</span><span class="cmd-item__tag">${c.tag}</span></button>`;
    }).join('');
    inputEl?.setAttribute('aria-activedescendant', filtered[activeIdx] ? `cmd-opt-${activeIdx}` : '');
    const activeEl = listEl.querySelector('.cmd-item.is-active');
    if (activeEl) {
      const top = activeEl.offsetTop;
      const bot = top + activeEl.offsetHeight;
      if (top < listEl.scrollTop) listEl.scrollTop = top;
      else if (bot > listEl.scrollTop + listEl.clientHeight) listEl.scrollTop = bot - listEl.clientHeight;
    }
  };

  const closePalette = () => {
    if (!dlg) return;
    if (dlg.open) dlg.close();
    if (triggerEl && typeof triggerEl.focus === 'function') {
      triggerEl.focus({ preventScroll: true });
    }
  };

  const runCommand = (item) => {
    const backTo = triggerEl;
    if (dlg?.open) dlg.close();
    item.run(backTo);
  };

  const openPalette = (trig = document.activeElement) => {
    triggerEl = trig;
    const modal = ensurePalette();
    activeIdx = 0;
    inputEl.value = '';
    renderList();
    if (!modal.open) modal.showModal();
    inputEl.focus();
  };

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cmd-open]');
    if (btn) openPalette(btn);
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (dlg?.open) closePalette();
      else openPalette(document.activeElement);
    }
  });
}

function initMiniGames() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-game-launch]');
    if (!btn) return;
    const gameId = btn.dataset.gameLaunch;
    launchPortfolioGame(gameId, btn);
  });
}

function initTactileButtons() {
  document.querySelectorAll('.btn-tactile').forEach((btn) => {
    // Links keep native keyboard behaviour (Enter only); Space-to-press is for real buttons.
    const isButton = btn.tagName === 'BUTTON';
    btn.addEventListener('keydown', (e) => {
      if (e.key === ' ' && isButton) {
        e.preventDefault();
        if (!getMotionReduced()) btn.classList.add('is-pressed');
      } else if (e.key === 'Enter' && !getMotionReduced()) {
        btn.classList.add('is-pressed');
        setTimeout(() => btn.classList.remove('is-pressed'), 140);
      }
    });
    btn.addEventListener('keyup', (e) => {
      if (e.key === ' ' && isButton && btn.classList.contains('is-pressed')) {
        btn.classList.remove('is-pressed');
        btn.click();
      }
    });
    btn.addEventListener('blur', () => btn.classList.remove('is-pressed'));
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initFullscreenMenu();
  const tracker = createEggTracker();
  const markEgg = tracker.mark;
  initMotionToggle(markEgg);
  const viewer = initMediaViewer();
  initHeroStage(viewer, markEgg);
  initStories();
  initMobilePlaygroundTabs();
  initDriftToy(markEgg);
  initWcagGiftTool(markEgg);
  initStudioDesk(viewer);
  initFoilToy();
  initHumanFieldStudio(viewer, markEgg);
  initCaseStudyInteractive(viewer);
  initArchiveCatalog(viewer);
  initContactForm();
  initTactileButtons();
  initRevealObserver();
  initMagneticCta();
  initLiveClock();
  initCommandPalette();
  initDarkChoreography();
  initMiniGames();
  tracker.syncCounter();

  if (location.hash) {
    const key = location.hash.slice(1);
    if (WORKS_BY_ID[key]) setTimeout(() => viewer?.openWork(key), 60);
    else if (FIELD_NOTES.some((f) => f.id === key)) setTimeout(() => viewer?.openField(key), 60);
  }
});
