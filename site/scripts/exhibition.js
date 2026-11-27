import { WORKS, WORKS_BY_ID, STUDIO, buildSrcset } from './works-data.js';

const REDUCED_MOTION = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE_POINTER = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const HERO_IDS = [
  'the-runner',
  'valentines-rotary',
  'nepali-girl-bruise',
  'f1-leclerc',
  'suzuki-katana',
  'sanders-identity',
];

const REEL_IDS = [
  'f1-leclerc',
  'f1-hamilton',
  'suzuki-katana',
  'nike-zoomx',
  'feeling-lost',
  'beatles-beauty',
  'jcole-dreamer',
];

function setSafelight(work) {
  if (!work) return;
  document.documentElement.style.setProperty('--safelight-rgb', work.safelight);
  document.documentElement.style.setProperty('--spot-hex', work.spotHex);
}

/* ---------------- 1. Substrate Polarity Toggle (Darkroom / Paper) ---------------- */
function initSubstrateToggle() {
  const buttons = [...document.querySelectorAll('[data-substrate-toggle]')];
  const metaTheme = document.querySelector('meta[name="theme-color"]');

  const apply = (mode, persist = true) => {
    const safe = mode === 'paper' ? 'paper' : 'darkroom';
    document.documentElement.dataset.substrate = safe;
    if (metaTheme) metaTheme.content = safe === 'paper' ? '#f2efe9' : '#08080a';
    buttons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(safe === 'paper'));
      btn.textContent = safe === 'paper' ? 'DARKROOM' : 'PAPER PROOF';
    });
    if (persist) {
      try {
        localStorage.setItem('sumit:substrate', safe);
      } catch {
        // Ignore private browsing storage restriction
      }
    }
  };

  let saved = 'darkroom';
  try {
    saved = localStorage.getItem('sumit:substrate') || 'darkroom';
  } catch {
    saved = 'darkroom';
  }
  apply(saved, false);

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = document.documentElement.dataset.substrate === 'paper' ? 'darkroom' : 'paper';
      apply(next, true);
    });
  });
}

/* ---------------- 2. Live Bhaktapur NPT Studio Clock ---------------- */
function initLiveClock() {
  const nodes = [...document.querySelectorAll('[data-studio-clock]')];
  if (!nodes.length) return;

  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kathmandu',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const tick = () => {
    const label = `BKT ${fmt.format(new Date())} +05:45`;
    nodes.forEach((el) => {
      if (el.textContent !== label) el.textContent = label;
    });
  };

  tick();
  window.setInterval(tick, 1000);
}

/* ---------------- 3. Scroll Progress & Active Plate Telemetry ---------------- */
function initScrollTelemetry() {
  const bar = document.querySelector('.topbar');
  const plateHud = document.getElementById('topbar-plate');
  const plates = [...document.querySelectorAll('[data-plate-id]')];

  let ticking = false;
  const updateProgress = () => {
    ticking = false;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    if (bar) bar.style.setProperty('--scroll-progress', ratio.toFixed(4));
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateProgress);
      }
    },
    { passive: true }
  );
  updateProgress();

  if (plates.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((en) => en.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (!visible.length) return;
        const w = WORKS_BY_ID[visible[0].target.dataset.plateId];
        if (!w) return;
        if (plateHud) {
          plateHud.innerHTML = `<strong>PL. ${w.folio} / 29</strong> — ${w.title}`;
        }
        if (!document.querySelector('[data-safelight-hover]:hover')) {
          setSafelight(w);
        }
      },
      { threshold: [0.35, 0.65], rootMargin: '-12% 0px -25% 0px' }
    );
    plates.forEach((el) => io.observe(el));
  }
}

