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
  WCAG_PRESETS,
} from './works-data.js';

const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

function initStudioClock() {
  const els = document.querySelectorAll('[data-studio-clock]');
  if (!els.length) return;
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kathmandu',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const tick = () => {
    const str = `BKT ${fmt.format(new Date())} +05:45`;
    els.forEach((el) => { el.textContent = str; });
  };
  tick();
  setInterval(tick, 15000);
}

function initNavDrawer() {
  const drawer = document.getElementById('nav-drawer');
  const openBtn = document.querySelector('[data-menu-open]');
  const closeBtn = document.querySelector('[data-menu-close]');
  if (!drawer || !openBtn) return;

  const setOpen = (state) => {
    drawer.hidden = !state;
    openBtn.setAttribute('aria-expanded', String(state));
    document.body.style.overflow = state ? 'hidden' : '';
    if (state) closeBtn?.focus();
    else openBtn.focus();
  };

  openBtn.addEventListener('click', () => setOpen(true));
  closeBtn?.addEventListener('click', () => setOpen(false));
  drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !drawer.hidden) setOpen(false);
  });
}

function createEggTracker() {
  const countEl = document.getElementById('egg-count');
  const found = new Set();
  const mark = (id) => {
    if (!id || found.has(id)) return;
    found.add(id);
    if (countEl) {
      countEl.textContent = found.size === 4 ? '4 / 4 unlocked' : `${found.size} / 4`;
    }
  };
  return mark;
}

/* --------------------------------------------------------------------------
   Unified Uncropped Lightbox Viewer (#media-viewer)
   -------------------------------------------------------------------------- */
function initMediaViewer() {
  const dlg = document.getElementById('media-viewer');
  if (!dlg) return null;

  const mvImg = document.getElementById('mv-img');
  const mvFolio = document.getElementById('mv-folio');
  const mvTitle = document.getElementById('mv-title');
  const mvNote = document.getElementById('mv-note');
  const mvSpecs = document.getElementById('mv-specs');
  const zoomBtn = document.getElementById('mv-zoom-btn');
  const wallBtn = document.getElementById('mv-wall-btn');
  const copyBtn = document.getElementById('mv-copy-btn');
  const mvStage = document.getElementById('mv-stage');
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
    if (wallBtn) wallBtn.hidden = item.isPoster !== true;
    if (item.isPoster !== true && mvStage) {
      mvStage.classList.remove('is-wall-mode');
      wallBtn?.setAttribute('aria-pressed', 'false');
    }
    mvImg.src = item.full;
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
    if (mvStage) mvStage.classList.remove('is-wall-mode');
    wallBtn?.setAttribute('aria-pressed', 'false');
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

  wallBtn?.addEventListener('click', () => {
    if (!mvStage) return;
    const on = mvStage.classList.toggle('is-wall-mode');
    wallBtn.setAttribute('aria-pressed', String(on));
  });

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
   Chapter 1: Hero Stamp Easter Egg & Interactive Reel
   -------------------------------------------------------------------------- */
function initHeroStage(viewer, markEgg) {
  const stampBtn = document.getElementById('stamp-egg-btn');
  if (stampBtn) {
    let flipped = false;
    stampBtn.addEventListener('click', () => {
      flipped = !flipped;
      stampBtn.style.transform = flipped ? 'rotate(6deg) scale(1.06)' : 'rotate(-4deg)';
      stampBtn.style.borderColor = flipped ? '#d92626' : '';
      markEgg('stamp');
    });
  }

  const reel = document.getElementById('hero-reel');
  if (reel && !prefersReduced) {
    let isDown = false;
    let startX = 0;
    let scrollL = 0;
    reel.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      isDown = true;
      startX = e.pageX;
      scrollL = reel.scrollLeft;
    });
    reel.addEventListener('pointermove', (e) => {
      if (!isDown) return;
      reel.scrollLeft = scrollL - (e.pageX - startX);
    });
    window.addEventListener('pointerup', () => { isDown = false; });
  }

  document.querySelectorAll('[data-work-open]').forEach((btn) =>
    btn.addEventListener('click', () => viewer?.openWork(btn.dataset.workOpen, btn))
  );
}

