export default {
  id: 'stop-scrolling',
  project: 'Drift',
  title: 'Stop Scrolling',
  caseUrl: 'case-studies/drift/',
  sceneAlt: 'Night-sky bedroom window at 1:12am before a 9am morning lecture',
  palette: {
    skyTop: '#161738',
    skyBot: '#2E3170',
    hillFar: '#222455',
    hillNear: '#141530',
    accent: '#FFC21A',
    rim: '#FFE08A',
  },
  characters: [
    { name: 'You (1:12am)', shirt: '#23245B', skin: '#DFA682', hair: '#121212' },
  ],
  intro: [
    { who: 'Clock', text: 'It’s 1:12am and you have a 9am lecture. Hard blockers felt patronising, so you deleted them weeks ago.' },
    { who: 'Drift', text: 'Four subtle Dynamic Island cues help you notice the drift instead of slamming a padlock shut.' },
  ],
  missions: [
    {
      title: 'Step 1: Notice',
      speaker: '1:18am · Dynamic Island expands gently',
      prompt: 'A quiet “18m active” pulse appears in the Dynamic Island for 2 seconds with zero guilt-trip. What do you do?',
      mount(stage, _s, done) {
        stage.innerHTML = `
          <div class="game-choices">
            <button class="game-choice" type="button" data-ss="hit">Notice the time check without feeling scolded</button>
            <button class="game-choice" type="button" data-ss="ok">Keep scrolling for one more reel</button>
          </div>
        `;
        stage.querySelectorAll('[data-ss]').forEach((b) => b.addEventListener('click', () => {
          b.classList.add('is-hit');
          done('Light time awareness works far better than shaming alarms.');
        }));
      },
    },
    {
      title: 'Step 2 & 3: Breather & Wrap-up',
      speaker: '1:30am · 3-minute finish window',
      prompt: 'Instead of an abrupt crash screen, Drift offers a 10s breather and a clean 3-minute wrap-up.',
      mount(stage, _s, done) {
        stage.innerHTML = `
          <div class="game-choices">
            <button class="game-choice" type="button" data-wu="hit">Take the 3-minute wrap-up to finish cleanly</button>
            <button class="game-choice" type="button" data-wu="hit">Pause for 10 seconds and put the phone down</button>
          </div>
        `;
        stage.querySelectorAll('[data-wu]').forEach((b) => b.addEventListener('click', () => {
          b.classList.add('is-hit');
          done('Usability testers called the 3-minute finish window “supportive” instead of punishing.');
        }));
      },
    },
    {
      title: 'Step 4: Bedtime choice',
      speaker: '1:45am · Sensitive hours boundary',
      prompt: 'Hold the button below for 1.5s to override bedtime mode — or choose Sleep before 2am.',
      mount(stage, _s, done) {
        stage.innerHTML = `
          <div class="game-choices">
            <button class="game-choice" type="button" id="ss-sleep-btn">Put phone down &amp; sleep ✓</button>
            <button class="game-choice" type="button" id="ss-hold-btn">Press &amp; hold 1.5s to stay awake…</button>
          </div>
        `;
        stage.querySelector('#ss-sleep-btn')?.addEventListener('click', (e) => {
          e.target.classList.add('is-hit');
          done('Stopped well before 2am without needing a strict padlock.');
        });
        const holdBtn = stage.querySelector('#ss-hold-btn');
        let tid = null;
        const win = () => {
          clearTimeout(tid);
          holdBtn.classList.add('is-hit');
          holdBtn.textContent = 'Deliberate override unlocked';
          done('Adding physical press-and-hold effort beats annoying countdown timers.');
        };
        holdBtn?.addEventListener('pointerdown', () => { tid = setTimeout(win, 1200); });
        holdBtn?.addEventListener('pointerup', () => clearTimeout(tid));
        holdBtn?.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); win(); } });
      },
    },
  ],
  closing: {
    headline: 'None of our 20 survey participants felt helped by strict app blockers.',
    body: () => 'Gentle, escalating cues in the Dynamic Island matched how people actually put their phones away without uninstalling the tool.',
    cta: 'Read Drift case study →',
  },
};
