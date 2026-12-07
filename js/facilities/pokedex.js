/* Pocket Adventure — Pokédex (rebuilt). */
(() => {
  const K = () => window.UIKit;
  const C = () => window.__CORE;
  const PA = () => window.__PA;
  const NIGHT = [41, 92, 43, 52, 96, 35, 19, 46, 48, 104, 109, 37];
  const MILESTONES = [[10, { coins: 500, greatball: 5 }], [30, { coins: 1200, ultraball: 5 }], [60, { coins: 2500, ultraball: 10 }], [100, { coins: 5000, masterball: 1 }], [151, { coins: 15000, masterball: 3 }]];
  const BASE = [['hp', 'HP'], ['atk', 'Attack'], ['def', 'Defense'], ['spa', 'Sp. Atk'], ['spd', 'Sp. Def'], ['spe', 'Speed']];
  let sc = null, filter = 'all', query = '', sel = 1;

  const dex = id => '#' + String(id).padStart(3, '0');
  const name = id => ((PA().SPECIES_DB || {})[id] || {}).name || '???';
  const types = id => (PA().getSpeciesTypes && PA().getSpeciesTypes(id)) || [];
  function status() {
    const s = C().loadSave() || {};
    const caught = new Set(Object.keys(s.pokedex || {}).filter(k => (s.pokedex[k].caught || 0) > 0).map(Number));
    PA().getStorageBox().forEach(m => caught.add(m.id));
    const seen = new Set(caught);
    Object.values(s.routeProgress || {}).forEach(p => (p.seen || []).forEach(id => seen.add(id)));
    (s.dexSeen || []).forEach(id => seen.add(id));
    const shiny = new Set(Object.keys(s.pokedex || {}).filter(k => s.pokedex[k].shiny).map(Number));
    return { caught, seen, shiny, s };
  }
  function habitats(id) {
    const out = [];
    const RT = PA().ROUTE_TABLES || {};
    Object.keys(RT).forEach(rid => {
      const r = RT[rid];
      const std = (r.standard || []).find(x => x.id === id);
      if (std) out.push(`${r.name} · Lv. ${std.minLv}–${std.maxLv}`);
      else if (r.rareBonus && r.rareBonus.id === id) out.push(`${r.name} · rare`);
      else if ((r.legendary || []).includes(id)) out.push(`${r.name} · legendary`);
      const a = PA().alphaInfo && PA().alphaInfo(rid);
      if (a && a.id === id) out.push(`${r.name} · 👑 Alpha`);
    });
    if (NIGHT.includes(id)) out.push('Any route at night');
    const eggs = (window.__HATCHERY && window.__HATCHERY.EGG_POOL) || {};
    Object.values(eggs).forEach(p => { if (p.species.includes(id)) out.push(`Hatches from a ${p.label}`); });
    return out;
  }
  function chain(id) {
    const E = (window.__EVOS && window.__EVOS.table) || {};
    const parent = {}; Object.keys(E).forEach(f => E[f].forEach(e => { parent[e.to] = { from: Number(f), e }; }));
    let root = id; while (parent[root]) root = parent[root].from;
    const rows = [];
    const walk = (n, depth) => { rows.push({ id: n, depth, how: parent[n] && n !== root ? parent[n].e : null }); (E[n] || []).forEach(e => walk(e.to, depth + 1)); };
    walk(root, 0);
    return rows;
  }

  function open() {
    sc = K().createScene({ id: 'fx-dex', theme: 'dex', title: 'Pokédex', subtitle: 'Kanto · 151 Pokémon', bgImage: 'biome-grass.jpg', bgFilter: 'blur(6px) brightness(.6)', hideCoins: true, onClose: () => { sc = null; } });
    const st = status();
    if (!st.seen.has(sel)) sel = [...st.caught][0] || 1;
    render();
  }
  window.__openPokedex = open;

  function render() {
    if (!sc) return;
    const st = status();
    const ids = Array.from({ length: 151 }, (_, i) => i + 1).filter(id => {
      if (filter === 'caught' && !st.caught.has(id)) return false;
      if (filter === 'seen' && !(st.seen.has(id) && !st.caught.has(id))) return false;
      if (filter === 'missing' && st.seen.has(id)) return false;
      if (query) { const q = query.toLowerCase(); if (!(st.seen.has(id) && name(id).toLowerCase().includes(q)) && !String(id).includes(q)) return false; }
      return true;
    });
    const claimed = (st.s.dexRewards || []);
    const nextMs = MILESTONES.find(([n]) => !claimed.includes(n));
    const ready = MILESTONES.filter(([n]) => st.caught.size >= n && !claimed.includes(n));
    sc.body.innerHTML = `
      <div class="dx-device">
        <div class="dx-top"><span class="dx-lens"></span><span class="dx-led r"></span><span class="dx-led y"></span><span class="dx-led g"></span>
          <div class="dx-count"><b>${st.caught.size}</b> caught · <b>${st.seen.size}</b> seen</div></div>
        <div class="dx-progress"><i style="width:${Math.round(st.caught.size / 151 * 100)}%"></i></div>
        ${ready.length ? `<button class="dx-reward" data-claim="${ready[0][0]}">🎁 ${ready[0][0]} caught: claim your reward!</button>` : nextMs ? `<p class="dx-next">Next reward at ${nextMs[0]} caught (${nextMs[0] - st.caught.size} to go)</p>` : '<p class="dx-next">Pokédex complete. Professor Oak is speechless!</p>'}
        <div class="dx-tools"><input id="dx-q" type="search" placeholder="Search name or number" value="${K().esc(query)}"><div class="dx-filters">${[['all', 'All'], ['caught', 'Caught'], ['seen', 'Seen'], ['missing', 'Unknown']].map(([k, l]) => `<button class="${filter === k ? 'on' : ''}" data-f="${k}">${l}</button>`).join('')}</div></div>
        <div class="dx-main">
          <section class="dx-grid">${ids.map(id => { const c = st.caught.has(id), s2 = st.seen.has(id); return `<button class="dx-cell${id === sel ? ' sel' : ''}${c ? ' c' : s2 ? ' s' : ' u'}" data-id="${id}"><small>${dex(id)}</small>${s2 ? K().art.img(id, false, 'dx-cell-img') : '<span class="dx-q">?</span>'}${c ? '<i class="dx-ball"></i>' : ''}</button>`; }).join('') || '<p class="dx-empty">No matches.</p>'}</section>
          ${entry(sel, st)}
        </div>
      </div>`;
    const q = sc.body.querySelector('#dx-q');
    q.addEventListener('input', () => { query = q.value; const pos = q.selectionStart; render(); const q2 = sc.body.querySelector('#dx-q'); q2.focus(); q2.setSelectionRange(pos, pos); });
    sc.body.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => { filter = b.dataset.f; K().sfx.tap(); render(); }));
    sc.body.querySelectorAll('[data-id]').forEach(b => b.addEventListener('click', () => { sel = Number(b.dataset.id); K().sfx.tap(); render(); const e = sc.body.querySelector('.dx-entry'); if (e && window.innerWidth < 760) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
    sc.body.querySelectorAll('[data-claim]').forEach(b => b.addEventListener('click', () => claim(Number(b.dataset.claim), b)));
    const cry = sc.body.querySelector('[data-cry]'); if (cry) cry.addEventListener('click', () => { try { C().playCry(sel); } catch (_) {} });
    sc.body.querySelectorAll('[data-jump]').forEach(b => b.addEventListener('click', () => { sel = Number(b.dataset.jump); render(); }));
  }

  function entry(id, st) {
    const c = st.caught.has(id), s2 = st.seen.has(id);
    if (!s2) return `<aside class="dx-entry"><div class="dx-art u"><span class="dx-q big">?</span></div><h3>${dex(id)} · ???</h3><p class="dx-lore">You haven't encountered this Pokémon yet. Explore new routes, check at night, and hatch eggs to find it.</p></aside>`;
    const sp = (PA().SPECIES_DB || {})[id] || {};
    const lore = (window.__DEX_LORE || {})[id];
    const hab = habitats(id);
    const ch = chain(id);
    const STONES = (window.__EVOS && window.__EVOS.STONE_NAMES) || {};
    return `<aside class="dx-entry">
      <div class="dx-art"><div class="dx-art-glow"></div>${K().art.img(id, st.shiny.has(id), 'dx-art-img')}<button class="dx-cry" data-cry="1" aria-label="Play cry">🔊</button></div>
      <h3><small>${dex(id)}</small> ${K().esc(sp.name || '???')} ${c ? '<i class="dx-ball inline"></i>' : '<em>Seen</em>'}</h3>
      <div class="dx-types">${types(id).map(t => `<span style="background:${(PA().TYPE_COLORS || {})[t] || '#64748b'}">${t}</span>`).join('')}${lore ? `<span class="dx-cat">${K().esc(lore.cat)} · ${lore.h} · ${lore.w}</span>` : ''}</div>
      <p class="dx-lore">${c ? K().esc(lore ? lore.txt : `${sp.name} has been registered. Field notes are still being compiled by Professor Oak.`) : 'Catch it to unlock its full Pokédex entry.'}</p>
      ${c && sp.base ? `<div class="dx-base">${BASE.map(([k, l]) => `<div><span>${l}</span><i><em style="width:${Math.min(100, Math.round(sp.base[k] / 160 * 100))}%"></em></i><b>${sp.base[k]}</b></div>`).join('')}</div>` : ''}
      <h4>Where to find it</h4>
      <ul class="dx-hab">${hab.length ? hab.slice(0, 8).map(h => `<li>${K().esc(h)}</li>`).join('') : '<li>Evolve it from an earlier form</li>'}</ul>
      ${ch.length > 1 ? `<h4>Evolution</h4><div class="dx-chain">${ch.map(r => `<button class="dx-evo${r.id === id ? ' cur' : ''}" data-jump="${r.id}" ${st.seen.has(r.id) ? '' : 'disabled'} style="--d:${r.depth}">${r.how ? `<small>${r.how.lv ? 'Lv. ' + r.how.lv : STONES[r.how.stone] || ''}</small>` : ''}${st.seen.has(r.id) ? K().art.img(r.id, false, 'dx-evo-img') : '<span class="dx-q">?</span>'}<b>${st.seen.has(r.id) ? K().esc(name(r.id)) : '???'}</b></button>`).join('')}</div>` : ''}
    </aside>`;
  }

  function claim(n, btn) {
    const m = MILESTONES.find(x => x[0] === n); if (!m) return;
    const s = C().loadSave() || {}; s.dexRewards = s.dexRewards || [];
    if (s.dexRewards.includes(n)) return;
    s.dexRewards.push(n); C().writeSave(s);
    const inv = PA().getInventory(); Object.entries(m[1]).forEach(([k, v]) => { inv[k] = (inv[k] || 0) + v; });
    K().persistInventory();
    const names = { coins: 'coins', greatball: 'Great Balls', ultraball: 'Ultra Balls', masterball: 'Master Ball' };
    C().showToast(`🎁 Professor Oak sent ${Object.entries(m[1]).map(([k, v]) => `${v} ${names[k]}`).join(' + ')}!`);
    const r = btn.getBoundingClientRect(), h = sc.root.getBoundingClientRect();
    K().burst(sc.root, r.left - h.left + r.width / 2, r.top - h.top + r.height / 2, ['#fde047', '#ef4444', '#fff'], 24);
    K().sfx.fanfare();
    setTimeout(render, 300);
  }

  function wire() {
    if (!window.UIKit || !window.__CORE || !window.__PA) return setTimeout(wire, 50);
    K().rebind('btn-sanc-pokedex', open);
    const exp = document.getElementById('btn-explore-dex'); if (exp) K().rebind('btn-explore-dex', open);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
})();
