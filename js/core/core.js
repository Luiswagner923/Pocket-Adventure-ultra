/* Pocket Adventure — core: shared state, audio, saves, title + starter screens
   Part of the v25 module split. Shares core helpers (loadSave, writeSave, showToast, playTone, …) declared in js/core/core.js. */
  // v25: compressed media lives in ./media; everything else stays in the game folder.
  const MEDIA_COMPRESSED = new Set(["intro.mp4", "loop.webm", "kanto-map.jpg", "route1-map.jpg", "sanctuary-bg.jpg", "biome-grass.jpg", "biome-water.jpg", "biome-fire.jpg", "biome-electric.jpg"]);
  function mediaPath(name) { const n = String(name).replace(/^\.\//, ''); return MEDIA_COMPRESSED.has(n) ? './media/' + n : './' + n; }
  window.__mediaPath = mediaPath;
  const SAVE_KEY = 'pocket_adventure_kanto_save_v2';
  const HANDOFF_TIME = 8.50;

  const STARTERS = [
    {
      id: 1,
      dex: '#001',
      name: 'Bulbasaur',
      title: 'Seed Pokémon',
      element: 'grass',
      accent: '#22c55e',
      types: [{ name: 'Grass', color: '#22c55e' }, { name: 'Poison', color: '#a855f7' }],
      glow: 'rgba(34, 197, 94, 0.34)',
      moveName: 'Vine Whip',
      moveIcon: '🌿',
      oakLine: "Ah, Bulbasaur! Steady, loyal, and a natural match for the Rock and Water Guardians of the early Kanto Gyms.",
      oakMoveLine: "Splendid Vine Whip! Bulbasaur's vines strike fast and keep foes at bay.",
      stats: { hp: 45, atk: 49, def: 49, spd: 45 },
      evos: [
        { id: 1, name: 'Bulbasaur', req: 'Base' },
        { id: 2, name: 'Ivysaur', req: 'Lv. 16' },
        { id: 3, name: 'Venusaur', req: 'Lv. 32' }
      ]
    },
    {
      id: 4,
      dex: '#004',
      name: 'Charmander',
      title: 'Lizard Pokémon',
      element: 'fire',
      accent: '#f97316',
      types: [{ name: 'Fire', color: '#f97316' }],
      glow: 'rgba(249, 115, 22, 0.36)',
      moveName: 'Ember',
      moveIcon: '🔥',
      oakLine: "Charmander! A fierce fire-type for Trainers who love a challenge—raise it well and it'll soar.",
      oakMoveLine: "Whoa, feel that heat! Charmander's Ember burns brighter with its fighting spirit!",
      stats: { hp: 39, atk: 52, def: 43, spd: 65 },
      evos: [
        { id: 4, name: 'Charmander', req: 'Base' },
        { id: 5, name: 'Charmeleon', req: 'Lv. 16' },
        { id: 6, name: 'Charizard', req: 'Lv. 36' }
      ]
    },
    {
      id: 7,
      dex: '#007',
      name: 'Squirtle',
      title: 'Tiny Turtle Pokémon',
      element: 'water',
      accent: '#3b82f6',
      types: [{ name: 'Water', color: '#3b82f6' }],
      glow: 'rgba(59, 130, 246, 0.36)',
      moveName: 'Water Gun',
      moveIcon: '💧',
      oakLine: "Squirtle! Tough shell, cool head, and reliable in almost any Kanto battle you'll face.",
      oakMoveLine: "Direct hit! Squirtle's Water Gun packs serious pressure from inside that shell.",
      stats: { hp: 44, atk: 48, def: 65, spd: 43 },
      evos: [
        { id: 7, name: 'Squirtle', req: 'Base' },
        { id: 8, name: 'Wartortle', req: 'Lv. 16' },
        { id: 9, name: 'Blastoise', req: 'Lv. 36' }
      ]
    },
    {
      id: 25,
      dex: '#025',
      name: 'Pikachu',
      title: 'Mouse Pokémon',
      element: 'electric',
      accent: '#eab308',
      types: [{ name: 'Electric', color: '#eab308' }],
      glow: 'rgba(234, 179, 8, 0.34)',
      moveName: 'Thunder Shock',
      moveIcon: '⚡',
      oakLine: "Aha, Pikachu! Full of sparks and attitude—once it trusts you, it'll never leave your shoulder.",
      oakMoveLine: "Bzzzt! Watch your hair—Pikachu's Thunder Shock is lightning fast!",
      stats: { hp: 35, atk: 55, def: 40, spd: 90 },
      evos: [
        { id: 25, name: 'Pikachu', req: 'Base' },
        { id: 26, name: 'Raichu', req: 'Thunder Stone' }
      ]
    }
  ];

  const homeArt = (id, shiny = false) =>
    shiny
      ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/shiny/${id}.png`
      : `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/${id}.png`;
  const cryUrl = (id) => `https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/${id}.ogg`;

  // DOM
  const startScreen = document.getElementById('start-screen');
  const starterScreen = document.getElementById('starter-screen');
  const exploreScreen = document.getElementById('explore-screen');
  const sanctuaryScreen = document.getElementById('sanctuary-screen');
  const introVideo = document.getElementById('intro-video');
  const loopVideo = document.getElementById('loop-video');
  const fallbackCanvas = document.getElementById('fallback-canvas');
  const vignette = document.getElementById('video-vignette');
  const titleOverlay = document.getElementById('title-overlay');
  const skipHint = document.getElementById('skip-hint');
  const replayBtn = document.getElementById('replay-btn');
  const bgmTitle = document.getElementById('bgm-title');
  const bgmLab = document.getElementById('bgm-lab');
  const bgmExplore = document.getElementById('bgm-explore');
  const bgmBattle = document.getElementById('bgm-battle');
  let battleMusicActive = false;
  let battleSynthTimer = null;
  let resumeExploreAfterBattle = false;

  function stopBattleSynth() {
    if (battleSynthTimer) {
      clearInterval(battleSynthTimer);
      battleSynthTimer = null;
    }
  }

  function startBattleSynth() {
    stopBattleSynth();
    const notes = [330, 392, 440, 494, 523, 494, 440, 392, 349, 440, 523, 587, 659, 587, 523, 440];
    let step = 0;
    battleSynthTimer = setInterval(() => {
      if (!battleMusicActive) { stopBattleSynth(); return; }
      const f = notes[step % notes.length];
      playTone(f, 0.11, 'square', 0.045, 0);
      if (step % 2 === 0) playTone(f * 0.5, 0.12, 'triangle', 0.05, 0);
      step++;
    }, 155);
  }

  function startBattleMusic() {
    if (window.__MUSIC) { window.__MUSIC.battle(true); return; }
    battleMusicActive = true;
    resumeExploreAfterBattle = !!(bgmExplore && !bgmExplore.paused);
    if (bgmExplore && !bgmExplore.paused) { try { bgmExplore.pause(); } catch (_) {} }
    if (bgmTitle && !bgmTitle.paused) { try { bgmTitle.pause(); } catch (_) {} }
    if (bgmLab && !bgmLab.paused) { try { bgmLab.pause(); } catch (_) {} }
    if (typeof stopExploreSynth === 'function') { try { stopExploreSynth(); } catch (_) {} }

    if (bgmBattle && bgmBattle.getAttribute('src')) {
      bgmBattle.currentTime = 0;
      bgmBattle.volume = 0.65;
      const p = bgmBattle.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (bgmBattle.getAttribute('src') === './encounter%20battle.mp3') {
            bgmBattle.setAttribute('src', './encounter battle.mp3');
            bgmBattle.play().catch(() => startBattleSynth());
          } else {
            startBattleSynth();
          }
        });
      }
    } else {
      startBattleSynth();
    }
  }

  function stopBattleMusic() {
    if (window.__MUSIC) { window.__MUSIC.battle(false); return; }
    battleMusicActive = false;
    stopBattleSynth();
    if (bgmBattle) {
      try { bgmBattle.pause(); bgmBattle.currentTime = 0; } catch (_) {}
    }
    if (resumeExploreAfterBattle && bgmExplore) {
      try { bgmExplore.play().catch(() => {}); } catch (_) {}
    }
    resumeExploreAfterBattle = false;
  }
  window.__startBattleMusic = startBattleMusic;
  window.__stopBattleMusic = stopBattleMusic;
  const musicBtn1 = document.getElementById('music-btn');
  const musicBtn2 = document.getElementById('music-btn-2');
  const btnNewGame = document.getElementById('btn-new-game');
  const btnContinue = document.getElementById('btn-continue');
  const continueSub = document.getElementById('continue-sub');
  const btnBackTitle = document.getElementById('btn-back-title');
  const irisOverlay = document.getElementById('iris-overlay');
  const toastEl = document.getElementById('toast');

  // Starter DOM
  const stageCard = document.getElementById('stage-card');
  const stageCanvas = document.getElementById('stage-canvas');
  const stageFlash = document.getElementById('stage-flash');
  const shinyPill = document.getElementById('shiny-pill');
  const btnShinyToggle = document.getElementById('btn-shiny-toggle');
  const starterImg = document.getElementById('starter-img');
  const moveBanner = document.getElementById('move-banner');
  const starterTabs = document.getElementById('starter-tabs');
  const oakTextEl = document.getElementById('oak-text');
  const pokeName = document.getElementById('poke-name');
  const pokeMeta = document.getElementById('poke-meta');
  const typeRow = document.getElementById('type-row');
  const tabStats = document.getElementById('tab-stats');
  const tabEvo = document.getElementById('tab-evo');
  const panelStats = document.getElementById('panel-stats');
  const panelEvo = document.getElementById('panel-evo');
  const evoChainEl = document.getElementById('evo-chain');
  const btnEvoReveal = document.getElementById('btn-evo-reveal');
  const btnCry = document.getElementById('btn-cry');
  const btnMove = document.getElementById('btn-move');
  const btnChoose = document.getElementById('btn-choose');

  // Modals
  const regModal = document.getElementById('reg-modal');
  const regTitle = document.getElementById('reg-title');
  const trainerInput = document.getElementById('trainer-name-input');
  const btnRegCancel = document.getElementById('btn-reg-cancel');
  const btnRegConfirm = document.getElementById('btn-reg-confirm');
  const bondFlashOverlay = document.getElementById('bond-flash-overlay');
  const bondedModal = document.getElementById('bonded-modal');
  const bondedImg = document.getElementById('bonded-img');
  const tcName = document.getElementById('tc-name');
  const tcId = document.getElementById('tc-id');
  const tcPartner = document.getElementById('tc-partner');
  const tcMove = document.getElementById('tc-move');
  const tcDate = document.getElementById('tc-date');
  const tcShinyTag = document.getElementById('tc-shiny-tag');
  const btnBondedDone = document.getElementById('btn-bonded-done');

  let inLoopMode = false;
  let videoFailed = false;
  let loopVideoReady = true;
  let currentScreen = 'start';

  let selectedIndex = 0;
  let isShiny = false;
  let evoRevealedAll = false;
  let titleRevealed = false;
  let musicEnabled = (() => { try { return localStorage.getItem('pa_music') !== 'off'; } catch (_) { return true; } })();
  let suppressNextToggle = false;
  let audioUnlocked = false;
  let labMp3Available = true;
  let toastTimer = null;
  let oakTypeTimer = null;
  let moveBannerTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2500);
  }

  /* =========================================================================
     DUAL-SCREEN MUSIC ENGINE (theme.mp3 + lab.mp3 + Built-in Oak's Lab Synth)
     ========================================================================= */
  let audioCtx = null;
  let synthTimer = null;
  let synthStep = 0;
  let synthRunning = false;

  function ensureAudioCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  bgmLab.addEventListener('error', () => {
    labMp3Available = false;
  });

  // Gentle, nostalgic Oak's Lab melody (played automatically if lab.mp3 is not in folder)
  const LAB_MELODY = [
    392.00, 440.00, 493.88, 587.33, 523.25, 493.88, 440.00, 392.00,
    329.63, 392.00, 440.00, 523.25, 493.88, 440.00, 392.00, 0,
    587.33, 659.25, 587.33, 523.25, 493.88, 440.00, 392.00, 440.00,
    493.88, 523.25, 493.88, 440.00, 392.00, 0, 329.63, 0
  ];
  const LAB_BASS = [
    196.00, 0, 246.94, 0, 261.63, 0, 196.00, 0,
    164.81, 0, 220.00, 0, 196.00, 0, 146.83, 0
  ];

  function playTone(freq, dur, type = 'triangle', vol = 0.08, delay = 0) {
    const ctx = ensureAudioCtx();
    if (!ctx || !freq) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  function startLabSynth() {
    if (synthRunning) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    synthRunning = true;
    synthStep = 0;
    const tick = () => {
      if (!synthRunning || !musicEnabled || currentScreen !== 'starter') return;
      const m = LAB_MELODY[synthStep % LAB_MELODY.length];
      const b = LAB_BASS[synthStep % LAB_BASS.length];
      if (m) playTone(m, 0.34, 'triangle', 0.075);
      if (b) playTone(b, 0.42, 'sine', 0.055);
      synthStep++;
    };
    tick();
    synthTimer = setInterval(tick, 340);
  }

  function stopLabSynth() {
    synthRunning = false;
    clearInterval(synthTimer);
    synthTimer = null;
  }

  function fadeAudio(el, targetVol, ms = 420, pauseAtZero = false) {
    const startVol = el.volume;
    const start = performance.now();
    function step(now) {
      const p = Math.min(1, (now - start) / ms);
      el.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * p));
      if (p < 1) {
        requestAnimationFrame(step);
      } else if (pauseAtZero && targetVol === 0) {
        el.pause();
      }
    }
    requestAnimationFrame(step);
  }

  const musicBtn3 = document.getElementById('music-btn-3');

  function updateMusicButtons() {
    const icon = musicEnabled ? '🔊' : '🔇';
    musicBtn1.textContent = icon;
    musicBtn2.textContent = icon;
    if (musicBtn3) musicBtn3.textContent = icon;
    const exploreMusicBtn = document.getElementById('btn-explore-music');
    if (exploreMusicBtn) exploreMusicBtn.textContent = icon;
  }

  let labNoticeShown = false;

  function playLabTrack() {
    stopLabSynth();
    bgmLab.pause();
    try { bgmLab.load(); } catch {}
    bgmLab.volume = 0.72;
    const p = bgmLab.play();
    if (p && p.then) {
      p.then(() => {
        labMp3Available = true;
        stopLabSynth();
        console.info('Playing lab.mp3');
      }).catch(() => {
        // Fallback to built-in Oak's Lab synth if lab.mp3 isn't in the same folder
        startLabSynth();
        if (!labNoticeShown) {
          labNoticeShown = true;
          console.info('lab.mp3 not found — using built-in Lab synth');
        }
      });
    } else {
      startLabSynth();
    }
  }

  // =========================================================================
  // EXPLORE MUSIC ENGINE (explore.mp3 next to index.html + Built-in Trail Synth)
  // =========================================================================
  let exploreSynthTimer = null;
  let exploreSynthStep = 0;
  let exploreSynthRunning = false;
  let exploreNoticeShown = false;

  const TRAIL_MELODY = [
    523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 440.00,
    392.00, 440.00, 523.25, 587.33, 523.25, 440.00, 392.00, 0,
    659.25, 783.99, 880.00, 783.99, 659.25, 587.33, 523.25, 587.33,
    659.25, 587.33, 523.25, 440.00, 523.25, 0, 392.00, 0
  ];
  const TRAIL_BASS = [
    261.63, 0, 196.00, 0, 220.00, 0, 174.61, 0,
    196.00, 0, 246.94, 0, 261.63, 0, 196.00, 0
  ];

  function startExploreSynth() {
    if (exploreSynthRunning) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    exploreSynthRunning = true;
    exploreSynthStep = 0;
    const tick = () => {
      if (!exploreSynthRunning || !musicEnabled || currentScreen !== 'explore') return;
      const m = TRAIL_MELODY[exploreSynthStep % TRAIL_MELODY.length];
      const b = TRAIL_BASS[exploreSynthStep % TRAIL_BASS.length];
      if (m) playTone(m, 0.28, 'triangle', 0.065);
      if (b) playTone(b, 0.36, 'sine', 0.048);
      exploreSynthStep++;
    };
    tick();
    exploreSynthTimer = setInterval(tick, 280);
  }

  function stopExploreSynth() {
    exploreSynthRunning = false;
    clearInterval(exploreSynthTimer);
    exploreSynthTimer = null;
  }

  function playExploreTrack() {
    stopLabSynth();
    stopExploreSynth();
    bgmTitle.pause();
    bgmLab.pause();
    if (!bgmExplore) {
      startExploreSynth();
      return;
    }
    bgmExplore.pause();
    try { bgmExplore.load(); } catch {}
    bgmExplore.loop = true;
    bgmExplore.volume = 0.72;
    const p = bgmExplore.play();
    if (p && p.then) {
      p.then(() => {
        stopExploreSynth();
        console.info('Playing explore.mp3');
      }).catch(() => {
        startExploreSynth();
        if (!exploreNoticeShown) {
          exploreNoticeShown = true;
          console.info('explore.mp3 not found — using built-in Trail synth');
        }
      });
    } else {
      startExploreSynth();
    }
  }

  function syncMusicForScreen() {
    if (window.__MUSIC) { window.__MUSIC.sync(); return; }
    if (!musicEnabled) {
      bgmTitle.pause();
      bgmLab.pause();
      if (bgmExplore) bgmExplore.pause();
      stopLabSynth();
      stopExploreSynth();
      return;
    }

    if (currentScreen === 'start') {
      stopLabSynth();
      stopExploreSynth();
      bgmLab.pause();
      if (bgmExplore) bgmExplore.pause();
      bgmTitle.volume = 0.72;
      bgmTitle.play().catch(() => {});
    } else if (currentScreen === 'explore') {
      playExploreTrack();
    } else {
      stopExploreSynth();
      if (bgmExplore) bgmExplore.pause();
      bgmTitle.pause();
      playLabTrack();
    }
  }

  const exploreMusicBtnInit = document.getElementById('btn-explore-music');
  if (exploreMusicBtnInit) {
    exploreMusicBtnInit.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMusic();
    });
  }

  function toggleMusic() {
    if (suppressNextToggle) { suppressNextToggle = false; return; }
    ensureAudioCtx();
    musicEnabled = !musicEnabled;
    try { localStorage.setItem('pa_music', musicEnabled ? 'on' : 'off'); } catch (_) {}
    audioUnlocked = true;
    updateMusicButtons();
    syncMusicForScreen();
  }

  musicBtn1.addEventListener('click', (e) => { e.stopPropagation(); toggleMusic(); });
  musicBtn2.addEventListener('click', (e) => { e.stopPropagation(); toggleMusic(); });

  const UNLOCK_EVENTS = ['pointerdown', 'touchstart', 'mousedown', 'keydown', 'click'];
  function unlockOnFirstTap(e) {
    UNLOCK_EVENTS.forEach(ev => window.removeEventListener(ev, unlockOnFirstTap, true));
    if (audioUnlocked) return;
    audioUnlocked = true;
    ensureAudioCtx();
    // If the very first tap is on a music button, that tap should START music, not toggle it off.
    const t = e && e.target && e.target.closest ? e.target.closest('#music-btn,#music-btn-2,#music-btn-3,#btn-explore-music') : null;
    if (t) { suppressNextToggle = true; setTimeout(() => { suppressNextToggle = false; }, 700); }
    // Respect an explicit earlier mute; otherwise play.
    let pref = 'on'; try { pref = localStorage.getItem('pa_music') || 'on'; } catch (_) {}
    if (t || pref !== 'off') { musicEnabled = true; try { localStorage.setItem('pa_music', 'on'); } catch (_) {} }
    updateMusicButtons();
    syncMusicForScreen();
  }
  UNLOCK_EVENTS.forEach(ev => window.addEventListener(ev, unlockOnFirstTap, true));
  // Try to start the title theme immediately; browsers that allow autoplay will play it right away.
  setTimeout(() => {
    updateMusicButtons();
    if (!musicEnabled) return;
    if (window.__MUSIC) { window.__MUSIC.sync(); return; }
    const p = bgmTitle.play();
    if (p && p.then) p.then(() => {
      audioUnlocked = true;
      UNLOCK_EVENTS.forEach(ev => window.removeEventListener(ev, unlockOnFirstTap, true));
      bgmTitle.volume = 0.72;
    }).catch(() => {});
  }, 0);

  /* ---------- SOUND EFFECTS (PokéAPI Cry, Poké Ball Pop, Shiny Chime, Moves) ---------- */
  function playCry(id) {
    const audio = new Audio(cryUrl(id));
    audio.volume = 0.85;
    audio.play().catch(() => {});
  }

  function playBallPopSfx() {
    playTone(320, 0.08, 'sine', 0.12, 0);
    playTone(540, 0.12, 'triangle', 0.14, 0.06);
    playTone(880, 0.18, 'sine', 0.10, 0.12);
  }

  function playShinyChime() {
    playTone(1046.5, 0.16, 'sine', 0.12, 0.02);
    playTone(1318.5, 0.18, 'sine', 0.12, 0.12);
    playTone(1568.0, 0.24, 'sine', 0.13, 0.22);
    playTone(2093.0, 0.35, 'triangle', 0.11, 0.32);
  }

  function playMoveSfx(element) {
    if (element === 'fire') {
      playTone(180, 0.16, 'sawtooth', 0.10, 0);
      playTone(290, 0.22, 'sawtooth', 0.08, 0.08);
      playTone(140, 0.24, 'triangle', 0.10, 0.16);
    } else if (element === 'water') {
      playTone(420, 0.12, 'sine', 0.11, 0);
      playTone(620, 0.14, 'sine', 0.11, 0.07);
      playTone(820, 0.18, 'sine', 0.09, 0.15);
    } else if (element === 'grass') {
      playTone(520, 0.08, 'triangle', 0.12, 0);
      playTone(340, 0.10, 'sawtooth', 0.08, 0.08);
      playTone(680, 0.14, 'triangle', 0.10, 0.15);
    } else {
      playTone(960, 0.07, 'square', 0.08, 0);
      playTone(620, 0.07, 'square', 0.08, 0.06);
      playTone(1240, 0.12, 'square', 0.09, 0.12);
      playTone(880, 0.16, 'sawtooth', 0.07, 0.20);
    }
  }

  /* =========================================================================
     SCREEN 1: VIDEO INTRO + SEAMLESS ENDING LOOP
     ========================================================================= */
  function revealTitle() {
    if (titleRevealed) return;
    titleRevealed = true;
    vignette.classList.add('revealed');
    titleOverlay.classList.add('revealed');
    skipHint.style.display = 'none';
    if (!videoFailed) replayBtn.style.display = 'inline-flex';
  }

  function enterSeamlessLoop() {
    if (inLoopMode || videoFailed) return;
    inLoopMode = true;
    revealTitle();

    if (loopVideoReady) {
      try { loopVideo.currentTime = 0; } catch {}
      const p = loopVideo.play();
      const showLoop = () => {
        loopVideo.className = 'bg-video visible';
        introVideo.className = 'bg-video hidden';
        introVideo.pause();
      };
      if (p && p.then) {
        p.then(showLoop).catch(() => introVideo.pause());
      } else {
        showLoop();
      }
    } else {
      introVideo.pause();
    }
  }

  function monitorHandoff() {
    if (!videoFailed && !inLoopMode && startScreen.classList.contains('active') && !introVideo.paused) {
      if (introVideo.currentTime >= (window.__INTRO_HANDOFF || HANDOFF_TIME)) {
        enterSeamlessLoop();
      }
    }
    requestAnimationFrame(monitorHandoff);
  }
  requestAnimationFrame(monitorHandoff);

  introVideo.addEventListener('ended', () => {
    if (!inLoopMode) enterSeamlessLoop();
  });
  loopVideo.addEventListener('error', () => { loopVideoReady = false; });
  introVideo.addEventListener('error', () => {
    videoFailed = true;
    introVideo.style.display = 'none';
    loopVideo.style.display = 'none';
    fallbackCanvas.style.display = 'block';
    startFallbackBackdrop();
    setTimeout(revealTitle, 1200);
  });

  setTimeout(() => {
    if (!titleRevealed && !window.__PRESS_START_WAITING && introVideo.paused && introVideo.currentTime === 0) {
      revealTitle();
    }
  }, 2600);

  skipHint.addEventListener('click', () => enterSeamlessLoop());

  replayBtn.addEventListener('click', () => {
    if (videoFailed) return;
    inLoopMode = false;
    titleRevealed = false;
    vignette.classList.remove('revealed');
    titleOverlay.classList.remove('revealed');
    replayBtn.style.display = 'none';
    skipHint.style.display = 'inline-flex';
    loopVideo.pause();
    loopVideo.className = 'bg-video hidden';
    try { loopVideo.currentTime = 0; } catch {}
    introVideo.className = 'bg-video visible';
    introVideo.currentTime = 0;
    introVideo.play().catch(() => enterSeamlessLoop());
  });

  function startFallbackBackdrop() {
    const ctx = fallbackCanvas.getContext('2d');
    let w = 0, h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      fallbackCanvas.width = w * dpr;
      fallbackCanvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    const sparks = Array.from({ length: 42 }, (_, i) => ({
      x: Math.random(), y: Math.random(), r: 1.2 + Math.random() * 2.2,
      s: 0.0004 + Math.random() * 0.0009, c: ['#38bdf8', '#facc15', '#fb923c'][i % 3]
    }));
    function draw(t) {
      if (fallbackCanvas.style.display === 'none') return;
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#0b132b'); g.addColorStop(0.5, '#281d45'); g.addColorStop(1, '#111827');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      for (const p of sparks) {
        p.y -= p.s;
        if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
        ctx.beginPath(); ctx.fillStyle = p.c;
        ctx.globalAlpha = 0.45 + 0.35 * Math.sin(t * 0.003 + p.x * 10);
        ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  /* =========================================================================
     SCREEN 2: LIVE ELEMENTAL PARTICLE + MOVE VFX CANVAS
     ========================================================================= */
  const sCtx = stageCanvas.getContext('2d');
  let sw = 320, sh = 280;
  let ambientParticles = [];
  let burstParticles = [];
  let lightningArcs = [];
  let activeMoveVfx = null;

  function resizeStageCanvas() {
    const rect = stageCard.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    sw = rect.width;
    sh = rect.height;
    stageCanvas.width = sw * dpr;
    stageCanvas.height = sh * dpr;
    sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizeStageCanvas);

  function seedAmbientParticles(element) {
    ambientParticles = Array.from({ length: 30 }, () => ({
      x: Math.random() * sw,
      y: Math.random() * sh,
      vx: (Math.random() - 0.5) * 0.5,
      vy: -(0.35 + Math.random() * 0.9),
      r: 2 + Math.random() * 4.2,
      a: 0.25 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      element
    }));
  }

  function spawnSparkleBurst(color = '#fde047', count = 24) {
    const cx = sw * 0.5;
    const cy = sh * 0.36;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
      const spd = 2.0 + Math.random() * 3.8;
      burstParticles.push({
        x: cx, y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2.2 + Math.random() * 3.2,
        life: 1.0,
        decay: 0.022 + Math.random() * 0.018,
        color,
        star: i % 2 === 0
      });
    }
  }

  function triggerMoveEffect(starter) {
    activeMoveVfx = {
      element: starter.element,
      start: performance.now(),
      duration: 760
    };
    if (starter.element === 'fire') {
      spawnSparkleBurst('#fb923c', 30);
    } else if (starter.element === 'water') {
      spawnSparkleBurst('#38bdf8', 28);
    } else if (starter.element === 'grass') {
      spawnSparkleBurst('#4ade80', 26);
    } else {
      spawnSparkleBurst('#facc15', 30);
      lightningArcs = Array.from({ length: 4 }, () => makeLightningPath());
    }
  }

  function makeLightningPath() {
    const pts = [];
    let x = sw * (0.2 + Math.random() * 0.6);
    let y = 10;
    pts.push({ x, y });
    for (let i = 1; i <= 7; i++) {
      x += (Math.random() - 0.5) * 58;
      y += (sh * 0.56) / 7;
      pts.push({ x, y });
    }
    return { pts, life: 1.0 };
  }

  function drawStar(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * r * 1.9, y + Math.sin(a) * r * 1.9);
    }
    ctx.stroke();
  }

  function animateStage(now) {
    if (starterScreen.classList.contains('active')) {
      sCtx.clearRect(0, 0, sw, sh);
      const starter = STARTERS[selectedIndex];

      // Ambient elemental particles
      for (const p of ambientParticles) {
        p.phase += 0.035;
        if (starter.element === 'fire') {
          p.y += p.vy * 1.3;
          p.x += Math.sin(p.phase) * 0.6;
          if (p.y < -10) { p.y = sh + 8; p.x = Math.random() * sw; }
          sCtx.fillStyle = p.r > 4 ? '#f97316' : '#fde047';
          sCtx.globalAlpha = p.a * (0.6 + 0.4 * Math.sin(p.phase * 2));
          sCtx.beginPath();
          sCtx.arc(p.x, p.y, p.r * 0.75, 0, Math.PI * 2);
          sCtx.fill();
        } else if (starter.element === 'water') {
          p.y += p.vy * 0.9;
          p.x += Math.sin(p.phase) * 0.85;
          if (p.y < -12) { p.y = sh + 10; p.x = Math.random() * sw; }
          sCtx.strokeStyle = 'rgba(125, 211, 252, 0.75)';
          sCtx.lineWidth = 1.4;
          sCtx.globalAlpha = p.a;
          sCtx.beginPath();
          sCtx.arc(p.x, p.y, p.r * 1.2, 0, Math.PI * 2);
          sCtx.stroke();
        } else if (starter.element === 'grass') {
          p.y += p.vy * 0.75;
          p.x += Math.cos(p.phase) * 0.9;
          if (p.y < -12) { p.y = sh + 10; p.x = Math.random() * sw; }
          sCtx.save();
          sCtx.translate(p.x, p.y);
          sCtx.rotate(p.phase);
          sCtx.fillStyle = p.r > 4 ? '#4ade80' : '#bef264';
          sCtx.globalAlpha = p.a;
          sCtx.beginPath();
          sCtx.ellipse(0, 0, p.r * 1.4, p.r * 0.65, 0, 0, Math.PI * 2);
          sCtx.fill();
          sCtx.restore();
        } else {
          // Electric static sparks
          p.y += p.vy * 1.1;
          p.x += (Math.random() - 0.5) * 2.2;
          if (p.y < -10) { p.y = sh + 8; p.x = Math.random() * sw; }
          sCtx.strokeStyle = '#fde047';
          sCtx.lineWidth = 1.5;
          sCtx.globalAlpha = p.a * (0.5 + 0.5 * Math.random());
          drawStar(sCtx, p.x, p.y, p.r * 0.7);
        }
      }

      // Active Signature Move VFX
      if (activeMoveVfx) {
        const elapsed = now - activeMoveVfx.start;
        const prog = elapsed / activeMoveVfx.duration;
        if (prog >= 1) {
          activeMoveVfx = null;
        } else {
          const cx = sw * 0.5;
          const cy = sh * 0.36;
          sCtx.save();
          if (activeMoveVfx.element === 'grass') {
            // Sweeping glowing Vine Whip arcs
            sCtx.strokeStyle = '#4ade80';
            sCtx.lineWidth = 5 * (1 - prog * 0.5);
            sCtx.shadowColor = '#22c55e';
            sCtx.shadowBlur = 14;
            sCtx.globalAlpha = 1 - prog;
            for (const dir of [-1, 1]) {
              sCtx.beginPath();
              sCtx.moveTo(cx, cy + 16);
              sCtx.quadraticCurveTo(cx + dir * 110 * prog, cy - 60 * prog, cx + dir * 150 * prog, cy + 28 * prog);
              sCtx.stroke();
            }
          } else if (activeMoveVfx.element === 'water') {
            // Expanding pressurized Water Gun rings
            sCtx.strokeStyle = '#38bdf8';
            sCtx.lineWidth = 4;
            sCtx.shadowColor = '#0ea5e9';
            sCtx.shadowBlur = 14;
            for (let k = 0; k < 3; k++) {
              const rp = Math.max(0, prog - k * 0.14);
              if (rp > 0 && rp < 1) {
                sCtx.globalAlpha = (1 - rp) * 0.85;
                sCtx.beginPath();
                sCtx.arc(cx, cy, 18 + rp * 125, 0, Math.PI * 2);
                sCtx.stroke();
              }
            }
          } else if (activeMoveVfx.element === 'fire') {
            // Expanding Ember heat wave ring
            const g = sCtx.createRadialGradient(cx, cy, 8, cx, cy, 24 + prog * 135);
            g.addColorStop(0, 'rgba(254, 240, 138, 0.75)');
            g.addColorStop(0.5, 'rgba(249, 115, 22, 0.45)');
            g.addColorStop(1, 'rgba(239, 68, 68, 0)');
            sCtx.globalAlpha = 1 - prog;
            sCtx.fillStyle = g;
            sCtx.beginPath();
            sCtx.arc(cx, cy, 24 + prog * 135, 0, Math.PI * 2);
            sCtx.fill();
          }
          sCtx.restore();
        }
      }

      // Lightning arcs
      if (starter.element === 'electric' && Math.random() < 0.035 && lightningArcs.length < 2) {
        lightningArcs.push(makeLightningPath());
      }
      for (let i = lightningArcs.length - 1; i >= 0; i--) {
        const arc = lightningArcs[i];
        arc.life -= 0.08;
        if (arc.life <= 0) {
          lightningArcs.splice(i, 1);
          continue;
        }
        sCtx.save();
        sCtx.strokeStyle = '#fef08a';
        sCtx.lineWidth = 2.2;
        sCtx.shadowColor = '#facc15';
        sCtx.shadowBlur = 12;
        sCtx.globalAlpha = arc.life;
        sCtx.beginPath();
        arc.pts.forEach((pt, idx) => idx === 0 ? sCtx.moveTo(pt.x, pt.y) : sCtx.lineTo(pt.x, pt.y));
        sCtx.stroke();
        sCtx.restore();
      }

      // Burst particles (Poké Ball pop, Shiny sparkles, Move hits)
      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const b = burstParticles[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.96;
        b.vy *= 0.96;
        b.life -= b.decay;
        if (b.life <= 0) {
          burstParticles.splice(i, 1);
          continue;
        }
        sCtx.save();
        sCtx.globalAlpha = b.life;
        if (b.star) {
          sCtx.strokeStyle = b.color;
          sCtx.lineWidth = 2;
          drawStar(sCtx, b.x, b.y, b.r);
        } else {
          sCtx.fillStyle = b.color;
          sCtx.beginPath();
          sCtx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          sCtx.fill();
        }
        sCtx.restore();
      }

      sCtx.globalAlpha = 1;
    }
    requestAnimationFrame(animateStage);
  }
  requestAnimationFrame(animateStage);

  /* =========================================================================
     PROFESSOR OAK TYPEWRITER DIALOGUE
     ========================================================================= */
  function speakOak(text) {
    clearInterval(oakTypeTimer);
    oakTextEl.textContent = '';
    let i = 0;
    oakTypeTimer = setInterval(() => {
      oakTextEl.textContent += text[i] || '';
      i++;
      if (i >= text.length) clearInterval(oakTypeTimer);
    }, 17);
  }

  /* =========================================================================
     IRIS WIPE NAVIGATION & SAVE DATA
     ========================================================================= */
  const hatchScreen = document.getElementById('hatch-screen');

  function transitionTo(targetScreen, onMidpoint) {
    irisOverlay.className = 'closing';
    setTimeout(() => {
      startScreen.classList.remove('active');
      starterScreen.classList.remove('active');
      if (hatchScreen) hatchScreen.classList.remove('active');
      if (sanctuaryScreen) sanctuaryScreen.classList.remove('active');
      if (exploreScreen) exploreScreen.classList.remove('active');
      if (window.__stopExploreLoop) window.__stopExploreLoop();
      if (window.__stopSanctuaryLoop) window.__stopSanctuaryLoop();
      targetScreen.classList.add('active');
      if (targetScreen === startScreen) currentScreen = 'start';
      else if (targetScreen === starterScreen) currentScreen = 'starter';
      else if (targetScreen === sanctuaryScreen) currentScreen = 'sanctuary';
      else if (targetScreen === exploreScreen) currentScreen = 'explore';
      else currentScreen = 'hatch';

      if (!videoFailed) {
        if (currentScreen === 'start') {
          if (inLoopMode && loopVideoReady) loopVideo.play().catch(() => {});
          else if (!inLoopMode) introVideo.play().catch(() => {});
        } else {
          introVideo.pause();
          loopVideo.pause();
        }
      }

      try {
        syncMusicForScreen();
        if (onMidpoint) onMidpoint();
      } catch (err) {
        console.error('Transition midpoint error:', err);
      } finally {
        irisOverlay.className = 'opening';
        setTimeout(() => { irisOverlay.className = ''; }, 560);
      }
    }, 520);
  }

  const SAVE_VERSION = 3;
  function migrateSave(sv) {
    if (!sv || typeof sv !== 'object') return null;
    let v = sv.saveVersion || 1;
    // v1/v2 -> v3: introduce version stamp; make sure core containers exist
    if (v < 3) { v = 3; }
    sv.saveVersion = SAVE_VERSION;
    return sv;
  }
  function writeSave(sv) {
    try {
      if (sv && typeof sv === 'object') sv.saveVersion = SAVE_VERSION;
      localStorage.setItem(SAVE_KEY, JSON.stringify(sv));
      return true;
    } catch (e) {
      try { showToast('⚠️ Could not save (storage full or blocked)'); } catch (_) {}
      return false;
    }
  }
  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY) || localStorage.getItem('pocket_adventure_kanto_save_v1');
      return raw ? migrateSave(JSON.parse(raw)) : null;
    } catch { return null; }
  }
  function exportSaveFile() {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) { showToast('No save data to export yet'); return; }
    if (window.PAAndroid && window.PAAndroid.saveFile) { // inside the Android app
      const d = new Date(), stamp = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const where = window.PAAndroid.saveFile('pocket-adventure-save-' + stamp + '.json', raw);
      showToast(where === 'downloads' ? '💾 Save backed up to your Downloads folder' : where === 'shared' ? '💾 Choose where to keep your save' : '❌ Could not export the save');
      return;
    }
    const blob = new Blob([raw], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'pocket-adventure-save.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    showToast('💾 Save exported');
  }
  function importSaveFile(file) {
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const parsed = migrateSave(JSON.parse(rd.result));
        if (!parsed || !parsed.starterName) throw new Error('bad');
        if (loadSave() && !confirm('Replace your current save with the imported one?')) return;
        writeSave(parsed);
        showToast('✅ Save imported');
        refreshContinueButton();
      } catch (_) { showToast('❌ That file is not a valid save'); }
    };
    rd.readAsText(file);
  }
  window.__exportSave = exportSaveFile;
  window.__importSave = importSaveFile;

  function refreshContinueButton() {
    const save = loadSave();
    if (save && save.starterName) {
      btnContinue.disabled = false;
      const shinyMark = save.isShiny ? ' ✨' : '';
      const idStr = save.trainerId ? ` · #${save.trainerId}` : '';
      const badgeStr = Array.isArray(save.badges) && save.badges.length ? ` · 🏅${save.badges.length}/8` : '';
      const champStr = save.hallOfFame ? ' · 👑 Champion' : '';
      continueSub.textContent = `${save.trainerName}${idStr} · ${save.starterName}${shinyMark}${badgeStr}${champStr}`;
    } else {
      btnContinue.disabled = true;
      continueSub.textContent = 'No Save Data Found';
    }
  }

  btnNewGame.addEventListener('click', () => {
    transitionTo(starterScreen, () => {
      resizeStageCanvas();
      renderStarter(selectedIndex, { playSound: true, rollShiny: false, popBall: true });
    });
  });

  btnContinue.addEventListener('click', () => {
    const save = loadSave();
    if (!save) return;
    playCry(save.starterId);
    showToast(`Welcome back, ${save.trainerName}! Entering Home Sanctuary...`);
    transitionTo(sanctuaryScreen, () => {
      if (window.__initHomeSanctuary) window.__initHomeSanctuary();
    });
  });

  btnBackTitle.addEventListener('click', () => {
    transitionTo(startScreen, () => {
      refreshContinueButton();
    });
  });

  /* =========================================================================
     STARTER SCREEN INTERACTIONS
     ========================================================================= */
  function buildPokeballDesk() {
    starterTabs.innerHTML = '';
    STARTERS.forEach((s, idx) => {
      const slot = document.createElement('button');
      slot.className = 'pokeball-slot' + (idx === selectedIndex ? ' selected' : '');
      slot.style.setProperty('--ball-glow', s.accent);
      slot.innerHTML = `
        <div class="pokeball-unit"></div>
        <div class="ball-led"></div>
        <span class="ball-slot-name">${s.name}</span>
      `;
      slot.addEventListener('click', () => {
        slot.classList.remove('wobble');
        void slot.offsetWidth;
        slot.classList.add('wobble');
        playBallPopSfx();
        renderStarter(idx, { playSound: true, rollShiny: true, popBall: true });
      });
      starterTabs.appendChild(slot);
    });
  }

  function renderEvoChain(starter) {
    evoChainEl.innerHTML = '';
    starter.evos.forEach((evo, idx) => {
      const isBase = idx === 0;
      const node = document.createElement('div');
      node.className = 'evo-node' + (!isBase && !evoRevealedAll ? ' silhouette' : '');
      node.innerHTML = `
        <img src="${homeArt(evo.id, isShiny)}" alt="${evo.name}" />
        <div class="evo-node-name">${!isBase && !evoRevealedAll ? '???' : evo.name}</div>
        <div class="evo-node-req">${evo.req}</div>
      `;
      node.addEventListener('click', () => {
        if (node.classList.contains('silhouette')) {
          node.classList.remove('silhouette');
          node.querySelector('.evo-node-name').textContent = evo.name;
          playCry(evo.id);
        } else {
          playCry(evo.id);
        }
      });
      evoChainEl.appendChild(node);

      if (idx < starter.evos.length - 1) {
        const arrow = document.createElement('div');
        arrow.className = 'evo-arrow';
        arrow.textContent = '▸';
        evoChainEl.appendChild(arrow);
      }
    });
  }

  function renderStarter(idx, opts = {}) {
    const { playSound = false, rollShiny = false, popBall = false } = opts;
    selectedIndex = idx;
    const s = STARTERS[idx];

    if (rollShiny) {
      // Fun 1-in-12 lucky Shiny roll on Poké Ball release
      isShiny = Math.random() < (1 / 12);
    }

    Array.from(starterTabs.children).forEach((el, i) => {
      el.classList.toggle('selected', i === idx);
    });

    stageCard.style.setProperty('--stage-glow', s.glow);
    seedAmbientParticles(s.element);

    // Option 3: Crossfade Dynamic Elemental Biome Background
    const BIOME_LABELS = {
      grass: '🌿 VIRIDIAN FOREST',
      fire: '🌋 CINNABAR RIDGE',
      water: '🌊 CERULEAN COAST',
      electric: '⚡ POWER PLANT HILLS'
    };
    document.querySelectorAll('.biome-slide').forEach(el => {
      el.classList.toggle('active', el.dataset.biome === s.element);
    });
    const biomePill = document.getElementById('biome-pill');
    if (biomePill) biomePill.textContent = BIOME_LABELS[s.element] || 'KANTO REGION';

    if (popBall) {
      stageFlash.classList.remove('burst');
      void stageFlash.offsetWidth;
      stageFlash.classList.add('burst');
      spawnSparkleBurst(isShiny ? '#fde047' : s.accent, isShiny ? 32 : 20);
    }

    starterImg.classList.remove('pop', 'attack-lunge');
    void starterImg.offsetWidth;
    starterImg.src = homeArt(s.id, isShiny);
    starterImg.classList.add('pop');

    shinyPill.classList.toggle('hidden', !isShiny);
    btnShinyToggle.classList.toggle('active', isShiny);

    pokeName.textContent = isShiny ? `${s.name} ✨` : s.name;
    pokeMeta.textContent = `${s.dex} · ${s.title}`;
    typeRow.innerHTML = s.types.map(t => `<span class="type-chip" style="background:${t.color};">${t.name}</span>`).join('');

    document.getElementById('stat-hp-val').textContent = s.stats.hp;
    document.getElementById('stat-atk-val').textContent = s.stats.atk;
    document.getElementById('stat-def-val').textContent = s.stats.def;
    document.getElementById('stat-spd-val').textContent = s.stats.spd;

    document.getElementById('stat-hp-bar').style.width = Math.min(100, (s.stats.hp / 100) * 100) + '%';
    document.getElementById('stat-atk-bar').style.width = Math.min(100, (s.stats.atk / 100) * 100) + '%';
    document.getElementById('stat-def-bar').style.width = Math.min(100, (s.stats.def / 100) * 100) + '%';
    document.getElementById('stat-spd-bar').style.width = Math.min(100, (s.stats.spd / 100) * 100) + '%';

    btnMove.textContent = `${s.moveIcon} ${s.moveName}`;
    btnChoose.textContent = `Choose ${s.name}`;

    renderEvoChain(s);

    if (isShiny) {
      speakOak(`Incredible! A rare Shiny ${s.name} appeared from the Poké Ball! What extraordinary luck!`);
      if (playSound) {
        playShinyChime();
        setTimeout(() => playCry(s.id), 220);
      }
    } else {
      speakOak(s.oakLine);
      if (playSound) playCry(s.id);
    }
  }

  btnShinyToggle.addEventListener('click', () => {
    isShiny = !isShiny;
    const s = STARTERS[selectedIndex];
    renderStarter(selectedIndex, { playSound: false, rollShiny: false, popBall: isShiny });
    if (isShiny) playShinyChime();
  });

  // Stats vs Evo Line Tabs
  tabStats.addEventListener('click', () => {
    tabStats.classList.add('active');
    tabEvo.classList.remove('active');
    panelStats.classList.add('active');
    panelEvo.classList.remove('active');
  });

  tabEvo.addEventListener('click', () => {
    tabEvo.classList.add('active');
    tabStats.classList.remove('active');
    panelEvo.classList.add('active');
    panelStats.classList.remove('active');
  });

  btnEvoReveal.addEventListener('click', () => {
    evoRevealedAll = !evoRevealedAll;
    btnEvoReveal.textContent = evoRevealedAll ? '🙈 Hide' : '👁 Reveal All';
    renderEvoChain(STARTERS[selectedIndex]);
  });

  btnCry.addEventListener('click', () => playCry(STARTERS[selectedIndex].id));

  btnMove.addEventListener('click', () => {
    const s = STARTERS[selectedIndex];
    starterImg.classList.remove('attack-lunge', 'pop');
    void starterImg.offsetWidth;
    starterImg.classList.add('attack-lunge');

    moveBanner.textContent = `${s.moveIcon} ${s.moveName.toUpperCase()}!`;
    moveBanner.style.borderColor = s.accent;
    moveBanner.classList.add('show');
    clearTimeout(moveBannerTimer);
    moveBannerTimer = setTimeout(() => moveBanner.classList.remove('show'), 950);

    triggerMoveEffect(s);
    playMoveSfx(s.element);
    speakOak(s.oakMoveLine);
  });

  /* =========================================================================
     CINEMATIC PARTNER BOND + KANTO TRAINER CARD
     ========================================================================= */
  btnChoose.addEventListener('click', () => {
    const s = STARTERS[selectedIndex];
    regTitle.textContent = `Bond with ${isShiny ? 'Shiny ' : ''}${s.name}`;
    trainerInput.value = loadSave()?.trainerName || '';
    regModal.classList.add('open');
    setTimeout(() => trainerInput.focus(), 120);
  });

  btnRegCancel.addEventListener('click', () => regModal.classList.remove('open'));

  btnRegConfirm.addEventListener('click', () => {
    const s = STARTERS[selectedIndex];
    const trainerName = (trainerInput.value || '').trim() || 'Red';
    const existing = loadSave();
    const trainerId = existing?.trainerId || String(Math.floor(10000 + Math.random() * 90000));
    const startedDate = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

    const save = {
      trainerName,
      trainerId,
      starterId: s.id,
      starterName: s.name,
      isShiny,
      moveName: s.moveName,
      startedDate,
      savedAt: Date.now()
    };
    writeSave(save);
    regModal.classList.remove('open');

    // Full-screen elemental bond flash
    bondFlashOverlay.style.setProperty('--bond-color', s.accent);
    bondFlashOverlay.classList.remove('flash');
    void bondFlashOverlay.offsetWidth;
    bondFlashOverlay.classList.add('flash');

    playShinyChime();
    setTimeout(() => playCry(s.id), 200);

    // Populate Kanto Trainer Card
    tcName.textContent = trainerName.toUpperCase();
    tcId.textContent = trainerId;
    tcPartner.textContent = isShiny ? `${s.name} ✨` : s.name;
    tcMove.textContent = s.moveName;
    tcDate.textContent = `Started ${startedDate}`;
    bondedImg.src = homeArt(s.id, isShiny);
    tcShinyTag.classList.toggle('hidden', !isShiny);

    setTimeout(() => {
      bondedModal.classList.add('open');
    }, 260);
  });

  btnBondedDone.addEventListener('click', () => {
    bondedModal.classList.remove('open');
    transitionTo(hatchScreen, () => {
      if (window.__initStarterHatchery) window.__initStarterHatchery('sanctuary');
    });
  });

  // Init
  buildPokeballDesk();
  renderStarter(0, { playSound: false, rollShiny: false, popBall: false });
  refreshContinueButton();

  /* =========================================================================
     SCREEN 3: STARTER EGG HATCHERY LOGIC (POST-STARTER SELECTION)
     ========================================================================= */

  // v25: shared core API for the facility / battle modules in ./js
  window.__CORE = {
    loadSave, writeSave, showToast, playTone, playCry, transitionTo, toggleMusic,
    get musicEnabled() { return musicEnabled; },
    get currentScreen() { return currentScreen; }
  };
