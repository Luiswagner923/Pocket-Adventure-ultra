/* Pocket Adventure v25.2 — Explore world layer.
   Atmosphere (real-clock day/night, visible weather, cloud & bird shadows, fireflies),
   wild Pokémon emotes, a minimap, and route goals (completion %, hidden items, berry bushes, dig spots).
   explore.js calls: drawGround (world space, under sprites), frame (overlay above sprites),
   nearestInteract / interact (action button), onSeen / onCaught (route progress). */
(() => {
  const C = () => window.__CORE;
  const PA = () => window.__PA;
  const today = () => new Date().toLocaleDateString('en-CA');

  /* ---------------- time of day (real clock) ---------------- */
  function computePhase() {
    const d = new Date(), h = d.getHours() + d.getMinutes() / 60;
    if (h >= 5 && h < 7) return 'dawn';
    if (h >= 7 && h < 17.5) return 'day';
    if (h >= 17.5 && h < 19.5) return 'dusk';
    return 'night';
  }
  window.__PA_TIMEPHASE = computePhase();
  setInterval(() => { window.__PA_TIMEPHASE = computePhase(); }, 60000);

  /* ---------------- overlay canvas + minimap ---------------- */
  let atmo, actx, dark, dctx, mini, mctx, miniWrap, miniLabel;
  function ensureDom() {
    if (atmo) return true;
    const screen = document.getElementById('explore-screen');
    const sprites = document.getElementById('explore-sprite-layer');
    if (!screen || !sprites) return false;
    atmo = document.createElement('canvas');
    atmo.id = 'explore-atmo-canvas';
    sprites.insertAdjacentElement('afterend', atmo);
    actx = atmo.getContext('2d');
    dark = document.createElement('canvas');
    dctx = dark.getContext('2d');
    miniWrap = document.createElement('button');
    miniWrap.type = 'button';
    miniWrap.id = 'explore-minimap';
    miniWrap.setAttribute('aria-label', 'Minimap (tap to enlarge)');
    miniWrap.innerHTML = '<canvas></canvas><span class="mm-label"></span>';
    screen.appendChild(miniWrap);
    mini = miniWrap.querySelector('canvas');
    mctx = mini.getContext('2d');
    miniLabel = miniWrap.querySelector('.mm-label');
    miniWrap.addEventListener('click', e => { e.stopPropagation(); miniWrap.classList.toggle('big'); miniDirty = 0; });
    miniWrap.addEventListener('pointerdown', e => e.stopPropagation());
    return true;
  }

  /* ---------------- deterministic route features ---------------- */
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const featureCache = {};
  function features(api) {
    const rid = api.ACTIVE_ROUTE_ID;
    if (featureCache[rid]) return featureCache[rid];
    const rt = api.ROUTE_TABLES[rid] || {};
    const r = rng(1000 + (rt.num || 1) * 7919);
    const pts = [];
    const ok = (x, y) => !api.collidesAt(x, y) && !(Math.abs(x - api.WORLD_W / 2) < 130 && (y < 210 || y > api.WORLD_H - 250));
    const far = (x, y) => pts.every(p => Math.hypot(p.x - x, p.y - y) > 140) && api.signs.every(s => Math.hypot(s.x - x, s.y - y) > 70);
    const pick = (kind, n) => {
      let tries = 0;
      while (n > 0 && tries++ < 600) {
        const x = 230 + r() * (api.WORLD_W - 460), y = 150 + r() * (api.WORLD_H - 330);
        if (!ok(x, y) || !far(x, y)) continue;
        pts.push({ kind, x, y, i: pts.filter(p => p.kind === kind).length });
        n--;
      }
    };
    pick('boss', 1); pick('hidden', 3); pick('berry', 2); pick('dig', 2);
    featureCache[rid] = pts;
    return pts;
  }

  /* ---------------- save helpers ---------------- */
  function prog(s, rid) {
    if (!s.routeProgress) s.routeProgress = {};
    if (!s.routeProgress[rid]) s.routeProgress[rid] = { seen: [], caught: [], hidden: [], done: false };
    return s.routeProgress[rid];
  }
  function routeSpecies(rt) { const ids = new Set((rt.standard || []).map(x => x.id)); if (rt.rareBonus) ids.add(rt.rareBonus.id); return [...ids]; }
  function pctFor(rid, s) {
    const pa = PA(); if (!pa || !pa.ROUTE_TABLES) return 0;
    const rt = pa.ROUTE_TABLES[rid]; if (!rt) return 0;
    s = s || C().loadSave() || {};
    const p = (s.routeProgress || {})[rid]; if (!p) return 0;
    const sp = routeSpecies(rt);
    const seen = sp.filter(id => p.seen.includes(id)).length / sp.length;
    const caught = sp.filter(id => p.caught.includes(id)).length / sp.length;
    const hid = Math.min(3, p.hidden.length) / 3;
    const alpha = ((s.alphas || {})[rid] || {}).wins ? 1 : 0;
    return Math.round((seen * 0.3 + caught * 0.35 + hid * 0.2 + alpha * 0.15) * 100);
  }
  function grant(rewards, label) {
    const pa = PA(), core = C();
    const inv = pa.getInventory();
    Object.entries(rewards).forEach(([k, v]) => { inv[k] = (inv[k] || 0) + v; });
    const s = core.loadSave() || {}; s.inventory = inv; core.writeSave(s);
    if (pa.saveExploreState) pa.saveExploreState();
    if (pa.refreshTopHud) pa.refreshTopHud();
    if (label) core.showToast(label);
  }
  const NAMES = { coins: 'coins', pokeball: 'Poké Ball', greatball: 'Great Ball', ultraball: 'Ultra Ball', potion: 'Potion', superpotion: 'Super Potion', oran: 'Oran Berry', razz: 'Razz Berry', fireStone: 'Fire Stone', waterStone: 'Water Stone', thunderStone: 'Thunder Stone', leafStone: 'Leaf Stone' };
  const rewardText = r => Object.entries(r).map(([k, v]) => k === 'coins' ? `${v} coins` : `${v}× ${NAMES[k] || k}`).join(' + ');
  function checkCompletion(rid) {
    const s = C().loadSave() || {}; const p = prog(s, rid);
    if (p.done || pctFor(rid, s) < 100) return;
    p.done = true; C().writeSave(s);
    const rt = PA().ROUTE_TABLES[rid] || {};
    const r = { coins: 400 + (rt.num || 1) * 40, ultraball: 3 };
    grant(r, `🏆 ${rt.name || 'Route'} fully explored! ${rewardText(r)}`);
    try { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => C().playTone(f, 0.14, 'triangle', 0.12, i * 0.12)); } catch (_) {}
  }

  window.__EXPLORE_WORLD = {
    routePct: rid => pctFor(rid),
    mapPills(rid) {
      const s = C().loadSave() || {};
      const a = (s.alphas || {})[rid];
      const lg = PA().legendStatus ? PA().legendStatus().find(l => l.rid === rid && l.unlocked && !l.caught) : null;
      return `<span class="kmap-pct-pill">${pctFor(rid, s)}% explored</span>${lg ? `<span class="kmap-alpha-pill legend" title="A legendary Pokémon is here">🌟 ${lg.name}</span>` : ''}${a && a.wins ? `<span class="kmap-alpha-pill" title="Alpha defeated ${a.wins}×">👑${a.caught ? ' caught' : ''}</span>` : ''}`;
    },
    pct(rid) { return pctFor(rid); },
    onAlphaDone(rid) { miniDirty = 0; setTimeout(() => checkCompletion(rid), 3000); },
    _api: () => lastApi,
    _features: () => (lastApi ? features(lastApi) : []),
    onSeen(id) {
      const pa = PA(); if (!pa) return;
      const rid = lastApi ? lastApi.ACTIVE_ROUTE_ID : null; if (!rid) return;
      const s = C().loadSave() || {}; const p = prog(s, rid);
      if (!p.seen.includes(id)) { p.seen.push(id); C().writeSave(s); miniDirty = 0; checkCompletion(rid); }
    },
    onCaught(id) {
      const rid = lastApi ? lastApi.ACTIVE_ROUTE_ID : null; if (!rid) return;
      const s = C().loadSave() || {}; const p = prog(s, rid);
      if (!p.seen.includes(id)) p.seen.push(id);
      if (!p.caught.includes(id)) { p.caught.push(id); C().writeSave(s); miniDirty = 0; setTimeout(() => checkCompletion(rid), 2500); }
    },
    nearestInteract(pm) {
      if (!lastApi) return null;
      const boss = bossNear(pm);
      if (boss) {
        const info = PA().alphaInfo(lastApi.ACTIVE_ROUTE_ID);
        if (info && info.ready) return info.legendary ? { icon: '🌟', label: 'LEGEND', hint: `The legendary ${info.name} (Lv. ${info.lv}) is here… Tap to approach it.` } : { icon: '👑', label: 'ALPHA', hint: `The Alpha ${info.name} (Lv. ${info.lv}) is resting here… Tap to challenge it.` };
        if (info) return { icon: '⏳', label: 'SCAN', hint: `${info.legendary ? 'The legendary' : 'The Alpha'} ${info.name} has left. It returns in about ${info.returnsInMin} min.` };
      }
      const f = nearFeature(pm, 48);
      if (!f) return null;
      if (f.kind === 'berry') return berryReady(f) ? { icon: '🫐', label: 'PICK', hint: 'A berry bush, heavy with ripe berries!' } : null;
      if (f.kind === 'dig' && digVisible(f) && digReady(f)) return { icon: '⛏️', label: 'DIG', hint: 'The ground here looks soft. Something might be buried…' };
      return null;
    },
    interact(pm) {
      if (!lastApi) return false;
      if (bossNear(pm)) { const info = PA().alphaInfo(lastApi.ACTIVE_ROUTE_ID); if (info && info.ready) { confirmAlpha(info); return true; } }
      const f = nearFeature(pm, 48);
      if (f && f.kind === 'berry' && berryReady(f)) { pickBerry(f); return true; }
      if (f && f.kind === 'dig' && digVisible(f) && digReady(f)) { dig(f); return true; }
      scan(pm);
      return true;
    },
    drawGround, frame
  };

  /* ---------------- features: berries, dig spots, hidden items ---------------- */
  let lastApi = null, scanT = 0, scanAt = null, revealUntil = 0;
  const key = (f) => `${lastApi.ACTIVE_ROUTE_ID}:${f.kind}:${f.i}`;
  function bossFeature() { return features(lastApi).find(f => f.kind === 'boss'); }
  function bossNear(pm) { const b = bossFeature(); return b && Math.hypot(pm.x - b.x, pm.y - b.y) < 78 ? b : null; }
  function confirmAlpha(info) {
    if (document.getElementById('alpha-confirm')) return;
    const party = PA().getParty ? PA().getParty() : [];
    const ready = party.filter(m => m.hp > 0).length;
    const d = document.createElement('div');
    d.id = 'alpha-confirm';
    d.innerHTML = info.legendary ? `<div class="ac-card legend"><div class="ac-crown">🌟</div><small>A legendary Pokémon is here…</small><h3>${info.name} <span>Lv. ${info.lv}</span></h3>
      <ul><li>Extremely powerful: it can power up and enrage like an Alpha</li><li>Very hard to catch: bring Ultra Balls (or a Master Ball)</li><li>If it faints, it flees and returns in about 20 minutes</li><li>Catch it and it's yours forever</li></ul>` : `<div class="ac-card"><div class="ac-crown">👑</div><small>A powerful presence stirs…</small><h3>Alpha ${info.name} <span>Lv. ${info.lv}</span></h3>
      <ul><li>Double HP, and much tougher than normal</li><li>Enrages at half health</li><li>Telegraphs full-power attacks: heal, switch or brace</li><li>Rare rewards, and you can try to catch it</li></ul>
      <p class="ac-team">Your team: <b>${ready}</b> of ${party.length} ready to fight</p>
      <div class="ac-btns"><button type="button" class="ac-no">Not now</button><button type="button" class="ac-yes">Challenge!</button></div></div>`;
    document.getElementById('explore-screen').appendChild(d);
    const close = () => d.remove();
    d.querySelector('.ac-no').addEventListener('click', e => { e.stopPropagation(); close(); });
    d.querySelector('.ac-yes').addEventListener('click', e => {
      e.stopPropagation(); close();
      if (ready === 0) { C().showToast('Your team needs healing first! Visit the Pokémon Center.'); return; }
      try { C().playTone(110, 0.5, 'sawtooth', 0.12, 0); C().playTone(82, 0.6, 'sawtooth', 0.1, 0.2); } catch (_) {}
      PA().startAlphaBattle(lastApi.ACTIVE_ROUTE_ID);
    });
    d.addEventListener('pointerdown', e => e.stopPropagation());
  }
  function nearFeature(pm, r) { const fs = features(lastApi).filter(f => f.kind !== 'boss'); let best = null, bd = r; fs.forEach(f => { const d = Math.hypot(pm.x - f.x, pm.y - f.y); if (d < bd) { bd = d; best = f; } }); return best; }
  function berryReady(f) { const s = C().loadSave() || {}; return ((s.berryPicks || {})[key(f)]) !== today(); }
  function digReady(f) { const s = C().loadSave() || {}; return ((s.digPicks || {})[key(f)]) !== today(); }
  function groundPartner() { try { const p = PA().getPlayerMon(); return (PA().getSpeciesTypes(p.id) || []).includes('Ground'); } catch (_) { return false; } }
  function digVisible(f) { return groundPartner() || performance.now() < revealUntil; }
  function hiddenFound(f) { const s = C().loadSave() || {}; return prog(s, lastApi.ACTIVE_ROUTE_ID).hidden.includes(f.i); }
  function pickBerry(f) {
    const s = C().loadSave() || {}; s.berryPicks = s.berryPicks || {}; s.berryPicks[key(f)] = today(); s.totalBerries = (s.totalBerries || 0) + 1; C().writeSave(s);
    const r = Math.random() < 0.7 ? { oran: 2 + Math.floor(Math.random() * 2) } : { razz: 1 + Math.floor(Math.random() * 2) };
    grant(r, `🫐 Picked ${rewardText(r)}! The bush will regrow tomorrow.`);
    burst(f.x, f.y - 10, ['#3b82f6', '#ef4444', '#22c55e'], 14);
    C().playTone(700, 0.06, 'triangle', 0.08, 0); C().playTone(980, 0.1, 'triangle', 0.08, 0.06);
  }
  function dig(f) {
    const s = C().loadSave() || {}; s.digPicks = s.digPicks || {}; s.digPicks[key(f)] = today(); s.totalDigs = (s.totalDigs || 0) + 1; C().writeSave(s);
    const pool = [{ coins: 180 }, { greatball: 2 }, { superpotion: 1 }, { fireStone: 1 }, { waterStone: 1 }, { thunderStone: 1 }, { leafStone: 1 }, { ultraball: 1 }];
    const r = Object.assign({}, pool[Math.floor(Math.random() * pool.length)]);
    if (groundPartner()) Object.keys(r).forEach(k => { r[k] *= 2; });
    grant(r, `⛏️ ${PA().getPlayerMon().name} dug up ${rewardText(r)}!${groundPartner() ? ' (Ground-type bonus ×2)' : ''}`);
    burst(f.x, f.y, ['#a16207', '#78350f', '#fde68a'], 18);
    C().playTone(220, 0.08, 'square', 0.05, 0); C().playTone(660, 0.1, 'triangle', 0.08, 0.1);
  }
  function scan(pm) {
    scanT = 1.1; scanAt = { x: pm.x, y: pm.y }; revealUntil = performance.now() + 9000;
    C().playTone(520, 0.08, 'sine', 0.06, 0); C().playTone(780, 0.12, 'sine', 0.05, 0.08);
    const fs = features(lastApi).filter(f => Math.hypot(f.x - pm.x, f.y - pm.y) < 320 && ((f.kind === 'hidden' && !hiddenFound(f)) || (f.kind === 'dig' && digReady(f))));
    C().showToast(fs.length ? `✨ Your scan picked up ${fs.length} hidden thing${fs.length > 1 ? 's' : ''} nearby!` : 'Scan complete: nothing hidden close by.');
  }
  function collectHidden(f) {
    const s = C().loadSave() || {}; const p = prog(s, lastApi.ACTIVE_ROUTE_ID);
    if (p.hidden.includes(f.i)) return;
    p.hidden.push(f.i); C().writeSave(s);
    const pool = [{ ultraball: 2 }, { coins: 300 }, { superpotion: 2 }, { greatball: 4 }, { razz: 3 }, { thunderStone: 1 }, { leafStone: 1 }];
    const r = pool[(f.i * 3 + (PA().ROUTE_TABLES[lastApi.ACTIVE_ROUTE_ID].num || 1)) % pool.length];
    grant(r, `💎 Found a hidden item: ${rewardText(r)}! (${p.hidden.length}/3 on this route)`);
    burst(f.x, f.y - 6, ['#fde047', '#fff', '#38bdf8'], 20);
    C().playTone(880, 0.08, 'triangle', 0.1, 0); C().playTone(1320, 0.14, 'triangle', 0.1, 0.08);
    miniDirty = 0;
    setTimeout(() => checkCompletion(lastApi.ACTIVE_ROUTE_ID), 300);
  }
  const bursts = [];
  function burst(x, y, colors, n) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = 40 + Math.random() * 90; bursts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 50, life: 0.8, c: colors[i % colors.length] }); } }

  function drawGround(ctx, now, api) {
    if (!lastApi || lastApi.ACTIVE_ROUTE_ID !== api.ACTIVE_ROUTE_ID) return;
    const fs = features(lastApi);
    const pm = api.playerMon;
    fs.forEach(f => {
      const d = Math.hypot(pm.x - f.x, pm.y - f.y);
      if (f.kind === 'boss') {
        const info = PA().alphaInfo && PA().alphaInfo(api.ACTIVE_ROUTE_ID);
        ctx.save(); ctx.translate(f.x, f.y);
        if (info && info.ready) {
          const pulse = 1 + Math.sin(now * 0.004) * 0.08;
          const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 70 * pulse);
          g.addColorStop(0, 'rgba(245,158,11,.45)'); g.addColorStop(0.6, 'rgba(239,68,68,.18)'); g.addColorStop(1, 'rgba(239,68,68,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 4, 74 * pulse, 30 * pulse, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = `rgba(251,191,36,${0.45 + 0.3 * Math.sin(now * 0.005)})`; ctx.lineWidth = 2; ctx.setLineDash([8, 6]);
          ctx.beginPath(); ctx.ellipse(0, 4, 58, 22, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 4, 36, 12, 0, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.globalAlpha = 0.4; ctx.strokeStyle = 'rgba(120,80,40,.8)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(0, 4, 40, 15, 0, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
        return;
      }
      if (f.kind === 'berry') {
        const ready = berryReady(f);
        ctx.save(); ctx.translate(f.x, f.y);
        ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(0, 6, 26, 9, 0, 0, Math.PI * 2); ctx.fill();
        // leafy mound with soft shading so it sits in the painted grass
        const g = ctx.createRadialGradient(-6, -10, 2, 0, -4, 26);
        g.addColorStop(0, '#5fae4a'); g.addColorStop(1, '#2f6b2a');
        ctx.fillStyle = g;
        [[-12, -2, 13], [10, -3, 14], [0, -12, 15], [-2, 2, 14]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); });
        if (ready) {
          [[-9, -10], [6, -14], [12, -2], [-3, -1], [-14, -3]].forEach(([x, y], k) => {
            const bg = ctx.createRadialGradient(x - 1.5, y - 1.5, 0.5, x, y, 4.2);
            bg.addColorStop(0, '#fff'); bg.addColorStop(0.35, k % 2 ? '#ef4444' : '#3b82f6'); bg.addColorStop(1, k % 2 ? '#7f1d1d' : '#1e3a8a');
            ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(x, y, 4.2, 0, Math.PI * 2); ctx.fill();
          });
          if (d < 150) { ctx.globalAlpha = 0.4 + 0.3 * Math.sin(now * 0.006); ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, 6, 30, 11, 0, 0, Math.PI * 2); ctx.stroke(); }
        }
        ctx.restore();
      } else if (f.kind === 'dig' && digVisible(f) && digReady(f)) {
        ctx.save(); ctx.translate(f.x, f.y);
        ctx.globalAlpha = 0.55; ctx.fillStyle = 'rgba(92,58,22,.55)'; ctx.beginPath(); ctx.ellipse(0, 0, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(60,35,10,.85)'; ctx.lineWidth = 1.6; ctx.beginPath();
        ctx.moveTo(-12, -1); ctx.lineTo(-4, 2); ctx.lineTo(2, -3); ctx.lineTo(10, 1); ctx.moveTo(-4, 2); ctx.lineTo(-6, 6); ctx.moveTo(2, -3); ctx.lineTo(5, -6); ctx.stroke();
        ctx.globalAlpha = 0.35 + 0.25 * Math.sin(now * 0.005); ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(6, -4, 1.6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (f.kind === 'hidden' && !hiddenFound(f)) {
        const revealed = performance.now() < revealUntil && Math.hypot(scanAt ? scanAt.x - f.x : 1e9, scanAt ? scanAt.y - f.y : 1e9) < 320;
        const close = d < 170;
        const tw = (Math.sin(now * 0.004 + f.i * 2) + 1) / 2;
        if (revealed || (close && tw > 0.82)) {
          ctx.save(); ctx.translate(f.x, f.y - 4);
          const a = revealed ? 0.55 + 0.45 * tw : (tw - 0.82) / 0.18;
          ctx.globalAlpha = a;
          const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, 14); sg.addColorStop(0, 'rgba(255,255,255,.95)'); sg.addColorStop(0.4, 'rgba(253,224,71,.6)'); sg.addColorStop(1, 'rgba(253,224,71,0)');
          ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.moveTo(0, -8); ctx.lineTo(0, 8); ctx.stroke();
          ctx.restore();
        }
      }
    });
  }

  /* ---------------- atmosphere state ---------------- */
  const clouds = Array.from({ length: 4 }, (_, i) => ({ x: Math.random() * 1600, y: Math.random() * 1200, rx: 260 + Math.random() * 200, ry: 140 + Math.random() * 90, v: 10 + Math.random() * 8 }));
  const drops = Array.from({ length: 220 }, () => ({ x: Math.random(), y: Math.random(), l: 10 + Math.random() * 14, v: 700 + Math.random() * 400 }));
  const ripples = [];
  const flies = Array.from({ length: 26 }, () => ({ x: 0, y: 0, ph: Math.random() * 6.28, sp: 0.4 + Math.random() * 0.6, init: false }));
  let flock = null, flockT = 8, miniDirty = 0, lastW = 0, lastH = 0;

  function toScreen(api, x, y) { return [(x - api.camera.x) * api.effZoom + api.viewW / 2, (y - api.camera.y) * api.effZoom + api.viewH / 2]; }

  function frame(dt, now, api) {
    lastApi = api;
    if (!ensureDom()) return;
    const exp = document.getElementById('explore-screen');
    if (!exp || !exp.classList.contains('active')) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (lastW !== api.viewW || lastH !== api.viewH) {
      lastW = api.viewW; lastH = api.viewH;
      atmo.width = dark.width = Math.round(api.viewW * dpr); atmo.height = dark.height = Math.round(api.viewH * dpr);
      atmo.style.width = api.viewW + 'px'; atmo.style.height = api.viewH + 'px';
    }
    actx.setTransform(dpr, 0, 0, dpr, 0, 0);
    actx.clearRect(0, 0, api.viewW, api.viewH);
    const W = api.viewW, H = api.viewH, z = api.effZoom;
    const phase = window.__PA_TIMEPHASE || 'day';
    const weather = window.__PA_WEATHER || 'clear';
    const pm = api.playerMon;

    // hidden item pickup by walking over it
    if (!api.inBattle) features(api).forEach(f => { if (f.kind === 'hidden' && !hiddenFound(f) && Math.hypot(pm.x - f.x, pm.y - f.y) < 26) collectHidden(f); });

    // 1. drifting cloud shadows (fair weather, daytime)
    if (weather !== 'rain' && phase !== 'night') {
      clouds.forEach(c => {
        c.x += c.v * dt; c.y += c.v * 0.35 * dt;
        if (c.x - c.rx > api.WORLD_W) { c.x = -c.rx; c.y = Math.random() * api.WORLD_H; }
        if (c.y - c.ry > api.WORLD_H) c.y = -c.ry;
        const [sx, sy] = toScreen(api, c.x, c.y);
        const g = actx.createRadialGradient(sx, sy, 0, sx, sy, c.rx * z);
        g.addColorStop(0, 'rgba(10,25,20,.16)'); g.addColorStop(1, 'rgba(10,25,20,0)');
        actx.fillStyle = g; actx.save(); actx.translate(sx, sy); actx.scale(1, c.ry / c.rx); actx.translate(-sx, -sy);
        actx.beginPath(); actx.arc(sx, sy, c.rx * z, 0, Math.PI * 2); actx.fill(); actx.restore();
      });
    }
    // 2. bird shadows sweeping overhead now and then
    flockT -= dt;
    if (!flock && flockT <= 0 && phase !== 'night' && weather !== 'rain') {
      const fromLeft = Math.random() < 0.5;
      flock = { x: fromLeft ? -80 : W + 80, y: H * (0.15 + Math.random() * 0.5), vx: (fromLeft ? 1 : -1) * (170 + Math.random() * 60), vy: 30 + Math.random() * 30, n: 3 + Math.floor(Math.random() * 3) };
      flockT = 14 + Math.random() * 16;
    }
    if (flock) {
      flock.x += flock.vx * dt; flock.y += flock.vy * dt;
      for (let k = 0; k < flock.n; k++) {
        const bx = flock.x - Math.sign(flock.vx) * k * 34, by = flock.y + (k % 2 ? 18 : -14) * k * 0.6;
        const flap = Math.sin(now * 0.02 + k) * 5;
        actx.save(); actx.translate(bx, by); actx.scale(Math.sign(flock.vx), 1);
        actx.fillStyle = 'rgba(8,20,16,.22)';
        actx.beginPath(); actx.moveTo(-14, -flap); actx.quadraticCurveTo(-6, -3, 0, 0); actx.quadraticCurveTo(6, -3, 14, -flap); actx.quadraticCurveTo(6, 2, 0, 3); actx.quadraticCurveTo(-6, 2, -14, -flap); actx.fill();
        actx.restore();
      }
      if (flock.x < -200 || flock.x > W + 200) flock = null;
    }

    // 2b. resting Alpha (DOM sprite so it layers with the other Pokémon)
    syncAlpha(api, now);

    // 3. wild Pokémon emotes (! ? …) and sleep Zzz
    api.wildSpawns.forEach(w => {
      if (w.domEl && w.domEl.style.display === 'none') return;
      const [sx, sy] = toScreen(api, w.x, w.y);
      if (w.emote && !w.hidden) {
        const t = w.emote.t, pop = Math.min(1, (1.0 - t) * 6), s = (0.6 + 0.4 * pop) * z;
        actx.save(); actx.translate(sx, sy - 58 * z); actx.scale(s, s);
        actx.fillStyle = 'rgba(255,255,255,.96)'; actx.strokeStyle = 'rgba(15,23,42,.85)'; actx.lineWidth = 2;
        actx.beginPath(); actx.roundRect(-12, -14, 24, 24, 8); actx.fill(); actx.stroke();
        actx.beginPath(); actx.moveTo(-4, 10); actx.lineTo(0, 16); actx.lineTo(4, 10); actx.fill();
        actx.fillStyle = w.emote.ch === '!' ? '#ef4444' : '#2563eb'; actx.font = '900 17px system-ui, sans-serif'; actx.textAlign = 'center'; actx.textBaseline = 'middle';
        actx.fillText(w.emote.ch, 0, -1); actx.restore();
      }
      if (w.mode === 'sleep') {
        for (let k = 0; k < 3; k++) {
          const p = ((now * 0.0006) + k / 3) % 1;
          actx.globalAlpha = Math.sin(p * Math.PI) * 0.9;
          actx.fillStyle = '#e0f2fe'; actx.strokeStyle = 'rgba(15,23,42,.6)'; actx.lineWidth = 3;
          actx.font = `900 ${Math.round((10 + p * 8) * z)}px system-ui, sans-serif`;
          const zx = sx + (12 + p * 18) * z, zy = sy - (34 + p * 30) * z;
          actx.strokeText('z', zx, zy); actx.fillText('z', zx, zy);
        }
        actx.globalAlpha = 1;
      }
    });

    // 4. weather
    if (weather === 'rain') {
      actx.fillStyle = 'rgba(25,45,80,.28)'; actx.fillRect(0, 0, W, H);
      actx.strokeStyle = 'rgba(210,228,255,.62)'; actx.lineWidth = 1.5; actx.beginPath();
      drops.forEach(d => { d.y += (d.v / H) * dt; d.x -= (d.v * 0.18 / W) * dt; if (d.y > 1) { d.y = -0.05; d.x = Math.random() * 1.1; } if (d.x < -0.05) d.x = 1.05; const x = d.x * W, y = d.y * H; actx.moveTo(x, y); actx.lineTo(x - d.l * 0.18, y + d.l); });
      actx.stroke();
      if (Math.random() < dt * 14) ripples.push({ x: Math.random() * W, y: H * 0.2 + Math.random() * H * 0.8, t: 0 });
      for (let i = ripples.length - 1; i >= 0; i--) { const r = ripples[i]; r.t += dt; if (r.t > 0.6) { ripples.splice(i, 1); continue; } actx.globalAlpha = (1 - r.t / 0.6) * 0.5; actx.strokeStyle = '#dbeafe'; actx.beginPath(); actx.ellipse(r.x, r.y, 4 + r.t * 22, (4 + r.t * 22) * 0.4, 0, 0, Math.PI * 2); actx.stroke(); }
      actx.globalAlpha = 1;
    } else if (weather === 'sun' && phase !== 'night') {
      actx.save(); actx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 4; k++) {
        const off = ((now * 0.012) + k * 160) % (W + 400) - 200;
        const g = actx.createLinearGradient(off, 0, off + 120, H);
        g.addColorStop(0, 'rgba(255,236,170,0)'); g.addColorStop(0.5, 'rgba(255,236,170,.10)'); g.addColorStop(1, 'rgba(255,236,170,0)');
        actx.fillStyle = g; actx.beginPath(); actx.moveTo(off, 0); actx.lineTo(off + 90, 0); actx.lineTo(off + 90 + H * 0.45, H); actx.lineTo(off + H * 0.45, H); actx.fill();
      }
      actx.restore();
      actx.fillStyle = 'rgba(255,190,90,.08)'; actx.fillRect(0, 0, W, H);
    }

    // 5. time of day lighting
    const [px, py] = toScreen(api, pm.x, pm.y - 10);
    if (phase === 'dawn') { const g = actx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,170,190,.20)'); g.addColorStop(1, 'rgba(255,210,170,.06)'); actx.fillStyle = g; actx.fillRect(0, 0, W, H); }
    if (phase === 'dusk') { const g = actx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,140,60,.22)'); g.addColorStop(1, 'rgba(80,30,90,.22)'); actx.fillStyle = g; actx.fillRect(0, 0, W, H); }
    if (phase === 'night') {
      dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dctx.globalCompositeOperation = 'source-over';
      dctx.clearRect(0, 0, W, H);
      dctx.fillStyle = 'rgba(4,8,34,.55)'; dctx.fillRect(0, 0, W, H);
      dctx.globalCompositeOperation = 'destination-out';
      const light = (x, y, r, a) => { const g = dctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); dctx.fillStyle = g; dctx.beginPath(); dctx.arc(x, y, r, 0, Math.PI * 2); dctx.fill(); };
      light(px, py, 170 * Math.max(0.8, z), 0.9);
      api.wildSpawns.forEach(w => { const [sx, sy] = toScreen(api, w.x, w.y - 10); const special = w.isShiny || w.isRareBonus; light(sx, sy, (special ? 64 : 48) * z, special ? 0.75 : 0.6); });
      api.itemSpawns.forEach(it => { const [sx, sy] = toScreen(api, it.x, it.y); light(sx, sy, 36 * z, 0.5); });
      actx.drawImage(dark, 0, 0, W, H);
      // fireflies near the grass
      actx.save(); actx.globalCompositeOperation = 'lighter';
      flies.forEach((f, i) => {
        if (!f.init) { const gp = api.grassPatches[i % api.grassPatches.length]; f.bx = gp.x + Math.random() * gp.w; f.by = gp.y + Math.random() * gp.h; f.init = true; }
        f.ph += dt * f.sp;
        const fx = f.bx + Math.sin(f.ph * 1.3) * 26, fy = f.by + Math.cos(f.ph) * 18;
        const [sx, sy] = toScreen(api, fx, fy);
        const a = 0.35 + 0.65 * Math.max(0, Math.sin(f.ph * 3 + i));
        const g = actx.createRadialGradient(sx, sy, 0, sx, sy, 9 * z); g.addColorStop(0, `rgba(250,255,170,${a})`); g.addColorStop(1, 'rgba(250,255,170,0)');
        actx.fillStyle = g; actx.beginPath(); actx.arc(sx, sy, 9 * z, 0, Math.PI * 2); actx.fill();
      });
      actx.restore();
    }

    // 6. scan pulse + bursts
    if (scanT > 0 && scanAt) {
      scanT -= dt;
      const [sx, sy] = toScreen(api, scanAt.x, scanAt.y);
      const p = 1 - scanT / 1.1;
      actx.strokeStyle = `rgba(125,211,252,${(1 - p) * 0.8})`; actx.lineWidth = 3;
      actx.beginPath(); actx.ellipse(sx, sy, p * 320 * z, p * 320 * z * 0.55, 0, 0, Math.PI * 2); actx.stroke();
    }
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i]; b.life -= dt; if (b.life <= 0) { bursts.splice(i, 1); continue; }
      b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 160 * dt;
      const [sx, sy] = toScreen(api, b.x, b.y);
      actx.globalAlpha = Math.min(1, b.life * 1.6); actx.fillStyle = b.c; actx.beginPath(); actx.arc(sx, sy, 3 * z, 0, Math.PI * 2); actx.fill();
    }
    actx.globalAlpha = 1;

    // 7. minimap (redrawn a few times a second)
    if (--miniDirty <= 0) { miniDirty = 8; drawMini(api); }
    atmo.style.display = api.inBattle ? 'none' : 'block';
    miniWrap.style.display = api.inBattle ? 'none' : '';
  }

  let alphaEl = null, alphaKey = '';
  function syncAlpha(api, now) {
    const layer = document.getElementById('explore-sprite-layer');
    const b = features(api).find(f => f.kind === 'boss');
    const info = PA().alphaInfo && PA().alphaInfo(api.ACTIVE_ROUTE_ID);
    if (!alphaEl && layer) { alphaEl = document.createElement('div'); alphaEl.className = 'ow-alpha'; alphaEl.innerHTML = '<span class="ow-alpha-crown">👑</span><img alt="Alpha Pokémon" draggable="false" />'; layer.appendChild(alphaEl); }
    if (!alphaEl) return;
    if (!b || !info || !info.ready || api.inBattle) { alphaEl.style.display = 'none'; return; }
    const k = api.ACTIVE_ROUTE_ID + ':' + info.id;
    if (alphaKey !== k) { alphaKey = k; const img = alphaEl.querySelector('img'); if (PA().setAnimatedSpriteSrc) PA().setAnimatedSpriteSrc(img, info.id, false); alphaEl.title = `${info.legendary ? 'Legendary' : 'Alpha'} ${info.name}`; alphaEl.querySelector('.ow-alpha-crown').textContent = info.legendary ? '🌟' : '👑'; alphaEl.classList.toggle('is-legend', !!info.legendary); }
    const [sx, sy] = toScreen(api, b.x, b.y);
    if (sx < -200 || sx > api.viewW + 200 || sy < -200 || sy > api.viewH + 260) { alphaEl.style.display = 'none'; return; }
    alphaEl.style.display = 'block';
    const breathe = 1 + Math.sin(now * 0.002) * 0.03;
    alphaEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) scale(${(api.effZoom * 1.7).toFixed(3)}, ${(api.effZoom * 1.7 * breathe).toFixed(3)})`;
    alphaEl.style.zIndex = String(Math.round(b.y));
    // Zzz over the sleeping Alpha
    for (let k2 = 0; k2 < 3; k2++) {
      const p = ((now * 0.0005) + k2 / 3) % 1;
      actx.globalAlpha = Math.sin(p * Math.PI) * 0.95;
      actx.fillStyle = '#fde68a'; actx.strokeStyle = 'rgba(15,23,42,.7)'; actx.lineWidth = 3;
      actx.font = `900 ${Math.round((14 + p * 10) * api.effZoom)}px system-ui, sans-serif`;
      const zx = sx + (26 + p * 22) * api.effZoom, zy = sy - (80 + p * 34) * api.effZoom;
      actx.strokeText('Z', zx, zy); actx.fillText('Z', zx, zy);
    }
    actx.globalAlpha = 1;
  }

  function drawMini(api) {
    const big = miniWrap.classList.contains('big');
    const w = big ? 220 : 116, h = Math.round(w * api.WORLD_H / api.WORLD_W);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (mini.width !== Math.round(w * dpr)) { mini.width = Math.round(w * dpr); mini.height = Math.round(h * dpr); mini.style.width = w + 'px'; mini.style.height = h + 'px'; }
    mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sx = w / api.WORLD_W, sy = h / api.WORLD_H;
    try { mctx.drawImage(api.mapImg, 0, 0, w, h); } catch (_) { mctx.fillStyle = '#3f7d3a'; mctx.fillRect(0, 0, w, h); }
    mctx.fillStyle = 'rgba(4,10,20,.35)'; mctx.fillRect(0, 0, w, h);
    mctx.strokeStyle = 'rgba(134,239,172,.8)'; mctx.lineWidth = 1;
    api.grassPatches.forEach(g => mctx.strokeRect(g.x * sx, g.y * sy, g.w * sx, g.h * sy));
    const rt = api.ROUTE_TABLES[api.ACTIVE_ROUTE_ID] || {};
    mctx.fillStyle = '#fbbf24';
    if (rt.nextRoute) { mctx.beginPath(); mctx.moveTo(w / 2 - 5, 7); mctx.lineTo(w / 2 + 5, 7); mctx.lineTo(w / 2, 2); mctx.fill(); }
    if (rt.prevRoute) { mctx.beginPath(); mctx.moveTo(w / 2 - 5, h - 7); mctx.lineTo(w / 2 + 5, h - 7); mctx.lineTo(w / 2, h - 2); mctx.fill(); }
    features(api).forEach(f => {
      if (f.kind === 'berry' && berryReady(f)) { mctx.fillStyle = '#60a5fa'; mctx.beginPath(); mctx.arc(f.x * sx, f.y * sy, 2.2, 0, 7); mctx.fill(); }
    });
    api.itemSpawns.forEach(it => { mctx.fillStyle = '#fde68a'; mctx.fillRect(it.x * sx - 1, it.y * sy - 1, 2, 2); });
    const bf = features(api).find(f => f.kind === 'boss'); const ai = PA().alphaInfo && PA().alphaInfo(api.ACTIVE_ROUTE_ID);
    if (bf && ai && ai.ready) { mctx.font = '10px system-ui'; mctx.textAlign = 'center'; mctx.textBaseline = 'middle'; mctx.fillText('👑', bf.x * sx, bf.y * sy); }
    api.wildSpawns.forEach(wm => { if (wm.hidden) return; mctx.fillStyle = wm.isShiny ? '#fde047' : wm.mode === 'sleep' ? '#a5b4fc' : '#f87171'; mctx.beginPath(); mctx.arc(wm.x * sx, wm.y * sy, wm.isShiny ? 4.2 : 2.4, 0, 7); mctx.fill(); if (wm.isShiny) { mctx.strokeStyle = '#fff'; mctx.lineWidth = 1.2; mctx.stroke(); } });
    const pm = api.playerMon;
    mctx.fillStyle = '#fff'; mctx.strokeStyle = '#0f172a'; mctx.lineWidth = 1.5; mctx.beginPath(); mctx.arc(pm.x * sx, pm.y * sy, 3.4, 0, 7); mctx.fill(); mctx.stroke();
    const vw = api.viewW / api.effZoom, vh = api.viewH / api.effZoom;
    mctx.strokeStyle = 'rgba(255,255,255,.55)'; mctx.strokeRect((api.camera.x - vw / 2) * sx, (api.camera.y - vh / 2) * sy, vw * sx, vh * sy);
    const icon = { dawn: '🌅', day: '☀️', dusk: '🌇', night: '🌙' }[window.__PA_TIMEPHASE] || '';
    miniLabel.textContent = `${icon} ${rt.name || ''} · ${pctFor(api.ACTIVE_ROUTE_ID)}% explored`;
  }
})();
