import {
  STUDIO,
  WORKS,
  WORKS_BY_ID,
  buildSrcset,
  ISLAND_STATES,
  DRIFT_SCREENS,
  BUS_PERSONAS,
  CREDO_NOTES,
  FIELD_NOTES,
} from './works-data.js';

const ROOT = document.documentElement;
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const HERO_IDS = [
  'valentines-rotary',
  'nepali-girl-bruise',
  'yirifi-kumari-merch',
  'f1-leclerc',
  'aprilia-print',
  'the-runner',
];

const LIGHT_TABLE_IDS = [
  'valentines-rotary',
  'nepali-girl-bruise',
  'f1-leclerc',
  'f1-hamilton',
  'nepathya-boston',
  'feeling-lost',
  'suzuki-katana',
  'yirifi-kumari-merch',
  'yirifi-onboarding-email',
  'aprilia-print',
  'godsdontbleed-tee',
  'soaltee-magazine',
];

/* --------------------------------------------------------------------------
   Opt-in Web Audio Mechanical Detent SFX (Zero audio assets)
   -------------------------------------------------------------------------- */
let sfxEnabled = false;
let audioCtx = null;
try {
  sfxEnabled = localStorage.getItem('sumit-sfx') === 'on';
} catch {}

function playClick(tone = 980, dur = 0.022) {
  if (!sfxEnabled) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(tone, now);
    osc.frequency.exponentialRampToValueAtTime(tone * 0.42, now + dur);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + dur);
  } catch {}
}

function initSfxToggle() {
  const btns = document.querySelectorAll('[data-sfx-toggle]');
  const sync = () => {
    btns.forEach((b) => {
      b.setAttribute('aria-pressed', String(sfxEnabled));
      b.textContent = sfxEnabled ? 'SFX: ON' : 'SFX: OFF';
    });
  };
  sync();
  btns.forEach((b) =>
    b.addEventListener('click', () => {
      sfxEnabled = !sfxEnabled;
      try { localStorage.setItem('sumit-sfx', sfxEnabled ? 'on' : 'off'); } catch {}
      sync();
      if (sfxEnabled) playClick(1220, 0.026);
    })
  );
}

/* --------------------------------------------------------------------------
   Safelight & Substrate
   -------------------------------------------------------------------------- */
function applySafelight(item) {
  if (!item) return;
  ROOT.style.setProperty('--safelight-rgb', item.safelight || '220, 42, 42');
  ROOT.style.setProperty('--spot-hex', item.spotHex || '#dc262a');
}

function initSubstrate() {
  const btns = document.querySelectorAll('[data-substrate-toggle]');
  const apply = (mode) => {
    ROOT.setAttribute('data-substrate', mode);
    const isPaper = mode === 'paper';
    btns.forEach((b) => {
      b.setAttribute('aria-pressed', String(isPaper));
      b.textContent = isPaper ? 'DARKROOM' : 'PAPER PROOF';
    });
  };
  let saved = 'darkroom';
  try {
    const s = localStorage.getItem('sumit-substrate');
    if (s === 'paper' || s === 'darkroom') saved = s;
  } catch {}
  apply(saved);

  btns.forEach((btn) =>
    btn.addEventListener('click', () => {
      const next = ROOT.getAttribute('data-substrate') === 'paper' ? 'darkroom' : 'paper';
      apply(next);
      playClick(820);
      try { localStorage.setItem('sumit-substrate', next); } catch {}
    })
  );
}

/* --------------------------------------------------------------------------
   Live Studio Clock (Bhaktapur NST +05:45) & Scroll Bar
   -------------------------------------------------------------------------- */
function initStudioClock() {
  const els = document.querySelectorAll('[data-studio-clock]');
  if (!els.length) return;
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kathmandu',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const tick = () => {
    const str = `BKT ${fmt.format(new Date())} +05:45`;
    els.forEach((el) => { el.textContent = str; });
  };
  tick();
  setInterval(tick, 1000);
}

function initScrollProgress() {
  let raf = 0;
  const update = () => {
    raf = 0;
    const h = document.documentElement;
    const max = Math.max(1, h.scrollHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, window.scrollY / max));
    ROOT.style.setProperty('--scroll-progress', p.toFixed(4));
  };
  window.addEventListener('scroll', () => {
    if (!raf) raf = requestAnimationFrame(update);
  }, { passive: true });
  update();
}

/* --------------------------------------------------------------------------
   Scroll Reveal
   -------------------------------------------------------------------------- */
function initReveals() {
  const nodes = [...document.querySelectorAll('.reveal')];
  if (!nodes.length) return;
  if (prefersReduced || !('IntersectionObserver' in window)) {
    nodes.forEach((n) => n.classList.add('is-in'));
    return;
  }
  const revealVisible = () => {
    const vh = window.innerHeight || 900;
    nodes.forEach((n) => {
      if (n.classList.contains('is-in')) return;
      const r = n.getBoundingClientRect();
      if (r.top < vh + 140 && r.bottom > -100) n.classList.add('is-in');
    });
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.01, rootMargin: '140px 0px 140px 0px' });
  nodes.forEach((n) => io.observe(n));
  window.addEventListener('scroll', revealVisible, { passive: true });
  revealVisible();
}

/* --------------------------------------------------------------------------
   Monumental Menu Overlay
   -------------------------------------------------------------------------- */
