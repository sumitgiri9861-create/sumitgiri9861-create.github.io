import { person, portrait } from './game-host.js';

// Find Mum: Homescreen+ (dementia tablet launcher). Facts from case-studies/homescreen.
const FM_KEY = 'sumit_find_mum_missions_v2';
const AISHA = { skin: '#d9a27f', hair: '#ece8f0', hairStyle: 'bun', top: '#6d8fb5', bottom: '#7a5c7e', glasses: true, scarf: '#d97a5f', pose: 'sit' };
const MAYA = { skin: '#b97f5c', hair: '#2d1d18', hairStyle: 'long', top: '#e2775a' };
const FAM = {
  maya: { name: 'Maya', who: 'Daughter', o: MAYA, bg: '#ffd9c2' },
  son: { name: 'Son', o: { skin: '#c48a66', hair: '#3a2a22', top: '#5b8c5a' }, bg: '#d7ecd0' },
  husband: { name: 'Husband', o: { skin: '#cf9a76', hair: '#cfd0d8', top: '#8a6bb0', glasses: true }, bg: '#e6dcf3' },
  doctor: { name: 'Doctor', o: { skin: '#a8714f', hair: '#1f1a18', hairStyle: 'bob', top: '#f3f6f8' }, bg: '#d6e8f2' },
};