/* --------------------------------------------------------------------------
   Chapter 2: Selected Stories (Visual Cards, List Accordions & Color Sheet)
   -------------------------------------------------------------------------- */
function initStories(markEgg) {
  const cardsEl = document.getElementById('stories-cards');
  const listEl = document.getElementById('stories-list');
  const viewBtns = document.querySelectorAll('[data-stories-view]');
  const hoverBox = document.getElementById('row-hover-preview');
  const hoverImg = document.getElementById('row-hover-img');

  const sheet = document.getElementById('story-sheet');
  const sheetMeta = document.getElementById('sheet-meta');
  const sheetRole = document.getElementById('sheet-role');
  const sheetTitle = document.getElementById('sheet-title');
  const sheetProof = document.getElementById('sheet-proof');
  const sheetContext = document.getElementById('sheet-context');
  const sheetCraft = document.getElementById('sheet-craft');
  const sheetGallery = document.getElementById('sheet-gallery');
  const sheetDeep = document.getElementById('sheet-deep-link');
  const sheetClose = document.getElementById('sheet-close-btn');
  const sheetNext = document.getElementById('sheet-next-btn');

  let activeStoryIdx = 0;
  let lastTrigger = null;

  function openStorySheet(id, triggerEl = null) {
    if (!sheet) return;
    const i = STORIES.findIndex((s) => s.id === id);
    activeStoryIdx = i >= 0 ? i : 0;
    const s = STORIES[activeStoryIdx];
    lastTrigger = triggerEl || document.activeElement;

    sheet.style.setProperty('--sheet-bg', s.sheetBg);
    sheet.style.setProperty('--sheet-ink', s.sheetInk);
    sheet.style.setProperty('--sheet-muted', s.sheetMuted);
    sheet.style.setProperty('--sheet-accent', s.sheetAccent);
    sheet.style.setProperty('--sheet-card', s.sheetCardBg);

    if (sheetMeta) sheetMeta.textContent = `${s.index} · ${s.discipline} · ${s.year}`;
    if (sheetRole) sheetRole.textContent = s.role;
    if (sheetTitle) sheetTitle.textContent = s.title;
    if (sheetProof) sheetProof.textContent = s.proof;
    if (sheetContext) sheetContext.textContent = s.context;
    if (sheetCraft) sheetCraft.textContent = s.craftMove;
    if (sheetDeep) sheetDeep.href = s.deepLink || 'work.html';

    if (sheetGallery) {
      sheetGallery.innerHTML = s.gallery.map((g) => `
        <figure class="story-sheet__fig">
          <img src="${g.src}" alt="${g.caption}" width="${g.w}" height="${g.h}" loading="lazy">
          <figcaption>${g.caption}</figcaption>
        </figure>
      `).join('');
    }

    if (!sheet.open) sheet.showModal();
    sheet.scrollTop = 0;
  }

  sheetClose?.addEventListener('click', () => {
    sheet?.close();
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus({ preventScroll: true });
  });
  sheetNext?.addEventListener('click', () => {
    const next = STORIES[(activeStoryIdx + 1) % STORIES.length];
    openStorySheet(next.id, lastTrigger);
  });
  sheet?.addEventListener('cancel', (e) => {
    e.preventDefault();
    sheet.close();
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus({ preventScroll: true });
  });

  document.querySelectorAll('[data-story-open]').forEach((btn) =>
    btn.addEventListener('click', () => openStorySheet(btn.dataset.storyOpen, btn))
  );

  if (cardsEl) {
    cardsEl.innerHTML = STORIES.map((s) => `
      <article class="story-card">
        <div class="story-card__media">
          <img src="${s.cover}" alt="${s.title}" width="${s.coverW}" height="${s.coverH}" loading="lazy">
        </div>
        <div class="story-card__body">
          <div class="story-card__meta">
            <span class="mono">${s.index} · ${s.discipline}</span>
            <span class="mono">${s.year}</span>
          </div>
          <h3 class="story-card__title">${s.title}</h3>
          <p class="story-card__tagline">${s.tagline}</p>
          <div class="story-card__foot">
            <button class="pill-btn pill-btn--dark" type="button" data-story-trigger="${s.id}">Read story sheet &rarr;</button>
            <a class="mono" href="${s.deepLink}" style="color:var(--muted);">Details &#8599;</a>
          </div>
        </div>
      </article>
    `).join('');

    cardsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-story-trigger]');
      if (btn) openStorySheet(btn.dataset.storyTrigger, btn);
    });
  }

  if (listEl) {
    listEl.innerHTML = STORIES.map((s) => `
      <div class="story-row" data-story-id="${s.id}">
        <button class="story-row__trigger" type="button" aria-expanded="false" aria-controls="panel-${s.id}">
          <span class="story-row__num">${s.index}</span>
          <span class="story-row__title">${s.title}</span>
          <span class="story-row__disc">${s.discipline}</span>
          <span class="story-row__year">${s.year}</span>
          <span class="story-row__plus" aria-hidden="true">+</span>
        </button>
        <div class="story-row__panel" id="panel-${s.id}" hidden>
          <div class="story-row__copy">
            <p><strong>Context</strong>${s.context}</p>
            <p><strong>Craft Move</strong>${s.craftMove}</p>
          </div>
          <div class="story-row__strip">
            ${s.gallery.map((g) => `<div class="story-row__slide"><img src="${g.src}" alt="${g.caption}" width="${g.w}" height="${g.h}" loading="lazy"></div>`).join('')}
          </div>
          <div>
            <button class="pill-btn pill-btn--dark" type="button" data-list-sheet="${s.id}">Open color-blocked story sheet &rarr;</button>
          </div>
        </div>
      </div>
    `).join('');

    listEl.addEventListener('click', (e) => {
      const openSheetBtn = e.target.closest('[data-list-sheet]');
      if (openSheetBtn) {
        openStorySheet(openSheetBtn.dataset.listSheet, openSheetBtn);
        return;
      }
      const triggerBtn = e.target.closest('.story-row__trigger');
      if (!triggerBtn) return;
      const row = triggerBtn.closest('.story-row');
      const panel = row?.querySelector('.story-row__panel');
      const plus = triggerBtn.querySelector('.story-row__plus');
      if (!panel) return;
      const nextOpen = panel.hidden;
      panel.hidden = !nextOpen;
      triggerBtn.setAttribute('aria-expanded', String(nextOpen));
      if (plus) plus.textContent = nextOpen ? '−' : '+';
    });

    listEl.addEventListener('mouseover', (e) => {
      if (!hoverBox || !hoverImg) return;
      const row = e.target.closest('.story-row');
      if (!row) return;
      const s = STORIES.find((x) => x.id === row.dataset.storyId);
      if (!s) return;
      hoverImg.src = s.cover;
      hoverBox.setAttribute('data-visible', 'true');
    });

    listEl.addEventListener('mousemove', (e) => {
      if (!hoverBox || hoverBox.getAttribute('data-visible') !== 'true') return;
      const x = Math.min(window.innerWidth - 260, e.clientX + 24);
      const y = Math.min(window.innerHeight - 310, Math.max(70, e.clientY - 120));
      hoverBox.style.left = `${x}px`;
      hoverBox.style.top = `${y}px`;
    });

    listEl.addEventListener('mouseleave', () => hoverBox?.setAttribute('data-visible', 'false'));
  }

  viewBtns.forEach((b) =>
    b.addEventListener('click', () => {
      const mode = b.dataset.storiesView;
      viewBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      if (cardsEl && listEl) {
        cardsEl.hidden = mode === 'list';
        listEl.hidden = mode !== 'list';
        hoverBox?.setAttribute('data-visible', 'false');
      }
    })
  );

  // Return helper just in case external triggers want story sheets
  return { openStorySheet };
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
        screenImg.src = scr.img;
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
      const DURATION = 1250;

      const finish = () => {
        cancelAnimationFrame(timer);
        holdFill.style.width = '100%';
        holdLabel.textContent = 'Deliberate override unlocked (L4 intentional friction felt)';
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

      holdBtn.addEventListener('pointerdown', () => {
        start = 0;
        holdBtn.setPointerCapture?.(1);
        timer = requestAnimationFrame(step);
      });
      holdBtn.addEventListener('pointerup', cancelHold);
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
   Toy 02: "Software as a Gift" — Live WCAG 2.2 Dyslexia & Contrast Tool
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
    spacingBtn.textContent = on ? 'Dyslexia Tracking On' : 'Dyslexia Tracking Off';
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
      tabs.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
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
    ...WORKS.filter((w) => w.group === 'personal').slice(0, 5),
    ...WORKS.filter((w) => w.group === 'brand').slice(0, 5),
  ];
  let zTop = 20;
  const isPhone = () => window.innerWidth <= 768;

  stage.innerHTML = deskWorks.map((w) => `
    <article class="desk-card" data-work-id="${w.id}">
      <div class="desk-card__frame" data-loupe-box>
        <img src="${w.sm}" alt="${w.title}" width="${w.w}" height="${w.h}" loading="lazy">
        <div class="desk-loupe" style="background-image:url('${w.full}');background-size:220%;" aria-hidden="true"></div>
      </div>
      <div class="desk-card__foot">
        <span>${w.folio} · ${w.title.slice(0, 16)}</span>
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
    skyBtn.textContent = isDusk ? 'Stargazing Sky: Daylight' : 'Stargazing Sky: Dusk';
    if (isDusk) markEgg('sky-dusk');
  });

  const reelCards = document.querySelectorAll('[data-video-reel]');
  if (reelCards.length) {
    const saveData = navigator.connection?.saveData === true;
    const allowAutoplay = !prefersReduced && !saveData && window.innerWidth >= 768;

    const io = allowAutoplay && 'IntersectionObserver' in window
      ? new IntersectionObserver((entries) => {
          entries.forEach((en) => {
            const v = en.target.querySelector('video');
            if (!v) return;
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
      driftImg.src = item.img;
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
      if (busWireImg) busWireImg.src = src;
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
  const wallBtn = document.getElementById('wall-mockup-btn');
  let activeCat = 'all';
  let activeMode = 'sheet';

  const cardMarkup = (w) => `
    <li class="cat-card${w.isPoster ? ' cat-card--poster' : ''}" data-cat-id="${w.id}" tabindex="0" role="button" aria-label="Open ${w.title}">
      <div class="cat-card__thumb">
        <img src="${w.thumb}" srcset="${buildSrcset(w)}" sizes="(max-width: 600px) 92vw, 30vw" alt="${w.title} — ${w.medium}" width="${w.w}" height="${w.h}" loading="lazy">
      </div>
      <div class="cat-card__headrow">
        <span class="mono" style="color:var(--muted);">${w.folio} · ${w.discipline}</span>
        ${w.isPoster ? '<span class="poster-hover-hint">Framed on hover</span>' : ''}
      </div>
      <strong style="font-size:16px;font-weight:500;">${w.title}</strong>
      <span class="cat-card__client" style="font-size:13px;color:var(--muted);">${w.client}</span>
      <p class="cat-card__explain">${w.note}</p>
      <span class="cat-card__disc mono" style="color:var(--muted);">${w.medium} · ${w.dimensions}</span>
    </li>
  `;

  function renderSection(id, kicker, title, desc, items) {
    return `
      <div class="work-section-group" id="section-${id}">
        <div class="work-section-head">
          <div>
            <p class="mono section-kicker">${kicker}</p>
            <h2 class="work-section-title">${title}</h2>
          </div>
          <p class="section-desc">${desc}</p>
        </div>
        <ol class="catalog-grid" data-mode="${activeMode}">${items.map(cardMarkup).join('')}</ol>
      </div>
    `;
  }

  function render() {
    let totalShown = 0;
    if (activeCat === 'all') {
      const personal = WORKS.filter((w) => w.group === 'personal');
      const brand = WORKS.filter((w) => w.group === 'brand');
      totalShown = personal.length + brand.length;
      wrap.innerHTML =
        renderSection(
          'personal',
          `01 / Personal Projects [${personal.length}]`,
          'Personal Posters & Explorations',
          'Self-initiated posters, F1 studies, music tributes, and 3D work. Hover any poster — or switch Wall Mockup on above — to preview it hung inside a framed gallery wall.',
          personal
        ) +
        renderSection(
          'brand',
          `02 / Brand & Client Work [${brand.length}]`,
          'Brand Campaigns, Print & Packaging',
          'Commercial work produced for Nepali & Singapore brands (Tattva Farms, Soaltee Hotels, HAMS Hospital, Naturo Earth, Pizza Kid, UIC, Luminous, KCM, Enagic, Arna) telling the story behind every brief.',
          brand
        );
    } else if (activeCat === 'personal') {
      const items = WORKS.filter((w) => w.group === 'personal');
      totalShown = items.length;
      wrap.innerHTML = renderSection(
        'personal',
        `01 / Personal Projects [${items.length}]`,
        'Personal Posters & Explorations',
        'Self-initiated posters, F1 studies, music tributes, and 3D work. Hover any poster — or switch Wall Mockup on above — to preview it framed.',
        items
      );
    } else if (activeCat === 'brand') {
      const items = WORKS.filter((w) => w.group === 'brand');
      totalShown = items.length;
      wrap.innerHTML = renderSection(
        'brand',
        `02 / Brand & Client Work [${items.length}]`,
        'Brand Campaigns, Print & Packaging',
        'Commercial packaging, brochures, hospitality spreads, and digital campaigns ordered strongest first.',
        items
      );
    } else {
      const items = WORKS.filter((w) => w.isPrint);
      totalShown = items.length;
      wrap.innerHTML = renderSection(
        'print',
        `03 / Print & Packaging [${items.length}]`,
        'Tangible Print, Packaging & Spreads',
        'Brochures, magazines, carrier bags, product catalogues, and retail packaging designed for real paper folds and grocery shelves.',
        items
      );
    }

    if (countEl) countEl.textContent = `SHOWING ${String(totalShown).padStart(2, '0')} OF ${WORKS.length}`;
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
  wallBtn?.addEventListener('click', () => {
    const on = wrap.classList.toggle('is-wall-mode');
    wallBtn.setAttribute('aria-pressed', String(on));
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

  copyMailBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(STUDIO.email);
      copyMailBtn.textContent = 'Copied email';
      setTimeout(() => { copyMailBtn.textContent = 'Copy Email'; }, 1600);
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
    const scope = String(fd.get('scope') || 'Inquiry');
    const timeline = String(fd.get('timeline') || '');
    const notes = String(fd.get('notes') || '');

    const subj = encodeURIComponent(`[Portfolio Inquiry] ${scope} — ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nScope: ${scope}\nTimeline: ${timeline}\n\n${notes}`);
    const mailHref = `mailto:${STUDIO.email}?subject=${subj}&body=${body}`;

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
        if (statusEl) statusEl.textContent = `Sent — thank you, ${name}. Sumit will reply to ${email || 'your email'}.`;
      } else {
        setFallbackStatus('Direct form endpoint unavailable on this mirror', mailHref);
      }
    } catch {
      setFallbackStatus('Network issue submitting form', mailHref);
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initStudioClock();
  initNavDrawer();
  const markEgg = createEggTracker();
  const viewer = initMediaViewer();
  initHeroStage(viewer, markEgg);
  initStories(markEgg);
  initMobilePlaygroundTabs();
  initDriftToy(markEgg);
  initWcagGiftTool(markEgg);
  initStudioDesk(viewer);
  initHumanFieldStudio(viewer, markEgg);
  initCaseStudyInteractive(viewer);
  initArchiveCatalog(viewer);
  initContactForm();

  if (location.hash) {
    const key = location.hash.slice(1);
    if (WORKS_BY_ID[key]) setTimeout(() => viewer?.openWork(key), 60);
    else if (FIELD_NOTES.some((f) => f.id === key)) setTimeout(() => viewer?.openField(key), 60);
  }
});