function initMenu() {
  const overlay = document.getElementById('menu-overlay');
  const openBtn = document.querySelector('[data-menu-open]');
  const closeBtn = document.querySelector('[data-menu-close]');
  const prevImg = document.getElementById('menu-preview-img');
  const prevCap = document.getElementById('menu-preview-cap');
  if (!overlay || !openBtn) return;

  const setOpen = (state) => {
    overlay.setAttribute('data-open', String(state));
    overlay.setAttribute('aria-hidden', String(!state));
    openBtn.setAttribute('aria-expanded', String(state));
    document.body.style.overflow = state ? 'hidden' : '';
    playClick(state ? 1140 : 720);
    if (state) closeBtn?.focus();
    else openBtn.focus();
  };

  openBtn.addEventListener('click', () => setOpen(true));
  closeBtn?.addEventListener('click', () => setOpen(false));
  overlay.querySelectorAll('.menu-link').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
    link.addEventListener('mouseenter', () => {
      const w = WORKS_BY_ID[link.dataset.work];
      if (!w || !prevImg) return;
      prevImg.src = w.thumb;
      prevImg.alt = w.title;
      if (prevCap) prevCap.textContent = `PL. ${w.folio} — ${w.title}`;
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.getAttribute('data-open') === 'true') setOpen(false);
  });
}

/* --------------------------------------------------------------------------
   Contextual Cursor Pill & Lerped Ledger Plate Preview
   -------------------------------------------------------------------------- */
