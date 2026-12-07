/* Pocket Adventure v25 — Poké Mart (rebuilt): store interior, product shelves, buy & sell. */
(() => {
  const K = () => window.UIKit;
  const C = () => window.__CORE;
  const PA = () => window.__PA;
  const SHOP_ITEMS = [
      { key: 'pokeball',     cat: 'balls',    name: 'Poké Ball',     price: 50,   desc: 'Standard capsule for catching wild Pokémon (1.0×).' },
      { key: 'greatball',    cat: 'balls',    name: 'Great Ball',    price: 150,  desc: 'High-performance ball with 1.5× catch rate.' },
      { key: 'ultraball',    cat: 'balls',    name: 'Ultra Ball',    price: 350,  desc: 'Elite Kanto capture ball with 2.0× catch rate.' },
      { key: 'masterball',   cat: 'balls',    name: 'Master Ball',   price: 2500, desc: 'Mythic Silph Co. prototype — 100% guaranteed catch!' },
      { key: 'potion',       cat: 'medicine', name: 'Potion',        price: 60,   desc: 'Spray-type medicine that restores 20 HP in battle or bag.' },
      { key: 'superpotion',  cat: 'medicine', name: 'Super Potion',  price: 160,  desc: 'Concentrated medicine that restores 50 HP.' },
      { key: 'oran',         cat: 'berries',  name: 'Oran Berry',    price: 40,   desc: 'Restores 10 HP & boosts Sanctuary fullness.' },
      { key: 'razz',         cat: 'berries',  name: 'Razz Berry',    price: 90,   desc: 'Feed in battle for +35% catch rate or in Sanctuary for Bond!' },
      { key: 'fireStone',    cat: 'stones',   name: 'Fire Stone',    price: 600,  desc: 'Evolves Eevee → Flareon, Vulpix, Growlithe & more.' },
      { key: 'waterStone',   cat: 'stones',   name: 'Water Stone',   price: 600,  desc: 'Evolves Eevee → Vaporeon, Staryu, Shellder & more.' },
      { key: 'thunderStone', cat: 'stones',   name: 'Thunder Stone', price: 600,  desc: 'Evolves Pikachu → Raichu & Eevee → Jolteon.' },
      { key: 'leafStone',    cat: 'stones',   name: 'Leaf Stone',    price: 600,  desc: 'Evolves Gloom, Weepinbell & Exeggcute.' },
      { key: 'moonStone',    cat: 'stones',   name: 'Moon Stone',    price: 600,  desc: 'Evolves Nidorina, Nidorino, Clefairy & Jigglypuff.' },
      { key: 'leftovers',    cat: 'gear',     name: 'Leftovers',     price: 850,  isGear: true, desc: 'Held Item: Restores HP every turn in battle.' },
      { key: 'charcoal',     cat: 'gear',     name: 'Charcoal',      price: 550,  isGear: true, desc: 'Held Item: Boosts Fire-type moves by +22%.' },
      { key: 'mysticWater',  cat: 'gear',     name: 'Mystic Water',  price: 550,  isGear: true, desc: 'Held Item: Boosts Water-type moves by +22%.' },
      { key: 'miracleSeed',  cat: 'gear',     name: 'Miracle Seed',  price: 550,  isGear: true, desc: 'Held Item: Boosts Grass-type moves by +22%.' },
      { key: 'magnet',       cat: 'gear',     name: 'Magnet',        price: 550,  isGear: true, desc: 'Held Item: Boosts Electric-type moves by +22%.' },
      { key: 'focusBand',    cat: 'gear',     name: 'Focus Band',    price: 750,  isGear: true, desc: 'Held Item: 25% chance to survive a KO at 1 HP.' },
      { key: 'tm_rockslide',    cat: 'tms',   name: 'TM39 Rock Slide',   price: 650, isTm: true, move: { name: 'Rock Slide', type: 'Rock', cat: 'physical', power: 75, icon: '🪨', vfx: 'slash' }, desc: 'Teaches Rock Slide (75 Pwr · Rock) to your active partner.' },
      { key: 'tm_flamethrower', cat: 'tms',   name: 'TM38 Flamethrower', price: 700, isTm: true, move: { name: 'Flamethrower', type: 'Fire', cat: 'special', power: 90, icon: '🔥', vfx: 'fire', status: 'BRN', statusChance: 0.15 }, desc: 'Teaches Flamethrower (90 Pwr · Fire) to your active partner.' },
      { key: 'tm_thunderbolt',  cat: 'tms',   name: 'TM24 Thunderbolt',  price: 700, isTm: true, move: { name: 'Thunderbolt', type: 'Electric', cat: 'special', power: 90, icon: '⚡', vfx: 'bolt', status: 'PAR', statusChance: 0.15 }, desc: 'Teaches Thunderbolt (90 Pwr · Electric) to your active partner.' },
      { key: 'tm_icebeam',      cat: 'tms',   name: 'TM13 Ice Beam',     price: 700, isTm: true, move: { name: 'Ice Beam', type: 'Ice', cat: 'special', power: 90, icon: '❄️', vfx: 'beam', status: 'FRZ', statusChance: 0.10 }, desc: 'Teaches Ice Beam (90 Pwr · Ice) to your active partner.' },
      { key: 'tm_psychic',      cat: 'tms',   name: 'TM29 Psychic',      price: 750, isTm: true, move: { name: 'Psychic', type: 'Psychic', cat: 'special', power: 90, icon: '🔮', vfx: 'beam' }, desc: 'Teaches Psychic (90 Pwr · Psychic) to your active partner.' },
      { key: 'tm_earthquake',   cat: 'tms',   name: 'TM26 Earthquake',   price: 800, isTm: true, move: { name: 'Earthquake', type: 'Ground', cat: 'physical', power: 100, icon: '🌋', vfx: 'slash' }, desc: 'Teaches Earthquake (100 Pwr · Ground) to your active partner.' },
      { key: 'tm_surf',         cat: 'tms',   name: 'TM03 Surf',         price: 700, isTm: true, move: { name: 'Surf', type: 'Water', cat: 'special', power: 90, icon: '🌊', vfx: 'wave' }, desc: 'Teaches Surf (90 Pwr · Water) to your active partner.' },
      { key: 'tm_solarbeam',    cat: 'tms',   name: 'TM22 Solar Beam',   price: 750, isTm: true, move: { name: 'Solar Beam', type: 'Grass', cat: 'special', power: 100, icon: '☀️', vfx: 'beam' }, desc: 'Teaches Solar Beam (100 Pwr · Grass) to your active partner.' },
      { key: 'tm_hyperbeam',    cat: 'tms',   name: 'TM15 Hyper Beam',   price: 900, isTm: true, move: { name: 'Hyper Beam', type: 'Normal', cat: 'special', power: 110, icon: '💫', vfx: 'beam' }, desc: 'Teaches Hyper Beam (110 Pwr · Normal) to your active partner.' }
    ];

  const CATS = [
    { id: 'balls', label: 'Balls', icon: 'pokeball' },
    { id: 'medicine', label: 'Medicine', icon: 'potion' },
    { id: 'berries', label: 'Berries', icon: 'oran' },
    { id: 'stones', label: 'Stones', icon: 'fireStone' },
    { id: 'gear', label: 'Held Items', icon: 'leftovers' },
    { id: 'tms', label: 'TMs', icon: 'tm_surf' },
    { id: 'sell', label: 'Sell', icon: 'coin' }
  ];
  const CLERK_LINES = ['Welcome! How may I help you?', 'Stocking up for a big trip?', 'Great Balls are flying off the shelves today!', 'Berries just came in fresh this morning.'];
  const SELLABLE = ['pokeball', 'greatball', 'ultraball', 'potion', 'superpotion', 'oran', 'razz', 'fireStone', 'waterStone', 'thunderStone', 'leafStone', 'moonStone'];

  let st = { cat: 'balls', sel: null, qty: 1 };
  let sc = null;

  function openMart() {
    st = { cat: st.cat || 'balls', sel: null, qty: 1 };
    sc = K().createScene({ id: 'fx-mart', theme: 'mart', title: 'Poké Mart', subtitle: 'Supplies for every Trainer', bgImage: 'pokecenter-bg.jpg',  onClose: () => { sc = null; } });
    sc.body.innerHTML = `
      <div class="mart-stage"><div class="mart-dialog"><span class="mart-dialog-who">Clerk</span><span class="mart-bubble" id="mart-bubble"></span></div></div>
      <nav class="mart-tabs" id="mart-tabs">${CATS.map(c => `<button data-cat="${c.id}" class="${c.id === st.cat ? 'on' : ''}"><span class="mart-tab-ico">${K().itemIcon(c.icon, c.id === 'tms' ? { isTm: true, move: { type: 'Water' } } : null)}</span>${c.label}</button>`).join('')}</nav>
      <div class="mart-grid" id="mart-grid"></div>
      <div class="mart-panel" id="mart-panel"></div>`;
    say(CLERK_LINES[Math.floor(Math.random() * CLERK_LINES.length)]);
    sc.body.querySelector('#mart-tabs').addEventListener('click', e => {
      const b = e.target.closest('[data-cat]'); if (!b) return;
      st.cat = b.dataset.cat; st.sel = null; st.qty = 1; K().sfx.tap();
      sc.body.querySelectorAll('#mart-tabs button').forEach(x => x.classList.toggle('on', x === b));
      b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
      if (st.cat === 'sell') say('Got anything to sell? I pay half the shelf price.');
      render();
    });
    render();
  }

  function say(t) {
    const el = sc && sc.body.querySelector('#mart-bubble'); if (!el) return;
    el.textContent = t;
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  }

  function inv() { return PA().getInventory(); }
  function itemByKey(k) { return SHOP_ITEMS.find(i => i.key === k); }

  function render() {
    if (!sc) return;
    const grid = sc.body.querySelector('#mart-grid');
    const i = inv();
    let list;
    if (st.cat === 'sell') list = SELLABLE.map(itemByKey).filter(it => it && (i[it.key] || 0) > 0);
    else list = SHOP_ITEMS.filter(it => it.cat === st.cat);
    if (!list.length) grid.innerHTML = `<p class="mart-empty">${st.cat === 'sell' ? 'Nothing to sell right now.' : 'Sold out!'}</p>`;
    else grid.innerHTML = list.map(it => {
      const owned = i[it.key] || 0;
      const price = st.cat === 'sell' ? Math.floor(it.price / 2) : it.price;
      const afford = st.cat === 'sell' || (i.coins || 0) >= it.price;
      return `<button class="mart-card${st.sel === it.key ? ' sel' : ''}${afford ? '' : ' poor'}" data-key="${it.key}">
        <span class="mart-ico">${K().itemIcon(it.key, it)}</span>
        <b>${K().esc(it.name)}</b>
        <span class="mart-price">${K().ICONS.coin()}${price}</span>
        ${owned ? `<span class="mart-owned">×${owned}</span>` : ''}
      </button>`;
    }).join('');
    grid.querySelectorAll('[data-key]').forEach(b => b.addEventListener('click', () => { st.sel = b.dataset.key; st.qty = 1; K().sfx.tap(); render(); }));
    renderPanel();
    K().refreshCoins(sc.root);
  }

  function renderPanel() {
    const p = sc.body.querySelector('#mart-panel');
    const it = st.sel && itemByKey(st.sel);
    if (!it) { p.classList.remove('open'); p.innerHTML = ''; return; }
    const selling = st.cat === 'sell';
    const i = inv();
    const owned = i[it.key] || 0;
    const unit = selling ? Math.floor(it.price / 2) : it.price;
    const single = it.isTm || it.isGear || it.key === 'masterball';
    const maxQ = selling ? owned : (single ? 1 : 99);
    st.qty = Math.max(1, Math.min(st.qty, maxQ || 1));
    const total = unit * st.qty;
    const can = selling ? owned >= st.qty : (i.coins || 0) >= total;
    p.innerHTML = `
      <div class="mart-panel-top"><span class="mart-ico lg">${K().itemIcon(it.key, it)}</span>
        <div><b>${K().esc(it.name)}</b><p>${K().esc(it.desc)}</p><small>In bag: ${owned}</small></div></div>
      <div class="mart-panel-row">
        ${single && !selling ? '<span class="mart-single">One per purchase</span>' : `<div class="mart-qty"><button data-q="-1" aria-label="Less">−</button><b>${st.qty}</b><button data-q="1" aria-label="More">+</button><button data-q="10" class="mini">+10</button></div>`}
        <button class="fx-btn ${selling ? 'gold' : 'primary'} mart-buy" ${can ? '' : 'disabled'}>${selling ? 'Sell' : (it.isTm ? 'Buy & teach' : it.isGear ? 'Buy & equip' : 'Buy')} · ${K().ICONS.coin()}${total}</button>
      </div>`;
    p.classList.add('open');
    p.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => { st.qty = Math.max(1, Math.min(maxQ || 1, st.qty + Number(b.dataset.q))); K().sfx.tap(); renderPanel(); }));
    p.querySelector('.mart-buy').addEventListener('click', () => (selling ? sell(it) : buy(it)));
  }

  function flyToCoins(fromEl, icon) {
    const target = sc.root.querySelector('.fx-coins');
    if (!fromEl || !target) return;
    const a = fromEl.getBoundingClientRect(), b = target.getBoundingClientRect();
    const f = document.createElement('div');
    f.className = 'mart-fly';
    f.innerHTML = icon;
    f.style.left = a.left + a.width / 2 - 18 + 'px';
    f.style.top = a.top + a.height / 2 - 18 + 'px';
    document.body.appendChild(f);
    requestAnimationFrame(() => { f.style.transform = `translate(${b.left - a.left - a.width / 2 + 18}px, ${b.top - a.top - a.height / 2 + 6}px) scale(.4)`; f.style.opacity = '0.2'; });
    setTimeout(() => f.remove(), 650);
  }

  function buy(it) {
    const i = inv();
    const total = it.price * st.qty;
    if ((i.coins || 0) < total) { K().sfx.error(); say("You're a little short on coins. Win some battles and come back!"); return; }
    if (it.isTm) return teachTm(it);
    i.coins -= total;
    i[it.key] = (i[it.key] || 0) + st.qty;
    if (it.isGear) {
      const s = C().loadSave() || {}; s.equippedGear = it.key; s.inventory = i; C().writeSave(s);
      say(`Equipped ${it.name} onto ${PA().getPlayerMon().name}. Good luck out there!`);
    } else {
      say(`Thank you! ${st.qty}× ${it.name} added to your Bag.`);
    }
    K().persistInventory();
    K().sfx.buy();
    flyToCoins(sc.body.querySelector('.mart-buy'), K().itemIcon(it.key, it));
    render();
  }

  function sell(it) {
    const i = inv();
    if ((i[it.key] || 0) < st.qty) return;
    i[it.key] -= st.qty;
    i.coins = (i.coins || 0) + Math.floor(it.price / 2) * st.qty;
    K().persistInventory();
    K().sfx.buy();
    say(`Sold ${st.qty}× ${it.name}. Pleasure doing business!`);
    if (!i[it.key]) st.sel = null;
    st.qty = 1;
    render();
  }

  function teachTm(it) {
    const mon = PA().getPlayerMon();
    if (!Array.isArray(mon.moves)) mon.moves = [];
    if (mon.moves.some(m => m && m.name === it.move.name)) { say(`${mon.name} already knows ${it.move.name}!`); K().sfx.error(); return; }
    const finish = (slot) => {
      const i = inv();
      i.coins -= it.price;
      i[it.key] = (i[it.key] || 0) + 1;
      if (slot == null || mon.moves.length < 4) mon.moves.push({ ...it.move });
      else mon.moves[slot] = { ...it.move };
      K().persistInventory();
      K().sfx.fanfare();
      say(`${mon.name} learned ${it.move.name}!`);
      C().showToast(`${mon.name} learned ${it.move.name}!`);
      render();
    };
    if (mon.moves.length < 4) return finish(null);
    const sheet = document.createElement('div');
    sheet.className = 'fx-sheet';
    sheet.innerHTML = `<div class="fx-sheet-card"><div class="fx-sheet-head"><b>Forget which move?</b><small>${K().esc(mon.name)} will learn ${K().esc(it.move.name)}.</small><button class="fx-x" aria-label="Close">✕</button></div>
      <div class="mart-moves">${mon.moves.map((m, k) => `<button data-slot="${k}" style="--tc:${K().TYPE_HEX[m.type] || '#94a3b8'}"><b>${K().esc(m.name)}</b><small>${K().esc(m.type || '')} · ${m.power ? m.power + ' pwr' : 'status'}</small></button>`).join('')}</div></div>`;
    sc.root.appendChild(sheet);
    requestAnimationFrame(() => sheet.classList.add('in'));
    const close = () => { sheet.classList.remove('in'); setTimeout(() => sheet.remove(), 200); };
    sheet.addEventListener('click', e => {
      if (e.target === sheet || e.target.closest('.fx-x')) return close();
      const b = e.target.closest('[data-slot]'); if (!b) return;
      close(); finish(Number(b.dataset.slot));
    });
  }

  function wire() {
    if (!window.UIKit || !window.__CORE || !window.__PA) return setTimeout(wire, 50);
    K().rebind('btn-sanc-shop', openMart);
    K().rebind('btn-explore-shop', openMart);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
  window.__openMart = openMart;
  window.__SHOP_ITEMS = SHOP_ITEMS;
})();
