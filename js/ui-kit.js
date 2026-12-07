/* Pocket Adventure v25 — shared UI kit for rebuilt facility screens.
   Depends on window.__CORE and window.__PA (exported by game.js). */
(() => {
  const C = () => window.__CORE || {};
  const PA = () => window.__PA || {};
  const SPR = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';

  const art = {
    home: (id, shiny) => `${SPR}/other/home/${shiny ? 'shiny/' : ''}${id}.png`,
    anim: (id, shiny) => `${SPR}/other/showdown/${shiny ? 'shiny/' : ''}${id}.gif`,
    animBack: (id, shiny) => `${SPR}/other/showdown/back/${shiny ? 'shiny/' : ''}${id}.gif`,
    // animated sprite with fallback to HOME art if the gif is missing
    img(id, shiny, cls = '', back = false) {
      const a = back ? art.animBack(id, shiny) : art.anim(id, shiny);
      return `<img class="${cls}" src="${a}" alt="" draggable="false" onerror="this.onerror=null;this.src='${art.home(id, shiny)}'">`;
    }
  };

  const mediaUrl = (n) => (window.__mediaPath ? window.__mediaPath(n) : './' + n);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function tone(f, d, t, v, delay) { try { C().playTone(f, d, t, v, delay); } catch (_) {} }
  const sfx = {
    tap: () => tone(620, 0.04, 'triangle', 0.05, 0),
    open: () => { tone(520, 0.06, 'sine', 0.06, 0); tone(780, 0.08, 'sine', 0.06, 0.06); },
    close: () => { tone(600, 0.05, 'sine', 0.05, 0); tone(420, 0.07, 'sine', 0.05, 0.05); },
    buy: () => { tone(660, 0.07, 'triangle', 0.09, 0); tone(990, 0.12, 'triangle', 0.09, 0.07); },
    error: () => { tone(220, 0.12, 'square', 0.05, 0); },
    fanfare: () => { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i === 3 ? 0.4 : 0.12, 'triangle', 0.13, i * 0.12)); }
  };

  /* ---------- Item icons (drawn SVG, no emoji) ---------- */
  const TYPE_HEX = { Normal: '#a8a77a', Fire: '#ee8130', Water: '#6390f0', Electric: '#f7d02c', Grass: '#7ac74c', Ice: '#96d9d6', Fighting: '#c22e28', Poison: '#a33ea1', Ground: '#e2bf65', Flying: '#a98ff3', Psychic: '#f95587', Bug: '#a6b91a', Rock: '#b6a136', Ghost: '#735797', Dragon: '#6f35fc', Steel: '#b7b7ce', Dark: '#705746', Fairy: '#d685ad' };
  function bottle(body, cap) {
    return `<svg viewBox="0 0 48 48"><rect x="17" y="4" width="14" height="7" rx="2" fill="#e5e7eb" stroke="#334155" stroke-width="1.5"/><path d="M15 13h18l2 6v20a5 5 0 0 1-5 5H18a5 5 0 0 1-5-5V19z" fill="${body}" stroke="#1e293b" stroke-width="2"/><rect x="16" y="22" width="16" height="10" rx="2" fill="#fff" opacity=".9"/><path d="M24 24v6M21 27h6" stroke="${cap}" stroke-width="2.4" stroke-linecap="round"/><path d="M17 16h3v20h-3z" fill="#fff" opacity=".35"/></svg>`;
  }
  function berry(c1, c2, leaf = '#22c55e') {
    return `<svg viewBox="0 0 48 48"><path d="M24 12c3-6 9-7 12-6-2 5-7 7-12 6z" fill="${leaf}" stroke="#14532d" stroke-width="1.5"/><circle cx="24" cy="28" r="14" fill="${c1}" stroke="#1e293b" stroke-width="2"/><circle cx="19" cy="23" r="4" fill="#fff" opacity=".45"/><path d="M14 31c4 4 16 4 20 0" stroke="${c2}" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`;
  }
  function gem(c1, c2) {
    return `<svg viewBox="0 0 48 48"><path d="M24 4 40 18 24 44 8 18z" fill="${c1}" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/><path d="M8 18h32M24 4l-6 14 6 26 6-26z" stroke="${c2}" stroke-width="1.6" fill="none" opacity=".8"/><path d="M14 16l6-6" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/></svg>`;
  }
  function disc(c) {
    return `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="19" fill="${c}" stroke="#1e293b" stroke-width="2"/><circle cx="24" cy="24" r="19" fill="url(#tmsh)"/><defs><radialGradient id="tmsh" cx=".35" cy=".3"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><circle cx="24" cy="24" r="6" fill="#e2e8f0" stroke="#1e293b" stroke-width="2"/><text x="24" y="40" font-size="7" font-weight="900" text-anchor="middle" fill="#fff" font-family="system-ui">TM</text></svg>`;
  }
  const ICONS = {
    potion: () => bottle('#a855f7', '#a855f7'),
    superpotion: () => bottle('#f97316', '#ea580c'),
    oran: () => berry('#3b82f6', '#1d4ed8'),
    razz: () => berry('#ef4444', '#991b1b'),
    fireStone: () => gem('#f97316', '#fde68a'),
    waterStone: () => gem('#38bdf8', '#e0f2fe'),
    thunderStone: () => gem('#facc15', '#fefce8'),
    leafStone: () => gem('#22c55e', '#dcfce7'),
    moonStone: () => gem('#64748b', '#e9d5ff'),
    speciesCandy: () => `<svg viewBox="0 0 48 48"><path d="M6 18l8 6-8 6zM42 18l-8 6 8 6z" fill="#f9a8d4" stroke="#9d174d" stroke-width="2" stroke-linejoin="round"/><ellipse cx="24" cy="24" rx="12" ry="10" fill="#f472b6" stroke="#9d174d" stroke-width="2"/><path d="M16 20q8 8 16 0" stroke="#fff" stroke-width="2.5" fill="none" opacity=".7"/></svg>`,
    townMap: () => `<svg viewBox="0 0 48 48"><path d="M6 10l12-4 12 4 12-4v32l-12 4-12-4-12 4z" fill="#bae6fd" stroke="#0c4a6e" stroke-width="2" stroke-linejoin="round"/><path d="M18 6v32M30 10v32" stroke="#0c4a6e" stroke-width="1.5" opacity=".6"/><path d="M10 30c6-8 10 2 16-6s8 0 12-4" stroke="#16a34a" stroke-width="3" fill="none"/><circle cx="26" cy="24" r="3" fill="#ef4444"/></svg>`,
    runningShoes: () => `<svg viewBox="0 0 48 48"><path d="M6 30c8 0 10-12 18-12l4 6c6 2 12 2 14 6v6H6z" fill="#ef4444" stroke="#7f1d1d" stroke-width="2" stroke-linejoin="round"/><path d="M6 36h36v4H6z" fill="#f8fafc" stroke="#334155" stroke-width="2"/><path d="M22 22l3 4M26 20l3 4" stroke="#fff" stroke-width="2"/></svg>`,
    incubator: () => `<svg viewBox="0 0 48 48"><rect x="10" y="34" width="28" height="8" rx="3" fill="#a16207" stroke="#422006" stroke-width="2"/><path d="M12 34V22a12 12 0 0 1 24 0v12" fill="rgba(186,230,253,.55)" stroke="#0c4a6e" stroke-width="2"/><ellipse cx="24" cy="27" rx="6" ry="8" fill="#fef3c7" stroke="#a16207" stroke-width="1.5"/></svg>`,
    leftovers: () => `<svg viewBox="0 0 48 48"><path d="M24 14c-10-6-18 2-16 12 2 11 10 17 16 15 6 2 14-4 16-15 2-10-6-18-16-12z" fill="#ef4444" stroke="#1e293b" stroke-width="2"/><path d="M30 30c4 0 6 4 4 8-3-2-6-1-8-4z" fill="#fef3c7" stroke="#1e293b" stroke-width="1.5"/><path d="M24 14c0-5 3-8 6-9" stroke="#78350f" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="16" cy="22" r="3" fill="#fff" opacity=".5"/></svg>`,
    charcoal: () => `<svg viewBox="0 0 48 48"><path d="M10 30l6-14 14-4 10 10-4 14-16 4z" fill="#292524" stroke="#0c0a09" stroke-width="2" stroke-linejoin="round"/><path d="M18 20l10 2 4 10" stroke="#f97316" stroke-width="2" fill="none" opacity=".85"/><path d="M14 30l8 2" stroke="#fb923c" stroke-width="1.6" opacity=".7"/></svg>`,
    mysticWater: () => `<svg viewBox="0 0 48 48"><path d="M24 5C18 16 11 22 11 30a13 13 0 0 0 26 0c0-8-7-14-13-25z" fill="#38bdf8" stroke="#0c4a6e" stroke-width="2"/><path d="M18 28c0 5 3 8 6 8" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".7"/></svg>`,
    miracleSeed: () => `<svg viewBox="0 0 48 48"><ellipse cx="24" cy="30" rx="10" ry="12" fill="#a16207" stroke="#422006" stroke-width="2"/><path d="M24 18c0-6 4-10 10-11-1 6-5 10-10 11zM24 18c0-5-3-8-8-9 1 5 4 8 8 9z" fill="#22c55e" stroke="#14532d" stroke-width="1.5"/></svg>`,
    magnet: () => `<svg viewBox="0 0 48 48"><path d="M12 8h8v16a4 4 0 0 0 8 0V8h8v16a12 12 0 0 1-24 0z" fill="#ef4444" stroke="#1e293b" stroke-width="2"/><rect x="12" y="8" width="8" height="7" fill="#e5e7eb" stroke="#1e293b" stroke-width="2"/><rect x="28" y="8" width="8" height="7" fill="#e5e7eb" stroke="#1e293b" stroke-width="2"/></svg>`,
    focusBand: () => `<svg viewBox="0 0 48 48"><path d="M6 20c12-6 24-6 36 0v8c-12-6-24-6-36 0z" fill="#ef4444" stroke="#7f1d1d" stroke-width="2"/><path d="M34 24l8 14-6-2-2 6-6-14" fill="#ef4444" stroke="#7f1d1d" stroke-width="2"/><circle cx="24" cy="22" r="4" fill="#fde047" stroke="#7f1d1d" stroke-width="1.5"/></svg>`,
    coin: () => `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" fill="#facc15" stroke="#a16207" stroke-width="3"/><circle cx="24" cy="24" r="12" fill="none" stroke="#fef08a" stroke-width="2"/><text x="24" y="30" font-size="16" font-weight="900" text-anchor="middle" fill="#a16207" font-family="system-ui">P</text></svg>`
  };
  function itemIcon(key, it) {
    if (['pokeball', 'greatball', 'ultraball', 'masterball'].includes(key) && PA().getPokeballSvg) return PA().getPokeballSvg(key);
    if (it && it.isTm) return disc(TYPE_HEX[(it.move && it.move.type) || 'Normal'] || '#94a3b8');
    return (ICONS[key] || ICONS.coin)();
  }

  /* ---------- Scene shell ---------- */
  function coins() { try { return (PA().getInventory().coins) || 0; } catch (_) { return 0; } }
  function coinPill() { return `<span class="fx-coins">${ICONS.coin()}<b data-coins>${coins()}</b></span>`; }
  function refreshCoins(root) { (root || document).querySelectorAll('[data-coins]').forEach(el => { el.textContent = coins(); }); }

  // createScene({ id, theme, title, subtitle, bgSvg, onClose }) -> { root, body, close }
  function createScene(opt) {
    let root = document.getElementById(opt.id);
    if (root) root.remove();
    root = document.createElement('div');
    root.id = opt.id;
    root.className = `fx-scene fx-${opt.theme || 'default'}`;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-label', opt.title);
    root.innerHTML = `
      <div class="fx-bg">${opt.bgImage ? `<div class="fx-bgimg" style="background-image:url('${mediaUrl(opt.bgImage)}');${opt.bgFilter ? `filter:${opt.bgFilter};` : ''}"></div><div class="fx-bgshade"></div>` : (opt.bgSvg || '')}</div>
      <header class="fx-head">
        <button class="fx-back" type="button" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <div class="fx-titles"><h2>${esc(opt.title)}</h2>${opt.subtitle ? `<small>${esc(opt.subtitle)}</small>` : ''}</div>
        ${opt.hideCoins ? '<span></span>' : coinPill()}
      </header>
      <div class="fx-body"></div>`;
    document.body.appendChild(root);
    requestAnimationFrame(() => root.classList.add('in'));
    sfx.open();
    const close = () => {
      if (root._closing) return;
      if (opt.canClose && !opt.canClose()) return;
      root._closing = true;
      root.classList.remove('in');
      sfx.close();
      setTimeout(() => { root.remove(); if (opt.onClose) opt.onClose(); }, 260);
      try { if (PA().refreshTopHud) PA().refreshTopHud(); } catch (_) {}
      try { if (window.__refreshV20Hud) window.__refreshV20Hud(); } catch (_) {}
    };
    root.querySelector('.fx-back').addEventListener('click', close);
    root.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    return { root, body: root.querySelector('.fx-body'), close };
  }

  // Replace a button's existing listeners and bind a new handler.
  function rebind(id, fn) {
    const el = document.getElementById(id);
    if (!el) return null;
    const clone = el.cloneNode(true);
    el.parentNode.replaceChild(clone, el);
    clone.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); fn(e); });
    return clone;
  }

  function persistInventory() {
    const core = C(), pa = PA();
    const inv = pa.getInventory();
    const s = core.loadSave() || {};
    s.inventory = inv;
    core.writeSave(s);
    if (pa.saveExploreState) pa.saveExploreState();
    if (pa.refreshTopHud) pa.refreshTopHud();
  }

  // Box helpers: the real storage list is save.caughtList (normalised via __PA).
  function box() { try { return PA().getStorageBox() || []; } catch (_) { return []; } }
  function speciesName(id) { const sp = (PA().SPECIES_DB || {})[id]; return sp ? sp.name : `#${id}`; }

  function burst(host, x, y, colors, n = 18) {
    for (let i = 0; i < n; i++) {
      const d = document.createElement('i');
      d.className = 'fx-confetti';
      const a = Math.random() * Math.PI * 2, r = 50 + Math.random() * 90;
      d.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % colors.length]};--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r - 40}px;--rot:${Math.random() * 720}deg`;
      host.appendChild(d);
      setTimeout(() => d.remove(), 1100);
    }
  }

  window.UIKit = { mediaUrl, art, esc, sfx, itemIcon, TYPE_HEX, ICONS, coins, coinPill, refreshCoins, createScene, rebind, persistInventory, box, speciesName, burst };
})();
