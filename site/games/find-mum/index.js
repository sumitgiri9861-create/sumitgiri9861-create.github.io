const STORAGE_KEY = 'sumit_find_mum_missions_v2';

export function readCompletedMissions() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveMission(num) {
  const cur = new Set(readCompletedMissions());
  cur.add(`find-mum-${num}`);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...cur]));
  } catch {}
  window.dispatchEvent(new CustomEvent('portfolio-mission-update'));
  return cur.size;
}

function ensureStylesheet(rootPrefix) {
  if (document.getElementById('find-mum-css')) return;
  const link = document.createElement('link');
  link.id = 'find-mum-css';
  link.rel = 'stylesheet';
  link.href = `${rootPrefix}games/find-mum/find-mum.css`;
  document.head.appendChild(link);
}

function charAvatar(name, accent) {
  return `
    <div class="fm-char-card">
      <svg width="34" height="36" viewBox="0 0 34 36" aria-hidden="true">
        <circle cx="17" cy="12" r="8" fill="#D9A27C"/>
        <circle cx="14.5" cy="11.5" r="1.2" fill="#0E0F12"/>
        <circle cx="19.5" cy="11.5" r="1.2" fill="#0E0F12"/>
        <path d="M14.5 14.5 Q17 16.5 19.5 14.5" stroke="#0E0F12" stroke-width="1.3" fill="none" stroke-linecap="round"/>
        <path d="M5 35 C6 24 28 24 29 35 Z" fill="${accent}"/>
      </svg>
      <span class="mono" style="color:#F2F1EC;">${name}</span>
    </div>
  `;
}

function backdropSvg() {
  return `
    <div class="fm-layers" aria-hidden="true">
      <svg class="fm-layer" viewBox="0 0 800 320" preserveAspectRatio="none">
        <defs>
          <linearGradient id="fmSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#131B26"/>
            <stop offset="100%" stop-color="#223247"/>
          </linearGradient>
        </defs>
        <rect width="800" height="320" fill="url(#fmSky)"/>
        <circle cx="670" cy="70" r="32" fill="#FFD23F" opacity="0.88"/>
        <path d="M0 225 Q210 155 430 198 T800 180 L800 320 L0 320 Z" fill="#1C293B"/>
        <path d="M0 265 Q240 225 490 252 T800 240 L800 320 L0 320 Z" fill="#121821"/>
      </svg>
    </div>
  `;
}

