/* Pocket Adventure — weather, held items, TMs and local audio
   Part of the v25 module split. Shares core helpers (loadSave, writeSave, showToast, playTone, …) declared in js/core/core.js. */


// =========================================================================
// V24.0 MODULE: DYNAMIC WEATHER, GEAR/TM HANDLER & EXPANDED LOCAL MP3 AUDIO
// =========================================================================
(() => {
  const WEATHERS = [
    { id: 'clear', label: '☀️ Clear',  toast: '☀️ Clear Kanto skies!' },
    { id: 'rain',  label: '🌧️ Rain',   toast: '🌧️ Rain rolling in! Water moves +25%, Fire -20%.' },
    { id: 'sun',   label: '🔥 Sun',    toast: '🔥 Harsh Sunlight! Fire moves +25%, Water -20%.' }
    // v25.2: night now follows your real clock (see js/explore/explore-world.js)
  ];
  let weatherIdx = 0;
  window.__PA_WEATHER = 'clear';

  function applyWeather(idx, announce) {
    weatherIdx = idx % WEATHERS.length;
    const w = WEATHERS[weatherIdx];
    window.__PA_WEATHER = w.id;
    const pill = document.getElementById('btn-explore-weather');
    const fx = document.getElementById('v24-weather-fx');
    if (pill) pill.textContent = w.label;
    if (fx) fx.className = 'v24-weather-fx weather-' + w.id;
    if (announce && typeof showToast === 'function') showToast(w.toast);
  }

  const weatherBtn = document.getElementById('btn-explore-weather');
  if (weatherBtn) {
    weatherBtn.addEventListener('click', () => applyWeather(weatherIdx + 1, true));
  }
  setInterval(() => {
    const exp = document.getElementById('explore-screen');
    if (exp && exp.classList.contains('active')) {
      applyWeather(weatherIdx + 1, false);
    }
  }, 75000);
  applyWeather(0, false);

  // Legacy special-track player (gym / pokecenter / victory mp3s) retired in v25.3:
  // js/core/music.js now owns all music, so these hooks are kept as harmless no-ops.
  window.__playSpecialBgm = function () { if (window.__MUSIC) window.__MUSIC.sync(); };
  window.__stopSpecialBgm = function () { if (window.__MUSIC) window.__MUSIC.sync(); };

  // Equip Held Item & Teach TM Helper when bought in Poké Mart
  const shopGrid = document.getElementById('shop-grid');
  if (shopGrid) {
    shopGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const card = btn.closest('.v20-shop-card') || btn.parentElement;
      if (!card) return;
      const titleEl = card.querySelector('.v20-card-title') || card.querySelector('strong');
      const title = titleEl ? titleEl.textContent.trim() : '';
      const PA = window.__PA;
      if (!PA) return;
      const pMon = PA.getPlayerMon ? PA.getPlayerMon() : null;
      if (!pMon) return;

      const gearMap = {
        'Leftovers': 'leftovers', 'Charcoal': 'charcoal', 'Mystic Water': 'mysticWater',
        'Miracle Seed': 'miracleSeed', 'Magnet': 'magnet', 'Focus Band': 'focusBand'
      };
      if (gearMap[title]) {
        setTimeout(() => {
          try {
            const raw = localStorage.getItem('pocket_adventure_kanto_save_v2') || localStorage.getItem('pocket_adventure_kanto_save_v1');
            const save = raw ? JSON.parse(raw) : {};
            save.equippedGear = gearMap[title];
            localStorage.setItem('pocket_adventure_kanto_save_v2', JSON.stringify(save));
            if (typeof showToast === 'function') showToast(`🎒 Equipped ${title} onto ${pMon.name}!`);
          } catch (_) {}
        }, 80);
      }

      const tmMoves = {
        'TM38 Flamethrower': { name: 'Flamethrower', type: 'Fire', cat: 'special', power: 90, icon: '🔥', vfx: 'fire', status: 'BRN', statusChance: 0.15 },
        'TM24 Thunderbolt':  { name: 'Thunderbolt', type: 'Electric', cat: 'special', power: 90, icon: '⚡', vfx: 'bolt', status: 'PAR', statusChance: 0.15 },
        'TM13 Ice Beam':     { name: 'Ice Beam', type: 'Ice', cat: 'special', power: 90, icon: '❄️', vfx: 'beam', status: 'FRZ', statusChance: 0.10 },
        'TM29 Psychic':      { name: 'Psychic', type: 'Psychic', cat: 'special', power: 90, icon: '🔮', vfx: 'beam' },
        'TM26 Earthquake':   { name: 'Earthquake', type: 'Ground', cat: 'physical', power: 100, icon: '🌋', vfx: 'slash' },
        'TM03 Surf':         { name: 'Surf', type: 'Water', cat: 'special', power: 90, icon: '🌊', vfx: 'wave' },
        'TM22 Solar Beam':   { name: 'Solar Beam', type: 'Grass', cat: 'special', power: 100, icon: '☀️', vfx: 'beam' },
        'TM15 Hyper Beam':   { name: 'Hyper Beam', type: 'Normal', cat: 'special', power: 110, icon: '💫', vfx: 'beam' }
      };
      if (tmMoves[title]) {
        setTimeout(() => {
          const mv = tmMoves[title];
          if (!Array.isArray(pMon.moves)) pMon.moves = [];
          if (pMon.moves.some(m => m.name === mv.name)) {
            if (typeof showToast === 'function') showToast(`${pMon.name} already knows ${mv.name}!`);
            return;
          }
          if (pMon.moves.length < 4) {
            pMon.moves.push(mv);
            if (PA.saveExploreState) PA.saveExploreState();
            if (typeof showToast === 'function') showToast(`💿 ${pMon.name} learned ${mv.name}!`);
          } else {
            pMon.moves[3] = mv;
            if (PA.saveExploreState) PA.saveExploreState();
            if (typeof showToast === 'function') showToast(`💿 ${pMon.name} learned ${mv.name} (slot 4)!`);
          }
        }, 120);
      }
    });
  }
})();
