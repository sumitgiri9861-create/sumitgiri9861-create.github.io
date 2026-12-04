import { person, art } from './game-host.js';

// Too Much Talking: MSc dissertation on spoken street alerts. Facts from case-studies/dissertation.
const WALKER = { skin: '#dcab88', hair: '#3a2a22', hairStyle: 'bob', top: '#2f7f86', bottom: '#4b5a78', earbuds: true };

const choices = (stage, list, onHit, onMiss) => {
  stage.innerHTML = `<div class="game-choices">${list.map(([t, ok]) => `<button class="game-choice" type="button" data-ok="${ok ? 1 : 0}">${t}</button>`).join('')}</div>`;
  stage.querySelectorAll('.game-choice').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.ok === '1') {
      stage.querySelectorAll('.game-choice').forEach((x) => { x.disabled = x !== b; });
      b.classList.add('is-hit');
      onHit();
    } else {
      b.classList.add('is-miss');
      onMiss?.();
    }
  }));
};

export default {
  id: 'too-much-talking',
  project: 'MSc Dissertation',
  title: 'Too Much Talking',
  caseUrl: 'case-studies/dissertation/',
  sceneAlt: 'A busy pavement with a bus stop, a low bollard and a scooter, and a walker listening through earbuds.',
  kicker: '3 short missions · listen, then act',
  blurb: 'You’re walking to a busy bus stop and your phone describes the street out loud. Compare a detailed description with a short, priority-filtered one.',
  speakers: {
    phone: { name: 'Phone voice', side: 'right', x: '4%', y: '5%', w: '46%', nx: '3%', ny: '3%', nw: '70%', tail: '70%' },
    you: { name: 'You', x: '4%', y: '5%', w: '36%', nx: '3%', ny: '3%', nw: '62%', tail: '30%' },
  },
  stage: () => ({
    bg: `<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      ${art.sky('tmSky', '#bfe6ea', '#f4f0dc')}${art.cloud(560, 70, 1)}${art.cloud(150, 90, 0.7)}
      <rect x="0" y="140" width="260" height="210" fill="#e3a77e"/><rect x="20" y="230" width="210" height="100" rx="10" fill="#cfe8f5"/><rect x="0" y="190" width="260" height="26" fill="#2f7f86"/>
      <rect x="270" y="170" width="230" height="180" fill="#efc68e"/><rect x="290" y="200" width="60" height="50" rx="8" fill="#fff3d6"/><rect x="380" y="200" width="60" height="50" rx="8" fill="#fff3d6"/>
      <rect x="510" y="150" width="290" height="200" fill="#d98b6a"/>
      <g transform="translate(560 240)"><rect width="190" height="10" rx="4" fill="#3a3f4a"/><rect y="10" width="8" height="100" fill="#3a3f4a"/><rect x="182" y="10" width="8" height="100" fill="#3a3f4a"/><rect x="10" y="14" width="170" height="70" rx="6" fill="#d5eef6" opacity=".8"/></g>
      ${art.tree(470, 330, 0.7)}
      <rect y="348" width="800" height="102" fill="#e8dcc6"/><path d="M0 348H800" stroke="#c9b89a" stroke-width="6"/>
      <g transform="translate(380 372)"><rect width="22" height="44" rx="10" fill="#f2c230"/><rect y="12" width="22" height="7" fill="#3a3f4a"/></g>
      <g fill="#7a7f8a"><rect x="660" y="330" width="40" height="22" rx="8"/></g>
    </svg>`,
    cast: [
      { id: 'you', svg: person(WALKER), x: '12%', b: '4%', w: '14%', nx: '4%', nb: '2%', nw: '34%', z: 2 },
      { id: 'scoot', svg: '<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M20 100H90L100 30" stroke="#3a3f4a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M92 30H112" stroke="#3a3f4a" stroke-width="7" stroke-linecap="round"/><circle cx="22" cy="104" r="12" fill="#2a2a2a"/><circle cx="92" cy="104" r="12" fill="#2a2a2a"/></svg>', x: '120%', b: '6%', w: '10%', nx: '120%', nw: '22%', z: 1, cls: 'tm-scoot' },
    ],
  }),
  intro: [
    { who: 'note', text: 'Rush hour, near the bus stop.' },
    { who: 'phone', text: 'Describing your surroundings…' },
  ],
  missions: [
    {
      title: 'Everything at once',
      prompt: 'Detailed mode reads out everything it can see. Listen to the phone, then pick what matters first.',
      mount(stage, _s, done, ctx) {
        ctx.say('phone', 'Shop window on your left, two parked vans, three pigeons, a green bin, scaffold pole centre, 1.2 metres…');
        ctx.face('you', 'worried');
        choices(stage, [['Two parked vans'], ['Scaffold pole, centre, 1.2 m ahead', true], ['Billboard overhead']], () => {
          ctx.face('you', 'calm');
          ctx.say('you', 'Phew. Nearly walked into it.');
          done('Hard to pick out the hazard when it’s buried in scenery. That’s the detailed script.');
        }, () => ctx.say('you', 'Wait, which bit was in front of me?'));
      },
    },
    {
      title: 'Priority-filtered',
      prompt: 'Filtered mode says only: “Centre: low bollard, two steps.” What do you do?',
      mount(stage, _s, done, ctx) {
        ctx.say('phone', 'Centre: low bollard, two steps.');
        ctx.face('you', 'calm');
        choices(stage, [['Step around the bollard', true], ['Stop and wait for shop names']], () => {
          ctx.face('you', 'happy');
          ctx.say('you', 'Easy.');
          done('That’s the priority-filtered script: only immediate obstacles and transit cues, in short spatial phrases.');
        });
      },
    },
    {
      title: 'Something moving',
      prompt: 'The phone says: “Left: scooter approaching.” Pick the safe response.',
      mount(stage, _s, done, ctx) {
        ctx.say('phone', 'Left: scooter approaching.');
        const sc = ctx.actor('scoot');
        choices(stage, [['Hold steady and keep right', true], ['Step left towards the shops']], () => {
          ctx.face('you', 'happy');
          if (sc) { sc.style.transform = 'translateX(-1300%)'; ctx.anim(sc, [{ transform: 'none' }, { transform: 'translateX(-1300%)' }], { duration: 1600, easing: 'linear' }); }
          done('Left, centre and right keep the cue short enough to act on.');
        }, () => ctx.say('you', 'Left is where the scooter is!'));
      },
    },
  ],
  closing: {
    headline: 'My dissertation tests where a voice should stop talking.',
    body: () => 'Ethics approval came through in November 2026 and listening sessions are running now, so there are no results to share yet. I’m also recruiting visually impaired participants through local sight-loss charities, including WECIL in Bristol, for a follow-up study.',
    say: { who: 'phone', text: 'Bus stop, ahead.' },
    cta: 'Read about the dissertation',
  },
};
