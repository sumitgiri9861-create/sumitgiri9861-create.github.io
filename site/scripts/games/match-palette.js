export default {
  id: 'match-palette',
  project: 'Visual Craft',
  title: 'Match the Palette',
  caseUrl: 'work.html',
  sceneAlt: 'Warm designer studio desk with poster mockups, colour swatches, and ink brushes',
  palette: {
    skyTop: '#33221C',
    skyBot: '#C2512D',
    hillFar: '#54352A',
    hillNear: '#211815',
    accent: '#FFC21A',
    rim: '#FFE08A',
  },
  characters: [
    { name: 'Sumit (Desk mode)', shirt: '#FF4B1F', skin: '#DAA480', hair: '#141414' },
  ],
  intro: [
    { who: 'Print disaster', text: 'Someone tripped over the export cable and all the lead palette colours fell out of three posters!' },
    { who: 'Mission', text: 'Match the exact hero palette back to Tattva Farms, Nepathya Live, and Blood Bruise.' },
  ],
  missions: [
    {
      title: 'Tattva Jaggery',
      speaker: 'Mission 1 · Grocery shelf standout',
      prompt: 'Which background tone makes warm brown/amber jaggery jars pop across a crowded shop shelf?',
      mount(stage, _s, done) {
        stage.innerHTML = `
          <div class="game-choices">
            <button class="game-choice" type="button" data-p1="hit" style="background:#158080;color:#fff;">Teal meadow (#158080)</button>
            <button class="game-choice" type="button" data-p1="miss" style="background:#d9c4b0;">Pale cardboard grey</button>
          </div>
        `;
        stage.querySelectorAll('[data-p1]').forEach((b) => b.addEventListener('click', () => {
          if (b.dataset.p1 === 'hit') {
            b.classList.add('is-hit');
            done('Spot on — Tattva teal gives natural earthy packs crisp shelf contrast.');
          } else {
            b.classList.add('is-miss');
          }
        }));
      },
    },
    {
      title: 'Nepathya Tour Poster',
      speaker: 'Mission 2 · Boston live stage',
      prompt: 'Which colour lights up Amrit Gurung’s concert poster against pure stage black?',
      mount(stage, _s, done) {
        stage.innerHTML = `
          <div class="game-choices">
            <button class="game-choice" type="button" data-p2="miss" style="background:#dbeafe;">Pastel ice blue</button>
            <button class="game-choice" type="button" data-p2="hit" style="background:#FFC21A;">Stage marigold yellow (#FFC21A)</button>
          </div>
        `;
        stage.querySelectorAll('[data-p2]').forEach((b) => b.addEventListener('click', () => {
          if (b.dataset.p2 === 'hit') {
            b.classList.add('is-hit');
            done('Yes! Notice that same marigold now drives our portfolio stickers too.');
          } else {
            b.classList.add('is-miss');
          }
        }));
      },
    },
    {
      title: 'Blood Bruise',
      speaker: 'Mission 3 · Personal awareness poster',
      prompt: 'Which moody colour sets the atmospheric tone behind the expressive typography on Blood Bruise?',
      mount(stage, _s, done) {
        stage.innerHTML = `
          <div class="game-choices">
            <button class="game-choice" type="button" data-p3="hit" style="background:#1E6B5C;color:#fff;">Deep rain teal (#1E6B5C)</button>
            <button class="game-choice" type="button" data-p3="miss" style="background:#f9a8d4;">Bright candy pink</button>
          </div>
        `;
        stage.querySelectorAll('[data-p3]').forEach((b) => b.addEventListener('click', () => {
          if (b.dataset.p3 === 'hit') {
            b.classList.add('is-hit');
            done('Deep teal restored — those exact poster tones became this site’s colour system.');
          } else {
            b.classList.add('is-miss');
          }
        }));
      },
    },
  ],
  closing: {
    headline: 'Every colour on this website was sampled straight from my real posters and packaging.',
    body: () => 'Tattva green, Nepathya marigold, Blood Bruise deep teal, and red phone vermilion hold both the visual work and UX case studies together.',
    cta: 'Browse all 34 works →',
  },
};
