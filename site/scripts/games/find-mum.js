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
const APPS = [
  { id: 'settings', label: 'Settings', c: '#6b7280', i: I('<circle cx="12" cy="12" r="3.5"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>') },
  { id: 'clock', label: 'Clock', c: '#1f2937', i: I('<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>') },
  { id: 'weather', label: 'Weather', c: '#3b82c4', i: I('<circle cx="9" cy="9" r="3.5"/><path d="M8 18h9a3 3 0 0 0 0-6 4 4 0 0 0-7.5 1"/>') },
  { id: 'store', label: 'Store', c: '#2f6fd6', i: I('<path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0"/>') },
  { id: 'notes', label: 'Notes', c: '#c58a00', i: I('<rect x="5" y="4" width="14" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>') },
  { id: 'news', label: 'News', c: '#c2410c', i: I('<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M7 9h6M7 13h10M7 16h10"/>') },
  { id: 'music', label: 'Music', c: '#be185d', i: I('<path d="M9 17V6l10-2v11"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="15" r="2"/>') },
  { id: 'calendar', label: 'Calendar', c: '#b91c1c', i: I('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>') },
  { id: 'mail', label: 'Mail', c: '#0e7490', i: I('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 7l9 6 9-6"/>') },
  { id: 'camera', label: 'Camera', c: '#374151', i: I('<rect x="3" y="7" width="18" height="12" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8 7l2-3h4l2 3"/>') },
  { id: 'contacts', label: 'Contacts', c: '#4d7c0f', i: I('<circle cx="12" cy="9" r="3.5"/><path d="M5 20c1-4 4-5.5 7-5.5s6 1.5 7 5.5"/>') },
  { id: 'maya', label: 'Maya', c: '#fde2d4', face: true },
];
const PUR = '#5b3f8c';
const LOST = ['That’s not Maya. What’s this now?', 'Oh dear. How do I get back?', 'She was in the corner yesterday…', 'Why does it keep moving?'];
const DEEP = ['Settings', 'Display', 'Text and layout', 'Advanced', 'Developer options'];

