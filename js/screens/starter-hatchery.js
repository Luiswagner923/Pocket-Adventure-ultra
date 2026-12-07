/* Pocket Adventure — starter egg hatchery screen
   Part of the v25 module split. Shares core helpers (loadSave, writeSave, showToast, playTone, …) declared in js/core/core.js. */
  (() => {
    if (!hatchScreen) return;

    const HATCH_POOL = [
      {
        id: 133, dex: '#133', name: 'Eevee', title: 'Evolution Pokémon',
        accent: '#f59e0b',
        types: [{ name: 'Normal', color: '#a8a29e' }],
        desc: 'Its genetic code is irregular—it can evolve in multiple ways depending on the elemental stones it encounters.'
      },
      {
        id: 147, dex: '#147', name: 'Dratini', title: 'Dragon Pokémon',
        accent: '#38bdf8',
        types: [{ name: 'Dragon', color: '#6366f1' }],
        desc: 'Long considered a mythical Kanto Pokémon, it sheds its skin repeatedly as it grows steadily larger.'
      },
      {
        id: 131, dex: '#131', name: 'Lapras', title: 'Transport Pokémon',
        accent: '#0ea5e9',
        types: [{ name: 'Water', color: '#3b82f6' }, { name: 'Ice', color: '#38bdf8' }],
        desc: 'A gentle, high-intelligence Pokémon that loves ferrying Trainers across open Kanto waters.'
      },
      {
        id: 113, dex: '#113', name: 'Chansey', title: 'Egg Pokémon',
        accent: '#f472b6',
        types: [{ name: 'Normal', color: '#a8a29e' }],
        desc: 'A kindhearted Kanto companion said to bring happiness and good fortune to Trainers who care for it.'
      },
      {
        id: 16, dex: '#016', name: 'Pidgey', title: 'Tiny Bird Pokémon',
        accent: '#eab308',
        types: [{ name: 'Normal', color: '#a8a29e' }, { name: 'Flying', color: '#60a5fa' }],
        desc: 'A docile Kanto flyer with an unerring sense of direction that reliably guides Trainers between towns.'
      }
    ];

    const btnBackStarter = document.getElementById('btn-back-starter');
    const hatchStageCard = document.getElementById('hatch-stage-card');
    const hatchCanvas = document.getElementById('hatch-canvas');
    const hatchFlash = document.getElementById('hatch-flash');
    const hatchStagePill = document.getElementById('hatch-stage-pill');
    const hatchShinyPill = document.getElementById('hatch-shiny-pill');
    const eggTapZone = document.getElementById('egg-tap-zone');
    const eggAura = document.getElementById('egg-aura');
    const eggVessel = document.getElementById('egg-vessel');
    const hatchedRevealWrap = document.getElementById('hatched-reveal-wrap');
    const hatchedImg = document.getElementById('hatched-img');
    const warmthLabel = document.getElementById('warmth-label');
    const warmthPct = document.getElementById('warmth-pct');
    const warmthFill = document.getElementById('warmth-fill');
    const hatchOakText = document.getElementById('hatch-oak-text');
    const hatchControlsCard = document.getElementById('hatch-controls-card');
    const hatchResultCard = document.getElementById('hatch-result-card');
    const btnWarmEgg = document.getElementById('btn-warm-egg');
    const btnQuickHatch = document.getElementById('btn-quick-hatch');
    const hatchedName = document.getElementById('hatched-name');
    const hatchedMeta = document.getElementById('hatched-meta');
    const hatchedTypes = document.getElementById('hatched-types');
    const hatchedDesc = document.getElementById('hatched-desc');
    const btnHatchedCry = document.getElementById('btn-hatched-cry');
    const btnHatchAnother = document.getElementById('btn-hatch-another');
    const btnSaveHatch = document.getElementById('btn-save-hatch');

    if (musicBtn3) {
      musicBtn3.addEventListener('click', (e) => { e.stopPropagation(); toggleMusic(); });
    }

    btnBackStarter.addEventListener('click', () => {
      const s = loadSave();
      if (s && s.starterHatched) {
        showToast('Your starter egg has already hatched! Visit the Kanto Egg Hatchery instead.');
        transitionTo(sanctuaryScreen, () => { if (window.__initHomeSanctuary) window.__initHomeSanctuary(); });
        return;
      }
      transitionTo(starterScreen, () => {
        resizeStageCanvas();
      });
    });

    // Biome switcher (Forest / Lava / Coast / Twilight)
    function setHatchBiome(biomeKey) {
      document.querySelectorAll('.hatch-biome-slide').forEach(el => {
        el.classList.toggle('active', el.dataset.hbiome === biomeKey);
      });
      document.querySelectorAll('.hbiome-chip').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.setHbiome === biomeKey);
      });
    }

    document.querySelectorAll('.hbiome-chip').forEach(btn => {
      btn.addEventListener('click', () => setHatchBiome(btn.dataset.setHbiome));
    });

    // Lightweight Canvas Sparks for Egg Warmth & Hatch Burst
    const hCtx = hatchCanvas.getContext('2d');
    let hw = 320, hh = 280;
    let hatchParticles = [];

    function resizeHatchCanvas() {
      const rect = hatchStageCard.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      hw = rect.width;
      hh = rect.height;
      hatchCanvas.width = hw * dpr;
      hatchCanvas.height = hh * dpr;
      hCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    window.addEventListener('resize', resizeHatchCanvas);

    function spawnHatchSparks(count = 14, color = '#fde047', burst = false) {
      const cx = hw * 0.5;
      const cy = hh * 0.44;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = burst ? (2.4 + Math.random() * 4.2) : (0.7 + Math.random() * 1.6);
        hatchParticles.push({
          x: cx + (Math.random() - 0.5) * 44,
          y: cy + (Math.random() - 0.5) * 44,
          vx: Math.cos(ang) * spd,
          vy: burst ? Math.sin(ang) * spd : -(0.8 + Math.random() * 1.5),
          r: 2 + Math.random() * 3,
          life: 1.0,
          decay: burst ? 0.02 : 0.028,
          color
        });
      }
    }

    function animateHatchCanvas() {
      if (hatchScreen.classList.contains('active')) {
        hCtx.clearRect(0, 0, hw, hh);
        for (let i = hatchParticles.length - 1; i >= 0; i--) {
          const p = hatchParticles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.life -= p.decay;
          if (p.life <= 0) {
            hatchParticles.splice(i, 1);
            continue;
          }
          hCtx.globalAlpha = p.life;
          hCtx.fillStyle = p.color;
          hCtx.beginPath();
          hCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          hCtx.fill();
        }
        hCtx.globalAlpha = 1;
      }
      requestAnimationFrame(animateHatchCanvas);
    }
    requestAnimationFrame(animateHatchCanvas);

    // Egg State
    let warmth = 0;
    let isHatched = false;
    let hatchedMon = null;
    let hatchedShiny = false;
    let hatchSpeechTimer = null;

    function speakHatchLog(msg) {
      clearInterval(hatchSpeechTimer);
      hatchOakText.textContent = '';
      let i = 0;
      hatchSpeechTimer = setInterval(() => {
        hatchOakText.textContent += msg[i] || '';
        i++;
        if (i >= msg.length) clearInterval(hatchSpeechTimer);
      }, 15);
    }

    let holdChargeInterval = null;
    const hatchAmbientWash = document.getElementById('hatch-ambient-wash');

    function applyStarterHatchTint() {
      const s = STARTERS[selectedIndex] || STARTERS[0];
      if (hatchAmbientWash) {
        hatchAmbientWash.style.setProperty('--hatch-wash', s.glow || 'rgba(251, 191, 36, 0.18)');
      }
      hatchStageCard.style.setProperty('--stage-glow', s.glow || 'rgba(251, 191, 36, 0.28)');
    }

    function stopHoldCharge() {
      if (holdChargeInterval) {
        clearInterval(holdChargeInterval);
        holdChargeInterval = null;
      }
      eggVessel.classList.remove('charging');
    }

    function startHoldCharge() {
      if (isHatched || holdChargeInterval) return;
      eggVessel.classList.add('charging');
      addWarmth(8);
      holdChargeInterval = setInterval(() => {
        if (isHatched || warmth >= 100) {
          stopHoldCharge();
          return;
        }
        addWarmth(7);
      }, 170);
    }

    function resetEgg(biomeKey) {
      stopHoldCharge();
      warmth = 0;
      isHatched = false;
      hatchedMon = null;
      hatchedShiny = false;
      hatchStageCard.classList.remove('climax-pulse');

      if (biomeKey) setHatchBiome(biomeKey);
      applyStarterHatchTint();
      resizeHatchCanvas();

      eggVessel.className = 'egg-vessel stage-0';
      eggVessel.classList.remove('hidden');
      hatchedRevealWrap.classList.add('hidden');
      hatchShinyPill.classList.add('hidden');
      hatchControlsCard.classList.remove('hidden');
      hatchResultCard.classList.add('hidden');

      hatchStagePill.textContent = 'STAGE 1 · RESTING';
      warmthLabel.textContent = 'INCUBATION WARMTH';
      warmthPct.textContent = '0%';
      warmthFill.style.width = '0%';
      eggAura.style.transform = 'scale(0.9)';
      eggAura.style.opacity = '0.45';

      speakHatchLog('Tap the egg to warm its shell! Cracks appear at 33% and 66% warmth.');
    }

    function triggerHatchComplete() {
      if (isHatched) return;
      isHatched = true;
      warmth = 100;
      warmthPct.textContent = '100%';
      warmthFill.style.width = '100%';
      hatchStagePill.textContent = 'HATCHED!';

      const chosenStarter = STARTERS[selectedIndex] || STARTERS.find(st => st.id === loadSave()?.starterId) || STARTERS[0];
      hatchedMon = {
        id: chosenStarter.id,
        dex: chosenStarter.dex,
        name: chosenStarter.name,
        title: chosenStarter.title,
        accent: chosenStarter.accent,
        types: chosenStarter.types,
        desc: chosenStarter.desc || chosenStarter.oakLine
      };
      hatchedShiny = Boolean(isShiny || loadSave()?.isShiny || (Math.random() < 1 / 12));

      // Flash + Burst
      hatchFlash.classList.remove('burst');
      void hatchFlash.offsetWidth;
      hatchFlash.classList.add('burst');
      spawnHatchSparks(34, hatchedShiny ? '#fde047' : hatchedMon.accent, true);

      eggVessel.classList.add('hidden');
      hatchedImg.src = homeArt(hatchedMon.id, hatchedShiny);
      hatchedRevealWrap.classList.remove('hidden');
      if (btnBackStarter) btnBackStarter.style.display = 'none';
      try {
        const sv = loadSave() || {};
        sv.starterHatched = true;
        writeSave(sv);
      } catch (_) {}
      hatchShinyPill.classList.toggle('hidden', !hatchedShiny);

      hatchedName.textContent = hatchedShiny ? `${hatchedMon.name} ✨` : hatchedMon.name;
      hatchedMeta.textContent = `${hatchedMon.dex} · ${hatchedMon.title} · Lv. 1`;
      hatchedTypes.innerHTML = hatchedMon.types
        .map(t => `<span class="type-chip" style="background:${t.color};">${t.name}</span>`)
        .join('');
      hatchedDesc.textContent = hatchedMon.desc;

      hatchControlsCard.classList.add('hidden');
      hatchResultCard.classList.remove('hidden');

      playShinyChime();
      setTimeout(() => playCry(hatchedMon.id), 220);

      if (hatchedShiny) {
        speakHatchLog(`Whoa! A rare Shiny ${hatchedMon.name} hatched from the egg!`);
      } else {
        speakHatchLog(`Oh! ${hatchedMon.name} hatched from the egg and is ready to join your Kanto party!`);
      }
    }

    function addWarmth(amount) {
      if (isHatched) return;
      const prevStage = warmth >= 66 ? 2 : warmth >= 33 ? 1 : 0;
      warmth = Math.min(100, warmth + amount);
      const nextStage = warmth >= 66 ? 2 : warmth >= 33 ? 1 : 0;

      warmthPct.textContent = `${warmth}%`;
      warmthFill.style.width = `${warmth}%`;
      eggAura.style.transform = `scale(${0.9 + (warmth / 100) * 0.45})`;
      eggAura.style.opacity = `${0.45 + (warmth / 100) * 0.55}`;

      eggVessel.classList.remove('wobble');
      void eggVessel.offsetWidth;
      eggVessel.classList.add('wobble');

      if (warmth >= 80 && warmth < 100) {
        hatchStageCard.classList.add('climax-pulse');
      }
      if (warmth >= 100) {
        stopHoldCharge();
        hatchStageCard.classList.add('climax-pulse');
        eggVessel.className = 'egg-vessel stage-3 intense-shake';
        hatchStagePill.textContent = 'ABOUT TO HATCH!';
        playTone(880, 0.14, 'triangle', 0.12, 0);
        setTimeout(triggerHatchComplete, 480);
        return;
      }

      if (nextStage === 1) {
        eggVessel.className = 'egg-vessel stage-1 wobble';
        hatchStagePill.textContent = 'STAGE 2 · FIRST CRACKS';
        if (prevStage < 1) {
          playTone(587.33, 0.14, 'triangle', 0.12, 0);
          spawnHatchSparks(18, '#fde047', false);
          speakHatchLog('A crack appeared! Golden light is peeking through the shell...');
        } else {
          playTone(440 + warmth * 3, 0.09, 'sine', 0.09, 0);
          spawnHatchSparks(10, '#fde047', false);
        }
      } else if (nextStage === 2) {
        eggVessel.className = 'egg-vessel stage-2 wobble';
        hatchStagePill.textContent = 'STAGE 3 · GLOWING SEAMS';
        if (prevStage < 2) {
          playTone(783.99, 0.16, 'triangle', 0.13, 0);
          spawnHatchSparks(22, '#fb923c', false);
          speakHatchLog('The fractures are glowing brightly! Just a little more warmth!');
        } else {
          playTone(460 + warmth * 3, 0.09, 'sine', 0.09, 0);
          spawnHatchSparks(12, '#fb923c', false);
        }
      } else {
        playTone(392 + warmth * 3, 0.09, 'sine', 0.08, 0);
        spawnHatchSparks(8, '#7dd3fc', false);
      }
    }

    eggTapZone.addEventListener('click', () => addWarmth(17));
    btnWarmEgg.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      startHoldCharge();
    });
    btnWarmEgg.addEventListener('pointerup', stopHoldCharge);
    btnWarmEgg.addEventListener('pointerleave', stopHoldCharge);
    btnWarmEgg.addEventListener('pointercancel', stopHoldCharge);
    btnQuickHatch.addEventListener('click', () => {
      if (isHatched) return;
      eggVessel.className = 'egg-vessel stage-3 intense-shake';
      hatchStagePill.textContent = 'HATCHING...';
      spawnHatchSparks(24, '#fde047', false);
      setTimeout(triggerHatchComplete, 380);
    });

    btnHatchedCry.addEventListener('click', () => {
      if (hatchedMon) playCry(hatchedMon.id);
    });

    btnHatchAnother.addEventListener('click', () => {
      resetEgg('sanctuary');
    });

    btnSaveHatch.addEventListener('click', () => {
      if (!hatchedMon) return;
      const save = loadSave() || {};
      save.hatchedPartner = {
        id: hatchedMon.id,
        name: hatchedMon.name,
        isShiny: hatchedShiny,
        hatchedAt: Date.now()
      };
      writeSave(save);
      showToast(`${hatchedMon.name} joined you! Welcome to Home Sanctuary!`);
      refreshContinueButton();
      transitionTo(sanctuaryScreen, () => {
        if (window.__initHomeSanctuary) window.__initHomeSanctuary();
      });
    });

    window.__initStarterHatchery = (biomeKey) => resetEgg(biomeKey);
    resetEgg('sanctuary');
  })();
