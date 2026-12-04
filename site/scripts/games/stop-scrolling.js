import { person, art } from './game-host.js';

// Stop Scrolling: Drift (gentle stopping cues in the Dynamic Island). Facts from case-studies/drift.
const YOU = { skin: '#e3ad86', hair: '#2a1d18', hairStyle: 'curly', top: '#f2a65a', pose: 'sit' };
const CLIPS = [
  ['#ff9a8b', '#ff6a88', 'cat'], ['#8fd3f4', '#84fab0', 'wave'], ['#fbc2eb', '#a6c1ee', 'dance'],
  ['#fddb92', '#f6a35a', 'food'], ['#c3a1f7', '#7f7fd5', 'cat'], ['#a1f7c3', '#3fb59d', 'wave'],
];
const SHAPE = {
  cat: '<circle cx="50" cy="58" r="26" fill="#fff4e6"/><path d="M28 44L30 20L46 36M72 44L70 20L54 36" fill="#fff4e6"/><circle cx="41" cy="56" r="3.5" fill="#3a2a20"/><circle cx="59" cy="56" r="3.5" fill="#3a2a20"/><path d="M46 66Q50 70 54 66" stroke="#3a2a20" stroke-width="2.5" fill="none"/>',
  wave: '<path d="M0 70Q25 40 50 70T100 70V100H0Z" fill="#fff" opacity=".7"/><circle cx="72" cy="30" r="12" fill="#fff6c8"/>',
  dance: '<circle cx="50" cy="30" r="12" fill="#fff4e6"/><path d="M50 42V70M50 50L30 36M50 50L72 60M50 70L36 92M50 70L66 90" stroke="#fff4e6" stroke-width="7" stroke-linecap="round"/>',
  food: '<path d="M18 52H82Q80 84 50 86Q20 84 18 52Z" fill="#fff4e6"/><path d="M30 50Q34 30 40 50M48 50Q52 26 58 50M64 50Q68 32 72 50" stroke="#fff" stroke-width="4" fill="none"/>',
};
const RAIL = '<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-7.5-10.1A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.8c0 5.5-7.5 10.1-7.5 10.1z" fill="#fff"/></svg><svg viewBox="0 0 24 24"><path d="M12 4c4.7 0 8.5 3.1 8.5 7s-3.8 7-8.5 7c-1 0-2-.1-2.9-.4L5 19.5l1.1-3.4C4.5 14.8 3.5 13 3.5 11c0-3.9 3.8-7 8.5-7z" fill="#fff"/></svg><svg viewBox="0 0 24 24"><path d="M13 5l8 7-8 7v-4.2c-4.6 0-7.6 1.4-10 4.7.9-4.8 3.6-9.1 10-10z" fill="#fff"/></svg>';
const clipHtml = (i) => { const [a, b, s] = CLIPS[i % CLIPS.length]; return `<div class="dr-clip" style="background:linear-gradient(160deg,${a},${b})"><svg viewBox="0 0 100 100" aria-hidden="true">${SHAPE[s]}</svg><span class="dr-clip__cap"><b>@clip.${(i * 37) % 900 + 100}</b><small>♫ original sound</small></span><span class="dr-clip__rail" aria-hidden="true">${RAIL}</span><span class="dr-clip__bar"><i></i></span></div>`; };
const fmt = (m) => `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')}`;
// Drift's mark: a purple disc with a small crescent, as in the deck's onboarding.
const LOGO = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#412ece"/><path d="M14.6 6.4a6 6 0 1 0 3.9 9.8 5 5 0 0 1-3.9-9.8z" fill="#fff"/></svg>';
const SYS = '<svg viewBox="0 0 64 14" aria-hidden="true"><g fill="#fff"><rect x="0" y="9" width="3" height="4" rx="1"/><rect x="4.5" y="6.5" width="3" height="6.5" rx="1"/><rect x="9" y="4" width="3" height="9" rx="1"/><rect x="13.5" y="1.5" width="3" height="11.5" rx="1"/><path d="M28 13l-2.4-2.6a3.4 3.4 0 0 1 4.8 0zM23.4 8.2l1.3 1.4a4.8 4.8 0 0 1 6.6 0l1.3-1.4a6.7 6.7 0 0 0-9.2 0zM21 5.6l1.3 1.4a8.3 8.3 0 0 1 11.4 0L35 5.6a10.2 10.2 0 0 0-14 0z"/><rect x="40.5" y="1.5" width="20" height="11" rx="3.2" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.2"/><rect x="42.5" y="3.5" width="12" height="7" rx="1.8"/><path d="M62 5.5v3.5c.8-.3 1.3-1 1.3-1.75S62.8 5.8 62 5.5z" fill-opacity=".45"/></g></svg>';

