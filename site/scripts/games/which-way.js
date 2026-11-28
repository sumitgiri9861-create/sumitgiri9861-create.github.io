export default {
  id: 'which-way',
  project: 'Navigating the City',
  title: 'Which Way?',
  caseUrl: 'case-studies/navigating-the-city/',
  sceneAlt: 'Evening Birmingham skyline near STEAMhouse and the canal towpath',
  palette: {
    skyTop: '#163D36',
    skyBot: '#5FB098',
    hillFar: '#27594D',
    hillNear: '#15302B',
    accent: '#FFC21A',
    rim: '#FBE69A',
  },
  characters: [
    { name: 'You (Walker)', shirt: '#1E6B5C', skin: '#E0AA86', hair: '#1A1A1F' },
  ],
  intro: [
    { who: 'Walk brief', text: 'First day in Birmingham — get from STEAMhouse to the canal bridge for a meet-up.' },
    { who: 'Test setup', text: 'Try the same three modes from my 18-walk field evaluation: audio cues, AR arrows, then 2D map.' },
  ],
  missions: [
    {
      title: 'Audio-only directions',
      speaker: 'Mission 1 · Spoken turn cue',
      prompt: 'Your earbuds say: “In 60 metres, bear slightly left after the crossing.” Two forks appear right ahead with no landmark.',
      helper: 'Pick which fork matches — no street visual.',
      mount(stage, state, done) {
        stage.innerHTML = `
          <div class="game-choices">
            <button class="game-choice" type="button" data-way="miss">Sharp alley left before lights</button>
            <button class="game-choice" type="button" data-way="hit">Towpath ramp after the traffic crossing</button>
            <button class="game-choice" type="button" data-way="miss">Wide paved plaza straight ahead</button>
          </div>
        `;
        stage.querySelectorAll('[data-way]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (btn.dataset.way === 'hit') {
              btn.classList.add('is-hit');
              done(`Made it, with ${state.errors} wrong turns — vague distance cues caused constant hesitation.`);
            } else {
              state.errors += 1;
              btn.classList.add('is-miss');
            }
          });
        });
      },
    },
    {
      title: 'AR arrows',
      speaker: 'Mission 2 · Live camera view',
      prompt: 'You lift the phone. Big floating AR arrows point right across the footbridge entrance, though people behind are walking fast.',
      helper: 'Pick the quickest safe move.',
      mount(stage, state, done) {
        stage.innerHTML = `
          <div class="game-choices">
            <button class="game-choice" type="button" data-ar="hit">Check arrow at footbridge, then pocket phone</button>
            <button class="game-choice" type="button" data-ar="ok">Hold phone up the entire walk</button>
          </div>
        `;
        stage.querySelectorAll('[data-ar]').forEach((btn) => {
          btn.addEventListener('click', () => {
            btn.classList.add('is-hit');
            done('Participants rated AR accurate at corners, even though lifting the phone felt awkward in crowds.');
          });
        });
      },
    },
    {
      title: '2D glanceable map',
      speaker: 'Mission 3 · Classic 2D map',
      prompt: 'One glance at the 2D blue line shows the canal bend and footbridge landmarks in two seconds.',
      helper: 'Confirm your turn into the canal meet-up.',
      mount(stage, state, done) {
        stage.innerHTML = `
          <div class="game-choices">
            <button class="game-choice" type="button" data-map="hit">Follow blue line down the footbridge stairs →</button>
          </div>
        `;
        stage.querySelector('[data-map]')?.addEventListener('click', (e) => {
          e.target.classList.add('is-hit');
          done('Zero confusion: walkers kept 2D Maps #1 for clarity outdoors.');
        });
      },
    },
  ],
  closing: {
    headline: 'Audio-only directions averaged 3.83 errors per walk — worst by far.',
    body: (state) => `You took ${state.errors} wrong turn${state.errors === 1 ? '' : 's'} along the way. Across 18 real Birmingham walks, 2D Maps had 1.17 errors, AR 1.50, and audio-only 3.83 — which directly inspired my MSc dissertation.`,
    cta: 'Read Navigating the City →',
  },
};