function initCursorEnhancements() {
  if (!finePointer || prefersReduced) return;
  const pill = document.getElementById('cursor-pill');
  const plate = document.getElementById('cursor-plate');
  const plateStage = document.getElementById('cursor-plate-stage');
  const plateFolio = document.getElementById('cursor-plate-folio');
  const plateRatio = document.getElementById('cursor-plate-ratio');

  let mx = -999, my = -999, px = -999, py = -999;
  let activeImgSrc = '';
  let pillOn = false;
  let plateOn = false;

  document.addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });

  document.querySelectorAll('[data-cursor]').forEach((el) => {
    el.addEventListener('mouseenter', () => {
      if (!pill) return;
      pill.textContent = el.dataset.cursor || '[ VIEW ]';
      pill.classList.add('is-visible');
      pillOn = true;
    });
    el.addEventListener('mouseleave', () => {
      pill?.classList.remove('is-visible');
      pillOn = false;
    });
  });

  function showPlateForWork(w) {
    if (!w || !plate || !plateStage) return;
    plateOn = true;
    plate.classList.add('is-visible');
    if (activeImgSrc !== w.thumb) {
      activeImgSrc = w.thumb;
      plateStage.innerHTML = `<img src="${w.thumb}" alt="">`;
    }
    if (plateFolio) plateFolio.textContent = `PL. ${w.folio}`;
    if (plateRatio) plateRatio.textContent = w.ratio;
  }

  function hidePlate() {
    plateOn = false;
    plate?.classList.remove('is-visible');
  }

  const tick = () => {
    px += (mx - px) * 0.18;
    py += (my - py) * 0.18;
    if (pill && pillOn) pill.style.transform = `translate3d(${mx + 14}px, ${my + 16}px, 0)`;
    if (plate && plateOn) {
      const cw = Math.min(px + 28, window.innerWidth - 252);
      const ch = Math.max(54, Math.min(py - 90, window.innerHeight - 330));
      plate.style.transform = `translate3d(${cw}px, ${ch}px, 0)`;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  return { showPlateForWork, hidePlate };
}

/* --------------------------------------------------------------------------
   Unified 100dvh Darkroom Viewer (Works, Field Notes & UX Plates)
   -------------------------------------------------------------------------- */
function initDarkroomViewer() {
  const dlg = document.getElementById('darkroom-viewer');
  if (!dlg) return null;

  const vwImg = document.getElementById('viewer-img');
  const vwFolio = document.getElementById('viewer-folio');
  const vwTitle = document.getElementById('viewer-title');
  const vwClient = document.getElementById('vw-client');
  const vwDisc = document.getElementById('vw-discipline');
  const vwMedium = document.getElementById('vw-medium');
  const vwDim = document.getElementById('vw-dim');
  const vwTools = document.getElementById('vw-tools');
  const vwSpot = document.getElementById('vw-spot');
  const vwNote = document.getElementById('vw-note');
  const vwStage = document.getElementById('viewer-stage');
  const vwMain = dlg.querySelector('.viewer__main');
  const strip = document.getElementById('viewer-strip');

  const zoomBtn = document.getElementById('viewer-zoom-btn');
  const specsBtn = document.getElementById('viewer-specs-btn');
  const copyBtn = document.getElementById('viewer-copy-btn');
  const prevBtn = document.getElementById('viewer-prev-btn');
  const nextBtn = document.getElementById('viewer-next-btn');
  const closeBtn = document.getElementById('viewer-close-btn');

  let activeCollection = WORKS;
  let activeIndex = 0;
  let lastTrigger = null;

  function renderStrip() {
    if (!strip) return;
    strip.innerHTML = activeCollection.map((item, i) => `
      <button class="strip-thumb" type="button" data-strip-i="${i}" aria-label="Jump to ${item.folio}: ${item.title}" aria-current="${i === activeIndex ? 'true' : 'false'}">
        <img src="${item.sm || item.full}" alt="" loading="lazy">
        <span>${item.folio}</span>
      </button>
    `).join('');
  }

  function showAt(index, updateHash = false) {
    activeIndex = (index + activeCollection.length) % activeCollection.length;
    const item = activeCollection[activeIndex];
    if (!item) return;

    dlg.style.setProperty('--vw-rgb', item.safelight || '220, 42, 42');
    if (vwFolio) vwFolio.textContent = `${item.folio} / ${String(activeCollection.length).padStart(2, '0')}`;
    if (vwTitle) vwTitle.textContent = item.title;
    if (vwClient) vwClient.textContent = item.client || item.location || 'Studio Study';
    if (vwDisc) vwDisc.textContent = item.discipline || 'Field Notes & Light';
    if (vwMedium) vwMedium.textContent = item.medium || 'Uncropped Plate';
    if (vwDim) vwDim.textContent = `${item.dimensions || `${item.w}×${item.h} px`} (${item.ratio || 'Native'})`;
    if (vwTools) vwTools.textContent = item.tools || 'Digital Field Camera';
    if (vwSpot) {
      vwSpot.innerHTML = `<span class="spot-chip" style="display:inline-block;vertical-align:middle;margin-right:6px;background:${item.spotHex || '#dc262a'}"></span>${item.spotName || 'SPOT'} · ${item.spotHex || '#DC262A'}`;
    }
    if (vwNote) vwNote.textContent = item.note || item.caption || '';

    vwStage?.classList.remove('is-zoomed');
    zoomBtn?.setAttribute('aria-pressed', 'false');

    if (vwImg) {
      vwImg.src = item.full;
      if (item.sm) vwImg.srcset = buildSrcset(item);
      else vwImg.removeAttribute('srcset');
      vwImg.alt = item.title;
      vwImg.width = item.w || 1200;
      vwImg.height = item.h || 1400;
    }

    strip?.querySelectorAll('.strip-thumb').forEach((btn, i) => {
      btn.setAttribute('aria-current', String(i === activeIndex));
      if (i === activeIndex) btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    });

    if (updateHash && activeCollection === WORKS) {
      try { history.replaceState(null, '', `#${item.id}`); } catch {}
    }
  }

  function openCollectionItem(list, idOrIndex, trigger = null) {
    activeCollection = list && list.length ? list : WORKS;
    lastTrigger = trigger || document.activeElement;
    const idx = typeof idOrIndex === 'number'
      ? idOrIndex
      : Math.max(0, activeCollection.findIndex((x) => x.id === idOrIndex));
    activeIndex = idx;
    renderStrip();
    showAt(idx, activeCollection === WORKS);
    if (!dlg.open) {
      dlg.showModal();
      document.body.style.overflow = 'hidden';
      playClick(1080);
    }
  }

  function close() {
    if (dlg.open) dlg.close();
    document.body.style.overflow = '';
    if (location.hash && WORKS_BY_ID[location.hash.slice(1)]) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch {}
    }
    playClick(740);
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
  }

  strip?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-strip-i]');
    if (!btn) return;
    playClick(920);
    showAt(Number(btn.dataset.stripI), activeCollection === WORKS);
  });

  const toggleZoom = () => {
    const z = vwStage?.classList.toggle('is-zoomed');
    zoomBtn?.setAttribute('aria-pressed', String(Boolean(z)));
    playClick(880);
  };

  zoomBtn?.addEventListener('click', toggleZoom);
  vwStage?.addEventListener('click', (e) => {
    if (e.target === vwImg || e.target === vwStage) toggleZoom();
  });

  specsBtn?.addEventListener('click', () => {
    const hid = vwMain?.classList.toggle('specs-hidden');
    specsBtn.setAttribute('aria-pressed', String(!hid));
    playClick(820);
  });

  copyBtn?.addEventListener('click', async () => {
    const item = activeCollection[activeIndex];
    const url = `${location.origin}${location.pathname}#${item.id}`;
    try {
      await navigator.clipboard.writeText(url);
      copyBtn.textContent = 'COPIED';
      playClick(1320);
      setTimeout(() => { copyBtn.textContent = 'COPY LINK'; }, 1400);
    } catch {
      copyBtn.textContent = `#${item.id}`;
    }
  });

  prevBtn?.addEventListener('click', () => { playClick(840); showAt(activeIndex - 1, activeCollection === WORKS); });
  nextBtn?.addEventListener('click', () => { playClick(940); showAt(activeIndex + 1, activeCollection === WORKS); });
  closeBtn?.addEventListener('click', close);
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });

  document.addEventListener('keydown', (e) => {
    if (!dlg.open) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); showAt(activeIndex - 1, activeCollection === WORKS); }
    if (e.key === 'ArrowRight') { e.preventDefault(); showAt(activeIndex + 1, activeCollection === WORKS); }
    if (e.key.toLowerCase() === 'z') toggleZoom();
    if (e.key.toLowerCase() === 'i') specsBtn?.click();
  });

  return {
    openWork: (id, trigger) => openCollectionItem(WORKS, id, trigger),
    openField: (id, trigger) => openCollectionItem(FIELD_NOTES, id, trigger),
    openCustom: (item, trigger) => openCollectionItem([item], 0, trigger),
  };
}

/* --------------------------------------------------------------------------
   Interactive Hero Stage & 6-Plate Selector
   -------------------------------------------------------------------------- */
