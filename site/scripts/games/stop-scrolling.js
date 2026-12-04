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
const clipHtml = (i) => { const [a, b, s] = CLIPS[i % CLIPS.length]; return `<div class="dr-clip" style="background:linear-gradient(160deg,${a},${b})"><svg viewBox="0 0 100 100" aria-hidden="true">${SHAPE[s]}</svg><span class="dr-clip__cap">@clip.${(i * 37) % 900 + 100}</span><span class="dr-clip__heart" aria-hidden="true">♥</span></div>`; };
const fmt = (m) => `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')}`;

function phone(ctx) {
  ctx.play.className = 'gm-play dr-play';
  ctx.play.innerHTML = `<div class="dr-phone"><div class="dr-screen">
    <div class="dr-feed" aria-hidden="true"></div><span class="dr-clock" aria-hidden="true"></span>
    <div class="dr-island"><span class="dr-island__txt"></span></div>
    <div class="dr-sheet" hidden></div></div></div>`;
  const $ = (s) => ctx.play.querySelector(s);
  const ui = {
    clip: 0,
    feed: $('.dr-feed'), isl: $('.dr-island'), txt: $('.dr-island__txt'), sheet: $('.dr-sheet'), clock: $('.dr-clock'), screen: $('.dr-screen'),
    time(m) { ui.mins = m; ui.clock.textContent = fmt(m); },
    swipe() {
      ui.clip += 1;
      const old = ui.feed.firstElementChild;
      ui.feed.insertAdjacentHTML('beforeend', clipHtml(ui.clip));
      const nu = ui.feed.lastElementChild;
      if (!old || ctx.isStill()) { old?.remove(); return; }
      ctx.anim(old, [{ transform: 'none' }, { transform: 'translateY(-100%)' }], { duration: 320, easing: 'ease-in', fill: 'forwards' });
      ctx.anim(nu, [{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 360, easing: 'ease-out' });
      ctx.after(330, () => old.remove());
    },
    island(text, ms) {
      ui.txt.textContent = text || '';
      ui.isl.classList.toggle('is-open', !!text);
      if (text) ctx.announce(`Dynamic Island: ${text}`);
      if (ms) ctx.after(ms, () => ui.island(''));
    },
    card(html) {
      ui.sheet.innerHTML = html || '';
      ui.sheet.hidden = !html;
      if (html) ctx.anim(ui.sheet, [{ transform: 'translateY(-30%) scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 460 });
    },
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
      prompt: 'Still scrolling at 1:30am. Drift offers a breathing pause. Put the phone down, or keep watching with a short wrap-up.',
      mount(controls, _s, done, ctx) {
        const ui = phone(ctx);
        ui.time(90);
        ctx.face('you', 'calm');
        ui.island('Take a breath?');
        ctx.after(700, () => ui.card('<div class="dr-breathe"><span class="dr-breathe__dot"></span><b>Breathe in, breathe out</b><small>No rush. Your choice.</small></div>'));
        const down = ctx.btn('Put the phone down', 'gm-btn--go');
        const keep = ctx.btn('Keep watching, wrap up in 3 min');
        controls.append(down, keep);
        const lock = () => { down.disabled = true; keep.disabled = true; };
        down.addEventListener('click', () => {
          lock();
          ui.card('');
          ui.island('');
          ui.off(true);
          ctx.face('you', 'sleepy');
          ctx.say('you', 'Okay. Phone down.');
          done('You stopped on your own. The pause only made room for it.');
        });
        keep.addEventListener('click', () => {
          lock();
          ui.card('');
          let left = 180;
          ui.island('3:00 to wrap up');
          ctx.status('The 3-minute wrap-up timer, sped up for the demo.');
          ctx.say('you', 'Fine, three more minutes.');
          const id = ctx.every(100, () => {
            left -= 4;
            if (ui.clip < 40 && left % 24 === 0) ui.swipe();
            if (left > 0) { ui.txt.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} to wrap up`; return; }
            clearInterval(id);
            ui.island('Time to wrap up');
            ctx.face('you', 'sleepy');
            ctx.say('you', 'That was a tidy place to stop.');
            done('Wrap-up gives a three-minute finish, so ending feels tidy rather than abrupt.');
          });
        });
      },
    },
    {
      title: 'Bedtime hold',
      prompt: 'It’s 1:45am. Late at night, dismissing isn’t a quick tap. Go to sleep, or press and hold to stay on.',
      helper: 'To hold with a keyboard, keep Space or Enter pressed.',
      mount(controls, _s, done, ctx) {
        const ui = phone(ctx);
        ui.time(105);
        ctx.face('you', 'sleepy');
        ui.island('Bedtime');
        ui.card('<div class="dr-bed"><span aria-hidden="true">☾</span><b>It’s late</b><small>Hold to keep watching</small></div>');
        const sleep = ctx.btn('Go to sleep', 'gm-btn--go');
        const hold = ctx.btn('<span class="dr-hold__fill" aria-hidden="true"></span><span>Press and hold to stay on</span>', 'dr-hold');
        controls.append(sleep, hold);
        let t0 = 0;
        let raf = 0;
        let over = false;
        const end = () => { over = true; sleep.disabled = true; hold.disabled = true; cancelAnimationFrame(raf); };
        const tick = () => {
          const p = Math.min(1, (performance.now() - t0) / 1500);
          hold.style.setProperty('--p', p);
          if (p < 1) { raf = requestAnimationFrame(tick); return; }
          end();
          ui.card('');
          ui.island('');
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
