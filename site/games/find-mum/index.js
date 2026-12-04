const STORAGE_KEY = 'sumit_find_mum_missions_v2';
const MUTE_KEY = 'sumit_find_mum_muted';

const TILES = [
  { id: 'settings', key: 'tile-settings', label: 'Settings' },
  { id: 'clock', key: 'tile-clock', label: 'Clock' },
  { id: 'weather', key: 'tile-weather', label: 'Weather' },
  { id: 'maya', key: 'tile-maya', label: 'Maya' },
  { id: 'store', key: 'tile-store', label: 'Store' },
  { id: 'notes', key: 'tile-notes', label: 'Notes' },
  { id: 'news', key: 'tile-news', label: 'News' },
  { id: 'music', key: 'tile-music', label: 'Music' },
  { id: 'calendar', key: 'tile-calendar', label: 'Calendar' },
];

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

let phaserLoader = null;
let activeDestroy = null;
function loadPhaser(rootPrefix) {
  if (window.Phaser) return Promise.resolve(window.Phaser);
  if (phaserLoader) return phaserLoader;
  phaserLoader = new Promise((resolve, reject) => {
    const sc = document.createElement('script');
    sc.src = `${rootPrefix}games/find-mum/vendor/phaser.min.js`;
    sc.async = true;
    sc.onload = () => {
      if (window.Phaser) resolve(window.Phaser);
      else {
        phaserLoader = null;
        reject(new Error('Phaser missing'));
      }
    };
    sc.onerror = () => {
      phaserLoader = null;
      reject(new Error('Failed loading Phaser'));
    };
    document.head.appendChild(sc);
  });
  return phaserLoader;
}

class SoundEngine {
  constructor() {
    this.muted = true;
    try {
      const saved = localStorage.getItem(MUTE_KEY);
      if (saved === '0') this.muted = false;
    } catch {}
    this.ctx = null;
    this.humNode = null;
  }

  ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new Ctx();
    }
    if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  setMuted(val) {
    this.muted = Boolean(val);
    try { localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0'); } catch {}
    if (this.muted) {
      this.stopRoomTone();
    } else {
      this.startRoomTone();
    }
  }

  startRoomTone() {
    const ctx = this.ensureCtx();
    if (!ctx || this.humNode) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 110;
      gain.gain.value = 0.008;
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      this.humNode = { osc, gain };
    } catch {}
  }

  stopRoomTone() {
    if (!this.humNode) return;
    try {
      this.humNode.osc.stop();
      this.humNode.osc.disconnect();
    } catch {}
    this.humNode = null;
  }

  tap() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, t);
    osc.frequency.exponentialRampToValueAtTime(190, t + 0.07);
    g.gain.setValueAtTime(0.08, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  whoosh() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.18);
    g.gain.setValueAtTime(0.04, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.23);
  }

  chime() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const notes = [523.25, 659.25];
    notes.forEach((freq, idx) => {
      const t = ctx.currentTime + idx * 0.14;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.09, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.56);
    });
  }
}