function initHeroStage(viewer) {
  const stage = document.getElementById('hero-stage');
  if (!stage) return;

  const img = document.getElementById('hero-plate-img');
  const webpSource = document.getElementById('hero-plate-webp');
  const spotLabel = document.getElementById('hero-spot-label');
  const folioEl = document.getElementById('hero-folio');
  const titleEl = document.getElementById('hero-title');
  const noteEl = document.getElementById('hero-note');
  const clientEl = document.getElementById('hero-dl-client');
  const ratioEl = document.getElementById('hero-dl-ratio');
  const toolsEl = document.getElementById('hero-dl-tools');
  const plateTopEl = document.getElementById('topbar-plate');
  const inspectBtn = document.getElementById('hero-inspect-btn');
  const easelBtn = document.getElementById('hero-easel-btn');
  const prevBtn = document.getElementById('hero-prev');
  const nextBtn = document.getElementById('hero-next');
  const selectors = document.querySelectorAll('[data-hero-select]');

  let currentId = HERO_IDS[0];

  function selectWork(id, silent = false) {
    const w = WORKS_BY_ID[id];
    if (!w) return;
    currentId = id;
    applySafelight(w);
    if (!silent) playClick(980);

    if (webpSource) {
      if (w.webpSrcset) {
        webpSource.srcset = w.webpSrcset;
        webpSource.media = 'all';
      } else {
        webpSource.removeAttribute('srcset');
        webpSource.media = 'not all';
      }
    }
    if (img) {
      img.src = w.hi || w.full;
      img.srcset = buildSrcset(w);
      img.alt = `${w.title} — ${w.medium}`;
      img.width = w.w;
      img.height = w.h;
    }
    if (spotLabel) spotLabel.textContent = `${w.spotName} · ${w.spotHex}`;
    if (folioEl) folioEl.textContent = `PLATE ${w.folio} / ${WORKS.length}`;
    if (titleEl) titleEl.textContent = w.title;
    if (noteEl) noteEl.textContent = w.note;
    if (clientEl) clientEl.textContent = w.client;
    if (ratioEl) ratioEl.textContent = `${w.ratio} (${w.w}×${w.h})`;
    if (toolsEl) toolsEl.textContent = w.tools;
    if (plateTopEl) plateTopEl.innerHTML = `<strong>PL. ${w.folio} / ${WORKS.length}</strong> — ${w.title}`;

    selectors.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.heroSelect === id)));
  }

  selectors.forEach((btn) => btn.addEventListener('click', () => selectWork(btn.dataset.heroSelect)));
  prevBtn?.addEventListener('click', () => {
    const idx = (HERO_IDS.indexOf(currentId) - 1 + HERO_IDS.length) % HERO_IDS.length;
    selectWork(HERO_IDS[idx]);
  });
  nextBtn?.addEventListener('click', () => {
    const idx = (HERO_IDS.indexOf(currentId) + 1) % HERO_IDS.length;
    selectWork(HERO_IDS[idx]);
  });

  inspectBtn?.addEventListener('click', () => viewer?.openWork(currentId, inspectBtn));
  easelBtn?.addEventListener('click', () => viewer?.openWork(currentId, easelBtn));
  selectWork(HERO_IDS[0], true);
}

/* --------------------------------------------------------------------------
   Exhibition Wall + Interactive Studio Light Table & Loupe Playground
   -------------------------------------------------------------------------- */
