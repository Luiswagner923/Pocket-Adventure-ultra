/* Pocket Adventure: show the whole intro/title video on every screen.
   The video is fitted so nothing is cut off (birds, Arcanine's gaze...), and the empty space around it
   is filled with a soft, blurred, darkened copy of the video, like phone video apps do.
   (Sizing is done here because some Android web views ignore CSS object-fit on <video>.) */
(() => {
  const screen = document.getElementById('start-screen');
  const vids = ['intro-video', 'loop-video'].map(id => document.getElementById(id)).filter(Boolean);
  if (!screen || !vids.length) return;
  const lite = document.documentElement.classList.contains('pa-lite');
  const ZOOM = 0.6;

  // ambient fill behind the video
  const amb = document.createElement('canvas');
  amb.id = 'intro-ambient'; amb.width = 32; amb.height = 18; amb.setAttribute('aria-hidden', 'true');
  screen.insertBefore(amb, screen.firstChild);
  const ctx = amb.getContext('2d');

  function fit(v) {
    if (!v.videoWidth || !v.videoHeight) return;
    const W = window.innerWidth, H = window.innerHeight;
    // zoom: 0 = whole frame visible, 1 = fill the whole screen; in between = partly zoomed
    const zoom = typeof window.__INTRO_ZOOM === 'number' ? window.__INTRO_ZOOM : (window.__INTRO_PORTRAIT ? 0.55 : ZOOM);
    const sIn = Math.min(W / v.videoWidth, H / v.videoHeight), sOut = Math.max(W / v.videoWidth, H / v.videoHeight);
    const s = sIn * Math.pow(sOut / sIn, zoom);
    const w = Math.round(v.videoWidth * s), h = Math.round(v.videoHeight * s);
    const st = v.style;
    st.position = 'absolute'; st.inset = 'auto'; st.maxWidth = 'none'; st.maxHeight = 'none'; st.objectFit = 'fill'; st.background = 'transparent';
    st.width = w + 'px'; st.height = h + 'px';
    st.left = Math.round((W - w) / 2) + 'px'; st.top = Math.round((H - h) / 2) + 'px';
    // fade the picture's edges into the soft glow, so it never looks like a box
    const bandY = (H - h) / 2, bandX = (W - w) / 2;
    let mask = 'none';
    if (bandY > 2) { const f = Math.min(80, Math.round(bandY * 1.4)); mask = `linear-gradient(to bottom, transparent 0, #000 ${f}px, #000 calc(100% - ${f}px), transparent 100%)`; }
    else if (bandX > 2) { const f = Math.min(80, Math.round(bandX * 1.4)); mask = `linear-gradient(to right, transparent 0, #000 ${f}px, #000 calc(100% - ${f}px), transparent 100%)`; }
    st.webkitMaskImage = mask; st.maskImage = mask;
  }
  const fitAll = () => vids.forEach(fit);
  window.__fitIntroVideo = fitAll;
  vids.forEach(v => { v.addEventListener('loadedmetadata', () => fit(v)); v.addEventListener('playing', () => fit(v)); });
  window.addEventListener('resize', fitAll);
  window.addEventListener('orientationchange', () => setTimeout(fitAll, 250));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', fitAll);
  fitAll(); setTimeout(fitAll, 500); setTimeout(fitAll, 1500);

  // refresh the ambient fill a few times a second from whichever video is showing
  setInterval(() => {
    if (!screen.classList.contains('active')) return;
    const v = vids.find(x => x.classList.contains('visible') && x.readyState >= 2) || vids.find(x => x.readyState >= 2);
    if (!v) return;
    try {
      ctx.globalAlpha = 1; ctx.fillStyle = '#060912'; ctx.fillRect(0, 0, 32, 18);
      ctx.globalAlpha = 0.6; ctx.drawImage(v, 0, 0, 32, 18);
    } catch (_) {}
  }, lite ? 200 : 120);
})();
