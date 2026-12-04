import { person, art } from './game-host.js';

// Which Way?: Navigating the City (2D map vs AR vs audio-only). Facts from case-studies/navigating-the-city.
const WALKER = { skin: '#e0aa86', hair: '#2a1d18', hairStyle: 'short', top: '#3f8f7a', bottom: '#3b4a6a', earbuds: true };

const choices = (stage, list, onHit, onMiss) => {
  stage.innerHTML = `<div class="game-choices">${list.map(([t, ok], i) => `<button class="game-choice" type="button" data-i="${i}" data-ok="${ok ? 1 : 0}">${t}</button>`).join('')}</div>`;
  stage.querySelectorAll('.game-choice').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.ok === '1') {
      stage.querySelectorAll('.game-choice').forEach((x) => { x.disabled = x !== b; });
      b.classList.add('is-hit');
      onHit(b);
    } else {
      b.classList.add('is-miss');
      onMiss?.(b);
    }
  }));
};
const prop = (ctx, html) => { ctx.play.className = 'gm-play ww-play'; ctx.play.innerHTML = html; ctx.anim(ctx.play.firstElementChild, [{ transform: 'scale(.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 460 }); };

export default {
  id: 'which-way',
  project: 'Navigating the City',
  title: 'Which Way?',
  caseUrl: 'case-studies/navigating-the-city/',
  sceneAlt: 'A canal towpath in Birmingham with brick warehouses, a footbridge and a walker wearing earbuds.',
  kicker: '3 short missions · 3 ways to be told the way',
  blurb: 'Walk from STEAMhouse to the canal bridge using the three Google Maps modes from my field study: audio-only, AR Live View and the 2D map.',
  speakers: {
    phone: { name: 'Phone voice', side: 'right', x: '4%', y: '5%', w: '40%', nx: '3%', ny: '3%', nw: '66%', tail: '70%' },
    you: { name: 'You', x: '4%', y: '5%', w: '38%', nx: '3%', ny: '3%', nw: '62%', tail: '30%' },
  },
  stage: () => ({
    bg: `<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      ${art.sky('wwSky', '#ffd8a8', '#fff1d8')}<circle cx="600" cy="90" r="40" fill="#fff4c2"/>${art.cloud(200, 70, 0.9)}
      <rect x="0" y="130" width="220" height="190" fill="#b8573c"/><path d="M0 130L110 90L220 130Z" fill="#8f3f2a"/>${[20, 80, 140].map((x) => `<rect x="${x}" y="160" width="40" height="50" rx="20" fill="#ffe7b8"/><rect x="${x}" y="230" width="40" height="50" rx="20" fill="#ffe7b8"/>`).join('')}
      <rect x="560" y="150" width="240" height="170" fill="#c9694a"/>${[580, 640, 700, 760].map((x) => `<rect x="${x}" y="176" width="34" height="44" rx="17" fill="#ffe7b8"/>`).join('')}
      <rect x="250" y="190" width="120" height="130" fill="#d98b6a"/><rect x="390" y="210" width="150" height="110" fill="#e3a77e"/>
      <rect y="318" width="800" height="30" fill="#c2b49a"/>
      <rect y="346" width="800" height="54" fill="#5b9aa8"/><path d="M0 364Q100 356 200 364T400 364T600 364T800 364M40 386Q140 378 240 386T440 386T640 386" stroke="#86c0cc" stroke-width="4" fill="none" class="ww-ripple"/>
      <path d="M300 346Q400 250 500 346" stroke="#8f3f2a" stroke-width="22" fill="none"/><path d="M290 300H510" stroke="#6b2f20" stroke-width="6"/>
      <rect y="398" width="800" height="52" fill="#d9c7a6"/>${art.tree(700, 330, 0.8)}${art.tree(250, 335, 0.6)}
    </svg>`,
    cast: [{ id: 'you', svg: person(WALKER), x: '8%', b: '3%', w: '14%', nx: '4%', nb: '2%', nw: '34%', z: 2 }],
  }),
  intro: [
    { who: 'note', text: 'First day in Birmingham.' },
    { who: 'you', text: 'Meet-up at the canal bridge. How hard can it be?' },
  ],
  missions: [
    {
      title: 'Audio-only',
      prompt: 'Phone in your pocket. The voice says: “In 60 metres, bear slightly left after the crossing.” Three paths appear and none has a sign.',
      helper: 'Pick the fork that matches. No screen to check.',
      mount(stage, state, done, ctx) {
        ctx.say('phone', 'In 60 metres, bear slightly left after the crossing.');
        ctx.face('you', 'worried');
        choices(stage, [['Sharp alley left before the lights'], ['Towpath ramp after the crossing', true], ['Wide plaza straight ahead']], () => {
          ctx.face('you', 'happy');
          ctx.say('you', 'Found it. I think.');
          done(`Made it with ${state.errors} wrong turn${state.errors === 1 ? '' : 's'}. Bare distances with no landmark leave you guessing.`);
        }, () => { state.errors += 1; ctx.say('you', 'Hmm. That doesn’t feel slight.'); });
      },
    },
    {
      title: 'AR Live View',
      prompt: 'You lift the phone. A huge arrow floats over the footbridge, but people behind you are walking fast.',
      helper: 'Pick the move that gets you there and keeps you safe.',
      mount(stage, _s, done, ctx) {
        prop(ctx, '<div class="ww-ar" aria-hidden="true"><span class="ww-ar__arrow">➜</span><span class="ww-ar__lbl">Footbridge</span></div>');
        ctx.face('you', 'calm');
        ctx.say('you', 'Big arrow. But how far is it?');
        choices(stage, [['Check the arrow at the bridge, then pocket the phone', true], ['Hold the phone up for the whole walk', true]], (b) => {
          ctx.face('you', 'happy');
          ctx.say('you', b.textContent.startsWith('Hold') ? 'My arm is tired.' : 'Much better.');
          done('Walkers liked the big street arrows, but couldn’t tell how much longer to hold their arm up. Putting distance on the arrows was one of my design changes.');
        });
      },
    },
    {
      title: '2D map',
      prompt: 'One glance at the blue line shows the canal bend and the footbridge.',
      helper: 'Confirm your last turn.',
      mount(stage, _s, done, ctx) {
        prop(ctx, '<div class="ww-map" aria-hidden="true"><svg viewBox="0 0 160 110"><rect width="160" height="110" rx="12" fill="#eef3e6"/><path d="M0 70Q80 50 160 76" stroke="#8cc4d0" stroke-width="14" fill="none"/><path d="M20 20L60 40L84 64L120 66" stroke="#2f6fd6" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20" cy="20" r="6" fill="#2f6fd6"/><circle cx="120" cy="66" r="7" fill="#d8433b"/></svg></div>');
        ctx.say('you', 'Oh, it’s just there.');
        choices(stage, [['Follow the blue line over the footbridge', true]], () => {
          ctx.face('you', 'happy');
          done('No wrong turns. The 2D map scored highest for usability in the study.');
        });
      },
    },
  ],
  closing: {
    headline: 'Audio-only averaged 3.83 wrong turns per walk. The 2D map averaged none.',
    body: (s) => `You took ${s.errors} wrong turn${s.errors === 1 ? '' : 's'}. Across 18 walks by six walkers around BCU STEAMhouse, AR averaged 0.33 errors per walk and the 2D map 0.00. All six ranked audio-only last for usability, which led straight to my MSc dissertation on spoken street alerts. It was a small sample, so a follow-up should rotate routes across modes.`,
    say: { who: 'you', text: 'Made it. Next time, name the landmarks!' },
    cta: 'Read Navigating the City',
  },
};