function initLightTable(viewer) {
  const wallView = document.getElementById('wall-view');
  const ltWrap = document.getElementById('light-table-wrap');
  const stage = document.getElementById('light-table-stage');
  const modeBtns = document.querySelectorAll('[data-wall-mode]');
  const tidyBtn = document.getElementById('lt-tidy-btn');
  const shuffleBtn = document.getElementById('lt-shuffle-btn');
  const loupeBtn = document.getElementById('lt-loupe-btn');
  if (!wallView || !ltWrap || !stage) return;

  let zTop = 10;
  let initialized = false;
  const deskItems = LIGHT_TABLE_IDS.map((id) => WORKS_BY_ID[id]).filter(Boolean);

  function renderDeskCards() {
    if (initialized) return;
    initialized = true;
    stage.innerHTML = deskItems.map((w, i) => `
      <div class="desk-card" data-desk-id="${w.id}" data-idx="${i}" tabindex="0" aria-label="Draggable studio print ${w.title}">
        <div class="desk-card__frame" data-loupe-box>
          <img src="${w.thumb}" alt="${w.title}" loading="lazy" width="${w.w}" height="${w.h}">
          <div class="desk-loupe" style="background-image:url('${w.full}');background-size:210% auto;"></div>
        </div>
        <div class="desk-card__foot">
          <span>${w.folio} · ${w.title.slice(0, 16)}</span>
          <button class="desk-card__inspect" type="button" data-desk-inspect="${w.id}">VIEW &#8599;</button>
        </div>
      </div>
    `).join('');

    stage.querySelectorAll('.desk-card').forEach((card) => {
      let dragging = false;
      let startX = 0, startY = 0, origL = 0, origT = 0;

      card.addEventListener('pointerdown', (e) => {
        if (e.target.closest('[data-desk-inspect]')) return;
        dragging = true;
        zTop += 1;
        card.style.zIndex = String(zTop);
        card.classList.add('is-dragging');
        card.setPointerCapture(e.pointerId);
        startX = e.clientX;
        startY = e.clientY;
        origL = parseFloat(card.style.left || '20');
        origT = parseFloat(card.style.top || '20');
        playClick(860, 0.014);
      });

      card.addEventListener('pointermove', (e) => {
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
        const maxL = Math.max(12, stage.clientWidth - card.offsetWidth - 12);
        const maxT = Math.max(12, stage.clientHeight - card.offsetHeight - 12);
        const nl = Math.max(8, Math.min(maxL, origL + (e.clientX - startX)));
        const nt = Math.max(8, Math.min(maxT, origT + (e.clientY - startY)));
        card.style.left = `${nl}px`;
        card.style.top = `${nt}px`;
      });

      const endDrag = () => {
        if (!dragging) return;
        dragging = false;
        card.classList.remove('is-dragging');
      };
      card.addEventListener('pointerup', endDrag);
      card.addEventListener('pointercancel', endDrag);
    });

    stage.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-desk-inspect]');
      if (!btn) return;
      viewer?.openWork(btn.dataset.deskInspect, btn);
    });
  }

  function layoutCards(scattered = true) {
    renderDeskCards();
    const cards = [...stage.querySelectorAll('.desk-card')];
    const sw = Math.max(300, stage.clientWidth - 36);
    const cw = cards[0]?.offsetWidth || 180;
    const cols = Math.max(2, Math.floor(sw / (cw + 18)));
    const rowH = 330;
    const rows = Math.ceil(cards.length / cols);
    stage.style.minHeight = `${Math.max(580, rows * rowH + 64)}px`;

    cards.forEach((c, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cellW = sw / cols;
      let left = 22 + col * cellW + (cellW - cw) * 0.4;
      let top = 26 + row * rowH;
      let rot = 0;
      if (scattered) {
        const jx = ((i * 37) % 28) - 14;
        const jy = ((i * 53) % 24) - 12;
        rot = (((i * 29) % 11) - 5) * 1.05;
        left = Math.max(20, Math.min(stage.clientWidth - cw - 20, left + jx));
        top = Math.max(18, top + jy);
      }
      c.style.left = `${Math.round(left)}px`;
      c.style.top = `${Math.round(top)}px`;
      c.style.transform = `rotate(${rot.toFixed(1)}deg)`;
      c.style.zIndex = String(i + 2);
    });
    zTop = cards.length + 4;
  }

  modeBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      const m = btn.dataset.wallMode;
      const isDesk = m === 'desk';
      modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.wallMode === m)));
      wallView.hidden = isDesk;
      ltWrap.hidden = !isDesk;
      playClick(isDesk ? 1120 : 900);
      if (isDesk) {
        requestAnimationFrame(() => layoutCards(true));
      }
    })
  );

  tidyBtn?.addEventListener('click', () => { playClick(1040); layoutCards(false); });
  shuffleBtn?.addEventListener('click', () => { playClick(920); layoutCards(true); });
  loupeBtn?.addEventListener('click', () => {
    const on = stage.classList.toggle('is-loupe');
    loupeBtn.setAttribute('aria-pressed', String(on));
    playClick(on ? 1240 : 780);
  });
}

/* --------------------------------------------------------------------------
   Draggable Kinetic Exhibition Reel
   -------------------------------------------------------------------------- */
function initKineticReel(viewer) {
  const reel = document.getElementById('exhibit-reel');
  if (!reel) return;
  const prev = document.getElementById('reel-prev');
  const next = document.getElementById('reel-next');

  let down = false, dragged = false, startX = 0, startScroll = 0, lastX = 0, skewTimer = 0;

  reel.addEventListener('pointerdown', (e) => {
    down = true;
    dragged = false;
    startX = lastX = e.clientX;
    startScroll = reel.scrollLeft;
    reel.classList.add('is-dragging');
  });

  window.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 5) dragged = true;
    reel.scrollLeft = startScroll - dx;
    const vx = Math.max(-4.5, Math.min(4.5, (lastX - e.clientX) * 0.16));
    lastX = e.clientX;
    reel.style.setProperty('--reel-skew', `${vx}deg`);
    clearTimeout(skewTimer);
    skewTimer = setTimeout(() => reel.style.setProperty('--reel-skew', '0deg'), 130);
  }, { passive: true });

  const end = () => {
    if (!down) return;
    down = false;
    reel.classList.remove('is-dragging');
    reel.style.setProperty('--reel-skew', '0deg');
  };
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);

  reel.addEventListener('click', (e) => {
    if (dragged) { e.preventDefault(); return; }
    const trigger = e.target.closest('[data-work-open]');
    if (!trigger) return;
    viewer?.openWork(trigger.dataset.workOpen, trigger);
  });

  prev?.addEventListener('click', () => { playClick(840); reel.scrollBy({ left: -360, behavior: 'smooth' }); });
  next?.addEventListener('click', () => { playClick(940); reel.scrollBy({ left: 360, behavior: 'smooth' }); });
}

/* --------------------------------------------------------------------------
   Interactive Drift Dynamic Island L1-L4 Simulator (Home & Case Studies)
   -------------------------------------------------------------------------- */
