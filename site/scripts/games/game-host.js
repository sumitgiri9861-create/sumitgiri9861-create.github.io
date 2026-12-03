const GAME_STORAGE_KEY = 'sumit_storybook_missions_v1';

export function readCompletedMissions() {
  try {
    const raw = JSON.parse(localStorage.getItem(GAME_STORAGE_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function recordCompletedMission(missionKey) {
  const cur = new Set(readCompletedMissions());
  cur.add(missionKey);
  try {
    localStorage.setItem(GAME_STORAGE_KEY, JSON.stringify([...cur]));
  } catch {}
  window.dispatchEvent(new CustomEvent('portfolio-mission-update'));
  return cur.size;
}

function buildSceneSvg({ skyTop, skyBot, hillFar, hillNear, accent, rim }) {
  return `
    <div class="game-scene__layers" aria-hidden="true">
      <svg class="game-scene__layer" data-parallax="0.3" viewBox="0 0 800 320" preserveAspectRatio="none">
        <defs>
          <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${skyTop}"/>
            <stop offset="100%" stop-color="${skyBot}"/>
          </linearGradient>
        </defs>
        <rect width="800" height="320" fill="url(#gSky)"/>
        <circle cx="660" cy="68" r="34" fill="${rim}" opacity="0.88"/>
        <path d="M0 215 Q190 130 410 185 T800 165 L800 320 L0 320 Z" fill="${hillFar}" opacity="0.92"/>
      </svg>
      <svg class="game-scene__layer" data-parallax="0.9" viewBox="0 0 800 320" preserveAspectRatio="none">
        <path d="M0 250 Q230 205 480 238 T800 225 L800 320 L0 320 Z" fill="${hillNear}"/>
        <path d="M22 320 Q42 260 65 320 M140 320 Q160 252 178 320 M690 320 Q712 248 730 320" stroke="${accent}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.45"/>
      </svg>
    </div>
  `;
}

function buildCharBadgeSvg(name, shirtColor, skinColor, hairColor) {
  return `
    <div class="game-char-bob" style="display:flex;align-items:center;gap:8px;background:rgba(18,18,18,0.68);border:2px solid #fff;border-radius:14px;padding:6px 12px 6px 8px;">
      <svg width="36" height="40" viewBox="0 0 36 40" aria-hidden="true">
        <circle cx="18" cy="13" r="9" fill="${hairColor}"/>
        <circle cx="18" cy="14" r="7" fill="${skinColor}"/>
        <circle cx="15.5" cy="13.5" r="1.2" fill="#121212"/>
        <circle cx="20.5" cy="13.5" r="1.2" fill="#121212"/>
        <path d="M15.5 16.5 Q18 18.8 20.5 16.5" stroke="#121212" stroke-width="1.3" fill="none" stroke-linecap="round"/>
        <path d="M6 39 C7 27 29 27 30 39 Z" fill="${shirtColor}" stroke="#121212" stroke-width="1.5"/>
      </svg>
      <span style="font-size:13px;font-weight:700;color:#fff;">${name}</span>
    </div>
  `;
}

function ensureDialog() {
  let dlg = document.getElementById('game-dialog');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'game-dialog';
    dlg.className = 'game-dialog';
    dlg.setAttribute('aria-labelledby', 'game-dialog-title');
    dlg.innerHTML = `
      <div class="game-head">
        <div>
          <span class="mono" id="game-head-step" style="display:block;font-size:12px;opacity:0.85;">Story mini-game</span>
          <h2 class="game-head__title" id="game-dialog-title">Loading…</h2>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <button class="pill-btn pill-btn--ghost" type="button" id="game-skip-btn">Skip to insight</button>
          <button class="pill-btn pill-btn--dark" type="button" id="game-close-btn">Close (Esc)</button>
        </div>
      </div>
      <div class="game-body" id="game-body"></div>
    `;
    document.body.appendChild(dlg);
  }
  return dlg;
}

export async function launchGame(gameId, triggerEl, rootPrefix = '', preloadedGame = null) {
  let game = preloadedGame;
  if (!game) {
    const loaders = {
      'find-mum': () => import('./find-mum.js'),
      'which-way': () => import('./which-way.js'),
      'stop-scrolling': () => import('./stop-scrolling.js'),
      'catch-126': () => import('./catch-126.js'),
      'too-much-talking': () => import('./too-much-talking.js'),
      'match-palette': () => import('./match-palette.js'),
    };
    const loader = loaders[gameId];
    if (!loader) return;
    const mod = await loader();
    game = mod.default;
  }
  const dlg = ensureDialog();
  const titleEl = dlg.querySelector('#game-dialog-title');
  const stepEl = dlg.querySelector('#game-head-step');
  const bodyEl = dlg.querySelector('#game-body');
  const closeBtn = dlg.querySelector('#game-close-btn');
  const skipBtn = dlg.querySelector('#game-skip-btn');

  let missionIdx = -1; // -1 = intro, 0..2 = missions, 3 = closing
  const state = { errors: 0, energy: 100, notes: [] };

  const closeModal = () => {
    if (dlg.open) dlg.close();
    if (triggerEl && typeof triggerEl.focus === 'function') {
      triggerEl.focus({ preventScroll: true });
    }
  };

  closeBtn.onclick = closeModal;
  dlg.oncancel = (e) => { e.preventDefault(); closeModal(); };
  skipBtn.onclick = () => { missionIdx = 3; render(); };

  const sceneParallax = (e) => {
    if (document.documentElement.dataset.motion === 'reduce') return;
    const sc = bodyEl.querySelector('.game-scene');
    if (!sc) return;
    const r = sc.getBoundingClientRect();
    const dx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 12;
    const dy = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 10;
    sc.querySelectorAll('[data-parallax]').forEach((layer) => {
      const f = Number(layer.dataset.parallax || 0.5);
      layer.style.transform = `translate(${(-dx * f).toFixed(1)}px, ${(-dy * f).toFixed(1)}px)`;
    });
  };

  function render() {
    if (titleEl) titleEl.textContent = game.title;
    if (missionIdx === -1) {
      stepEl.textContent = `${game.project} · Intro`;
      skipBtn.hidden = false;
      bodyEl.innerHTML = `
        <div class="game-scene" aria-label="${game.sceneAlt}">
          ${buildSceneSvg(game.palette)}
          <div class="game-scene__chars">
            ${game.characters.map((c) => buildCharBadgeSvg(c.name, c.shirt, c.skin, c.hair)).join('')}
          </div>
          <div style="display:grid;gap:8px;position:relative;z-index:2;">
            ${game.intro.map((line) => `
              <div class="game-bubble">
                <span class="game-bubble__who">${line.who}</span>
                <span>${line.text}</span>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="game-foot">
          <span style="font-size:14px;color:var(--muted);">3 quick missions · ~45 seconds · keyboard ready</span>
          <button class="pill-btn pill-btn--dark" type="button" id="game-start-btn">Start Mission 1 &rarr;</button>
        </div>
      `;
      bodyEl.querySelector('#game-start-btn')?.addEventListener('click', () => {
        missionIdx = 0;
        render();
      });
    } else if (missionIdx >= 0 && missionIdx < game.missions.length) {
      const m = game.missions[missionIdx];
      stepEl.textContent = `Mission ${missionIdx + 1} of ${game.missions.length} · ${m.title}`;
      skipBtn.hidden = false;
      bodyEl.innerHTML = `
        <div class="game-scene" aria-label="${game.sceneAlt}">
          ${buildSceneSvg(game.palette)}
          <div class="game-bubble">
            <span class="game-bubble__who">${m.speaker || game.characters[0]?.name}</span>
            <span>${m.prompt}</span>
          </div>
        </div>
        <div class="game-mission-box" id="game-mission-stage"></div>
        <div class="game-foot">
          <span style="font-size:14px;color:var(--muted);" id="game-mission-hint">${m.helper || 'Pick an option below to play.'}</span>
          <button class="pill-btn" type="button" id="game-next-btn" hidden>
            ${missionIdx < game.missions.length - 1 ? `Mission ${missionIdx + 2} &rarr;` : 'See research insight &rarr;'}
          </button>
        </div>
      `;
      const stageEl = bodyEl.querySelector('#game-mission-stage');
      const nextBtn = bodyEl.querySelector('#game-next-btn');
      const hintEl = bodyEl.querySelector('#game-mission-hint');
      m.mount(stageEl, state, (msg) => {
        recordCompletedMission(`${game.id}:m${missionIdx + 1}`);
        if (hintEl && msg) hintEl.textContent = msg;
        if (nextBtn) {
          nextBtn.hidden = false;
          nextBtn.focus({ preventScroll: true });
        }
      });
      nextBtn?.addEventListener('click', () => {
        missionIdx += 1;
        render();
      });
    } else {
      stepEl.textContent = `${game.project} · Research insight`;
      skipBtn.hidden = true;
      bodyEl.innerHTML = `
        <div class="game-scene" aria-label="${game.sceneAlt}">
          ${buildSceneSvg(game.palette)}
          <div class="game-bubble">
            <span class="game-bubble__who">What we found</span>
            <strong style="display:block;font-size:17px;margin-bottom:4px;">${game.closing.headline}</strong>
            <span>${game.closing.body(state)}</span>
          </div>
        </div>
        <div class="game-foot">
          <button class="pill-btn" type="button" id="game-replay-btn">Play again</button>
          <a class="pill-btn pill-btn--dark" href="${rootPrefix}${game.caseUrl}">${game.closing.cta || 'Read full case study →'}</a>
        </div>
      `;
      bodyEl.querySelector('#game-replay-btn')?.addEventListener('click', () => {
        state.errors = 0;
        state.energy = 100;
        missionIdx = 0;
        render();
      });
    }
    bodyEl.querySelector('.game-scene')?.addEventListener('pointermove', sceneParallax);
  }

  render();
  if (!dlg.open) dlg.showModal();
  closeBtn.focus({ preventScroll: true });
}
