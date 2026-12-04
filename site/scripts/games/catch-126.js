import { person, art } from './game-host.js';

// Catch the 126: AccoBus (accessible bus ticketing). Facts from case-studies/accobus.
const MARCUS = { skin: '#7d543d', hair: '#1b1b1b', top: '#2f6db0', bottom: '#3b4252', chair: true };
const AMARA = { skin: '#8a5a3c', hair: '#2a1a14', hairStyle: 'curly', top: '#e39a2d', bottom: '#5a4a6a', glasses: true };
const SOPHIE = { skin: '#f0c4a4', hair: '#b8652f', hairStyle: 'long', top: '#6f9a58', bottom: '#4b5a78', pose: 'sit' };

const BUS = `<svg viewBox="0 0 420 200" aria-hidden="true"><defs><filter id="abBlur"><feGaussianBlur stdDeviation="4"/></filter></defs>
  <rect class="ab-ramp" x="20" y="176" width="100" height="9" rx="3" fill="#9aa3ad"/>
  <rect x="10" y="10" width="400" height="160" rx="28" fill="#d8433b"/><rect x="10" y="126" width="400" height="44" rx="20" fill="#b5332c"/>
  <rect x="20" y="18" width="96" height="32" rx="7" fill="#1b1b1b"/><text class="ab-num" x="68" y="43" text-anchor="middle" fill="#ffcf3a" font-size="25" font-weight="800" font-family="system-ui,sans-serif">126</text>
  ${[136, 192, 248, 304, 360].map((x) => `<rect x="${x}" y="30" width="44" height="56" rx="9" fill="#cfe8f5"/>`).join('')}
  <rect x="24" y="58" width="88" height="104" rx="8" fill="#2f3b4c"/><rect class="ab-door" x="30" y="64" width="76" height="92" rx="5" fill="#9fc6dd"/><path d="M68 64V156" stroke="#2f3b4c" stroke-width="4"/>
  <g transform="translate(136 96)"><rect width="44" height="26" rx="6" fill="#fff"/><g fill="#1d4f9a"><circle cx="20" cy="6" r="3"/><path d="M17 10h6v6h6l3 6h-4l-2-3h-9z"/><circle cx="17" cy="20" r="5" fill="none" stroke="#1d4f9a" stroke-width="2"/></g></g>
  <g fill="#2a2a2a"><circle cx="86" cy="168" r="24"/><circle cx="336" cy="168" r="24"/></g><g fill="#c9ced6"><circle cx="86" cy="168" r="10"/><circle cx="336" cy="168" r="10"/></g>
  <rect x="10" y="118" width="12" height="16" rx="4" fill="#ffd86b"/></svg><span class="ab-tag" hidden></span>`;

const street = `<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
  ${art.sky('abSky', '#a9dcef', '#fdf1d8')}<circle cx="650" cy="76" r="34" fill="#fff4c2"/>${art.cloud(170, 70, 1)}${art.cloud(520, 54, 0.8)}
  <g fill="#c4d4e4">${[[0, 150, 90], [100, 120, 70], [200, 160, 80], [430, 130, 90], [560, 110, 70], [660, 150, 140]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="200" rx="10"/>`).join('')}</g>
  <rect x="0" y="170" width="190" height="140" fill="#e39b72"/><path d="M-10 176L95 120L200 176Z" fill="#a9563c"/><rect x="40" y="220" width="52" height="90" rx="26" fill="#3f7d5a"/><circle cx="82" cy="266" r="4" fill="#f4d27a"/><rect x="118" y="200" width="50" height="44" rx="6" fill="#fff3d6"/><path d="M143 200V244M118 222H168" stroke="#a9563c" stroke-width="5"/>
  <rect x="200" y="186" width="200" height="124" fill="#efc68e"/><rect x="226" y="212" width="40" height="40" rx="6" fill="#fff3d6"/><rect x="290" y="212" width="40" height="40" rx="6" fill="#fff3d6"/><rect x="350" y="212" width="34" height="40" rx="6" fill="#fff3d6"/>
  <rect x="410" y="176" width="180" height="134" fill="#d98b6a"/><rect x="430" y="200" width="56" height="38" rx="6" fill="#fff3d6"/><rect x="510" y="200" width="56" height="38" rx="6" fill="#fff3d6"/>
  ${art.tree(640, 278, 1.1)}<rect x="690" y="190" width="110" height="120" fill="#e7b07e"/>
  <rect y="304" width="800" height="62" fill="#8c8f99"/><path d="M0 334H800" stroke="#e8e2d0" stroke-width="5" stroke-dasharray="34 26"/>
  <rect y="362" width="800" height="88" fill="#efe3cc"/><path d="M0 362H800" stroke="#c9b89a" stroke-width="6"/>
  <path d="M760 362V210" stroke="#3a3f4a" stroke-width="7"/><circle cx="760" cy="210" r="26" fill="#d8433b"/><circle cx="760" cy="210" r="18" fill="#fff"/><text x="760" y="216" text-anchor="middle" font-size="15" font-weight="800" fill="#1b1b1b" font-family="system-ui,sans-serif">BUS</text>