function initIslandSim() {
  const sims = document.querySelectorAll('[data-island-sim]');
  if (!sims.length) return;

  sims.forEach((sim) => {
    const btns = sim.querySelectorAll('[data-island-lvl]');
    const pill = sim.querySelector('[data-island-pill]');
    const badgeEl = sim.querySelector('[data-island-badge]');
    const titleEl = sim.querySelector('[data-island-title]');
    const pillsEl = sim.querySelector('[data-island-pills]');
    const readoutCode = sim.querySelector('[data-island-code]');
    const readoutBody = sim.querySelector('[data-island-body]');
    const screenImg = sim.querySelector('[data-island-screen]');

    const applyState = (lvl, silent = false) => {
      const st = ISLAND_STATES.find((s) => s.level === lvl) || ISLAND_STATES[0];
      if (!silent) playClick(1020);
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.islandLvl === st.level)));
      if (pill) pill.setAttribute('data-mode', st.pillMode);
      if (badgeEl) badgeEl.textContent = st.badge;
      if (titleEl) titleEl.textContent = st.title;
      if (pillsEl) {
        pillsEl.innerHTML = `<span class="dyn-island__pill">${st.actionLeft}</span><span class="dyn-island__pill dyn-island__pill--hi">${st.actionRight}</span>`;
      }
      if (readoutCode) readoutCode.textContent = st.code;
      if (readoutBody) readoutBody.textContent = st.body;
      if (screenImg) {
        const scr = DRIFT_SCREENS.find((x) => x.id === st.screenId);
        if (scr) { screenImg.src = scr.img; screenImg.alt = scr.label; }
      }
    };

    btns.forEach((b) => b.addEventListener('click', () => applyState(b.dataset.islandLvl)));
    applyState('L1', true);
  });
}

/* --------------------------------------------------------------------------
   Personal Studio Craft Credo Tabs + Ambient Video Loops + Field Index
   -------------------------------------------------------------------------- */
function initPersonalStudio(viewer) {
  const tabBtns = document.querySelectorAll('[data-credo-tab]');
  const hEl = document.getElementById('credo-heading');
  const bEl = document.getElementById('credo-body');

  tabBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      const item = CREDO_NOTES.find((c) => c.id === btn.dataset.credoTab);
      if (!item) return;
      playClick(960);
      tabBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      if (hEl) hEl.textContent = item.heading;
      if (bEl) bEl.textContent = item.body;
    })
  );

  // Ambient unchromed video reels with reduced-motion, Save-Data & viewport gating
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
                en.target.classList.add('is-playing');
                const badge = en.target.querySelector('.video-card__status');
                if (badge) badge.textContent = 'LOOPING · MUTED';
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
      if (!allowAutoplay && badge) {
        badge.textContent = 'CLICK TO PLAY';
      }

      v.addEventListener('playing', () => card.classList.add('is-playing'));
      v.addEventListener('timeupdate', () => {
        if (bar && v.duration) {
          bar.style.transform = `scaleX(${(v.currentTime / v.duration).toFixed(3)})`;
        }
      });

      card.querySelector('.video-card__box')?.addEventListener('click', () => {
        playClick(860);
        if (v.paused) {
          delete card.dataset.pausedManual;
          if (v.preload === 'none') v.preload = 'metadata';
          v.play().then(() => {
            card.classList.add('is-playing');
            if (badge) badge.textContent = 'LOOPING · MUTED';
          }).catch(() => {});
        } else {
          card.dataset.pausedManual = 'true';
          v.pause();
          card.classList.remove('is-playing');
          if (badge) badge.textContent = 'PAUSED · CLICK TO PLAY';
        }
      });

      io?.observe(card);
    });
  }

  // Himalayan Field Index Plates -> open Darkroom Viewer
  document.querySelectorAll('[data-field-id]').forEach((btn) =>
    btn.addEventListener('click', () => viewer?.openField(btn.dataset.fieldId, btn))
  );
}

/* --------------------------------------------------------------------------
   Case Studies Page Interactions (Drift Stepper & NX Bus WCAG Personas)
   -------------------------------------------------------------------------- */
