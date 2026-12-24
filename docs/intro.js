(() => {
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

  $('open').addEventListener('click', () => {
    // Storage can be blocked; then the present simply shows again next time.
    try { localStorage.setItem('present-opened', 'yes'); } catch {}
    if (calm) return reveal();
    $('open').disabled = true;
    shake();
    setTimeout(burst, SHAKE);
  }, { once: true });
})();
