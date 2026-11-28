export default {
  id: 'find-mum',
  project: 'Homescreen+',
  title: 'Find Mum',
  caseUrl: 'case-studies/homescreen/',
  sceneAlt: 'Warm sunset skyline over calm grass field where Maya and Aisha talk by phone',
  palette: {
    skyTop: '#243B55',
    skyBot: '#F29468',
    hillFar: '#463F66',
    hillNear: '#27473D',
    accent: '#FFC21A',
    rim: '#FFE08A',
  },
  characters: [
    { name: 'Maya', shirt: '#FF4B1F', skin: '#E2AC86', hair: '#1E1B18' },
    { name: 'Aisha (75)', shirt: '#1E6B5C', skin: '#D49A74', hair: '#D9D9DF' },
  ],
  intro: [
    { who: 'Maya', text: '“Mum, it’s Sunday — just tap my face on the tablet to video call.”' },
    { who: 'Aisha', text: '“Where did everything go? It wasn’t in this corner yesterday…”' },
  ],
  missions: [
    {
      title: 'Sunday call',
      speaker: 'Mission 1 · Normal launcher',
      prompt: 'Help Aisha call Maya. Care out — this standard home screen reshuffles tiles after background updates.',
      helper: 'Notice how the icons shift before you tap “Maya — Video Call”.',
      mount(stage, state, done) {
        let items = ['Settings', 'Weather', 'News', 'Maya — Video Call', 'Calendar', 'Store'];
        const renderGrid = (locked = false) => {
          stage.innerHTML = `
            <p style="margin:0;font-size:14px;color:var(--muted);">Unfamiliar tablet launcher (icons shift automatically):</p>
            <div class="game-choices">
              ${items.map((label) => `<button class="game-choice" type="button" data-pick="${label}">${label}</button>`).join('')}
            </div>
          `;
          stage.querySelectorAll('[data-pick]').forEach((btn) => {
            btn.addEventListener('click', () => {
              if (btn.dataset.pick === 'Maya — Video Call') {
                clearInterval(timer);
                btn.classList.add('is-hit');
                done('Even a simple call takes hunting when tiles move.');
              } else {
                state.errors += 1;
                btn.classList.add('is-miss');
              }
            });
          });
        };
        renderGrid();
        const reduced = document.documentElement.dataset.motion === 'reduce';
        const timer = !reduced ? setInterval(() => {
          items = [...items.slice(1), items[0]];
          renderGrid();
        }, 2200) : null;
      },
    },
    {
      title: 'Where are the photos?',
      speaker: 'Mission 2 · After an OS update',
      prompt: 'An update moved Aisha’s Photos shortcut inside a subfolder. Find “Family Trip” without letting her energy meter dip.',
      helper: 'Calm pacing: no fail screen, take your time.',
      mount(stage, state, done) {
        stage.innerHTML = `
          <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;">
            <span>Aisha’s patience meter</span>
            <span id="fm-energy">${state.energy}%</span>
          </div>
          <div class="stat-bar-track"><div class="stat-bar-fill" id="fm-bar" style="width:${state.energy}%;background:#FF4B1F;"></div></div>
          <div class="game-choices">
            <button class="game-choice" type="button" data-folder="wrong">Utilities Folder</button>
            <button class="game-choice" type="button" data-folder="wrong">Cloud Drive Archive</button>
            <button class="game-choice" type="button" data-folder="hit">Submenu → Family Trip</button>
            <button class="game-choice" type="button" data-folder="wrong">Recent Downloads</button>
          </div>
        `;
        stage.querySelectorAll('[data-folder]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (btn.dataset.folder === 'hit') {
              btn.classList.add('is-hit');
              done('Updates hiding family albums behind new menus is why confidence drops.');
            } else {
              state.errors += 1;
              state.energy = Math.max(40, state.energy - 15);
              btn.classList.add('is-miss');
              stage.querySelector('#fm-energy').textContent = `${state.energy}%`;
              stage.querySelector('#fm-bar').style.width = `${state.energy}%`;
            }
          });
        });
      },
    },
    {
      title: 'Home again',
      speaker: 'Mission 3 · Homescreen+ locked layout',
      prompt: 'Now try the Homescreen+ layout: “Friday 1:30pm · You are at HOME”. Everything stays anchored in one spot.',
      helper: 'Tap Daughter (Maya) right away — nothing moves.',
      mount(stage, state, done) {
        const t0 = performance.now();
        stage.innerHTML = `
          <div style="padding:10px 14px;border-radius:10px;background:#ffffff;border:2px solid var(--ink);font-weight:700;">
            Friday 1:30pm · You are at HOME
          </div>
          <div class="game-choices">
            <button class="game-choice" type="button" data-home="hit">Daughter (Maya)</button>
            <button class="game-choice" type="button" data-home="other">Family Photos</button>
            <button class="game-choice" type="button" data-home="other">🏠 HOME</button>
          </div>
        `;
        stage.querySelectorAll('[data-home]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (btn.dataset.home === 'hit') {
              const sec = ((performance.now() - t0) / 1000).toFixed(1);
              btn.classList.add('is-hit');
              done(`Called Maya in ${sec}s on a calm, unmoving grid.`);
            } else {
              btn.classList.add('is-hit');
              done('Instant orientation — the HOME anchor always brings her safely back.');
            }
          });
        });
      },
    },
  ],
  closing: {
    headline: 'Changing screens confused the people we designed for. Homescreen+ never moves.',
    body: () => 'Fixed tiles, familiar faces instead of text contacts, and an anchored HOME button won 2nd place at the BCU Dementia Design Challenge.',
    cta: 'Read Homescreen+ case study →',
  },
};