</svg>`;

const inside = `<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
  <rect width="800" height="450" fill="#f2e3c6"/><rect y="0" width="800" height="40" fill="#e6d3b0"/>
  <rect x="0" y="70" width="800" height="150" fill="#bfe3f2"/>
  <g class="ab-pass">${[0, 1].map((k) => `<g transform="translate(${k * 800} 0)">${[[20, 120, 90, '#d98b6a'], [130, 140, 70, '#efc68e'], [220, 110, 110, '#e39b72'], [360, 150, 80, '#c4d4e4'], [460, 124, 100, '#d98b6a'], [590, 136, 80, '#efc68e'], [690, 116, 100, '#e7b07e']].map(([x, y, w, c]) => `<rect x="${x}" y="${y}" width="${w}" height="120" rx="8" fill="${c}"/>`).join('')}${art.tree(320, 190, 0.6)}${art.tree(560, 196, 0.5)}</g>`).join('')}</g>
  <g fill="#e6d3b0">${[0, 196, 396, 596, 792].map((x) => `<rect x="${x - 8}" y="66" width="16" height="158"/>`).join('')}</g><rect y="216" width="800" height="12" fill="#d9c49d"/>
  <circle cx="400" cy="24" r="16" fill="#5d6270"/><g fill="#2e323c">${[-6, 0, 6].map((d) => `<circle cx="${400 + d}" cy="24" r="2"/>`).join('')}</g>
  <path d="M150 40V400M640 40V400" stroke="#f2c230" stroke-width="10" stroke-linecap="round"/>
  <rect y="380" width="800" height="70" fill="#7d7f87"/>
  ${[60, 420].map((x) => `<g transform="translate(${x} 250)"><rect width="300" height="110" rx="24" fill="#3c6fb0"/><g fill="#5b8bd0">${[30, 90, 150, 210, 270].map((cx) => `<circle cx="${cx}" cy="40" r="7"/><circle cx="${cx - 15}" cy="78" r="7"/>`).join('')}</g><rect y="100" width="300" height="34" rx="12" fill="#2e5a94"/></g>`).join('')}