function phone(ctx) {
  ctx.play.className = 'gm-play dr-play';
  ctx.play.innerHTML = `<div class="dr-phone"><div class="dr-screen">
    <div class="dr-feed" aria-hidden="true"></div>
    <div class="dr-top" aria-hidden="true"><span class="dr-clock"></span><span class="dr-sys">${SYS}</span></div>
    <div class="dr-tabs" aria-hidden="true"><span>Following</span><b>For You</b></div>
    <div class="dr-freeze" aria-hidden="true">Scrolling paused</div>
    <div class="dr-dim" aria-hidden="true"></div>
    <div class="dr-island" data-mode="idle"><div class="dr-island__row"><span class="dr-island__ic">${LOGO}</span><span class="dr-island__txt"></span><span class="dr-island__end"></span></div>
    <div class="dr-sheet" hidden></div></div></div></div>`;
  const $ = (s) => ctx.play.querySelector(s);
  const ui = {
    clip: 0,
    feed: $('.dr-feed'), isl: $('.dr-island'), txt: $('.dr-island__txt'), end: $('.dr-island__end'), sheet: $('.dr-sheet'), clock: $('.dr-clock'), screen: $('.dr-screen'),
    time(m) { ui.mins = m; ui.clock.textContent = fmt(m); },
    swipe() {
      ui.clip += 1;
      const old = ui.feed.firstElementChild;
      ui.feed.insertAdjacentHTML('beforeend', clipHtml(ui.clip));
      const nu = ui.feed.lastElementChild;
      if (!old || ctx.isStill()) { old?.remove(); return; }
      ctx.anim(old, [{ transform: 'none' }, { transform: 'translateY(-100%)' }], { duration: 340, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
      ctx.anim(nu, [{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.4,0,.2,1)' });
      ctx.after(350, () => old.remove());
    },
    mode() { ui.isl.dataset.mode = !ui.sheet.hidden ? 'card' : ui.txt.textContent ? 'pill' : 'idle'; },
    island(text, ms, end = '') {
      ui.txt.textContent = text || '';
      ui.end.textContent = text ? end : '';
      ui.mode();
      if (text) ctx.announce(`Dynamic Island: ${text}${end ? `, ${end}` : ''}`);
      if (ms) ctx.after(ms, () => ui.island(''));
    },
    card(html) {
      ui.sheet.innerHTML = html || '';
      ui.sheet.hidden = !html;
      ui.mode();
      if (html) ctx.anim(ui.sheet, [{ opacity: 0, transform: 'translateY(-8px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 120, easing: 'cubic-bezier(.2,.9,.3,1.1)', fill: 'backwards' });
    },
    freeze(on) { ui.screen.classList.toggle('is-frozen', !!on); },
    dim(on) { ui.screen.classList.toggle('is-dim', !!on); },
    nudge() { ctx.anim(ui.isl, [{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-2px)' }, { transform: 'translateX(0)' }], { duration: 320, easing: 'ease-out' }); },
    off(on) { ctx.stage.classList.toggle('dr-dark', !!on); },
  };
  ui.feed.innerHTML = clipHtml(0);
  ui.off(false);
  return ui;
}

export default {
  id: 'stop-scrolling',
  project: 'Drift',
  title: 'Stop Scrolling',
  caseUrl: 'case-studies/drift/',
  sceneAlt: 'A cosy bedroom at night. You sit up in bed under a duvet, lit by a phone. Through the window, a crescent moon and rooftops.',
  kicker: '3 short missions · about a minute · keyboard friendly',
  blurb: 'It’s past midnight, you have a 9am lecture and the feed never ends. Drift puts gentle stopping cues in the iPhone’s Dynamic Island instead of a padlock. See how each step feels.',
  speakers: {
    you: { name: 'You', x: '3%', y: '5%', w: '36%', nx: '3%', ny: '3%', nw: '60%', tail: '30%' },
  },
  stage: (p) => ({
    bg: `<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      ${art.sky('drWall', '#25295c', '#3a3f7e')}
      <rect x="250" y="50" width="250" height="180" rx="22" fill="#5b4a7a"/><rect x="262" y="62" width="226" height="156" rx="14" fill="#141a3f"/>
      ${art.stars([[290, 90], [330, 120, 1.5], [380, 84], [430, 110, 1.6], [460, 80], [300, 160, 1.4], [350, 70, 1.2]])}
      <circle cx="440" cy="128" r="22" fill="#fff1b8"/><circle cx="430" cy="120" r="20" fill="#141a3f"/>
      <path d="M262 218V184H290V170H322V190H350V160H380V196H420V176H452V200H488V218Z" fill="#232a5a"/>
      <rect x="306" y="176" width="6" height="8" fill="#ffd77a"/><rect x="360" y="170" width="6" height="8" fill="#ffd77a"/><rect x="430" y="186" width="6" height="8" fill="#ffd77a"/>
      <path d="M375 62V218M262 140H488" stroke="#5b4a7a" stroke-width="7"/>
      <rect x="560" y="80" width="80" height="60" rx="8" fill="#e9a7a0" opacity=".55" transform="rotate(4 600 110)"/><rect x="600" y="150" width="54" height="70" rx="8" fill="#9fd1c6" opacity=".5" transform="rotate(-5 620 180)"/>
      <rect y="372" width="800" height="78" fill="#2a2450"/>
      <rect x="20" y="210" width="40" height="170" rx="18" fill="#6c4f86"/>
      <rect x="20" y="300" width="560" height="96" rx="30" fill="#4c3d6e"/>
      <rect x="590" y="300" width="96" height="84" rx="12" fill="#6c4f86"/><rect x="600" y="312" width="76" height="8" rx="4" fill="#8a6aa6"/>
      <circle cx="640" cy="250" r="90" fill="#ffd77a" opacity=".1"/><path d="M640 300V262" stroke="#3b2f52" stroke-width="6"/><path d="M616 262L626 228H654L664 262Z" fill="#ffcf73" class="dr-lamp"/>
    </svg>`,
    cast: [
      { id: 'pillow', svg: '<svg viewBox="0 0 200 80" aria-hidden="true"><rect x="4" y="6" width="192" height="70" rx="34" fill="#f4eefc"/><path d="M30 30Q100 50 170 30" stroke="#d9cdee" stroke-width="5" fill="none"/></svg>', x: '5%', b: '30%', w: '24%', nx: '-4%', nb: '26%', nw: '58%', z: 1 },
      { id: 'you', svg: person(YOU), x: '9%', b: '13%', w: '17%', nx: '6%', nb: '10%', nw: '40%', z: 2, face: p === 'end' ? 'sleepy' : 'calm' },
      { id: 'duvet', svg: '<svg viewBox="0 0 400 120" aria-hidden="true"><path d="M0 40Q60 6 140 24Q230 44 300 18Q356 2 384 28Q398 42 398 70V108Q398 120 384 120H0Z" fill="#8bb8e8"/><path d="M0 64Q100 40 200 62T400 56" stroke="#a9cdf2" stroke-width="10" fill="none"/><g fill="#6f9fd6"><circle cx="60" cy="92" r="6"/><circle cx="160" cy="96" r="6"/><circle cx="260" cy="90" r="6"/><circle cx="350" cy="96" r="6"/></g><rect x="122" y="8" width="26" height="40" rx="6" fill="#20243f" transform="rotate(-12 135 28)" class="dr-mini"/></svg>', x: '2%', b: '9%', w: '70%', nx: '-6%', nb: '7%', nw: '128%', z: 3 },
    ],
  }),
  intro: [
    { who: 'note', text: '1:12am. Lecture at 9.' },
    { who: 'you', text: 'Just one more clip. Then sleep.' },
  ],
  onIntro(ctx) { phone(ctx).time(72); ctx.face('you', 'calm'); },
  missions: [
    {
      title: 'Notice',
      prompt: 'Swipe through a few clips. Keep an eye on the black pill at the top of the phone.',
      helper: 'Press the swipe button, or click the phone screen.',
      mount(controls, _s, done, ctx) {
        const ui = phone(ctx);
        let mins = 22;
        let shown = false;
        ui.time(72);
        const go = ctx.btn('Swipe to next clip <span aria-hidden="true">↓</span>', 'gm-btn--go');
        controls.appendChild(go);
        const step = () => {
          ui.swipe();
          mins += 3;
          ui.time(ui.mins + 3);
          if (ui.clip === 2) ctx.say('you', 'Ha. One more.');
          if (ui.clip >= 4 && !shown) {
            shown = true;
            ui.island(`${mins} min on`, 3200);
            ctx.after(900, () => {
              ctx.face('you', 'worried');
              ctx.say('you', `Oh. ${mins} minutes already?`);
            });
            done('That’s Notice: a quick banner with your active minutes. It shrinks away and the video keeps playing.');
          }
        };
        go.addEventListener('click', step);
        ui.screen.addEventListener('click', step);
      },
    },
    {
      title: 'Pause and wrap-up',
      prompt: 'Still scrolling at 1:30am. Drift offers a 10-second reset. Put the phone down, or keep watching with a 3-minute wrap-up.',
      mount(controls, _s, done, ctx) {
        const ui = phone(ctx);
        ui.time(90);
        ctx.face('you', 'calm');
        let n = 10;
        ui.island('10-second reset', 0, '0:10');
        ui.card('<div class="dr-reset"><b class="dr-reset__n">10</b><span><b>Take ten seconds</b><small>No rush. Your choice.</small></span><span class="dr-prog"><i></i></span></div>');
        const num = ui.sheet.querySelector('.dr-reset__n');
        ctx.after(60, () => ui.sheet.classList.add('is-running'));
        const tick = ctx.every(1000, () => {
          n -= 1;
          if (n > 0) { num.textContent = n; ui.end.textContent = `0:${String(n).padStart(2, '0')}`; return; }
          clearInterval(tick);
          num.textContent = '✓';
          ui.end.textContent = 'Done';
          ctx.announce('Reset done. Your choice.');
        });
        const down = ctx.btn('Put the phone down', 'gm-btn--go');
        const keep = ctx.btn('Keep watching, wrap up in 3 min');
        controls.append(down, keep);
        const lock = () => { down.disabled = true; keep.disabled = true; clearInterval(tick); };
        down.addEventListener('click', () => {
          lock();
          ui.card('');
          ui.island('');
          ui.off(true);
          ctx.face('you', 'sleepy');
          ctx.say('you', 'Okay. Phone down.');
          done('You stopped on your own. The reset only made room for it.');
        });
        keep.addEventListener('click', () => {
          lock();
          ui.card('');
          let left = 180;
          ui.isl.classList.add('is-wrap');
          ui.island('Wrap up', 0, '3:00');
          ui.freeze(true);
          ctx.status('Scrolling froze when wrap-up started, so you finish this clip. The 3-minute timer is sped up for the demo.');
          ctx.say('you', 'Fine, three more minutes.');
          const id = ctx.every(100, () => {
            left -= 4;
            if (left > 0) { ui.end.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; return; }
            clearInterval(id);
            ui.island('Time to wrap up', 0, '0:00');
            ctx.face('you', 'sleepy');
            ctx.say('you', 'That was a tidy place to stop.');
            done('Wrap-up freezes the feed and gives a three-minute finish, so ending feels tidy rather than abrupt.');
          });
        });
      },
    },
    {
      title: 'Bedtime hold',
      prompt: 'It’s 1:45am. Late at night, tapping outside won’t dismiss Drift. Close the app, or press and hold to continue.',
      helper: 'To hold with a keyboard, keep Space or Enter pressed.',
      mount(controls, _s, done, ctx) {
        const ui = phone(ctx);
        ui.time(105);
        ctx.face('you', 'sleepy');
        ui.island('Bedtime', 0, '1:45');
        ui.dim(true);
        ui.card('<div class="dr-bed"><span class="dr-bed__moon" aria-hidden="true">☾</span><span><b>It’s late</b><small>Close the app, or hold to continue.</small></span><span class="dr-prog dr-prog--hold"><i></i></span></div>');
        const sleep = ctx.btn('Close the app', 'gm-btn--go');
        const hold = ctx.btn('<span class="dr-hold__fill" aria-hidden="true"></span><span>Press and hold to continue</span>', 'dr-hold');
        ui.screen.addEventListener('click', () => {
          if (over) return;
          ui.nudge();
          ctx.status('Tapping outside won’t dismiss it at this level. Close the app or hold to continue.');
        });
        controls.append(sleep, hold);
        let t0 = 0;
        let raf = 0;
        let over = false;
        const end = () => { over = true; sleep.disabled = true; hold.disabled = true; cancelAnimationFrame(raf); };
        const tick = () => {
          const p = Math.min(1, (performance.now() - t0) / 1500);
          hold.style.setProperty('--p', p);
          ui.isl.style.setProperty('--p', p);
          if (p < 1) { raf = requestAnimationFrame(tick); return; }
          end();
          ui.card('');
          ui.island('');
          ui.dim(false);
          ctx.face('you', 'calm');
          ctx.say('you', 'Okay, but I chose this one.');
          done('A deliberate hold, not an accidental tap. A round-one tester called our old extra-minutes step repetitive, so it became this.');
        };
        const start = () => { if (over || t0) return; t0 = performance.now(); hold.classList.add('is-holding'); raf = requestAnimationFrame(tick); };
        const stop = () => {
          if (over || !t0) return;
          cancelAnimationFrame(raf);
          t0 = 0;
          hold.classList.remove('is-holding');
          hold.style.setProperty('--p', 0);
          ui.isl.style.setProperty('--p', 0);
          ctx.status('Let go early, so nothing happens. A sleepy tap can’t skip it.');
        };
        hold.addEventListener('pointerdown', (e) => { e.preventDefault(); start(); });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => hold.addEventListener(ev, stop));
        hold.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } });
        hold.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') stop(); });
        hold.addEventListener('contextmenu', (e) => e.preventDefault());
        sleep.addEventListener('click', () => {
          end();
          ui.card('');
          ui.island('');
          ui.dim(false);
          ui.off(true);
          ctx.say('you', 'Zzz.');
          done('Phone down, and Drift never had to lock anything.');
        });
      },
    },
  ],
  closing: {
    phase: 'end',
    headline: 'None of our 20 survey respondents found existing restriction tools very helpful.',
    body: () => 'All four people we interviewed had deleted their blocker apps. So Drift scales gently instead: notice, pause, wrap-up, then a bedtime hold. After round one, an extra timer became one honest press-and-hold, and round-two testers called the pause prompt supportive rather than bossy. We only tested Figma clicks with two testers, so a week on real phones comes next.',
    say: { who: 'you', text: 'Zzz. Night night.' },
    onShow(ctx) { const ui = phone(ctx); ui.time(106); ui.off(true); },
    cta: 'Read the Drift case study',
  },
};