/* ---------------- 4. Monumental Full-Screen Menu Curtain ---------------- */
function initMenuOverlay() {
  const overlay = document.getElementById('menu-overlay');
  const openers = [...document.querySelectorAll('[data-menu-open]')];
  const closers = [...document.querySelectorAll('[data-menu-close]')];
  const links = [...document.querySelectorAll('.menu-link')];
  const pvImg = document.getElementById('menu-preview-img');
  const pvCap = document.getElementById('menu-preview-cap');
  if (!overlay) return;

  let lastFocus = null;

  const setOpen = (isOpen) => {
    overlay.classList.toggle('is-open', isOpen);
    overlay.setAttribute('aria-hidden', String(!isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
    openers.forEach((b) => b.setAttribute('aria-expanded', String(isOpen)));
    if (isOpen) {
      lastFocus = document.activeElement;
      const firstClose = overlay.querySelector('[data-menu-close]');
      if (firstClose) firstClose.focus({ preventScroll: true });
    } else if (lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus({ preventScroll: true });
    }
  };

  openers.forEach((b) => b.addEventListener('click', () => setOpen(true)));
  closers.forEach((b) => b.addEventListener('click', () => setOpen(false)));

  links.forEach((link) => {
    link.addEventListener('click', () => {
      if (link.getAttribute('href')?.startsWith('#')) setOpen(false);
    });
    const showPreview = () => {
      const w = WORKS_BY_ID[link.dataset.work];
      if (!w || !pvImg) return;
      pvImg.src = w.thumb;
      pvImg.alt = w.title;
      if (pvCap) pvCap.textContent = `PL. ${w.folio} — ${w.title}`;
    };
    link.addEventListener('pointerenter', showPreview);
    link.addEventListener('focus', showPreview);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
      setOpen(false);
    }
  });
}

/* ---------------- 5. Hero Darkroom Easel Stage ---------------- */
function initHeroEasel(openViewer) {
  const stageEl = document.getElementById('hero-stage');
  if (!stageEl) return;

  const easelImg = document.getElementById('hero-plate-img');
  const easelBtn = document.getElementById('hero-easel-btn');
  const inspectBtn = document.getElementById('hero-inspect-btn');
  const prevBtn = document.getElementById('hero-prev');
  const nextBtn = document.getElementById('hero-next');
  const folioEl = document.getElementById('hero-folio');
  const titleEl = document.getElementById('hero-title');
  const noteEl = document.getElementById('hero-note');
  const spotEl = document.getElementById('hero-spot-label');
  const clientEl = document.getElementById('hero-dl-client');
  const ratioEl = document.getElementById('hero-dl-ratio');
  const toolsEl = document.getElementById('hero-dl-tools');
  const selectors = [...document.querySelectorAll('[data-hero-select]')];

  const featured = HERO_IDS.map((id) => WORKS_BY_ID[id]).filter(Boolean);
  let activeIdx = 0;

  const setActive = (idx) => {
    activeIdx = (idx + featured.length) % featured.length;
    const w = featured[activeIdx];
    if (!w) return;

    setSafelight(w);
    if (easelImg) {
      easelImg.src = w.hi || w.thumb;
      easelImg.srcset = buildSrcset(w);
      easelImg.alt = `${w.title} — ${w.medium}`;
      easelImg.width = w.w;
      easelImg.height = w.h;
    }
    if (folioEl) folioEl.textContent = `PLATE ${w.folio} / 29`;
    if (titleEl) titleEl.textContent = w.title;
    if (noteEl) noteEl.textContent = w.note;
    if (spotEl) spotEl.textContent = `${w.spotName} · ${w.spotHex}`;
    if (clientEl) clientEl.textContent = w.client;
    if (ratioEl) ratioEl.textContent = `${w.ratio} (${w.w}×${w.h})`;
    if (toolsEl) toolsEl.textContent = w.tools;

    selectors.forEach((btn, i) => {
      btn.setAttribute('aria-pressed', String(i === activeIdx));
    });
  };

  selectors.forEach((btn, i) => {
    btn.addEventListener('click', () => setActive(i));
    btn.addEventListener('pointerenter', () => {
      if (FINE_POINTER()) setActive(i);
    });
  });

  prevBtn?.addEventListener('click', () => setActive(activeIdx - 1));
  nextBtn?.addEventListener('click', () => setActive(activeIdx + 1));

  const inspectActive = () => {
    const w = featured[activeIdx];
    if (w) openViewer(w.id);
  };
  easelBtn?.addEventListener('click', inspectActive);
  inspectBtn?.addEventListener('click', inspectActive);

  setActive(0);

  // Preload featured thumbs on idle for instant switching
  window.setTimeout(() => {
    featured.slice(1).forEach((w) => {
      const pre = new Image();
      pre.src = w.hi || w.thumb;
    });
  }, 600);
}

/* ---------------- 6. Asymmetric Exhibition Wall Binding ---------------- */
function initExhibitionWall(openViewer) {
  const buttons = [...document.querySelectorAll('[data-plate-id] .plate__trigger')];
  buttons.forEach((btn) => {
    const plate = btn.closest('[data-plate-id]');
    const id = plate?.dataset.plateId;
    const w = WORKS_BY_ID[id];
    if (!w) return;

    btn.addEventListener('click', () => openViewer(w.id));
    plate.addEventListener('pointerenter', () => {
      if (FINE_POINTER()) setSafelight(w);
    });
  });
}

/* ---------------- 7. Draggable Horizontal Exhibition Reel ---------------- */
function initHorizontalReel(openViewer) {
  const track = document.getElementById('exhibit-reel');
  if (!track) return;

  const slides = REEL_IDS.map((id) => WORKS_BY_ID[id]).filter(Boolean);
  track.innerHTML = '';

  const frag = document.createDocumentFragment();
  slides.forEach((w) => {
    const slide = document.createElement('div');
    slide.className = 'reel-slide';
    slide.dataset.safelightHover = w.id;
    slide.innerHTML = `
      <button class="reel-slide__btn" type="button" data-cursor="[ VIEW ]" aria-label="Inspect ${w.title}">
        <div class="reel-slide__frame">
          <img src="${w.thumb}" srcset="${buildSrcset(w)}" sizes="340px" alt="${w.title} — ${w.medium}" width="${w.w}" height="${w.h}" loading="lazy" decoding="async">
        </div>
      </button>
      <div class="reel-slide__meta">
        <span>PL. ${w.folio} · ${w.title}</span>
        <span>${w.ratio}</span>
      </div>
    `;
    const btn = slide.querySelector('.reel-slide__btn');
    slide.addEventListener('pointerenter', () => {
      if (FINE_POINTER()) setSafelight(w);
    });
    btn.addEventListener('click', () => {
      if (track.dataset.moved === '1') return;
      openViewer(w.id);
    });
    frag.appendChild(slide);
  });
  track.appendChild(frag);

  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;
  let moved = false;
  let lastX = 0;
  let vel = 0;

  track.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    isDown = true;
    moved = false;
    track.dataset.moved = '0';
    startX = e.clientX;
    lastX = e.clientX;
    scrollLeft = track.scrollLeft;
    track.classList.add('is-dragging');
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDown) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 6) {
      moved = true;
      track.dataset.moved = '1';
    }
    vel = e.clientX - lastX;
    lastX = e.clientX;
    track.scrollLeft = scrollLeft - dx * 1.15;
    if (!REDUCED_MOTION()) {
      const skew = Math.max(-2.2, Math.min(2.2, vel * 0.14));
      track.style.setProperty('--reel-skew', `${skew.toFixed(2)}deg`);
    }
  });

  const endDrag = () => {
    if (!isDown) return;
    isDown = false;
    track.classList.remove('is-dragging');
    track.style.setProperty('--reel-skew', '0deg');
    window.setTimeout(() => {
      track.dataset.moved = '0';
    }, 40);
  };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  document.getElementById('reel-prev')?.addEventListener('click', () => {
    track.scrollBy({ left: -380, behavior: REDUCED_MOTION() ? 'auto' : 'smooth' });
  });
  document.getElementById('reel-next')?.addEventListener('click', () => {
    track.scrollBy({ left: 380, behavior: REDUCED_MOTION() ? 'auto' : 'smooth' });
  });
}

