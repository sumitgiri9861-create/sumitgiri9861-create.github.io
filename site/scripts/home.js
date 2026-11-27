export function initStudioClock() {
  const targets = [...document.querySelectorAll('[data-studio-clock]')];
  if (!targets.length) return;

  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kathmandu',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const render = () => {
    const label = ` · ${fmt.format(new Date())} NPT`;
    targets.forEach((el) => {
      if (el.textContent !== label) el.textContent = label;
    });
  };

  render();
  window.setInterval(render, 30000);
}

function initServiceBridge() {
  const rows = [...document.querySelectorAll('#services li[data-peek-to]')];
  const scopeSelect = document.getElementById('f-scope');
  const statusEl = document.querySelector('#contact [data-form-status]');
  const detailsEl = document.getElementById('f-details');
  const contactSection = document.getElementById('contact');
  if (!rows.length) return;

  const setActive = (target) => {
    rows.forEach((row) => row.classList.toggle('is-active', row === target));
  };
  setActive(rows[0]);

  const applyScope = (row) => {
    setActive(row);
    const scope = row.dataset.scope;
    const name = row.querySelector('.rows__name')?.textContent?.trim();
    if (!scope || !scopeSelect) return;

    scopeSelect.value = scope;
    scopeSelect.classList.add('is-prefilled');
    window.setTimeout(() => scopeSelect.classList.remove('is-prefilled'), 1600);

    if (statusEl && name) {
      statusEl.textContent = `Scope pre-filled: ${name}. Add brief details below.`;
    }
    if (contactSection) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      contactSection.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
    if (detailsEl) {
      window.setTimeout(() => detailsEl.focus({ preventScroll: true }), 420);
    }
  };

  rows.forEach((row) => {
    row.addEventListener('pointerenter', () => setActive(row));
    row.addEventListener('focus', () => setActive(row));
    row.addEventListener('click', () => applyScope(row));
    row.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        applyScope(row);
      }
    });
  });
}

function initActiveNav() {
  const links = [...document.querySelectorAll('.nav__links a[href^="#"]')];
  if (!links.length || !('IntersectionObserver' in window)) return;

  const byId = new Map();
  links.forEach((link) => {
    const id = link.getAttribute('href').slice(1);
    const section = document.getElementById(id);
    if (section) byId.set(section, link);
  });
  if (!byId.size) return;

  const setCurrent = (activeLink) => {
    links.forEach((link) => {
      if (link === activeLink) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  const io = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((en) => en.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible.length) {
        setCurrent(byId.get(visible[0].target));
      } else if (window.scrollY < 240) {
        setCurrent(null);
      }
    },
    { threshold: [0.25, 0.55], rootMargin: '-18% 0px -45% 0px' }
  );

  byId.forEach((_, section) => io.observe(section));
}

function initCampaignCards() {
  document.querySelectorAll('.campaign-card').forEach((card) => {
    const link = card.querySelector('h3 a[href]');
    if (!link) return;
    card.addEventListener('click', (e) => {
      if (e.target.closest('a, button')) return;
      location.href = link.href;
    });
  });
}

initStudioClock();
initServiceBridge();
initActiveNav();
initCampaignCards();
