(() => {
  const UNLOCK = Date.parse('2026-12-25T06:00:00-07:00'); // 6:00 am MST, Christmas Day
  // Christmas Eve test run: opens early, then locks again until UNLOCK.
  const TEST_START = Date.parse('2026-12-24T10:50:00-07:00');
  const TEST_END = Date.parse('2026-12-24T12:00:00-07:00');
  const SHAKE = 1300; // ms the present rattles before it opens
  const SCRAPS = 60;
  const COLORS = ['#ffc91f', '#d92a40', '#ffffff', '#c9e6ee'];

  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const cover = $('cover');
  const main = $('main');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!root.classList.contains('intro')) return cover.remove();

  main.inert = true;

  function reveal() {
    main.inert = false;
    document.title = 'The Christmas Duck Hunt';
    scrollTo(0, 0);
    $('title').focus({ preventScroll: true });
    cover.classList.add('away');
    setTimeout(() => {
      root.classList.remove('intro');
      cover.remove();
    }, calm ? 0 : 350);
  }

  function shake() {
    const frames = [];
    for (let i = 0; i <= 16; i++) {
      const force = (i / 16) * 9 * (i % 2 ? 1 : -1);
      frames.push({ transform: `rotate(${i === 16 ? 0 : force}deg)` });
    }
    $('gift').animate(frames, { duration: SHAKE });
  }

  function burst() {
    const box = $('box').getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top;

    $('lid').animate(
      [{ transform: 'none' }, { transform: 'translate(60%, -500%) rotate(70deg)' }],
      { duration: 800, easing: 'cubic-bezier(.2, .7, .4, 1)', fill: 'forwards' }
    );

    // Scraps of wrapping paper fly up out of the box, then fall.
    for (let i = 0; i < SCRAPS; i++) {
      const scrap = document.createElement('i');
      scrap.className = 'scrap';
      scrap.style.background = COLORS[i % COLORS.length];
      cover.append(scrap);
      const dx = (Math.random() - 0.5) * Math.min(innerWidth, 800);
      const up = (0.3 + Math.random() * 0.7) * y;
      const spin = (Math.random() - 0.5) * 1200;
      scrap.animate(
        [
          { transform: `translate(${x}px, ${y}px)`, easing: 'ease-out' },
          { transform: `translate(${x + dx * 0.7}px, ${y - up}px) rotate(${spin / 2}deg)`, offset: 0.45, easing: 'ease-in' },
          { transform: `translate(${x + dx}px, ${innerHeight + 40}px) rotate(${spin}deg)` },
        ],
        { duration: 1500 + Math.random() * 400, fill: 'forwards' }
      );
    }

    // Morning light spreads out of the box until it fills the screen.
    const morning = $('morning');
    morning.style.visibility = 'visible';
    morning.animate(
      [
        { transform: `translate(${x}px, ${y}px) scale(0)` },
        { transform: `translate(${x}px, ${y}px) scale(${Math.hypot(innerWidth, innerHeight)})` },
      ],
      { duration: 900, delay: 650, easing: 'cubic-bezier(.6, 0, .4, 1)', fill: 'both' }
    );
    setTimeout(reveal, 1700);
  }

  // How far this device's clock is from the web server's, so changing the
  // device's clock doesn't open the present early. If the server can't be
  // reached, trust the device rather than risk staying locked.
  async function clockOffset() {
    try {
      const res = await fetch(location.pathname, {
        method: 'HEAD',
        cache: 'no-store',
        signal: AbortSignal.timeout(4000),
      });
      return (Date.parse(res.headers.get('date')) - Date.now()) || 0;
    } catch {
      return 0;
    }
  }

  let offset = 0;
  let ticking;

  const testing = () => Date.now() + offset < TEST_END;

  function tick() {
    const unlock = testing() ? TEST_START : UNLOCK;
    const left = Math.ceil((unlock - Date.now() - offset) / 1000);
    const locked = left > 0;
    if (locked) {
      const h = Math.floor(left / 3600);
      const m = String(Math.floor(left / 60) % 60).padStart(2, '0');
      const s = String(left % 60).padStart(2, '0');
      $('timer').textContent = `${h}:${m}:${s}`;
      $('opens').textContent = testing() ? '10:50 am' : '6:00 am';
    }
    $('cover-title').textContent = locked
      ? 'Do not open until Christmas morning'
      : 'There’s one more present to open';
    $('wait').hidden = !locked;
    $('open').hidden = locked;
  }

  async function sync() {
    offset = await clockOffset();
    clearInterval(ticking);
    ticking = setInterval(tick, 250);
    tick();
  }

  sync();
  // Check the time again when someone comes back to a page left open overnight.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !$('open').disabled) sync();
  });

  $('open').addEventListener('click', () => {
    clearInterval(ticking);
    // Storage can be blocked; then the present simply shows again next time.
    try { localStorage.setItem(testing() ? 'present-opened-test' : 'present-opened-christmas', 'yes'); } catch {}
    if (calm) return reveal();
    $('open').disabled = true;
    shake();
    setTimeout(burst, SHAKE);
  }, { once: true });
})();
