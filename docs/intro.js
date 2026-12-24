(() => {
  const DUCKS = 50;
  const GAP = 45; // ms between one duck leaving and the next
  const RUN = 750; // ms each duck takes to get off screen

  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const cover = $('cover');
  const main = $('main');
  const count = $('count');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  main.inert = true;
  for (let i = 0; i < DUCKS; i++) {
    const duck = new Image();
    duck.src = 'assets/duck.svg';
    duck.alt = '';
    $('flock').append(duck);
  }

  function reveal() {
    main.inert = false;
    scrollTo(0, 0);
    $('title').focus({ preventScroll: true });
    cover.classList.add('away');
    setTimeout(() => {
      root.classList.remove('intro');
      cover.remove();
    }, calm ? 0 : 750);
  }

  // Hop, then dash off the nearer side. Ducks face right, so flip the left-goers.
  function hide(duck) {
    const box = duck.getBoundingClientRect();
    const left = box.left + box.width / 2 < innerWidth / 2;
    const flip = left ? 'scaleX(-1)' : '';
    const x = left ? -box.right - 20 : innerWidth - box.left + 20;
    const y = (Math.random() - 0.5) * 160;
    duck.animate(
      [
        { transform: `translate(0, 0) ${flip}` },
        { transform: `translate(0, -45%) ${flip}`, offset: 0.25 },
        { transform: `translate(0, 0) ${flip}`, offset: 0.4, easing: 'ease-in' },
        { transform: `translate(${x}px, ${y}px) ${flip}` },
      ],
      { duration: RUN, fill: 'forwards' }
    );
  }

  $('open').addEventListener('click', () => {
    if (calm) return reveal();

    $('open').hidden = true;
    count.hidden = false;
    $('cover-title').textContent = 'No peeking!';

    const ducks = [...$('flock').children].sort(() => Math.random() - 0.5);
    ducks.forEach((duck, i) =>
      setTimeout(() => {
        hide(duck);
        count.textContent = `Ducks hidden: ${i + 1}`;
      }, i * GAP)
    );
    const done = DUCKS * GAP + RUN;
    setTimeout(() => (count.textContent = 'All 50 are hidden!'), done);
    setTimeout(reveal, done + 700);
  }, { once: true });
})();