const I = (d, c = '#fff') => `<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg>`;
// Ordinary Android-style tablet: round adaptive icons on a gradient wallpaper.
const APPS = [
  { id: 'settings', label: 'Settings', c: '#5f6b7a', c2: '#3c4552', i: I('<circle cx="12" cy="12" r="3.5"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>') },
  { id: 'clock', label: 'Clock', c: '#3d4a6b', c2: '#1d2438', i: I('<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>') },
  { id: 'weather', label: 'Weather', c: '#5bb0f2', c2: '#2a77d1', i: I('<circle cx="9" cy="9" r="3.5"/><path d="M8 18h9a3 3 0 0 0 0-6 4 4 0 0 0-7.5 1"/>') },
  { id: 'store', label: 'Store', c: '#34c38f', c2: '#1a8f6a', i: I('<path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0"/>') },
  { id: 'notes', label: 'Notes', c: '#f7c33c', c2: '#d99410', i: I('<rect x="5" y="4" width="14" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>') },
  { id: 'news', label: 'News', c: '#f2743e', c2: '#c74318', i: I('<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M7 9h6M7 13h10M7 16h10"/>') },
  { id: 'music', label: 'Music', c: '#f2528c', c2: '#b8195a', i: I('<path d="M9 17V6l10-2v11"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="15" r="2"/>') },
  { id: 'calendar', label: 'Calendar', c: '#4f8df5', c2: '#2457c5', i: I('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>') },
  { id: 'mail', label: 'Mail', c: '#ef5350', c2: '#b8232a', i: I('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 7l9 6 9-6"/>') },
  { id: 'camera', label: 'Camera', c: '#6e7681', c2: '#2f343b', i: I('<rect x="3" y="7" width="18" height="12" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8 7l2-3h4l2 3"/>') },
  { id: 'contacts', label: 'Contacts', c: '#7cc35a', c2: '#3f8a2a', i: I('<circle cx="12" cy="9" r="3.5"/><path d="M5 20c1-4 4-5.5 7-5.5s6 1.5 7 5.5"/>') },
  { id: 'maya', label: 'Maya', c: '#fde2d4', face: true },
];
// Homescreen+ (hi-fi deck): solid green glyphs on soft grey tiles, purple settings cog.
const HG = '#27a844';
const F = (d, c = HG) => `<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="${c}">${d}</g></svg>`;
const HP = {
  call: F('<path d="M6.6 2.8c.6-.4 1.4-.3 1.8.3l2 3c.4.6.3 1.3-.2 1.8L8.9 9.1a12 12 0 0 0 6 6l1.2-1.3c.5-.5 1.2-.6 1.8-.2l3 2c.6.4.7 1.2.3 1.8l-1.2 1.8c-.6.9-1.7 1.3-2.7 1A18 18 0 0 1 3.8 6.7c-.3-1 .1-2.1 1-2.7z"/>'),
  games: F('<path d="M7 7h10a5 5 0 0 1 0 10c-1.4 0-2.2-.7-3-1.6h-4c-.8.9-1.6 1.6-3 1.6A5 5 0 0 1 7 7z"/><g fill="#fff"><rect x="6.2" y="10.9" width="4.6" height="1.8" rx=".6"/><rect x="7.6" y="9.5" width="1.8" height="4.6" rx=".6"/><circle cx="15.6" cy="10.6" r="1.1"/><circle cx="17.4" cy="13" r="1.1"/></g>'),
  whatsapp: F('<path d="M12 2.5a9.5 9.5 0 0 0-8.2 14.3L2.6 21.4l4.7-1.2A9.5 9.5 0 1 0 12 2.5z"/><path fill="#fff" d="M8.7 7.2c.3-.3.8-.3 1 .1l1 1.9c.2.3.1.7-.1 1l-.6.6a6.6 6.6 0 0 0 3.2 3.2l.6-.6c.3-.3.7-.3 1-.1l1.9 1c.4.2.4.7.1 1l-.6.8c-.4.5-1.1.7-1.7.5a9.3 9.3 0 0 1-6.1-6.1c-.2-.6 0-1.3.5-1.7z"/>', '#25c35a'),
  photos: F('<rect x="3" y="4" width="18" height="16" rx="3.5"/><g fill="#fff"><circle cx="15.5" cy="9" r="1.9"/><path d="M5 17.5l4.6-5.4c.4-.5 1.1-.5 1.5 0l2.6 3 1.4-1.4c.4-.4 1-.4 1.4 0l2.5 2.6v1.2H5z"/></g>'),
  music: F('<path d="M10 4.6l9-2v12.2a3.2 3.2 0 1 1-2-3V6.2l-5 1.1v9.5a3.2 3.2 0 1 1-2-3z"/>'),
  films: F('<path d="M3.2 9.5h17.6V18a3 3 0 0 1-3 3H6.2a3 3 0 0 1-3-3z"/><path d="M3 8.3l-.3-1.6a2 2 0 0 1 1.6-2.3l12.6-2.3a2 2 0 0 1 2.3 1.6l.3 1.6z"/><g fill="#fff"><path d="M6.4 4.6l2.4 2.9 1.9-.4-2.4-2.9zM11.4 3.7l2.4 2.9 1.9-.3-2.4-2.9z"/></g>'),
  help: F('<path d="M12 21s-8.5-5.1-8.5-11.2A4.9 4.9 0 0 1 12 6.6a4.9 4.9 0 0 1 8.5 3.2C20.5 15.9 12 21 12 21z"/>'),
  settings: F('<path fill-rule="evenodd" d="M10.3 2.5h3.4l.5 2.6 1.6.9 2.5-.9 1.7 2.9-2 1.7v1.9l2 1.7-1.7 2.9-2.5-.9-1.6.9-.5 2.6h-3.4l-.5-2.6-1.6-.9-2.5.9-1.7-2.9 2-1.7v-1.9l-2-1.7 1.7-2.9 2.5.9 1.6-.9zM12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8z"/>', '#7b3fe4'),
  home: F('<path d="M12 3.2l8.6 7.4c.5.4.2 1.2-.4 1.2H19V19a2 2 0 0 1-2 2h-2.6v-5.2a2.4 2.4 0 0 0-4.8 0V21H7a2 2 0 0 1-2-2v-7.2H3.8c-.6 0-.9-.8-.4-1.2z"/>', '#fff'),
  back: F('<circle cx="12" cy="12" r="10" fill="#111"/><path d="M13.6 7.6L9.2 12l4.4 4.4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'),
  lock: F('<path d="M7 10V7.5a5 5 0 0 1 10 0V10h.5A1.5 1.5 0 0 1 19 11.5v8a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5v-8A1.5 1.5 0 0 1 6.5 10zm2.4 0h5.2V7.5a2.6 2.6 0 0 0-5.2 0z"/>', '#7b3fe4'),
  mic: F('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6.5 11a5.5 5.5 0 0 0 11 0" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M12 16.5V20" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>', '#fff'),
  moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffd66b"/><path d="M14.6 6.2a6 6 0 1 0 3.2 9.6 5 5 0 0 1-3.2-9.6z" fill="#f2a81d"/><circle cx="9" cy="10" r=".9" fill="#7a4a10"/><path d="M8.6 13.6q1.4 1 2.8 0" stroke="#7a4a10" stroke-width=".9" fill="none" stroke-linecap="round"/></svg>',
};
// Android status bar: time, then signal, wifi and battery glyphs.
const sbar = (t) => `<div class="fm-bar"><span>${t}</span><span class="fm-bar__ic" aria-hidden="true"><svg viewBox="0 0 54 14"><g fill="currentColor"><path d="M1 12h2.4V9H1zM5 12h2.4V6.5H5zM9 12h2.4V4H9zM13 12h2.4V1.5H13z"/><path d="M27 12.6l-6.6-7.2a9.6 9.6 0 0 1 13.2 0z"/><rect x="38" y="3" width="13" height="8" rx="2" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="39.6" y="4.6" width="7.6" height="4.8" rx="1"/><rect x="51.6" y="5.4" width="1.4" height="3.2" rx=".6"/></g></svg></span></div>`;
const BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5m6-6.5L4.5 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const LOST = ['That’s not Maya. What’s this now?', 'Oh dear. How do I get back?', 'She was in the corner yesterday…', 'Why does it keep moving?'];
const ROWS = [
  ['Font size and style', '#4f8df5', '<path d="M4 19L10 5l6 14M6.5 14h7M15 19l3-7 3 7"/>'],
  ['Screen zoom', '#34a37a', '<circle cx="11" cy="11" r="6"/><path d="M15.5 15.5L20 20M8.5 11h5M11 8.5v5"/>'],
  ['Edge panels', '#e0782f', '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M16 7v10"/>'],
  ['Navigation type', '#8a63d2', '<path d="M6 18h12"/><path d="M8 8l4-4 4 4M12 4v10"/>'],
];
const DEEP = ['Settings', 'Display', 'Text and layout', 'Advanced', 'Developer options'];

