/* Pocket Adventure — Strange Trainer Device (storage), rebuilt as a holographic terminal. */
(() => {
  const K = () => window.UIKit;
  const C = () => window.__CORE;
  const PA = () => window.__PA;
  const STATS = [['hp', 'HP'], ['atk', 'Atk'], ['def', 'Def'], ['spa', 'Sp.Atk'], ['spd', 'Sp.Def'], ['spe', 'Speed']];
  let sc = null, filter = 'all', sort = 'dex', sel = null, confirmRelease = false;

  const types = id => (PA().getSpeciesTypes && PA().getSpeciesTypes(id)) || [];
  const typeChip = t => `<span class="st-type" style="background:${(PA().TYPE_COLORS || {})[t] || '#64748b'}">${t}</span>`;
  const dex = id => '#' + String(id).padStart(3, '0');
  function candyFor(id) { const s = C().loadSave() || {}; return (s.speciesCandy || {})[id] || 0; }
  function candyEvo(m) {
    const E = window.__EVOS; if (!E) return null;
    const e = E.next(m.id).find(x => x.lv);
    if (!e) return null;
    return { to: e.to, cost: e.lv <= 20 ? 10 : 25, lv: e.lv };
  }

  function open(startUid) {
    if (PA().isInBattle && PA().isInBattle()) return;
    sel = startUid || null; confirmRelease = false;
    sc = K().createScene({ id: 'fx-storage', theme: 'storage', title: 'Strange Trainer Device', subtitle: 'Pokémon storage terminal', bgImage: 'kanto-map.jpg', bgFilter: 'blur(6px) saturate(.9) brightness(.7)', hideCoins: true, onClose: () => { sc = null; } });
    render();
  }
  window.__openStorage = open;

  function list() {
    const party = PA().getPartyUids();
    let l = PA().getStorageBox().map(m => Object.assign({}, m, { inParty: party.includes(m.uid), lead: party[0] === m.uid }));
    if (filter === 'team') l = l.filter(m => m.inParty);
    else if (filter === 'shiny') l = l.filter(m => m.isShiny);
    else if (filter === 'hurt') l = l.filter(m => m.hp < m.maxHp);
    else if (filter !== 'all') l = l.filter(m => types(m.id).includes(filter));
    if (sort === 'lv') l.sort((a, b) => b.lv - a.lv);
    else if (sort === 'new') l.reverse();
    else l.sort((a, b) => a.id - b.id);
    return l;
  }

  function render() {
    if (!sc) return;
    const all = PA().getStorageBox();
    const species = new Set(all.map(m => m.id)).size;
    const typeSet = [...new Set(all.flatMap(m => types(m.id)))].sort();
    const l = list();
    if (!sel || !all.some(m => m.uid === sel)) sel = (l[0] || all[0] || {}).uid;
    const chips = [['all', 'All'], ['team', 'Team'], ['shiny', '✨ Shiny'], ['hurt', 'Hurt'], ...typeSet.map(t => [t, t])];
    sc.body.innerHTML = `
      <div class="st-term">
        <div class="st-status"><span><b>${all.length}</b> stored</span><span><b>${species}</b> / 151 species</span><span><b>${PA().getPartyUids().length}</b> / 6 on team</span></div>
        <div class="st-controls">
          <div class="st-chips">${chips.map(([k, l2]) => `<button class="${filter === k ? 'on' : ''}" data-filter="${k}">${l2}</button>`).join('')}</div>
          <label class="st-sort">Sort <select id="st-sort"><option value="dex"${sort === 'dex' ? ' selected' : ''}>Pokédex #</option><option value="lv"${sort === 'lv' ? ' selected' : ''}>Level</option><option value="new"${sort === 'new' ? ' selected' : ''}>Newest</option></select></label>
        </div>
        <div class="st-main">
          <section class="st-grid">${l.length ? l.map(m => `<button class="st-cell${m.uid === sel ? ' sel' : ''}${m.hp <= 0 ? ' ko' : ''}" data-uid="${m.uid}">${K().art.img(m.id, m.isShiny, 'st-cell-img')}<span class="st-cell-lv">Lv.${m.lv}</span>${m.lead ? '<span class="st-badge lead">★</span>' : m.inParty ? '<span class="st-badge">●</span>' : ''}${m.isShiny ? '<span class="st-shiny">✨</span>' : ''}</button>`).join('') : '<p class="st-empty">No Pokémon match this filter.</p>'}</section>
          ${detail()}
        </div>
      </div>`;
    sc.body.querySelectorAll('[data-filter]').forEach(b => b.addEventListener('click', () => { filter = b.dataset.filter; K().sfx.tap(); render(); }));
    sc.body.querySelector('#st-sort').addEventListener('change', e => { sort = e.target.value; render(); });
    sc.body.querySelectorAll('[data-uid]').forEach(b => b.addEventListener('click', () => { sel = b.dataset.uid; confirmRelease = false; K().sfx.tap(); render(); }));
    sc.body.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
  }

  function detail() {
    const party = PA().getPartyUids();
    const m = PA().getStorageBox().find(x => x.uid === sel);
    if (!m) return '<aside class="st-detail"><p class="st-empty">Select a Pokémon.</p></aside>';
    const isLead = party[0] === m.uid, inParty = party.includes(m.uid);
    const pa = PA();
    const nat = pa.getNatureObj ? pa.getNatureObj(m.nature) : null;
    let st = {};
    try { st = pa.calcAuthenticStats(m.id, m.lv, m.ivs, m.evs, nat); } catch (_) {}
    const maxStat = Math.max(1, ...STATS.map(([k]) => st[k] || 0));
    const pct = Math.round(m.hp / Math.max(1, m.maxHp) * 100);
    const save = C().loadSave() || {};
    const inSanc = save.sanctuaryResidentUid === m.uid;
    const ce = candyEvo(m); const candy = candyFor(m.id);
    const stones = window.__EVOS ? window.__EVOS.stonesFor(m.id) : [];
    const sp = pa.SPECIES_DB[m.id] || {};
    return `<aside class="st-detail">
      <div class="st-holo"><div class="st-holo-beam"></div>${K().art.img(m.id, m.isShiny, 'st-holo-img')}<div class="st-holo-base"></div></div>
      <div class="st-head"><small>${dex(m.id)}</small><h3>${m.isShiny ? '✨ ' : ''}${K().esc(m.name)}</h3><span class="st-lv">Lv. ${m.lv}</span></div>
      <div class="st-tags">${types(m.id).map(typeChip).join('')}<span class="st-nat">${K().esc(m.nature || 'Hardy')}</span>${isLead ? '<span class="st-role">Lead</span>' : inParty ? '<span class="st-role team">Team</span>' : ''}${inSanc ? '<span class="st-role sanc">Sanctuary</span>' : ''}</div>
      <div class="st-hp"><i><em class="${pct <= 25 ? 'low' : pct <= 55 ? 'mid' : ''}" style="width:${pct}%"></em></i><small>${Math.max(0, Math.round(m.hp))} / ${m.maxHp} HP</small></div>
      <div class="st-stats">${STATS.map(([k, l]) => `<div class="st-stat"><span>${l}</span><i><em style="width:${Math.round((st[k] || 0) / maxStat * 100)}%"></em></i><b>${st[k] || '—'}</b><small title="IV">${(m.ivs || {})[k] ?? '—'}</small></div>`).join('')}<p class="st-ivnote">Right column shows IVs (0–31)</p></div>
      <div class="st-moves">${(m.moves || []).map(mv => `<span style="--tc:${(pa.TYPE_COLORS || {})[mv.type] || '#64748b'}"><b>${K().esc(mv.name)}</b><small>${K().esc(mv.type || '')}${mv.power ? ' · ' + mv.power : ''}</small></span>`).join('')}</div>
      <div class="st-evo">${ce ? `<span>🍬 ${candy} candy · evolves at Lv. ${ce.lv}</span><button class="fx-btn gold" data-act="candy" ${candy >= ce.cost ? '' : 'disabled'}>Evolve now (${ce.cost} candy)</button>` : stones.length ? `<span>Evolves with a ${stones.map(s => window.__EVOS.STONE_NAMES[s]).join(' or ')}: use it from the Bag</span>` : `<span>${sp.name || 'This Pokémon'} doesn't evolve further</span>`}</div>
      <div class="st-actions">
        ${isLead ? '<button class="fx-btn" disabled>Leading your team</button>' : `<button class="fx-btn primary" data-act="lead">Make lead</button>`}
        ${inParty ? (isLead ? '' : '<button class="fx-btn" data-act="unteam">Send to box</button>') : `<button class="fx-btn" data-act="team" ${party.length >= 6 ? 'disabled' : ''}>${party.length >= 6 ? 'Team full' : 'Add to team'}</button>`}
        <button class="fx-btn" data-act="sanc" ${inSanc ? 'disabled' : ''}>${inSanc ? 'In Sanctuary' : 'Put in Sanctuary'}</button>
        ${isLead ? '' : `<button class="fx-btn danger${confirmRelease ? ' confirm' : ''}" data-act="release">${confirmRelease ? `Tap again to release ${K().esc(m.name)}` : 'Release'}</button>`}
      </div>
    </aside>`;
  }

  function act(a) {
    const pa = PA();
    const m = pa.getStorageBox().find(x => x.uid === sel); if (!m) return;
    const uids = pa.getPartyUids();
    if (a === 'lead') { pa.switchActivePartner(m); pa.setPartyUids([m.uid, ...uids.filter(u => u !== m.uid)]); K().sfx.buy(); C().showToast(`${m.name} is leading your team!`); }
    if (a === 'team') { pa.setPartyUids([...uids, m.uid]); K().sfx.buy(); C().showToast(`${m.name} joined your team!`); }
    if (a === 'unteam') { pa.setPartyUids(uids.filter(u => u !== m.uid)); K().sfx.tap(); }
    if (a === 'sanc') { const s = C().loadSave() || {}; s.sanctuaryResidentUid = m.uid; C().writeSave(s); K().sfx.buy(); C().showToast(`${m.name} moved into your Sanctuary!`); }
    if (a === 'release') {
      if (!confirmRelease) { confirmRelease = true; K().sfx.error(); render(); return; }
      if (pa.releaseMon(m.uid)) { C().showToast(`Bye-bye, ${m.name}! It returned to the wild.`); sel = null; }
      confirmRelease = false;
    }
    if (a === 'candy') {
      const ce = candyEvo(m); if (!ce || candyFor(m.id) < ce.cost) return;
      const s = C().loadSave() || {}; s.speciesCandy = s.speciesCandy || {}; s.speciesCandy[m.id] -= ce.cost; C().writeSave(s);
      sc.close();
      setTimeout(() => window.__evolveMon(m.uid, ce.to, { onDecline: () => { const s2 = C().loadSave() || {}; s2.speciesCandy[m.id] = (s2.speciesCandy[m.id] || 0) + ce.cost; C().writeSave(s2); C().showToast('Candy refunded.'); } }), 320);
      return;
    }
    render();
  }

  function wire() {
    if (!window.UIKit || !window.__CORE || !window.__PA) return setTimeout(wire, 50);
    K().rebind('btn-explore-box', () => open());
    K().rebind('btn-sanc-roster', () => open());
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
})();
