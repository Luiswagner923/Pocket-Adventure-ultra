/* Pocket Adventure v25 — Ranger Mission Board (rebuilt quests + daily challenges). */
(() => {
  const K = () => window.UIKit;
  const C = () => window.__CORE;
  const PA = () => window.__PA;
  const loadSave = () => C().loadSave();
  const writeSave = (s) => C().writeSave(s);

  const KANTO_QUESTS = [
      { id: 'q_catch_1', title: 'First Kanto Capture', desc: 'Catch your first wild Pokémon in Explore Mode.', goal: 1, metric: 'catches', rewardText: '🪙 150 + 5 Poké Balls', grant: (inv) => { inv.coins += 150; inv.pokeball += 5; } },
      { id: 'q_catch_5', title: 'Budding Collector', desc: 'Register 5 total catches across Kanto routes.', goal: 5, metric: 'catches', rewardText: '🪙 300 + 3 Great Balls', grant: (inv) => { inv.coins += 300; inv.greatball += 3; } },
      { id: 'q_dex_10',  title: 'Oak\'s Research Aide', desc: 'Register 10 unique species in your Kanto Pokédex.', goal: 10, metric: 'dex', rewardText: '🪙 500 + 3 Ultra Balls', grant: (inv) => { inv.coins += 500; inv.ultraball += 3; } },
      { id: 'q_win_5',   title: 'Route Battler', desc: 'Win 5 wild or Gym battles.', goal: 5, metric: 'wins', rewardText: '🪙 250 + 3 Super Potions', grant: (inv) => { inv.coins += 250; inv.superpotion += 3; } },
      { id: 'q_win_15',  title: 'Ace Trainer', desc: 'Win 15 total battles across Kanto.', goal: 15, metric: 'wins', rewardText: '🪙 600 + 5 Ultra Balls', grant: (inv) => { inv.coins += 600; inv.ultraball += 5; } },
      { id: 'q_lv_12',   title: 'Rising Partner', desc: 'Train your active partner up to Lv. 12.', goal: 12, metric: 'partnerLv', rewardText: '🪙 400 + ⚡ Thunder Stone', grant: (inv) => { inv.coins += 400; inv.thunderStone += 1; } },
      { id: 'q_gym_1',   title: 'Boulder Breaker', desc: 'Earn your first official Kanto Gym Badge.', goal: 1, metric: 'badges', rewardText: '🪙 400 + 3 Razz Berries', grant: (inv) => { inv.coins += 400; inv.razz += 3; } },
      { id: 'q_gym_4',   title: 'Halfway to Indigo', desc: 'Earn 4 official Kanto Gym Badges.', goal: 4, metric: 'badges', rewardText: '🪙 900 + 🔥 Fire & 💧 Water Stones', grant: (inv) => { inv.coins += 900; inv.fireStone += 1; inv.waterStone += 1; } },
      { id: 'q_gym_8',   title: 'Kanto League Champion', desc: 'Collect all 8 Kanto Gym Badges!', goal: 8, metric: 'badges', rewardText: '🪙 2500 + 🟣 Master Ball', grant: (inv) => { inv.coins += 2500; inv.masterball += 1; } },
      { id: 'q_shiny_1', title: 'Starlight Encounter', desc: 'Own at least 1 ✨ Shiny Pokémon.', goal: 1, metric: 'shinies', rewardText: '🪙 1200 + 5 Ultra Balls', grant: (inv) => { inv.coins += 1200; inv.ultraball += 5; } }
    ];

  const DAILY_POOL = [
      { id: 'd_win3',   title: 'Warm-Up Wins',    desc: 'Win 3 battles.',                       metric: 'wins',    goal: 3, rewardText: '🪙 150',                     grant: inv => { inv.coins += 150; } },
      { id: 'd_win8',   title: 'Battle Marathon', desc: 'Win 8 battles.',                       metric: 'wins',    goal: 8, rewardText: '🪙 400 + 2 Super Potions',   grant: inv => { inv.coins += 400; inv.superpotion = (inv.superpotion || 0) + 2; } },
      { id: 'd_catch2', title: 'Daily Catch',     desc: 'Catch 2 Pokémon.',                     metric: 'catches', goal: 2, rewardText: '🪙 200 + 3 Great Balls',     grant: inv => { inv.coins += 200; inv.greatball = (inv.greatball || 0) + 3; } },
      { id: 'd_gym1',   title: 'Trainer Duty',    desc: 'Defeat a Gym Leader, Elite Four or Rematch.', metric: 'gym', goal: 1, rewardText: '🪙 300 + 2 Ultra Balls', grant: inv => { inv.coins += 300; inv.ultraball = (inv.ultraball || 0) + 2; } },
      { id: 'd_status', title: 'Status Tactician',desc: 'Inflict a status condition 3 times.',  metric: 'status',  goal: 3, rewardText: '🪙 250 + 2 Razz Berries',    grant: inv => { inv.coins += 250; inv.razz = (inv.razz || 0) + 2; } },
      { id: 'd_care',   title: 'Caring Trainer',  desc: 'Care for your Sanctuary Pokémon 3 times.', metric: 'care', goal: 3, rewardText: '🪙 150 + 3 Oran Berries',  grant: inv => { inv.coins += 150; inv.oran = (inv.oran || 0) + 3; } }
    ];

  const METRIC_ICON = { catches: 'ball', dex: 'book', wins: 'sword', partnerLv: 'up', badges: 'badge', shinies: 'star', gym: 'badge', status: 'bolt', care: 'heart' };
  const ICON_SVG = {
    ball: '<svg viewBox="0 0 32 32"><path d="M4 16a12 12 0 0 1 24 0z" fill="#ef4444"/><path d="M4 16a12 12 0 0 0 24 0z" fill="#fff"/><circle cx="16" cy="16" r="12" fill="none" stroke="#1e293b" stroke-width="2.4"/><path d="M4 16h24" stroke="#1e293b" stroke-width="2.4"/><circle cx="16" cy="16" r="4" fill="#fff" stroke="#1e293b" stroke-width="2.4"/></svg>',
    book: '<svg viewBox="0 0 32 32"><rect x="6" y="4" width="20" height="24" rx="3" fill="#ef4444" stroke="#7f1d1d" stroke-width="2"/><rect x="10" y="9" width="12" height="7" rx="2" fill="#bae6fd"/><circle cx="12" cy="22" r="2" fill="#fde047"/></svg>',
    sword: '<svg viewBox="0 0 32 32"><path d="M22 4l6 0 0 6-12 12-6-6z" fill="#e2e8f0" stroke="#334155" stroke-width="2"/><path d="M8 18l6 6-3 3-6-6z" fill="#f59e0b" stroke="#78350f" stroke-width="2"/></svg>',
    up: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#22c55e" stroke="#14532d" stroke-width="2"/><path d="M16 23V10m-6 6 6-6 6 6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    badge: '<svg viewBox="0 0 32 32"><path d="M16 3l11 7v12l-11 7-11-7V10z" fill="#facc15" stroke="#a16207" stroke-width="2"/><path d="M16 9l6 4v6l-6 4-6-4v-6z" fill="#fef08a"/></svg>',
    star: '<svg viewBox="0 0 32 32"><path d="M16 3l4 9 10 1-8 7 3 10-9-5-9 5 3-10-8-7 10-1z" fill="#fde047" stroke="#a16207" stroke-width="2" stroke-linejoin="round"/></svg>',
    bolt: '<svg viewBox="0 0 32 32"><path d="M18 3 7 18h8l-2 11 12-16h-8z" fill="#facc15" stroke="#a16207" stroke-width="2" stroke-linejoin="round"/></svg>',
    heart: '<svg viewBox="0 0 32 32"><path d="M16 27S4 19 4 11a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 8-12 16-12 16z" fill="#f472b6" stroke="#9d174d" stroke-width="2"/></svg>'
  };
  const RANKS = [[0, 'Rookie Scout', '#94a3b8'], [3, 'Route Ace', '#38bdf8'], [6, 'Elite Ranger', '#a78bfa'], [9, 'Kanto Grandmaster', '#fbbf24']];

  /* ---------- metrics & daily state ---------- */
  function getQuestMetrics() {
    const s = loadSave() || {};
    const box = K().box();
    const p = PA().getPlayerMon() || { lv: 5 };
    return {
      catches: Math.max(s.totalCatches || 0, Math.max(0, box.length - 1)),
      dex: new Set(box.map(m => m.id)).size,
      wins: s.totalBattlesWon || 0,
      partnerLv: p.lv || 5,
      badges: Array.isArray(s.badges) ? s.badges.length : 0,
      shinies: box.filter(m => m.isShiny).length
    };
  }
  const claimedList = () => { const s = loadSave() || {}; return Array.isArray(s.claimedQuests) ? s.claimedQuests : []; };
  const dailyToday = () => new Date().toLocaleDateString('en-CA');
  function dailyState(s) { const d = dailyToday(); if (!s.daily || s.daily.day !== d) s.daily = { day: d, prog: {}, claimed: [] }; return s.daily; }
  function todaysDailies() {
    const n = Math.floor(new Date(dailyToday() + 'T00:00:00Z').getTime() / 86400000);
    return [0, 2, 4].map(o => DAILY_POOL[(n + o) % DAILY_POOL.length]);
  }
  window.__bumpDaily = function (metric, n) {
    try { const s = loadSave(); if (!s) return; const d = dailyState(s); d.prog[metric] = (d.prog[metric] || 0) + (n || 1); writeSave(s); refreshHud(); } catch (_) {}
  };
  function dailyClaimable() {
    const s = loadSave() || {}; const d = (s.daily && s.daily.day === dailyToday()) ? s.daily : { prog: {}, claimed: [] };
    return todaysDailies().filter(q => !d.claimed.includes(q.id) && (d.prog[q.metric] || 0) >= q.goal).length;
  }
  function refreshHud() {
    try {
      const m = getQuestMetrics(), cl = claimedList();
      const n = KANTO_QUESTS.filter(q => !cl.includes(q.id) && (m[q.metric] || 0) >= q.goal).length + dailyClaimable();
      ['sanc-quest-dot', 'exp-quest-dot'].forEach(id => { const d = document.getElementById(id); if (d) d.classList.toggle('hidden', n === 0); });
      const mini = document.getElementById('sanc-badge-mini'); if (mini) mini.textContent = `${m.badges}/8`;
    } catch (_) {}
  }
  window.__refreshV20Hud = refreshHud;

  /* ---------- scene ---------- */
  let sc = null, tab = 'all';
  const BG = `<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" class="fx-bgsvg"><defs><linearGradient id="qbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#134e4a"/><stop offset="1" stop-color="#042f2e"/></linearGradient></defs><rect width="400" height="800" fill="url(#qbg)"/><g stroke="#2dd4bf" stroke-opacity=".08" stroke-width="2" fill="none">${Array.from({ length: 14 }, (_, i) => `<path d="M-20 ${40 + i * 60}c80-30 160 30 240 0s160-30 220 0"/>`).join('')}</g></svg>`;

  function openQuests() {
    sc = K().createScene({ id: 'fx-quests', theme: 'quests', title: 'Ranger Missions', subtitle: 'Complete missions to earn rewards', bgImage: 'route1-map.jpg', bgFilter: 'blur(4px) saturate(1.1)', onClose: () => { sc = null; refreshHud(); } });
    render();
  }

  function timeLeft() {
    const now = new Date(); const mid = new Date(now); mid.setHours(24, 0, 0, 0);
    const m = Math.round((mid - now) / 60000);
    return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`;
  }

  function ring(pct, color) {
    const c = 2 * Math.PI * 20;
    return `<svg class="qx-ring" viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" stroke="rgba(15,23,42,.12)" stroke-width="5" fill="none"/><circle cx="24" cy="24" r="20" stroke="${color}" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct)}" transform="rotate(-90 24 24)"/></svg>`;
  }

  function render() {
    if (!sc) return;
    const m = getQuestMetrics(), cl = claimedList();
    const s = loadSave() || {}; const d = dailyState(s);
    const done = cl.length;
    let rank = RANKS[0], next = RANKS[1];
    RANKS.forEach((r, i) => { if (done >= r[0]) { rank = r; next = RANKS[i + 1]; } });
    const prog = next ? (done - rank[0]) / (next[0] - rank[0]) : 1;
    const streak = (s.dailyStreak && s.dailyStreak.n) || 0;
    const dailies = todaysDailies();
    const list = KANTO_QUESTS.filter(q => {
      const c = cl.includes(q.id), r = !c && (m[q.metric] || 0) >= q.goal;
      return tab === 'ready' ? r : tab === 'done' ? c : true;
    }).sort((a, b) => {
      const sc2 = q => cl.includes(q.id) ? 2 : ((m[q.metric] || 0) >= q.goal ? 0 : 1);
      return sc2(a) - sc2(b);
    });
    const readyCount = KANTO_QUESTS.filter(q => !cl.includes(q.id) && (m[q.metric] || 0) >= q.goal).length;

    sc.body.innerHTML = `
      <section class="qx-rank" style="--rk:${rank[2]}">
        <div class="qx-medal">${ICON_SVG.badge}</div>
        <div class="qx-rank-txt"><small>Ranger rank</small><b>${rank[1]}</b>
          <div class="qx-bar"><i style="width:${Math.round(prog * 100)}%"></i></div>
          <small>${next ? `${next[0] - done} more mission${next[0] - done === 1 ? '' : 's'} to ${next[1]}` : 'Highest rank reached!'}</small></div>
        <div class="qx-count"><b>${done}</b><small>/ ${KANTO_QUESTS.length}</small></div>
      </section>
      <section class="qx-daily">
        <div class="qx-sec-head"><b>Daily challenges</b><span>${streak ? `<em class="qx-streak">🔥 ${streak} day${streak === 1 ? '' : 's'}</em>` : ''}Resets in ${timeLeft()}</span></div>
        <div class="qx-tickets">${dailies.map(q => {
          const v = Math.min(q.goal, d.prog[q.metric] || 0), isDone = d.claimed.includes(q.id), ready = v >= q.goal && !isDone;
          return `<div class="qx-ticket${ready ? ' ready' : ''}${isDone ? ' done' : ''}">
            <span class="qx-ico">${ICON_SVG[METRIC_ICON[q.metric]] || ICON_SVG.star}</span>
            <b>${K().esc(q.title)}</b><small>${K().esc(q.desc)}</small>
            <div class="qx-tbar"><i style="width:${Math.round(v / q.goal * 100)}%"></i></div>
            <button class="qx-claim" data-daily="${q.id}" ${ready ? '' : 'disabled'}>${isDone ? 'Claimed' : ready ? 'Claim' : `${v}/${q.goal}`}</button>
            <span class="qx-rew">${K().esc(q.rewardText)}</span>
          </div>`;
        }).join('')}</div>
      </section>
      <nav class="qx-tabs">${[['all', 'All'], ['ready', `Ready${readyCount ? ` (${readyCount})` : ''}`], ['done', 'Completed']].map(([k, l]) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}">${l}</button>`).join('')}</nav>
      <section class="qx-list">${list.length ? list.map(q => {
        const v = Math.min(q.goal, m[q.metric] || 0), isDone = cl.includes(q.id), ready = !isDone && v >= q.goal;
        const pct = v / q.goal;
        return `<article class="qx-card${ready ? ' ready' : ''}${isDone ? ' done' : ''}">
          <div class="qx-ring-wrap">${ring(isDone ? 1 : pct, isDone ? '#22c55e' : ready ? '#f59e0b' : '#14b8a6')}<span class="qx-ico">${ICON_SVG[METRIC_ICON[q.metric]] || ICON_SVG.star}</span></div>
          <div class="qx-card-txt"><b>${K().esc(q.title)}</b><small>${K().esc(q.desc)}</small><span class="qx-rew">${K().esc(q.rewardText)}</span></div>
          <div class="qx-card-side">${isDone ? '<span class="qx-done">✓</span>' : ready ? `<button class="qx-claim" data-quest="${q.id}">Claim</button>` : `<span class="qx-prog">${v}/${q.goal}</span>`}</div>
        </article>`;
      }).join('') : '<p class="qx-empty">Nothing here yet. Keep exploring Kanto!</p>'}</section>`;

    sc.body.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => { tab = b.dataset.tab; K().sfx.tap(); render(); }));
    sc.body.querySelectorAll('[data-quest]').forEach(b => b.addEventListener('click', () => claimQuest(b.dataset.quest, b)));
    sc.body.querySelectorAll('[data-daily]').forEach(b => b.addEventListener('click', () => claimDaily(b.dataset.daily, b)));
    K().refreshCoins(sc.root);
  }

  function celebrate(btn) {
    const host = sc.root; const r = btn.getBoundingClientRect(); const h = host.getBoundingClientRect();
    K().burst(host, r.left - h.left + r.width / 2, r.top - h.top + r.height / 2, ['#fde047', '#f59e0b', '#2dd4bf', '#fff'], 20);
    K().sfx.fanfare();
  }

  function claimQuest(id, btn) {
    const q = KANTO_QUESTS.find(x => x.id === id); if (!q) return;
    const inv = PA().getInventory();
    q.grant(inv);
    const s = loadSave() || {};
    if (!Array.isArray(s.claimedQuests)) s.claimedQuests = [];
    if (!s.claimedQuests.includes(id)) s.claimedQuests.push(id);
    s.inventory = inv; writeSave(s);
    if (PA().saveExploreState) PA().saveExploreState();
    celebrate(btn);
    C().showToast(`Reward: ${q.rewardText}`);
    setTimeout(render, 380);
  }

  function claimDaily(id, btn) {
    const q = DAILY_POOL.find(x => x.id === id); if (!q) return;
    const inv = PA().getInventory();
    q.grant(inv);
    const s = loadSave() || {}; const d = dailyState(s);
    if (!d.claimed.includes(id)) d.claimed.push(id);
    let bonus = '';
    if (todaysDailies().every(x => d.claimed.includes(x.id))) {
      const y = new Date(Date.now() - 86400000).toLocaleDateString('en-CA');
      const prev = s.dailyStreak || { n: 0, last: '' };
      const n = prev.last === y ? prev.n + 1 : (prev.last === dailyToday() ? prev.n : 1);
      s.dailyStreak = { n, last: dailyToday() };
      const coins = 300 + Math.min(n, 7) * 100;
      inv.coins += coins; inv.ultraball = (inv.ultraball || 0) + 2;
      bonus = ` · All done! +${coins} coins & 2 Ultra Balls (${n}-day streak)`;
    }
    s.inventory = inv; writeSave(s);
    if (PA().saveExploreState) PA().saveExploreState();
    celebrate(btn);
    C().showToast(`Reward: ${q.rewardText}${bonus}`);
    setTimeout(render, 380);
  }

  function wire() {
    if (!window.UIKit || !window.__CORE || !window.__PA) return setTimeout(wire, 50);
    K().rebind('btn-sanc-quests', openQuests);
    K().rebind('btn-explore-quests', openQuests);
    setTimeout(refreshHud, 600);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
  window.__openQuests = openQuests;
})();