/* ---------------- 8. 29-Work Catalog Index + Physics-Lerped Floating Plate ---------------- */
function initCatalogIndex(openViewer) {
  const list = document.getElementById('catalog-list');
  if (!list) return;

  const catButtons = [...document.querySelectorAll('[data-cat-btn]')];
  const modeButtons = [...document.querySelectorAll('[data-mode-btn]')];
  const countEl = document.getElementById('catalog-count');

  const cursorPlate = document.getElementById('cursor-plate');
  const plateStage = document.getElementById('cursor-plate-stage');
  const plateFolio = document.getElementById('cursor-plate-folio');
  const plateRatio = document.getElementById('cursor-plate-ratio');

  const plateImgs = new Map();
  if (plateStage) {
    WORKS.forEach((w) => {
      const img = document.createElement('img');
      img.src = w.thumb;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      plateStage.appendChild(img);
      plateImgs.set(w.id, img);
    });
  }

  list.innerHTML = '';
  const frag = document.createDocumentFragment();
  WORKS.forEach((w) => {
    const li = document.createElement('li');
    const isWide = w.w / w.h >= 1.25;
    li.className = `ledger-item${isWide ? ' is-wide' : ''}`;
    li.dataset.cat = w.cat;
    li.dataset.workId = w.id;
    li.dataset.safelightHover = w.id;
    li.innerHTML = `
      <button class="ledger-btn" type="button" data-cursor="[ VIEW ]">
        <span class="ledger-thumb">
          <img src="${w.thumb}" srcset="${buildSrcset(w)}" sizes="(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 440px" alt="${w.title}" width="${w.w}" height="${w.h}" loading="lazy" decoding="async">
        </span>
        <span class="ledger-folio">${w.folio}</span>
        <span class="ledger-title">${w.title}</span>
        <span class="ledger-client">${w.client}</span>
        <span class="ledger-medium">${w.medium}</span>
        <span class="ledger-ratio">${w.ratio}</span>
        <span class="ledger-arrow" aria-hidden="true">&#8599;</span>
      </button>
    `;
    const btn = li.querySelector('.ledger-btn');
    btn.addEventListener('click', () => openViewer(w.id, activeFilter));
    li.addEventListener('pointerenter', () => {
      if (FINE_POINTER()) setSafelight(w);
      showFloatingPlate(w);
    });
    btn.addEventListener('focus', () => showFloatingPlate(w));
    frag.appendChild(li);
  });
  list.appendChild(frag);

  let activeFilter = 'all';
  const items = [...list.querySelectorAll('.ledger-item')];

  const applyFilter = (cat, syncUrl = true) => {
    activeFilter = cat;
    let shown = 0;
    items.forEach((li) => {
      const match = cat === 'all' || li.dataset.cat === cat;
      li.hidden = !match;
      if (match) shown += 1;
    });
    catButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.catBtn === cat)));
    if (countEl) countEl.textContent = `SHOWING ${String(shown).padStart(2, '0')} OF ${WORKS.length}`;
    if (syncUrl) {
      const url = new URL(location.href);
      if (cat === 'all') url.searchParams.delete('cat');
      else url.searchParams.set('cat', cat);
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    }
  };

  const applyMode = (mode, persist = true) => {
    const safe = mode === 'sheet' ? 'sheet' : 'ledger';
    list.dataset.mode = safe;
    modeButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.modeBtn === safe)));
    if (safe !== 'ledger') hideFloatingPlate();
    if (persist) {
      try {
        localStorage.setItem('sumit:catalog-mode', safe);
      } catch {
        // Ignore storage restriction
      }
    }
  };

  // Physics-lerped Floating Cursor Plate (slept unless hovering ledger on fine pointer)
  let rafId = 0;
  let hovered = false;
  let tx = window.innerWidth * 0.65;
  let ty = window.innerHeight * 0.45;
  let cx = tx;
  let cy = ty;
  let tilt = 0;

  function tickPlate() {
    rafId = 0;
    if (!cursorPlate || !hovered || list.dataset.mode !== 'ledger') return;
    const dx = tx - cx;
    const dy = ty - cy;
    cx += dx * 0.15;
    cy += dy * 0.15;
    const targetTilt = REDUCED_MOTION() ? 0 : Math.max(-5.5, Math.min(5.5, dx * 0.08));
    tilt += (targetTilt - tilt) * 0.18;

    const wBox = cursorPlate.offsetWidth || 260;
    const hBox = cursorPlate.offsetHeight || 320;
    const px = Math.max(16, Math.min(window.innerWidth - wBox - 16, cx + 28));
    const py = Math.max(56, Math.min(window.innerHeight - hBox - 16, cy - hBox * 0.48));
    cursorPlate.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;

    if (Math.abs(dx) > 0.3 || Math.abs(dy) > 0.3 || Math.abs(tilt) > 0.08) {
      rafId = window.requestAnimationFrame(tickPlate);
    }
  }

  function showFloatingPlate(w) {
    if (!cursorPlate || !plateStage || !FINE_POINTER() || list.dataset.mode !== 'ledger') return;
    plateStage.style.aspectRatio = `${w.w} / ${w.h}`;
    plateImgs.forEach((img, id) => img.classList.toggle('is-current', id === w.id));
    if (plateFolio) plateFolio.textContent = `PL. ${w.folio}`;
    if (plateRatio) plateRatio.textContent = w.ratio;
    hovered = true;
    cursorPlate.classList.add('is-visible');
    if (!rafId) rafId = window.requestAnimationFrame(tickPlate);
  }

  function hideFloatingPlate() {
    hovered = false;
    cursorPlate?.classList.remove('is-visible');
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  list.addEventListener('pointerleave', hideFloatingPlate);
  list.addEventListener(
    'pointermove',
    (e) => {
      if (!FINE_POINTER() || list.dataset.mode !== 'ledger') return;
      tx = e.clientX;
      ty = e.clientY;
      if (hovered && !rafId) rafId = window.requestAnimationFrame(tickPlate);
    },
    { passive: true }
  );

  catButtons.forEach((b) => b.addEventListener('click', () => applyFilter(b.dataset.catBtn || 'all', true)));
  modeButtons.forEach((b) => b.addEventListener('click', () => applyMode(b.dataset.modeBtn || 'ledger', true)));

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    if (document.getElementById('darkroom-viewer')?.open) return;
    if (e.key === 'l' || e.key === 'L') applyMode('ledger', true);
    if (e.key === 's' || e.key === 'S') applyMode('sheet', true);
  });

  const params = new URLSearchParams(location.search);
  const startCat = params.get('cat');
  const defaultMode = list.dataset.defaultMode || 'ledger';
  let startMode = defaultMode;
  if (params.get('view') === 'sheet' || params.get('mode') === 'sheet') startMode = 'sheet';
  else if (params.get('view') === 'ledger' || params.get('mode') === 'ledger') startMode = 'ledger';
  else if (!document.body.dataset.forceDefaultMode) {
    try {
      startMode = localStorage.getItem('sumit:catalog-mode') || defaultMode;
    } catch {
      startMode = defaultMode;
    }
  }
  applyMode(startMode, false);

  if (startCat && catButtons.some((b) => b.dataset.catBtn === startCat)) {
    applyFilter(startCat, false);
  } else {
    applyFilter('all', false);
  }
}

