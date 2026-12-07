/* Pocket Adventure — home sanctuary screen, decorations, Pokédex and roster
   Part of the v25 module split. Shares core helpers (loadSave, writeSave, showToast, playTone, …) declared in js/core/core.js. */
  /* =========================================================================
     HOME SANCTUARY SCREEN v18 (LIVING FREE-ROAMING MEADOW + PRO POKÉDEX)
     ========================================================================= */
  (() => {
    const screen = document.getElementById('sanctuary-screen');
    if (!screen) return;

    const btnHatchery = document.getElementById('btn-sanc-hatchery');
    const btnSancTime = document.getElementById('btn-sanc-time');
    const btnSancMusic = document.getElementById('btn-sanc-music');
    const btnExplore = document.getElementById('btn-sanc-explore');
    const btnPokedex = document.getElementById('btn-sanc-pokedex');
    const btnRoster = document.getElementById('btn-sanc-roster');

    const fxCanvas = document.getElementById('sanctuary-fx-canvas');
    const fxCtx = fxCanvas.getContext('2d');
    const timeTint = document.getElementById('sanctuary-time-tint');
    const moodTint = document.getElementById('sanctuary-mood-tint');

    const dexTagEl = document.getElementById('sanc-dex-tag');
    const nameEl = document.getElementById('sanc-mon-name');
    const lvEl = document.getElementById('sanc-mon-lv');
    const roleBadgesEl = document.getElementById('sanc-role-badges');
    const typePillsEl = document.getElementById('sanc-type-pills');
    const bondBadgeEl = document.getElementById('sanc-bond-badge');
    const hpFillEl = document.getElementById('sanc-hp-fill');
    const hpTextEl = document.getElementById('sanc-hp-text');

    const valBond = document.getElementById('sanc-val-bond');
    const valHunger = document.getElementById('sanc-val-hunger');
    const valClean = document.getElementById('sanc-val-clean');
    const valEnergy = document.getElementById('sanc-val-energy');
    const barBond = document.getElementById('sanc-bar-bond');
    const barHunger = document.getElementById('sanc-bar-hunger');
    const barClean = document.getElementById('sanc-bar-clean');
    const barEnergy = document.getElementById('sanc-bar-energy');

    const arenaEl = document.getElementById('sanc-arena');
    const speechEl = document.getElementById('sanc-speech');
    const actorEl = document.getElementById('sanc-actor');
    const monImg = document.getElementById('sanc-mon-img');
    const emoteEl = document.getElementById('sanc-emote');
    const zzzFloat = document.getElementById('sanc-zzz-float');
    const toyEl = document.getElementById('sanc-prop-toy');
    const treatEl = document.getElementById('sanc-prop-treat');
    const sleepPad = document.getElementById('sanc-sleep-pad');
    const activeCompLabel = document.getElementById('sanc-active-comp-label');

    const feedTray = document.getElementById('sanc-feed-tray');
    const qtyOranEl = document.getElementById('sanc-qty-oran');
    const qtyRazzEl = document.getElementById('sanc-qty-razz');

    const btnPlay = document.getElementById('btn-sanc-play');
    const btnFeed = document.getElementById('btn-sanc-feed');
    const btnBathe = document.getElementById('btn-sanc-bathe');
    const btnRest = document.getElementById('btn-sanc-rest');

    // Roster Modal Refs
    const rosterModal = document.getElementById('sanc-roster-modal');
    const btnCloseRoster = document.getElementById('btn-close-roster');
    const rosterCountBadge = document.getElementById('roster-count-badge');
    const rosterGrid = document.getElementById('roster-grid');
    const rosterSpotImg = document.getElementById('roster-spot-img');
    const rosterSpotDex = document.getElementById('roster-spot-dex');
    const rosterSpotName = document.getElementById('roster-spot-name');
    const rosterSpotLv = document.getElementById('roster-spot-lv');
    const rosterSpotTypes = document.getElementById('roster-spot-types');
    const rosterSpotMeta = document.getElementById('roster-spot-meta');
    const btnSetSanctuary = document.getElementById('btn-set-sanctuary');
    const btnSetCompanion = document.getElementById('btn-set-companion');
    const btnSetBoth = document.getElementById('btn-set-both');

    // Pro Pokédex Modal Refs
    const dexModal = document.getElementById('pokedex-modal');
    const btnCloseDex = document.getElementById('btn-close-pokedex');
    const dexBlueLens = document.getElementById('dex-blue-lens');
    const dexProgFill = document.getElementById('dex-prog-fill');
    const dexProgressBadge = document.getElementById('dex-progress-badge');
    const dexSearchInput = document.getElementById('dex-search-input');
    const dexTypeSelect = document.getElementById('dex-type-select');
    const dexFilterRow = document.getElementById('dex-filter-row');
    const dexHoloStage = document.getElementById('dex-holo-stage');
    const dexGrid = document.getElementById('dex-grid');
    const dexSpotImg = document.getElementById('dex-spot-img');
    const dexSpotNum = document.getElementById('dex-spot-num');
    const dexSpotName = document.getElementById('dex-spot-name');
    const dexSpotStatus = document.getElementById('dex-spot-status');
    const dexSpotCategory = document.getElementById('dex-spot-category');
    const dexSpotTypes = document.getElementById('dex-spot-types');
    const dexSpotLore = document.getElementById('dex-spot-lore');
    const dexStatBars = document.getElementById('dex-stat-bars');
    const dexMatchupsBody = document.getElementById('dex-matchups-body');
    const dexEvoChain = document.getElementById('dex-evo-chain');
    const dexHabitatChips = document.getElementById('dex-habitat-chips');
    const btnDexCry = document.getElementById('btn-dex-cry');
    const btnDexShinyToggle = document.getElementById('btn-dex-shiny-toggle');
    const btnDexArtToggle = document.getElementById('btn-dex-art-toggle');

    // =========================================================================
    // LIVING FREE-ROAMING SANCTUARY AI STATE
    // =========================================================================
    const TIME_MODES = ['day', 'sunset', 'night'];
    const TIME_ICONS = { day: '☀️', sunset: '🌇', night: '🌙' };
    let timeIdx = 0;

    let sancRaf = null;
    let lastSancTs = 0;
    let sancParticles = [];
    let isResting = false;
    let rosterSelectedUid = null;

    // Actor physics & roaming AI
    const actor = {
      x: 180, y: 150,
      tx: 180, ty: 150,
      facingLeft: false,
      faceScale: -1,
      stride: 0,
      waitTimer: 1.4,
      hopVel: 0,
      hopY: 0,
      mode: 'roam', // 'roam' | 'chaseToy' | 'chaseTreat' | 'rest' | 'bathe'
      batheTimer: 0
    };

    const toy = { active: false, x: 0, y: 0, vx: 0, vy: 0, z: 0, vz: 0 };
    const treatProp = { active: false, x: 0, y: 0, emoji: '🍎', pendingFn: null, label: '' };
    let isPetting = false;
    let lastPetTick = 0;

    function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

    function getArenaBounds() {
      const r = arenaEl.getBoundingClientRect();
      const w = r.width || 360;
      const h = r.height || 220;
      return {
        w, h,
        minX: 54, maxX: Math.max(64, w - 54),
        minY: Math.max(150, h * 0.5), maxY: Math.max(176, h - 26)
      };
    }

    function showEmote(symbol) {
      if (!emoteEl) return;
      emoteEl.textContent = symbol;
      emoteEl.classList.remove('hidden');
      emoteEl.style.animation = 'none';
      void emoteEl.offsetWidth;
      emoteEl.style.animation = '';
      setTimeout(() => emoteEl.classList.add('hidden'), 900);
    }

    function getCareMap(save) {
      if (!save.sanctuaryCare || typeof save.sanctuaryCare !== 'object') save.sanctuaryCare = {};
      return save.sanctuaryCare;
    }

    function getCareForUid(save, uid) {
      const map = getCareMap(save);
      if (!map[uid]) map[uid] = { bond: 55, bondLv: 1, hunger: 78, clean: 82, energy: 86 };
      return map[uid];
    }

    function ensureSanctuaryReady() {
      if (window.__PA && window.__PA.syncPartnerFromSave) window.__PA.syncPartnerFromSave();
      const save = loadSave() || {};
      const box = window.__PA ? window.__PA.getStorageBox() : [];
      if (!save.sanctuaryResidentUid || !box.some(m => m.uid === save.sanctuaryResidentUid)) {
        save.sanctuaryResidentUid = save.activePartnerUid || (box[0] && box[0].uid) || null;
        writeSave(save);
      }
      return { save, box };
    }

    function getSanctuaryMon() {
      const { save, box } = ensureSanctuaryReady();
      const mon = box.find(m => m.uid === save.sanctuaryResidentUid) || box[0];
      return { save, box, mon };
    }

    function renderTypePills(id) {
      if (!window.__PA) return '';
      return window.__PA.getSpeciesTypes(id).map(t =>
        `<span class="wb-type-pill" style="background:${window.__PA.TYPE_COLORS[t] || '#64748b'};">${t}</span>`
      ).join('');
    }

    let speechFadeTimer = null;
    function setSpeech(msg) {
      if (!speechEl) return;
      speechEl.textContent = msg;
      speechEl.classList.remove('fade');
      clearTimeout(speechFadeTimer);
      speechFadeTimer = setTimeout(() => speechEl.classList.add('fade'), 7000);
    }

    // Mood + "needs attention" hints so players always know what to do next.
    function updateCareHints(care) {
      if (!care) return;
      const h = care.hunger, c = care.clean, e = care.energy;
      [[btnFeed, h < 35], [btnBathe, c < 35], [btnRest, e < 30]].forEach(([btn, need]) => { if (btn) btn.classList.toggle('needs-care', !!need); });
      let chip = document.getElementById('sanc-mood-chip');
      if (!chip && bondBadgeEl && bondBadgeEl.parentNode) {
        chip = document.createElement('div');
        chip.id = 'sanc-mood-chip';
        bondBadgeEl.parentNode.insertBefore(chip, bondBadgeEl);
      }
      if (!chip) return;
      let label = '🙂 Content', cls = 'ok';
      if (h < 25) { label = '🍽️ Hungry'; cls = 'warn'; }
      else if (c < 25) { label = '🫧 Muddy'; cls = 'warn'; }
      else if (e < 25) { label = '😴 Sleepy'; cls = 'warn'; }
      else if (care.bond >= 80 && Math.min(h, c, e) >= 60) { label = '😄 Joyful'; cls = 'great'; }
      chip.textContent = label;
      chip.className = 'sanc-mood-chip ' + cls;
    }

    function renderSanctuaryUI() {
      const { save, box, mon } = getSanctuaryMon();
      if (!mon || !window.__PA) return;

      const care = getCareForUid(save, mon.uid);
      const isActiveComp = mon.uid === save.activePartnerUid;
      const pMon = window.__PA.getPlayerMon();
      const curHp = isActiveComp ? pMon.hp : mon.hp;
      const maxHp = isActiveComp ? pMon.maxHp : mon.maxHp;
      const hpPct = Math.max(0, Math.round((curHp / Math.max(1, maxHp)) * 100));

      dexTagEl.textContent = window.__PA.formatDex(mon.id);
      nameEl.textContent = `${mon.name}${mon.isShiny ? ' ✨' : ''}`;
      lvEl.textContent = `Lv. ${mon.lv}`;
      typePillsEl.innerHTML = renderTypePills(mon.id);
      bondBadgeEl.textContent = `❤️ Bond Lv. ${care.bondLv || 1}`;

      let badgesHtml = '<span class="sanc-role-pill">🏠 Sanctuary</span>';
      if (isActiveComp) badgesHtml += '<span class="sanc-role-pill">⭐ Companion</span>';
      roleBadgesEl.innerHTML = badgesHtml;

      hpFillEl.style.width = `${hpPct}%`;
      hpTextEl.textContent = `${curHp} / ${maxHp}`;

      valBond.textContent = `${Math.round(care.bond)}%`;
      valHunger.textContent = `${Math.round(care.hunger)}%`;
      valClean.textContent = `${Math.round(care.clean)}%`;
      valEnergy.textContent = `${Math.round(care.energy)}%`;
      barBond.style.width = `${clamp(care.bond, 0, 100)}%`;
      barHunger.style.width = `${clamp(care.hunger, 0, 100)}%`;
      barClean.style.width = `${clamp(care.clean, 0, 100)}%`;
      barEnergy.style.width = `${clamp(care.energy, 0, 100)}%`;
      updateCareHints(care);

      // Use lively animated Showdown sprite (not static sticker)
      monImg.classList.toggle('is-shiny', !!mon.isShiny);
      window.__PA.setAnimatedSpriteSrc(monImg, mon.id, mon.isShiny);

      const compMon = box.find(m => m.uid === save.activePartnerUid) || mon;
      if (activeCompLabel) {
        activeCompLabel.textContent = `${compMon.name}${compMon.isShiny ? ' ✨' : ''} (Lv. ${compMon.lv})`;
      }

      const inv = window.__PA.getInventory();
      if (qtyOranEl) qtyOranEl.textContent = String(inv.oran || 0);
      if (qtyRazzEl) qtyRazzEl.textContent = String(inv.razz || 0);
      if (btnSancMusic) btnSancMusic.textContent = musicEnabled ? '🔊' : '🔇';
    }

    function resizeSancCanvas() {
      const dpr = document.documentElement.classList.contains('pa-lite') ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      fxCanvas.width = Math.floor(window.innerWidth * dpr);
      fxCanvas.height = Math.floor(window.innerHeight * dpr);
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnSancBurstAt(kind, screenX, screenY, count = 16) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.2 + Math.random() * 3.6;
        sancParticles.push({
          kind,
          x: screenX + (Math.random() - 0.5) * 44,
          y: screenY + (Math.random() - 0.5) * 44,
          vx: kind === 'bubble' ? (Math.random() - 0.5) * 1.4 : Math.cos(ang) * spd,
          vy: kind === 'bubble' ? -(1.4 + Math.random() * 2.2) : (Math.sin(ang) * spd - 1.5),
          life: 1,
          decay: 0.015 + Math.random() * 0.014,
          size: kind === 'bubble' ? (6 + Math.random() * 10) : (14 + Math.random() * 9)
        });
      }
    }

    function getActorScreenPos() {
      const r = arenaEl.getBoundingClientRect();
      return { x: r.left + actor.x, y: r.top + actor.y - 45 };
    }

    function clearRestVisuals() {
      isResting = false;
      if (actor.mode === 'rest') actor.mode = 'roam';
      zzzFloat.classList.add('hidden');
      sleepPad.classList.add('hidden');
      btnRest.classList.remove('active-mode');
      monImg.classList.remove('is-resting');
      moodTint.className = 'sanctuary-mood-tint';
    }

    function applyCareDelta(fn) {
      const { save, mon } = getSanctuaryMon();
      if (!mon) return null;
      const care = getCareForUid(save, mon.uid);
      fn(care, mon, save);
      if (care.bond >= 100 && (care.bondLv || 1) < 10) {
        care.bondLv = (care.bondLv || 1) + 1;
        care.bond = 30;
        showToast(`❤️ ${mon.name} reached Bond Lv. ${care.bondLv}!`);
        const pos = getActorScreenPos();
        spawnSancBurstAt('heart', pos.x, pos.y, 24);
      }
      care.bond = clamp(care.bond, 0, 100);
      care.hunger = clamp(care.hunger, 0, 100);
      care.clean = clamp(care.clean, 0, 100);
      care.energy = clamp(care.energy, 0, 100);
      writeSave(save);
      if (window.__bumpDaily) window.__bumpDaily('care');
      renderSanctuaryUI();
      return { mon, care };
    }

    // Main Living Sanctuary Animation Loop (Roaming AI + Toy Physics + Particles)
    function tickSanctuary(ts) {
      if (currentScreen !== 'sanctuary') { sancRaf = null; return; }
      const dt = lastSancTs ? Math.min(0.05, (ts - lastSancTs) / 1000) : 0.016;
      lastSancTs = ts;

      const b = getArenaBounds();
      const { mon } = getSanctuaryMon();
      const sp = (mon && window.__PA && window.__PA.SPECIES_DB[mon.id]) || { loco: 'walk' };

      // 1. Update Toy Ball Physics
      if (toy.active) {
        toy.x += toy.vx * dt;
        toy.y += toy.vy * dt;
        toy.vx *= Math.pow(0.28, dt);
        toy.vy *= Math.pow(0.28, dt);
        toy.vz -= 520 * dt;
        toy.z += toy.vz * dt;
        if (toy.z <= 0) {
          toy.z = 0;
          if (Math.abs(toy.vz) > 45) toy.vz = -toy.vz * 0.56;
          else toy.vz = 0;
        }
        toy.x = clamp(toy.x, b.minX, b.maxX);
        toy.y = clamp(toy.y, b.minY, b.maxY);
        toyEl.style.transform = `translate3d(${(toy.x - 14).toFixed(1)}px, ${(toy.y - 26 - toy.z).toFixed(1)}px, 0)`;
      }

      // 2. Update Actor AI Movement
      let speed = 0;
      if (actor.mode === 'rest') {
        actor.tx = b.w * 0.5;
        actor.ty = b.h * 0.66;
        const dx = actor.tx - actor.x;
        const dy = actor.ty - actor.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 4) {
          speed = 65;
          actor.x += (dx / dist) * speed * dt;
          actor.y += (dy / dist) * speed * dt;
          actor.facingLeft = dx < 0;
        }
      } else if (actor.mode === 'bathe') {
        actor.batheTimer -= dt;
        if (Math.random() < 0.35) {
          const p = getActorScreenPos();
          spawnSancBurstAt('bubble', p.x, p.y, 2);
        }
        if (actor.batheTimer <= 0) {
          actor.mode = 'roam';
          monImg.classList.remove('is-bathing');
          moodTint.className = 'sanctuary-mood-tint';
        }
      } else if (actor.mode === 'chaseToy' && toy.active) {
        actor.tx = toy.x;
        actor.ty = toy.y;
        const dx = actor.tx - actor.x;
        const dy = actor.ty - actor.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 22) {
          speed = 135;
          actor.x += (dx / dist) * speed * dt;
          actor.y += (dy / dist) * speed * dt;
          actor.facingLeft = dx < 0;
        } else {
          // Caught the ball! Joyful bounce!
          toy.active = false;
          toyEl.classList.add('hidden');
          actor.mode = 'roam';
          actor.hopVel = 190;
          actor.waitTimer = 1.6;
          showEmote('✨');
          const pos = getActorScreenPos();
          spawnSancBurstAt('star', pos.x, pos.y, 16);
          spawnSancBurstAt('heart', pos.x, pos.y, 8);
          if (mon) {
            playCry(mon.id);
            setSpeech(`${mon.name} caught the ball and bounced happily! 🎾✨`);
          }
        }
      } else if (actor.mode === 'chaseTreat' && treatProp.active) {
        actor.tx = treatProp.x;
        actor.ty = treatProp.y;
        const dx = actor.tx - actor.x;
        const dy = actor.ty - actor.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 20) {
          speed = 115;
          actor.x += (dx / dist) * speed * dt;
          actor.y += (dy / dist) * speed * dt;
          actor.facingLeft = dx < 0;
        } else {
          treatProp.active = false;
          treatEl.classList.add('hidden');
          actor.mode = 'roam';
          actor.hopVel = 140;
          actor.waitTimer = 1.8;
          showEmote('❤️');
          const pos = getActorScreenPos();
          spawnSancBurstAt('heart', pos.x, pos.y, 14);
          if (treatProp.pendingFn) treatProp.pendingFn();
          treatProp.pendingFn = null;
        }
      } else {
        // Free-roaming meadow wander
        const dx = actor.tx - actor.x;
        const dy = actor.ty - actor.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 6) {
          speed = sp.loco === 'fly' ? 68 : (sp.loco === 'crawl' ? 42 : 58);
          actor.x += (dx / dist) * speed * dt;
          actor.y += (dy / dist) * speed * dt;
          actor.facingLeft = dx < 0;
        } else {
          actor.waitTimer -= dt;
          if (actor.waitTimer <= 0) {
            actor.tx = b.minX + Math.random() * (b.maxX - b.minX);
            actor.ty = b.minY + Math.random() * (b.maxY - b.minY);
            actor.waitTimer = 1.6 + Math.random() * 2.8;
          }
        }
      }

      // Hop physics
      if (actor.hopY > 0 || actor.hopVel !== 0) {
        actor.hopVel -= 620 * dt;
        actor.hopY += actor.hopVel * dt;
        if (actor.hopY <= 0) { actor.hopY = 0; actor.hopVel = 0; }
      }

      // Smooth turn & locomotion squash/stride
      const targetFace = actor.facingLeft ? 1 : -1;
      actor.faceScale += (targetFace - actor.faceScale) * Math.min(1, dt * 14);
      const safeFace = Math.abs(actor.faceScale) < 0.16 ? (actor.faceScale < 0 ? -0.16 : 0.16) : actor.faceScale;

      if (speed > 2) actor.stride += dt * (speed * 0.14);
      const isMoving = speed > 2;
      const hoverY = sp.loco === 'fly' ? (10 + Math.sin(ts * 0.0045) * 5) : 0;
      const stepY = (isMoving && sp.loco !== 'fly') ? Math.abs(Math.sin(actor.stride)) * 6 : 0;
      const breathe = Math.sin(ts * 0.0036) * 0.028;
      const sx = safeFace * (1 - breathe);
      const sy = actor.mode === 'rest' ? (0.9 + breathe * 0.8) : (1 + breathe);
      const wiggle = actor.mode === 'bathe' ? Math.sin(ts * 0.025) * 9 : (isMoving ? Math.sin(actor.stride) * 3.5 : 0);

      actorEl.style.transform = `translate3d(${actor.x.toFixed(1)}px, ${actor.y.toFixed(1)}px, 0)`;
      actorEl.style.zIndex = String(Math.round(actor.y));
      // Depth: pets further up the meadow look smaller, closer ones larger.
      const depthT = clamp((actor.y - b.minY) / Math.max(1, (b.maxY - b.minY)), 0, 1);
      const dScale = 0.86 + 0.28 * depthT;
      monImg.style.transform = `translateX(-50%) translateY(${(-(actor.hopY + stepY + hoverY)).toFixed(1)}px) scale(${(sx * dScale).toFixed(3)}, ${(sy * dScale).toFixed(3)}) rotate(${wiggle.toFixed(1)}deg)`;
      if (!actor._shadowEl) actor._shadowEl = actorEl.querySelector('.sanc-actor-shadow');
      if (actor._shadowEl) actor._shadowEl.style.transform = `scale(${(dScale * (1 - Math.min(0.35, actor.hopY / 260))).toFixed(3)})`;
      if (speechEl) {
        const halfW = (speechEl.offsetWidth || 180) / 2 + 6;
        const bubH = (speechEl.offsetHeight || 30) + 16;
        const headTop = actor.y - (monImg.offsetHeight || 128) * dScale - actor.hopY - 6;
        const bx = clamp(actor.x, halfW, Math.max(halfW, b.w - halfW));
        const by = Math.max(bubH, headTop);
        speechEl.style.transform = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(1)}px, 0) translate(-50%, -100%)`;
      }

      // 3. Render Ambient & Burst Particles
      const w = window.innerWidth;
      const h = window.innerHeight;
      fxCtx.clearRect(0, 0, w, h);

      const tMode = TIME_MODES[timeIdx];
      if (Math.random() < (isResting || tMode === 'night' ? 0.16 : 0.09)) {
        sancParticles.push({
          kind: (isResting || tMode === 'night') ? 'firefly' : 'mote',
          x: Math.random() * w,
          y: h * (0.2 + Math.random() * 0.65),
          vx: (Math.random() - 0.5) * 0.4,
          vy: -(0.28 + Math.random() * 0.5),
          life: 1,
          decay: 0.008,
          size: 2.5 + Math.random() * 3.2
        });
      }

      for (let i = sancParticles.length - 1; i >= 0; i--) {
        const p = sancParticles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;
        if (p.life <= 0) { sancParticles.splice(i, 1); continue; }
        fxCtx.save();
        fxCtx.globalAlpha = Math.max(0, Math.min(1, p.life));
        if (p.kind === 'heart') {
          fxCtx.font = `${p.size}px sans-serif`;
          fxCtx.fillText('❤️', p.x, p.y);
        } else if (p.kind === 'star') {
          fxCtx.font = `${p.size}px sans-serif`;
          fxCtx.fillText('✨', p.x, p.y);
        } else if (p.kind === 'bubble') {
          fxCtx.strokeStyle = 'rgba(186, 230, 253, 0.92)';
          fxCtx.fillStyle = 'rgba(56, 189, 248, 0.25)';
          fxCtx.lineWidth = 1.6;
          fxCtx.beginPath();
          fxCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          fxCtx.fill();
          fxCtx.stroke();
        } else if (p.kind === 'firefly') {
          fxCtx.fillStyle = '#fde047';
          fxCtx.shadowColor = '#fde047';
          fxCtx.shadowBlur = 8;
          fxCtx.beginPath();
          fxCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          fxCtx.fill();
        } else {
          fxCtx.fillStyle = '#fef08a';
          fxCtx.beginPath();
          fxCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          fxCtx.fill();
        }
        fxCtx.restore();
      }

      sancRaf = requestAnimationFrame(tickSanctuary);
    }

    function stopSanctuaryLoop() {
      try { clearInterval(decorTimer); } catch (_) {}
      if (sancRaf) { cancelAnimationFrame(sancRaf); sancRaf = null; }
      lastSancTs = 0;
    }

    // Petting (Click or Rub/Drag over Pokémon)
    function doPetReaction() {
      const now = performance.now();
      if (now - lastPetTick < 420) return;
      lastPetTick = now;
      clearRestVisuals();
      const res = applyCareDelta((care) => { care.bond += 4; });
      if (!res) return;
      actor.hopVel = 130;
      showEmote('❤️');
      const pos = getActorScreenPos();
      spawnSancBurstAt('heart', pos.x, pos.y, 8);
      playCry(res.mon.id);
      setSpeech(`${res.mon.name} purrs happily as you pet it! ❤️`);
    }

    monImg.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      isPetting = true;
      doPetReaction();
    });
    window.addEventListener('pointermove', (e) => {
      if (!isPetting || currentScreen !== 'sanctuary') return;
      const r = monImg.getBoundingClientRect();
      if (e.clientX >= r.left - 14 && e.clientX <= r.right + 14 && e.clientY >= r.top - 14 && e.clientY <= r.bottom + 14) {
        doPetReaction();
      }
    });
    window.addEventListener('pointerup', () => { isPetting = false; });

    // Tap anywhere in meadow to call your Pokémon over
    arenaEl.addEventListener('click', (e) => {
      if (e.target === monImg) return;
      clearRestVisuals();
      const rect = arenaEl.getBoundingClientRect();
      const b = getArenaBounds();
      actor.tx = clamp(e.clientX - rect.left, b.minX, b.maxX);
      actor.ty = clamp(e.clientY - rect.top, b.minY, b.maxY);
      actor.mode = 'roam';
      actor.waitTimer = 2.5;
      showEmote('🎵');
      playTone(660, 0.06, 'sine', 0.06, 0);
    });

    // Time of Day Toggle
    if (btnSancTime) {
      btnSancTime.addEventListener('click', () => {
        timeIdx = (timeIdx + 1) % TIME_MODES.length;
        const m = TIME_MODES[timeIdx];
        timeTint.className = `sanctuary-time-tint time-${m}`;
        btnSancTime.textContent = TIME_ICONS[m];
        playTone(540 + timeIdx * 90, 0.07, 'sine', 0.07, 0);
      });
    }

    // 1. PLAY (Toss Bouncing Toy Ball -> Pokémon Chases It!)
    btnPlay.addEventListener('click', () => {
      feedTray.classList.add('hidden');
      clearRestVisuals();
      const { save, mon } = getSanctuaryMon();
      if (!mon) return;
      const curCare = getCareForUid(save, mon.uid);
      if (curCare.energy < 12) {
        setSpeech(`${mon.name} is too sleepy to play! Let it Rest 🌙 first.`);
        playTone(260, 0.14, 'sine', 0.08, 0);
        return;
      }
      applyCareDelta((care) => {
        care.bond += 14;
        care.energy -= 12;
        care.clean -= 8;
        care.hunger -= 6;
      });
      const b = getArenaBounds();
      toy.active = true;
      toy.x = actor.x < b.w * 0.5 ? b.maxX - 24 : b.minX + 24;
      toy.y = b.minY + Math.random() * (b.maxY - b.minY);
      toy.vx = (actor.x < b.w * 0.5 ? 1 : -1) * 90;
      toy.vy = (Math.random() - 0.5) * 40;
      toy.z = 70;
      toy.vz = 140;
      toyEl.classList.remove('hidden');
      actor.mode = 'chaseToy';
      moodTint.className = 'sanctuary-mood-tint mode-play';
      setTimeout(() => { if (!isResting) moodTint.className = 'sanctuary-mood-tint'; }, 1200);
      playTone(523.25, 0.09, 'triangle', 0.1, 0);
      playTone(783.99, 0.14, 'triangle', 0.1, 0.09);
      setSpeech(`You tossed a toy ball! ${mon.name} is chasing it! 🎾`);
    });

    // 2. FEED (Toss Treat into Meadow -> Pokémon Runs Over & Eats It!)
    btnFeed.addEventListener('click', () => {
      feedTray.classList.toggle('hidden');
      if (!feedTray.classList.contains('hidden')) {
        const { mon } = getSanctuaryMon();
        if (mon) setSpeech(`Pick a treat to toss for ${mon.name}! 🍓`);
      }
    });

    feedTray.querySelectorAll('.sanc-treat-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const treat = btn.dataset.treat;
        const inv = window.__PA.getInventory();
        let emoji = '🍎', hungerGain = 22, bondGain = 6, hpGain = 4, label = 'Sanctuary Apple';

        if (treat === 'puff') {
          emoji = '🧁'; hungerGain = 14; bondGain = 14; hpGain = 2; label = 'Poké Puff';
        } else if (treat === 'oran') {
          if ((inv.oran || 0) <= 0) { showToast('No Oran Berries in your Bag!'); return; }
          inv.oran--;
          emoji = '🫐'; hungerGain = 26; bondGain = 10; hpGain = 20; label = 'Oran Berry';
        } else if (treat === 'razz') {
          if ((inv.razz || 0) <= 0) { showToast('No Razz Berries in your Bag!'); return; }
          inv.razz--;
          emoji = '🍓'; hungerGain = 20; bondGain = 22; hpGain = 8; label = 'Razz Berry';
        }

        clearRestVisuals();
        const b = getArenaBounds();
        treatProp.active = true;
        treatProp.x = b.minX + 30 + Math.random() * Math.max(40, (b.maxX - b.minX - 60));
        treatProp.y = b.minY + 15 + Math.random() * Math.max(30, (b.maxY - b.minY - 30));
        treatProp.emoji = emoji;
        treatEl.textContent = emoji;
        treatEl.style.transform = `translate3d(${(treatProp.x - 14).toFixed(1)}px, ${(treatProp.y - 24).toFixed(1)}px, 0)`;
        treatEl.classList.remove('hidden');
        actor.mode = 'chaseTreat';
        feedTray.classList.add('hidden');

        treatProp.pendingFn = () => {
          const res = applyCareDelta((care, mon, save) => {
            care.hunger += hungerGain;
            care.bond += bondGain;
            if (mon.uid === save.activePartnerUid) {
              const pMon = window.__PA.getPlayerMon();
              pMon.hp = Math.min(pMon.maxHp, pMon.hp + hpGain);
              save.partnerHp = pMon.hp;
            }
            if (Array.isArray(save.caughtList)) {
              const idx = save.caughtList.findIndex(x => x.uid === mon.uid);
              if (idx >= 0) save.caughtList[idx].hp = Math.min(save.caughtList[idx].maxHp || mon.maxHp, (save.caughtList[idx].hp || 0) + hpGain);
            }
            save.inventory = inv;
          });
          if (res) {
            playTone(440, 0.08, 'sine', 0.1, 0);
            playTone(587.33, 0.12, 'sine', 0.11, 0.09);
            setSpeech(`${res.mon.name} happily munched the ${label}! ${emoji}`);
          }
        };
      });
    });

    // 3. BATHE
    btnBathe.addEventListener('click', () => {
      feedTray.classList.add('hidden');
      clearRestVisuals();
      const res = applyCareDelta((care) => {
        care.clean = 100;
        care.bond += 10;
        care.energy -= 4;
      });
      if (!res) return;
      actor.mode = 'bathe';
      actor.batheTimer = 1.6;
      monImg.classList.add('is-bathing');
      moodTint.className = 'sanctuary-mood-tint mode-bathe';
      const pos = getActorScreenPos();
      spawnSancBurstAt('bubble', pos.x, pos.y, 26);
      spawnSancBurstAt('star', pos.x, pos.y, 10);
      showEmote('🫧');
      playTone(587.33, 0.1, 'sine', 0.09, 0);
      playTone(739.99, 0.1, 'sine', 0.09, 0.09);
      playTone(880, 0.16, 'sine', 0.1, 0.18);
      setSpeech(`${res.mon.name} is sparkling clean and refreshed! 🫧✨`);
    });

    // 4. REST
    btnRest.addEventListener('click', () => {
      feedTray.classList.add('hidden');
      if (isResting) {
        clearRestVisuals();
        const { mon } = getSanctuaryMon();
        if (mon) setSpeech(`${mon.name} woke up feeling refreshed! ☀️`);
        return;
      }
      isResting = true;
      actor.mode = 'rest';
      moodTint.className = 'sanctuary-mood-tint mode-rest';
      zzzFloat.classList.remove('hidden');
      sleepPad.classList.remove('hidden');
      btnRest.classList.add('active-mode');
      monImg.classList.add('is-resting');

      const res = applyCareDelta((care, mon, save) => {
        care.energy = 100;
        care.bond += 8;
        if (mon.uid === save.activePartnerUid) {
          const pMon = window.__PA.getPlayerMon();
          pMon.hp = pMon.maxHp;
          save.partnerHp = pMon.maxHp;
        }
        if (Array.isArray(save.caughtList)) {
          const idx = save.caughtList.findIndex(x => x.uid === mon.uid);
          if (idx >= 0) save.caughtList[idx].hp = save.caughtList[idx].maxHp || mon.maxHp;
        }
      });
      if (!res) return;
      playTone(523.25, 0.18, 'sine', 0.08, 0);
      playTone(440.00, 0.18, 'sine', 0.08, 0.22);
      playTone(392.00, 0.28, 'sine', 0.08, 0.44);
      setSpeech(`${res.mon.name} curled up to rest... Energy & HP restored to 100%! 🌙💤`);
    });

    // =========================================================================
    // SANCTUARY & COMPANION ROSTER MODAL
    // =========================================================================
    function renderRosterSpotlight(mon, save) {
      if (!mon || !window.__PA) return;
      rosterSelectedUid = mon.uid;
      const care = getCareForUid(save, mon.uid);
      const inSanc = mon.uid === save.sanctuaryResidentUid;
      const isComp = mon.uid === save.activePartnerUid;

      window.__PA.setAnimatedSpriteSrc(rosterSpotImg, mon.id, mon.isShiny);
      rosterSpotDex.textContent = window.__PA.formatDex(mon.id);
      rosterSpotName.textContent = `${mon.name}${mon.isShiny ? ' ✨' : ''}`;
      rosterSpotLv.textContent = `Lv. ${mon.lv}`;
      rosterSpotTypes.innerHTML = renderTypePills(mon.id);
      rosterSpotMeta.textContent = `${mon.nature} · Bond Lv. ${care.bondLv || 1} · HP ${mon.hp}/${mon.maxHp}`;

      btnSetSanctuary.textContent = inSanc ? '✓ In Sanctuary' : '🏠 Put in Sanctuary';
      btnSetSanctuary.disabled = inSanc;
      btnSetCompanion.textContent = isComp ? '✓ Active Companion' : '⭐ Set Companion';
      btnSetCompanion.disabled = isComp;
      btnSetBoth.textContent = (inSanc && isComp) ? '✓ Sanctuary & Companion' : '✨ Set as Both';
      btnSetBoth.disabled = inSanc && isComp;

      // Candy & Evolution Check
      const candyTxt = document.getElementById('roster-candy-txt');
      const btnEvolve = document.getElementById('btn-roster-evolve');
      const candy = window.__PA.getCandyCount(mon.id);
      const line = EVO_LINES.find(l => l.some(n => n.id === mon.id));
      const curIdx = line ? line.findIndex(n => n.id === mon.id) : -1;
      const nextEvo = (line && curIdx >= 0 && curIdx < line.length - 1) ? line[curIdx + 1] : null;
      const isBug = window.__PA.getSpeciesTypes(mon.id).includes('Bug');
      const isStone = nextEvo && nextEvo.req && nextEvo.req.includes('Stone');
      const reqCandy = !nextEvo ? 0 : (isStone ? 20 : (isBug ? (curIdx === 0 ? 5 : 15) : (curIdx === 0 ? 10 : 25)));
      if (candyTxt) candyTxt.textContent = nextEvo ? `🍬 ${candy} / ${reqCandy} Candy` : `🍬 ${candy} Candy (Max Stage)`;
      if (btnEvolve) {
        if (nextEvo) {
          btnEvolve.classList.remove('hidden');
          btnEvolve.disabled = candy < reqCandy;
          const nextName = (window.__PA.SPECIES_DB[nextEvo.id] || {}).name || 'Next';
          btnEvolve.textContent = candy >= reqCandy ? `✨ Evolve → ${nextName}` : `Need ${reqCandy} 🍬`;
          btnEvolve.onclick = () => {
            if (window.__PA.getCandyCount(mon.id) < reqCandy) return;
            const sv = loadSave() || {};
            if (!sv.speciesCandy) sv.speciesCandy = {};
            sv.speciesCandy[mon.id] = Math.max(0, (sv.speciesCandy[mon.id] || 0) - reqCandy);
            const nextSp = window.__PA.SPECIES_DB[nextEvo.id];
            if (!nextSp) return;
            writeSave(sv);
            rosterModal.classList.add('hidden');
            window.__evolveMon(mon.uid, nextEvo.id, {
              onDecline: () => { const s2 = loadSave() || {}; s2.speciesCandy = s2.speciesCandy || {}; s2.speciesCandy[mon.id] = (s2.speciesCandy[mon.id] || 0) + reqCandy; writeSave(s2); showToast('Candy refunded.'); }
            }).then(() => { if (window.__PA.syncPartnerFromSave) window.__PA.syncPartnerFromSave(); renderRosterModal(); renderSanctuaryUI(); });
          };
        } else {
          btnEvolve.classList.add('hidden');
        }
      }
    }

    function renderRosterModal() {
      const { save, box } = ensureSanctuaryReady();
      if (rosterCountBadge) rosterCountBadge.textContent = `${box.length} Owned`;
      rosterGrid.innerHTML = '';

      if (!rosterSelectedUid || !box.some(m => m.uid === rosterSelectedUid)) {
        rosterSelectedUid = save.sanctuaryResidentUid || (box[0] && box[0].uid);
      }

      box.forEach(m => {
        const inSanc = m.uid === save.sanctuaryResidentUid;
        const isComp = m.uid === save.activePartnerUid;
        const badge = (inSanc && isComp) ? '🏠⭐' : (inSanc ? '🏠' : (isComp ? '⭐' : (m.isShiny ? '✨' : '')));
        const sp = window.__PA.SPECIES_DB[m.id] || {};
        const hpPct = Math.max(0, Math.min(100, Math.round(((m.hp || 1) / Math.max(1, m.maxHp || 1)) * 100)));
        const ballKind = m.isShiny ? 'shiny' : (m.caughtBall || 'poke');
        const card = document.createElement('div');
        card.className = `pc-card${m.uid === rosterSelectedUid ? ' is-selected' : ''}${isComp ? ' is-active-partner' : ''}`;
        card.style.setProperty('--card-glow', `${sp.color || '#38bdf8'}33`);
        card.innerHTML = `
          <span class="pc-card-dex">${window.__PA.pokeballSvg(ballKind, true)} ${window.__PA.formatDex(m.id)}</span>
          <span class="pc-card-badge">${badge}</span>
          <img src="${window.__PA.showdownArt(m.id, m.isShiny)}" onerror="this.src='${window.__PA.homeArt(m.id, m.isShiny)}'" alt="${m.name}" loading="lazy" />
          <div class="pc-card-name">${m.name}</div>
          <div class="pc-card-lv">Lv. ${m.lv}</div>
          <div class="pc-card-hp"><i style="width:${hpPct}%;"></i></div>
        `;
        card.addEventListener('click', () => {
          playTone(620, 0.04, 'triangle', 0.06, 0);
          renderRosterSpotlight(m, save);
          rosterGrid.querySelectorAll('.pc-card').forEach(c => c.classList.remove('is-selected'));
          card.classList.add('is-selected');
        });
        rosterGrid.appendChild(card);
      });

      const sel = box.find(m => m.uid === rosterSelectedUid) || box[0];
      renderRosterSpotlight(sel, save);
    }

    btnRoster.addEventListener('click', () => {
      feedTray.classList.add('hidden');
      rosterModal.classList.remove('hidden');
      renderRosterModal();
    });
    btnCloseRoster.addEventListener('click', () => rosterModal.classList.add('hidden'));

    btnSetSanctuary.addEventListener('click', () => {
      const { save, box } = ensureSanctuaryReady();
      const chosen = box.find(m => m.uid === rosterSelectedUid);
      if (!chosen) return;
      save.sanctuaryResidentUid = chosen.uid;
      writeSave(save);
      clearRestVisuals();
      playCry(chosen.id);
      renderRosterModal();
      renderSanctuaryUI();
      setSpeech(`${chosen.name} arrived in the Home Sanctuary! 🏠`);
      showToast(`${chosen.name} is now in your Home Sanctuary!`);
    });

    btnSetCompanion.addEventListener('click', () => {
      const { box } = ensureSanctuaryReady();
      const chosen = box.find(m => m.uid === rosterSelectedUid);
      if (!chosen) return;
      window.__PA.switchActivePartner(chosen);
      renderRosterModal();
      renderSanctuaryUI();
      showToast(`${chosen.name} is now your Explore Companion!`);
    });

    btnSetBoth.addEventListener('click', () => {
      const { save, box } = ensureSanctuaryReady();
      const chosen = box.find(m => m.uid === rosterSelectedUid);
      if (!chosen) return;
      window.__PA.switchActivePartner(chosen);
      const freshSave = loadSave() || save;
      freshSave.sanctuaryResidentUid = chosen.uid;
      writeSave(freshSave);
      clearRestVisuals();
      renderSanctuaryUI();
      rosterModal.classList.add('hidden');
      setSpeech(`${chosen.name} is ready in the Sanctuary & for Kanto adventures! ✨`);
      showToast(`${chosen.name} set for Sanctuary & Explore Companion!`);
    });

    // =========================================================================
    // PRO KANTO POKÉDEX (V18 - LORE, MATCHUPS, EVOLUTIONS, SEARCH & FILTERS)
    // =========================================================================
    const DEX_LORE = {
      1:   { cat: 'Seed Pokémon', h: '0.7m', w: '6.9kg', txt: 'A strange seed was planted on its back at birth. The plant sprouts and grows with this Pokémon.' },
      4:   { cat: 'Lizard Pokémon', h: '0.6m', w: '8.5kg', txt: 'The flame on its tail indicates its life force. If it is healthy, the flame burns brightly.' },
      7:   { cat: 'Tiny Turtle Pokémon', h: '0.5m', w: '9.0kg', txt: 'Shoots water at prey while in the water. Withdraws into its shell when in danger.' },
      10:  { cat: 'Worm Pokémon', h: '0.3m', w: '2.9kg', txt: 'Its short feet are tipped with suction pads that enable it to tirelessly climb slopes and walls.' },
      13:  { cat: 'Hairy Bug Pokémon', h: '0.3m', w: '3.2kg', txt: 'Often found in forests, eating leaves. It has a sharp venomous stinger on its head.' },
      16:  { cat: 'Tiny Bird Pokémon', h: '0.3m', w: '1.8kg', txt: 'A common sight in forests and woods. It flaps its wings at ground level to kick up blinding sand.' },
      17:  { cat: 'Bird Pokémon', h: '1.1m', w: '30.0kg', txt: 'Very protective of its sprawling territorial area, this Pokémon will fiercely peck at any intruder.' },
      19:  { cat: 'Mouse Pokémon', h: '0.3m', w: '3.5kg', txt: 'Bites anything when it attacks. Small and very quick, it is a common sight in many places.' },
      20:  { cat: 'Mouse Pokémon', h: '0.7m', w: '18.5kg', txt: 'It uses its whiskers to maintain its balance. It apparently slows down if they are cut off.' },
      25:  { cat: 'Mouse Pokémon', h: '0.4m', w: '6.0kg', txt: 'When several of these Pokémon gather, their electricity could build and cause lightning storms.' },
      58:  { cat: 'Puppy Pokémon', h: '0.7m', w: '19.0kg', txt: 'Very protective of its territory. It will bark and bite to repel intruders from its space.' },
      59:  { cat: 'Legendary Pokémon', h: '1.9m', w: '155.0kg', txt: 'A Pokémon that has been admired since the past for its beauty. It runs agilely as if on wings.' },
      129: { cat: 'Fish Pokémon', h: '0.9m', w: '10.0kg', txt: 'In the distant past, it was somewhat stronger than the horribly weak descendants that exist today.' },
      130: { cat: 'Atrocious Pokémon', h: '6.5m', w: '235.0kg', txt: 'Rarely seen in the wild. Huge and vicious, it is capable of destroying entire cities in a rage.' },
      131: { cat: 'Transport Pokémon', h: '2.5m', w: '220.0kg', txt: 'A gentle soul that can understand human speech and ferry people across Kanto seas.' },
      132: { cat: 'Transform Pokémon', h: '0.3m', w: '4.0kg', txt: 'Capable of copying an enemy’s genetic code to instantly transform itself into a duplicate.' },
      133: { cat: 'Evolution Pokémon', h: '0.3m', w: '6.5kg', txt: 'Its genetic code is irregular. It may mutate if it is exposed to radiation from element stones.' },
      134: { cat: 'Bubble Jet Pokémon', h: '1.0m', w: '29.0kg', txt: 'Lives close to water. Its long tail is ridged with a fin which is often mistaken for a mermaid’s.' },
      143: { cat: 'Sleeping Pokémon', h: '2.1m', w: '460.0kg', txt: 'Very lazy. Just eats and sleeps. As its rotund bulk builds, it becomes steadily more slothful.' },
      147: { cat: 'Dragon Pokémon', h: '1.8m', w: '3.3kg', txt: 'Long considered a mythical Pokémon until recently when a small colony was found living underwater.' }
    };

    window.__DEX_LORE = DEX_LORE;
    const EVO_LINES = [
      [{ id: 1 }, { id: 2, req: 'Lv.16' }, { id: 3, req: 'Lv.32' }],
      [{ id: 4 }, { id: 5, req: 'Lv.16' }, { id: 6, req: 'Lv.36' }],
      [{ id: 7 }, { id: 8, req: 'Lv.16' }, { id: 9, req: 'Lv.36' }],
      [{ id: 10 }, { id: 11, req: 'Lv.7' }, { id: 12, req: 'Lv.10' }],
      [{ id: 13 }, { id: 14, req: 'Lv.7' }, { id: 15, req: 'Lv.10' }],
      [{ id: 16 }, { id: 17, req: 'Lv.18' }, { id: 18, req: 'Lv.36' }],
      [{ id: 19 }, { id: 20, req: 'Lv.20' }],
      [{ id: 21 }, { id: 22, req: 'Lv.20' }],
      [{ id: 23 }, { id: 24, req: 'Lv.22' }],
      [{ id: 25 }, { id: 26, req: '⚡ Stone' }],
      [{ id: 27 }, { id: 28, req: 'Lv.22' }],
      [{ id: 32 }, { id: 33, req: 'Lv.16' }, { id: 34, req: '🌙 Stone' }],
      [{ id: 43 }, { id: 44, req: 'Lv.21' }, { id: 45, req: '🍃 Stone' }],
      [{ id: 56 }, { id: 57, req: 'Lv.28' }],
      [{ id: 58 }, { id: 59, req: '🔥 Stone' }],
      [{ id: 63 }, { id: 64, req: 'Lv.16' }, { id: 65, req: 'Trade' }],
      [{ id: 69 }, { id: 70, req: 'Lv.21' }, { id: 71, req: '🍃 Stone' }],
      [{ id: 77 }, { id: 78, req: 'Lv.40' }],
      [{ id: 84 }, { id: 85, req: 'Lv.31' }],
      [{ id: 129 }, { id: 130, req: 'Lv.20' }],
      [{ id: 133 }, { id: 134, req: '💧 Stone' }]
    ];

    let dexSelectedId = 1;
    let dexFilter = 'all';
    let dexTypeFilter = 'all';
    let dexSearch = '';
    let dexShinyPreview = false;
    let dexAnimatedArt = true;

    // Populate Type Filter Dropdown once
    if (dexTypeSelect && window.__PA && window.__PA.TYPE_COLORS) {
      Object.keys(window.__PA.TYPE_COLORS).forEach(t => {
        const opt = document.createElement('option');
        opt.value = t;
        opt.textContent = t;
        dexTypeSelect.appendChild(opt);
      });
    }

    function getHabitatsForSpecies(id) {
      if (!window.__PA || !window.__PA.ROUTE_TABLES) return ['Kanto Region'];
      const routes = [];
      Object.values(window.__PA.ROUTE_TABLES).forEach(r => {
        const inPool = (r.standard || []).some(p => p.id === id) || (r.rareBonus && r.rareBonus.id === id);
        if (inPool) routes.push(r.name);
      });
      if ([1, 4, 7, 25].includes(id) && !routes.includes("Oak's Lab")) routes.unshift("Oak's Lab");
      return routes.length > 0 ? routes : ['Special Kanto Encounter'];
    }

    function computeMatchups(id) {
      const types = window.__PA.getSpeciesTypes(id);
      const chart = window.__PA.TYPE_CHART || {};
      const weak = [], resist = [], immune = [];
      Object.keys(chart).forEach(atkType => {
        let mult = 1;
        types.forEach(defType => {
          const m = chart[atkType] && chart[atkType][defType];
          if (m !== undefined) mult *= m;
        });
        if (mult === 0) immune.push(atkType);
        else if (mult >= 2) weak.push({ t: atkType, m: mult });
        else if (mult <= 0.5) resist.push({ t: atkType, m: mult });
      });
      return { weak, resist, immune };
    }

    function renderDexSpotlight(id, caughtMap) {
      if (!window.__PA) return;
      dexSelectedId = id;
      const sp = window.__PA.SPECIES_DB[id];
      if (!sp) return;
      const info = caughtMap[id];
      const isCaught = !!info;

      dexSpotNum.textContent = window.__PA.formatDex(id);
      dexHoloStage.style.setProperty('--dex-glow', `${sp.color || '#38bdf8'}66`);
      const t0 = (window.__PA.getSpeciesTypes(id)[0] || 'Normal');
      const STAGE_BG = {
        Fire:['#451a03','#1c0a04'], Water:['#082f49','#031224'], Grass:['#052e16','#02170b'],
        Electric:['#422006','#181203'], Psychic:['#4a044e','#1a0522'], Ghost:['#1e1b4b','#0b0a1f'],
        Dragon:['#2e1065','#110826'], Ice:['#0c4a6e','#051b2c'], Rock:['#292524','#120f0d'],
        Ground:['#451a03','#1c1005'], Bug:['#1a2e05','#0c1603'], Poison:['#3b0764','#160426'],
        Fighting:['#450a0a','#1a0505'], Fairy:['#500724','#1f0512']
      };
      const bgPair = STAGE_BG[t0] || ['#0f172a','#020617'];
      dexHoloStage.style.setProperty('--dex-bg-top', bgPair[0]);
      dexHoloStage.style.setProperty('--dex-bg-bot', bgPair[1]);

      if (dexAnimatedArt && isCaught) {
        window.__PA.setAnimatedSpriteSrc(dexSpotImg, id, dexShinyPreview);
      } else {
        dexSpotImg.dataset.srcKey = '';
        dexSpotImg.src = window.__PA.homeArt(id, isCaught && dexShinyPreview);
      }
      dexSpotImg.classList.toggle('is-silhouette', !isCaught);

      dexSpotName.textContent = isCaught ? `${sp.name}${info.hasShiny ? ' ✨' : ''}` : '??? (Undiscovered)';
      const candyQty = window.__PA.getCandyCount(id);
      dexSpotStatus.innerHTML = isCaught
        ? `${window.__PA.pokeballSvg(info.hasShiny ? 'shiny' : 'poke', true)} ×${info.count}<span class="dex-candy-pill">🍬 ${candyQty}</span>`
        : `${window.__PA.pokeballSvg('unseen', true)} UNSEEN`;
      dexSpotStatus.classList.toggle('is-unseen', !isCaught);
      dexSpotTypes.innerHTML = isCaught ? renderTypePills(id) : '<span class="wb-type-pill" style="background:#334155;">Unknown</span>';

      const lore = DEX_LORE[id];
      const primaryType = window.__PA.getSpeciesTypes(id)[0] || 'Kanto';
      dexSpotCategory.textContent = isCaught
        ? (lore ? `${lore.cat} · ${lore.h} · ${lore.w}` : `${primaryType} Pokémon · Kanto Native`)
        : 'Data locked — Catch in Explore Mode';
      dexSpotLore.textContent = isCaught
        ? (lore ? lore.txt : `A wild ${primaryType}-type Pokémon native to the Kanto region. Known for its agility and strong bond with Trainers.`)
        : 'Explore Kanto routes to encounter and register this species in your Pokédex.';

      // 1. Base Stat Bars + BST
      const b = sp.base;
      const statDefs = [
        ['HP', b.hp, '#22c55e'], ['ATK', b.atk, '#f97316'], ['DEF', b.def, '#eab308'],
        ['SpA', b.spa, '#38bdf8'], ['SpD', b.spd, '#a855f7'], ['SPE', b.spe, '#ec4899']
      ];
      const bst = b.hp + b.atk + b.def + b.spa + b.spd + b.spe;
      dexStatBars.innerHTML = isCaught
        ? statDefs.map(([lbl, val, col]) => `
            <div class="dex-srow">
              <span class="dex-srow-lbl">${lbl}</span>
              <div class="dex-srow-track"><div class="dex-srow-fill" style="width:${Math.min(100, Math.round((val / 160) * 100))}%;background:${col};"></div></div>
              <span class="dex-srow-val">${val}</span>
            </div>
          `).join('') + `<div class="dex-bst-row">Base Stat Total: ${bst}</div>`
        : `<div class="dex-bst-row" style="text-align:center;color:#94a3b8;">Catch this Pokémon to unlock Base Stats!</div>`;

      // 2. Type Matchups
      if (isCaught) {
        const { weak, resist, immune } = computeMatchups(id);
        const mkPill = (t, suffix = '') => `<span class="wb-type-pill" style="background:${window.__PA.TYPE_COLORS[t] || '#64748b'};">${t}${suffix}</span>`;
        dexMatchupsBody.innerHTML = `
          <div class="dex-m-row"><span class="dex-m-lbl" style="color:#fca5a5;">Weak To:</span>${weak.length ? weak.map(x => mkPill(x.t, x.m > 2 ? ' 4×' : ' 2×')).join('') : '<span style="color:#94a3b8;">None</span>'}</div>
          <div class="dex-m-row"><span class="dex-m-lbl" style="color:#86efac;">Resists:</span>${resist.length ? resist.map(x => mkPill(x.t)).join('') : '<span style="color:#94a3b8;">None</span>'}</div>
          ${immune.length ? `<div class="dex-m-row"><span class="dex-m-lbl" style="color:#93c5fd;">Immune:</span>${immune.map(t => mkPill(t, ' 0×')).join('')}</div>` : ''}
        `;
      } else {
        dexMatchupsBody.innerHTML = `<div style="text-align:center;color:#94a3b8;padding:14px 0;">Catch this Pokémon to analyze type matchups.</div>`;
      }

      // 3. Evolution Chain & Habitats
      const line = EVO_LINES.find(l => l.some(n => n.id === id));
      if (line && isCaught) {
        dexEvoChain.innerHTML = line.map((node, i) => {
          const nSp = window.__PA.SPECIES_DB[node.id];
          const nName = nSp ? nSp.name : `#${node.id}`;
          const arrow = i > 0 ? `<span class="dex-evo-arrow">→ ${node.req || ''} →</span>` : '';
          return `${arrow}<button class="dex-evo-chip${node.id === id ? ' is-this' : ''}" data-evoid="${node.id}"><img src="${window.__PA.homeArt(node.id, false)}" alt="${nName}" /><span>${nName}</span></button>`;
        }).join('');
        dexEvoChain.querySelectorAll('.dex-evo-chip').forEach(btn => {
          btn.addEventListener('click', () => {
            const targetId = Number(btn.dataset.evoid);
            if (window.__PA.SPECIES_DB[targetId]) {
              dexSelectedId = targetId;
              renderPokedex();
            }
          });
        });
      } else {
        dexEvoChain.innerHTML = `<div style="font-size:10px;color:#94a3b8;">${isCaught ? 'Single-stage Kanto Pokémon' : 'Evolution data locked'}</div>`;
      }

      const habs = getHabitatsForSpecies(id);
      dexHabitatChips.innerHTML = habs.map(h => `<span class="dex-hab-pill">📍 ${h}</span>`).join('');

      btnDexCry.disabled = !isCaught;
      btnDexShinyToggle.disabled = !isCaught;
      btnDexShinyToggle.classList.toggle('active', dexShinyPreview);
      btnDexArtToggle.disabled = !isCaught;
      btnDexArtToggle.textContent = dexAnimatedArt ? '🎞️' : '🎨';
    }


    // =========================================================================
    // V19.2 CLASSIC KANTO "DEXTER" VOICE ENGINE + HARDWARE CONTROLS
    // =========================================================================
    const dexClamshellCover = document.getElementById('dex-clamshell-cover');
    const btnDexPrev = document.getElementById('btn-dex-prev');
    const btnDexNext = document.getElementById('btn-dex-next');
    const btnDexSpeak = document.getElementById('btn-dex-speak');
    const btnDexAutoRead = document.getElementById('btn-dex-autoread');
    const dexVoiceWave = document.getElementById('dex-voice-wave');
    const dexVoiceLabel = document.getElementById('dex-voice-label');

    let dexAutoRead = true;
    let dexLastFilteredIds = [];
    let dexLastCaughtMap = {};
    let dexterVoiceCache = null;

    function pickDexterVoice() {
      if (!('speechSynthesis' in window)) return null;
      const voices = window.speechSynthesis.getVoices() || [];
      if (!voices.length) return null;
      const preferredNames = [
        'Google UK English Male',
        'Daniel',
        'Arthur',
        'Oliver',
        'Microsoft George',
        'Microsoft David',
        'Alex',
        'Google US English',
        'Aaron'
      ];
      for (const p of preferredNames) {
        const found = voices.find(v => v.name && v.name.toLowerCase().includes(p.toLowerCase()));
        if (found) return found;
      }
      return voices.find(v => v.lang && v.lang.toLowerCase().startsWith('en-gb'))
          || voices.find(v => v.lang && v.lang.toLowerCase().startsWith('en'))
          || voices[0];
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => {
        dexterVoiceCache = pickDexterVoice();
      };
    }

    function playDexBeep(mode = 'open') {
      if (mode === 'open') {
        playTone(520, 0.06, 'square', 0.05, 0);
        playTone(780, 0.08, 'square', 0.05, 0.07);
        playTone(1040, 0.11, 'sine', 0.06, 0.15);
      } else if (mode === 'start') {
        playTone(880, 0.045, 'square', 0.045, 0);
        playTone(1175, 0.06, 'square', 0.045, 0.055);
      } else if (mode === 'end') {
        playTone(660, 0.05, 'sine', 0.04, 0);
      }
    }

    function stopDexSpeech() {
      if ('speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); } catch (_) {}
      }
      if (dexBlueLens) dexBlueLens.classList.remove('speaking');
      if (dexVoiceWave) dexVoiceWave.classList.remove('speaking');
      if (dexVoiceLabel) dexVoiceLabel.textContent = 'DEXTER READY';
    }

    function speakDexEntry(id, isCaught, playCryFirst = true) {
      if (!window.__PA) return;
      stopDexSpeech();

      const sp = window.__PA.SPECIES_DB[id];
      if (!sp) return;

      const types = window.__PA.getSpeciesTypes(id) || ['Normal'];
      const typePhrase = types.length > 1 ? `${types[0]} and ${types[1]}` : types[0];
      const lore = DEX_LORE[id];

      let speechText = '';
      if (isCaught) {
        const cat = lore ? lore.cat : `${types[0]} Pokémon`;
        const txt = lore ? lore.txt : `A wild ${typePhrase} type Pokémon native to the Kanto region.`;
        speechText = `${sp.name}. The ${cat}. ${typePhrase} type. ${txt}`;
      } else {
        speechText = `Entry number ${id}, not yet registered. ${typePhrase} type energy detected in the Kanto region. Capture this Pokémon to unlock full Pokédex analysis.`;
      }

      if (!('speechSynthesis' in window)) {
        if (dexVoiceLabel) dexVoiceLabel.textContent = 'VOICE UNAVAILABLE';
        return;
      }

      const startSpeaking = () => {
        if (dexModal.classList.contains('hidden')) return;
        playDexBeep('start');
        const utter = new SpeechSynthesisUtterance(speechText);
        const savedVName = localStorage.getItem('pa_dex_voice');
        const allV = window.speechSynthesis.getVoices() || [];
        const chosenV = (savedVName && allV.find(v => v.name === savedVName)) || dexterVoiceCache || pickDexterVoice();
        if (chosenV) {
          dexterVoiceCache = chosenV;
          utter.voice = chosenV;
        }
        utter.lang = voice?.lang || 'en-US';
        utter.pitch = 1.15;
        utter.rate = 1.08;
        utter.volume = 1.0;

        utter.onstart = () => {
          if (dexBlueLens) dexBlueLens.classList.add('speaking');
          if (dexVoiceWave) dexVoiceWave.classList.add('speaking');
          if (dexVoiceLabel) dexVoiceLabel.textContent = isCaught ? `DEXTER: ${sp.name.toUpperCase()}` : `SCANNING #${String(id).padStart(3, '0')}...`;
        };
        utter.onend = () => {
          if (dexBlueLens) dexBlueLens.classList.remove('speaking');
          if (dexVoiceWave) dexVoiceWave.classList.remove('speaking');
          if (dexVoiceLabel) dexVoiceLabel.textContent = 'DEXTER READY';
          playDexBeep('end');
        };
        utter.onerror = () => {
          if (dexBlueLens) dexBlueLens.classList.remove('speaking');
          if (dexVoiceWave) dexVoiceWave.classList.remove('speaking');
          if (dexVoiceLabel) dexVoiceLabel.textContent = 'DEXTER READY';
        };

        try { window.speechSynthesis.speak(utter); } catch (_) {}
      };

      if (playCryFirst && isCaught && typeof playCry === 'function') {
        playCry(id);
        setTimeout(startSpeaking, 340);
      } else {
        setTimeout(startSpeaking, 80);
      }
    }

    function stepDexEntry(delta) {
      if (!dexLastFilteredIds.length) return;
      const curIdx = dexLastFilteredIds.indexOf(dexSelectedId);
      const nextIdx = (curIdx === -1)
        ? 0
        : (curIdx + delta + dexLastFilteredIds.length) % dexLastFilteredIds.length;
      const nextId = dexLastFilteredIds[nextIdx];
      playTone(580, 0.04, 'triangle', 0.05, 0);
      renderDexSpotlight(nextId, dexLastCaughtMap);
      const cards = dexGrid.querySelectorAll('.pc-card');
      cards.forEach((c, idx) => {
        c.classList.toggle('is-selected', idx === nextIdx);
        if (idx === nextIdx) c.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
      if (dexAutoRead) speakDexEntry(nextId, !!dexLastCaughtMap[nextId], true);
    }

    if (btnDexPrev) btnDexPrev.addEventListener('click', () => stepDexEntry(-1));
    if (btnDexNext) btnDexNext.addEventListener('click', () => stepDexEntry(1));
    if (btnDexSpeak) {
      btnDexSpeak.addEventListener('click', () => {
        speakDexEntry(dexSelectedId, !!dexLastCaughtMap[dexSelectedId], true);
      });
    }
    if (btnDexAutoRead) {
      btnDexAutoRead.addEventListener('click', () => {
        dexAutoRead = !dexAutoRead;
        btnDexAutoRead.classList.toggle('active', dexAutoRead);
        btnDexAutoRead.textContent = dexAutoRead ? '🎙️ AUTO: ON' : '🔇 AUTO: OFF';
        if (!dexAutoRead) stopDexSpeech();
        playTone(dexAutoRead ? 720 : 420, 0.05, 'sine', 0.05, 0);
      });
    }

    function renderPokedex() {
      if (!window.__PA) return;
      const box = window.__PA.getStorageBox();
      const caughtMap = {};
      box.forEach(m => {
        if (!caughtMap[m.id]) caughtMap[m.id] = { count: 0, hasShiny: false };
        caughtMap[m.id].count++;
        if (m.isShiny) caughtMap[m.id].hasShiny = true;
      });

      const allIds = Object.keys(window.__PA.SPECIES_DB).map(Number).sort((a, b) => a - b);
      const caughtTotal = Object.keys(caughtMap).length;
      const pct = Math.round((caughtTotal / Math.max(1, allIds.length)) * 100);
      if (dexProgressBadge) dexProgressBadge.textContent = `${caughtTotal} / ${allIds.length} (${pct}%)`;
      if (dexProgFill) dexProgFill.style.width = `${pct}%`;

      const q = dexSearch.trim().toLowerCase();
      const filtered = allIds.filter(id => {
        if (dexFilter === 'caught' && !caughtMap[id]) return false;
        if (dexFilter === 'missing' && caughtMap[id]) return false;
        if (dexFilter === 'shiny' && !(caughtMap[id] && caughtMap[id].hasShiny)) return false;
        if (dexTypeFilter !== 'all' && !window.__PA.getSpeciesTypes(id).includes(dexTypeFilter)) return false;
        if (q) {
          const sp = window.__PA.SPECIES_DB[id];
          const numStr = window.__PA.formatDex(id).toLowerCase();
          if (!sp.name.toLowerCase().includes(q) && !numStr.includes(q) && !String(id).includes(q)) return false;
        }
        return true;
      });

      dexGrid.innerHTML = '';
      if (filtered.length === 0) {
        dexGrid.innerHTML = '<div class="pc-empty">No Kanto Pokédex entries match your filter.</div>';
        return;
      }

      if (!filtered.includes(dexSelectedId)) dexSelectedId = filtered[0];
      dexLastFilteredIds = filtered;
      dexLastCaughtMap = caughtMap;

      filtered.forEach(id => {
        const sp = window.__PA.SPECIES_DB[id];
        const info = caughtMap[id];
        const isCaught = !!info;
        const card = document.createElement('div');
        card.className = `pc-card${id === dexSelectedId ? ' is-selected' : ''}${!isCaught ? ' is-uncaught' : ''}`;
        if (isCaught) card.style.setProperty('--card-glow', `${sp.color || '#38bdf8'}30`);
        const ballIcon = isCaught ? window.__PA.pokeballSvg(info.hasShiny ? 'shiny' : 'poke', true) : window.__PA.pokeballSvg('unseen', true);
        card.innerHTML = `
          <span class="pc-card-dex">${window.__PA.formatDex(id)}</span>
          <span class="pc-card-badge">${ballIcon}</span>
          <img src="${window.__PA.homeArt(id, false)}" alt="${isCaught ? sp.name : 'Unknown'}" loading="lazy" />
          <div class="pc-card-name">${isCaught ? sp.name : '???'}</div>
        `;
        card.addEventListener('click', () => {
          playTone(580, 0.04, 'triangle', 0.05, 0);
          renderDexSpotlight(id, caughtMap);
          dexGrid.querySelectorAll('.pc-card').forEach(c => c.classList.remove('is-selected'));
          card.classList.add('is-selected');
          if (dexAutoRead) speakDexEntry(id, isCaught, true);
        });
        dexGrid.appendChild(card);
      });

      renderDexSpotlight(dexSelectedId, caughtMap);
    }

    // Pokédex Event Listeners
    btnPokedex.addEventListener('click', () => {
      feedTray.classList.add('hidden');
      dexShinyPreview = false;
      dexModal.classList.remove('hidden');
      playDexBeep('open');
      if (dexClamshellCover) {
        dexClamshellCover.classList.remove('opening');
        void dexClamshellCover.offsetWidth;
        dexClamshellCover.classList.add('opening');
      }
      renderPokedex();
      if (dexAutoRead) {
        setTimeout(() => {
          if (!dexModal.classList.contains('hidden')) {
            speakDexEntry(dexSelectedId, !!dexLastCaughtMap[dexSelectedId], true);
          }
        }, 620);
      }
    });
    btnCloseDex.addEventListener('click', () => {
      stopDexSpeech();
      dexModal.classList.add('hidden');
    });

    dexFilterRow.querySelectorAll('.pc-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        dexFilter = btn.dataset.dexfilter || 'all';
        dexFilterRow.querySelectorAll('.pc-filter-btn').forEach(b => b.classList.toggle('active', b === btn));
        renderPokedex();
      });
    });
    if (dexSearchInput) {
      dexSearchInput.addEventListener('input', () => {
        dexSearch = dexSearchInput.value;
        renderPokedex();
      });
    }
    if (dexTypeSelect) {
      dexTypeSelect.addEventListener('change', () => {
        dexTypeFilter = dexTypeSelect.value;
        renderPokedex();
      });
    }
    screen.querySelectorAll('.dex-subtab').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.dextab;
        screen.querySelectorAll('.dex-subtab').forEach(b => b.classList.toggle('active', b === btn));
        screen.querySelectorAll('.dex-pane').forEach(p => p.classList.toggle('active', p.id === `dex-pane-${tab}`));
      });
    });
    btnDexCry.addEventListener('click', () => {
      playCry(dexSelectedId);
      if (dexBlueLens) {
        dexBlueLens.classList.remove('pulse');
        void dexBlueLens.offsetWidth;
        dexBlueLens.classList.add('pulse');
      }
    });
    btnDexShinyToggle.addEventListener('click', () => {
      dexShinyPreview = !dexShinyPreview;
      renderPokedex();
    });
    btnDexArtToggle.addEventListener('click', () => {
      dexAnimatedArt = !dexAnimatedArt;
      renderPokedex();
    });

    // Navigation Buttons
    btnExplore.addEventListener('click', () => {
      feedTray.classList.add('hidden');
      clearRestVisuals();
      transitionTo(exploreScreen, () => {
        if (window.__initExploreMode) window.__initExploreMode();
      });
    });

    btnHatchery.addEventListener('click', () => {
      feedTray.classList.add('hidden');
      clearRestVisuals();
      if (window.__openHatchery) window.__openHatchery();
    });

    if (btnSancMusic) {
      btnSancMusic.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMusic();
        btnSancMusic.textContent = musicEnabled ? '🔊' : '🔇';
      });
    }

    // Initialize Wallpaper Picker for both Strange Trainer Device modals
    document.querySelectorAll('.pc-wp-bar').forEach(bar => {
      const targetId = bar.dataset.wpTarget;
      const modal = document.getElementById(targetId);
      if (modal && !modal.classList.contains('wp-viridian')) modal.classList.add('wp-viridian');
      bar.querySelectorAll('.pc-wp-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const wp = btn.dataset.wp || 'viridian';
          bar.querySelectorAll('.pc-wp-btn').forEach(b => b.classList.toggle('active', b === btn));
          if (modal) {
            modal.classList.remove('wp-viridian', 'wp-cerulean', 'wp-mtmoon', 'wp-indigo');
            modal.classList.add(`wp-${wp}`);
          }
          playTone(640, 0.04, 'sine', 0.06, 0);
        });
      });
    });
    const fltBall = document.querySelector('.dex-flt-ball');
    if (fltBall && window.__PA && window.__PA.pokeballSvg) {
      fltBall.innerHTML = window.__PA.pokeballSvg('poke', true);
    }

    function initHomeSanctuary() {
      resizeSancCanvas();
      clearRestVisuals();
      feedTray.classList.add('hidden');
      rosterModal.classList.add('hidden');
      dexModal.classList.add('hidden');
      toy.active = false;
      toyEl.classList.add('hidden');
      treatProp.active = false;
      treatEl.classList.add('hidden');

      renderSanctuaryUI();
      const b = getArenaBounds();
      actor.x = b.w * 0.5;
      actor.y = (b.minY + b.maxY) * 0.52;
      actor.tx = actor.x;
      actor.ty = actor.y;
      actor.mode = 'roam';
      actor.waitTimer = 1.2;

      const { mon } = getSanctuaryMon();
      if (mon) {
        setSpeech(`${mon.name} is roaming the Sanctuary! Tap the meadow to call it or rub to pet!`);
      }
      stopSanctuaryLoop();
      sancRaf = requestAnimationFrame(tickSanctuary);
      sancDecorInit();
    }

    /* ======================= SANCTUARY DECOR v25 (drawn props, direct drag) ======================= */
    const DECOR_MAX = 8;
    const DECOR_CATALOG = [
      { id: 'flowers',  name: 'Flower Bed',      price: 60,  req: null,          fx: 'Butterflies visit',  w: 96,  act: { emote: '🦋', msg: '{n} chased a butterfly!', bond: 3 } },
      { id: 'plush',    name: 'Giant Plush',     price: 100, req: null,          fx: '+Bond when cuddled', w: 64,  act: { emote: '💞', msg: '{n} cuddled the plush!', bond: 5 } },
      { id: 'bench',    name: 'Park Bench',      price: 90,  req: null,          fx: '+Energy rest spot',  w: 104, act: { emote: '😌', msg: '{n} relaxed on the bench.', energy: 5 } },
      { id: 'tree',     name: 'Oak Tree',        price: 120, req: null,          fx: '+Energy shady nap',  w: 130, act: { emote: '😴', msg: '{n} napped in the shade.', energy: 8 } },
      { id: 'mushroom', name: 'Mushroom Ring',   price: 130, req: { dex: 5 },    fx: '+Fullness forage',   w: 90,  act: { emote: '🍽️', msg: '{n} found a snack!', hunger: 8, bond: 1 } },
      { id: 'lantern',  name: 'Stone Lantern',   price: 150, req: null,          fx: 'Glows at night',     w: 52,  act: { emote: '✨', msg: '{n} admires the soft glow.', bond: 2, energy: 2 } },
      { id: 'campfire', name: 'Campfire',        price: 200, req: { badges: 3 }, fx: '+Bond & Energy',     w: 74,  act: { emote: '🔥', msg: '{n} warmed up by the fire.', bond: 4, energy: 4 } },
      { id: 'pond',     name: 'Lotus Pond',      price: 220, req: null,          fx: '+Clean splash',      w: 140, act: { emote: '💦', msg: '{n} splashed in the pond!', clean: 10, bond: 1 } },
      { id: 'tent',     name: 'Cozy Tent',       price: 260, req: { badges: 2 }, fx: '++Energy sleep',     w: 116, act: { emote: '💤', msg: '{n} had a cozy nap in the tent.', energy: 12 } },
      { id: 'statue',   name: 'Poké Ball Statue',price: 400, req: { badges: 5 }, fx: '++Bond pride',       w: 70,  act: { emote: '💪', msg: '{n} struck a heroic pose!', bond: 7 } },
      { id: 'fountain', name: 'Fountain',        price: 520, req: { badges: 7 }, fx: '++Clean & Bond',     w: 120, act: { emote: '💦', msg: '{n} played in the fountain!', clean: 14, bond: 3 } }
    ];
    // Hand-drawn props. Every viewBox is 120 wide; the bottom edge is the ground line.
    const DECOR_ART = {
      flowers: `<svg viewBox="0 0 120 80"><ellipse cx="60" cy="68" rx="56" ry="12" fill="#6b3f1d"/><ellipse cx="60" cy="65" rx="52" ry="9" fill="#8b5a2b"/>
        ${[[18, 50, '#f472b6'], [36, 40, '#facc15'], [56, 46, '#fb7185'], [74, 38, '#a78bfa'], [94, 48, '#f472b6'], [46, 58, '#fde047'], [84, 58, '#fb7185']].map(([x, y, c]) => `<path d="M${x} 66 Q${x - 2} ${y + 10} ${x} ${y}" stroke="#15803d" stroke-width="3" fill="none"/><path d="M${x} ${y + 12}c-8-2-10-8-8-10 5 0 8 4 8 10z" fill="#22c55e"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="${x + Math.cos(a * Math.PI / 180) * 5}" cy="${y + Math.sin(a * Math.PI / 180) * 5}" rx="5" ry="4" fill="${c}" stroke="rgba(0,0,0,.25)" stroke-width="1" transform="rotate(${a} ${x + Math.cos(a * Math.PI / 180) * 5} ${y + Math.sin(a * Math.PI / 180) * 5})"/>`).join('')}<circle cx="${x}" cy="${y}" r="3" fill="#fef08a" stroke="#a16207" stroke-width="1"/>`).join('')}</svg>`,
      plush: `<svg viewBox="0 0 120 120"><circle cx="34" cy="30" r="14" fill="#b45309" stroke="#5b2c0a" stroke-width="3"/><circle cx="86" cy="30" r="14" fill="#b45309" stroke="#5b2c0a" stroke-width="3"/><circle cx="34" cy="30" r="7" fill="#fcd34d"/><circle cx="86" cy="30" r="7" fill="#fcd34d"/>
        <ellipse cx="60" cy="88" rx="40" ry="30" fill="#c2691d" stroke="#5b2c0a" stroke-width="3"/><ellipse cx="60" cy="92" rx="22" ry="18" fill="#fde68a"/><circle cx="60" cy="48" r="30" fill="#c2691d" stroke="#5b2c0a" stroke-width="3"/><ellipse cx="60" cy="58" rx="14" ry="10" fill="#fde68a"/>
        <circle cx="49" cy="44" r="4" fill="#1c1917"/><circle cx="71" cy="44" r="4" fill="#1c1917"/><ellipse cx="60" cy="54" rx="5" ry="3.5" fill="#1c1917"/><path d="M55 61q5 4 10 0" stroke="#1c1917" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="44" cy="54" r="4" fill="#fb7185" opacity=".6"/><circle cx="76" cy="54" r="4" fill="#fb7185" opacity=".6"/>
        <path d="M38 102c-8 8-4 16 6 16h14M82 102c8 8 4 16-6 16H62" fill="#c2691d" stroke="#5b2c0a" stroke-width="3"/><path d="M54 74l6 6 6-6-6-3z" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.5"/></svg>`,
      bench: `<svg viewBox="0 0 120 80"><g stroke="#1f2937" stroke-width="3" fill="none"><path d="M16 46v30M104 46v30M20 76h-8M108 76h-8"/></g>
        <rect x="8" y="12" width="104" height="9" rx="3" fill="#b45309" stroke="#5b2c0a" stroke-width="2.5"/><rect x="8" y="25" width="104" height="9" rx="3" fill="#c2691d" stroke="#5b2c0a" stroke-width="2.5"/>
        <path d="M18 34v8M102 34v8" stroke="#1f2937" stroke-width="4"/><rect x="4" y="42" width="112" height="10" rx="3" fill="#d97706" stroke="#5b2c0a" stroke-width="2.5"/><rect x="4" y="54" width="112" height="7" rx="3" fill="#b45309" stroke="#5b2c0a" stroke-width="2"/></svg>`,
      tree: `<svg viewBox="0 0 120 150"><path d="M52 150c2-24 2-48-2-70h20c-4 22-4 46-2 70z" fill="#78350f" stroke="#451a03" stroke-width="3"/><path d="M60 100l-14-14M62 92l12-10" stroke="#451a03" stroke-width="5" stroke-linecap="round"/>
        <circle cx="34" cy="70" r="26" fill="#15803d"/><circle cx="86" cy="70" r="26" fill="#15803d"/><circle cx="60" cy="44" r="34" fill="#16a34a"/><circle cx="40" cy="50" r="22" fill="#22c55e"/><circle cx="80" cy="52" r="22" fill="#22c55e"/><circle cx="60" cy="74" r="24" fill="#16a34a"/>
        <circle cx="48" cy="34" r="10" fill="#4ade80" opacity=".8"/><circle cx="74" cy="40" r="7" fill="#4ade80" opacity=".7"/><circle cx="30" cy="62" r="6" fill="#4ade80" opacity=".6"/><circle cx="52" cy="66" r="3" fill="#ef4444"/><circle cx="82" cy="62" r="3" fill="#ef4444"/></svg>`,
      mushroom: `<svg viewBox="0 0 120 80">${[[24, 52, 1], [60, 40, 1.35], [96, 54, .95]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0h12l2 22h-16z" fill="#fef3c7" stroke="#78350f" stroke-width="2"/><path d="M-20 2c0-16 9-24 20-24s20 8 20 24z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5"/><circle cx="-9" cy="-8" r="3.5" fill="#fff"/><circle cx="6" cy="-13" r="3" fill="#fff"/><circle cx="11" cy="-3" r="2.5" fill="#fff"/><circle cx="-1" cy="-2" r="2" fill="#fff"/></g>`).join('')}<path d="M8 76c8-6 16-6 24 0M82 76c8-6 16-6 24 0" stroke="#16a34a" stroke-width="3" fill="none"/></svg>`,
      lantern: `<svg viewBox="0 0 120 200"><rect x="40" y="170" width="40" height="24" rx="3" fill="#78716c" stroke="#44403c" stroke-width="3"/><rect x="52" y="120" width="16" height="52" fill="#a8a29e" stroke="#44403c" stroke-width="3"/><rect x="34" y="108" width="52" height="14" rx="3" fill="#78716c" stroke="#44403c" stroke-width="3"/>
        <rect x="40" y="62" width="40" height="46" rx="4" fill="#a8a29e" stroke="#44403c" stroke-width="3"/><rect x="48" y="70" width="24" height="30" rx="3" class="dc-lamp" fill="#fde68a" stroke="#44403c" stroke-width="2"/><path d="M20 62h80l-14-22H34z" fill="#78716c" stroke="#44403c" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="32" r="8" fill="#a8a29e" stroke="#44403c" stroke-width="3"/></svg>`,
      campfire: `<svg viewBox="0 0 120 100"><ellipse cx="60" cy="88" rx="46" ry="10" fill="#57534e"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i / 8 * Math.PI * 2; return `<ellipse cx="${60 + Math.cos(a) * 40}" cy="${86 + Math.sin(a) * 8}" rx="9" ry="6" fill="#a8a29e" stroke="#57534e" stroke-width="2"/>`; }).join('')}
        <path d="M30 86l60-18M30 68l60 18" stroke="#78350f" stroke-width="10" stroke-linecap="round"/><path d="M30 86l60-18M30 68l60 18" stroke="#a16207" stroke-width="4" stroke-linecap="round" opacity=".6"/>
        <g class="dc-flame"><path d="M60 14c14 18 22 30 22 44a22 22 0 0 1-44 0c0-10 6-16 10-22 2 8 6 10 8 10-2-12 0-22 4-32z" fill="#f97316"/><path d="M60 36c8 10 12 18 12 26a12 12 0 0 1-24 0c0-6 4-12 8-16 0 6 2 8 4 8-1-6 0-12 0-18z" fill="#fde047"/></g></svg>`,
      pond: `<svg viewBox="0 0 140 70"><ellipse cx="70" cy="40" rx="68" ry="28" fill="#78716c"/>${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<ellipse cx="${70 + Math.cos(a) * 62}" cy="${40 + Math.sin(a) * 24}" rx="10" ry="6" fill="#a8a29e" stroke="#57534e" stroke-width="1.5"/>`; }).join('')}
        <ellipse cx="70" cy="40" rx="56" ry="20" fill="#0ea5e9"/><ellipse cx="70" cy="38" rx="50" ry="16" class="dc-water" fill="#38bdf8"/><path d="M40 34q10-4 20 0M80 44q10-4 18 0" stroke="#e0f2fe" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".8"/>
        <path d="M50 46a9 6 0 1 0 16 0l-8 0z" fill="#22c55e" stroke="#14532d" stroke-width="1.5"/><path d="M88 32a8 5 0 1 0 14 0l-7 0z" fill="#22c55e" stroke="#14532d" stroke-width="1.5"/>
        <g transform="translate(78 40)"><path d="M0 0c-6-2-10-8-8-12 4 0 7 4 8 12zM0 0c6-2 10-8 8-12-4 0-7 4-8 12zM0 0c-2-6 0-14 0-16 2 2 2 10 0 16z" fill="#f9a8d4" stroke="#be185d" stroke-width="1.2"/><circle r="2.5" fill="#fde047"/></g></svg>`,
      tent: `<svg viewBox="0 0 120 100"><path d="M60 6 6 94h108z" fill="#f97316" stroke="#7c2d12" stroke-width="3" stroke-linejoin="round"/><path d="M60 6 34 94h52z" fill="#fb923c"/><path d="M60 30 44 94h32z" fill="#431407"/><path d="M60 30 50 94" stroke="#7c2d12" stroke-width="2"/><path d="M60 6V0M6 94l-4 4M114 94l4 4" stroke="#57534e" stroke-width="3" stroke-linecap="round"/><path d="M60 0l12 5-12 4z" fill="#facc15"/></svg>`,
      statue: `<svg viewBox="0 0 120 150"><rect x="22" y="118" width="76" height="28" rx="4" fill="#78716c" stroke="#44403c" stroke-width="3"/><rect x="30" y="102" width="60" height="18" rx="3" fill="#a8a29e" stroke="#44403c" stroke-width="3"/>
        <circle cx="60" cy="60" r="40" fill="#d6d3d1" stroke="#44403c" stroke-width="3"/><path d="M20 60a40 40 0 0 1 80 0z" fill="#e7e5e4" stroke="#44403c" stroke-width="3"/><path d="M20 60h80" stroke="#44403c" stroke-width="5"/><circle cx="60" cy="60" r="12" fill="#f5f5f4" stroke="#44403c" stroke-width="4"/><circle cx="60" cy="60" r="5" fill="#fde68a"/>
        <path d="M34 42q8-12 20-14" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/><path d="M42 132h36" stroke="#44403c" stroke-width="2"/></svg>`,
      fountain: `<svg viewBox="0 0 120 120"><ellipse cx="60" cy="98" rx="56" ry="18" fill="#a8a29e" stroke="#57534e" stroke-width="3"/><ellipse cx="60" cy="94" rx="48" ry="12" fill="#38bdf8"/><ellipse cx="60" cy="92" rx="40" ry="8" class="dc-water" fill="#7dd3fc"/>
        <rect x="52" y="54" width="16" height="40" fill="#d6d3d1" stroke="#57534e" stroke-width="3"/><ellipse cx="60" cy="56" rx="30" ry="9" fill="#d6d3d1" stroke="#57534e" stroke-width="3"/><ellipse cx="60" cy="54" rx="24" ry="5" fill="#7dd3fc"/>
        <g class="dc-spray" stroke="#bae6fd" stroke-width="3" fill="none" stroke-linecap="round"><path d="M60 50c0-16 0-24 0-30"/><path d="M60 22c-10 0-18 10-24 30"/><path d="M60 22c10 0 18 10 24 30"/></g><circle cx="60" cy="20" r="5" fill="#e0f2fe"/></svg>`
    };
    const decorById = id => DECOR_CATALOG.find(d => d.id === id);
    let decorEls = [];
    let decorEdit = false;
    let decorVisit = null, decorNextVisit = 0, decorTimer = null;
    let decorModal = null, decorDoneBar = null, giftEl = null;

    function getDecorList(save) {
      if (!Array.isArray(save.decor)) save.decor = [];
      return save.decor;
    }
    function decorUnlockInfo(def, save) {
      const badges = (save.badges || []).length;
      const dex = save.pokedex ? Object.keys(save.pokedex).length : 0;
      if (!def.req) return { ok: true };
      if (def.req.badges && badges < def.req.badges) return { ok: false, why: `${def.req.badges} badges` };
      if (def.req.dex && dex < def.req.dex) return { ok: false, why: `${def.req.dex} Pokédex` };
      return { ok: true };
    }
    function decorDepthScale(py, b) {
      const t = clamp((py - b.minY) / Math.max(1, b.maxY - b.minY), 0, 1);
      return 0.78 + 0.36 * t;
    }
    function placeDecorEl(el, px, py, b) {
      const sc2 = decorDepthScale(py, b);
      el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${sc2.toFixed(3)})`;
      el.style.zIndex = String(Math.round(py));
      el._px = px; el._py = py;
    }
    function layoutDecor() {
      const save = loadSave(); if (!save) return;
      const b = getArenaBounds();
      const list = getDecorList(save);
      decorEls.forEach(el => {
        const d = list.find(x => x.k === el._k);
        if (!d) return;
        el._id = d.id;
        placeDecorEl(el, b.minX + d.x * (b.maxX - b.minX), b.minY + d.y * (b.maxY - b.minY), b);
      });
    }
    function renderDecor() {
      decorEls.forEach(el => el.remove());
      decorEls = [];
      const save = loadSave(); if (!save || !arenaEl) return;
      getDecorList(save).forEach(d => {
        const def = decorById(d.id); if (!def) return;
        const el = document.createElement('div');
        el.className = `sanc-decor dc-${def.id}${decorEdit ? ' editing' : ''}`;
        el._k = d.k;
        el.style.setProperty('--dw', def.w + 'px');
        el.innerHTML = `<span class="dc-shadow"></span><span class="dc-art" role="button" tabindex="-1" aria-label="${def.name}">${DECOR_ART[def.id] || ''}</span>${def.id === 'flowers' ? '<span class="dc-fly"></span>' : ''}${decorEdit ? `<button class="dc-del" data-k="${d.k}" aria-label="Sell ${def.name}">✕</button>` : ''}`;
        const art = el.querySelector('.dc-art');
        let drag = null;
        art.addEventListener('click', e => e.stopPropagation());
        art.addEventListener('pointerdown', e => {
          e.stopPropagation(); e.preventDefault();
          try { art.setPointerCapture(e.pointerId); } catch (_) {}
          drag = { x0: e.clientX, y0: e.clientY, moved: false, t0: performance.now() };
        });
        art.addEventListener('pointermove', e => {
          if (!drag) return;
          if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 7) return;
          if (!drag.moved) { drag.moved = true; el.classList.add('dragging'); }
          const b = getArenaBounds(), r = arenaEl.getBoundingClientRect();
          const px = clamp(e.clientX - r.left, b.minX, b.maxX);
          const py = clamp(e.clientY - r.top + 14, b.minY, b.maxY);
          placeDecorEl(el, px, py, b);
        });
        const end = () => {
          if (!drag) return;
          const wasMoved = drag.moved; drag = null;
          el.classList.remove('dragging');
          if (wasMoved) {
            const b = getArenaBounds();
            const s = loadSave(); const dd = s && getDecorList(s).find(x => x.k === el._k);
            if (dd) {
              dd.x = clamp((el._px - b.minX) / Math.max(1, b.maxX - b.minX), 0, 1);
              dd.y = clamp((el._py - b.minY) / Math.max(1, b.maxY - b.minY), 0, 1);
              writeSave(s);
            }
            playTone(420, 0.05, 'triangle', 0.06, 0);
            el.classList.add('dc-pop'); setTimeout(() => el.classList.remove('dc-pop'), 500);
          } else if (!decorEdit) {
            sendPetToDecor(el, true);
          }
        };
        art.addEventListener('pointerup', end);
        art.addEventListener('pointercancel', end);
        const del = el.querySelector('.dc-del');
        if (del) { del.addEventListener('pointerdown', e => e.stopPropagation()); del.addEventListener('click', e => { e.stopPropagation(); sellDecor(d.k); }); }
        arenaEl.appendChild(el);
        decorEls.push(el);
      });
      layoutDecor();
    }
    function decorCoins() { return (window.__PA.getInventory().coins) || 0; }
    function spendCoins(delta) {
      const inv = window.__PA.getInventory();
      inv.coins = Math.max(0, (inv.coins || 0) + delta);
      const s = loadSave() || {};
      s.inventory = inv; writeSave(s);
      window.__PA.saveExploreState();
      if (window.__PA.refreshTopHud) window.__PA.refreshTopHud();
    }
    function buildDecorModal() {
      if (decorModal) return;
      decorModal = document.createElement('div');
      decorModal.className = 'sanc-decor-modal hidden';
      decorModal.innerHTML = `<div class="sdm-card"><div class="sdm-head"><div><strong>Decorate your Sanctuary</strong><small id="sdm-sub"></small></div><button class="sdm-x" aria-label="Close">✕</button></div><div id="sdm-body" class="sdm-body"></div></div>`;
      screen.appendChild(decorModal);
      decorModal.addEventListener('click', e => {
        if (e.target === decorModal || e.target.closest('.sdm-x')) { decorModal.classList.add('hidden'); return; }
        const buy = e.target.closest('[data-buy]');
        if (e.target.closest('[data-arrange]')) { decorModal.classList.add('hidden'); setDecorEdit(true); return; }
        if (buy && !buy.disabled) buyDecor(buy.dataset.buy);
      });
      decorDoneBar = document.createElement('div');
      decorDoneBar.className = 'sanc-decor-done hidden';
      decorDoneBar.innerHTML = `<span>Drag to move · ✕ to sell</span><button type="button">Done</button>`;
      decorDoneBar.querySelector('button').addEventListener('click', () => setDecorEdit(false));
      screen.appendChild(decorDoneBar);
    }
    function renderDecorModal() {
      const save = loadSave() || {};
      const list = getDecorList(save);
      const coins = decorCoins();
      decorModal.querySelector('#sdm-sub').textContent = `${coins} coins · ${list.length}/${DECOR_MAX} placed · drag props in the meadow to move them`;
      const body = decorModal.querySelector('#sdm-body');
      body.innerHTML = `${list.length ? '<button class="sdm-arrange" data-arrange="1">Arrange or sell decorations</button>' : ''}<div class="sdm-grid">${DECOR_CATALOG.map(def => {
        const u = decorUnlockInfo(def, save);
        const full = list.length >= DECOR_MAX;
        const owned = list.filter(x => x.id === def.id).length;
        const can = u.ok && !full && coins >= def.price;
        const label = !u.ok ? `🔒 ${u.why}` : (full ? 'Full' : `🪙 ${def.price}`);
        return `<button class="sdm-tile${u.ok ? '' : ' locked'}${can ? '' : ' cant'}" data-buy="${def.id}" ${can ? '' : 'disabled'}><span class="sdm-art">${DECOR_ART[def.id]}</span><b>${def.name}</b><small>${def.fx}</small><span class="sdm-price">${label}</span>${owned ? `<em>×${owned}</em>` : ''}</button>`;
      }).join('')}</div>`;
    }
    function openDecorModal() { buildDecorModal(); renderDecorModal(); decorModal.classList.remove('hidden'); const b = document.getElementById('btn-sanc-decor'); if (b) b.classList.remove('sanc-decor-new'); }
    function setDecorEdit(on) {
      decorEdit = on;
      decorDoneBar.classList.toggle('hidden', !on);
      arenaEl.classList.toggle('decor-editing', on);
      renderDecor();
      if (on) setSpeech('Drag decorations to move them, or tap ✕ to sell.');
      else showToast('Decor saved');
    }
    function buyDecor(id) {
      const def = decorById(id); const save = loadSave(); if (!def || !save) return;
      const list = getDecorList(save);
      if (list.length >= DECOR_MAX) { showToast('Sanctuary is full'); return; }
      if (!decorUnlockInfo(def, save).ok) return;
      if (decorCoins() < def.price) { showToast('Not enough coins'); return; }
      spendCoins(-def.price);
      const s2 = loadSave();
      const l2 = getDecorList(s2);
      const k = 'd' + Date.now().toString(36) + Math.floor(Math.random() * 99);
      // find a free spot away from other props
      let best = { x: 0.5, y: 0.5 }, bestD = -1;
      for (let t = 0; t < 24; t++) {
        const c = { x: 0.1 + Math.random() * 0.8, y: 0.08 + Math.random() * 0.8 };
        const dmin = l2.reduce((m, o) => Math.min(m, Math.hypot(o.x - c.x, (o.y - c.y) * 0.7)), 9);
        if (dmin > bestD) { bestD = dmin; best = c; }
      }
      l2.push({ k, id, x: best.x, y: best.y });
      writeSave(s2);
      decorModal.classList.add('hidden');
      renderDecor();
      playTone(523, 0.08, 'triangle', 0.1, 0); playTone(784, 0.14, 'triangle', 0.1, 0.08);
      setSpeech(`New ${def.name} placed! Drag it anywhere you like.`);
      const el = decorEls.find(e => e._k === k);
      if (el) { el.classList.add('dc-drop'); setTimeout(() => el.classList.remove('dc-drop'), 900); spawnSancBurstAt('star', ...(() => { const r = arenaEl.getBoundingClientRect(); return [r.left + el._px, r.top + el._py - 20]; })(), 12); }
      const s3 = loadSave();
      if (s3 && !s3.decorTipShown) { s3.decorTipShown = true; writeSave(s3); setTimeout(() => showToast('Tip: drag a decoration to move it, tap it to send your Pokémon over'), 900); }
    }
    function sellDecor(k) {
      const s = loadSave(); if (!s) return;
      const l = getDecorList(s); const i = l.findIndex(x => x.k === k); if (i < 0) return;
      const def = decorById(l[i].id);
      l.splice(i, 1); writeSave(s);
      if (def) { spendCoins(Math.floor(def.price / 2)); showToast(`Sold ${def.name} for ${Math.floor(def.price / 2)} coins`); }
      renderDecor();
    }
    function sendPetToDecor(el, fromTap) {
      const b = getArenaBounds();
      const side = actor.x < el._px ? -1 : 1;
      const half = ((decorById(el._id) || {}).w || 80) * decorDepthScale(el._py, b) * 0.5;
      decorVisit = { el, t0: performance.now(), tx: clamp(el._px + side * (half + 26), b.minX, b.maxX), ty: clamp(el._py + 4, b.minY, b.maxY) };
      actor.mode = 'roam';
      actor.tx = decorVisit.tx; actor.ty = decorVisit.ty; actor.waitTimer = 3.2;
      if (fromTap) { showEmote('❗'); playTone(660, 0.05, 'sine', 0.05, 0); }
    }
    function decorVisitTick() {
      if (currentScreen !== 'sanctuary') return;
      const tn = timeTint && timeTint.classList.contains('time-night');
      arenaEl.classList.toggle('sanc-night', !!tn);
      if (decorEdit || !decorEls.length || decorEls[0]._px === undefined) return;
      const now = performance.now();
      if (decorVisit) {
        const dist = Math.hypot(actor.x - decorVisit.tx, actor.y - decorVisit.ty);
        if (dist < 24 && actor.mode === 'roam') { doDecorEffect(decorVisit.el); decorVisit = null; decorNextVisit = now + 15000; }
        else if (now - decorVisit.t0 > 14000) { decorVisit = null; decorNextVisit = now + 7000; }
        return;
      }
      if (now < decorNextVisit || actor.mode !== 'roam') return;
      const { save, mon } = getSanctuaryMon();
      if (!mon) return;
      const care = getCareForUid(save, mon.uid);
      let best = null, bestScore = -1;
      decorEls.forEach(el => {
        const a = (decorById(el._id) || {}).act || {};
        const score = (a.clean || 0) * (100 - care.clean) + (a.energy || 0) * (100 - care.energy) + (a.hunger || 0) * (100 - care.hunger) + (a.bond || 0) * 20 + Math.random() * 140;
        if (score > bestScore) { bestScore = score; best = el; }
      });
      if (best) sendPetToDecor(best, false);
    }
    function doDecorEffect(el) {
      const def = decorById(el._id); if (!def) return;
      const a = def.act;
      const res = applyCareDelta(care => {
        care.bond += a.bond || 0; care.energy += a.energy || 0; care.hunger += a.hunger || 0; care.clean += a.clean || 0;
      });
      if (!res) return;
      showEmote(a.emote);
      setSpeech(a.msg.replace('{n}', res.mon.name));
      const pos = getActorScreenPos();
      spawnSancBurstAt(a.clean ? 'bubble' : 'heart', pos.x, pos.y, a.clean ? 8 : 5);
      actor.hopVel = 180; actor.hopY = 0.1;
      el.classList.add('dc-pop'); setTimeout(() => el.classList.remove('dc-pop'), 700);
    }
    function showDailyGift() {
      const save = loadSave(); if (!save) return;
      const today = new Date().toLocaleDateString('en-CA');
      if (save.sancGiftDay === today || giftEl) return;
      giftEl = document.createElement('button');
      giftEl.type = 'button';
      giftEl.className = 'sanc-gift';
      giftEl.innerHTML = '<span class="sg-ico">🎁</span><span class="sg-txt">A traveler left a gift!<small>Tap to open</small></span>';
      giftEl.addEventListener('click', e => { e.stopPropagation(); claimGift(); });
      giftEl.addEventListener('pointerdown', e => e.stopPropagation());
      arenaEl.appendChild(giftEl);
    }
    function claimGift() {
      const s = loadSave(); if (!s) return;
      const today = new Date().toLocaleDateString('en-CA');
      if (s.sancGiftDay === today) return;
      const placed = getDecorList(s).length;
      const coins = 40 + placed * 15 + Math.floor(Math.random() * 30);
      const inv = window.__PA.getInventory();
      inv.coins = (inv.coins || 0) + coins;
      const bonus = [];
      if (Math.random() < 0.6) { const q = 1 + Math.floor(placed / 3); const key = Math.random() < 0.7 ? 'oran' : 'razz'; inv[key] = (inv[key] || 0) + q; bonus.push(`${q}× ${key === 'oran' ? 'Oran' : 'Razz'} Berry`); }
      s.inventory = inv; s.sancGiftDay = today; writeSave(s);
      window.__PA.saveExploreState();
      if (window.__PA.refreshTopHud) window.__PA.refreshTopHud();
      const pos = getActorScreenPos();
      spawnSancBurstAt('star', pos.x, pos.y, 22);
      playTone(659, 0.09, 'triangle', 0.12, 0); playTone(988, 0.18, 'triangle', 0.12, 0.1);
      showToast(`🎁 +${coins} coins${bonus.length ? ' & ' + bonus.join(', ') : ''}${placed ? ' (decor bonus!)' : ''}`);
      setSpeech(placed ? 'A well-decorated Sanctuary gets better gifts! 🎁' : 'Tip: decorate the Sanctuary for bigger daily gifts! 🎨');
      if (giftEl) { giftEl.remove(); giftEl = null; }
      if (typeof renderSanctuaryUI === 'function') renderSanctuaryUI();
    }
    function sancDecorInit() {
      const bagBtn = document.getElementById('btn-sanc-bag');
      if (bagBtn && !bagBtn._wired) {
        bagBtn._wired = true;
        // v25.4: the Bag button is wired by js/facilities/bag.js
      }
      const btn = document.getElementById('btn-sanc-decor');
      if (btn && !btn._wired) {
        btn._wired = true;
        btn.addEventListener('click', openDecorModal);
      }
      decorEdit = false; decorVisit = null; decorNextVisit = performance.now() + 4000;
      if (decorModal) decorModal.classList.add('hidden');
      if (decorDoneBar) decorDoneBar.classList.add('hidden');
      arenaEl.classList.remove('decor-editing');
      if (giftEl) { giftEl.remove(); giftEl = null; }
      renderDecor();
      const s = loadSave();
      if (btn && s && !getDecorList(s).length) btn.classList.add('sanc-decor-new');
      clearInterval(decorTimer);
      decorTimer = setInterval(decorVisitTick, 700);
      setTimeout(showDailyGift, 1400);
    }
    /* ===================== END SANCTUARY DECOR ===================== */

    window.addEventListener('resize', () => {
      if (currentScreen === 'sanctuary') { resizeSancCanvas(); layoutDecor(); }
    });

    window.__initHomeSanctuary = initHomeSanctuary;
    window.__stopSanctuaryLoop = stopSanctuaryLoop;
  })();