</svg>`;

function dev(ctx, html, cls = '') {
  ctx.play.className = 'gm-play ab-play';
  ctx.play.innerHTML = `<div class="ab-dev ${cls}">${html}</div>`;
  const d = ctx.play.firstElementChild;
  ctx.anim(d, [{ transform: 'translateY(-20%) scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420 });
  return d;
}
const away = (ctx) => { const d = ctx.play.querySelector('.ab-dev'); if (d) { d.classList.add('is-away'); d.inert = true; } };
function bus(ctx, { num = '126', tag = '', blur = false, ramp = false } = {}) {
  const a = ctx.actor('bus');
  a.querySelector('.ab-num').textContent = num;
  a.querySelector('.ab-num').setAttribute('filter', blur ? 'url(#abBlur)' : 'none');
  const t = a.querySelector('.ab-tag');
  t.hidden = !tag;
  t.textContent = tag;
  t.className = `ab-tag${/free/i.test(tag) ? ' is-ok' : ''}`;
  a.classList.toggle('is-ramp', ramp);
  return a;
}
function drive(ctx, dir, then) {
  const a = ctx.actor('bus');
  const to = { in: 'translateX(0)', out: 'translateX(-190%)', gone: 'translateX(190%)' }[dir];
  const from = dir === 'in' ? 'translateX(190%)' : a.style.transform || 'translateX(0)';
  a.style.transform = to;
  ctx.anim(a, [{ transform: from }, { transform: to }], { duration: dir === 'gone' ? 1 : 1300, easing: dir === 'in' ? 'cubic-bezier(.2,.8,.3,1)' : 'cubic-bezier(.6,0,.9,.4)' });
  if (then) ctx.after(ctx.isStill() ? 50 : 1350, then);
}
const card = (mins, bay, rampOk) => `<button type="button" class="ab-row ab-row--btn" data-bay="${bay ? 'free' : 'taken'}"><span class="ab-badge">126</span><span class="ab-row__main"><b>${mins} min · City Centre</b><span class="ab-st ${bay ? 'is-ok' : 'is-no'}">Wheelchair space ${bay ? 'free' : 'taken'}</span><span class="ab-st ${rampOk ? 'is-ok' : 'is-no'}">Ramp working</span></span></button>`;

export default {
  id: 'catch-126',
  project: 'AccoBus',
  title: 'Catch the 126',
  caseUrl: 'case-studies/accobus/',
  sceneAlt: 'A sunny street of terraced houses with a bus stop. A red route 126 bus pulls in.',
  kicker: '3 riders · 3 short missions · keyboard friendly',
  blurb: 'Three of the four AccoBus personas need the 126 today. Marcus uses a wheelchair, Amara is partially sighted and Sophie is profoundly deaf. Help each of them catch it.',
  speakers: {
    marcus: { name: 'Marcus', x: '3%', y: '5%', w: '38%', nx: '3%', ny: '3%', nw: '64%', tail: '18%' },
    amara: { name: 'Amara', x: '3%', y: '5%', w: '38%', nx: '3%', ny: '3%', nw: '64%', tail: '18%' },
    sophie: { name: 'Sophie', x: '14%', y: '20%', w: '34%', nx: '3%', ny: '3%', nw: '64%', tail: '30%' },
    speaker: { name: 'Driver’s announcement', x: '36%', y: '12%', w: '30%', nx: '20%', ny: '8%', nw: '60%', tail: '40%' },
  },
  stage: (p) => {
    const b = { id: 'bus', svg: BUS, x: '22%', b: '19%', w: '52%', nx: '4%', nb: '22%', nw: '96%', z: 1, cls: 'ab-bus' };
    if (p === 'inside') return { bg: inside, cast: [{ id: 'sophie', svg: person(SOPHIE), x: '16%', b: '18%', w: '15%', nx: '3%', nb: '12%', nw: '34%', z: 2 }] };
    if (p === 'amara') return { bg: street, cast: [b, { id: 'amara', svg: person(AMARA), x: '78%', b: '4%', w: '13%', nx: '64%', nb: '2%', nw: '30%', z: 3 }] };
    if (p === 'all') return { bg: street, cast: [{ ...b, x: '42%' }, { id: 'marcus', svg: person(MARCUS), x: '3%', b: '3%', w: '17%', nx: '0%', nb: '2%', nw: '36%', z: 3, face: 'happy' }, { id: 'amara', svg: person(AMARA), x: '21%', b: '4%', w: '13%', nx: '34%', nb: '2%', nw: '28%', z: 3, face: 'happy' }, { id: 'sophie', svg: person({ ...SOPHIE, pose: 'stand' }), x: '33%', b: '4%', w: '13%', nx: '62%', nb: '2%', nw: '28%', z: 3, face: 'happy' }] };
    return { bg: street, cast: [b, { id: 'marcus', svg: person(MARCUS), x: '4%', b: '3%', w: '17%', nx: '1%', nb: '2%', nw: '40%', z: 3 }] };
  },
  introPhase: 'all',
  intro: [
    { who: 'marcus', text: 'Is the wheelchair space free? I won’t know until it pulls in.' },
    { who: 'amara', text: 'And I can’t read the number until it’s right in front of me.' },
  ],
  onIntro(ctx) { drive(ctx, 'gone'); },
  missions: [
    {
      title: 'Marcus: is the space free?',
      phase: 'marcus',
      prompt: 'Marcus is about to leave home. His usual bus app only says when the 126 is due. Decide what he does.',
      mount(controls, state, done, ctx) {
        drive(ctx, 'gone');
        const old = () => dev(ctx, '<p class="ab-dev__bar ab-dev__bar--old">Bus times</p><div class="ab-row"><span class="ab-badge">126</span><span class="ab-row__main"><b>4 min · City Centre</b><span class="ab-st is-q">Wheelchair space: no info</span></span></div>');
        const acco = () => {
          controls.innerHTML = '';
          const d = dev(ctx, `<p class="ab-dev__bar">AccoBus · mounted view</p><div class="ab-list" role="group" aria-label="Next buses">${card(4, false, true)}${card(12, true, true)}</div>`);
          ctx.status('Pick the bus Marcus should leave for.');
          ctx.say('marcus', 'Now I can see the space before I go.');
          d.querySelectorAll('.ab-row--btn').forEach((b) => b.addEventListener('click', () => {
            if (b.dataset.bay === 'taken') {
              state.errors += 1;
              ctx.face('marcus', 'worried');
              ctx.say('marcus', 'That one’s full. No point rushing out.');
              return;
            }
            away(ctx);
            ctx.face('marcus', 'happy');
            ctx.say('marcus', 'Space is free. I’ll head out.');
            bus(ctx, { tag: 'Wheelchair space free' });
            drive(ctx, 'in', () => {
              bus(ctx, { tag: 'Wheelchair space free', ramp: true });
              const m = ctx.actor('marcus');
              m.style.transform = 'translateX(70%)';
              ctx.anim(m, [{ transform: 'none' }, { transform: 'translateX(70%)' }], { duration: 1200, easing: 'ease-in-out' });
              done('He left home knowing the space was free. Bay, ramp and QR ticket sit one thumb-tap apart on his mounted tablet.');
            });
          }));
          d.querySelector('.ab-row--btn').focus({ preventScroll: true });
        };
        old();
        ctx.face('marcus', 'worried');
        ctx.say('marcus', '4 minutes. But is the space free?');
        const hope = ctx.btn('Leave now and hope');
        const check = ctx.btn('Check AccoBus first', 'gm-btn--go');
        controls.append(hope, check);
        check.addEventListener('click', acco);
        hope.addEventListener('click', () => {
          state.errors += 1;
          controls.innerHTML = '';
          away(ctx);
          bus(ctx, { tag: 'Wheelchair space taken' });
          drive(ctx, 'in', () => {
            ctx.say('marcus', 'The space is taken. Now I wait in the cold.');
            ctx.after(2600, () => drive(ctx, 'out', () => { drive(ctx, 'gone'); acco(); }));
          });
        });
      },
    },
    {
      title: 'Amara: which bus is it?',
      phase: 'amara',
      prompt: 'Buses pull into Amara’s stop one after another. Wave down the 126. Her eyes can’t pick out the number, but the AR bus reader can.',
      helper: 'Wave down a bus, let it pass, or turn on the AR reader.',
      mount(controls, state, done, ctx) {
        const queue = ['50', '9', '126'];
        let i = 0;
        let ar = false;
        let busy = true;
        ctx.play.className = 'gm-play ab-play';
        const toggle = ctx.btn('Turn on AR bus reader');
        toggle.setAttribute('aria-pressed', 'false');
        const wave = ctx.btn('Wave it down', 'gm-btn--go');
        const pass = ctx.btn('Let it pass');
        controls.append(wave, pass, toggle);
        const read = () => {
          if (!ar) { ctx.play.innerHTML = ''; return; }
          const n = queue[i % 3];
          const d = ctx.play.querySelector('.ab-dev') || dev(ctx, '<p class="ab-dev__bar">AccoBus · AR bus reader</p><div class="ab-cam"><span class="ab-cam__label"></span></div>', 'ab-dev--ar');
          d.querySelector('.ab-cam__label').textContent = busy ? 'Looking for a bus…' : n === '126' ? '126 · City Centre · Your bus' : `${n} · Not your bus`;
          if (!busy) ctx.announce(`AR reader: ${d.querySelector('.ab-cam__label').textContent}`);
        };
        const arrive = () => {
          busy = true;
          wave.disabled = pass.disabled = true;
          bus(ctx, { num: queue[i % 3], blur: true });
          read();
          drive(ctx, 'in', () => {
            busy = false;
            wave.disabled = pass.disabled = false;
            read();
            if (!ar) ctx.say('amara', 'Is that a 126? It’s just a blur.');
          });
        };
        const leave = () => { busy = true; wave.disabled = pass.disabled = true; drive(ctx, 'out', () => { i += 1; drive(ctx, 'gone'); arrive(); }); };
        toggle.addEventListener('click', () => {
          ar = !ar;
          toggle.setAttribute('aria-pressed', String(ar));
          toggle.innerHTML = ar ? 'AR bus reader on' : 'Turn on AR bus reader';
          read();
          if (ar) ctx.say('amara', 'Big, clear letters. That I can read.');
        });
        pass.addEventListener('click', () => {
          if (queue[i % 3] === '126') ctx.say('amara', 'Was that mine? I’ll never know.');
          leave();
        });
        wave.addEventListener('click', () => {
          if (queue[i % 3] !== '126') {
            state.errors += 1;
            ctx.face('amara', 'worried');
            ctx.say('amara', `Oh, that was the ${queue[i % 3]}. Sorry, driver.`);
            leave();
            return;
          }
          wave.disabled = pass.disabled = toggle.disabled = true;
          bus(ctx, { num: '126', ramp: true });
          ctx.face('amara', 'happy');
          ctx.say('amara', 'My bus! Right on time.');
          done(ar ? 'The AR reader showed the route number large and clear (the overlay scored 9.79:1 contrast).' : 'Lucky guess! The AR reader would have shown the route number large and clear.');
        });
        drive(ctx, 'gone');
        ctx.after(300, arrive);
      },
    },
    {
      title: 'Sophie: what did they say?',
      phase: 'inside',
      prompt: 'Sophie is profoundly deaf and on the 126. The driver announces a diversion over the speaker. Help her get off at the right stop.',
      mount(controls, _s, done, ctx) {
        ctx.face('sophie', 'calm');
        ctx.say('speaker', '♪ ~~ ~~~ ~ ~~~~ ~~ ♪', { sr: 'The driver makes a spoken announcement. Sophie can’t hear it.' });
        ctx.after(2800, () => { ctx.face('sophie', 'worried'); ctx.say('sophie', 'Everyone’s looking up. Did I miss something?'); });
        ctx.after(5200, () => {
          const d = dev(ctx, '<p class="ab-dev__bar">AccoBus alert</p><div class="ab-alert"><b>Diversion ahead</b><span>This bus won’t stop at your usual stop. Get off at the next one.</span><button type="button" class="gm-btn gm-btn--go ab-ok">Got it</button></div>', 'ab-dev--alert');
          d.classList.add('is-buzz');
          ctx.status('AccoBus shows the same news as a visual alert with a buzz.');
          ctx.after(7000, () => { if (d.isConnected && !d.inert) ctx.status('Still there. It stays until Sophie has read it.'); });
          d.querySelector('.ab-ok').addEventListener('click', () => {
            away(ctx);
            ctx.face('sophie', 'happy');
            ctx.say('sophie', 'Next stop, then. Thanks.');
            ctx.status('Now press the STOP button.');
            const stop = ctx.btn('STOP', 'ab-stop');
            stop.setAttribute('aria-label', 'Press the bus STOP button');
            ctx.play.appendChild(stop);
            ctx.anim(stop, [{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 400 });
            stop.focus({ preventScroll: true });
            stop.addEventListener('click', () => {
              stop.disabled = true;
              ctx.say('note', 'Bus stopping');
              done('She got off at the right stop. The alert stayed on screen until she’d read it.');
            });
          });
          d.querySelector('.ab-ok').focus({ preventScroll: true });
        });
      },
    },
  ],
  closing: {
    phase: 'all',
    headline: 'The final AccoBus prototype scored 76.7 on the System Usability Scale.',
    body: () => 'Six testers in Maze rated AR bus detection and haptic alerts most helpful. The design builds on published evidence too: in the NXWM WheelsOnboard trial, not knowing whether the bay was free meant 49% longer journeys and 28% fewer trips. Testers were students simulating impairments, so field tests with disabled riders at Birmingham stops come next.',
    say: { who: 'marcus', text: 'See you on the 126.' },
    onShow(ctx) { bus(ctx, { ramp: true, tag: 'Wheelchair space free' }); },
    cta: 'Read the AccoBus case study',
  },
};
