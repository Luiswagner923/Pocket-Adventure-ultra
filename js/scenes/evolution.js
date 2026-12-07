/* Pocket Adventure — evolution scene.
   window.__playEvolution({ fromId, toId, shiny, name, newName, cancelable }) -> Promise<boolean evolved> */
(() => {
  const SPR = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';
  const anim = (id, shiny) => `${SPR}/other/showdown/${shiny ? 'shiny/' : ''}${id}.gif`;
  const home = (id, shiny) => `${SPR}/other/home/${shiny ? 'shiny/' : ''}${id}.png`;
  const tone = (f, d, t, v, delay) => { try { window.__CORE.playTone(f, d, t || 'triangle', v || 0.08, delay || 0); } catch (_) {} };

  window.__playEvolution = function (opt) {
    return new Promise(resolve => {
      const ov = document.createElement('div');
      ov.className = 'evo-scene';
      const bg = window.__mediaPath ? window.__mediaPath('sanctuary-bg.jpg') : './sanctuary-bg.jpg';
      ov.innerHTML = `
        <div class="evo-bg" style="background-image:url('${bg}')"></div><div class="evo-shade"></div>
        <div class="evo-rays"></div><div class="evo-stars"></div>
        <div class="evo-stage">
          <div class="evo-ring"></div>
          <img class="evo-mon evo-old" src="${anim(opt.fromId, opt.shiny)}" onerror="this.onerror=null;this.src='${home(opt.fromId, opt.shiny)}'" alt="">
          <img class="evo-mon evo-new" src="${anim(opt.toId, opt.shiny)}" onerror="this.onerror=null;this.src='${home(opt.toId, opt.shiny)}'" alt="">
        </div>
        <div class="evo-flash"></div>
        <div class="evo-box"><p class="evo-text">What? <b>${opt.name}</b> is evolving!</p>
          ${opt.cancelable !== false ? '<button class="evo-stop" type="button">Stop evolution</button>' : ''}
          <button class="evo-ok hidden" type="button">Continue</button></div>`;
      document.body.appendChild(ov);
      const stars = ov.querySelector('.evo-stars');
      for (let i = 0; i < 40; i++) { const s = document.createElement('i'); s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;animation-delay:${Math.random() * 3}s;animation-duration:${1.5 + Math.random() * 2}s`; stars.appendChild(s); }
      const oldImg = ov.querySelector('.evo-old'), newImg = ov.querySelector('.evo-new');
      const text = ov.querySelector('.evo-text'), stopBtn = ov.querySelector('.evo-stop'), okBtn = ov.querySelector('.evo-ok');
      let cancelled = false, done = false, timers = [];
      const later = (ms, fn) => timers.push(setTimeout(fn, ms));
      requestAnimationFrame(() => ov.classList.add('in'));
      try { window.__CORE.playCry(opt.fromId); } catch (_) {}

      // 1. glow white, then 2. pulse between the two silhouettes, faster and faster
      later(900, () => { ov.classList.add('glow'); tone(440, 0.4, 'sine', 0.06); });
      const flips = [700, 600, 500, 420, 350, 290, 240, 200, 170, 140, 120, 100, 90, 80, 70, 60, 55, 50];
      let t = 1800, showNew = false;
      flips.forEach((d, i) => {
        t += d;
        later(t, () => {
          if (cancelled) return;
          showNew = !showNew;
          ov.classList.toggle('show-new', showNew);
          tone(520 + i * 40, 0.05, 'sine', 0.05);
        });
      });
      t += 300;
      // 3. flash and reveal
      later(t, () => {
        if (cancelled) return;
        done = true;
        if (stopBtn) stopBtn.remove();
        ov.classList.add('flash', 'show-new');
        ov.classList.remove('glow');
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, i === 4 ? 0.6 : 0.16, 'triangle', 0.12, 0.15 + i * 0.13));
      });
      later(t + 700, () => {
        if (cancelled) return;
        ov.classList.add('revealed');
        text.innerHTML = `Congratulations! Your <b>${opt.name}</b> evolved into <b>${opt.newName}</b>!`;
        okBtn.classList.remove('hidden');
        try { window.__CORE.playCry(opt.toId); } catch (_) {}
        const r = ov.getBoundingClientRect();
        if (window.UIKit) window.UIKit.burst(ov, r.width / 2, r.height * 0.42, ['#fde047', '#fff', '#a78bfa', '#38bdf8'], 36);
      });
      if (stopBtn) stopBtn.addEventListener('click', () => {
        if (done) return;
        cancelled = true; timers.forEach(clearTimeout);
        ov.classList.remove('glow', 'show-new');
        ov.classList.add('stopped');
        text.innerHTML = `Huh? <b>${opt.name}</b> stopped evolving!`;
        stopBtn.remove();
        okBtn.classList.remove('hidden');
        tone(330, 0.2, 'sine', 0.06); tone(262, 0.3, 'sine', 0.06, 0.18);
      });
      okBtn.addEventListener('click', () => {
        ov.classList.add('out');
        setTimeout(() => { ov.remove(); resolve(!cancelled); }, 320);
      });
    });
  };
})();
