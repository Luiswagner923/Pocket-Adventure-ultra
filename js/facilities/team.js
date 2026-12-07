/* Pocket Adventure v25.3 — Team screen (party of 6). */
(() => {
  const K = () => window.UIKit;
  const C = () => window.__CORE;
  const PA = () => window.__PA;
  let sc = null, selected = null;

  function typesHtml(id) {
    const t = (PA().getSpeciesTypes && PA().getSpeciesTypes(id)) || [];
    return t.map(x => `<span class="tm-type" style="background:${(PA().TYPE_COLORS || {})[x] || '#64748b'}">${x}</span>`).join('');
  }
  function hpBar(m) {
    const pct = Math.max(0, Math.min(100, Math.round(m.hp / Math.max(1, m.maxHp) * 100)));
    return `<i class="tm-hp"><em class="${pct <= 25 ? 'low' : pct <= 55 ? 'mid' : ''}" style="width:${pct}%"></em></i><small class="tm-hpt">${Math.max(0, Math.round(m.hp))} / ${m.maxHp} HP</small>`;
  }

  function openTeam() {
    if (PA().isInBattle && PA().isInBattle()) return;
    selected = null;
    sc = K().createScene({ id: 'fx-team', theme: 'team', title: 'Your Team', subtitle: 'Up to 6 Pokémon travel with you', bgImage: 'sanctuary-bg.jpg', bgFilter: 'blur(4px) saturate(1.05)', hideCoins: true, onClose: () => { sc = null; } });
    render();
  }
  window.__openTeam = openTeam;

  function render() {
    if (!sc) return;
    const party = PA().getParty();
    const box = PA().getStorageBox().filter(m => !party.some(p => p.uid === m.uid));
    const slots = [];
    for (let i = 0; i < 6; i++) {
      const m = party[i];
      if (!m) { slots.push(`<div class="tm-slot empty"><span>Empty slot</span><small>Tap a Pokémon below to add it</small></div>`); continue; }
      slots.push(`<button class="tm-slot${selected === m.uid ? ' sel' : ''}${m.hp <= 0 ? ' ko' : ''}" data-party="${m.uid}">
        ${i === 0 ? '<span class="tm-lead">LEAD</span>' : ''}
        <span class="tm-art">${K().art.img(m.id, m.isShiny, 'tm-img')}</span>
        <span class="tm-info"><b>${m.isShiny ? '✨ ' : ''}${K().esc(m.name)}</b><small>Lv. ${m.lv}</small><span class="tm-types">${typesHtml(m.id)}</span>${hpBar(m)}</span>
      </button>`);
    }
    const sel = party.find(m => m.uid === selected);
    const isLead = sel && party[0] && party[0].uid === sel.uid;
    sc.body.innerHTML = `
      <section class="tm-party">${slots.join('')}</section>
      <div class="tm-actions${sel ? ' on' : ''}">
        ${sel ? `<span class="tm-actions-name">${K().esc(sel.name)}</span>
          <button class="fx-btn primary" data-act="lead" ${isLead ? 'disabled' : ''}>${isLead ? 'Already leading' : 'Make lead'}</button>
          <button class="fx-btn" data-act="up" ${party.indexOf(sel) <= 1 ? 'disabled' : ''}>Move up</button>
          <button class="fx-btn" data-act="box" ${isLead || party.length <= 1 ? 'disabled' : ''}>Send to box</button>` : '<span class="tm-hint">Tap a team member to lead, reorder or box it. Your lead is the Pokémon you explore and battle with.</span>'}
      </div>
      <h3 class="tm-sec">PC Box <small>${box.length} Pokémon</small></h3>
      <section class="tm-box">${box.length ? box.map(m => `<button class="tm-tile${m.hp <= 0 ? ' ko' : ''}" data-box="${m.uid}" title="${K().esc(m.name)}">${K().art.img(m.id, m.isShiny, 'tm-tile-img')}<b>${K().esc(m.name)}</b><small>Lv. ${m.lv}</small></button>`).join('') : '<p class="tm-empty">Every Pokémon you own is on your team. Catch more to fill the box!</p>'}</section>`;
    sc.body.querySelectorAll('[data-party]').forEach(b => b.addEventListener('click', () => { selected = selected === b.dataset.party ? null : b.dataset.party; K().sfx.tap(); render(); }));
    sc.body.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
    sc.body.querySelectorAll('[data-box]').forEach(b => b.addEventListener('click', () => fromBox(b.dataset.box)));
  }

  function act(a) {
    const pa = PA();
    const uids = pa.getPartyUids();
    const i = uids.indexOf(selected);
    if (i < 0) return;
    if (a === 'lead') {
      const mon = pa.getStorageBox().find(m => m.uid === selected);
      pa.switchActivePartner(mon);
      pa.setPartyUids([selected, ...uids.filter(u => u !== selected)]);
      C().showToast(`${mon.name} is now leading your team!`);
      K().sfx.buy();
    } else if (a === 'up' && i > 1) {
      [uids[i - 1], uids[i]] = [uids[i], uids[i - 1]];
      pa.setPartyUids(uids);
      K().sfx.tap();
    } else if (a === 'box' && i > 0) {
      pa.setPartyUids(uids.filter(u => u !== selected));
      selected = null;
      K().sfx.tap();
    }
    render();
  }

  function fromBox(uid) {
    const pa = PA();
    const uids = pa.getPartyUids();
    const mon = pa.getStorageBox().find(m => m.uid === uid);
    if (uids.length < 6) {
      pa.setPartyUids([...uids, uid]);
      C().showToast(`${mon.name} joined your team!`);
      K().sfx.buy();
    } else if (selected && uids.indexOf(selected) > 0) {
      const i = uids.indexOf(selected);
      const out = pa.getStorageBox().find(m => m.uid === selected);
      uids[i] = uid;
      pa.setPartyUids(uids);
      C().showToast(`${mon.name} swapped in for ${out ? out.name : 'a teammate'}.`);
      selected = uid;
      K().sfx.buy();
    } else {
      C().showToast('Your team is full. Select a team member (not your lead) to swap it out.');
      K().sfx.error();
      return;
    }
    render();
  }

  function wire() {
    if (!window.UIKit || !window.__CORE || !window.__PA) return setTimeout(wire, 50);
    ['btn-explore-team', 'btn-sanc-team'].forEach(id => { const b = document.getElementById(id); if (b) b.addEventListener('click', e => { e.stopPropagation(); openTeam(); }); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
})();
