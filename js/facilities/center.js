/* Pocket Adventure v25 — Pokémon Center (rebuilt).
   Shows and heals your team; Pokémon in storage are rested quietly too. */
(() => {
  const K = () => window.UIKit;
  const C = () => window.__CORE;
  const PA = () => window.__PA;

  let sc = null, busy = false;

  // Only your team appears here (they get the healing machine slots).
  function team() {
    const pa = PA(); const p = pa.getPlayerMon();
    const party = pa.getParty ? pa.getParty() : [];
    // only your team appears at the healing station (storage Pokémon are rested automatically, like the PC in the games)
    const out = party.map((m, i) => Object.assign({}, m, { partner: i === 0, inParty: true }));
    if (!out.length && p) out.push({ uid: p.uid, id: p.id, name: p.name, lv: p.lv, hp: p.hp, maxHp: p.maxHp, isShiny: p.isShiny, partner: true });
    return out;
  }

  function openCenter() {
    busy = false;
    sc = K().createScene({ id: 'fx-center', theme: 'center', title: 'Pokémon Center', subtitle: 'We heal your Pokémon to perfect health', hideCoins: true, bgImage: 'pokecenter-bg.jpg', canClose: () => !busy, onClose: () => { sc = null; } });
    sc.body.innerHTML = `
      <div class="cn-stage">
        <div class="cn-bubble" id="cn-bubble"></div>
        <div class="cn-nurse"><span class="cn-nurse-shadow"></span>${K().art.img(113, false, 'cn-chansey')}</div>
      </div>
      <div class="cn-card">
        <div class="cn-station cm-machine">
          <div class="cn-station-head"><b>Healing Station</b><span class="cm-led">READY</span></div>
          <div class="cn-sockets">${[0, 1, 2, 3, 4, 5].map(i => `<span class="cm-slot" data-slot="${i}"><i class="cm-ball">${(window.__PA && window.__PA.getPokeballSvg) ? window.__PA.getPokeballSvg('pokeball') : ''}</i></span>`).join('')}</div>
        </div>
        <div class="cn-card-head"><b>Your Pokémon</b><span id="cn-status"></span></div>
        <div class="cn-team" id="cn-team"></div>
        <div class="cn-actions">
          <button class="fx-btn primary big" id="cn-heal">Heal my team</button>
          <button class="fx-btn" id="cn-pc">Open PC Storage</button>
        </div>
      </div>`;
    sc.body.querySelector('#cn-heal').addEventListener('click', heal);
    sc.body.querySelector('#cn-pc').addEventListener('click', () => {
      if (busy) return;
      sc.close();
      setTimeout(() => { if (window.__openStorage) window.__openStorage(); }, 280);
    });
    try { C().playCry(113); } catch (_) {}
    render();
  }

  function say(t) { const b = sc && sc.body.querySelector('#cn-bubble'); if (!b) return; b.textContent = t; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }

  function render() {
    if (!sc) return;
    const t = team();
    const hurt = t.filter(m => m.hp < m.maxHp).length;
    sc.body.querySelector('#cn-status').innerHTML = hurt ? `<span class="cn-pill warn">${hurt} need${hurt === 1 ? 's' : ''} healing</span>` : `<span class="cn-pill ok">All healthy</span>`;
    sc.body.querySelector('#cn-team').innerHTML = t.map((m, i) => {
      const pct = Math.max(0, Math.min(100, Math.round((m.hp / Math.max(1, m.maxHp)) * 100)));
      return `<div class="cn-mon${m.hp < m.maxHp ? ' hurt' : ''}" data-i="${i}">
        ${K().art.img(m.id, m.isShiny, 'cn-mon-img')}
        <div class="cn-mon-txt"><b>${K().esc(m.name)}${m.partner ? ' <em>Lead</em>' : m.inParty ? ' <em class="tm">Team</em>' : ''}</b><small>Lv. ${m.lv}</small>
        <div class="cn-hp"><i class="${pct <= 25 ? 'low' : pct <= 55 ? 'mid' : ''}" style="width:${pct}%"></i></div><small class="cn-hptxt">${Math.max(0, Math.round(m.hp))} / ${m.maxHp} HP</small></div>
      </div>`;
    }).join('');
    if (!busy) say(hurt ? `Welcome! Your Pokémon look tired. Shall I heal them?` : `Welcome to the Pokémon Center! Everyone looks healthy today.`);
  }

  function jingle() {
    const notes = [659.25, 783.99, 987.77, 880, 783.99, 1046.5, 987.77, 1318.5];
    notes.forEach((f, i) => C().playTone(f, i === notes.length - 1 ? 0.5 : 0.16, 'triangle', 0.1, i * 0.2));
  }

  function heal() {
    if (busy || !sc) return;
    busy = true;
    const btn = sc.body.querySelector('#cn-heal');
    btn.disabled = true;
    const machine = sc.body.querySelector('.cm-machine');
    const led = sc.body.querySelector('.cm-led');
    const count = Math.min(6, Math.max(1, team().filter(m => m.inParty).length || 1));
    say('Okay, I\'ll take your Pokémon for a few seconds.');
    led.textContent = 'LOADING';
    const slots = [...sc.body.querySelectorAll('.cm-slot')];
    slots.forEach(s => s.classList.remove('on', 'glow'));
    for (let i = 0; i < count; i++) setTimeout(() => { slots[i].classList.add('on'); C().playTone(880, 0.05, 'square', 0.04, 0); }, 250 + i * 220);
    const start = 250 + count * 220 + 200;
    setTimeout(() => { machine.classList.add('healing'); led.textContent = 'HEALING'; slots.forEach((s, i) => i < count && s.classList.add('glow')); jingle(); }, start);
    setTimeout(() => {
      applyHeal();
      machine.classList.remove('healing');
      led.textContent = 'RESTORED';
      slots.forEach(s => s.classList.remove('glow'));
      render();
      sc.body.querySelectorAll('.cn-mon').forEach((el, i) => setTimeout(() => el.classList.add('healed'), i * 60));
      const host = sc.body.querySelector('.cn-card'); const r = host.getBoundingClientRect();
      K().burst(host, r.width * 0.5, 60, ['#f472b6', '#86efac', '#fde047', '#fff'], 22);
      say('Your Pokémon are fighting fit! We hope to see you again!');
      setTimeout(() => { slots.forEach(s => s.classList.remove('on')); led.textContent = 'READY'; busy = false; btn.disabled = false; }, 1200);
    }, start + 1800);
  }

  function applyHeal() {
    const core = C(), pa = PA();
    const s = core.loadSave() || {};
    const p = pa.getPlayerMon();
    if (p) { p.hp = p.maxHp; p.status = null; s.partnerHp = p.maxHp; }
    if (s.partner) { s.partner.hp = s.partner.maxHp || (p && p.maxHp) || s.partner.hp; s.partner.status = null; }
    if (Array.isArray(s.caughtList)) s.caughtList.forEach(m => { m.hp = 99999; m.status = null; }); // normaliser clamps to real max HP
    if (s.sanctuaryCare && typeof s.sanctuaryCare === 'object') Object.values(s.sanctuaryCare).forEach(c => { if (c && typeof c === 'object') c.energy = 100; });
    core.writeSave(s);
    // re-normalise so stored hp equals true max
    try { const s2 = core.loadSave(); s2.caughtList = (s2.caughtList || []).map((e, i) => { const n = pa.normalizeBoxEntry(e, i); return Object.assign({}, e, { hp: n.maxHp, maxHp: n.maxHp }); }); core.writeSave(s2); } catch (_) {}
    if (pa.syncPartnerFromSave) pa.syncPartnerFromSave();
    if (pa.saveExploreState) pa.saveExploreState();
    if (pa.refreshTopHud) pa.refreshTopHud();
  }

  function wire() {
    if (!window.UIKit || !window.__CORE || !window.__PA) return setTimeout(wire, 50);
    K().rebind('btn-sanc-center', openCenter);
    K().rebind('btn-explore-center', openCenter);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
  window.__openCenter = openCenter;
})();
