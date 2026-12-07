/* Pocket Adventure — Trainer Bag (rebuilt): pockets, item detail, use / equip / evolve. */
(() => {
  const K = () => window.UIKit;
  const C = () => window.__CORE;
  const PA = () => window.__PA;
  const POCKETS = [
    { id: 'balls', label: 'Poké Balls', icon: 'pokeball', keys: ['pokeball', 'greatball', 'ultraball', 'masterball'] },
    { id: 'medicine', label: 'Medicine', icon: 'potion', keys: ['potion', 'superpotion', 'oran', 'razz'] },
    { id: 'evo', label: 'Evolution', icon: 'moonStone', keys: ['fireStone', 'waterStone', 'thunderStone', 'leafStone', 'moonStone', 'speciesCandy'] },
    { id: 'gear', label: 'Held Items', icon: 'leftovers', keys: ['leftovers', 'charcoal', 'mysticWater', 'miracleSeed', 'magnet', 'focusBand'] },
    { id: 'tms', label: 'TMs', icon: 'tm', keys: null },
    { id: 'key', label: 'Key Items', icon: 'townMap', keys: ['townMap', 'runningShoes', 'incubator'] }
  ];
  const HEAL = { potion: 20, superpotion: 50, oran: 10 };
  let sc = null, pocket = 'balls', sel = null;

  function inv() { return PA().getInventory(); }
  function def(k) {
    const shop = (window.__SHOP_ITEMS || []).find(i => i.key === k);
    const d = PA().getItemDef ? PA().getItemDef(k) : null;
    return { name: (shop && shop.name) || (d && d.name) || k, desc: (shop && shop.desc) || (d && d.desc) || '', shop, isTm: shop && shop.isTm };
  }
  function count(k) {
    const i = inv();
    if (k === 'speciesCandy') { const s = C().loadSave() || {}; return Object.values(s.speciesCandy || {}).reduce((a, b) => a + b, 0); }
    if (['townMap', 'runningShoes', 'incubator'].includes(k)) return 1;
    return i[k] || 0;
  }
  function pocketItems(p) {
    const keys = p.keys || (window.__SHOP_ITEMS || []).filter(i => i.isTm).map(i => i.key);
    return keys.filter(k => count(k) > 0);
  }

  function open(startPocket) {
    if (startPocket) pocket = startPocket;
    sel = null;
    sc = K().createScene({ id: 'fx-bag', theme: 'bag', title: 'Trainer Bag', subtitle: 'Everything you carry on your journey', bgImage: 'route1-map.jpg', bgFilter: 'blur(5px) saturate(1.1)', onClose: () => { sc = null; } });
    render();
  }
  window.__openBag = open;

  function render() {
    if (!sc) return;
    const p = POCKETS.find(x => x.id === pocket) || POCKETS[0];
    const items = pocketItems(p);
    if (!sel || !items.includes(sel)) sel = items[0] || null;
    const lead = PA().getPlayerMon();
    const save = C().loadSave() || {};
    sc.body.innerHTML = `
      <div class="bg-pack">
        <nav class="bg-pockets">${POCKETS.map(x => { const n = pocketItems(x).length; return `<button class="${x.id === pocket ? 'on' : ''}" data-pocket="${x.id}"><span class="bg-pk-ico">${K().itemIcon(x.icon === 'tm' ? 'tm_surf' : x.icon, x.icon === 'tm' ? { isTm: true, move: { type: 'Psychic' } } : null)}</span><span>${x.label}</span>${n ? `<em>${n}</em>` : ''}</button>`; }).join('')}</nav>
        <div class="bg-main">
          <section class="bg-list">${items.length ? items.map(k => {
            const d = def(k);
            const eq = (pocket === 'balls' && PA().getSelectedBall && PA().getSelectedBall() === k) || (pocket === 'gear' && save.equippedGear === k);
            return `<button class="bg-row${sel === k ? ' sel' : ''}" data-key="${k}"><span class="bg-ico">${K().itemIcon(k, d.shop)}</span><span class="bg-name">${K().esc(d.name)}${eq ? '<i>Equipped</i>' : ''}</span><b>×${count(k)}</b></button>`;
          }).join('') : `<p class="bg-empty">This pocket is empty.${pocket === 'evo' ? ' Evolution stones are sold at the Poké Mart.' : ''}</p>`}</section>
          ${sel ? detail(sel, lead, save) : ''}
        </div>
      </div>`;
    sc.body.querySelectorAll('[data-pocket]').forEach(b => b.addEventListener('click', () => { pocket = b.dataset.pocket; sel = null; K().sfx.tap(); render(); }));
    sc.body.querySelectorAll('[data-key]').forEach(b => b.addEventListener('click', () => { sel = b.dataset.key; K().sfx.tap(); render(); }));
    sc.body.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
    K().refreshCoins(sc.root);
  }

  function detail(k, lead, save) {
    const d = def(k);
    let actions = '';
    if (pocket === 'balls') actions = PA().getSelectedBall() === k ? '<span class="bg-note">Thrown first when you catch</span>' : '<button class="fx-btn primary" data-act="equip-ball">Use this ball first</button>';
    else if (HEAL[k]) actions = `<button class="fx-btn primary" data-act="heal">Use on a team member</button>`;
    else if (k === 'razz') actions = '<span class="bg-note">Feed it in battle from BAG to make catching easier</span>';
    else if (pocket === 'evo' && k !== 'speciesCandy') actions = `<button class="fx-btn primary" data-act="stone">Use on a team member</button>`;
    else if (k === 'speciesCandy') actions = '<span class="bg-note">Spend candy to evolve from the Storage screen</span>';
    else if (pocket === 'gear') actions = save.equippedGear === k ? `<span class="bg-note">Held by ${K().esc(lead.name)}</span>` : `<button class="fx-btn primary" data-act="equip-gear">Give to ${K().esc(lead.name)}</button>`;
    else if (pocket === 'tms') actions = '<span class="bg-note">Already taught. Buy again at the Poké Mart to teach another Pokémon.</span>';
    else if (k === 'townMap') actions = '<button class="fx-btn" data-act="map">Open the Kanto map</button>';
    return `<aside class="bg-detail"><div class="bg-detail-art">${K().itemIcon(k, d.shop)}</div><h3>${K().esc(d.name)}</h3><p>${K().esc(d.desc)}</p><small>You have ${count(k)}</small><div class="bg-actions">${actions}</div></aside>`;
  }

  function teamSheet(title, sub, filter, onPick) {
    const party = PA().getParty();
    const sheet = document.createElement('div');
    sheet.className = 'fx-sheet';
    sheet.innerHTML = `<div class="fx-sheet-card"><div class="fx-sheet-head"><b>${title}</b><small>${sub}</small><button class="fx-x" aria-label="Close">✕</button></div>
      <div class="bg-team">${party.map(m => { const f = filter(m); const pct = Math.round(m.hp / Math.max(1, m.maxHp) * 100); return `<button class="bg-tm${f.ok ? '' : ' no'}" data-uid="${m.uid}" ${f.ok ? '' : 'disabled'}>${K().art.img(m.id, m.isShiny, 'bg-tm-img')}<b>${K().esc(m.name)}</b><small>${f.note || `Lv. ${m.lv}`}</small><i class="tm-hp"><em class="${pct <= 25 ? 'low' : pct <= 55 ? 'mid' : ''}" style="width:${pct}%"></em></i></button>`; }).join('')}</div></div>`;
    sc.root.appendChild(sheet);
    requestAnimationFrame(() => sheet.classList.add('in'));
    const close = () => { sheet.classList.remove('in'); setTimeout(() => sheet.remove(), 200); };
    sheet.addEventListener('click', e => {
      if (e.target === sheet || e.target.closest('.fx-x')) return close();
      const b = e.target.closest('[data-uid]'); if (!b || b.disabled) return;
      close(); onPick(party.find(m => m.uid === b.dataset.uid));
    });
  }

  function act(a) {
    const k = sel;
    if (a === 'equip-ball') { PA().setSelectedBall(k); K().sfx.buy(); C().showToast(`${def(k).name} will be thrown first`); render(); }
    if (a === 'equip-gear') { const s = C().loadSave() || {}; s.equippedGear = k; C().writeSave(s); K().sfx.buy(); C().showToast(`${PA().getPlayerMon().name} is holding ${def(k).name}`); render(); }
    if (a === 'map') { sc.close(); setTimeout(() => { const b = document.getElementById('btn-open-kanto-map'); if (b) b.click(); }, 300); }
    if (a === 'heal') {
      teamSheet(`Use ${def(k).name}`, `Restores ${HEAL[k]} HP`, m => m.hp >= m.maxHp ? { ok: false, note: 'Full HP' } : m.hp <= 0 && k === 'oran' ? { ok: true } : { ok: true }, m => {
        const healed = PA().healMon(m.uid, HEAL[k]);
        if (healed <= 0) return;
        const i = inv(); i[k] = Math.max(0, (i[k] || 0) - 1); K().persistInventory();
        K().sfx.buy(); C().showToast(`${m.name} recovered ${healed} HP!`);
        render();
      });
    }
    if (a === 'stone') {
      const E = window.__EVOS;
      teamSheet(`Use ${def(k).name}`, 'Only Pokémon that react to this stone can use it', m => { const e = E && E.stoneEvo(m.id, k); return e ? { ok: true, note: `Can evolve into ${(PA().SPECIES_DB[e.to] || {}).name}` } : { ok: false, note: 'No effect' }; }, m => {
        const e = E.stoneEvo(m.id, k); if (!e) return;
        const i = inv(); i[k] = Math.max(0, (i[k] || 0) - 1); K().persistInventory();
        sc.close();
        setTimeout(() => window.__evolveMon(m.uid, e.to, { onDecline: () => { const i2 = PA().getInventory(); i2[k] = (i2[k] || 0) + 1; K().persistInventory(); C().showToast(`The ${def(k).name} was returned to your Bag.`); } }), 320);
      });
    }
  }

  function wire() {
    if (!window.UIKit || !window.__CORE || !window.__PA) return setTimeout(wire, 50);
    K().rebind('btn-explore-bag', () => { if (!(PA().isInBattle && PA().isInBattle())) open(); });
    K().rebind('btn-sanc-bag', () => open());
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
})();
