/* Pocket Adventure — Music Director (v25.3)
   Drop MP3s into the  music/  folder (or right next to index.html) with these exact names:
     title.mp3      title screen            (falls back to ./theme.mp3)
     starter.mp3    choosing your starter + hatching it
     sanctuary.mp3  Sanctuary, and Explore too
     explore.mp3    optional: Explore only (otherwise sanctuary.mp3 keeps playing)
     battle.mp3     wild encounters: starts on the encounter, plays until the battle ends
     gym.mp3        gym trials, gym battles and the Indigo League (falls back to battle.mp3)
     evolution.mp3  plays while a Pokémon evolves (without it, the current song keeps playing)
     elite4.mp3     Elite Four & Champion: cutscenes, chamber walk and battles (falls back to gym.mp3)
   A missing file is simply skipped. */
(() => {
  const M = './music/';
  // each track is looked for in music/ first, then next to index.html
  const TRACKS = {
    title: [M + 'title.mp3', './title.mp3', './theme.mp3'],
    starter: [M + 'starter.mp3', './starter.mp3'],
    sanctuary: [M + 'sanctuary.mp3', './sanctuary.mp3'],
    explore: [M + 'explore.mp3', './explore.mp3', '@sanctuary'],
    battle: [M + 'battle.mp3', './battle.mp3'],
    gym: [M + 'gym.mp3', './gym.mp3', '@battle'],
    evolution: [M + 'evolution.mp3', './evolution.mp3'],
    elite4: [M + 'elite4.mp3', './elite4.mp3', './elite 4.mp3', '@gym']
  };
  const VOL = 0.7, FADE_MS = 700;
  const pool = new Map(), missing = new Set();
  let current = null, lastKey = null, battleKind = null, battleAt = 0;

  const enabled = () => { try { return window.__CORE ? !!window.__CORE.musicEnabled : localStorage.getItem('pa_music') !== 'off'; } catch (_) { return true; } };
  const screenName = () => { try { return window.__CORE ? window.__CORE.currentScreen : 'start'; } catch (_) { return 'start'; } };
  const shown = id => { const e = document.getElementById(id); return !!(e && !e.classList.contains('hidden')); };

  function audio(src) {
    let a = pool.get(src);
    if (!a) {
      a = new Audio(); a.loop = true; a.preload = 'auto'; a.volume = 0; a.src = src;
      a.addEventListener('error', () => {
        if (missing.has(src)) return;
        missing.add(src); console.info('[music] not found, skipping:', src);
        if (current === src) current = null;
        sync();
      });
      pool.set(src, a);
    }
    return a;
  }
  function resolve(key, depth = 0) {
    for (const c of TRACKS[key] || []) {
      if (c[0] === '@') { if (depth < 3) { const r = resolve(c.slice(1), depth + 1); if (r) return r; } continue; }
      if (!missing.has(c)) return c;
    }
    return null;
  }
  // interval-based fade so it still finishes in a background tab
  function fade(a, to, ms, done) {
    clearInterval(a._fadeT);
    const from = a.volume, t0 = Date.now();
    a._fadeT = setInterval(() => {
      const p = Math.min(1, (Date.now() - t0) / ms);
      a.volume = Math.max(0, Math.min(1, from + (to - from) * p));
      if (p >= 1) { clearInterval(a._fadeT); if (done) done(); }
    }, 30);
  }
  function play(a) { const p = a.play(); if (p && p.catch) p.catch(() => {}); }

  function desiredKey() {
    if (!enabled()) return null;
    if (document.querySelector('.evo-scene')) return 'evolution';
    const pa = window.__PA || {};
    const battleOpen = shown('wild-battle-overlay');
    const gymBattle = !!(pa.isGymBattle && pa.isGymBattle());
    const gymScene = shown('gym-floor-overlay') || shown('gym-cutscene-overlay') || !!document.querySelector('.gs-overlay') || !!(pa.inGymArena && pa.inGymArena());
    // Elite Four & Champion challenges have their own song, from the first cutscene until you leave the chamber
    const trial = window.__PA_TRIAL;
    const gymKey = trial && trial.league && (trial.kind === 'elite' || trial.kind === 'champion') ? 'elite4' : 'gym';
    if (battleOpen || (battleKind && Date.now() - battleAt < 4000)) return (gymBattle || gymScene || battleKind === 'gym') ? gymKey : 'battle';
    if (gymScene) return gymKey;
    const s = screenName();
    if (s === 'start') return 'title';
    if (s === 'starter' || s === 'hatch') return 'starter';
    if (s === 'explore') return 'explore';
    return 'sanctuary';
  }

  function sync() {
    if (document.hidden) return;
    const key = desiredKey();
    const src = key ? resolve(key) : null;
    if (key === 'evolution' && !src) return; // no evolution.mp3: keep the current song playing
    // each new encounter / gym visit starts its track from the top; other tracks resume where they left off
    const fresh = (key === 'battle' || key === 'gym' || key === 'evolution' || key === 'elite4') && lastKey !== key;
    lastKey = key;
    if (src && src === current) {
      const a = audio(src);
      if (fresh) a.currentTime = 0;
      if (a.paused) { play(a); fade(a, VOL, FADE_MS); }
      return;
    }
    if (current) { const old = audio(current); fade(old, 0, FADE_MS, () => old.pause()); }
    current = src;
    if (!src) return;
    const a = audio(src);
    if (fresh) { try { a.currentTime = 0; } catch (_) {} }
    play(a); fade(a, VOL, FADE_MS);
  }

  window.__MUSIC = {
    sync,
    battle(on) {
      const pa = window.__PA || {};
      battleKind = on ? ((pa.isGymBattle && pa.isGymBattle()) ? 'gym' : 'battle') : null;
      battleAt = Date.now();
      sync();
    },
    status: () => ({ key: lastKey, src: current, missing: [...missing] }),
    // Can the current track play right now? false = the browser is waiting for a first tap.
    async probe() {
      for (let i = 0; i < 5; i++) {
        const key = desiredKey(); const src = key && resolve(key);
        if (!src) return true;
        try { await audio(src).play(); sync(); return true; }
        catch (e) { if (e && e.name === 'NotAllowedError') return false; await new Promise(r => setTimeout(r, 200)); }
      }
      return true;
    },
    restart() { if (current) { try { audio(current).currentTime = 0; } catch (_) {} } sync(); }
  };
  // pause music when the app / tab goes to the background, resume when it comes back
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (current) { const a = audio(current); clearInterval(a._fadeT); a.pause(); } }
    else sync();
  });
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, () => setTimeout(sync, 0), { capture: true, passive: true }));
  setInterval(sync, 400);
})();
