/* Pocket Adventure — gym cutscene + side-scrolling gym floor
   Part of the v25 module split. Shares core helpers (loadSave, writeSave, showToast, playTone, …) declared in js/core/core.js. */



// =========================================================================
// V24.6 MODULE: CINEMATIC GYM CUTSCENE + SIDE-SCROLLING GYM FLOOR WALKTHROUGH
// =========================================================================
(() => {
  const cutOverlay = document.getElementById('gym-cutscene-overlay');
  const cutVideo = document.getElementById('gym-cutscene-video');
  const cutStage = document.getElementById('gym-cutscene-stage');
  const cutBg = document.getElementById('gym-cutscene-bg');
  const cutFlash = document.getElementById('gym-cutscene-flash');
  const cutBadge = document.getElementById('gym-cutscene-badge');
  const cutShotTag = document.getElementById('gym-cutscene-shot-tag');
  const cutCaption = document.getElementById('gym-cutscene-caption');
  const btnCutSkip = document.getElementById('btn-gym-cutscene-skip');

  const floorOverlay = document.getElementById('gym-floor-overlay');
  const floorBg = document.getElementById('gym-floor-bg');
  const floorTitle = document.getElementById('gym-floor-title');
  const floorProgress = document.getElementById('gym-floor-progress');
  const floorHpText = document.getElementById('gym-floor-hp-text');
  const floorNodes = document.getElementById('gym-floor-nodes');
  const floorViewport = document.getElementById('gym-floor-viewport');
  const floorTrack = document.getElementById('gym-floor-track');
  const floorGuardians = document.getElementById('gym-floor-guardians');
  const floorPlayer = document.getElementById('gym-floor-player');
  const floorPlayerImg = document.getElementById('gym-floor-player-img');
  const floorPlayerTag = document.getElementById('gym-floor-player-tag');
  const floorAlert = document.getElementById('gym-floor-alert');
  const btnFloorRetreat = document.getElementById('btn-gym-floor-retreat');
  const btnWalkLeft = document.getElementById('btn-gym-walk-left');
  const btnWalkRight = document.getElementById('btn-gym-walk-right');
  const btnQuickHeal = document.getElementById('btn-gym-heal-quick');

  if (!cutOverlay || !floorOverlay) return;

  let cutsceneTimers = [];
  let activeFloor = null;
  let floorRaf = 0;
  let walkDir = 0;

  function clearCutsceneTimers() {
    cutsceneTimers.forEach(t => clearTimeout(t));
    cutsceneTimers = [];
  }

  function getArtUrl(id, shiny) {
    if (window.__PA && window.__PA.getHomeArt) return window.__PA.getHomeArt(id, shiny);
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${shiny ? 'shiny/' : ''}${id}.png`;
  }

  // ---- PART 1: CINEMATIC GYM INTRO (MP4 OR 3-SHOT ANIME KEYFRAME CUTSCENE) ----
  function playGymCutscene(gym, onDone) {
    clearCutsceneTimers();
    cutOverlay.classList.remove('hidden');
    cutOverlay.setAttribute('aria-hidden', 'false');
    if (cutBadge) cutBadge.textContent = `🏛️ ${gym.city.toUpperCase()} TRIAL`;

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearCutsceneTimers();
      try { cutVideo.pause(); cutVideo.removeAttribute('src'); cutVideo.load(); } catch (_) {}
      cutVideo.classList.add('hidden');
      cutStage.classList.remove('shake');
      cutOverlay.classList.add('hidden');
      cutOverlay.setAttribute('aria-hidden', 'true');
      if (typeof onDone === 'function') onDone();
    };

    btnCutSkip.onclick = finish;

    // 1. Check if a custom ./gym-<id>-intro.mp4 video exists (for GitHub/APK builds)
    const mp4Path = `./gym-${gym.id}-intro.mp4`;
    let fellBackToAnime = false;

    const runAnimeCutscene = () => {
      if (fellBackToAnime || finished) return;
      fellBackToAnime = true;
      cutVideo.classList.add('hidden');
      cutStage.classList.remove('hidden');

      const isPewter = gym.id === 'pewter';
      const shots = isPewter ? [
        {
          img: './gym-pewter-frame1.jpg',
          tag: 'SCENE 1 / 3 · PEWTER STONE CAVERN',
          caption: 'Wild Geodude and a towering Onix fiercely guard this trainer-less Kanto arena...',
          anim: 'pan-in',
          flash: false,
          dur: 3400
        },
        {
          img: './gym-pewter-frame2.jpg',
          tag: 'SCENE 2 / 3 · CHALLENGER CRUSHED',
          caption: 'A wild Pidgeotto challenged their territory — Onix & Geodude overwhelmed it with Rock Throw!',
          anim: 'impact-zoom',
          flash: true,
          dur: 3600
        },
        {
          img: './gym-pewter-frame3.jpg',
          tag: 'SCENE 3 / 3 · YOUR TRIAL BEGINS',
          caption: 'The defeated challenger retreats. Step onto the arena floor and face the Rock Guardians!',
          anim: 'boss-rise',
          flash: false,
          dur: 3400
        }
      ] : [
        {
          img: `./gym-${gym.id}.jpg`,
          tag: `SCENE 1 / 2 · ${gym.city.toUpperCase()}`,
          caption: `Wild ${gym.type}-type Guardians rule this trainer-less Kanto arena...`,
          anim: 'pan-in',
          flash: false,
          dur: 2800
        },
        {
          img: `./gym-${gym.id}.jpg`,
          tag: `SCENE 2 / 2 · APEX GUARDIAN AWAITS`,
          caption: `Walk through the arena, defeat every Guardian, and claim the ${gym.badgeName}!`,
          anim: 'impact-zoom',
          flash: true,
          dur: 2800
        }
      ];

      let elapsed = 0;
      shots.forEach((shot, i) => {
        const t = setTimeout(() => {
          if (finished) return;
          cutBg.style.backgroundImage = `url('${shot.img}')`;
          // blurred copy behind the picture fills the screen, so the whole picture fits without being cut off
          let blur = cutStage.querySelector('.gym-cutscene-blur');
          if (!blur) { blur = document.createElement('div'); blur.className = 'gym-cutscene-blur'; cutStage.insertBefore(blur, cutBg); }
          blur.style.backgroundImage = `url('${shot.img}')`;
          cutBg.className = `gym-cutscene-bg ${shot.anim}`;
          if (cutShotTag) cutShotTag.textContent = shot.tag;
          if (cutCaption) cutCaption.textContent = shot.caption;
          if (shot.flash) {
            cutFlash.classList.remove('burst');
            void cutFlash.offsetWidth;
            cutFlash.classList.add('burst');
            cutStage.classList.remove('shake');
            void cutStage.offsetWidth;
            cutStage.classList.add('shake');
          }
        }, elapsed);
        cutsceneTimers.push(t);
        elapsed += shot.dur;
      });

      cutsceneTimers.push(setTimeout(finish, elapsed + 200));
    };

    // Try MP4 only when hosted over http/https (not data-URI offline HTML)
    if (window.location && /^https?:/.test(window.location.protocol)) {
      cutVideo.src = mp4Path;
      cutVideo.oncanplay = () => {
        if (fellBackToAnime || finished) return;
        cutVideo.classList.remove('hidden');
        cutVideo.play().catch(() => runAnimeCutscene());
      };
      cutVideo.onended = finish;
      cutVideo.onerror = runAnimeCutscene;
      cutsceneTimers.push(setTimeout(() => {
        if (cutVideo.readyState < 2) runAnimeCutscene();
      }, 650));
    } else {
      runAnimeCutscene();
    }
  }

  // ---- PART 2: SIDE-SCROLLING TRAINERLESS GYM FLOOR WALKTHROUGH ----
  function updateFloorHud() {
    if (!activeFloor) return;
    const { gym, clearedCount, team } = activeFloor;
    const pMon = window.__PA && window.__PA.getPlayerMon ? window.__PA.getPlayerMon() : null;
    if (floorTitle) floorTitle.textContent = `${gym.city.toUpperCase()} · ${gym.type.toUpperCase()} ARENA`;
    const nextIdx = Math.min(clearedCount, team.length - 1);
    const isBossNext = nextIdx === team.length - 1;
    if (floorProgress) {
      floorProgress.textContent = clearedCount >= team.length
        ? `🏅 ${gym.badgeName} Claimed!`
        : (isBossNext
            ? `👑 Final Stage (${team.length}/${team.length}) · Walk to Apex Boss!`
            : `Guardian ${clearedCount + 1} / ${team.length} · Walk forward to challenge`);
    }
    if (floorHpText && pMon) {
      floorHpText.textContent = `${Math.max(0, Math.round(pMon.hp))}/${Math.round(pMon.maxHp)}`;
    }
    if (floorPlayerImg && pMon) {
      floorPlayerImg.src = getArtUrl(pMon.id, pMon.isShiny);
    }
    if (floorPlayerTag && pMon) {
      floorPlayerTag.textContent = `${pMon.name} Lv.${pMon.lv}`;
    }
    if (floorNodes) {
      floorNodes.innerHTML = team.map((spec, idx) => {
        const done = idx < clearedCount;
        const curr = idx === clearedCount;
        const boss = idx === team.length - 1;
        return `<div class="gym-node-chip${done ? ' done' : ''}${curr ? ' current' : ''}${boss ? ' boss' : ''}">
          ${done ? '✓' : (boss ? '👑' : (idx + 1))} ${boss ? 'APEX BOSS' : `Guardian ${idx + 1}`}
        </div>`;
      }).join('');
    }
  }

  function renderFloorGuardians() {
    if (!activeFloor || !floorGuardians) return;
    const { team, clearedCount, positions } = activeFloor;
    floorGuardians.innerHTML = '';
    team.forEach((spec, idx) => {
      const isBoss = idx === team.length - 1;
      const done = idx < clearedCount;
      const el = document.createElement('div');
      el.className = `gym-guardian-actor${isBoss ? ' is-boss' : ''}${done ? ' defeated' : ''}`;
      el.style.left = `${positions[idx]}px`;
      el.innerHTML = `
        <div class="gym-guardian-aura"></div>
        <div class="gym-guardian-plate">${isBoss ? '👑 APEX' : `GUARDIAN ${idx + 1}`} · Lv.${spec.lv}</div>
        <img src="${getArtUrl(spec.id, false)}" alt="Guardian" />
        <div class="gym-floor-shadow"></div>
      `;
      floorGuardians.appendChild(el);
    });
  }

  function closeGymFloor(openGymModalAfter) {
    if (floorRaf) cancelAnimationFrame(floorRaf);
    floorRaf = 0;
    walkDir = 0;
    activeFloor = null;
    floorOverlay.classList.add('hidden');
    floorOverlay.setAttribute('aria-hidden', 'true');
    if (window.__stopSpecialBgm) window.__stopSpecialBgm();
    if (window.__refreshV20Hud) {
      try { window.__refreshV20Hud(); } catch (_) {}
    }
    if (openGymModalAfter) {
      const gm = document.getElementById('gym-modal');
      if (gm) gm.classList.remove('hidden');
      if (window.__renderGymModal) window.__renderGymModal();
    }
  }

  function stepGymFloor() {
    if (!activeFloor) return;
    const f = activeFloor;
    if (!f.pausedForBattle) {
      const speed = 3.9;
      if (walkDir !== 0) {
        f.playerX = Math.max(48, Math.min(f.trackWidth - 110, f.playerX + walkDir * speed));
        floorPlayer.classList.add('walking');
        floorPlayer.classList.toggle('facing-left', walkDir < 0);
      } else {
        floorPlayer.classList.remove('walking');
      }

      // Position player & scroll camera smoothly
      floorPlayer.style.left = `${f.playerX}px`;
      const vpW = floorViewport ? floorViewport.clientWidth : 400;
      const camX = Math.max(0, Math.min(f.trackWidth - vpW, f.playerX - vpW * 0.34));
      floorTrack.style.transform = `translate3d(${-camX}px, 0, 0)`;
      if (floorBg) {
        const pct = f.trackWidth > vpW ? (camX / (f.trackWidth - vpW)) * 100 : 50;
        floorBg.style.backgroundPosition = `${pct.toFixed(1)}% center`;
      }

      // Check encounter with next undefeated guardian
      if (f.clearedCount < f.team.length) {
        const targetX = f.positions[f.clearedCount];
        if (f.playerX >= targetX - 78) {
          f.pausedForBattle = true;
          walkDir = 0;
          floorPlayer.classList.remove('walking');
          const stageIdx = f.clearedCount;
          const stageSpec = f.team[stageIdx];
          const isBoss = stageIdx === f.team.length - 1;
          if (floorAlert) {
            floorAlert.textContent = isBoss ? `👑 APEX GUARDIAN CHALLENGES YOU!` : `⚔️ GUARDIAN ${stageIdx + 1} BLOCKS YOUR PATH!`;
            floorAlert.classList.remove('hidden');
          }
          setTimeout(() => {
            if (floorAlert) floorAlert.classList.add('hidden');
            if (!activeFloor) return;
            // Temporarily hide floor while battle overlay runs on top
            floorOverlay.classList.add('hidden');
            if (window.__PA && window.__PA.startGymStageBattle) {
              const launchStage = () => window.__PA.startGymStageBattle(
                f.gym,
                stageSpec,
                stageIdx,
                f.team.length,
                (wasBoss) => {
                  if (!activeFloor) return;
                  activeFloor.clearedCount++;
                  activeFloor.pausedForBattle = false;
                  if (wasBoss || activeFloor.clearedCount >= activeFloor.team.length) {
                    closeGymFloor(true);
                  } else {
                    floorOverlay.classList.remove('hidden');
                    renderFloorGuardians();
                    updateFloorHud();
                  }
                },
                () => {
                  // Defeated -> return to Gym Circuit
                  closeGymFloor(true);
                }
              );
              if (isBoss && window.__showGymVs) window.__showGymVs(f.gym, stageSpec, launchStage); else launchStage();
            }
          }, 900);
        }
      }
    }
    floorRaf = requestAnimationFrame(stepGymFloor);
  }

  function startGymFloorWalkthrough(gym) {
    const team = (gym && Array.isArray(gym.team) && gym.team.length) ? gym.team : [{ id: 74, lv: 8 }, { id: 75, lv: 10 }, { id: 95, lv: 12 }];
    const spacing = 290;
    const positions = team.map((_, idx) => 280 + idx * spacing);
    const trackWidth = positions[positions.length - 1] + 240;

    activeFloor = {
      gym,
      team,
      positions,
      trackWidth,
      playerX: 64,
      clearedCount: 0,
      pausedForBattle: false
    };

    if (floorBg) {
      floorBg.style.backgroundImage = `url('./gym-${gym.id}.jpg')`;
      floorBg.style.backgroundPosition = '0% center';
    }
    floorTrack.style.width = `${trackWidth}px`;
    floorOverlay.classList.remove('hidden');
    floorOverlay.setAttribute('aria-hidden', 'false');
    if (window.__playSpecialBgm) window.__playSpecialBgm('gym');

    renderFloorGuardians();
    updateFloorHud();
    if (floorRaf) cancelAnimationFrame(floorRaf);
    floorRaf = requestAnimationFrame(stepGymFloor);
  }

  // Bind touch / pointer walk controls
  const bindHold = (btn, dir) => {
    if (!btn) return;
    const start = (e) => { e.preventDefault(); walkDir = dir; };
    const stop = () => { if (walkDir === dir) walkDir = 0; };
    btn.addEventListener('pointerdown', start);
    btn.addEventListener('pointerup', stop);
    btn.addEventListener('pointerleave', stop);
    btn.addEventListener('pointercancel', stop);
  };
  bindHold(btnWalkLeft, -1);
  bindHold(btnWalkRight, 1);

  // Tap/hold directly on arena viewport to walk toward tap
  if (floorViewport) {
    floorViewport.addEventListener('pointerdown', (e) => {
      if (!activeFloor || activeFloor.pausedForBattle) return;
      const rect = floorViewport.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      walkDir = relX < rect.width * 0.32 ? -1 : 1;
    });
    const stopVp = () => { walkDir = 0; };
    floorViewport.addEventListener('pointerup', stopVp);
    floorViewport.addEventListener('pointercancel', stopVp);
  }

  window.addEventListener('keydown', (e) => {
    if (!activeFloor || activeFloor.pausedForBattle) return;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') walkDir = 1;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') walkDir = -1;
  });
  window.addEventListener('keyup', (e) => {
    if (['ArrowRight', 'd', 'D', 'ArrowLeft', 'a', 'A'].includes(e.key)) walkDir = 0;
  });

  if (btnFloorRetreat) {
    btnFloorRetreat.addEventListener('click', () => closeGymFloor(true));
  }

  if (btnQuickHeal) {
    btnQuickHeal.addEventListener('click', () => {
      if (!window.__PA) return;
      const inv = window.__PA.getInventory();
      const pMon = window.__PA.getPlayerMon();
      if (!pMon) return;
      if (pMon.hp >= pMon.maxHp) {
        if (typeof showToast === 'function') showToast(`${pMon.name} is already at full HP!`);
        return;
      }
      if ((inv.superpotion || 0) > 0) {
        inv.superpotion--;
        pMon.hp = Math.min(pMon.maxHp, pMon.hp + 50);
        if (typeof showToast === 'function') showToast(`🧴 Used Super Potion! +50 HP`);
      } else if ((inv.potion || 0) > 0) {
        inv.potion--;
        pMon.hp = Math.min(pMon.maxHp, pMon.hp + 20);
        if (typeof showToast === 'function') showToast(`🧪 Used Potion! +20 HP`);
      } else if ((inv.oran || 0) > 0) {
        inv.oran--;
        pMon.hp = Math.min(pMon.maxHp, pMon.hp + 10);
        if (typeof showToast === 'function') showToast(`🫐 Ate Oran Berry! +10 HP`);
      } else {
        if (typeof showToast === 'function') showToast(`No Potions or Oran Berries left in Bag!`);
        return;
      }
      window.__PA.saveExploreState();
      updateFloorHud();
    });
  }

  window.__startGymCinematicWalkthrough = function(gym) {
    playGymCutscene(gym, () => startGymFloorWalkthrough(gym));
  };
})();