export function launchFindMum(triggerEl, rootPrefix = '') {
  ensureStylesheet(rootPrefix);

  let dlg = document.getElementById('game-dialog');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'game-dialog';
    dlg.className = 'fm-dialog';
    dlg.setAttribute('aria-labelledby', 'game-dialog-title');
    dlg.innerHTML = `
      <div class="fm-head">
        <div>
          <span class="mono" id="game-head-step" style="color:var(--sky);display:block;">Homescreen+</span>
          <h2 class="fm-head__title" id="game-dialog-title">FIND MUM</h2>
        </div>
        <div class="fm-head__controls">
          <button class="pill-btn pill-btn--ghost" type="button" id="fm-pause-btn" aria-pressed="false" hidden>Pause</button>
          <button class="pill-btn pill-btn--ghost" type="button" id="game-skip-btn">Skip to the insight</button>
          <button class="pill-btn pill-btn--sun" type="button" id="game-close-btn">Close (Esc)</button>
        </div>
      </div>
      <div class="fm-body" id="game-body"></div>
    `;
    document.body.appendChild(dlg);
  }

  const stepEl = dlg.querySelector('#game-head-step');
  const bodyEl = dlg.querySelector('#game-body');
  const pauseBtn = dlg.querySelector('#fm-pause-btn');
  const skipBtn = dlg.querySelector('#game-skip-btn');
  const closeBtn = dlg.querySelector('#game-close-btn');

  let mission = -1; // -1 intro, 0 m1, 1 m2, 2 m3, 3 closing
  let paused = false;
  let activeTimer = null;
  let missionStart = 0;
  let normalTimeMs = 0;
  let lockedTimeMs = 0;

  const clearTimers = () => {
    if (activeTimer) {
      clearInterval(activeTimer);
      activeTimer = null;
    }
  };

  const closeModal = () => {
    clearTimers();
    if (dlg.open) dlg.close();
    if (triggerEl && typeof triggerEl.focus === 'function') {
      triggerEl.focus({ preventScroll: true });
    }
  };

  closeBtn.onclick = closeModal;
  dlg.oncancel = (e) => { e.preventDefault(); closeModal(); };
  skipBtn.onclick = () => { clearTimers(); mission = 3; render(); };

  // Trap focus inside dialog
  dlg.onkeydown = (e) => {
    if (e.key !== 'Tab') return;
    const focusables = [...dlg.querySelectorAll('button:not([hidden]):not(:disabled), a[href], [tabindex]:not([tabindex="-1"])')];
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
  };

  // Arrow-key navigation inside 3x3 grids
  const attachGridKeys = (gridEl) => {
    gridEl.addEventListener('keydown', (e) => {
      const tiles = [...gridEl.querySelectorAll('.fm-tile')];
      const idx = tiles.indexOf(document.activeElement);
      if (idx === -1) return;
      let next = idx;
      if (e.key === 'ArrowRight') next = (idx + 1) % tiles.length;
      else if (e.key === 'ArrowLeft') next = (idx - 1 + tiles.length) % tiles.length;
      else if (e.key === 'ArrowDown') next = Math.min(tiles.length - 1, idx + 3);
      else if (e.key === 'ArrowUp') next = Math.max(0, idx - 3);
      else return;
      e.preventDefault();
      tiles[next]?.focus();
    });
  };

  pauseBtn.onclick = () => {
    paused = !paused;
    pauseBtn.setAttribute('aria-pressed', String(paused));
    pauseBtn.textContent = paused ? 'Resume' : 'Pause';
    const note = bodyEl.querySelector('#fm-live-note');
    if (note) note.textContent = paused ? 'Paused — take your time.' : 'Resumed.';
  };

  function render() {
    clearTimers();
    paused = false;
    pauseBtn.setAttribute('aria-pressed', 'false');
    pauseBtn.textContent = 'Pause';
    pauseBtn.hidden = mission < 0 || mission > 2;
    skipBtn.hidden = mission === 3;

    if (mission === -1) {
      stepEl.textContent = 'Homescreen+ · Intro';
      bodyEl.innerHTML = `
        <div class="fm-scene">
          ${backdropSvg()}
          <div class="fm-chars">
            ${charAvatar('Maya (Bristol)', '#6CC4FF')}
            ${charAvatar('Aisha (75)', '#FFD23F')}
          </div>
          <div class="fm-bubbles" aria-live="polite">
            <div class="fm-bubble"><span class="fm-bubble__who">Maya</span>“Mum, just tap my face on the tablet.”</div>
            <div class="fm-bubble fm-bubble--hand"><span class="fm-bubble__who">Aisha</span>“Where did everything go?”</div>
          </div>
        </div>
        <div class="game-foot">
          <span class="mono" style="color:var(--ink-2);">Arrow keys + Enter ready · No fail screens</span>
          <button class="pill-btn pill-btn--sun" type="button" id="fm-start-btn">Start Mission 1 &rarr;</button>
        </div>
      `;
      bodyEl.querySelector('#fm-start-btn')?.addEventListener('click', () => { mission = 0; render(); });
      return;
    }

    if (mission === 0) {
      stepEl.textContent = 'Mission 1 of 3 · Sunday call';
      missionStart = performance.now();
      let items = ['Settings', 'Clock', 'Weather', 'Maya — Video', 'Store', 'Notes', 'News', 'Music', 'Calendar'];
      const reduced = document.documentElement.dataset.motion === 'reduce';

      bodyEl.innerHTML = `
        <div class="fm-stage">
          <div class="fm-banner fm-banner--notice" id="fm-notice">${reduced ? 'Updating… (static layout under Reduced Motion)' : 'Normal launcher · family update may shift icons every ~4s'}</div>
          <div class="fm-grid-3x3" id="fm-grid" role="group" aria-label="Tablet launcher grid"></div>
          <p class="fm-live-note" id="fm-live-note" aria-live="polite">Task: Find Maya’s photo tile to start the Sunday video call.</p>
        </div>
      `;
      const grid = bodyEl.querySelector('#fm-grid');
      const live = bodyEl.querySelector('#fm-live-note');
      attachGridKeys(grid);

      const paintGrid = () => {
        grid.innerHTML = items.map((label) => `
          <button class="fm-tile" type="button" data-pick="${label}">
            <span>${label === 'Maya — Video' ? '👩🏽‍💻 Maya' : label}</span>
          </button>
        `).join('');
        grid.querySelectorAll('.fm-tile').forEach((btn) => {
          btn.onclick = () => {
            if (btn.dataset.pick === 'Maya — Video') {
              clearTimers();
              btn.classList.add('is-hit');
              normalTimeMs += performance.now() - missionStart;
              saveMission(1);
              live.textContent = 'Maya: “Found me! Now look what happens after the next update…”';
              setTimeout(() => { mission = 1; render(); }, 650);
            } else {
              btn.classList.add('is-miss');
              live.textContent = 'That opened another app — keep looking for Maya.';
            }
          };
        });
      };

      paintGrid();
      activeTimer = setInterval(() => {
        if (paused) return;
        const notice = bodyEl.querySelector('#fm-notice');
        if (reduced) {
          if (notice) notice.textContent = 'Updating…';
          return;
        }
        items = [...items.slice(2), items[0], items[1]];
        if (notice) notice.textContent = 'Family update applied — icons shifted positions.';
        paintGrid();
      }, 4000);
      return;
    }

    if (mission === 1) {
      stepEl.textContent = 'Mission 2 of 3 · Where are the photos?';
      missionStart = performance.now();
      let tiredness = 25;
      bodyEl.innerHTML = `
        <div class="fm-stage">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="mono">Aisha is getting tired</span>
            <span class="mono" id="fm-tire-num" style="color:var(--sun);">${tiredness}%</span>
          </div>
          <div class="fm-meter-track"><div class="fm-meter-fill" id="fm-tire-bar" style="width:${tiredness}%;"></div></div>
          <div class="fm-grid-3x3" id="fm-grid" role="group" aria-label="Updated tablet folders">
            <button class="fm-tile" type="button" data-pick="utils">Utilities</button>
            <button class="fm-tile" type="button" data-pick="cloud">Cloud Sync</button>
            <button class="fm-tile" type="button" data-pick="files">Downloads</button>
            <button class="fm-tile" type="button" data-pick="more">More Apps</button>
            <button class="fm-tile" type="button" data-pick="recent">Recent</button>
            <button class="fm-tile" type="button" data-pick="photos">Family Trip Photos</button>
          </div>
          <p class="fm-live-note" id="fm-live-note" aria-live="polite">An update hid Photos. Find the family-trip photo.</p>
        </div>
      `;
      const grid = bodyEl.querySelector('#fm-grid');
      const live = bodyEl.querySelector('#fm-live-note');
      const photosBtn = grid.querySelector('[data-pick="photos"]');
      attachGridKeys(grid);

      const bumpTiredness = (amt) => {
        tiredness = Math.min(100, tiredness + amt);
        bodyEl.querySelector('#fm-tire-num').textContent = `${tiredness}%`;
        bodyEl.querySelector('#fm-tire-bar').style.width = `${tiredness}%`;
        if (tiredness >= 100) {
          photosBtn.classList.add('fm-tile--blue');
          live.textContent = 'Maya: “It’s okay Mum, try the blue button.”';
        }
      };

      activeTimer = setInterval(() => {
        if (!paused && tiredness < 100) bumpTiredness(15);
      }, 1500);

      grid.querySelectorAll('.fm-tile').forEach((btn) => {
        btn.onclick = () => {
          if (btn.dataset.pick === 'photos') {
            clearTimers();
            btn.classList.add('is-hit');
            normalTimeMs += performance.now() - missionStart;
            saveMission(2);
            live.textContent = 'Found Family Trip! Next: try the Homescreen+ layout.';
            setTimeout(() => { mission = 2; render(); }, 650);
          } else {
            btn.classList.add('is-miss');
            bumpTiredness(25);
            if (tiredness < 100) live.textContent = 'Hidden inside updates — Maya is ready to help.';
          }
        };
      });
      return;
    }

    if (mission === 2) {
      stepEl.textContent = 'Mission 3 of 3 · Home again';
      missionStart = performance.now();
      let step = 0; // 0: call Maya, 1: find photos
      bodyEl.innerHTML = `
        <div class="fm-stage">
          <div class="fm-banner">Sunday 2:10pm · You are at HOME</div>
          <div class="fm-grid-3x3" id="fm-grid" role="group" aria-label="Homescreen+ locked grid">
            <button class="fm-tile fm-tile--blue" type="button" data-home="maya">👩🏽‍💻 Call Maya</button>
            <button class="fm-tile" type="button" data-home="photos">🖼 Family Trip</button>
            <button class="fm-tile" type="button" data-home="other">🎵 Radio</button>
            <button class="fm-tile" type="button" data-home="other">☀️ Weather</button>
            <button class="fm-tile" type="button" data-home="other">💊 Reminders</button>
            <button class="fm-tile" type="button" data-home="other">📖 Notes</button>
            <button class="fm-tile" type="button" data-home="other">📞 Family</button>
            <button class="fm-tile" type="button" data-home="other">📷 Camera</button>
            <button class="fm-tile" type="button" data-home="other">⚙️ Help</button>
            <button class="fm-tile is-home" type="button" data-home="home">🏠 HOME</button>
          </div>
          <p class="fm-live-note" id="fm-live-note" aria-live="polite">Step 1: Call Maya on the fixed grid.</p>
        </div>
      `;
      const grid = bodyEl.querySelector('#fm-grid');
      const live = bodyEl.querySelector('#fm-live-note');
      attachGridKeys(grid);

      grid.querySelectorAll('.fm-tile').forEach((btn) => {
        btn.onclick = () => {
          const kind = btn.dataset.home;
          if (step === 0 && kind === 'maya') {
            btn.classList.add('is-hit');
            step = 1;
            live.textContent = 'Called Maya! Step 2: Now tap Family Trip.';
          } else if (step === 1 && kind === 'photos') {
            btn.classList.add('is-hit');
            lockedTimeMs = performance.now() - missionStart;
            saveMission(3);
            setTimeout(() => { mission = 3; render(); }, 550);
          } else if (kind === 'home') {
            live.textContent = 'HOME keeps Aisha anchored so she never gets stranded.';
          }
        };
      });
      return;
    }

    // Closing Card
    stepEl.textContent = 'Homescreen+ · Design insight';
    const nSec = normalTimeMs ? `${(normalTimeMs / 1000).toFixed(1)}s` : 'slower + tiring';
    const lSec = lockedTimeMs ? `${(lockedTimeMs / 1000).toFixed(1)}s` : 'instant';
    bodyEl.innerHTML = `
      <div class="fm-stage">
        <span class="availability-pill">2nd place, BCU Dementia Design Challenge</span>
        <h3 style="margin:4px 0 0;font-family:var(--font-display);font-size:clamp(26px,3vw,36px);text-transform:uppercase;color:var(--sky);">
          Screens that keep changing confused the people we designed for. Homescreen+ never moves.
        </h3>
        <div class="fm-stats-row">
          <div class="fm-stat-card">
            <span class="mono" style="color:var(--ink-2);">Missions 1–2 (Standard launcher)</span>
            <strong style="display:block;font-size:22px;color:var(--ink);margin-top:4px;">${nSec}</strong>
          </div>
          <div class="fm-stat-card" style="border-color:var(--sun);">
            <span class="mono" style="color:var(--sun);">Mission 3 (Homescreen+ locked grid)</span>
            <strong style="display:block;font-size:22px;color:var(--sun);margin-top:4px;">${lSec}</strong>
          </div>
        </div>
        <div class="game-foot">
          <a class="pill-btn pill-btn--sky" href="${rootPrefix}case-studies/homescreen/">Read the case study &rarr;</a>
          <button class="pill-btn" type="button" id="fm-replay-btn">Play again</button>
        </div>
      </div>
    `;
    bodyEl.querySelector('#fm-replay-btn')?.addEventListener('click', () => {
      normalTimeMs = 0;
      lockedTimeMs = 0;
      mission = 0;
      render();
    });
  }

  render();
  if (!dlg.open) dlg.showModal();
  bodyEl.querySelector('button, a')?.focus();
}
