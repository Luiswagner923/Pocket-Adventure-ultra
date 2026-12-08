/* Pocket Adventure — Gym Arenas (v26)
   Gyms are walked exactly like Explore: same engine, same sprites, same controls.
   This file paints each gym's top-down arena floor, lays out the guardians and the Apex dais,
   and runs the gym HUD. explore.js owns movement, AI, battles and drawing of the Pokémon.
   Custom art: drop a top-down floor image at ./maps/gym-<id>.jpg (1600×1195) and it replaces the painted floor. */
(() => {
  const W = 1600, H = 1195;
  const BOUNDS = { x0: 205, x1: 1395, y0: 120, y1: 1080 };
  const DAIS = { x: 800, y: 235, r: 125 };
  const ENTRY = { x: 800, y: 1035 };

  const THEMES = {
    Rock:     { wall: '#3b3228', floorA: '#a08d72', floorB: '#94816a', grout: 'rgba(60,48,36,.35)', carpet: '#6b5a45', trim: '#e7d3ab', glow: '#d6c3a0', icon: '🪨', deco: 'boulders' },
    Water:    { wall: '#0b3550', floorA: '#d7eef7', floorB: '#c6e4f0', grout: 'rgba(14,90,130,.22)', carpet: '#1d74a8', trim: '#7dd3fc', glow: '#38bdf8', icon: '💧', deco: 'pools' },
    Electric: { wall: '#151b26', floorA: '#4b5563', floorB: '#424b58', grout: 'rgba(250,204,21,.18)', carpet: '#1f2937', trim: '#facc15', glow: '#fde047', icon: '⚡', deco: 'circuits' },
    Grass:    { wall: '#1f3b1c', floorA: '#8cbf6c', floorB: '#7fb35f', grout: 'rgba(30,70,20,.22)', carpet: '#5b8f3d', trim: '#bbf7d0', glow: '#4ade80', icon: '🌿', deco: 'flowers' },
    Poison:   { wall: '#24132f', floorA: '#6f5590', floorB: '#654b85', grout: 'rgba(20,6,30,.32)', carpet: '#3b1d4f', trim: '#d8b4fe', glow: '#a855f7', icon: '☠️', deco: 'sludge' },
    Psychic:  { wall: '#3b0d3f', floorA: '#f3d6fb', floorB: '#e5c3f2', grout: 'rgba(120,30,130,.18)', carpet: '#a21caf', trim: '#f5d0fe', glow: '#e879f9', icon: '🔮', deco: 'warps' },
    Fire:     { wall: '#2a0f07', floorA: '#8a3a1c', floorB: '#7a3216', grout: 'rgba(20,4,0,.4)', carpet: '#4a1a0b', trim: '#fdba74', glow: '#f97316', icon: '🔥', deco: 'lava' },
    Ground:   { wall: '#3a2a14', floorA: '#c9a96e', floorB: '#bd9c61', grout: 'rgba(90,60,20,.28)', carpet: '#8a6a37', trim: '#fde68a', glow: '#d97706', icon: '⛰️', deco: 'cracks' },
    Ice:      { wall: '#0c2a44', floorA: '#e6f4fc', floorB: '#d6ecf9', grout: 'rgba(56,140,200,.22)', carpet: '#5aa7d6', trim: '#e0f2fe', glow: '#7dd3fc', icon: '❄️', deco: 'ice' },
    Fighting: { wall: '#2e1a0c', floorA: '#c8964f', floorB: '#bb8a45', grout: 'rgba(70,40,10,.32)', carpet: '#7c2d12', trim: '#fde68a', glow: '#f59e0b', icon: '🥊', deco: 'mats' },
    Ghost:    { wall: '#0f0820', floorA: '#3b2a55', floorB: '#33244b', grout: 'rgba(0,0,0,.35)', carpet: '#1e1033', trim: '#c4b5fd', glow: '#8b5cf6', icon: '👻', deco: 'candles' },
    Dragon:   { wall: '#0d0b22', floorA: '#2c2a52', floorB: '#262448', grout: 'rgba(250,204,21,.12)', carpet: '#7f1d1d', trim: '#fbbf24', glow: '#f59e0b', icon: '🐉', deco: 'gold' },
    Mixed:    { wall: '#1a1a24', floorA: '#e8e6ef', floorB: '#dddbe6', grout: 'rgba(80,80,110,.18)', carpet: '#b91c1c', trim: '#fde047', glow: '#fbbf24', icon: '🏆', deco: 'marble' }
  };
  const theme = gym => THEMES[gym && gym.type] || THEMES.Mixed;

  // Pillars line both sides of the arena (solid, like rocks on a route)
  const PILLARS = [];
  [300, 560, 820].forEach(y => { PILLARS.push({ x: 262, y, r: 36 }); PILLARS.push({ x: 1338, y, r: 36 }); });

  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const seedOf = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

  /* ---------------- floor painter ---------------- */
  const floorCache = {};
  function paintFloor(gym) {
    const key = gym.id + ':' + gym.type;
    if (floorCache[key]) return floorCache[key];
    const T = theme(gym), R = rng(seedOf(gym.id));
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    // walls
    c.fillStyle = T.wall; c.fillRect(0, 0, W, H);
    const fx0 = 150, fy0 = 60, fx1 = 1450, fy1 = 1135;
    // floor tiles
    const tile = 80;
    for (let y = fy0; y < fy1; y += tile) for (let x = fx0; x < fx1; x += tile) {
      c.fillStyle = ((x / tile + y / tile) | 0) % 2 ? T.floorA : T.floorB;
      c.fillRect(x, y, tile, tile);
      c.fillStyle = `rgba(255,255,255,${(R() * 0.05).toFixed(3)})`; c.fillRect(x + 4, y + 4, tile - 8, tile - 8);
    }
    c.strokeStyle = T.grout; c.lineWidth = 2;
    for (let x = fx0; x <= fx1; x += tile) { c.beginPath(); c.moveTo(x, fy0); c.lineTo(x, fy1); c.stroke(); }
    for (let y = fy0; y <= fy1; y += tile) { c.beginPath(); c.moveTo(fx0, y); c.lineTo(fx1, y); c.stroke(); }
    // themed side decoration
    deco(c, T, R);
    // runway carpet from the entrance to the dais
    const cw = 230;
    c.fillStyle = T.carpet; c.fillRect(W / 2 - cw / 2, DAIS.y, cw, fy1 - DAIS.y);
    c.strokeStyle = T.trim; c.lineWidth = 6; c.strokeRect(W / 2 - cw / 2 + 10, DAIS.y, cw - 20, fy1 - DAIS.y + 10);
    c.globalAlpha = 0.25; c.fillStyle = T.trim;
    for (let y = DAIS.y + 160; y < fy1; y += 120) { c.beginPath(); c.moveTo(W / 2, y - 26); c.lineTo(W / 2 + 26, y); c.lineTo(W / 2, y + 26); c.lineTo(W / 2 - 26, y); c.closePath(); c.fill(); }
    c.globalAlpha = 1;
    // centre battle circle with a Poké Ball emblem
    const cy = 650;
    c.strokeStyle = T.trim; c.lineWidth = 7; c.globalAlpha = 0.55;
    c.beginPath(); c.arc(W / 2, cy, 210, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(W / 2 - 210, cy); c.lineTo(W / 2 + 210, cy); c.stroke();
    c.beginPath(); c.arc(W / 2, cy, 46, 0, Math.PI * 2); c.stroke();
    c.globalAlpha = 1;
    // Apex dais
    const g = c.createRadialGradient(DAIS.x, DAIS.y, 20, DAIS.x, DAIS.y, DAIS.r + 40);
    g.addColorStop(0, T.glow); g.addColorStop(0.55, T.carpet); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.beginPath(); c.arc(DAIS.x, DAIS.y, DAIS.r + 40, 0, Math.PI * 2); c.fill();
    c.fillStyle = T.wall; c.beginPath(); c.arc(DAIS.x, DAIS.y, DAIS.r - 8, 0, Math.PI * 2); c.fill();
    c.strokeStyle = T.trim; c.lineWidth = 8; c.beginPath(); c.arc(DAIS.x, DAIS.y, DAIS.r - 8, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 3; c.beginPath(); c.arc(DAIS.x, DAIS.y, DAIS.r - 30, 0, Math.PI * 2); c.stroke();
    c.font = '64px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.globalAlpha = 0.35;
    c.fillText(T.icon, DAIS.x, DAIS.y + 4); c.globalAlpha = 1;
    // pillars
    PILLARS.forEach(p => pillar(c, p, T));
    // top wall banner with the gym's name
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(fx0, fy0, fx1 - fx0, 20);
    c.font = '900 30px -apple-system, BlinkMacSystemFont, sans-serif'; c.fillStyle = T.trim; c.globalAlpha = 0.85;
    c.fillText(String(gym.city || 'Gym').toUpperCase(), W / 2, 34); c.globalAlpha = 1;
    // entrance mat
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(W / 2 - 120, fy1 - 40, 240, 40);
    c.font = '800 18px -apple-system, sans-serif'; c.fillStyle = T.trim; c.fillText('ENTRANCE', W / 2, fy1 - 20);
    // edge shadow so the walls feel tall
    const sh = (x, y, w, h, x2, y2) => { const gr = c.createLinearGradient(x, y, x2, y2); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(x, y, w, h); };
    sh(fx0, fy0, fx1 - fx0, 70, fx0, fy0 + 70);
    sh(fx0, fy0, 60, fy1 - fy0, fx0 + 60, fy0);
    { const gr = c.createLinearGradient(fx1, 0, fx1 - 60, 0); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(fx1 - 60, fy0, 60, fy1 - fy0); }
    floorCache[key] = cv;
    return cv;
  }

  function pillar(c, p, T) {
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(p.x + 6, p.y + 18, p.r + 4, p.r * 0.55, 0, 0, Math.PI * 2); c.fill();
    const g = c.createRadialGradient(p.x - 12, p.y - 14, 4, p.x, p.y, p.r + 6);
    g.addColorStop(0, T.trim); g.addColorStop(1, T.wall);
    c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill();
    c.strokeStyle = T.glow; c.lineWidth = 3; c.beginPath(); c.arc(p.x, p.y, p.r - 7, 0, Math.PI * 2); c.stroke();
  }

  function deco(c, T, R) {
    const sideXs = () => (R() < 0.5 ? 330 + R() * 280 : 990 + R() * 280);
    const spots = n => Array.from({ length: n }, () => ({ x: sideXs(), y: 200 + R() * 820 }));
    switch (T.deco) {
      case 'boulders': spots(16).forEach(s => { const r = 10 + R() * 18; c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(s.x + 4, s.y + 6, r, r * 0.6, 0, 0, 7); c.fill(); c.fillStyle = '#857257'; c.beginPath(); c.ellipse(s.x, s.y, r, r * 0.8, R(), 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(s.x - r * 0.3, s.y - r * 0.3, r * 0.35, r * 0.2, 0, 0, 7); c.fill(); }); break;
      case 'pools': [[420, 420], [1180, 420], [420, 880], [1180, 880]].forEach(([x, y]) => { c.fillStyle = '#e0f2fe'; c.beginPath(); c.ellipse(x, y, 150, 92, 0, 0, 7); c.fill(); const g = c.createRadialGradient(x, y, 10, x, y, 140); g.addColorStop(0, '#38bdf8'); g.addColorStop(1, '#0c4a6e'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, 136, 80, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + (R() - 0.5) * 120, y + (R() - 0.5) * 60, 20 + R() * 20, 5, 0, 0, 7); c.stroke(); } }); break;
      case 'circuits': c.strokeStyle = 'rgba(250,204,21,.45)'; c.lineWidth = 4; for (let k = 0; k < 18; k++) { let x = sideXs(), y = 180 + R() * 860; c.beginPath(); c.moveTo(x, y); for (let s = 0; s < 4; s++) { if (s % 2) x += (R() - 0.5) * 220; else y += (R() - 0.5) * 160; c.lineTo(x, y); } c.stroke(); c.fillStyle = '#fde047'; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); } break;
      case 'flowers': spots(40).forEach(s => { c.fillStyle = 'rgba(40,90,30,.45)'; c.beginPath(); c.arc(s.x, s.y, 18, 0, 7); c.fill(); const col = ['#f472b6', '#fde047', '#fb7185', '#ffffff', '#c084fc'][Math.floor(R() * 5)]; for (let k = 0; k < 5; k++) { const a = k * 1.256; c.fillStyle = col; c.beginPath(); c.arc(s.x + Math.cos(a) * 7, s.y + Math.sin(a) * 7, 5, 0, 7); c.fill(); } c.fillStyle = '#facc15'; c.beginPath(); c.arc(s.x, s.y, 4, 0, 7); c.fill(); }); break;
      case 'sludge': spots(12).forEach(s => { const g = c.createRadialGradient(s.x, s.y, 4, s.x, s.y, 60); g.addColorStop(0, '#c084fc'); g.addColorStop(1, 'rgba(88,28,135,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(s.x, s.y, 70, 44, R(), 0, 7); c.fill(); }); break;
      case 'warps': [[420, 380], [1180, 380], [420, 920], [1180, 920], [420, 650], [1180, 650]].forEach(([x, y]) => { for (let k = 4; k > 0; k--) { c.strokeStyle = `rgba(192,38,211,${0.18 * k})`; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 18 * k, 0, 7); c.stroke(); } }); break;
      case 'lava': [[180, 300, 60, 700], [1360, 300, 60, 700]].forEach(([x, y, w, h]) => { const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#7c2d12'); g.addColorStop(0.5, '#f97316'); g.addColorStop(1, '#7c2d12'); c.fillStyle = g; c.fillRect(x, y, w, h); }); c.strokeStyle = 'rgba(251,146,60,.6)'; c.lineWidth = 3; for (let k = 0; k < 14; k++) { let x = sideXs(), y = 200 + R() * 820; c.beginPath(); c.moveTo(x, y); for (let s = 0; s < 4; s++) { x += (R() - 0.5) * 60; y += 20 + R() * 30; c.lineTo(x, y); } c.stroke(); } break;
      case 'cracks': c.strokeStyle = 'rgba(80,50,15,.5)'; c.lineWidth = 3; for (let k = 0; k < 20; k++) { let x = sideXs(), y = 180 + R() * 860; c.beginPath(); c.moveTo(x, y); for (let s = 0; s < 5; s++) { x += (R() - 0.5) * 70; y += (R() - 0.5) * 70; c.lineTo(x, y); } c.stroke(); } break;
      case 'ice': spots(10).forEach(s => { c.fillStyle = 'rgba(186,230,253,.7)'; c.beginPath(); c.ellipse(s.x, s.y, 80, 50, R(), 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(s.x - 40, s.y - 10); c.lineTo(s.x + 30, s.y + 14); c.stroke(); }); break;
      case 'mats': [[440, 420], [1160, 420], [440, 880], [1160, 880]].forEach(([x, y]) => { c.fillStyle = '#fef3c7'; c.fillRect(x - 130, y - 90, 260, 180); c.strokeStyle = '#7c2d12'; c.lineWidth = 6; c.strokeRect(x - 130, y - 90, 260, 180); c.beginPath(); c.moveTo(x, y - 90); c.lineTo(x, y + 90); c.stroke(); }); break;
      case 'candles': spots(18).forEach(s => { c.fillStyle = 'rgba(139,92,246,.18)'; c.beginPath(); c.arc(s.x, s.y, 34, 0, 7); c.fill(); c.fillStyle = '#e9d5ff'; c.fillRect(s.x - 4, s.y - 4, 8, 16); c.fillStyle = '#fbbf24'; c.beginPath(); c.ellipse(s.x, s.y - 9, 4, 7, 0, 0, 7); c.fill(); }); break;
      case 'gold': c.strokeStyle = 'rgba(251,191,36,.35)'; c.lineWidth = 4; [[420, 420], [1180, 420], [420, 880], [1180, 880]].forEach(([x, y]) => { for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 110, y + Math.sin(a) * 110); c.stroke(); } c.beginPath(); c.arc(x, y, 110, 0, 7); c.stroke(); }); break;
      default: c.strokeStyle = 'rgba(120,120,150,.25)'; c.lineWidth = 2; for (let k = 0; k < 24; k++) { let x = sideXs(), y = 180 + R() * 860; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 40, y + 30, x - 30, y + 60, x + 20, y + 110); c.stroke(); }
    }
  }

  /* ---------------- guardians ---------------- */
  // Guardian spots zig-zag up the arena toward the Apex dais
  function guardianSpots(n) {
    const out = [];
    const top = 420, bottom = 930;
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0 : i / (n - 1);
      out.push({ x: i % 2 ? 1040 : 560, y: Math.round(bottom - (bottom - top) * t) });
    }
    return out;
  }

  // The gym's own team, plus extra type-themed guardians so there's a real gauntlet before the Apex
  function buildRoster(gym, PA) {
    const team = (gym.team || []).filter(s => s && s.id);
    if (!team.length) return { guardians: [], boss: null };
    const boss = team[team.length - 1];
    const base = team.slice(0, -1).map(s => ({ id: s.id, lv: s.lv }));
    const want = gym.league ? 6 : 5;
    const lo = Math.max(3, (team[0].lv || 8) - 2), hi = Math.max(lo, (boss.lv || 12) - 2);
    const types = PA.SPECIES_TYPES || {}, DB = PA.SPECIES_DB || {};
    const T = (window.__EVOS && window.__EVOS.table) || {};
    const prevOf = {}; Object.keys(T).forEach(f => T[f].forEach(e => { prevOf[e.to] = Number(f); }));
    const stage = id => { let s = 1, cur = id; while (prevOf[cur] && s < 4) { cur = prevOf[cur]; s++; } return s; };
    const bst = id => { const b = (DB[id] || {}).base || {}; return (b.hp || 0) + (b.atk || 0) + (b.def || 0) + (b.spa || 0) + (b.spd || 0) + (b.spe || 0); };
    const NO = new Set([144, 145, 146, 150, 151, 1, 4, 7, 133, 131, 143, 137, 132, 147, 148, 149]);
    let pool = [];
    if (gym.type && gym.type !== 'Mixed') {
      pool = Object.keys(DB).map(Number).filter(id => !NO.has(id) && (types[id] || []).includes(gym.type) && id !== boss.id);
    }
    if (!pool.length) pool = team.map(s => s.id);
    const R = rng(seedOf(gym.id + ':roster'));
    const extras = [];
    for (let i = base.length; i < want; i++) {
      const lv = Math.round(lo + (hi - lo) * (i / Math.max(1, want - 1)));
      const fits = pool.filter(id => (lv < 20 ? stage(id) === 1 : lv < 34 ? stage(id) <= 2 : true) && (lv >= 40 || bst(id) <= 500));
      const pick = (fits.length ? fits : pool)[Math.floor(R() * (fits.length ? fits.length : pool.length))];
      extras.push({ id: pick, lv });
    }
    const guardians = base.concat(extras).sort((a, b) => a.lv - b.lv);
    return { guardians, boss: { id: boss.id, lv: boss.lv } };
  }

  /* ---------------- collisions ---------------- */
  function collides(x, y, bossSealed) {
    if (x < BOUNDS.x0 || x > BOUNDS.x1 || y < BOUNDS.y0 || y > BOUNDS.y1) return true;
    for (let i = 0; i < PILLARS.length; i++) { const p = PILLARS[i]; const dx = x - p.x, dy = y - p.y; if (dx * dx + dy * dy < (p.r + 10) * (p.r + 10)) return true; }
    if (bossSealed) { const dx = x - DAIS.x, dy = y - DAIS.y; if (dx * dx + dy * dy < (DAIS.r + 18) * (DAIS.r + 18)) return true; }
    return false;
  }

  /* ---------------- per-frame overlay (seal barrier) ---------------- */
  function drawOverlay(ctx, now, run) {
    if (!run) return;
    const T = theme(run.gym);
    if (run.sealed) {
      const p = 0.6 + 0.4 * Math.sin(now * 0.004);
      ctx.save();
      ctx.strokeStyle = T.glow; ctx.globalAlpha = 0.35 + 0.35 * p; ctx.lineWidth = 6;
      ctx.setLineDash([18, 12]); ctx.lineDashOffset = -now * 0.03;
      ctx.beginPath(); ctx.arc(DAIS.x, DAIS.y, DAIS.r + 14, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      const g = ctx.createRadialGradient(DAIS.x, DAIS.y, DAIS.r * 0.4, DAIS.x, DAIS.y, DAIS.r + 16);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, T.glow);
      ctx.globalAlpha = 0.18 * p; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(DAIS.x, DAIS.y, DAIS.r + 16, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.95; ctx.fillStyle = 'rgba(8,10,20,.82)';
      ctx.beginPath(); ctx.roundRect(DAIS.x - 120, DAIS.y + DAIS.r + 24, 240, 30, 15); ctx.fill();
      ctx.fillStyle = T.trim; ctx.font = '800 13px -apple-system, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(`🔒 SEALED · ${run.left} guardian${run.left === 1 ? '' : 's'} left`, DAIS.x, DAIS.y + DAIS.r + 39);
      ctx.restore();
    } else {
      ctx.save(); ctx.globalAlpha = 0.25 + 0.15 * Math.sin(now * 0.006); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(DAIS.x, DAIS.y, DAIS.r - 20 + Math.sin(now * 0.004) * 6, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
  }

  /* ---------------- HUD ---------------- */
  let hud = null;
  function showHud(run, onRetreat) {
    const screen = document.getElementById('explore-screen'); if (!screen) return;
    if (!hud) {
      hud = document.createElement('div'); hud.id = 'gym-run-hud';
      hud.innerHTML = `<div class="grh-top"><button type="button" class="grh-retreat">‹ Retreat</button><div class="grh-title"><b></b><small></small></div></div><div class="grh-chips"></div>`;
      screen.appendChild(hud);
    }
    hud.querySelector('.grh-retreat').onclick = onRetreat;
    hud.style.setProperty('--grh', theme(run.gym).glow);
    hud.classList.remove('hidden');
    updateHud(run);
  }
  function updateHud(run) {
    if (!hud || !run) return;
    hud.querySelector('.grh-title b').textContent = `${run.gym.city}`;
    hud.querySelector('.grh-title small').textContent = run.sealed
      ? `Defeat ${run.left} more guardian${run.left === 1 ? '' : 's'} to break the seal`
      : `The seal is broken! Challenge the Apex ${run.bossName} on the dais`;
    hud.querySelector('.grh-chips').innerHTML = run.roster.map((g, i) => `<span class="grh-chip${g.done ? ' done' : ''}">${g.done ? '✓' : i + 1}</span>`).join('') + `<span class="grh-chip boss${run.sealed ? '' : ' open'}">👑</span>`;
  }
  function hideHud() { if (hud) hud.classList.add('hidden'); }

  window.__GYM_ARENA = { W, H, BOUNDS, DAIS, ENTRY, theme, paintFloor, guardianSpots, buildRoster, collides, drawOverlay, showHud, updateHud, hideHud };
})();
