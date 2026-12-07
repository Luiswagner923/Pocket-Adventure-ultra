/* Pocket Adventure — Living Sanctuary (v25.3)
   Depth layers, light & mist, swaying foreground, the whole team roaming, compact status card.
   Layered on top of js/screens/sanctuary.js without changing its logic. */
(() => {
  const PA = () => window.__PA;
  const C = () => window.__CORE;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const LITE = document.documentElement.classList.contains('pa-lite');
  const SHOW_TEAM = false; // extra party Pokémon roaming the Sanctuary (turned off by request)
  let arena, bgLayer, farImg, nearImg, built = false;
  let friends = [], partyKey = '', lastTs = 0, keyCheckT = 0;
  let ptrX = 0, ptrY = 0, curX = 0, curY = 0;

  const screen = () => document.getElementById('sanctuary-screen');
  const active = () => { const s = screen(); return !!(s && s.classList.contains('active')); };
  const timeMode = () => { const t = document.getElementById('sanctuary-time-tint'); const m = t && t.className.match(/time-(\w+)/); return m ? m[1] : 'day'; };
  const residentResting = () => { const t = document.getElementById('sanctuary-mood-tint'); return !!(t && t.classList.contains('mode-rest')); };
  function bounds() {
    const r = arena.getBoundingClientRect(); const w = r.width || 360, h = r.height || 220;
    return { w, h, minX: 48, maxX: Math.max(60, w - 48), minY: Math.max(140, h * 0.44), maxY: Math.max(176, h - 30) };
  }

  // ---------------------------------------------------------------- backdrop
  function build() {
    const s = screen(); if (!s) return false;
    arena = document.getElementById('sanc-arena');
    bgLayer = s.querySelector('.sanctuary-bg-layer');
    farImg = bgLayer && bgLayer.querySelector('.sanctuary-bg-img');
    if (!arena || !farImg) return false;
    nearImg = document.createElement('div'); nearImg.className = 'sanctuary-bg-img sl-near'; nearImg.setAttribute('aria-hidden', 'true');
    farImg.after(nearImg);
    if (LITE) nearImg.style.display = 'none';
    const add = (cls, html = '') => { const d = document.createElement('div'); d.className = cls; d.setAttribute('aria-hidden', 'true'); d.innerHTML = html; return d; };
    nearImg.after(add('sl-rays', '<i></i><i></i><i></i><i></i>'), add('sl-mist', '<i></i><i></i>'));
    bgLayer.appendChild(add('sl-vignette'));
    // foreground foliage (in front of the Pokémon)
    const blades = (flip) => { let p = ''; for (let i = 0; i < 9; i++) { const x = 6 + i * 13 + (i % 3) * 3, hgt = 70 + ((i * 37) % 60), lean = (i % 2 ? 1 : -1) * (8 + (i * 7) % 14); p += `<path d="M${x} 160 Q${x + lean * 0.4} ${160 - hgt * 0.55} ${x + lean} ${160 - hgt} Q${x + lean * 0.3 + 5} ${160 - hgt * 0.5} ${x + 9} 160Z" fill="url(#slg${flip ? 'b' : 'a'})" opacity="${0.75 + (i % 3) * 0.08}"/>`; } return p; };
    const svg = (flip) => `<svg viewBox="0 0 130 160" preserveAspectRatio="xMidYMax meet"><defs><linearGradient id="slg${flip ? 'b' : 'a'}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#0b2a12"/><stop offset=".55" stop-color="#1f5a24"/><stop offset="1" stop-color="#5fa03a"/></linearGradient></defs>${blades(flip)}</svg>`;
    arena.appendChild(add('sl-fg sl-fg-l', svg(false)));
    arena.appendChild(add('sl-fg sl-fg-r', svg(true)));
    bgLayer.appendChild(add('sl-fg sl-fg-wide sl-fg-l', svg(false)));
    bgLayer.appendChild(add('sl-fg sl-fg-wide sl-fg-r', svg(true)));
    // drifting leaves
    const leaves = add('sl-leaves'); for (let i = 0; i < 6; i++) leaves.innerHTML += `<i style="left:${8 + i * 16}%;animation-delay:${(i * 2.3).toFixed(1)}s;animation-duration:${(11 + (i % 3) * 3)}s"></i>`;
    bgLayer.appendChild(leaves);
    // parallax input
    s.addEventListener('pointermove', e => { ptrX = (e.clientX / innerWidth - 0.5) * 2; ptrY = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });
    window.addEventListener('deviceorientation', e => { if (e.gamma == null) return; ptrX = clamp(e.gamma / 25, -1, 1); ptrY = clamp((e.beta - 40) / 25, -1, 1); }, { passive: true });
    compactCard();
    return true;
  }

  // ---------------------------------------------------------------- compact status card
  function compactCard() {
    const card = document.querySelector('#sanctuary-screen .sanc-status-card'); if (!card || card.dataset.sl) return;
    card.dataset.sl = '1'; card.classList.add('sl-compact');
    card.querySelectorAll('.sanc-meter-head > span:first-child').forEach(sp => {
      const m = sp.textContent.trim().match(/^(\S+)\s+(.*)$/); if (m) sp.innerHTML = `<i>${m[1]}</i><em>${m[2]}</em>`;
    });
    const hint = document.createElement('button'); hint.type = 'button'; hint.className = 'sl-expand'; hint.setAttribute('aria-label', 'Show details'); hint.textContent = '▾';
    card.appendChild(hint);
    card.addEventListener('click', e => { if (e.target.closest('button:not(.sl-expand)')) return; card.classList.toggle('sl-compact'); hint.textContent = card.classList.contains('sl-compact') ? '▾' : '▴'; try { C().playTone(520, 0.03, 'triangle', 0.04, 0); } catch (_) {} });
  }

  // ---------------------------------------------------------------- friends (whole team roams)
  function wantedFriends() {
    const pa = PA(); if (!pa || !pa.getPartyUids) return [];
    const sv = (C() && C().loadSave()) || {};
    const res = sv.sanctuaryResidentUid || sv.activePartnerUid;
    const box = pa.getStorageBox();
    return pa.getPartyUids().filter(u => u !== res).map(u => box.find(m => m.uid === u)).filter(Boolean).slice(0, 5);
  }
  function syncFriends() {
    const want = wantedFriends();
    const key = want.map(m => m.uid + ':' + m.id + ':' + (m.isShiny ? 1 : 0)).join('|');
    if (key === partyKey) return;
    partyKey = key;
    friends.forEach(f => f.el.remove()); friends = [];
    const b = bounds();
    want.forEach((m, i) => {
      const el = document.createElement('div'); el.className = 'sl-friend';
      el.innerHTML = `<div class="sl-f-shadow"></div><span class="sl-f-emote"></span><span class="sl-f-tag">${m.name}</span><img class="sl-f-img" alt="${m.name}" draggable="false">`;
      arena.appendChild(el);
      const img = el.querySelector('img');
      try { PA().setAnimatedSpriteSrc(img, m.id, m.isShiny); } catch (_) { img.src = PA().homeArt(m.id, m.isShiny); }
      const sp = (PA().SPECIES_DB || {})[m.id] || {};
      const f = { m, el, img, emote: el.querySelector('.sl-f-emote'), tag: el.querySelector('.sl-f-tag'), loco: sp.loco || 'walk',
        x: b.minX + Math.random() * (b.maxX - b.minX), y: b.minY + Math.random() * (b.maxY - b.minY), tx: 0, ty: 0,
        wait: 0.5 + i * 0.7, face: 1, faceS: 1, stride: 0, hop: 0, hopV: 0, emoteT: 0, tagT: 0, meetCd: 4 + Math.random() * 4 };
      f.tx = f.x; f.ty = f.y;
      img.addEventListener('click', e => { e.stopPropagation(); poke(f); });
      friends.push(f);
    });
  }
  function emote(f, sym, t = 1.6) { f.emote.textContent = sym; f.emoteT = t; f.el.classList.add('emoting'); }
  function poke(f) {
    f.hopV = 200; f.wait = 1.4; f.tx = f.x; f.ty = f.y; f.tagT = 2.4; f.el.classList.add('tagged');
    emote(f, ['❤️', '✨', '♪', '😊'][Math.floor(Math.random() * 4)]);
    try { C().playCry(f.m.id); } catch (_) {}
  }
  function residentPos() {
    const a = document.getElementById('sanc-actor'); if (!a) return null;
    const m = (a.style.transform || '').match(/translate3d\(([-\d.]+)px,\s*([-\d.]+)px/);
    return m ? { x: +m[1], y: +m[2] } : null;
  }
  function tickFriends(dt, ts) {
    const b = bounds();
    const sleepy = timeMode() === 'night' || residentResting();
    const editing = arena.classList.contains('decor-editing');
    const rp = residentPos();
    friends.forEach((f, i) => {
      let speed = 0;
      f.el.classList.toggle('asleep', sleepy);
      f.el.style.pointerEvents = editing ? 'none' : '';
      if (!sleepy) {
        const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy);
        if (d > 5) {
          speed = f.loco === 'fly' ? 62 : f.loco === 'crawl' ? 36 : 50;
          f.x += dx / d * speed * dt; f.y += dy / d * speed * dt; f.face = dx < 0 ? 1 : -1;
        } else if ((f.wait -= dt) <= 0) {
          if (rp && Math.random() < 0.18) { // drift over to the resident Pokémon
            f.tx = clamp(rp.x + (Math.random() < 0.5 ? -1 : 1) * (80 + Math.random() * 50), b.minX, b.maxX);
            f.ty = clamp(rp.y + (Math.random() - 0.5) * 40, b.minY, b.maxY);
          } else { f.tx = b.minX + Math.random() * (b.maxX - b.minX); f.ty = b.minY + Math.random() * (b.maxY - b.minY); }
          f.wait = 1.8 + Math.random() * 3.4;
          if (Math.random() < 0.15) f.hopV = 150;
        }
        // meeting another Pokémon
        f.meetCd -= dt;
        if (f.meetCd <= 0) {
          const others = friends.filter(o => o !== f).map(o => ({ x: o.x, y: o.y, o }));
          if (rp) others.push({ x: rp.x, y: rp.y, o: null });
          const near = others.find(o => Math.hypot(o.x - f.x, o.y - f.y) < 70);
          if (near) {
            const sym = ['❤️', '♪', '!', '😊'][Math.floor(Math.random() * 4)];
            emote(f, sym); f.hopV = 160; f.face = near.x < f.x ? 1 : -1;
            if (near.o) { emote(near.o, sym === '!' ? '?' : sym); near.o.hopV = 140; near.o.meetCd = 7 + Math.random() * 6; }
            f.meetCd = 7 + Math.random() * 6;
          } else f.meetCd = 1.5;
        }
      }
      // personal space: nudge apart from other Pokémon
      const crowd = friends.filter(o => o !== f).map(o => [o.x, o.y]); if (rp) crowd.push([rp.x, rp.y]);
      crowd.forEach(([ox, oy]) => { const ddx = f.x - ox, ddy = f.y - oy, dd = Math.hypot(ddx, ddy) || 1; if (dd < 58) { const push = (58 - dd) * 2.2 * dt; f.x = clamp(f.x + ddx / dd * push, b.minX, b.maxX); f.y = clamp(f.y + ddy / dd * push * 0.6, b.minY, b.maxY); } });
      // physics & render
      if (f.hop > 0 || f.hopV !== 0) { f.hopV -= 620 * dt; f.hop += f.hopV * dt; if (f.hop <= 0) { f.hop = 0; f.hopV = 0; } }
      f.faceS += (f.face - f.faceS) * Math.min(1, dt * 12);
      const fs = Math.abs(f.faceS) < 0.16 ? (f.faceS < 0 ? -0.16 : 0.16) : f.faceS;
      if (speed > 2) f.stride += dt * speed * 0.15;
      const step = speed > 2 && f.loco !== 'fly' ? Math.abs(Math.sin(f.stride)) * 5 : 0;
      const hover = f.loco === 'fly' ? 10 + Math.sin(ts * 0.004 + i) * 5 : 0;
      const br = Math.sin(ts * 0.0034 + i * 1.7) * 0.03;
      const depth = clamp((f.y - b.minY) / Math.max(1, b.maxY - b.minY), 0, 1);
      const sc = (0.68 + 0.22 * depth);
      const sy = sleepy ? 0.9 + br * 0.6 : 1 + br;
      f.el.style.transform = `translate3d(${f.x.toFixed(1)}px, ${f.y.toFixed(1)}px, 0)`;
      f.el.style.zIndex = String(Math.round(f.y));
      f.img.style.transform = `translateX(-50%) translateY(${(-(f.hop + step + hover)).toFixed(1)}px) scale(${(fs * sc).toFixed(3)}, ${(sy * sc).toFixed(3)})`;
      f.el.style.setProperty('--sh', (sc * (1 - Math.min(0.35, (f.hop + hover) / 200))).toFixed(3));
      if (f.emoteT > 0 && (f.emoteT -= dt) <= 0) f.el.classList.remove('emoting');
      if (f.tagT > 0 && (f.tagT -= dt) <= 0) f.el.classList.remove('tagged');
    });
  }

  // ---------------------------------------------------------------- loop
  function loop(ts) {
    requestAnimationFrame(loop);
    if (!active()) { lastTs = 0; return; }
    if (!built) { built = build(); if (!built) return; }
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016; lastTs = ts;
    // parallax: pointer/tilt plus a slow idle sway
    if (LITE) { screen().dataset.slTime = timeMode(); return; } // performance mode: no per-frame parallax
    const sway = Math.sin(ts * 0.00025);
    curX += (ptrX - curX) * Math.min(1, dt * 3); curY += (ptrY - curY) * Math.min(1, dt * 3);
    farImg.style.translate = `${(-curX * 6 + sway * 4).toFixed(1)}px ${(-curY * 4).toFixed(1)}px`;
    nearImg.style.translate = `${(-curX * 16 + sway * 9).toFixed(1)}px ${(-curY * 8).toFixed(1)}px`;
    screen().dataset.slTime = timeMode();
    if (SHOW_TEAM && (keyCheckT -= dt) <= 0) { keyCheckT = 1.2; try { syncFriends(); } catch (e) { console.warn('sanctuary friends', e); } }
    tickFriends(dt, ts);
  }
  requestAnimationFrame(loop);
  window.__sanctuaryLife = { friends: () => friends, poke: i => friends[i] && poke(friends[i]) };
})();
