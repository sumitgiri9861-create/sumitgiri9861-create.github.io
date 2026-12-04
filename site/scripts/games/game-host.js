// Shared host for the portfolio mini-games: dialog shell, cartoon art kit,
// speech bubbles, mission flow. Games are plain objects (see find-mum.js).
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

export const isStill = () => {
  const m = document.documentElement.dataset.motion;
  if (m === 'reduce') return true;
  if (m === 'full') return false;
  return !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* ---------------- Cartoon art kit (inline SVG strings) ---------------- */
const INK = '#3a2a20';
const HAIR = {
  bun: '<path d="M23 76Q20 34 60 32Q100 34 97 76Q92 54 60 52Q30 54 23 76Z"/><circle cx="60" cy="30" r="13"/>',
  short: '<path d="M24 72Q22 34 60 33Q98 34 96 72Q88 50 66 52Q44 44 24 72Z"/>',
  long: '<path d="M60 54Q34 54 28 82L26 76Q22 32 60 31Q98 32 94 76L92 82Q86 54 60 54Z"/>',
  curly: '<g><circle cx="34" cy="54" r="13"/><circle cx="50" cy="40" r="14"/><circle cx="70" cy="40" r="14"/><circle cx="86" cy="54" r="13"/><circle cx="60" cy="36" r="12"/></g>',
  bob: '<path d="M22 92Q16 34 60 32Q104 34 98 92L88 92Q90 58 60 54Q32 56 32 92Z"/>',
};
const BACK_HAIR = {
  long: '<path d="M24 70Q22 130 30 146L90 146Q98 130 96 70Z"/>',
};

// A soft, rounded cartoon person. viewBox 0 0 120 220.
export function person(o = {}) {
  const {
    skin = '#e8b48f', hair = '#3b2a22', hairStyle = 'short', top = '#d9694a', bottom = '#4b5a78',
    glasses = false, earbuds = false, pose = 'stand', chair = false, shoes = '#3a2a20', scarf = '',
  } = o;
  const sit = pose === 'sit' || chair;
  const wheel = chair
    ? `<g class="gm-wheel"><circle cx="58" cy="170" r="44" fill="#2f3b4c"/><circle cx="58" cy="170" r="36" fill="#cfd8e3"/><circle cx="58" cy="170" r="31" fill="none" stroke="#2f3b4c" stroke-width="3"/>
       <path d="M58 139V201M27 170H89M36 148L80 192M80 148L36 192" stroke="#2f3b4c" stroke-width="2.5"/><circle cx="58" cy="170" r="6" fill="#2f3b4c"/></g>
       <path d="M28 120V160H96" stroke="#2f3b4c" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="104" cy="208" r="9" fill="#2f3b4c"/><path d="M96 160L104 200" stroke="#2f3b4c" stroke-width="6" stroke-linecap="round"/>`
    : '';
  const legs = sit
    ? `<rect x="36" y="150" width="54" height="26" rx="13" fill="${bottom}"/><rect x="66" y="166" width="14" height="38" rx="7" fill="${bottom}"/><rect x="80" y="166" width="14" height="38" rx="7" fill="${bottom}" opacity=".85"/>
       <ellipse cx="76" cy="206" rx="11" ry="6" fill="${shoes}"/><ellipse cx="90" cy="206" rx="11" ry="6" fill="${shoes}"/>`
    : `<rect x="44" y="164" width="14" height="44" rx="7" fill="${bottom}"/><rect x="62" y="164" width="14" height="44" rx="7" fill="${bottom}"/>
       <ellipse cx="49" cy="210" rx="11" ry="6" fill="${shoes}"/><ellipse cx="72" cy="210" rx="11" ry="6" fill="${shoes}"/>`;
  return `<svg viewBox="0 0 120 220" aria-hidden="true" focusable="false" class="gm-person">
    ${sit ? '' : '<ellipse class="gm-shadow" cx="60" cy="214" rx="36" ry="5" fill="rgba(40,25,15,.18)"/>'}
    ${wheel}${legs}
    <g class="gm-bob">
      <g fill="${hair}">${BACK_HAIR[hairStyle] || ''}</g>
      <path d="M30 172Q26 118 60 110Q94 118 90 172Q60 180 30 172Z" fill="${top}"/>
      <path d="M36 124Q22 140 30 162M84 124Q98 140 90 162" stroke="${top}" stroke-width="13" fill="none" stroke-linecap="round"/>
      <circle cx="31" cy="164" r="7" fill="${skin}"/><circle cx="89" cy="164" r="7" fill="${skin}"/>
      ${scarf ? `<path d="M40 112Q60 124 80 112L82 120Q60 134 38 120Z" fill="${scarf}"/>` : ''}
      <rect x="52" y="100" width="16" height="14" rx="6" fill="${skin}"/>
      <circle cx="25" cy="80" r="7" fill="${skin}"/><circle cx="95" cy="80" r="7" fill="${skin}"/>
      <circle cx="60" cy="74" r="36" fill="${skin}"/>
      <g fill="${hair}">${HAIR[hairStyle] || HAIR.short}</g>
      <ellipse cx="41" cy="90" rx="6.5" ry="3.8" fill="#ee8f7c" opacity=".55"/><ellipse cx="79" cy="90" rx="6.5" ry="3.8" fill="#ee8f7c" opacity=".55"/>
      <g class="gm-eyes f-open" fill="${INK}"><ellipse cx="47" cy="79" rx="3.8" ry="4.8"/><ellipse cx="73" cy="79" rx="3.8" ry="4.8"/><circle cx="48.4" cy="77.4" r="1.3" fill="#fff"/><circle cx="74.4" cy="77.4" r="1.3" fill="#fff"/></g>
      <g stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round">
        <path class="f f-closed" d="M42 80Q47 84 52 80M68 80Q73 84 78 80"/>
        <path class="f f-worried" d="M41 68L51 65M79 68L69 65"/>
        <path class="f f-happy" d="M50 94Q60 105 70 94"/>
        <path class="f f-calm" d="M53 95Q60 100 67 95"/>
        <path class="f f-worried" d="M52 99Q60 93 68 99"/>
        <path class="f f-sleepy" d="M55 97Q60 99 65 97"/>
      </g>
      ${glasses ? `<g stroke="${INK}" stroke-width="2.2" fill="rgba(255,255,255,.18)"><circle cx="47" cy="79" r="9"/><circle cx="73" cy="79" r="9"/><path d="M56 79H64" fill="none"/></g>` : ''}
      ${earbuds ? '<circle cx="25" cy="82" r="4" fill="#fff" stroke="#8a8f99"/><circle cx="95" cy="82" r="4" fill="#fff" stroke="#8a8f99"/>' : ''}
    </g>
  </svg>`;
}

// Head-and-shoulders crop of person(), for photo tiles and call screens.
export const portrait = (o) => person({ ...o, pose: 'stand', chair: false }).replace('viewBox="0 0 120 220"', 'viewBox="14 22 92 100"').replace('class="gm-person"', 'class="gm-person gm-portrait" data-face="happy"');

export const art = {
  cloud: (x, y, s = 1, o = 0.9) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity="${o}"><ellipse cx="0" cy="10" rx="46" ry="16"/><circle cx="-16" cy="2" r="18"/><circle cx="12" cy="-4" r="22"/></g>`,
  tree: (x, y, s = 1, leaf = '#6f9e5c', dark = '#4f7d46') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="-6" width="10" height="40" rx="4" fill="#7a5640"/><circle cx="0" cy="-26" r="30" fill="${dark}"/><circle cx="-12" cy="-34" r="22" fill="${leaf}"/><circle cx="14" cy="-20" r="18" fill="${leaf}"/></g>`,
  stars: (pts) => pts.map(([x, y, r]) => `<circle class="gm-twinkle" cx="${x}" cy="${y}" r="${r || 2}" fill="#fff6d8"/>`).join(''),
  sky: (id, a, b) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="450" fill="url(#${id})"/>`,
};
const svgWrap = (inner) => `<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">${inner}</svg>`;

// Default backdrop for games that don't paint their own scene.
function defaultScene(p = {}) {
  const { skyTop = '#ffd9a8', skyBot = '#ffeccc', hillFar = '#9cc59a', hillNear = '#6fa56b' } = p;
  return svgWrap(`${art.sky('gmSkyD', skyTop, skyBot)}<circle cx="640" cy="90" r="42" fill="#fff2b8"/>
    ${art.cloud(170, 80, 1)}${art.cloud(470, 60, 0.7, 0.8)}
    <path d="M0 300Q200 220 420 280T800 250V450H0Z" fill="${hillFar}"/>${art.tree(690, 300, 0.9)}${art.tree(90, 320, 0.7)}
    <path d="M0 360Q240 320 480 350T800 340V450H0Z" fill="${hillNear}"/>`);
}

/* ---------------- Dialog shell ---------------- */
function ensureStylesheet(rootPrefix) {
  const existing = document.getElementById('games-css');
  if (existing) return existing._ready || Promise.resolve();
  const link = document.createElement('link');
  link.id = 'games-css';
  link.rel = 'stylesheet';
  link.href = `${rootPrefix}styles/games.css`;
  link._ready = new Promise((res) => {
    link.onload = res;
    link.onerror = res;
    setTimeout(res, 2500);
  });
  document.head.appendChild(link);
  return link._ready;
}

function ensureDialog() {
  let dlg = document.getElementById('game-dialog');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'game-dialog';
    dlg.className = 'game-dialog gm';
    dlg.setAttribute('aria-labelledby', 'game-dialog-title');
    dlg.innerHTML = `
      <header class="gm-head">
        <div class="gm-head__text">
          <p class="gm-step" id="game-head-step">Mini-game</p>
          <h2 class="gm-title" id="game-dialog-title">Loading</h2>
        </div>
        <div class="gm-head__actions">
          <button class="gm-btn gm-btn--quiet" type="button" id="game-skip-btn">Skip to insight</button>
          <button class="gm-btn gm-btn--close" type="button" id="game-close-btn" aria-label="Close game (Esc)"><span aria-hidden="true">&#x2715;</span><span class="gm-hide-sm">Close</span></button>
        </div>
      </header>
      <div class="gm-body" id="game-body">
        <div class="gm-card">
          <p class="gm-card__kicker" id="gm-kicker"></p>
          <p class="gm-card__prompt" id="gm-prompt" tabindex="-1"></p>
        </div>
        <section class="gm-stage" id="gm-stage" aria-label="Game scene">
          <p class="sr-only" id="gm-alt"></p>
          <div class="gm-bg" aria-hidden="true"></div>
          <div class="gm-cast" aria-hidden="true"></div>
          <div class="gm-play" id="gm-play"></div>
          <div class="gm-bubbles" aria-hidden="true"></div>
        </section>
        <div class="gm-controls" id="gm-controls"></div>
        <div class="gm-foot">
          <ol class="gm-dots" aria-hidden="true"></ol>
          <p class="gm-status" id="gm-status" aria-live="polite"></p>
          <div class="gm-foot__actions" id="gm-foot-actions"></div>
        </div>
      </div>
      <p class="sr-only" id="gm-live" aria-live="polite"></p>`;
    document.body.appendChild(dlg);
  }
  return dlg;
}

let teardown = null;

export async function launchGame(gameId, triggerEl, rootPrefix = '', preloadedGame = null) {
  let game = preloadedGame;
  if (!game) {
    const mod = await import(`./${gameId}.js`);
    game = mod.default;
  }
  await ensureStylesheet(rootPrefix);
  if (teardown) teardown();
  const dlg = ensureDialog();
  const $ = (s) => dlg.querySelector(s);
  const titleEl = $('#game-dialog-title');
  const stepEl = $('#game-head-step');
  const kicker = $('#gm-kicker');
  const prompt = $('#gm-prompt');
  const stage = $('#gm-stage');
  const bg = stage.querySelector('.gm-bg');
  const castEl = stage.querySelector('.gm-cast');
  const play = $('#gm-play');
  const bubbles = stage.querySelector('.gm-bubbles');
  const controls = $('#gm-controls');
  const statusEl = $('#gm-status');
  const footActions = $('#gm-foot-actions');
  const dots = $('.gm-dots');
  const live = $('#gm-live');
  const closeBtn = $('#game-close-btn');
  const skipBtn = $('#game-skip-btn');

  dlg.dataset.game = game.id;
  titleEl.textContent = game.title;
  $('#gm-alt').textContent = game.sceneAlt || '';

  let step = -1; // -1 intro, 0..n-1 missions, n closing
  let phase = null;
  let timers = [];
  const state = { errors: 0, energy: 100, notes: [], data: {} };
  const total = game.missions.length;

  const clearTimers = () => {
    timers.forEach((t) => (t.i ? clearInterval(t.id) : clearTimeout(t.id)));
    timers = [];
  };
  const after = (ms, fn) => { const id = setTimeout(fn, ms); timers.push({ id }); return id; };
  const every = (ms, fn) => { const id = setInterval(fn, ms); timers.push({ id, i: 1 }); return id; };

  const speakers = game.speakers || {};
  function hush() {
    bubbles.querySelectorAll('.gm-bubble:not(.is-out)').forEach((b) => {
      if (isStill()) return b.remove();
      b.classList.remove('is-in');
      b.classList.add('is-out');
      const kill = () => b.remove();
      b.addEventListener('animationend', kill, { once: true });
      setTimeout(kill, 400);
    });
  }
  function say(who, text, opts = {}) {
    hush();
    const sp = speakers[who] || { name: who, note: true };
    const b = document.createElement('div');
    b.className = `gm-bubble${sp.note ? ' gm-bubble--note' : ''}${sp.side === 'right' ? ' gm-bubble--r' : ''}${opts.thought ? ' gm-bubble--think' : ''}`;
    const vars = ['x', 'y', 'w', 'nx', 'ny', 'nw', 'tail', 'ntail'].filter((k) => sp[k]).map((k) => `--b${k}:${sp[k]}`).join(';');
    if (vars) b.setAttribute('style', vars);
    b.innerHTML = `${sp.name && !sp.note ? `<span class="gm-bubble__who">${esc(sp.name)}</span>` : ''}<span>${esc(text)}</span>`;
    if (!isStill()) b.classList.add('is-in');
    bubbles.appendChild(b);
    live.textContent = opts.sr || `${sp.name ? `${sp.name}: ` : ''}${text}`;
    return b;
  }
  const actor = (id) => castEl.querySelector(`[data-actor="${id}"]`);
  const face = (id, f) => { const a = actor(id); if (a) a.dataset.face = f; };
  const status = (msg) => { statusEl.textContent = msg || ''; };
  const anim = (el, frames, opts) => {
    if (!el || isStill() || !el.animate) return null;
    return el.animate(frames, { duration: 380, easing: 'cubic-bezier(.34,1.56,.64,1)', ...opts });
  };

  function setPhase(p) {
    if (p === phase) return;
    phase = p;
    const s = game.stage ? game.stage(p) : {
      bg: defaultScene(game.palette),
      cast: (game.characters || []).slice(0, 2).map((c, i) => ({ id: `c${i}`, svg: person({ skin: c.skin, hair: c.hair, top: c.shirt }), x: `${6 + i * 16}%`, b: '4%', w: '14%', nx: `${4 + i * 30}%`, nw: '30%' })),
    };
    bg.innerHTML = s.bg || defaultScene(game.palette);
    castEl.innerHTML = (s.cast || []).map((c) => {
      const vars = ['x', 'b', 'w', 'nx', 'nb', 'nw', 'z'].filter((k) => c[k] != null).map((k) => `--${k}:${c[k]}`).join(';');
      return `<div class="gm-actor${c.cls ? ` ${c.cls}` : ''}" data-actor="${c.id}" data-face="${c.face || 'calm'}" style="${vars}">${c.svg}</div>`;
    }).join('');
    stage.dataset.phase = p;
  }

  function renderDots() {
    const n = total + 2;
    dots.innerHTML = Array.from({ length: n }, (_, i) => `<li class="${i < step + 1 ? 'is-done' : ''}${i === step + 1 ? ' is-now' : ''}"></li>`).join('');
  }

  const btn = (label, cls = '') => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `gm-btn ${cls}`;
    b.innerHTML = label;
    return b;
  };

  function reset() {
    clearTimers();
    hush();
    bubbles.innerHTML = '';
    play.innerHTML = '';
    play.className = 'gm-play';
    stage.className = 'gm-stage';
    controls.innerHTML = '';
    footActions.innerHTML = '';
    status('');
    dlg.querySelector('#gm-insight')?.remove();
    dlg.classList.toggle('gm--still', isStill());
  }

  function render() {
    reset();
    renderDots();
    if (step === -1) {
      stepEl.textContent = `${game.project} · Intro`;
      skipBtn.hidden = false;
      setPhase(game.introPhase || game.missions[0].phase || 'main');
      kicker.textContent = game.kicker || `${total} short missions · keyboard friendly`;
      prompt.textContent = game.blurb || '';
      const lines = game.intro || [];
      lines.forEach((l, i) => after(400 + i * 2900, () => say(l.who, l.text)));
      if (game.onIntro) game.onIntro(ctx);
      const start = btn('Start mission 1 <span aria-hidden="true">&rarr;</span>', 'gm-btn--go');
      start.addEventListener('click', () => { step = 0; render(); prompt.focus({ preventScroll: true }); });
      footActions.appendChild(start);
      return;
    }
    if (step < total) {
      const m = game.missions[step];
      const idx = step;
      stepEl.textContent = `${game.project} · Mission ${idx + 1} of ${total}`;
      skipBtn.hidden = false;
      setPhase(m.phase || 'main');
      kicker.textContent = `Mission ${idx + 1} · ${m.title}`;
      prompt.textContent = m.prompt;
      status(m.helper || '');
      let finished = false;
      const next = btn(idx < total - 1 ? `Mission ${idx + 2} <span aria-hidden="true">&rarr;</span>` : 'See what we found <span aria-hidden="true">&rarr;</span>', 'gm-btn--go');
      next.hidden = true;
      next.addEventListener('click', () => { step += 1; render(); prompt.focus({ preventScroll: true }); });
      footActions.appendChild(next);
      ctx.done = (msg) => {
        if (finished || step !== idx) return;
        finished = true;
        recordCompletedMission(`${game.id}:m${idx + 1}`);
        if (game.onMission) game.onMission(idx + 1);
        if (msg) status(msg);
        next.hidden = false;
        after(60, () => next.focus({ preventScroll: true }));
      };
      m.mount(controls, state, ctx.done, ctx);
      return;
    }
    stepEl.textContent = `${game.project} · What we found`;
    skipBtn.hidden = true;
    setPhase(game.closing.phase || phase || 'main');
    kicker.textContent = 'What we found';
    prompt.textContent = game.closing.headline;
    const body = document.createElement('p');
    body.className = 'gm-insight';
    body.id = 'gm-insight';
    body.textContent = game.closing.body(state);
    prompt.after(body);
    if (game.closing.onShow) game.closing.onShow(ctx);
    if (game.closing.say) after(300, () => say(game.closing.say.who, game.closing.say.text));
    const replay = btn('Play again', 'gm-btn--ghost');
    replay.addEventListener('click', () => {
      state.errors = 0; state.energy = 100; state.notes = []; state.data = {};
      phase = null; step = 0; render(); prompt.focus({ preventScroll: true });
    });
    const link = document.createElement('a');
    link.className = 'gm-btn gm-btn--go';
    link.href = `${rootPrefix}${game.caseUrl}`;
    link.textContent = game.closing.cta || 'Read the case study';
    footActions.append(replay, link);
  }

  const ctx = { stage, play, controls, state, say, hush, face, actor, status, after, every, anim, btn, esc, isStill, done: () => {}, announce: (t) => { live.textContent = t; } };

  const closeModal = () => {
    clearTimers();
    if (dlg.open) dlg.close();
    if (triggerEl && typeof triggerEl.focus === 'function') triggerEl.focus({ preventScroll: true });
  };
  teardown = clearTimers;
  closeBtn.onclick = closeModal;
  dlg.oncancel = (e) => { e.preventDefault(); closeModal(); };
  dlg.onclose = clearTimers;
  skipBtn.onclick = () => { step = total; render(); prompt.focus({ preventScroll: true }); };

  render();
  if (!dlg.open) dlg.showModal();
  dlg.querySelector('#game-body').scrollTop = 0;
  footActions.querySelector('button')?.focus({ preventScroll: true });
}
