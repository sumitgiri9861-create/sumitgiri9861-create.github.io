export default {
  id: 'too-much-talking',
  project: 'MSc Dissertation',
  title: 'Too Much Talking',
  caseUrl: 'case-studies/dissertation/',
  sceneAlt: 'Pedestrian crossing a busy city pavement with trees, bollards, and approaching cyclists',
  palette: {
    skyTop: '#0F4C5C',
    skyBot: '#7DBBB5',
    hillFar: '#1D5E63',
    hillNear: '#17363A',
    accent: '#FFC21A',
    rim: '#F9E79F',
  },
  characters: [
    { name: 'You (Audio Walker)', shirt: '#0F4C5C', skin: '#DCAB88', hair: '#1A1A1F' },
  ],
  intro: [
    { who: 'Scene', text: 'You’re walking toward a busy bus stop relying purely on spoken phone descriptions.' },
    { who: 'Experiment', text: 'Compare detailed narration vs priority-filtered cues across 3 street moments.' },
  ],
  missions: [
    {
      title: 'Detailed overload',
      speaker: 'Mission 1 · Everything spoken at once',
      prompt: 'Your phone reads: “Shop window on left, two parked vans, three pigeons, green bin ahead, scaffold pole centre at 1.2 metres, billboard overhead.” Quick — what matters first?',
      mount(stage, _s, done) {
        stage.innerHTML = `
          <div class="game-choices">
            <button class="game-choice" type="button" data-t1="miss">Two parked vans</button>
            <button class="game-choice" type="button" data-t1="hit">Scaffold pole centre, 1.2m ahead</button>
            <button class="game-choice" type="button" data-t1="miss">Billboard overhead</button>
          </div>
        `;
        stage.querySelectorAll('[data-t1]').forEach((b) => b.addEventListener('click', () => {
          if (b.dataset.t1 === 'hit') {
            b.classList.add('is-hit');
            done('Burying a 1.2m centre hazard inside scenery descriptions slows reaction time.');
          } else {
            b.classList.add('is-miss');
          }
        }));
      },
    },
    {
      title: 'Priority-filtered cue',
      speaker: 'Mission 2 · Spatial priority alert',
      prompt: 'Filtered mode says only: “Centre: low bollard, two steps.” What do you avoid?',
      mount(stage, _s, done) {
        stage.innerHTML = `
          <div class="game-choices">
            <button class="game-choice" type="button" data-t2="hit">Step left cleanly around the bollard ✓</button>
            <button class="game-choice" type="button" data-t2="miss">Stop to listen for shop names</button>
          </div>
        `;
        stage.querySelectorAll('[data-t2]').forEach((b) => b.addEventListener('click', () => {
          if (b.dataset.t2 === 'hit') {
            b.classList.add('is-hit');
            done('Short left/centre/right cues cut noise while keeping hazard accuracy.');
          } else {
            b.classList.add('is-miss');
          }
        }));
      },
    },
    {
      title: 'Moving hazard ahead',
      speaker: 'Mission 3 · Approaching cyclist',
      prompt: 'Phone whispers in spatial order: “Left: fast scooter approaching.” Pick the safe response.',
      mount(stage, _s, done) {
        stage.innerHTML = `
          <div class="game-choices">
            <button class="game-choice" type="button" data-t3="hit">Hold steady toward the right kerb ✓</button>
            <button class="game-choice" type="button" data-t3="miss">Step left toward shopfront</button>
          </div>
        `;
        stage.querySelectorAll('[data-t3]').forEach((b) => b.addEventListener('click', () => {
          if (b.dataset.t3 === 'hit') {
            b.classList.add('is-hit');
            done('Priority ordering keeps direction actionable without overwhelming the listener.');
          } else {
            b.classList.add('is-miss');
          }
        }));
      },
    },
  ],
  closing: {
    headline: 'This dissertation is testing whether filtered alerts beat detailed street descriptions.',
    body: () => 'Because participant sessions and NHS/sight-loss outreach (including WECIL) are currently underway, I publish no outcome claims yet — only the protocol and early tool design.',
    cta: 'Read MSc Dissertation →',
  },
};