/* ---------------- 9. 100dvh Darkroom Viewer + 35mm Contact-Sheet Filmstrip ---------------- */
function initDarkroomViewer() {
  const dialog = document.getElementById('darkroom-viewer');
  if (!dialog) return () => {};

  const stage = document.getElementById('viewer-stage');
  const img = document.getElementById('viewer-img');
  const folioEl = document.getElementById('viewer-folio');
  const titleEl = document.getElementById('viewer-title');
  const specsPanel = document.getElementById('viewer-specs');
  const specsBtn = document.getElementById('viewer-specs-btn');
  const zoomBtn = document.getElementById('viewer-zoom-btn');
  const copyBtn = document.getElementById('viewer-copy-btn');
  const stripEl = document.getElementById('viewer-strip');

  const dClient = document.getElementById('vw-client');
  const dDiscipline = document.getElementById('vw-discipline');
  const dMedium = document.getElementById('vw-medium');
  const dDim = document.getElementById('vw-dim');
  const dTools = document.getElementById('vw-tools');
  const dSpot = document.getElementById('vw-spot');
  const dNote = document.getElementById('vw-note');

  let activeList = [...WORKS];
  let idx = 0;
  let zoom = 1;
  let vx = 0;
  let vy = 0;
  let dragStart = null;
  let swipeStart = null;

  // Build 29-frame 35mm filmstrip
  const thumbBtns = new Map();
  if (stripEl) {
    stripEl.innerHTML = '';
    const frag = document.createDocumentFragment();
    WORKS.forEach((w) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'strip-thumb';
      btn.setAttribute('aria-label', `Plate ${w.folio}: ${w.title}`);
      btn.innerHTML = `<img src="${w.sm}" alt="" width="${w.w}" height="${w.h}" loading="lazy"><span>${w.folio}</span>`;
      btn.addEventListener('click', () => {
        activeList = [...WORKS];
        renderPlate(activeList.findIndex((x) => x.id === w.id));
      });
      thumbBtns.set(w.id, btn);
      frag.appendChild(btn);
    });
    stripEl.appendChild(frag);
  }

  function renderTransform() {
    if (!img || !stage) return;
    img.style.setProperty('--vscale', String(zoom));
    img.style.setProperty('--vx', `${vx}px`);
    img.style.setProperty('--vy', `${vy}px`);
    stage.classList.toggle('is-zoomed', zoom > 1);
    if (zoomBtn) {
      zoomBtn.setAttribute('aria-pressed', String(zoom > 1));
      zoomBtn.textContent = zoom > 1 ? 'ZOOM 1X' : 'ZOOM 2.2X';
    }
  }

  function setZoom(next) {
    zoom = Math.max(1, Math.min(2.2, next));
    if (zoom === 1) {
      vx = 0;
      vy = 0;
    }
    renderTransform();
  }

  function toggleSpecs(force) {
    if (!specsPanel || !specsBtn) return;
    const show = typeof force === 'boolean' ? force : specsPanel.hidden;
    specsPanel.hidden = !show;
    specsBtn.setAttribute('aria-pressed', String(show));
  }

  function renderPlate(nextIdx, syncHash = true) {
    if (!activeList.length || !img) return;
    idx = (nextIdx + activeList.length) % activeList.length;
    const w = activeList[idx];

    setZoom(1);
    dialog.style.setProperty('--viewer-rgb', w.safelight);
    dialog.style.setProperty('--spot-hex', w.spotHex);

    img.src = w.full;
    img.alt = `${w.title} — ${w.medium}`;
    if (folioEl) folioEl.textContent = `PL. ${w.folio} / 29`;
    if (titleEl) titleEl.textContent = w.title;
    if (dClient) dClient.textContent = w.client;
    if (dDiscipline) dDiscipline.textContent = w.discipline;
    if (dMedium) dMedium.textContent = w.medium;
    if (dDim) dDim.textContent = `${w.dimensions} (${w.ratio})`;
    if (dTools) dTools.textContent = w.tools;
    if (dSpot) dSpot.innerHTML = `<span class="spot-chip" style="--spot-hex:${w.spotHex};display:inline-block;vertical-align:middle;margin-right:8px;"></span>${w.spotName} · ${w.spotHex}`;
    if (dNote) dNote.textContent = w.note;
    if (copyBtn) copyBtn.textContent = 'COPY LINK';

    thumbBtns.forEach((btn, id) => {
      const current = id === w.id;
      btn.setAttribute('aria-current', current ? 'true' : 'false');
      if (current) {
        btn.scrollIntoView({ behavior: REDUCED_MOTION() ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
      }
    });

    if (syncHash) {
      history.replaceState(null, '', `${location.pathname}${location.search}#${w.id}`);
    }

    // Preload neighbors silently
    [idx - 1, idx + 1].forEach((n) => {
      const neighbor = activeList[(n + activeList.length) % activeList.length];
      if (neighbor) {
        const pre = new Image();
        pre.src = neighbor.full;
      }
    });
  }

  function openViewer(workId, cat = 'all', syncHash = true) {
    const pool = cat === 'all' ? WORKS : WORKS.filter((w) => w.cat === cat);
    activeList = pool.length ? pool : [...WORKS];
    let targetIdx = activeList.findIndex((w) => w.id === workId);
    if (targetIdx < 0) {
      activeList = [...WORKS];
      targetIdx = Math.max(0, activeList.findIndex((w) => w.id === workId));
    }
    if (!dialog.open) dialog.showModal();
    renderPlate(targetIdx, syncHash);
  }

  function closeViewer() {
    if (!dialog.open) return;
    dialog.close();
    setZoom(1);
    if (location.hash) {
      history.replaceState(null, '', `${location.pathname}${location.search}`);
    }
  }

  document.getElementById('viewer-prev-btn')?.addEventListener('click', () => renderPlate(idx - 1));
  document.getElementById('viewer-next-btn')?.addEventListener('click', () => renderPlate(idx + 1));
  document.getElementById('viewer-close-btn')?.addEventListener('click', closeViewer);
  zoomBtn?.addEventListener('click', () => setZoom(zoom > 1 ? 1 : 2.2));
  specsBtn?.addEventListener('click', () => toggleSpecs());

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      copyBtn.textContent = 'COPIED';
      window.setTimeout(() => {
        copyBtn.textContent = 'COPY LINK';
      }, 1500);
    } catch {
      copyBtn.textContent = 'COPY URL';
    }
  });

  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeViewer();
  });

  if (stage) {
    stage.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      if (zoom > 1) {
        dragStart = { x: e.clientX - vx, y: e.clientY - vy, moved: false };
        stage.classList.add('is-dragging');
        stage.setPointerCapture(e.pointerId);
      } else {
        swipeStart = { x: e.clientX, y: e.clientY };
      }
    });

    stage.addEventListener('pointermove', (e) => {
      if (!dragStart) return;
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      if (Math.hypot(dx - vx, dy - vy) > 4) dragStart.moved = true;
      const maxX = stage.clientWidth * 0.45;
      const maxY = stage.clientHeight * 0.45;
      vx = Math.max(-maxX, Math.min(maxX, dx));
      vy = Math.max(-maxY, Math.min(maxY, dy));
      renderTransform();
    });

    const endGesture = (e) => {
      if (dragStart) {
        const wasDrag = dragStart.moved;
        dragStart = null;
        stage.classList.remove('is-dragging');
        if (!wasDrag) setZoom(1);
        return;
      }
      if (swipeStart) {
        const dx = e.clientX - swipeStart.x;
        const dy = e.clientY - swipeStart.y;
        swipeStart = null;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          renderPlate(dx < 0 ? idx + 1 : idx - 1);
          return;
        }
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8 && e.target === img) {
          setZoom(2.2);
        }
      }
    };

    stage.addEventListener('pointerup', endGesture);
    stage.addEventListener('pointercancel', () => {
      dragStart = null;
      swipeStart = null;
      stage.classList.remove('is-dragging');
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!dialog.open || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); renderPlate(idx - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); renderPlate(idx + 1); }
    else if (e.key === 'Home') { e.preventDefault(); renderPlate(0); }
    else if (e.key === 'End') { e.preventDefault(); renderPlate(activeList.length - 1); }
    else if (e.key === 'z' || e.key === 'Z' || e.key === '+') { e.preventDefault(); setZoom(zoom > 1 ? 1 : 2.2); }
    else if (e.key === '-' || e.key === '0') { e.preventDefault(); setZoom(1); }
    else if (e.key === 'i' || e.key === 'I') { e.preventDefault(); toggleSpecs(); }
  });

  // Auto-open on matching #slug hash
  if (location.hash.length > 1) {
    const slug = location.hash.slice(1);
    if (WORKS_BY_ID[slug]) {
      openViewer(slug, 'all', false);
    }
  }

  return openViewer;
}

