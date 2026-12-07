/* Pocket Adventure: make the intro and title videos fill the screen on every device.
   Some Android web views ignore CSS object-fit on <video>, so size the videos ourselves (like "cover"). */
(() => {
  const vids = ['intro-video', 'loop-video'].map(id => document.getElementById(id)).filter(Boolean);
  if (!vids.length) return;
  function fit(v) {
    if (!v.videoWidth || !v.videoHeight) return;
    const W = window.innerWidth, H = window.innerHeight;
    const s = Math.max(W / v.videoWidth, H / v.videoHeight);
    const w = Math.ceil(v.videoWidth * s), h = Math.ceil(v.videoHeight * s);
    const st = v.style;
    st.position = 'absolute'; st.inset = 'auto'; st.maxWidth = 'none'; st.maxHeight = 'none'; st.objectFit = 'fill';
    st.width = w + 'px'; st.height = h + 'px';
    st.left = Math.round((W - w) / 2) + 'px'; st.top = Math.round((H - h) / 2) + 'px';
  }
  const fitAll = () => vids.forEach(fit);
  vids.forEach(v => { v.addEventListener('loadedmetadata', () => fit(v)); v.addEventListener('playing', () => fit(v)); });
  window.addEventListener('resize', fitAll);
  window.addEventListener('orientationchange', () => setTimeout(fitAll, 250));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', fitAll);
  fitAll(); setTimeout(fitAll, 500); setTimeout(fitAll, 1500);
})();
