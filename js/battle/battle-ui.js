/* Pocket Adventure v25 — modern handheld battle presentation.
   Classic turn-based rules stay in game.js; this module re-skins the battle screen:
   drawn scenery per area, animated sprites (back view for your Pokémon), flat HUD cards,
   and a FIGHT / BAG / POKÉMON / RUN command menu that drives the original controls. */
(() => {
  const SPR = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';
  const HOME_RE = /\/other\/home\/(shiny\/)?(\d+)\.png/;
  const ICON = {
    fight: '<svg viewBox="0 0 24 24"><path d="M14 3h7v7L10 21l-3-3-3 3-1-1 3-3-3-3z" fill="#fff" opacity=".95"/><path d="M14 3h7v7" stroke="#7f1d1d" stroke-width="1.5" fill="none"/></svg>',
    bag: '<svg viewBox="0 0 24 24"><path d="M8 7V6a4 4 0 0 1 8 0v1" stroke="#fff" stroke-width="2" fill="none"/><rect x="4" y="7" width="16" height="14" rx="3" fill="#fff"/><rect x="10" y="11" width="4" height="3" rx="1" fill="#d97706"/></svg>',
    mon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#fff"/><path d="M3 12h18" stroke="#16a34a" stroke-width="2.4"/><circle cx="12" cy="12" r="3" fill="#fff" stroke="#16a34a" stroke-width="2.4"/></svg>',
    run: '<svg viewBox="0 0 24 24"><circle cx="15" cy="4.5" r="2.5" fill="#fff"/><path d="M13 8l-4 3 2 3-2 6M13 8l3 4h4M11 14l4 2v5M9 11H5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M14 6l-6 6 6 6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* ---------- scenery ---------- */
  const THEMES = {
    meadow:  { sky: ['#7dd3fc', '#e0f2fe'], far: '#86efac', mid: '#4ade80', ground: ['#a3e635', '#65a30d'], pad: ['#ecfccb', '#84cc16', '#3f6212'], sun: '#fef9c3', deco: 'trees' },
    forest:  { sky: ['#38bdf8', '#bae6fd'], far: '#15803d', mid: '#166534', ground: ['#84cc16', '#4d7c0f'], pad: ['#d9f99d', '#65a30d', '#365314'], sun: '#fef9c3', deco: 'pines' },
    sea:     { sky: ['#38bdf8', '#e0f2fe'], far: '#0ea5e9', mid: '#0284c7', ground: ['#fde68a', '#f59e0b'], pad: ['#fef3c7', '#fbbf24', '#b45309'], sun: '#fefce8', deco: 'sea' },
    volcano: { sky: ['#7c2d12', '#fdba74'], far: '#57534e', mid: '#44403c', ground: ['#a8a29e', '#57534e'], pad: ['#e7e5e4', '#a8a29e', '#44403c'], sun: '#fca5a5', deco: 'volcano' },
    plant:   { sky: ['#64748b', '#e2e8f0'], far: '#94a3b8', mid: '#64748b', ground: ['#d6d3d1', '#a8a29e'], pad: ['#fef9c3', '#facc15', '#a16207'], sun: '#fef08a', deco: 'pylons' },
    dusk:    { sky: ['#1e1b4b', '#7c3aed'], far: '#4c1d95', mid: '#312e81', ground: ['#6d28d9', '#3b0764'], pad: ['#ddd6fe', '#8b5cf6', '#4c1d95'], sun: '#e9d5ff', deco: 'night' },
    cave:    { sky: ['#0f172a', '#334155'], far: '#1e293b', mid: '#0f172a', ground: ['#475569', '#1e293b'], pad: ['#cbd5e1', '#64748b', '#1e293b'], sun: '#a78bfa', deco: 'cave' },
    gym:     { sky: ['#1e293b', '#475569'], far: '#334155', mid: '#1e293b', ground: ['#e2e8f0', '#94a3b8'], pad: ['#ffffff', '#cbd5e1', '#64748b'], sun: '#f8fafc', deco: 'gym' }
  };
  const GYM_ACCENT = { pewter: '#a8a29e', cerulean: '#38bdf8', vermilion: '#facc15', celadon: '#4ade80', fuchsia: '#c084fc', saffron: '#f472b6', cinnabar: '#f97316', viridian: '#84cc16' };

  function sceneSvg(t, accent) {
    const H = 300; // horizon y in a 400x800 frame
    let deco = '';
    if (t.deco === 'trees') deco = [40, 110, 300, 360].map((x, i) => `<g transform="translate(${x} ${H - 6})"><rect x="-4" y="-14" width="8" height="16" fill="#78350f"/><circle cy="-26" r="${18 + (i % 2) * 6}" fill="#16a34a"/><circle cx="-6" cy="-32" r="8" fill="#22c55e"/></g>`).join('');
    if (t.deco === 'pines') deco = Array.from({ length: 12 }, (_, i) => { const x = i * 36 + (i % 2) * 10, h = 50 + (i * 17) % 30; return `<path d="M${x} ${H}l18 -${h} 18 ${h}z" fill="${i % 2 ? '#14532d' : '#166534'}"/>`; }).join('');
    if (t.deco === 'sea') deco = `<rect y="${H - 40}" width="400" height="60" fill="#0ea5e9"/><g stroke="#e0f2fe" stroke-width="3" opacity=".6">${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 55} ${H - 20 + (i % 2) * 10}h24"/>`).join('')}</g>`;
    if (t.deco === 'volcano') deco = `<path d="M90 ${H}l90-150h40l90 150z" fill="#292524"/><path d="M180 ${H - 150}h40l-6 20h-28z" fill="#f97316"/><g fill="#fdba74" opacity=".7"><circle cx="200" cy="${H - 175}" r="10"/><circle cx="212" cy="${H - 200}" r="7"/><circle cx="194" cy="${H - 222}" r="5"/></g>`;
    if (t.deco === 'pylons') deco = [70, 330].map(x => `<g transform="translate(${x} ${H})" stroke="#475569" stroke-width="4" fill="none"><path d="M-20 0l20-110 20 110M-14-36h28M-8-70h16"/></g>`).join('') + `<path d="M70 ${H - 100}Q200 ${H - 70} 330 ${H - 100}" stroke="#334155" stroke-width="2" fill="none"/>`;
    if (t.deco === 'night') deco = Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 97) % 400}" cy="${(i * 53) % (H - 60)}" r="${1 + (i % 3) * 0.6}" fill="#fff" opacity="${0.4 + (i % 4) * 0.15}"/>`).join('');
    if (t.deco === 'cave') deco = `<path d="M0 0h400v70c-20 0-24 40-40 40s-14-50-36-50-20 70-44 70-18-60-44-60-22 40-46 40-20-30-40-30-24 50-46 50-26-40-50-40-24 30-54 30z" fill="#020617"/>` + Array.from({ length: 6 }, (_, i) => `<path d="M${30 + i * 70} ${H}l20-${40 + (i % 3) * 20} 20 ${40 + (i % 3) * 20}z" fill="#1e293b"/>`).join('');
    if (t.deco === 'gym') deco = `<rect y="0" width="400" height="${H}" fill="url(#bxwall)"/><g fill="#f8fafc" opacity=".08">${Array.from({ length: 8 }, (_, i) => `<rect x="${i * 52}" y="40" width="30" height="${H - 80}"/>`).join('')}</g><rect y="${H - 16}" width="400" height="16" fill="${accent || '#64748b'}" opacity=".85"/>`;
    const clouds = ['meadow', 'forest', 'sea', 'plant'].includes(t.deco === 'trees' ? 'meadow' : t.deco === 'pines' ? 'forest' : t.deco === 'pylons' ? 'plant' : t.deco) ?
      [[40, 70, 1], [230, 120, .8], [330, 50, 1.1]].map(([x, y, s]) => `<g class="bx-cloud" style="animation-delay:-${x / 8}s"><g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".9"><ellipse cx="0" cy="0" rx="34" ry="12"/><ellipse cx="-14" cy="-8" rx="16" ry="12"/><ellipse cx="12" cy="-10" rx="18" ry="14"/></g></g>`).join('') : '';
    const groundLines = t.deco === 'gym'
      ? `<g stroke="${accent || '#64748b'}" stroke-width="3" fill="none" opacity=".55"><ellipse cx="200" cy="${H + 230}" rx="150" ry="60"/><path d="M0 ${H + 230}h400"/></g>`
      : `<g stroke="#000" stroke-opacity=".06" stroke-width="2">${Array.from({ length: 10 }, (_, i) => `<path d="M${-200 + i * 80} 800L${120 + i * 18} ${H}"/>`).join('')}</g>`;
    const body = `
      <defs>
        <linearGradient id="bxsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.sky[0]}"/><stop offset="1" stop-color="${t.sky[1]}"/></linearGradient>
        <linearGradient id="bxgr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.ground[0]}"/><stop offset="1" stop-color="${t.ground[1]}"/></linearGradient>
        <linearGradient id="bxwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.sky[0]}"/><stop offset="1" stop-color="${t.sky[1]}"/></linearGradient>
        <radialGradient id="bxsun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${t.sun}"/><stop offset="1" stop-color="${t.sun}" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="400" height="800" fill="url(#bxsky)"/>
      ${t.deco !== 'gym' && t.deco !== 'cave' ? `<circle cx="320" cy="80" r="70" fill="url(#bxsun)"/>` : ''}
      ${clouds}
      ${t.deco !== 'gym' ? `<path d="M0 ${H - 40}C60 ${H - 90} 120 ${H - 70} 180 ${H - 50}S300 ${H - 100} 400 ${H - 60}V${H}H0z" fill="${t.far}" opacity=".75"/><path d="M0 ${H - 14}C80 ${H - 44} 160 ${H - 30} 230 ${H - 20}S340 ${H - 44} 400 ${H - 24}V${H}H0z" fill="${t.mid}"/>` : ''}
      ${deco}
      <rect y="${H}" width="400" height="${800 - H}" fill="url(#bxgr)"/>
      ${groundLines}`;
    return `<div class="bx-sky"><svg viewBox="0 0 400 ${H}" preserveAspectRatio="xMidYMax slice">${body}</svg></div>` +
      `<div class="bx-ground"><svg viewBox="0 ${H} 400 ${800 - H}" preserveAspectRatio="xMidYMin slice">${body}</svg></div>`;
  }

  function pickTheme(overlay, bgLayer) {
    const bg = (bgLayer && bgLayer.style.backgroundImage) || '';
    const tag = ((document.getElementById('wb-route-tag') || {}).textContent || '').toLowerCase();
    let key = 'meadow', accent = null;
    const gm = bg.match(/gym-([a-z]+)/);
    if (gm) { key = 'gym'; accent = GYM_ACCENT[gm[1]] || '#94a3b8'; }
    else if (/route1-map/.test(bg) && /rival|champion|elite|league/.test(tag)) { key = 'gym'; accent = '#f97316'; }
    else if (/biome-fire/.test(bg)) key = 'volcano';
    else if (/biome-water/.test(bg)) key = /elite|lorelei/.test(tag) ? 'gym' : 'sea';
    else if (/biome-electric/.test(bg)) key = /139,\s*92,\s*246|cave|cavern|tunnel|mystic/.test(bg + tag) ? (/cave|cavern|tunnel/.test(tag) ? 'cave' : 'dusk') : 'plant';
    else if (/forest|woods|viridian/.test(tag)) key = 'forest';
    if (/cave|cavern|tunnel/.test(tag)) key = 'cave';
    if (key === 'gym' && !accent) accent = '#7dd3fc';
    return { key, accent };
  }

  /* ---------- setup ---------- */
  function init() {
    const ov = document.getElementById('wild-battle-overlay');
    if (!ov || ov.dataset.bxReady) return;
    ov.dataset.bxReady = '1';
    ov.classList.add('bx-modern');
    ov.dataset.bx = 'busy';
    const bgLayer = document.getElementById('wb-bg-layer');
    const scene = document.createElement('div');
    scene.className = 'bx-scene';
    bgLayer.insertAdjacentElement('afterend', scene);

    const deck = ov.querySelector('.wb-bottom-deck');
    const menu = document.createElement('div');
    menu.className = 'bx-menu';
    menu.innerHTML = `
      <button class="bx-cmd fight" data-cmd="fight">${ICON.fight}FIGHT</button>
      <button class="bx-cmd bag" data-cmd="bag">${ICON.bag}BAG</button>
      <button class="bx-cmd mon" data-cmd="mon">${ICON.mon}POKéMON</button>
      <button class="bx-cmd run" data-cmd="run">${ICON.run}RUN</button>`;
    deck.appendChild(menu);
    const bag = document.createElement('div');
    bag.className = 'bx-bag';
    deck.appendChild(bag);
    const party = document.createElement('div');
    party.className = 'bx-party';
    deck.appendChild(party);
    let partyForced = false;
    function renderParty() {
      const pa = window.__PA; if (!pa || !pa.getParty) return;
      const list = pa.getParty();
      const cur = pa.getPlayerMon();
      const K = window.UIKit;
      party.classList.toggle('forced', partyForced);
      party.innerHTML = list.map(m => {
        const pct = Math.max(0, Math.min(100, Math.round(m.hp / Math.max(1, m.maxHp) * 100)));
        const isCur = m.uid === cur.uid, fainted = m.hp <= 0;
        const img = K ? K.art.img(m.id, m.isShiny, 'bx-pm-img') : '';
        return `<button class="bx-pm${isCur ? ' cur' : ''}${fainted ? ' ko' : ''}" data-uid="${m.uid}" ${isCur || fainted ? 'disabled' : ''}>${img}<span class="bx-pm-txt"><b>${m.name}</b><small>Lv. ${m.lv}${isCur ? ' · in battle' : fainted ? ' · fainted' : ''}</small><i class="bx-pm-hp"><em class="${pct <= 25 ? 'low' : pct <= 55 ? 'mid' : ''}" style="width:${pct}%"></em></i></span></button>`;
      }).join('') + (partyForced ? '' : `<button class="bx-back" data-party="back">${ICON.back}Back</button>`);
      if (partyForced && !list.some(m => m.uid !== cur.uid && m.hp > 0)) { partyForced = false; if (pa.endBattleRetreat) pa.endBattleRetreat(); }
    }
    party.addEventListener('click', e => {
      const back = e.target.closest('[data-party="back"]');
      if (back) { tap(); return setMode('main'); }
      const b = e.target.closest('[data-uid]'); if (!b || b.disabled) return;
      tap();
      const forced = partyForced;
      partyForced = false;
      setMode('busy');
      window.__PA.battleSwitchTo(b.dataset.uid, forced);
    });
    window.__openBattleParty = (forced) => { partyForced = !!forced; setMode('party'); };
    const grid = document.getElementById('wb-moves-grid');
    const back = document.createElement('button');
    back.className = 'bx-back';
    back.innerHTML = `${ICON.back}Back`;
    grid.appendChild(back);
    back.addEventListener('click', () => setMode('main'));

    const pHud = document.getElementById('wb-player-hud');
    const exp = document.createElement('div');
    exp.className = 'bx-exp';
    exp.innerHTML = '<i></i>';
    pHud.appendChild(exp);

    const $ = id => document.getElementById(id);
    const tap = () => { try { window.__CORE.playTone(640, 0.04, 'triangle', 0.05, 0); } catch (_) {} };

    function setMode(m) {
      ov.dataset.bx = m;
      if (m === 'bag') renderBag();
      if (m === 'party') renderParty();
      if (m === 'main') { refreshMenu(); updateExp(); }
    }
    function refreshMenu() {
      const run = $('wb-btn-run'), sw = $('wb-btn-switch');
      menu.querySelector('[data-cmd="run"]').disabled = !run || run.disabled;
      menu.querySelector('[data-cmd="mon"]').disabled = !sw || sw.disabled;
    }
    function updateExp() {
      try {
        const p = window.__PA.getPlayerMon();
        const need = lv => Math.floor(1.15 * lv * lv * lv);
        const a = need(p.lv), b = need(p.lv + 1);
        const pct = Math.max(0, Math.min(1, ((p.exp || 0) - a) / Math.max(1, b - a)));
        exp.firstChild.style.width = `${Math.round(pct * 100)}%`;
      } catch (_) {}
    }
    function renderBag() {
      const ball = $('wb-btn-ball'), cyc = $('wb-cycle-ball'), razz = $('wb-btn-razz'), heal = $('wb-btn-heal');
      const inv = (window.__PA && window.__PA.getInventory()) || {};
      const cycText = (cyc && cyc.textContent.trim()) || 'Poké (0)';
      const ballKey = (/Great/.test(cycText) && 'greatball') || (/Ultra/.test(cycText) && 'ultraball') || (/Master/.test(cycText) && 'masterball') || 'pokeball';
      const K = window.UIKit;
      const ico = k => (K ? K.itemIcon(k) : '');
      const heals = (inv.potion || 0) + (inv.superpotion || 0) + (inv.oran || 0);
      bag.innerHTML = `
        <button class="bx-bag-btn" data-bag="ball" ${!ball || ball.disabled ? 'disabled' : ''}><span class="bx-bag-ico">${ico(ballKey)}</span><span><b>${cycText.replace(/\s*\(\d+\)/, '')} Ball</b><small>${ball && ball.disabled && document.querySelector('#wb-route-tag') && /gym|league|rival|elite|champion|guardian/i.test($('wb-route-tag').textContent) ? "Can't catch here" : `×${(cycText.match(/\((\d+)\)/) || [0, 0])[1]} · ${($('wb-catch-odds') || {}).textContent || ''}`}</small></span></button>
        <button class="bx-bag-btn" data-bag="cycle" ${!cyc || cyc.disabled ? 'disabled' : ''}><span class="bx-bag-ico">${ico('greatball')}</span><span><b>Change ball</b><small>Pick a stronger ball</small></span></button>
        <button class="bx-bag-btn" data-bag="razz" ${!razz || razz.disabled ? 'disabled' : ''}><span class="bx-bag-ico">${ico('razz')}</span><span><b>Razz Berry</b><small>×${inv.razz || 0} · easier catch</small></span></button>
        <button class="bx-bag-btn" data-bag="heal" ${!heal || heal.disabled ? 'disabled' : ''}><span class="bx-bag-ico">${ico('potion')}</span><span><b>Heal</b><small>×${heals} potions & berries</small></span></button>
        <button class="bx-back" data-bag="back">${ICON.back}Back</button>`;
    }
    bag.addEventListener('click', e => {
      const b = e.target.closest('[data-bag]'); if (!b || b.disabled) return;
      tap();
      const act = b.dataset.bag;
      if (act === 'back') return setMode('main');
      if (act === 'cycle') { $('wb-cycle-ball').click(); return renderBag(); }
      const map = { ball: 'wb-btn-ball', razz: 'wb-btn-razz', heal: 'wb-btn-heal' };
      setMode('busy');
      $(map[act]).click();
      setTimeout(() => { if (!$('wb-move-0').disabled && ov.dataset.bx === 'busy') setMode('main'); }, 60);
    });
    menu.addEventListener('click', e => {
      const b = e.target.closest('[data-cmd]'); if (!b || b.disabled) return;
      tap();
      const c = b.dataset.cmd;
      if (c === 'fight') setMode('fight');
      if (c === 'bag') setMode('bag');
      if (c === 'mon') $('wb-btn-switch').click();
      if (c === 'run') $('wb-btn-run').click();
    });
    document.addEventListener('keydown', e => {
      if (ov.classList.contains('hidden')) return;
      if (e.key === 'Escape' && (ov.dataset.bx === 'fight' || ov.dataset.bx === 'bag' || (ov.dataset.bx === 'party' && !partyForced))) setMode('main');
      if (ov.dataset.bx === 'main' && /^[1-4]$/.test(e.key) && !e.ctrlKey && !e.metaKey) {
        // number keys go straight to moves (original shortcut), keep menu in sync
        setMode('busy');
      }
    });

    // Turn state: the original code disables the move buttons while a turn plays out.
    const mv0 = $('wb-move-0');
    new MutationObserver(() => {
      if (ov.classList.contains('hidden')) return;
      if (ov.dataset.bx === 'party') return; // waiting for a team choice
      if (mv0.disabled) { if (ov.dataset.bx !== 'busy') setMode('busy'); }
      else if (ov.dataset.bx === 'busy') setMode('main');
    }).observe(mv0, { attributes: true, attributeFilter: ['disabled'] });

    // Move buttons pick up their type colour as a CSS variable.
    new MutationObserver(() => {
      grid.querySelectorAll('.wb-move-btn').forEach(btn => {
        const t = btn.querySelector('.wb-mv-type');
        const c = t && t.style.background;
        if (c) btn.style.setProperty('--tc', c);
      });
    }).observe(grid, { childList: true, subtree: true });
    // a move tap enters busy immediately so the menu never flashes
    grid.addEventListener('click', e => { if (e.target.closest('.wb-move-btn:not(.empty-slot)')) setMode('busy'); }, true);

    // Battle opened / closed
    let lastHidden = true;
    new MutationObserver(() => {
      const hidden = ov.classList.contains('hidden');
      if (hidden === lastHidden) return;
      lastHidden = hidden;
      if (!hidden) {
        ov.dataset.bx = 'busy';
        ov.classList.remove('bx-enter'); void ov.offsetWidth; ov.classList.add('bx-enter');
        setTimeout(() => ov.classList.remove('bx-enter'), 1200);
        applyTheme();
        setTimeout(() => { if (!mv0.disabled) setMode('main'); }, 200);
      }
    }).observe(ov, { attributes: true, attributeFilter: ['class'] });

    let lastTheme = '';
    function applyTheme() {
      const { key, accent } = pickTheme(ov, bgLayer);
      const urls = ((bgLayer && bgLayer.style.backgroundImage) || '').match(/url\((['"]?)([^'")]+)\1\)/g) || [];
      const last = urls.length ? urls[urls.length - 1].replace(/^url\((['"]?)/, '').replace(/(['"]?)\)$/, '') : '';
      const sig = key + accent + last;
      if (sig === lastTheme) return;
      lastTheme = sig;
      const t = THEMES[key] || THEMES.meadow;
      // Painted area art (the same artwork the rest of the game uses), with depth shading on top.
      scene.innerHTML = last
        ? `<div class="bx-paint" style="background-image:url('${last}')"></div><div class="bx-depth"></div>`
        : sceneSvg(t, accent);
      ov.style.setProperty('--pad-tint', accent && key === 'gym' ? accent : t.pad[1]);
      ov.dataset.bxTheme = key;
    }
    new MutationObserver(applyTheme).observe(bgLayer, { attributes: true, attributeFilter: ['style'] });
    applyTheme();

    // Animated sprites: enemy front, player back. Falls back to the HOME render if a gif is missing.
    function hookSprite(img, back) {
      const swap = () => {
        const m = (img.getAttribute('src') || '').match(HOME_RE);
        if (!m) return;
        const id = m[2], shiny = !!m[1];
        if (img.dataset.bxNoAnim === id + (shiny ? 's' : '')) { img.classList.add('bx-home'); return; }
        const url = `${SPR}/other/showdown/${back ? 'back/' : ''}${shiny ? 'shiny/' : ''}${id}.gif`;
        const home = img.getAttribute('src');
        img.classList.remove('bx-home');
        img.onerror = () => { img.onerror = null; img.dataset.bxNoAnim = id + (shiny ? 's' : ''); img.src = home; };
        img.src = url;
      };
      new MutationObserver(swap).observe(img, { attributes: true, attributeFilter: ['src'] });
      // scale pixel sprites by an integer-ish factor so they stay crisp
      img.addEventListener('load', () => {
        if (img.classList.contains('bx-home') || /home\//.test(img.src)) { img.style.width = ''; img.style.height = ''; img.classList.add('bx-home'); return; }
        const f = back ? 2.6 : 2.1;
        img.style.width = Math.round(img.naturalWidth * f) + 'px';
        img.style.height = Math.round(img.naturalHeight * f) + 'px';
      });
      swap();
    }
    hookSprite($('wb-enemy-img'), false);
    hookSprite($('wb-player-img'), true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