/* ---------------- 10. Editorial Colophon & Inline Brief Drawer ---------------- */
function initColophonContact() {
  const copyBtn = document.querySelector('[data-copy-email]');
  const briefToggle = document.querySelector('[data-toggle-brief]');
  const drawer = document.getElementById('brief-drawer');
  const form = document.getElementById('brief-form');
  const statusEl = document.getElementById('brief-status');
  const chips = [...document.querySelectorAll('.scope-chip')];

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(STUDIO.email);
      copyBtn.textContent = '[ COPIED ]';
      window.setTimeout(() => {
        copyBtn.textContent = '[ COPY EMAIL ]';
      }, 1800);
    } catch {
      copyBtn.textContent = STUDIO.email;
    }
  });

  briefToggle?.addEventListener('click', () => {
    if (!drawer) return;
    const opening = !drawer.classList.contains('is-open');
    drawer.classList.toggle('is-open', opening);
    drawer.setAttribute('aria-hidden', String(!opening));
    briefToggle.setAttribute('aria-expanded', String(opening));
    briefToggle.textContent = opening ? 'CLOSE BRIEF [ × ]' : 'START A BRIEF [ + ]';
  });

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const next = chip.getAttribute('aria-pressed') !== 'true';
      chip.setAttribute('aria-pressed', String(next));
    });
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('b-name')?.value.trim() || '';
    const sender = document.getElementById('b-email')?.value.trim() || '';
    const details = document.getElementById('b-details')?.value.trim() || '';
    const selected = chips
      .filter((c) => c.getAttribute('aria-pressed') === 'true')
      .map((c) => c.dataset.scope || c.textContent.trim());

    if (!name || !sender || !details) {
      if (statusEl) statusEl.textContent = 'Enter your name, email address, and brief summary.';
      return;
    }

    const subject = `Design Brief${selected.length ? ` — ${selected.join(', ')}` : ''} (${name})`;
    const body = `From: ${name} <${sender}>\nScopes: ${selected.join(', ') || 'General'}\n\n${details}`;
    if (statusEl) statusEl.textContent = 'Opening mail client with your formatted brief...';
    window.location.href = `mailto:${STUDIO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}

/* ---------------- 11. Tactile Lerp Cursor Pill (Fine Pointers Only) ---------------- */
function initCursorPill() {
  const pill = document.getElementById('cursor-pill');
  if (!pill || !FINE_POINTER() || REDUCED_MOTION()) return;

  let active = false;
  let raf = 0;
  let tx = -200;
  let ty = -200;
  let cx = -200;
  let cy = -200;

  const step = () => {
    raf = 0;
    if (!active) return;
    cx += (tx - cx) * 0.22;
    cy += (ty - cy) * 0.22;
    pill.style.transform = `translate3d(${(cx + 16).toFixed(1)}px, ${(cy + 16).toFixed(1)}px, 0)`;
    if (Math.abs(tx - cx) > 0.4 || Math.abs(ty - cy) > 0.4) {
      raf = window.requestAnimationFrame(step);
    }
  };

  document.addEventListener(
    'pointermove',
    (e) => {
      tx = e.clientX;
      ty = e.clientY;
      const target = e.target.closest?.('[data-cursor]');
      if (target && !document.getElementById('darkroom-viewer')?.open) {
        const label = target.dataset.cursor;
        if (pill.textContent !== label) pill.textContent = label;
        active = true;
        pill.classList.add('is-visible');
        if (!raf) raf = window.requestAnimationFrame(step);
      } else {
        active = false;
        pill.classList.remove('is-visible');
      }
    },
    { passive: true }
  );
}

/* ---------------- Bootstrap ---------------- */
initSubstrateToggle();
initLiveClock();
initScrollTelemetry();
initMenuOverlay();
const openViewer = initDarkroomViewer();
initHeroEasel(openViewer);
initExhibitionWall(openViewer);
initHorizontalReel(openViewer);
initCatalogIndex(openViewer);
initColophonContact();
initCursorPill();