export async function launchFindMum(triggerEl, rootPrefix = '') {
  ensureStylesheet(rootPrefix);
  activeDestroy?.({ skipRefocus: true });

  let dlg = document.getElementById('fm-dialog');
  if (dlg) dlg.remove();

  dlg = document.createElement('dialog');
  dlg.id = 'fm-dialog';
  dlg.className = 'fm-dialog';
  dlg.setAttribute('aria-labelledby', 'fm-title');
  dlg.innerHTML = `
    <div class="fm-head">
      <div>
        <span class="fm-head__step" id="fm-head-step">Homescreen+ · Loading…</span>
        <h2 class="fm-head__title" id="fm-title">Find Mum</h2>
      </div>
      <div class="fm-head__controls">
        <button class="fm-btn" type="button" id="fm-pause-btn" aria-pressed="false" hidden>Pause</button>
        <button class="fm-btn" type="button" id="fm-mute-btn" aria-pressed="true">Sound: Off</button>
        <button class="fm-btn" type="button" id="game-skip-btn">Skip to the insight</button>
        <button class="fm-btn fm-btn--primary" type="button" id="game-close-btn">Close (Esc)</button>
      </div>
    </div>
    <div class="fm-stage-wrap">
      <div class="fm-canvas-host" id="fm-canvas-host" tabindex="0" aria-label="Find Mum interactive storybook canvas">
        <p class="fm-sr-note" id="fm-loading-msg">Loading painted storybook assets…</p>
      </div>
      <div class="fm-caption-bar">
        <button class="fm-caption-trigger" type="button" id="fm-caption-btn">
          <span class="fm-caption-who" id="fm-cap-who">Story</span>
          <span class="fm-caption-text" id="fm-cap-text" aria-hidden="true">Opening tablet scene…</span>
          <span class="sr-only" id="fm-cap-live" aria-live="polite"></span>
        </button>
        <div class="fm-a11y-rail" id="fm-a11y-rail" role="group" aria-label="Keyboard and screen-reader tablet controls"></div>
      </div>
    </div>
  `;
  document.body.appendChild(dlg);

  const stepEl = dlg.querySelector('#fm-head-step');
  const pauseBtn = dlg.querySelector('#fm-pause-btn');
  const muteBtn = dlg.querySelector('#fm-mute-btn');
  const skipBtn = dlg.querySelector('#game-skip-btn');
  const closeBtn = dlg.querySelector('#game-close-btn');
  const hostEl = dlg.querySelector('#fm-canvas-host');
  const capBtn = dlg.querySelector('#fm-caption-btn');
  const capWho = dlg.querySelector('#fm-cap-who');
  const capText = dlg.querySelector('#fm-cap-text');
  const capLive = dlg.querySelector('#fm-cap-live');
  const a11yRail = dlg.querySelector('#fm-a11y-rail');

  const sound = new SoundEngine();
  const updateMuteUI = () => {
    muteBtn.setAttribute('aria-pressed', String(sound.muted));
    muteBtn.textContent = sound.muted ? 'Sound: Off' : 'Sound: On';
  };
  updateMuteUI();

  if (!dlg.open) dlg.showModal();

  let game = null;
  let closed = false;
  let paused = false;
  let currentScene = null;
  let typeTimer = null;
  let fullCaption = '';
  const missionTimes = { m1: 0, m2: 0, m3: 0 };
  const isReduced = () =>
    window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ||
    document.documentElement.dataset.motion === 'reduce';

  const setCaption = (who, text) => {
    if (typeTimer) clearInterval(typeTimer);
    capWho.textContent = who;
    fullCaption = text;
    if (capLive) capLive.textContent = `${who}: ${text}`;
    if (isReduced()) {
      capText.textContent = text;
      return;
    }
    let idx = 0;
    capText.textContent = '';
    typeTimer = setInterval(() => {
      idx += 2;
      capText.textContent = text.slice(0, idx);
      if (idx >= text.length) {
        clearInterval(typeTimer);
        typeTimer = null;
      }
    }, 18);
  };

  capBtn.addEventListener('click', () => {
    if (typeTimer) {
      clearInterval(typeTimer);
      typeTimer = null;
      capText.textContent = fullCaption;
    }
  });

  const setPaused = (next) => {
    paused = Boolean(next);
    pauseBtn.setAttribute('aria-pressed', String(paused));
    pauseBtn.textContent = paused ? 'Resume' : 'Pause';
    if (currentScene?.allowPause) {
      a11yRail.querySelectorAll('button').forEach((b) => { b.disabled = paused; });
    }
    currentScene?.onPauseChange?.(paused);
  };

  pauseBtn.addEventListener('click', () => setPaused(!paused));
  muteBtn.addEventListener('click', () => {
    sound.setMuted(!sound.muted);
    updateMuteUI();
  });

  const onVisibility = () => {
    if (document.hidden && currentScene?.allowPause) setPaused(true);
  };
  const onBlur = () => {
    if (currentScene?.allowPause) setPaused(true);
  };
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('blur', onBlur);

  const destroyModal = ({ skipRefocus = false } = {}) => {
    closed = true;
    if (activeDestroy === destroyModal) activeDestroy = null;
    if (typeTimer) clearInterval(typeTimer);
    sound.stopRoomTone();
    try { sound.ctx?.close?.(); } catch {}
    sound.ctx = null;
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('blur', onBlur);
    if (game) {
      try { game.destroy(true); } catch {}
      game = null;
    }
    if (dlg.open) dlg.close();
    dlg.remove();
    if (!skipRefocus) triggerEl?.focus?.({ preventScroll: true });
  };
  activeDestroy = destroyModal;

  closeBtn.addEventListener('click', destroyModal);
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); destroyModal(); });

  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      const focusables = [...dlg.querySelectorAll('button:not([hidden]):not(:disabled), a[href], [tabindex="0"]')];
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
    }
  });

  skipBtn.addEventListener('click', () => {
    if (game?.scene) {
      game.scene.scenes.forEach((sc) => { if (sc.scene.isActive() && sc.scene.key !== 'InsightScene') sc.scene.start('InsightScene'); });
    }
  });

  let Phaser;
  try {
    Phaser = await loadPhaser(rootPrefix);
  } catch (err) {
    hostEl.innerHTML = `<p class="fm-sr-note">Could not load game engine (${err.message}).</p>`;
    return;
  }
  if (closed || !dlg.isConnected) return;
  hostEl.innerHTML = '';

  const assetBase = `${rootPrefix}games/find-mum/assets/`;
  const C = {
    paper: 0xF4EEE3,
    paper2: 0xEAE2D3,
    ink: 0x1A1712,
    tomato: 0xB33217,
    mustard: 0xE9B23A,
    sage: 0x7C9A7E,
    navy: 0x1F2A44,
  };

  const renderA11yActions = (items, activeIdx = 0, onFocusIdx, onActivateIdx) => {
    a11yRail.innerHTML = '';
    items.forEach((it, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `fm-a11y-tile${it.id === 'maya' || it.primary ? ' fm-a11y-tile--maya' : ''}`;
      b.textContent = it.label;
      b.dataset.tileId = it.id || String(idx);
      b.dataset.focused = String(idx === activeIdx);
      b.addEventListener('focus', () => {
        [...a11yRail.children].forEach((ch, ci) => { ch.dataset.focused = String(ci === idx); });
        onFocusIdx?.(idx);
      });
      b.addEventListener('click', () => onActivateIdx?.(idx));
      b.addEventListener('keydown', (e) => {
        if (!items.length) return;
        let next = -1;
        if (e.key === 'ArrowRight') next = (idx + 1) % items.length;
        else if (e.key === 'ArrowLeft') next = (idx - 1 + items.length) % items.length;
        else if (e.key === 'ArrowDown' && items.length >= 4) next = Math.min(items.length - 1, idx + 3);
        else if (e.key === 'ArrowUp' && items.length >= 4) next = Math.max(0, idx - 3);
        if (next >= 0) {
          e.preventDefault();
          a11yRail.children[next]?.focus();
        }
      });
      a11yRail.appendChild(b);
    });
  };

  class BootScene extends Phaser.Scene {
    constructor() { super({ key: 'BootScene' }); }
    preload() {
      const w = 1280;
      const h = 800;
      this.cameras.main.setBackgroundColor('#F4EEE3');
      const box = this.add.rectangle(w / 2, h / 2, 460, 28, C.paper2).setStrokeStyle(2, C.navy);
      const fill = this.add.rectangle(w / 2 - 226, h / 2, 4, 20, C.tomato).setOrigin(0, 0.5);
      this.add.text(w / 2, h / 2 - 44, 'Preparing living room & tablet…', {
        fontFamily: 'Atkinson Hyperlegible, sans-serif', fontSize: '22px', color: '#1A1712',
      }).setOrigin(0.5);
      this.load.on('progress', (p) => { fill.width = Math.max(4, 452 * p); });

      this.load.image('bg-livingroom', `${assetBase}bg-livingroom.webp`);
      this.load.image('tablet', `${assetBase}tablet.webp`);
      this.load.image('aisha-calm', `${assetBase}aisha-calm.webp`);
      this.load.image('aisha-confused', `${assetBase}aisha-confused.webp`);
      this.load.image('aisha-happy', `${assetBase}aisha-happy.webp`);
      this.load.image('maya-call-1', `${assetBase}maya-call-1.webp`);
      this.load.image('maya-call-2', `${assetBase}maya-call-2.webp`);
      TILES.forEach((t) => this.load.image(t.key, `${assetBase}${t.key}.webp`));
    }
    create() {
      this.scene.start('IntroScene');
    }
  }

  class IntroScene extends Phaser.Scene {
    constructor() { super({ key: 'IntroScene' }); }
    create() {
      currentScene = this;
      this.allowPause = false;
      pauseBtn.hidden = true;
      skipBtn.hidden = false;
      stepEl.textContent = 'Homescreen+ · Intro';

      this.add.image(640, 400, 'bg-livingroom').setDisplaySize(1280, 800);
      this.add.image(250, 470, 'aisha-calm').setDisplaySize(430, 575);

      const panel = this.add.rectangle(860, 390, 620, 420, C.paper, 0.96).setStrokeStyle(2, C.navy);
      this.add.text(860, 245, 'Sunday evening in the living room', {
        fontFamily: 'Zodiak, Georgia, serif', fontSize: '30px', color: '#1A1712', wordWrap: { width: 540 }, align: 'center',
      }).setOrigin(0.5);
      this.add.text(860, 355, 'Aisha (75) wants to call her daughter Maya on the shared family tablet.\n\nNo timers on screen. No fail states. Use mouse, touch, or Arrow keys + Enter.', {
        fontFamily: 'Atkinson Hyperlegible, sans-serif', fontSize: '20px', color: '#5E574C', wordWrap: { width: 530 }, align: 'center', lineSpacing: 6,
      }).setOrigin(0.5);

      const startBtn = this.add.rectangle(860, 505, 250, 58, C.tomato).setInteractive({ useHandCursor: true });
      this.add.text(860, 505, 'Start Mission 1  →', {
        fontFamily: 'Atkinson Hyperlegible, sans-serif', fontSize: '20px', fontStyle: 'bold', color: '#F4EEE3',
      }).setOrigin(0.5);

      const begin = () => {
        sound.tap();
        this.scene.start('Mission1Scene');
      };
      startBtn.on('pointerdown', () => {
        this.tweens.add({ targets: startBtn, scaleX: 0.96, scaleY: 0.96, duration: 75, yoyo: true, onComplete: begin });
      });

      setCaption('Maya', '“Mum, just tap my face on the tablet to call me.”');
      renderA11yActions([{ id: 'start', label: 'Start Mission 1', primary: true }], 0, () => {}, begin);
      a11yRail.children[0]?.focus();
    }
  }

  function buildTabletMission(scene, opts) {
    currentScene = scene;
    scene.allowPause = true;
    paused = false;
    pauseBtn.hidden = false;
    pauseBtn.setAttribute('aria-pressed', 'false');
    pauseBtn.textContent = 'Pause';
    skipBtn.hidden = false;
    stepEl.textContent = opts.stepLabel;

    scene.add.image(640, 400, 'bg-livingroom').setDisplaySize(1280, 800);
    const aisha = scene.add.image(225, 480, 'aisha-calm').setDisplaySize(410, 548);
    scene.add.image(855, 400, 'tablet').setDisplaySize(760, 532);

    // Header inside tablet cream screen
    scene.add.text(596, 200, opts.tabletHeader, {
      fontFamily: 'Atkinson Hyperlegible, sans-serif', fontSize: '16px', fontStyle: 'bold', color: opts.headerColor || '#5E574C',
    });

    const slots = [];
    const cols = 3;
    const startX = 656;
    const startY = 294;
    const dx = 200;
    const dy = 114;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < cols; c++) {
        slots.push({ x: startX + c * dx, y: startY + r * dy });
      }
    }

    const focusRing = scene.add.rectangle(slots[0].x, slots[0].y, 122, 106).setStrokeStyle(4, C.tomato).setFillStyle(0x000000, 0);
    let focusIndex = 0;
    let locked = false;
    const startTime = performance.now();
    let activeOrder = [...opts.order];

    const tileNodes = [];
    activeOrder.forEach((tile, slotIdx) => {
      const pos = slots[slotIdx];
      const box = scene.add.container(pos.x, pos.y);
      const isHeroMaya = opts.locked && tile.id === 'maya';
      const img = scene.add.image(0, -10, tile.key).setDisplaySize(isHeroMaya ? 90 : 80, isHeroMaya ? 90 : 80);
      const lbl = scene.add.text(0, 40, isHeroMaya ? 'Call Maya' : tile.label, {
        fontFamily: 'Atkinson Hyperlegible, sans-serif',
        fontSize: isHeroMaya ? '18px' : '15px',
        fontStyle: tile.id === 'maya' ? 'bold' : 'normal',
        color: isHeroMaya ? '#B33217' : '#1A1712',
      }).setOrigin(0.5);
      box.add([img, lbl]);
      box.setSize(124, 112);
      box.setInteractive({ useHandCursor: true });
      box.tileData = tile;
      box.slotIdx = slotIdx;
      tileNodes.push(box);
    });

    const moveRing = (idx) => {
      focusIndex = idx;
      const node = tileNodes[idx];
      if (node) focusRing.setPosition(node.x, node.y);
    };

    const syncA11y = (forceFocus = false) => {
      const hadFocus = forceFocus || a11yRail.contains(document.activeElement);
      renderA11yActions(
        tileNodes.map((n) => ({ id: n.tileData.id, label: opts.locked && n.tileData.id === 'maya' ? 'Call Maya' : n.tileData.label })),
        focusIndex,
        (idx) => moveRing(idx),
        (idx) => activateTile(tileNodes[idx])
      );
      if (hadFocus) a11yRail.children[focusIndex]?.focus();
    };

    const wrongOverlay = scene.add.container(855, 420).setVisible(false);
    wrongOverlay.add([
      scene.add.rectangle(0, 0, 560, 360, C.paper2).setStrokeStyle(2, C.navy),
      scene.add.text(0, -24, '', { fontFamily: 'Zodiak, Georgia, serif', fontSize: '26px', color: '#1A1712', align: 'center' }).setOrigin(0.5),
      scene.add.text(0, 26, 'Returning to home screen…', { fontFamily: 'Atkinson Hyperlegible, sans-serif', fontSize: '18px', color: '#5E574C' }).setOrigin(0.5),
    ]);

    const activateTile = (node) => {
      if (locked || paused || !node) return;
      sound.tap();
      scene.tweens.add({
        targets: node,
        scaleX: 0.95,
        scaleY: 0.95,
        duration: 80,
        yoyo: true,
        onComplete: () => {
          if (node.tileData.id === 'maya') {
            locked = true;
            const elapsedSec = Math.max(1, Math.round((performance.now() - startTime) / 1000));
            opts.onWin(elapsedSec, aisha, tileNodes, focusRing);
          } else {
            locked = true;
            aisha.setTexture('aisha-confused');
            wrongOverlay.list[1].setText(`Opened ${node.tileData.label} — not Maya`);
            wrongOverlay.setVisible(true);
            setCaption('Aisha', `“Oh, that opened ${node.tileData.label}. Where did Maya go?”`);
            scene.time.delayedCall(1000, () => {
              wrongOverlay.setVisible(false);
              aisha.setTexture('aisha-calm');
              locked = false;
            });
          }
        },
      });
    };

    tileNodes.forEach((node) => {
      node.on('pointerover', () => moveRing(tileNodes.indexOf(node)));
      node.on('pointerdown', () => activateTile(node));
    });

    const reshuffle = (reasonCaption) => {
      if (locked || paused) return;
      sound.whoosh();
      const shifted = [...tileNodes.slice(2), tileNodes[0], tileNodes[1]];
      tileNodes.length = 0;
      tileNodes.push(...shifted);
      tileNodes.forEach((node, newSlot) => {
        const dest = slots[newSlot];
        if (isReduced()) {
          node.setAlpha(0.2);
          node.setPosition(dest.x, dest.y);
          scene.tweens.add({ targets: node, alpha: 1, duration: 220 });
        } else {
          scene.tweens.add({ targets: node, x: dest.x, y: dest.y, duration: 250, ease: 'Power2' });
        }
      });
      moveRing(0);
      syncA11y();
      if (reasonCaption) setCaption('System', reasonCaption);
    };

    syncA11y(true);
    setCaption(opts.introWho, opts.introLine);
    return { aisha, reshuffle, getLocked: () => locked, setLocked: (v) => { locked = v; }, slots, tileNodes, focusRing };
  }

  function showMayaCallAndAdvance(scene, aisha, elapsedKey, elapsedSec, missionNum, nextSceneKey, winCaption) {
    sound.chime();
    missionTimes[elapsedKey] = elapsedSec;
    saveMission(missionNum);
    aisha.setTexture('aisha-happy');
    setCaption('Maya', winCaption);

    // Warm sunlit bloom + Maya video call inside tablet
    scene.add.rectangle(855, 420, 566, 396, C.mustard, 0.25);
    const callImg = scene.add.image(855, 405, 'maya-call-1').setDisplaySize(540, 360);
    scene.add.text(855, 600, 'Connected with Maya', {
      fontFamily: 'Atkinson Hyperlegible, sans-serif', fontSize: '20px', fontStyle: 'bold', color: '#1F2A44',
    }).setOrigin(0.5);
    scene.time.delayedCall(650, () => callImg.setTexture('maya-call-2'));
    scene.time.delayedCall(1500, () => scene.scene.start(nextSceneKey));
  }

  class Mission1Scene extends Phaser.Scene {
    constructor() { super({ key: 'Mission1Scene' }); }
    create() {
      const ctx = buildTabletMission(this, {
        stepLabel: 'Mission 1 of 3 · Sunday call',
        tabletHeader: 'Family tablet · auto-updating home grid',
        order: TILES,
        locked: false,
        introWho: 'Aisha',
        introLine: '“Maya’s face was right here yesterday… let me tap it before it moves.”',
        onWin: (sec, aisha) => showMayaCallAndAdvance(
          this, aisha, 'm1', sec, 1, 'Mission2Scene', '“Hi Mum! Wait — an update just arrived on the tablet…”'
        ),
      });
      const ev = this.time.addEvent({
        delay: 4000,
        loop: true,
        callback: () => ctx.reshuffle('Family update applied — icons slid into new positions.'),
      });
      this.onPauseChange = (p) => { ev.paused = p; };
    }
  }

  class Mission2Scene extends Phaser.Scene {
    constructor() { super({ key: 'Mission2Scene' }); }
    create() {
      const order2 = [TILES[4], TILES[1], TILES[3], TILES[0], TILES[6], TILES[2], TILES[5], TILES[8], TILES[7]];
      const ctx = buildTabletMission(this, {
        stepLabel: 'Mission 2 of 3 · Photo from Maya',
        tabletHeader: 'Recent update · notifications can move icons',
        order: order2,
        locked: false,
        introWho: 'Story',
        introLine: 'A new photo alert arrives! Watch what happens to Maya’s tile on the screen.',
        onWin: (sec, aisha) => showMayaCallAndAdvance(
          this, aisha, 'm2', sec, 2, 'Mission3Scene', '“Got me again! Now let’s switch to the Homescreen+ layout.”'
        ),
      });
      const t1 = this.time.delayedCall(1400, () => {
        if (ctx.getLocked() || paused) return;
        const badge = this.add.rectangle(855, 226, 420, 34, C.mustard).setStrokeStyle(1.5, C.navy);
        const bTxt = this.add.text(855, 226, 'New photo album synced · shifting layout', {
          fontFamily: 'Atkinson Hyperlegible, sans-serif', fontSize: '15px', fontStyle: 'bold', color: '#1A1712',
        }).setOrigin(0.5);
        ctx.reshuffle('A photo notification arrived — tiles glided across the screen.');
        this.time.delayedCall(1800, () => { badge.destroy(); bTxt.destroy(); });
      });
      this.onPauseChange = (p) => { t1.paused = p; };
    }
  }

  class Mission3Scene extends Phaser.Scene {
    constructor() { super({ key: 'Mission3Scene' }); }
    create() {
      // Maya stays anchored top-left in predictable coordinate (slot 0)
      const lockedOrder = [
        TILES.find((t) => t.id === 'maya'),
        TILES.find((t) => t.id === 'notes'),
        TILES.find((t) => t.id === 'weather'),
        TILES.find((t) => t.id === 'music'),
        TILES.find((t) => t.id === 'calendar'),
        TILES.find((t) => t.id === 'clock'),
        TILES.find((t) => t.id === 'news'),
        TILES.find((t) => t.id === 'store'),
        TILES.find((t) => t.id === 'settings'),
      ];
      buildTabletMission(this, {
        stepLabel: 'Mission 3 of 3 · Homescreen+',
        tabletHeader: 'Homescreen+ · Locked coordinates · Sunday 2:10pm',
        headerColor: '#2D4630',
        order: lockedOrder,
        locked: true,
        introWho: 'Aisha',
        introLine: '“Nothing moved! Call Maya stays in the top-left corner every single day.”',
        onWin: (sec, aisha) => showMayaCallAndAdvance(
          this, aisha, 'm3', sec, 3, 'InsightScene', '“That took seconds — because the screen stayed where I left it.”'
        ),
      });
      this.onPauseChange = () => {};
    }
  }

  class InsightScene extends Phaser.Scene {
    constructor() { super({ key: 'InsightScene' }); }
    create() {
      currentScene = this;
      this.allowPause = false;
      pauseBtn.hidden = true;
      skipBtn.hidden = true;
      stepEl.textContent = 'Homescreen+ · Research insight';

      this.add.image(640, 400, 'bg-livingroom').setDisplaySize(1280, 800);
      this.add.image(230, 480, 'aisha-happy').setDisplaySize(410, 548);

      this.add.rectangle(860, 400, 650, 500, C.paper, 0.97).setStrokeStyle(2, C.navy);
      this.add.text(860, 210, 'What the three missions show', {
        fontFamily: 'Atkinson Hyperlegible, sans-serif', fontSize: '16px', fontStyle: 'bold', color: '#B33217',
      }).setOrigin(0.5);
      this.add.text(860, 295, 'Predictable coordinates beat automatic updates — when icons stopped moving, people living with dementia found family in seconds.', {
        fontFamily: 'Zodiak, Georgia, serif', fontSize: '28px', color: '#1A1712', wordWrap: { width: 570 }, align: 'center', lineSpacing: 4,
      }).setOrigin(0.5);

      const m1s = missionTimes.m1 ? `${missionTimes.m1}s` : 'slower (shifted)';
      const m2s = missionTimes.m2 ? `${missionTimes.m2}s` : 'shifted';
      const m3s = missionTimes.m3 ? `${missionTimes.m3}s` : 'instant';
      this.add.rectangle(860, 425, 560, 84, C.paper2).setStrokeStyle(1, C.navy);
      this.add.text(860, 425, `Mission 1: ${m1s}   ·   Mission 2: ${m2s}   ·   Mission 3 (locked): ${m3s}`, {
        fontFamily: 'Atkinson Hyperlegible, sans-serif', fontSize: '18px', fontStyle: 'bold', color: '#1F2A44',
      }).setOrigin(0.5);

      const nextBtn = this.add.rectangle(860, 550, 220, 54, C.tomato).setInteractive({ useHandCursor: true });
      this.add.text(860, 550, 'Next →', {
        fontFamily: 'Atkinson Hyperlegible, sans-serif', fontSize: '19px', fontStyle: 'bold', color: '#F4EEE3',
      }).setOrigin(0.5);
      const goEnd = () => { sound.tap(); this.scene.start('EndScene'); };
      nextBtn.on('pointerdown', goEnd);

      setCaption('Sumit', '“Compare your Mission 1 time against Mission 3 when icons stayed put.”');
      renderA11yActions([{ id: 'end', label: 'Continue to case study links', primary: true }], 0, () => {}, goEnd);
      a11yRail.children[0]?.focus();
    }
  }

  class EndScene extends Phaser.Scene {
    constructor() { super({ key: 'EndScene' }); }
    create() {
      currentScene = this;
      this.allowPause = false;
      pauseBtn.hidden = true;
      skipBtn.hidden = true;
      stepEl.textContent = 'Homescreen+ · Complete';

      this.add.image(640, 400, 'bg-livingroom').setDisplaySize(1280, 800);
      this.add.image(230, 480, 'aisha-happy').setDisplaySize(410, 548);

      this.add.rectangle(860, 400, 620, 400, C.paper, 0.97).setStrokeStyle(2, C.navy);
      this.add.text(860, 275, 'Homescreen+ · 2nd place, BCU', {
        fontFamily: 'Zodiak, Georgia, serif', fontSize: '30px', color: '#1A1712',
      }).setOrigin(0.5);
      this.add.text(860, 355, 'Read how co-designing with carers turned frustration into locked coordinates.', {
        fontFamily: 'Atkinson Hyperlegible, sans-serif', fontSize: '19px', color: '#5E574C', wordWrap: { width: 520 }, align: 'center',
      }).setOrigin(0.5);

      const csBtn = this.add.rectangle(755, 485, 290, 56, C.tomato).setInteractive({ useHandCursor: true });
      this.add.text(755, 485, 'Read the Homescreen+ case study →', {
        fontFamily: 'Atkinson Hyperlegible, sans-serif', fontSize: '17px', fontStyle: 'bold', color: '#F4EEE3',
      }).setOrigin(0.5);

      const repBtn = this.add.rectangle(1020, 485, 160, 56, C.paper2).setStrokeStyle(1.5, C.navy).setInteractive({ useHandCursor: true });
      this.add.text(1020, 485, 'Play again', {
        fontFamily: 'Atkinson Hyperlegible, sans-serif', fontSize: '17px', fontStyle: 'bold', color: '#1A1712',
      }).setOrigin(0.5);

      const goStudy = () => { sound.tap(); window.location.href = `${rootPrefix}case-studies/homescreen/`; };
      const replay = () => {
        sound.tap();
        missionTimes.m1 = 0; missionTimes.m2 = 0; missionTimes.m3 = 0;
        this.scene.start('Mission1Scene');
      };
      csBtn.on('pointerdown', goStudy);
      repBtn.on('pointerdown', replay);

      setCaption('Homescreen+', 'Read the full case study or replay the three missions.');
      renderA11yActions([
        { id: 'study', label: 'Read the Homescreen+ case study →', primary: true },
        { id: 'replay', label: 'Play again' },
      ], 0, () => {}, (idx) => (idx === 0 ? goStudy() : replay()));
      a11yRail.children[0]?.focus();
    }
  }

  game = new Phaser.Game({
    type: Phaser.CANVAS,
    width: 1280,
    height: 800,
    parent: hostEl,
    backgroundColor: '#F4EEE3',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [BootScene, IntroScene, Mission1Scene, Mission2Scene, Mission3Scene, InsightScene, EndScene],
  });
}
