function initStudioClock() {
  const targets = [...document.querySelectorAll('[data-studio-clock]')];
  if (!targets.length) return;

  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kathmandu',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const render = () => {
    const label = ` · ${fmt.format(new Date())} NPT`;
    targets.forEach((el) => {
      if (el.textContent !== label) el.textContent = label;
    });
  };

  render();
  window.setInterval(render, 30000);
}

function initArchive() {
  const root = document.getElementById('archive-root');
  const filterButtons = [...document.querySelectorAll('[data-filter]')];
  const viewButtons = [...document.querySelectorAll('[data-view-btn]')];
  const groups = [...document.querySelectorAll('[data-group]')];
  const triggers = [...document.querySelectorAll('.work-trigger')];
  const countEl = document.getElementById('archive-count');
  const preview = document.getElementById('index-preview');
  const pvImg = document.getElementById('pv-img');
  const pvFolio = document.getElementById('pv-folio');
  const pvTitle = document.getElementById('pv-title');
  const pvSub = document.getElementById('pv-sub');

  const dialog = document.getElementById('lightbox');
  const stage = document.getElementById('lb-stage');
  const lbImg = document.getElementById('lb-img');
  const lbFolio = document.getElementById('lb-folio');
  const lbTitle = document.getElementById('lb-title');
  const lbClient = document.getElementById('lb-client');
  const lbDiscipline = document.getElementById('lb-discipline');
  const lbMedium = document.getElementById('lb-medium');
  const lbTools = document.getElementById('lb-tools');
  const lbNote = document.getElementById('lb-note');
  const zoomBtn = document.getElementById('lb-zoom');
  const copyBtn = document.getElementById('lb-copy');

  const totalCount = triggers.length;
  let activeCat = 'all';
  let current = -1;
  let zoom = 1;
  let tx = 0;
  let ty = 0;
  let dragStart = null;
  let swipeStart = null;

  const getVisibleTriggers = () =>
    triggers.filter((t) => !t.closest('[data-group]')?.hidden);

  function setPreview(trigger) {
    if (!preview || !trigger || !pvImg) return;
    const cardImg = trigger.querySelector('img');
    const src = trigger.dataset.thumb || cardImg?.getAttribute('src') || '';
    if (pvImg.getAttribute('src') !== src) {
      pvImg.src = src;
    }
    pvImg.alt = cardImg?.alt || trigger.dataset.title || '';
    if (pvFolio) pvFolio.textContent = `${trigger.dataset.folio || '01'} / ${String(totalCount).padStart(2, '0')}`;
    if (pvTitle) pvTitle.textContent = trigger.dataset.title || '';
    if (pvSub) pvSub.textContent = `${trigger.dataset.client || ''} · ${trigger.dataset.discipline || ''}`;
  }

  function applyFilter(cat, syncUrl = true) {
    activeCat = cat;
    filterButtons.forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.filter === cat))
    );
    groups.forEach((g) => {
      g.hidden = cat !== 'all' && g.dataset.group !== cat;
    });

    const visible = getVisibleTriggers();
    if (countEl) {
      countEl.textContent = `Showing ${visible.length} of ${totalCount}`;
    }
    if (visible.length) setPreview(visible[0]);

    if (syncUrl) {
      const url = new URL(location.href);
      if (cat === 'all') url.searchParams.delete('cat');
      else url.searchParams.set('cat', cat);
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    }
  }

  function applyView(view, persist = true) {
    if (!root) return;
    const safeView = view === 'index' ? 'index' : 'grid';
    root.dataset.view = safeView;
    viewButtons.forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.viewBtn === safeView))
    );
    if (preview) preview.hidden = safeView !== 'index';

    const visible = getVisibleTriggers();
    if (visible.length) setPreview(visible[0]);
    if (persist) {
      try {
        localStorage.setItem('sumit:archive-view', safeView);
      } catch {
        // Ignore storage restriction
      }
    }
  }

  function renderTransform() {
    if (!lbImg || !stage) return;
    lbImg.style.setProperty('--scale', String(zoom));
    lbImg.style.setProperty('--tx', `${tx}px`);
    lbImg.style.setProperty('--ty', `${ty}px`);
    stage.classList.toggle('is-zoomed', zoom > 1);
    if (zoomBtn) {
      zoomBtn.setAttribute('aria-pressed', String(zoom > 1));
      zoomBtn.textContent = zoom > 1 ? 'Zoom 1x' : 'Zoom 2x';
    }
  }

  function setZoom(nextZoom) {
    zoom = Math.max(1, Math.min(2, nextZoom));
    if (zoom === 1) {
      tx = 0;
      ty = 0;
    }
    renderTransform();
  }

  function preloadNeighbor(list, idx) {
    if (!list.length) return;
    [idx - 1, idx + 1].forEach((n) => {
      const target = list[(n + list.length) % list.length];
      if (target?.dataset.full) {
        const pre = new Image();
        pre.src = target.dataset.full;
      }
    });
  }

  function openAt(idx, syncHash = true) {
    const visible = getVisibleTriggers();
    if (!visible.length || !dialog || !lbImg) return;

    current = (idx + visible.length) % visible.length;
    const item = visible[current];
    const card = item.closest('.work-item');

    setZoom(1);
    lbImg.src = item.dataset.full || '';
    lbImg.alt = item.querySelector('img')?.alt || item.dataset.title || '';
    if (lbFolio) {
      const folio = item.dataset.folio || String(current + 1).padStart(2, '0');
      lbFolio.textContent = `${folio} / ${String(totalCount).padStart(2, '0')}`;
    }
    if (lbTitle) lbTitle.textContent = item.dataset.title || '';
    if (lbClient) lbClient.textContent = item.dataset.client || item.dataset.sub || '';
    if (lbDiscipline) lbDiscipline.textContent = item.dataset.discipline || '';
    if (lbMedium) lbMedium.textContent = item.dataset.medium || '';
    if (lbTools) lbTools.textContent = item.dataset.tools || '';
    if (lbNote) lbNote.textContent = item.dataset.note || '';

    if (copyBtn) copyBtn.textContent = 'Copy link';
    if (!dialog.open) dialog.showModal();
    if (syncHash && card?.id) {
      history.replaceState(null, '', `${location.pathname}${location.search}#${card.id}`);
    }
    preloadNeighbor(visible, current);
  }

  function closeLightbox() {
    if (!dialog?.open) return;
    dialog.close();
    setZoom(1);
    if (location.hash) {
      history.replaceState(null, '', `${location.pathname}${location.search}`);
    }
  }

  filterButtons.forEach((b) =>
    b.addEventListener('click', () => applyFilter(b.dataset.filter || 'all', true))
  );
  viewButtons.forEach((b) =>
    b.addEventListener('click', () => applyView(b.dataset.viewBtn || 'grid', true))
  );

  triggers.forEach((t) => {
    t.addEventListener('pointerenter', () => setPreview(t));
    t.addEventListener('focus', () => setPreview(t));
    t.addEventListener('click', () => {
      const visible = getVisibleTriggers();
      openAt(visible.indexOf(t), true);
    });
  });

  document.getElementById('lb-prev')?.addEventListener('click', () => openAt(current - 1));
  document.getElementById('lb-next')?.addEventListener('click', () => openAt(current + 1));
  document.getElementById('lb-close')?.addEventListener('click', closeLightbox);
  zoomBtn?.addEventListener('click', () => setZoom(zoom > 1 ? 1 : 2));

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      copyBtn.textContent = 'Copied';
      window.setTimeout(() => {
        copyBtn.textContent = 'Copy link';
      }, 1500);
    } catch {
      copyBtn.textContent = 'Copy URL above';
    }
  });

  dialog?.addEventListener('click', (e) => {
    if (e.target === dialog) closeLightbox();
  });
  dialog?.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeLightbox();
  });

  if (stage) {
    stage.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      if (zoom > 1) {
        dragStart = { x: e.clientX - tx, y: e.clientY - ty, moved: false };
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
      if (Math.hypot(dx - tx, dy - ty) > 4) dragStart.moved = true;
      const maxX = stage.clientWidth * 0.45;
      const maxY = stage.clientHeight * 0.45;
      tx = Math.max(-maxX, Math.min(maxX, dx));
      ty = Math.max(-maxY, Math.min(maxY, dy));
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
          openAt(dx < 0 ? current + 1 : current - 1);
          return;
        }
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8 && e.target === lbImg) {
          setZoom(2);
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
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;

    if (dialog?.open) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); openAt(current - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); openAt(current + 1); }
      else if (e.key === 'z' || e.key === 'Z') { e.preventDefault(); setZoom(zoom > 1 ? 1 : 2); }
      else if (e.key === '+' || e.key === '=') { e.preventDefault(); setZoom(2); }
      else if (e.key === '-' || e.key === '0') { e.preventDefault(); setZoom(1); }
      return;
    }

    if (e.key === 'g' || e.key === 'G') applyView('grid', true);
    else if (e.key === 'i' || e.key === 'I') applyView('index', true);
  });

  // Initial URL / localStorage hydration
  const params = new URLSearchParams(location.search);
  const startCat = params.get('cat');
  const startView = params.get('view') || (() => {
    try { return localStorage.getItem('sumit:archive-view'); } catch { return null; }
  })();

  applyView(startView === 'index' ? 'index' : 'grid', false);
  if (startCat && filterButtons.some((b) => b.dataset.filter === startCat)) {
    applyFilter(startCat, false);
  } else {
    applyFilter('all', false);
  }

  if (location.hash.length > 1) {
    const slug = location.hash.slice(1);
    const targetCard = document.getElementById(slug);
    const trigger = targetCard?.querySelector('.work-trigger');
    if (targetCard && trigger) {
      const cat = targetCard.dataset.cat;
      if (activeCat !== 'all' && activeCat !== cat) applyFilter('all', false);
      const visible = getVisibleTriggers();
      const idx = visible.indexOf(trigger);
      if (idx >= 0) openAt(idx, false);
    }
  }
}

initStudioClock();
initArchive();
