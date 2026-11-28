export default {
  id: 'catch-126',
  project: 'AccoBus',
  title: 'Catch the 126',
  caseUrl: 'case-studies/accobus/',
  sceneAlt: 'Birmingham bus stop at dusk with an approaching red and grey bus on Route 126',
  palette: {
    skyTop: '#1A3868',
    skyBot: '#8CB4DC',
    hillFar: '#26446E',
    hillNear: '#1E2A38',
    accent: '#FFC21A',
    rim: '#FFE9A8',
  },
  characters: [
    { name: 'Marcus (Wheelchair user)', shirt: '#1A4E8A', skin: '#7D543D', hair: '#181818' },
  ],
  intro: [
    { who: 'Marcus', text: '“I need to catch Route 126 for morning work — without turning up only to find the wheelchair space full or a jammed ramp.”' },
    { who: 'AccoBus', text: 'Compare boarding blind vs checking live bay & ramp status before leaving home.' },
  ],
  missions: [
    {
      title: 'Leaving home without info',
      speaker: 'Mission 1 · Standard bus app',
      prompt: 'The old app says “Bus 126 · 6 min away” with zero bay or ramp status. Take a chance at the stop?',
      mount(stage, _s, done) {
        stage.innerHTML = `
          <div class="game-choices">
            <button class="game-choice" type="button" data-b1="wait">Wait in the rain &amp; hope bay is free</button>
            <button class="game-choice" type="button" data-b1="skip">Call an expensive backup cab</button>
          </div>
        `;
        stage.querySelectorAll('[data-b1]').forEach((b) => b.addEventListener('click', () => {
          b.classList.add('is-miss');
          done('NXWM found journeys take 49% longer when bay availability is a mystery.');
        }));
      },
    },
    {
      title: 'Check the ramp condition',
      speaker: 'Mission 2 · Live telemetry check',
      prompt: 'Two buses are approaching on AccoBus. Pick the one Marcus can actually board safely.',
      mount(stage, _s, done) {
        stage.innerHTML = `
          <div class="game-choices">
            <button class="game-choice" type="button" data-b2="miss">Bus A · 4 mins · Wheelchair Bay: Occupied · Ramp: Faulty</button>
            <button class="game-choice" type="button" data-b2="hit">Bus B · 9 mins · Wheelchair Bay: Free · Ramp: Working ✓</button>
          </div>
        `;
        stage.querySelectorAll('[data-b2]').forEach((b) => b.addEventListener('click', () => {
          if (b.dataset.b2 === 'hit') {
            b.classList.add('is-hit');
            done('Knowing Bus A has a faulty ramp saves an unnecessary rush to the stop.');
          } else {
            b.classList.add('is-miss');
          }
        }));
      },
    },
    {
      title: 'One-tap boarding',
      speaker: 'Mission 3 · Pre-activate QR ticket',
      prompt: 'Bus B arrives. Tap once to show Marcus’s high-contrast QR ticket from his mounted tablet.',
      mount(stage, _s, done) {
        stage.innerHTML = `
          <div class="game-choices">
            <button class="game-choice" type="button" id="b3-qr">Pre-activate Ticket (WCAG AAA 1-Tap QR)</button>
          </div>
        `;
        stage.querySelector('#b3-qr')?.addEventListener('click', (e) => {
          e.target.classList.add('is-hit');
          done('Boarded calmly on time — no frantic three-tap menu queue.');
        });
      },
    },
  ],
  closing: {
    headline: 'Live bay and ramp telemetry before leaving home changes whether someone catches the bus at all.',
    body: () => 'AccoBus combines live bay status, AR camera bus-number reading, persistent visual alerts, and dyslexia themes checked to 7:1 contrast.',
    cta: 'Read AccoBus case study →',
  },
};