const shuffle = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const appTile = (a) => `${a.face ? `<span class="fm-ic fm-ic--face">${portrait(MAYA)}</span>` : `<span class="fm-ic" style="background:${a.c}">${a.i}</span>`}<span class="fm-lbl">${a.label}</span>`;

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
    scr.innerHTML = `<div class="fm-wall"><div class="fm-ring"><span class="fm-ic fm-ic--face">${portrait(MAYA)}</span><b>Maya is calling…</b></div></div>`;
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
        scr.innerHTML = `<div class="fm-bar"><span>18:02</span><span>●●● 4G</span></div><div class="fm-grid fm-grid--os" role="group" aria-label="Tablet apps">${order.map(() => '<button type="button" class="fm-app"></button>').join('')}</div>`;
        const btns = [...scr.querySelectorAll('.fm-app')];
        const paint = () => btns.forEach((b, i) => { b.innerHTML = appTile(order[i]); b.dataset.app = order[i].id; });
        const reshuffle = (msg) => {
          let next = shuffle(APPS);
          while (next[11].id === 'maya' || next.findIndex((a) => a.id === 'maya') === order.findIndex((a) => a.id === 'maya')) next = shuffle(APPS);
          order = next;
          toast(scr, ctx, msg);
          if (ctx.isStill()) return paint();
          btns.forEach((b, i) => ctx.anim(b, [{ transform: 'scale(1)' }, { transform: 'scale(.2) rotate(-8deg)', opacity: 0.2 }], { duration: 200, delay: i * 18, easing: 'ease-in', fill: 'forwards' }));
          ctx.after(200 + 12 * 18, () => {
            paint();
            btns.forEach((b, i) => ctx.anim(b, [{ transform: 'scale(.2) rotate(8deg)', opacity: 0.2 }, { transform: 'scale(1)', opacity: 1 }], { duration: 420, delay: i * 25 }));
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
          pane.innerHTML = `<div class="fm-app-top"><button type="button" class="fm-back" aria-label="Back to home screen">‹</button><b>${app.label}</b></div><div class="fm-lines"><i></i><i></i><i></i><i></i></div>`;
          scr.querySelector('.fm-grid').inert = true;
          scr.appendChild(pane);
          ctx.anim(pane, [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 280, easing: 'ease-out' });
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
          scr.innerHTML = `<div class="fm-call"><span class="fm-call__face">${portrait(MAYA)}</span><b>Connected to Maya</b></div>`;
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
          scr.innerHTML = `<div class="fm-bar"><span>18:06</span><span>●●● 4G</span></div>
            <div class="fm-set"><div class="fm-app-top"><button type="button" class="fm-back" aria-label="Back one level">‹</button><b>${DEEP[depth]}</b></div>
            <div class="fm-crumbs">${DEEP.slice(0, depth + 1).join(' › ')}</div>
            <div class="fm-list">${['Font size and style', 'Screen zoom', 'Edge panels', 'Navigation type'].map((t) => `<button type="button" class="fm-row">${t}<span aria-hidden="true">›</span></button>`).join('')}</div>
            <button type="button" class="fm-gesture" aria-label="Gesture bar"></button></div>`;
          scr.querySelector('.fm-back').addEventListener('click', () => {
            taps += 1;
            depth -= 1;
            if (depth < 0) {
              scr.innerHTML = `<div class="fm-bar"><span>18:07</span><span>●●● 4G</span></div><div class="fm-grid fm-grid--os">${shuffle(APPS).map((a) => `<span class="fm-app">${appTile(a)}</span>`).join('')}</div>`;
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
      prompt: 'Same tablet, now with Homescreen+. The nine photo tiles never move and the purple HOME bar is always there. Call Maya, then press HOME.',
      helper: 'An update is about to land. Watch what happens.',
      mount(_c, state, done, ctx) {
        const d = { t0: performance.now(), wrong: 0, called: false };
        const scr = tablet(ctx, 'fm-tablet--plus');
        const tiles = [
          ['maya', FAM.maya], ['son', FAM.son], ['husband', FAM.husband],
          ['photos', { name: 'Photos', icon: I('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M3 17l5-4 4 3 3-2 6 4"/>', PUR) }], ['call', { name: 'Call', icon: I('<path d="M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z"/>', PUR) }], ['music', { name: 'Music', icon: APPS[6].i.replace('#fff', PUR) }],
          ['doctor', FAM.doctor], ['today', { name: 'Today', icon: APPS[7].i.replace('#fff', PUR) }], ['help', { name: 'Need help', icon: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>', PUR) }],
        ];
        const homeBar = '<button type="button" class="fm-home">HOME</button>';
        let idle = null;
        const home = () => {
          clearTimeout(idle);
          scr.innerHTML = `<div class="fm-ctx">Sunday evening · You are at home</div>
            <div class="fm-grid fm-grid--plus" role="group" aria-label="Homescreen+ tiles">${tiles.map(([id, t]) => `<button type="button" class="fm-tile" data-t="${id}">${t.o ? `<span class="fm-tile__pic" style="background:${t.bg}">${portrait(t.o)}</span>` : `<span class="fm-tile__icon">${t.icon}</span>`}<span class="fm-tile__name">${t.name}${t.who ? `<small>${t.who}</small>` : ''}</span></button>`).join('')}</div>${homeBar}`;
          bind();
        };
        const view = (title, body, onHome) => {
          scr.innerHTML = `<div class="fm-ctx">${title}</div><div class="fm-view">${body}</div>${homeBar}`;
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
        function bind(onHome) {
          scr.querySelector('.fm-home').addEventListener('click', () => (onHome || home)());
          scr.querySelectorAll('.fm-tile').forEach((b) => b.addEventListener('click', () => {
            const id = b.dataset.t;
            const t = tiles.find((x) => x[0] === id)[1];
            if (id === 'maya') {
              d.t = (performance.now() - d.t0) / 1000;
              d.called = true;
              view('Calling Maya', `<div class="fm-call"><span class="fm-call__face">${portrait(MAYA)}</span><b>Hi Mum!</b></div>`, finish);
              ctx.face('aisha', 'happy');
              ctx.say('maya', 'Hi Mum! Lovely to see you.');
              ctx.status('Connected. Now press the purple HOME bar.');
              ctx.after(30, () => scr.querySelector('.fm-home').focus({ preventScroll: true }));
              return;
            }
            d.wrong += 1;
            view(t.name, `<p class="fm-view__msg">${t.who ? `${t.name}, ${t.who.toLowerCase()}` : t.name}</p>`);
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
      scr.innerHTML = `<div class="fm-call"><span class="fm-call__face">${portrait(MAYA)}</span><b>Talk next Sunday, Mum</b></div>`;
      ctx.face('aisha', 'happy');
    },
    cta: 'Read the Homescreen+ case study',
  },
};