const shuffle = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const appTile = (a) => `${a.face ? `<span class="fm-ic fm-ic--face">${portrait(MAYA)}</span>` : `<span class="fm-ic" style="background:linear-gradient(145deg,${a.c},${a.c2 || a.c})">${a.i}</span>`}<span class="fm-lbl">${a.label}</span>`;
// Pixel-style "at a glance" clock and the search pill / gesture handle that frame the app grid.
const glance = (t) => `<div class="fm-glance" aria-hidden="true"><b>${t}</b><span>Sunday · 14°</span></div>`;
const dock = '<div class="fm-dock" aria-hidden="true"><span class="fm-dock__pill"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15 15l5 5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>Search</span></div><span class="fm-handle" aria-hidden="true"></span>';

function tablet(ctx, mod = '') {
  ctx.play.className = 'gm-play fm-play';
  ctx.play.innerHTML = `<div class="fm-tablet ${mod}"><div class="fm-screen" id="fm-screen"></div></div>`;
  return ctx.play.querySelector('#fm-screen');
}
function toast(scr, ctx, text) {
  scr.querySelector('.fm-toast')?.remove();
  const t = document.createElement('div');
  t.className = 'fm-toast';
  t.textContent = text;
  scr.appendChild(t);
  ctx.anim(t, [{ transform: 'translateY(-130%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420 });
  ctx.announce(text);
  ctx.after(2600, () => t.remove());
}
const mark = (n) => {
  try {
    const cur = new Set(JSON.parse(localStorage.getItem(FM_KEY) || '[]'));
    cur.add(`find-mum-${n}`);
    localStorage.setItem(FM_KEY, JSON.stringify([...cur]));
  } catch {}
};

export default {
  id: 'find-mum',
  project: 'Homescreen+',
  title: 'Find Mum',
  caseUrl: 'case-studies/homescreen/',
  sceneAlt: 'A cosy living room at dusk. Aisha, 75, sits in her armchair next to a shared family tablet on a stand.',
  kicker: '3 short missions · about a minute · keyboard friendly',
  blurb: 'Aisha is 75 and has moderate dementia. Every Sunday her daughter Maya video calls her on the family tablet. Help Aisha find Maya, first on an ordinary tablet, then on Homescreen+.',
  speakers: {
    aisha: { name: 'Aisha', x: '3%', y: '4%', w: '36%', nx: '3%', ny: '3%', nw: '62%', tail: '22%' },
    maya: { name: 'Maya', side: 'right', x: '3%', y: '3%', w: '40%', nx: '3%', ny: '3%', nw: '62%', tail: '30%' },
  },
  stage: () => ({
    bg: `<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs><linearGradient id="fmWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7dcae"/><stop offset="1" stop-color="#f0c48f"/></linearGradient>
      <linearGradient id="fmDusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6a46b"/><stop offset="1" stop-color="#ffe0a3"/></linearGradient>
      <radialGradient id="fmGlow"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient></defs>
      <rect width="800" height="450" fill="url(#fmWall)"/>
      <g fill="#e9b67e" opacity=".5">${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i % 10) * 84 + 20}" cy="${Math.floor(i / 10) * 80 + 30}" r="3"/>`).join('')}</g>
      <rect x="270" y="52" width="230" height="190" rx="20" fill="#8a5a3c"/><rect x="282" y="64" width="206" height="166" rx="12" fill="url(#fmDusk)"/>
      <circle cx="420" cy="170" r="30" fill="#fff1b0"/><path d="M282 190Q340 150 400 176T488 168V230H282Z" fill="#9cc08f"/><path d="M282 212Q360 186 488 206V230H282Z" fill="#6e9e68"/>
      <path d="M385 64V230M282 148H488" stroke="#8a5a3c" stroke-width="8"/>
      <path d="M262 46Q250 150 270 250L300 250Q286 150 296 46Z" fill="#c8615a"/><path d="M508 46Q520 150 500 250L470 250Q484 150 474 46Z" fill="#c8615a"/>
      <rect x="250" y="38" width="270" height="12" rx="6" fill="#7a4a30"/>
      <rect x="560" y="70" width="70" height="86" rx="8" fill="#7a4a30"/><rect x="568" y="78" width="54" height="70" rx="4" fill="#ffe4c9"/><circle cx="586" cy="104" r="9" fill="#b97f5c"/><circle cx="606" cy="108" r="8" fill="#d9a27f"/><path d="M572 148Q596 118 618 148Z" fill="#e2775a"/>
      <rect y="360" width="800" height="90" fill="#c98b5a"/><path d="M0 360H800" stroke="#a96d43" stroke-width="6"/>
      <g stroke="#b5784b" stroke-width="3">${[400, 420, 440].map((y) => `<path d="M0 ${y}H800"/>`).join('')}</g>
      <ellipse cx="420" cy="414" rx="300" ry="26" fill="#e7a77a"/><ellipse cx="420" cy="414" rx="250" ry="18" fill="none" stroke="#f3c79a" stroke-width="5"/>
      <circle cx="730" cy="170" r="120" fill="url(#fmGlow)"/>
      <path d="M730 210V350" stroke="#5c3d2a" stroke-width="7"/><path d="M700 210L716 160H744L760 210Z" fill="#ffcf73"/><ellipse cx="730" cy="356" rx="30" ry="8" fill="#5c3d2a"/>
      <path d="M40 360q-6-60 18-80q-30-10-20-40q24 4 30 30q8-34 30-30q4 30-22 40q22 22 10 80Z" fill="#6c9a5a"/><rect x="30" y="330" width="56" height="34" rx="8" fill="#c8615a"/>
    </svg>`,
    cast: [
      { id: 'chair', svg: `<svg viewBox="0 0 220 240" aria-hidden="true"><rect x="20" y="20" width="180" height="200" rx="60" fill="#5f9e96"/><rect x="40" y="40" width="140" height="130" rx="44" fill="#78b5ab"/><rect x="0" y="120" width="56" height="110" rx="26" fill="#4f8a83"/><rect x="164" y="120" width="56" height="110" rx="26" fill="#4f8a83"/><rect x="40" y="160" width="140" height="56" rx="20" fill="#6aa89f"/><rect x="40" y="222" width="12" height="18" rx="4" fill="#5c3d2a"/><rect x="168" y="222" width="12" height="18" rx="4" fill="#5c3d2a"/></svg>`, x: '2%', b: '6%', w: '30%', nx: '-6%', nb: '0%', nw: '58%', z: 1 },
      { id: 'aisha', svg: person(AISHA), x: '8.5%', b: '8%', w: '18%', nx: '4%', nb: '2%', nw: '36%', z: 2 },
    ],
  }),
  intro: [
    { who: 'maya', text: 'Hi Mum! It’s Sunday. Tap my photo on the tablet and I’ll pick up.' },
    { who: 'aisha', text: 'Your photo… it was right here yesterday.' },
  ],
  onIntro(ctx) {
    const scr = tablet(ctx);
    scr.innerHTML = `${sbar('18:01')}<div class="fm-wall"><div class="fm-ring"><small>Incoming video call</small><span class="fm-ic fm-ic--face">${portrait(MAYA)}</span><b>Maya is calling…</b></div><div class="fm-ring__acts" aria-hidden="true"><i class="is-no"></i><i class="is-yes"></i></div></div>`;
    ctx.face('aisha', 'worried');
  },
  onMission: mark,
  missions: [
    {
      title: 'The shuffling tablet',
      prompt: 'An ordinary family tablet. Find Maya’s photo and tap it. Careful, updates move things around.',
      helper: 'Use the mouse, touch or Tab and Enter.',
      mount(_c, state, done, ctx) {
        const d = (state.data.m1 = { wrong: 0, t0: performance.now() });
        const scr = tablet(ctx);
        let order = [APPS[11], ...APPS.slice(0, 11)];
        scr.innerHTML = `${sbar('18:02')}${glance('18:02')}<div class="fm-grid fm-grid--os" role="group" aria-label="Tablet apps">${order.map(() => '<button type="button" class="fm-app"></button>').join('')}</div>${dock}`;
        const btns = [...scr.querySelectorAll('.fm-app')];
        const paint = () => btns.forEach((b, i) => { b.innerHTML = appTile(order[i]); b.dataset.app = order[i].id; });
        const reshuffle = (msg) => {
          let next = shuffle(APPS);
          while (next[11].id === 'maya' || next.findIndex((a) => a.id === 'maya') === order.findIndex((a) => a.id === 'maya')) next = shuffle(APPS);
          order = next;
          toast(scr, ctx, msg);
          if (ctx.isStill()) return paint();
          const out = btns.map((b, i) => ctx.anim(b, [{ transform: 'scale(1)' }, { transform: 'scale(.2) rotate(-8deg)', opacity: 0.2 }], { duration: 200, delay: i * 18, easing: 'ease-in', fill: 'forwards' }));
          ctx.after(200 + 12 * 18, () => {
            paint();
            out.forEach((a) => a?.cancel());
            btns.forEach((b, i) => ctx.anim(b, [{ transform: 'scale(.2) rotate(8deg)', opacity: 0.2 }, { transform: 'scale(1)', opacity: 1 }], { duration: 420, delay: i * 25, fill: 'backwards' }));
          });
        };
        paint();
        ctx.face('aisha', 'calm');
        ctx.say('aisha', 'Maya’s always top left. I know that one.');
        ctx.after(1700, () => { reshuffle('Update installed. 12 apps rearranged.'); ctx.face('aisha', 'worried'); });
        const openApp = (app, from) => {
          d.wrong += 1;
          state.errors += 1;
          ctx.face('aisha', 'worried');
          ctx.say('aisha', LOST[(d.wrong - 1) % LOST.length]);
          const pane = document.createElement('div');
          pane.className = 'fm-app-screen';
          pane.style.setProperty('--app', app.c2 || app.c);
          pane.innerHTML = `${sbar('18:03')}<div class="fm-app-top"><button type="button" class="fm-back" aria-label="Back to home screen">${BACK}</button><b>${app.label}</b><span class="fm-app-top__more" aria-hidden="true">⋮</span></div><div class="fm-lines" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>`;
          scr.querySelector('.fm-grid').inert = true;
          scr.appendChild(pane);
          ctx.anim(pane, [{ transform: 'scale(.86)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1.15)' });
          ctx.status(`Wrong app, ${d.wrong} so far. The way back is the tiny arrow in the corner.`);
          pane.querySelector('.fm-back').addEventListener('click', () => {
            pane.remove();
            scr.querySelector('.fm-grid').inert = false;
            reshuffle('Another update ran. Apps moved again.');
            ctx.after(30, () => from.focus({ preventScroll: true }));
          });
        };
        btns.forEach((b) => b.addEventListener('click', () => {
          const app = APPS.find((a) => a.id === b.dataset.app);
          if (app.id !== 'maya') return openApp(app, b);
          d.t = (performance.now() - d.t0) / 1000;
          scr.innerHTML = `<div class="fm-call"><span class="fm-call__face">${portrait(MAYA)}</span><b>Connected to Maya</b><span class="fm-call__self" aria-hidden="true">${portrait(AISHA)}</span></div>`;
          ctx.anim(scr.firstElementChild, [{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
          ctx.face('aisha', 'happy');
          ctx.say('maya', 'There you are, Mum!');
          done(`Found her after ${d.wrong} wrong tap${d.wrong === 1 ? '' : 's'} and ${d.t.toFixed(1)} seconds. Every update moved the photo.`);
        }));
      },
    },
    {
      title: 'Stuck in a menu',
      prompt: 'Aisha pressed something by mistake and ended up deep in Settings. Help her get back home.',
      helper: 'There is no home button here. Look closely.',
      mount(_c, state, done, ctx) {
        const scr = tablet(ctx);
        let depth = 3;
        let taps = 0;
        let max = 3;
        ctx.face('aisha', 'worried');
        ctx.say('aisha', 'I only wanted to see the photos.');
        const draw = () => {
          scr.innerHTML = `${sbar('18:06')}
            <div class="fm-set"><div class="fm-app-top"><button type="button" class="fm-back" aria-label="Back one level">${BACK}</button><b>${DEEP[depth]}</b><span class="fm-app-top__more" aria-hidden="true">⋮</span></div>
            <div class="fm-crumbs">${DEEP.slice(0, depth + 1).join(' › ')}</div>
            <div class="fm-list">${ROWS.map(([t, c, ic]) => `<button type="button" class="fm-row"><span class="fm-row__ic" style="background:${c}">${I(ic)}</span><span class="fm-row__t">${t}</span><span class="fm-row__chev" aria-hidden="true">›</span></button>`).join('')}</div>
            <button type="button" class="fm-gesture" aria-label="Gesture bar"></button></div>`;
          scr.querySelector('.fm-back').addEventListener('click', () => {
            taps += 1;
            depth -= 1;
            if (depth < 0) {
              scr.innerHTML = `${sbar('18:07')}${glance('18:07')}<div class="fm-grid fm-grid--os">${shuffle(APPS).map((a) => `<span class="fm-app">${appTile(a)}</span>`).join('')}</div>${dock}`;
              ctx.face('aisha', 'calm');
              ctx.say('aisha', 'Phew. But where is everything?');
              done(`Home after ${taps} taps from ${max} menus deep, with no home button. One wrong tap can strand her.`);
              return;
            }
            draw();
            scr.querySelector('.fm-back').focus({ preventScroll: true });
          });
          scr.querySelectorAll('.fm-row').forEach((r) => r.addEventListener('click', () => {
            taps += 1;
            state.errors += 1;
            if (depth < DEEP.length - 1) depth += 1;
            max = Math.max(max, depth);
            ctx.say('aisha', depth === DEEP.length - 1 ? 'Developer options? I’m not a developer.' : 'This is getting worse.');
            draw();
            scr.querySelector('.fm-row').focus({ preventScroll: true });
          }));
          scr.querySelector('.fm-gesture').addEventListener('click', () => {
            taps += 1;
            ctx.say('aisha', 'Swipe up from the edge? Nobody told me that.');
            ctx.status('That thin line wants a swipe Aisha doesn’t know about. Try the tiny arrow.');
          });
        };
        draw();
      },
    },
    {
      title: 'Homescreen+',
      prompt: 'Same tablet, now with Homescreen+. The nine tiles never move and the purple HOME bar is always there. Call Maya, then press HOME.',
      helper: 'An update is about to land. Watch what happens.',
      mount(_c, state, done, ctx) {
        const d = { t0: performance.now(), wrong: 0, called: false };
        const scr = tablet(ctx, 'fm-tablet--plus');
        // The nine tiles from the hi-fi deck, in the deck's order. Call opens the photo contacts.
        const tiles = [
          ['call', { name: 'Call', icon: HP.call }], ['games', { name: 'Games', icon: HP.games }], ['whatsapp', { name: 'WhatsApp', icon: HP.whatsapp }],
          ['family', { name: 'Family', fam: true }], ['photos', { name: 'Photos', icon: HP.photos }], ['music', { name: 'Music', icon: HP.music }],
          ['films', { name: 'Films', icon: HP.films }], ['help', { name: 'Help', icon: HP.help }], ['settings', { name: 'Settings', icon: HP.settings }],
        ];
        const people = [['maya', { ...FAM.maya, label: 'Daughter' }], ['son', { ...FAM.son, label: 'Son' }], ['husband', { ...FAM.husband, label: 'Spouse' }], ['doctor', { ...FAM.doctor, label: 'Doctor' }]];
        const all = new Map([...tiles, ...people]);
        const famIcon = `<span class="fm-fam" aria-hidden="true"><span style="background:${FAM.husband.bg}">${portrait(FAM.husband.o)}</span><span style="background:${FAM.maya.bg}">${portrait(MAYA)}</span></span>`;
        const homeBar = `<button type="button" class="fm-home"><span class="fm-home__ic">${HP.home}</span>HOME</button>`;
        let idle = null;
        const enter = (el) => ctx.anim(el, [{ opacity: 0, transform: 'translateY(6px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.3,1)' });
        const home = () => {
          clearTimeout(idle);
          scr.innerHTML = `<div class="fm-ctx"><div class="fm-ctx__hi"><span><small>Good evening</small><b>Aisha</b></span><span class="fm-ctx__sun">${HP.moon}</span></div>
            <div class="fm-ctx__now"><span><b>Sunday 6:08 PM</b><small>You are at HOME</small><small class="fm-ctx__next">Next: Call Maya</small></span><span class="fm-ctx__mic" aria-hidden="true">${HP.mic}</span></div></div>
            <div class="fm-grid fm-grid--plus" role="group" aria-label="Homescreen+ tiles">${tiles.map(([id, t]) => `<button type="button" class="fm-tile" data-t="${id}"><span class="fm-tile__icon">${t.fam ? famIcon : t.icon}</span><span class="fm-tile__name">${t.name}</span></button>`).join('')}</div>${homeBar}`;
          enter(scr.querySelector('.fm-grid'));
          bind();
        };
        const view = (title, body, onHome, back = false) => {
          scr.innerHTML = `<div class="fm-vtop">${back ? `<button type="button" class="fm-vback">${HP.back}<span>Back</span></button>` : ''}<b>${title}</b></div><div class="fm-view">${body}</div>${homeBar}`;
          enter(scr.querySelector('.fm-view'));
          bind(onHome);
          clearTimeout(idle);
          idle = ctx.after(10000, () => {
            ctx.status('Nothing happened for 10 seconds, so Homescreen+ went back home on its own.');
            (onHome || home)();
          });
        };
        const finish = () => {
          clearTimeout(idle);
          home();
          ctx.face('aisha', 'happy');
          ctx.say('aisha', 'Home again. Same place as always.');
          const m1 = state.data.m1;
          const cmp = m1 && m1.t ? ` On the ordinary tablet: ${m1.wrong} wrong tap${m1.wrong === 1 ? '' : 's'}, ${m1.t.toFixed(1)}s.` : '';
          done(`Called Maya in ${d.t.toFixed(1)}s with ${d.wrong} wrong tap${d.wrong === 1 ? '' : 's'}.${cmp}`);
        };
        const pic = (t) => `<span class="fm-tile__pic" style="background:${t.bg}">${portrait(t.o)}</span>`;
        const other = (id, t) => {
          if (id === 'settings') return `<div class="fm-locked">${HP.lock}<b>Settings</b><small>Managed by Caregiver</small></div>`;
          if (id === 'family' || id === 'photos') return `<div class="fm-album" aria-hidden="true">${[FAM.maya, FAM.son, FAM.husband].map(pic).join('')}</div>`;
          if (t.o) return `<div class="fm-locked">${pic(t)}<b>${t.name}</b><small>${t.label}</small></div>`;
          return `<div class="fm-locked">${t.icon}<b>${t.name}</b></div>`;
        };
        function bind(onHome) {
          scr.querySelector('.fm-home').addEventListener('click', () => (onHome || home)());
          scr.querySelector('.fm-vback')?.addEventListener('click', () => (onHome || home)());
          scr.querySelectorAll('.fm-tile').forEach((b) => b.addEventListener('click', () => {
            const id = b.dataset.t;
            const t = all.get(id);
            if (id === 'call') {
              view('Who do you want to call?', `<div class="fm-grid fm-grid--people" role="group" aria-label="People to call">${people.map(([pid, p]) => `<button type="button" class="fm-tile fm-tile--person" data-t="${pid}">${pic(p)}<span class="fm-tile__name">${pid === 'maya' ? `Maya<small>${p.label}</small>` : p.label}</span></button>`).join('')}</div>`, null, true);
              ctx.after(30, () => scr.querySelector('.fm-tile').focus({ preventScroll: true }));
              return;
            }
            if (id === 'maya') {
              d.t = (performance.now() - d.t0) / 1000;
              d.called = true;
              view('Calling Maya', `<div class="fm-call"><span class="fm-call__face">${portrait(MAYA)}</span><b>Hi Mum!</b><span class="fm-call__live"><i></i>Connected</span></div>`, finish);
              ctx.face('aisha', 'happy');
              ctx.say('maya', 'Hi Mum! Lovely to see you.');
              ctx.status('Connected. Now press the purple HOME bar.');
              ctx.after(30, () => scr.querySelector('.fm-home').focus({ preventScroll: true }));
              return;
            }
            d.wrong += 1;
            view(t.o ? t.label : t.name, other(id, t));
            ctx.say('aisha', 'Not this one. HOME is right there.');
            ctx.after(30, () => scr.querySelector('.fm-home').focus({ preventScroll: true }));
          }));
        }
        home();
        ctx.face('aisha', 'calm');
        ctx.say('aisha', 'Oh, it looks like my photo frame.');
        ctx.after(1500, () => {
          if (d.called) return;
          toast(scr, ctx, 'Update installed. Your tiles stay where they are.');
          scr.querySelectorAll('.fm-tile').forEach((b, i) => ctx.anim(b, [{ transform: 'rotate(0)' }, { transform: 'rotate(-2deg)' }, { transform: 'rotate(2deg)' }, { transform: 'rotate(0)' }], { duration: 360, delay: i * 30, easing: 'ease-in-out' }));
        });
      },
    },
  ],
  closing: {
    headline: 'Faces worked when menus didn’t, so Homescreen+ is a grid of faces that never moves.',
    body: (s) => {
      const m1 = s.data.m1;
      const you = m1 && m1.t ? `You needed ${m1.wrong} wrong tap${m1.wrong === 1 ? '' : 's'} on the ordinary tablet. ` : '';
      return `${you}Homescreen+ locks a nine-tile photo grid, puts the day, time and place in plain words at the top, keeps a purple HOME bar on every screen and gives carers a separate editor. Our team of four finished 2nd at the Dementia Design Challenge at Birmingham City University. Judges reviewed the prototype, not people living with dementia, so testing with carers comes next.`;
    },
    say: { who: 'aisha', text: 'Same place as always. Thank you.' },
    onShow(ctx) {
      const scr = tablet(ctx, 'fm-tablet--plus');
      scr.innerHTML = `<div class="fm-call"><span class="fm-call__face">${portrait(MAYA)}</span><b>Talk next Sunday, Mum</b><span class="fm-call__live"><i></i>Call ended</span></div><span class="fm-home" aria-hidden="true"><span class="fm-home__ic">${HP.home}</span>HOME</span>`;
      ctx.face('aisha', 'happy');
    },
    cta: 'Read the Homescreen+ case study',
  },
};