function initCaseStudyInteractive(viewer) {
  // Drift 9-Screen Stepper
  const driftTabs = document.getElementById('drift-step-tabs');
  const driftImg = document.getElementById('drift-step-img');
  const driftTitle = document.getElementById('drift-step-title');
  const driftCap = document.getElementById('drift-step-cap');
  const driftPrev = document.getElementById('drift-step-prev');
  const driftNext = document.getElementById('drift-step-next');

  if (driftTabs && driftImg) {
    let idx = 0;
    driftTabs.innerHTML = DRIFT_SCREENS.map((s, i) => `
      <button class="cat-btn" type="button" data-dstep="${i}" aria-pressed="${i === 0}">${s.label}</button>
    `).join('');

    const showStep = (nextIdx, silent = false) => {
      idx = (nextIdx + DRIFT_SCREENS.length) % DRIFT_SCREENS.length;
      const s = DRIFT_SCREENS[idx];
      if (!silent) playClick(940);
      driftImg.src = s.img;
      driftImg.alt = `Drift iOS UI — ${s.label}`;
      if (driftTitle) driftTitle.textContent = s.label;
      if (driftCap) driftCap.textContent = s.caption;
      driftTabs.querySelectorAll('[data-dstep]').forEach((b, bi) => b.setAttribute('aria-pressed', String(bi === idx)));
    };

    driftTabs.addEventListener('click', (e) => {
      const b = e.target.closest('[data-dstep]');
      if (b) showStep(Number(b.dataset.dstep));
    });
    driftPrev?.addEventListener('click', () => showStep(idx - 1));
    driftNext?.addEventListener('click', () => showStep(idx + 1));
    showStep(0, true);
  }

  // NX Bus Persona & WCAG 2.2 Switcher
  const busTabs = document.getElementById('bus-persona-tabs');
  const busBadge = document.getElementById('bus-p-badge');
  const busQuote = document.getElementById('bus-p-quote');
  const busWcag = document.getElementById('bus-p-wcag');
  const busImg = document.getElementById('bus-wire-img');
  const busCap = document.getElementById('bus-wire-cap');
  const busWireBtns = document.querySelectorAll('[data-bus-wire]');

  if (busTabs && busImg) {
    busTabs.innerHTML = BUS_PERSONAS.map((p, i) => `
      <button class="cat-btn" type="button" data-p-id="${p.id}" aria-pressed="${i === 0}">${p.name}</button>
    `).join('');

    const showPersona = (id, silent = false) => {
      const p = BUS_PERSONAS.find((x) => x.id === id) || BUS_PERSONAS[0];
      if (!silent) playClick(980);
      busTabs.querySelectorAll('[data-p-id]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pId === p.id)));
      if (busBadge) busBadge.textContent = p.badge;
      if (busQuote) busQuote.textContent = p.quote;
      if (busWcag) busWcag.innerHTML = p.wcag.map((tag) => `<span class="wcag-chip">${tag}</span>`).join('');
      busImg.src = p.screenImg;
      busImg.alt = p.screenCaption;
      if (busCap) busCap.textContent = p.screenCaption;
      busWireBtns.forEach((wb) => wb.setAttribute('aria-pressed', String(wb.dataset.busWire === p.screenImg)));
    };

    busTabs.addEventListener('click', (e) => {
      const b = e.target.closest('[data-p-id]');
      if (b) showPersona(b.dataset.pId);
    });
    busWireBtns.forEach((wb) =>
      wb.addEventListener('click', () => {
        playClick(880);
        busImg.src = wb.dataset.busWire;
        if (busCap) busCap.textContent = wb.dataset.busCap || '';
        busWireBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === wb)));
      })
    );
    showPersona(BUS_PERSONAS[0].id, true);
  }

  // Click any UX plate to inspect large in viewer
  document.querySelectorAll('[data-ux-inspect]').forEach((btn) =>
    btn.addEventListener('click', () => {
      viewer?.openCustom({
        folio: btn.dataset.uxFolio || 'UX',
        title: btn.dataset.uxTitle || 'UX Artifact',
        client: 'BCU MSc UX Design',
        discipline: 'UX Research & Interface Architecture',
        medium: btn.dataset.uxMedium || 'Design Artifact',
        tools: 'Figma, Human-Centred Research',
        dimensions: 'High-Resolution Export',
        ratio: 'Native',
        full: btn.dataset.uxInspect,
        safelight: '10, 122, 255',
        spotHex: '#0A7AFF',
        spotName: 'BCU COBALT',
        note: btn.dataset.uxNote || '',
      }, btn);
    })
  );
}

/* --------------------------------------------------------------------------
   24-Work Filterable Catalog (Ledger & Sheet Modes)
   -------------------------------------------------------------------------- */
function initCatalog(viewer, cursor) {
  const list = document.getElementById('catalog-list');
  if (!list) return;

  const countEl = document.getElementById('catalog-count');
  const catBtns = document.querySelectorAll('[data-cat-btn]');
  const modeBtns = document.querySelectorAll('[data-mode-btn]');

  let activeCat = 'all';
  let activeMode = list.dataset.defaultMode || 'ledger';

  try {
    const saved = localStorage.getItem('sumit-catalog-mode');
    if (saved === 'ledger' || saved === 'sheet') activeMode = saved;
  } catch {}

  if (document.body.dataset.forceDefaultMode === '1') {
    activeMode = list.dataset.defaultMode || 'sheet';
  }

  function render() {
    const filtered = activeCat === 'all' ? WORKS : WORKS.filter((w) => w.cat === activeCat);
    list.setAttribute('data-mode', activeMode);
    if (countEl) countEl.textContent = `SHOWING ${String(filtered.length).padStart(2, '0')} OF ${WORKS.length}`;

    list.innerHTML = filtered.map((w) => `
      <li class="cat-row" data-cat-id="${w.id}" tabindex="0" role="button" aria-label="Open plate ${w.folio}: ${w.title}">
        <div class="cat-row__thumb">
          <img src="${w.thumb}" srcset="${buildSrcset(w)}" sizes="(max-width: 539px) 92vw, (max-width: 959px) 44vw, 31vw" alt="${w.title} — ${w.medium}" width="${w.w}" height="${w.h}" loading="lazy">
        </div>
        <span class="cat-row__folio">${w.folio}</span>
        <h3 class="cat-row__title">${w.title}</h3>
        <span class="cat-row__client">${w.client}</span>
        <span class="cat-row__disc">${w.discipline}</span>
        <span class="cat-row__ratio">${w.ratio}</span>
        <span class="cat-row__arrow" aria-hidden="true">&#8599;</span>
      </li>
    `).join('');

    catBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.catBtn === activeCat)));
    modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.modeBtn === activeMode)));
  }

  list.addEventListener('click', (e) => {
    const row = e.target.closest('.cat-row');
    if (!row) return;
    cursor?.hidePlate();
    viewer?.openWork(row.dataset.catId, row);
  });

  list.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const row = e.target.closest('.cat-row');
      if (row) { e.preventDefault(); viewer?.openWork(row.dataset.catId, row); }
    }
  });

  list.addEventListener('mouseover', (e) => {
    if (activeMode !== 'ledger') return;
    const row = e.target.closest('.cat-row');
    if (row) cursor?.showPlateForWork(WORKS_BY_ID[row.dataset.catId]);
  });

  list.addEventListener('mouseleave', () => cursor?.hidePlate());

  catBtns.forEach((b) => b.addEventListener('click', () => {
    activeCat = b.dataset.catBtn || 'all';
    playClick(980);
    render();
  }));

  modeBtns.forEach((b) => b.addEventListener('click', () => {
    activeMode = b.dataset.modeBtn || 'ledger';
    playClick(840);
    try { localStorage.setItem('sumit-catalog-mode', activeMode); } catch {}
    cursor?.hidePlate();
    render();
  }));

  render();
}

