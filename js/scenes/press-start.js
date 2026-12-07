/* Pocket Adventure — Press Start (v25.3)
   Browsers block sound until the first tap. If the theme can't start by itself, hold the
   cinematic on a title card; the first tap starts the video and the theme together. */
(() => {
  const intro = document.getElementById('intro-video');
  const start = document.getElementById('start-screen');
  if (!intro || !start || !window.__MUSIC || window.__PA_TEST_NO_PRESS_START) return; // automated tests skip the card
  window.__PRESS_START_WAITING = true;
  let shown = false, done = false;

  function show() {
    if (shown || done) return; shown = true;
    try { intro.pause(); intro.currentTime = 0; } catch (_) {}
    const ov = document.createElement('div');
    ov.id = 'press-start'; ov.setAttribute('role', 'button'); ov.setAttribute('aria-label', 'Press to start');
    ov.innerHTML = `
      <div class="ps-glow"></div>
      <div class="ps-card">
        <img class="ps-logo" src="./icons/logo-full.jpg" alt="Pocket Adventure">
        <div class="ps-press">▶ TAP TO START</div>
        <div class="ps-hint">🔊 Best with sound on</div>
      </div>`;
    start.appendChild(ov);
    const go = (e) => {
      if (done) return; done = true;
      if (e) { e.preventDefault(); e.stopPropagation(); }
      window.__PRESS_START_WAITING = false;
      ov.classList.add('out');
      try { intro.currentTime = 0; intro.play().catch(() => {}); } catch (_) {}
      window.__MUSIC.restart();
      setTimeout(() => ov.remove(), 700);
      ['keydown'].forEach(ev => window.removeEventListener(ev, go, true));
    };
    ov.addEventListener('pointerdown', go);
    window.addEventListener('keydown', go, true);
  }

  // try to start the theme on its own; only show the card if the browser blocks it
  window.__MUSIC.probe().then(ok => {
    if (ok || done) { window.__PRESS_START_WAITING = false; done = true; return; }
    show();
  });
  // a tap before the probe finishes counts too
  window.addEventListener('pointerdown', () => { if (!shown) { done = true; window.__PRESS_START_WAITING = false; } }, { once: true, capture: true });
})();
