/* Pocket Adventure v25 — Egg Hatchery (rebuilt).
   Eggs live in save.nurseryEggs; hatched Pokémon go to save.caughtList (the real box). */
(() => {
  const K = () => window.UIKit;
  const C = () => window.__CORE;
  const PA = () => window.__PA;
  const MAX_EGGS = 6;
  const TAP_GAIN = 2;          // warmth per rub
  const WARM_RATE = 1 / 3;     // warmth per second with a warmer Pokémon (≈5 min)
  const OFFLINE_CAP = 60 * 60; // catch up at most 1h of warming while away

  const EGG_POOL = {
    meadow:  { label: 'Meadow Egg',  base: '#bbf7d0', spot: '#16a34a', glow: '#4ade80', req: 100, species: [1, 10, 13, 16, 43, 46, 69, 102, 114, 123, 127] },
    ember:   { label: 'Ember Egg',   base: '#fed7aa', spot: '#ea580c', glow: '#f97316', req: 100, species: [4, 37, 58, 77, 126, 74, 95, 104] },
    tide:    { label: 'Tide Egg',    base: '#bae6fd', spot: '#0284c7', glow: '#38bdf8', req: 100, species: [7, 54, 60, 72, 79, 86, 90, 98, 116, 120, 129, 131] },
    spark:   { label: 'Spark Egg',   base: '#fef08a', spot: '#ca8a04', glow: '#facc15', req: 100, species: [25, 81, 100, 125, 133, 52, 39] },
    mystery: { label: 'Mystery Egg', base: '#e9d5ff', spot: '#9333ea', glow: '#c084fc', req: 120, species: [133, 147, 131, 143, 142, 137, 113, 35, 63, 92] }
  };

  /* ---------- save helpers ---------- */
  function eggsOf(s) { if (!Array.isArray(s.nurseryEggs)) s.nurseryEggs = []; return s.nurseryEggs; }
  function today() { return new Date().toLocaleDateString('en-CA'); }
  function boxRaw(s) { if (!Array.isArray(s.caughtList)) s.caughtList = []; return s.caughtList; }
  function warmerMult(uid) {
    const m = K().box().find(x => x.uid === uid);
    if (!m) return 0;
    const types = (PA().getSpeciesTypes && PA().getSpeciesTypes(m.id)) || [];
    return types.includes('Fire') ? 2 : 1;
  }

  // Advance warming by real elapsed time (works while the game is closed, capped).
  function tickEggs(save) {
    const now = Date.now();
    let changed = false;
    eggsOf(save).forEach(e => {
      const req = e.req || 100;
      if (!e.lastTick) { e.lastTick = now; changed = true; return; }
      const sec = Math.min(OFFLINE_CAP, Math.max(0, (now - e.lastTick) / 1000));
      e.lastTick = now;
      if (e.warmerUid && (e.progress || 0) < req) {
        const mult = warmerMult(e.warmerUid);
        if (!mult) { e.warmerUid = null; changed = true; return; }
        e.progress = Math.min(req, (e.progress || 0) + sec * WARM_RATE * mult);
        changed = true;
      }
    });
    return changed;
  }

  window.__addFoundEgg = function (eggType, eggName) {
    const s = C().loadSave() || {};
    const eggs = eggsOf(s);
    if (eggs.length >= MAX_EGGS) return false;
    const pool = EGG_POOL[eggType] || EGG_POOL.meadow;
    eggs.push({ id: 'egg_' + Date.now() + '_' + Math.floor(Math.random() * 9999), eggType: EGG_POOL[eggType] ? eggType : 'meadow', name: eggName || pool.label, progress: 0, req: pool.req, warmerUid: null, foundAt: Date.now(), lastTick: Date.now() });
    C().writeSave(s);
    refreshDots();
    return true;
  };

  function refreshDots() {
    try {
      const s = C().loadSave() || {};
      const eggs = eggsOf(s);
      const ready = eggs.some(e => (e.progress || 0) >= (e.req || 100));
      const gift = s.oakEggDay !== today() && eggs.length < MAX_EGGS;
      ['exp-egg-dot', 'sanc-egg-dot'].forEach(id => { const d = document.getElementById(id); if (d) d.classList.toggle('hidden', !(ready || gift)); });
    } catch (_) {}
  }

  // background warming while the game is open
  setInterval(() => {
    try {
      const s = C() && C().loadSave(); if (!s || !s.nurseryEggs || !s.nurseryEggs.length) return;
      if (tickEggs(s)) { C().writeSave(s); refreshDots(); if (view) view.update(); }
    } catch (_) {}
  }, 2000);

  /* ---------- art ---------- */
  function eggSvg(type, pct, big) {
    const p = EGG_POOL[type] || EGG_POOL.meadow;
    const id = 'eg' + Math.random().toString(36).slice(2, 7);
    const pattern = {
      meadow: `<path d="M38 62c6-10 16-10 20 0-8 4-14 4-20 0zM66 96c5-8 13-8 16 0-6 3-11 3-16 0zM30 104c4-7 11-7 14 0-5 3-9 3-14 0z" fill="${p.spot}"/>`,
      ember: `<path d="M14 92l14-10 12 10 12-10 12 10 12-10 12 10 12-10 12 10v14H14z" fill="${p.spot}" opacity=".9"/><circle cx="60" cy="52" r="7" fill="${p.spot}"/>`,
      tide: `<path d="M12 74c10-8 20-8 30 0s20 8 30 0 20-8 30 0" stroke="${p.spot}" stroke-width="6" fill="none"/><path d="M16 100c10-8 20-8 30 0s20 8 30 0 20-8 28 0" stroke="${p.spot}" stroke-width="6" fill="none" opacity=".7"/>`,
      spark: `<path d="M62 34l-14 30h12l-8 30 22-38H62l8-22z" fill="${p.spot}"/><circle cx="34" cy="96" r="6" fill="${p.spot}" opacity=".7"/><circle cx="86" cy="80" r="5" fill="${p.spot}" opacity=".7"/>`,
      mystery: `<path d="M44 52l3 8 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="${p.spot}"/><path d="M80 84l2 6 6 1-5 4 2 6-5-3-5 3 1-6-4-4 6-1z" fill="${p.spot}"/><circle cx="36" cy="100" r="4" fill="${p.spot}"/>`
    }[type] || '';
    const crack = pct >= 0.66 ? `<path d="M40 70l10 8-6 8 10 6" stroke="#3f2a1d" stroke-opacity=".7" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : '';
    const crack2 = pct >= 0.9 ? `<path d="M76 58l-8 10 8 6-6 10" stroke="#3f2a1d" stroke-opacity=".7" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : '';
    return `<svg class="egg-svg${big ? ' big' : ''}" viewBox="0 0 120 150" aria-hidden="true">
      <defs>
        <clipPath id="${id}c"><path d="M60 6C30 6 10 56 10 92c0 32 22 52 50 52s50-20 50-52C110 56 90 6 60 6z"/></clipPath>
        <radialGradient id="${id}g" cx=".38" cy=".32" r=".85"><stop offset="0" stop-color="#fffdf8"/><stop offset=".5" stop-color="${p.base}"/><stop offset="1" stop-color="${p.spot}" stop-opacity=".75"/></radialGradient>
        <radialGradient id="${id}s" cx=".6" cy=".7" r=".6"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
        <radialGradient id="${id}h" cx=".5" cy=".4" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse cx="60" cy="144" rx="38" ry="6" fill="#000" opacity=".18"/>
      <path d="M60 6C30 6 10 56 10 92c0 32 22 52 50 52s50-20 50-52C110 56 90 6 60 6z" fill="url(#${id}g)"/>
      <g clip-path="url(#${id}c)"><g opacity=".78">${pattern}</g><ellipse cx="74" cy="118" rx="54" ry="40" fill="url(#${id}s)"/><ellipse cx="38" cy="40" rx="30" ry="40" fill="url(#${id}h)"/></g>
      <path d="M60 6C30 6 10 56 10 92c0 32 22 52 50 52s50-20 50-52C110 56 90 6 60 6z" fill="none" stroke="${p.spot}" stroke-opacity=".35" stroke-width="1.5"/>
      <ellipse cx="42" cy="40" rx="7" ry="12" fill="#fff" opacity=".7" transform="rotate(-22 42 40)"/>
      ${crack}${crack2}
    </svg>`;
  }

  /* ---------- scene ---------- */
  let view = null;
  let selectedId = null;

  function openHatchery() {
    const sc = K().createScene({ id: 'fx-hatchery', theme: 'hatch', title: 'Egg Hatchery', subtitle: 'Warm your eggs until they hatch', bgImage: 'sanctuary-bg.jpg', bgFilter: 'blur(3px) saturate(1.1)', hideCoins: true, onClose: () => { view = null; refreshDots(); } });
    sc.body.innerHTML = `
      <div class="hx-stage">
        <div class="hx-incubator">
          <div class="hx-dome"></div>
          <div class="hx-eggwrap" id="hx-egg" role="button" aria-label="Rub the egg to warm it" tabindex="0"></div>
          <div class="hx-warmer" id="hx-warmer"></div>
          <div class="hx-base"><div class="hx-ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="hx-ring-bg"/><circle cx="50" cy="50" r="44" class="hx-ring-fg" id="hx-ringfg"/></svg><b id="hx-pct">0%</b></div></div>
        </div>
        <div class="hx-info" id="hx-info"></div>
        <div class="hx-actions" id="hx-actions"></div>
      </div>
      <div class="hx-tray-label">Your eggs <span id="hx-count"></span></div>
      <div class="hx-tray" id="hx-tray"></div>`;
    view = { sc, update: () => render(false) };
    const eggEl = sc.body.querySelector('#hx-egg');
    let lastRub = 0;
    const rub = (e) => {
      const now = performance.now();
      if (now - lastRub < 90) return;
      lastRub = now;
      warmTap(e);
    };
    eggEl.addEventListener('pointerdown', rub);
    eggEl.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') rub(e); });
    eggEl.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); warmTap(); } });
    const s = C().loadSave() || {};
    if (tickEggs(s)) C().writeSave(s);
    render(true);
  }
  window.__openHatchery = openHatchery;

  function current(s) {
    const eggs = eggsOf(s);
    let e = eggs.find(x => x.id === selectedId);
    if (!e) { e = eggs[0] || null; selectedId = e ? e.id : null; }
    return e;
  }

  function render(full) {
    if (!view) return;
    const b = view.sc.body;
    const s = C().loadSave() || {};
    const eggs = eggsOf(s);
    const egg = current(s);
    b.querySelector('#hx-count').textContent = `${eggs.length} / ${MAX_EGGS}`;

    // tray
    const tray = b.querySelector('#hx-tray');
    const slots = [];
    for (let i = 0; i < MAX_EGGS; i++) {
      const e = eggs[i];
      if (!e) { slots.push(`<div class="hx-slot empty"><span>Empty</span></div>`); continue; }
      const pct = Math.min(1, (e.progress || 0) / (e.req || 100));
      slots.push(`<button class="hx-slot${e.id === selectedId ? ' sel' : ''}${pct >= 1 ? ' ready' : ''}" data-egg="${e.id}">${eggSvg(e.eggType, pct)}<i style="width:${Math.round(pct * 100)}%"></i></button>`);
    }
    tray.innerHTML = slots.join('');
    tray.querySelectorAll('[data-egg]').forEach(el => el.addEventListener('click', () => { selectedId = el.dataset.egg; K().sfx.tap(); render(true); }));

    const eggEl = b.querySelector('#hx-egg');
    const info = b.querySelector('#hx-info');
    const actions = b.querySelector('#hx-actions');
    const warmerEl = b.querySelector('#hx-warmer');
    const ringFg = b.querySelector('#hx-ringfg');
    const pctEl = b.querySelector('#hx-pct');
    const giftAvail = s.oakEggDay !== today() && eggs.length < MAX_EGGS;

    if (!egg) {
      eggEl.innerHTML = `<div class="hx-empty-egg">${eggSvg('meadow', 0, true)}</div>`;
      eggEl.classList.add('ghost');
      warmerEl.innerHTML = '';
      ringFg.style.strokeDashoffset = 276;
      pctEl.textContent = '—';
      info.innerHTML = `<h3>No eggs yet</h3><p>Pick up eggs on Kanto routes, or claim today's free egg from Professor Oak.</p>`;
      actions.innerHTML = giftAvail ? `<button class="fx-btn primary" data-act="gift">Claim free egg</button>` : `<p class="hx-note">Next free egg tomorrow.</p>`;
      bindActions();
      return;
    }
    eggEl.classList.remove('ghost');
    const pool = EGG_POOL[egg.eggType] || EGG_POOL.meadow;
    const req = egg.req || 100;
    const pct = Math.min(1, (egg.progress || 0) / req);
    const ready = pct >= 1;
    if (full || eggEl.dataset.key !== egg.id + ':' + (pct >= 0.9 ? 2 : pct >= 0.66 ? 1 : 0)) {
      eggEl.innerHTML = eggSvg(egg.eggType, pct, true);
      eggEl.dataset.key = egg.id + ':' + (pct >= 0.9 ? 2 : pct >= 0.66 ? 1 : 0);
    }
    eggEl.style.setProperty('--glow', pool.glow);
    eggEl.classList.toggle('ready', ready);
    eggEl.classList.toggle('wobble', pct >= 0.5 && !ready);
    ringFg.style.stroke = pool.glow;
    ringFg.style.strokeDashoffset = String(276 - 276 * pct);
    pctEl.textContent = `${Math.floor(pct * 100)}%`;

    const w = egg.warmerUid ? K().box().find(m => m.uid === egg.warmerUid) : null;
    const wKey = w ? w.uid : 'none';
    if (warmerEl.dataset.key !== wKey) {
      warmerEl.dataset.key = wKey;
      warmerEl.innerHTML = w ? `${K().art.img(w.id, w.isShiny, 'hx-warmer-img')}<span>${K().esc(w.name)}</span>` : '';
    }
    const mult = w ? warmerMult(w.uid) : 0;
    const secsLeft = mult ? Math.ceil((req - (egg.progress || 0)) / (WARM_RATE * mult)) : 0;
    const eta = ready ? 'Ready to hatch!' : (mult ? `About ${secsLeft >= 60 ? Math.ceil(secsLeft / 60) + ' min' : secsLeft + ' s'} left${mult > 1 ? ' · 🔥 Fire bonus ×2' : ''}` : 'Rub the egg, or add a warmer Pokémon');
    info.innerHTML = `<h3>${K().esc(egg.name || pool.label)}</h3><p>${eta}</p>`;
    actions.innerHTML = ready
      ? `<button class="fx-btn primary big" data-act="hatch">Hatch!</button>`
      : `<button class="fx-btn" data-act="warmer">${w ? 'Change warmer' : 'Add warmer'}</button>${giftAvail ? '<button class="fx-btn gold" data-act="gift">Free egg</button>' : ''}`;
    bindActions();
  }

  function bindActions() {
    view.sc.body.querySelectorAll('#hx-actions [data-act]').forEach(btn => btn.addEventListener('click', () => {
      const a = btn.dataset.act;
      if (a === 'gift') claimGift();
      if (a === 'warmer') pickWarmer();
      if (a === 'hatch') hatch();
    }));
  }

  function warmTap(e) {
    const s = C().loadSave() || {};
    const egg = current(s);
    if (!egg) return;
    const req = egg.req || 100;
    if ((egg.progress || 0) >= req) return;
    egg.progress = Math.min(req, (egg.progress || 0) + TAP_GAIN);
    C().writeSave(s);
    const eggEl = view.sc.body.querySelector('#hx-egg');
    eggEl.classList.remove('rubbed'); void eggEl.offsetWidth; eggEl.classList.add('rubbed');
    const r = eggEl.getBoundingClientRect();
    const h = document.createElement('i');
    h.className = 'hx-heart';
    h.style.left = ((e && e.clientX ? e.clientX - r.left : r.width / 2) + (Math.random() * 30 - 15)) + 'px';
    h.style.top = ((e && e.clientY ? e.clientY - r.top : r.height / 3)) + 'px';
    eggEl.appendChild(h);
    setTimeout(() => h.remove(), 900);
    C().playTone(700 + Math.random() * 200, 0.04, 'sine', 0.04, 0);
    render(false);
    if ((egg.progress || 0) >= req) { K().sfx.fanfare(); C().showToast('Your egg is ready to hatch!'); }
  }

  function claimGift() {
    const s = C().loadSave() || {};
    if (s.oakEggDay === today()) return;
    const types = ['meadow', 'ember', 'tide', 'spark', 'meadow', 'ember', 'tide', 'spark', 'mystery'];
    const t = types[Math.floor(Math.random() * types.length)];
    s.oakEggDay = today();
    C().writeSave(s);
    if (window.__addFoundEgg(t, EGG_POOL[t].label)) {
      const s2 = C().loadSave(); const eg = eggsOf(s2); selectedId = eg[eg.length - 1].id;
      K().sfx.buy();
      C().showToast(`Professor Oak sent you a ${EGG_POOL[t].label}!`);
    }
    render(true);
  }

  function pickWarmer() {
    const s = C().loadSave() || {};
    const egg = current(s); if (!egg) return;
    const busy = new Set(eggsOf(s).filter(e => e.id !== egg.id && e.warmerUid).map(e => e.warmerUid));
    const list = K().box();
    const sheet = document.createElement('div');
    sheet.className = 'fx-sheet';
    sheet.innerHTML = `<div class="fx-sheet-card"><div class="fx-sheet-head"><b>Choose a warmer</b><small>Fire-types warm twice as fast. The hatchling may inherit one of its moves.</small><button class="fx-x" aria-label="Close">✕</button></div>
      <div class="hx-pick">${list.length ? list.map(m => {
        const fire = ((PA().getSpeciesTypes && PA().getSpeciesTypes(m.id)) || []).includes('Fire');
        return `<button class="hx-pick-card${busy.has(m.uid) ? ' busy' : ''}${m.uid === egg.warmerUid ? ' cur' : ''}" data-uid="${m.uid}" ${busy.has(m.uid) ? 'disabled' : ''}>${K().art.img(m.id, m.isShiny)}<b>${K().esc(m.name)}</b><small>Lv. ${m.lv}${fire ? ' · 🔥×2' : ''}${busy.has(m.uid) ? ' · busy' : ''}</small></button>`;
      }).join('') : '<p class="hx-note">Catch a Pokémon first!</p>'}</div></div>`;
    view.sc.root.appendChild(sheet);
    requestAnimationFrame(() => sheet.classList.add('in'));
    const close = () => { sheet.classList.remove('in'); setTimeout(() => sheet.remove(), 220); };
    sheet.addEventListener('click', ev => {
      if (ev.target === sheet || ev.target.closest('.fx-x')) return close();
      const c = ev.target.closest('[data-uid]');
      if (!c || c.disabled) return;
      const s2 = C().loadSave() || {};
      const e2 = eggsOf(s2).find(x => x.id === egg.id);
      if (e2) { e2.warmerUid = c.dataset.uid; e2.lastTick = Date.now(); C().writeSave(s2); }
      const m = list.find(x => x.uid === c.dataset.uid);
      K().sfx.tap();
      C().showToast(`${m ? m.name : 'Your Pokémon'} is keeping the egg warm`);
      close();
      render(true);
    });
  }

  function hatch() {
    const s = C().loadSave() || {};
    const egg = current(s); if (!egg || (egg.progress || 0) < (egg.req || 100)) return;
    const pa = PA();
    const pool = EGG_POOL[egg.eggType] || EGG_POOL.meadow;
    // safety: an egg only ever hatches a first-stage Pokémon (never an evolution like Jolteon)
    const evoT = (window.__EVOS && window.__EVOS.table) || {};
    const evolved = new Set(); Object.values(evoT).forEach(list => list.forEach(e => evolved.add(e.to)));
    const basePool = pool.species.filter(sid => !evolved.has(sid));
    const pickFrom = basePool.length ? basePool : pool.species;
    const id = pickFrom[Math.floor(Math.random() * pickFrom.length)];
    const shiny = Math.random() < 1 / 40;
    const lv = 5;
    const roll = () => 18 + Math.floor(Math.random() * 14);
    const ivs = { hp: roll(), atk: roll(), def: roll(), spa: roll(), spd: roll(), spe: roll() };
    const evs = { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
    const natures = ['Hardy', 'Adamant', 'Modest', 'Jolly', 'Timid', 'Bold', 'Calm', 'Brave', 'Quiet', 'Careful'];
    const nature = natures[Math.floor(Math.random() * natures.length)];
    let moves = pa.buildStartingMovesForLevel ? pa.buildStartingMovesForLevel(id, lv).map(m => ({ ...m })) : [];
    let inherited = null, warmerName = null;
    const warmer = egg.warmerUid ? K().box().find(m => m.uid === egg.warmerUid) : null;
    if (warmer && Array.isArray(warmer.moves) && warmer.moves.length) {
      warmerName = warmer.name;
      const pick = warmer.moves[Math.floor(Math.random() * warmer.moves.length)];
      if (pick && !moves.some(m => m.name === pick.name)) {
        inherited = { ...pick, inherited: true, inheritedFrom: warmerName };
        if (moves.length >= 4) moves[moves.length - 1] = inherited; else moves.push(inherited);
      }
    }
    let hp = 20;
    try { const st = pa.calcAuthenticStats(id, lv, ivs, evs, pa.getNatureObj(nature)); hp = st.hp || st.maxHp || 20; } catch (_) {}
    const mon = { uid: `egg_${id}_${Date.now().toString(36)}`, id, name: K().speciesName(id), lv, exp: 0, isShiny: shiny, nature, ivs, evs, maxHp: hp, hp, moves, hatched: true };
    const list = boxRaw(s);
    list.push(mon);
    if (pa.autoSortStorageList) s.caughtList = pa.autoSortStorageList(list);
    s.caughtCount = s.caughtList.length;
    if (!s.pokedex) s.pokedex = {};
    if (!s.pokedex[id]) s.pokedex[id] = { caught: 0, shiny: false };
    s.pokedex[id].caught = (s.pokedex[id].caught || 0) + 1;
    if (shiny) s.pokedex[id].shiny = true;
    s.totalHatched = (s.totalHatched || 0) + 1;
    if (Array.isArray(s.party) && s.party.length < 6 && !s.party.includes(mon.uid)) s.party.push(mon.uid);
    s.nurseryEggs = eggsOf(s).filter(e => e.id !== egg.id);
    C().writeSave(s);
    selectedId = null;
    if (pa.refreshTopHud) pa.refreshTopHud();
    refreshDots();
    playHatchCinematic(egg.eggType, mon, inherited, warmerName);
  }

  function playHatchCinematic(type, mon, inherited, warmerName) {
    const pool = EGG_POOL[type] || EGG_POOL.meadow;
    const ov = document.createElement('div');
    ov.className = 'hx-cine';
    ov.style.setProperty('--glow', pool.glow);
    ov.innerHTML = `<div class="hx-cine-rays"></div><div class="hx-cine-egg">${eggSvg(type, 0.95, true)}</div><div class="hx-flash"></div>
      <div class="hx-reveal"><div class="hx-reveal-mon">${K().art.img(mon.id, mon.isShiny, 'hx-reveal-img')}</div>
      <h2>${mon.isShiny ? '✨ ' : ''}${K().esc(mon.name)} hatched!</h2>
      <p>Lv. ${mon.lv} · ${K().esc(mon.nature)} nature${mon.isShiny ? ' · Shiny!' : ''}</p>
      ${inherited ? `<p class="hx-inh">Inherited <b>${K().esc(inherited.name)}</b> from ${K().esc(warmerName)}</p>` : ''}
      <button class="fx-btn primary big" id="hx-cine-ok">Welcome!</button></div>`;
    document.body.appendChild(ov);
    const t = (f, d, w) => C().playTone(f, 0.08, 'triangle', 0.08, d);
    [0, 0.7, 1.4].forEach((d, i) => t(500 + i * 120, d));
    setTimeout(() => { ov.classList.add('flash'); K().sfx.fanfare(); try { C().playCry(mon.id); } catch (_) {} }, 2100);
    setTimeout(() => { ov.classList.add('revealed'); const r = ov.getBoundingClientRect(); K().burst(ov, r.width / 2, r.height * 0.38, [pool.glow, '#fde047', '#fff', '#f472b6'], 28); }, 2350);
    // close from the button, or from a tap anywhere once the Pokémon is revealed (nothing can block the way out)
    let closed = false;
    const close = () => { if (closed) return; closed = true; ov.classList.add('out'); setTimeout(() => ov.remove(), 300); render(true); };
    ov.querySelector('#hx-cine-ok').addEventListener('click', e => { e.stopPropagation(); close(); });
    ov.addEventListener('click', () => { if (ov.classList.contains('revealed')) close(); });
    setTimeout(() => { const b = ov.querySelector('#hx-cine-ok'); if (b) b.focus({ preventScroll: true }); }, 2600);
  }

  function wire() {
    const K2 = window.UIKit;
    if (!K2 || !window.__CORE || !window.__PA) return setTimeout(wire, 50);
    K2.rebind('btn-explore-hatchery', openHatchery);
    // Sanctuary button already calls window.__openHatchery
    refreshDots();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
  window.__HATCHERY = { EGG_POOL, eggSvg, tickEggs };
})();