/* --------------------------------------------------------------------------
   Inline Commission Brief Drawer & Clipboard
   -------------------------------------------------------------------------- */
function initBriefDrawer() {
  const toggleBtn = document.getElementById('brief-toggle-btn');
  const drawer = document.getElementById('brief-drawer');
  const form = document.getElementById('brief-form');
  const copyMailBtn = document.getElementById('copy-mail-btn');

  const openDrawer = () => {
    if (!drawer) return;
    drawer.hidden = false;
    toggleBtn?.setAttribute('aria-expanded', 'true');
  };

  toggleBtn?.addEventListener('click', () => {
    if (!drawer) return;
    const nextHidden = !drawer.hidden;
    drawer.hidden = nextHidden;
    toggleBtn.setAttribute('aria-expanded', String(!nextHidden));
    playClick(920);
  });

  document.querySelectorAll('a[href="#contact"]').forEach((link) =>
    link.addEventListener('click', () => {
      openDrawer();
      setTimeout(() => document.getElementById('bf-name')?.focus({ preventScroll: true }), 120);
    })
  );
  if (location.hash === '#contact') openDrawer();

  copyMailBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(STUDIO.email);
      copyMailBtn.textContent = 'COPIED ADDRESS';
      playClick(1280);
      setTimeout(() => { copyMailBtn.textContent = 'COPY EMAIL'; }, 1600);
    } catch {}
  });

  const statusEl = document.getElementById('brief-status');

  const setFallbackStatus = (prefix, mailHref) => {
    if (!statusEl) return;
    statusEl.textContent = `${prefix} — `;
    const link = document.createElement('a');
    link.href = mailHref;
    link.textContent = 'open prefilled email draft';
    statusEl.appendChild(link);
    statusEl.appendChild(document.createTextNode(` or copy ${STUDIO.email}.`));
  };

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const submitBtn = form.querySelector('button[type="submit"]');
    const name = String(fd.get('name') || 'Client').trim();
    const email = String(fd.get('email') || '').trim();
    const scope = String(fd.get('scope') || 'Design Inquiry');
    const timeline = String(fd.get('timeline') || '');
    const notes = String(fd.get('notes') || '');

    const subj = encodeURIComponent(`[Portfolio Inquiry] ${scope} — ${name}`);
    const mailBody = encodeURIComponent(
      `Name / Studio: ${name}\nReply Email: ${email}\nDiscipline: ${scope}\nTimeline: ${timeline}\n\nBrief:\n${notes}`
    );
    const mailHref = `mailto:${STUDIO.email}?subject=${subj}&body=${mailBody}`;

    if (submitBtn) submitBtn.disabled = true;
    if (statusEl) statusEl.textContent = 'Sending inquiry...';

    try {
      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(fd).toString(),
      });
      if (res.ok) {
        playClick(1280);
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

/* --------------------------------------------------------------------------
   Plate Triggers, Static Work Opens & Deep-Link Hash
   -------------------------------------------------------------------------- */
function initWorkTriggers(viewer) {
  document.querySelectorAll('[data-plate-id]').forEach((card) => {
    const id = card.dataset.plateId;
    card.querySelector('button')?.addEventListener('click', () => viewer?.openWork(id, card));
    card.addEventListener('mouseenter', () => { if (WORKS_BY_ID[id]) applySafelight(WORKS_BY_ID[id]); });
  });

  if (location.hash) {
    const key = location.hash.slice(1);
    if (WORKS_BY_ID[key]) {
      setTimeout(() => viewer?.openWork(key), 60);
    } else if (FIELD_NOTES.some((f) => f.id === key)) {
      setTimeout(() => viewer?.openField(key), 60);
    }
  }
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  initSfxToggle();
  initSubstrate();
  initStudioClock();
  initScrollProgress();
  initReveals();
  initMenu();
  const cursor = initCursorEnhancements();
  const viewer = initDarkroomViewer();
  initHeroStage(viewer);
  initLightTable(viewer);
  initKineticReel(viewer);
  initIslandSim();
  initPersonalStudio(viewer);
  initCaseStudyInteractive(viewer);
  initCatalog(viewer, cursor);
  initBriefDrawer();
  initWorkTriggers(viewer);
});
