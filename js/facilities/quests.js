/* Pocket Adventure v25 — Ranger Mission Board (rebuilt quests + daily challenges). */
(() => {
  const K = () => window.UIKit;
  const C = () => window.__CORE;
  const PA = () => window.__PA;
  const loadSave = () => C().loadSave();
  const writeSave = (s) => C().writeSave(s);

  /* ---------- 100 Ranger missions (v25.8) ----------
     tier: easy | medium | hard | expert | route | story | collection
     val(c) returns current progress; goal is the target; reward is added to the bag on claim. */
  const R = (coins, items) => Object.assign({ coins }, items || {});
  const Q = (id, tier, title, desc, goal, val, reward, icon) => ({ id, tier, title, desc, goal, val, reward, icon: icon || 'star' });
  const has = (c, ids) => ids.filter(id => c.caught.has(id)).length;
  const legend = (c, id) => ((c.s.legendaries || {})[id] || {}).caught ? 1 : 0;
  const league = (c, ids) => ids.filter(id => c.clears.includes(id)).length;
  const ROUTE_NAMES = { 1: 'Pallet Path', 2: 'Viridian Woods Edge', 3: 'Mt. Moon Trail', 4: 'Mt. Moon Exit', 5: 'Saffron Approach', 6: 'Vermilion Fields', 7: 'Celadon Gate', 8: 'Lavender Meadow', 9: 'Rock Tunnel Path', 10: 'Power Plant Cliffs', 11: 'Golden Grasslands', 12: 'Fishing Boardwalk', 13: 'Coastal Maze', 14: 'Windy Bluff', 15: 'Safari Outskirts', 16: 'West Gate Trail', 17: 'Highway Overpass', 18: 'South Coast Road', 19: 'Open Sea', 20: 'Volcanic Waters', 21: 'Tropical Shoreline', 22: 'Frontier Trail', 23: 'Victory Road', 24: 'Northern Bridge', 25: "Bill's Cape" };
  const KANTO_QUESTS = [
    // ---------- EASY ----------
    Q('q_catch_1', 'easy', 'First Kanto Capture', 'Catch your first wild Pokémon in Explore Mode.', 1, c => c.catches, R(150, { pokeball: 5 }), 'ball'),
    Q('q_catch_5', 'easy', 'Budding Collector', 'Catch 5 Pokémon across Kanto.', 5, c => c.catches, R(300, { greatball: 3 }), 'ball'),
    Q('e_win_3', 'easy', 'First Victories', 'Win 3 battles.', 3, c => c.wins, R(150, { potion: 3 }), 'sword'),
    Q('q_win_5', 'easy', 'Route Battler', 'Win 5 battles.', 5, c => c.wins, R(250, { superpotion: 3 }), 'sword'),
    Q('e_dex_5', 'easy', 'Pokédex Starter', 'Register 5 different species.', 5, c => c.dex, R(200, { pokeball: 5 }), 'book'),
    Q('e_team_3', 'easy', 'Growing Team', 'Have 3 Pokémon on your team.', 3, c => c.team, R(200, { oran: 3 }), 'heart'),
    Q('e_lv_8', 'easy', 'Training Day', 'Train your partner to Lv. 8.', 8, c => c.partnerLv, R(200, { potion: 3 }), 'up'),
    Q('q_lv_12', 'easy', 'Rising Partner', 'Train your partner to Lv. 12.', 12, c => c.partnerLv, R(400, { thunderStone: 1 }), 'up'),
    Q('e_hatch_1', 'easy', 'Egg Watcher', 'Hatch an egg at the Hatchery.', 1, c => c.hatched, R(250, { greatball: 2 }), 'heart'),
    Q('e_berry_3', 'easy', 'Berry Picker', 'Pick 3 berries from berry bushes in Explore.', 3, c => c.berries, R(150, { razz: 3 }), 'heart'),
    Q('e_dig_2', 'easy', 'Treasure Digger', 'Dig up treasure at 2 dig spots.', 2, c => c.digs, R(200, { greatball: 2 }), 'up'),
    Q('e_hidden_2', 'easy', 'Keen Eye', 'Find 2 hidden items on the routes.', 2, c => c.hidden, R(200, { superpotion: 2 }), 'star'),
    Q('e_care_5', 'easy', 'Caring Trainer', 'Care for your Sanctuary Pokémon 5 times.', 5, c => c.life.care || 0, R(150, { oran: 5 }), 'heart'),
    Q('e_status_3', 'easy', 'Status Starter', 'Inflict a status condition 3 times.', 3, c => c.life.status || 0, R(200, { razz: 2 }), 'bolt'),
    Q('e_types_3', 'easy', 'Type Variety', 'Catch Pokémon of 3 different types.', 3, c => c.typesOwned, R(200, { greatball: 2 }), 'book'),
    Q('e_bug_2', 'easy', 'Bug Catcher', 'Catch 2 different Bug-type species.', 2, c => c.typeCount('Bug'), R(150, { pokeball: 5 }), 'ball'),
    // ---------- MEDIUM ----------
    Q('q_dex_10', 'medium', "Oak's Research Aide", 'Register 10 different species.', 10, c => c.dex, R(500, { ultraball: 3 }), 'book'),
    Q('m_dex_25', 'medium', 'Field Researcher', 'Register 25 different species.', 25, c => c.dex, R(900, { ultraball: 4 }), 'book'),
    Q('m_catch_20', 'medium', 'Seasoned Catcher', 'Catch 20 Pokémon.', 20, c => c.catches, R(600, { greatball: 6 }), 'ball'),
    Q('q_win_15', 'medium', 'Ace Trainer', 'Win 15 battles.', 15, c => c.wins, R(600, { ultraball: 5 }), 'sword'),
    Q('m_win_30', 'medium', 'Battle Hardened', 'Win 30 battles.', 30, c => c.wins, R(900, { superpotion: 5 }), 'sword'),
    Q('q_gym_1', 'medium', 'Boulder Breaker', 'Earn your first Gym Badge.', 1, c => c.badges, R(400, { razz: 3 }), 'badge'),
    Q('m_gym_2', 'medium', 'Double Badge', 'Earn 2 Gym Badges.', 2, c => c.badges, R(600, { greatball: 5 }), 'badge'),
    Q('q_gym_4', 'medium', 'Halfway to Indigo', 'Earn 4 Gym Badges.', 4, c => c.badges, R(900, { fireStone: 1, waterStone: 1 }), 'badge'),
    Q('m_team_6', 'medium', 'Full Team', 'Have a full team of 6 Pokémon.', 6, c => c.team, R(700, { superpotion: 4 }), 'heart'),
    Q('m_lv_25', 'medium', 'Strong Bond', 'Train your partner to Lv. 25.', 25, c => c.partnerLv, R(800, { leafStone: 1 }), 'up'),
    Q('m_evo_1', 'medium', 'First Evolution', 'Evolve a Pokémon.', 1, c => c.evolutions, R(500, { greatball: 4 }), 'up'),
    Q('m_evo_3', 'medium', 'Evolution Expert', 'Evolve 3 Pokémon.', 3, c => c.evolutions, R(800, { moonStone: 1 }), 'up'),
    Q('m_hatch_3', 'medium', 'Hatchery Regular', 'Hatch 3 eggs.', 3, c => c.hatched, R(700, { ultraball: 3 }), 'heart'),
    Q('m_alpha_1', 'medium', 'Alpha Hunter', 'Defeat or catch an Alpha Pokémon.', 1, c => c.alphaWins, R(800, { ultraball: 3 }), 'sword'),
    Q('m_route100_1', 'medium', 'Route Master', 'Fully explore any route (100%).', 1, c => c.routesDone, R(800, { ultraball: 3 }), 'star'),
    Q('m_types_8', 'medium', 'Type Collector', 'Catch Pokémon of 8 different types.', 8, c => c.typesOwned, R(800, { ultraball: 3 }), 'book'),
    // ---------- HARD ----------
    Q('q_gym_8', 'hard', 'Eight Badges', 'Collect all 8 Kanto Gym Badges.', 8, c => c.badges, R(2500, { masterball: 1 }), 'badge'),
    Q('h_catch_60', 'hard', 'Master Catcher', 'Catch 60 Pokémon.', 60, c => c.catches, R(1500, { ultraball: 8 }), 'ball'),
    Q('h_win_100', 'hard', 'Battle Legend', 'Win 100 battles.', 100, c => c.wins, R(2000, { superpotion: 8 }), 'sword'),
    Q('h_dex_60', 'hard', 'Kanto Scholar', 'Register 60 different species.', 60, c => c.dex, R(2000, { ultraball: 8 }), 'book'),
    Q('q_shiny_1', 'hard', 'Starlight Encounter', 'Own a ✨ Shiny Pokémon.', 1, c => c.shinies, R(1200, { ultraball: 5 }), 'star'),
    Q('h_shiny_3', 'hard', 'Shiny Collector', 'Own 3 ✨ Shiny Pokémon.', 3, c => c.shinies, R(2500, { ultraball: 8 }), 'star'),
    Q('h_lv_50', 'hard', 'Peak Partner', 'Train your partner to Lv. 50.', 50, c => c.partnerLv, R(2500, { ultraball: 6 }), 'up'),
    Q('h_alpha_5', 'hard', 'Alpha Slayer', 'Defeat or catch 5 Alphas.', 5, c => c.alphaWins, R(2000, { fireStone: 1, thunderStone: 1 }), 'sword'),
    Q('h_alpharoutes_10', 'hard', 'Alpha Tracker', 'Beat Alphas on 10 different routes.', 10, c => c.alphaRoutes, R(2500, { ultraball: 8 }), 'sword'),
    Q('h_evo_10', 'hard', 'Evolution Master', 'Evolve 10 Pokémon.', 10, c => c.evolutions, R(2000, { moonStone: 1, leafStone: 1 }), 'up'),
    Q('h_route100_5', 'hard', 'Cartographer', 'Fully explore 5 routes (100%).', 5, c => c.routesDone, R(2000, { ultraball: 6 }), 'star'),
    Q('h_hidden_25', 'hard', 'Relic Hunter', 'Find 25 hidden items.', 25, c => c.hidden, R(1800, { ultraball: 6 }), 'star'),
    Q('h_types_15', 'hard', 'Every Type', 'Catch Pokémon of all 15 types.', 15, c => c.typesOwned, R(3000, { masterball: 1 }), 'book'),
    Q('h_rival_3', 'hard', 'Rival Pack Tamer', 'Win all 3 Rival Pack battles.', 3, c => league(c, ['rival1', 'rival2', 'rival3']), R(2000, { ultraball: 6 }), 'sword'),
    Q('h_e4_1', 'hard', 'Elite Challenger', 'Defeat an Elite Four Guardian.', 1, c => league(c, ['lorelei', 'bruno', 'agatha', 'lance']), R(2500, { ultraball: 8 }), 'badge'),
    // ---------- EXPERT ----------
    Q('x_dex_100', 'expert', "Professor's Pride", 'Register 100 different species.', 100, c => c.dex, R(5000, { masterball: 1 }), 'book'),
    Q('x_dex_150', 'expert', 'Living Pokédex', 'Register 150 different species.', 150, c => c.dex, R(15000, { masterball: 3 }), 'book'),
    Q('x_catch_150', 'expert', 'Catch Machine', 'Catch 150 Pokémon.', 150, c => c.catches, R(4000, { ultraball: 15 }), 'ball'),
    Q('x_win_300', 'expert', 'Unstoppable', 'Win 300 battles.', 300, c => c.wins, R(5000, { masterball: 1 }), 'sword'),
    Q('x_shiny_10', 'expert', 'Shiny Hunter', 'Own 10 ✨ Shiny Pokémon.', 10, c => c.shinies, R(8000, { masterball: 2 }), 'star'),
    Q('x_alpha_20', 'expert', 'Alpha King', 'Defeat or catch 20 Alphas.', 20, c => c.alphaWins, R(6000, { masterball: 1 }), 'sword'),
    Q('x_routes_all', 'expert', 'World Explorer', 'Fully explore all 25 Kanto routes.', 25, c => c.routesDone, R(10000, { masterball: 2 }), 'star'),
    Q('x_hof', 'expert', 'Indigo Champion', 'Defeat the Indigo Champion and enter the Hall of Fame.', 1, c => c.hof ? 1 : 0, R(6000, { masterball: 1 }), 'badge'),
    Q('x_rematch_8', 'expert', 'Rematch Master', 'Win all 8 Champion Rematches.', 8, c => c.clears.filter(id => id.startsWith('rm_')).length, R(8000, { masterball: 2 }), 'badge'),
    // ---------- LEGENDARY & STORY ----------
    Q('s_zapdos', 'story', '⚡ Thunder Over the Power Plant', 'Rumor: after the Thunder Badge, lightning strikes the cliffs of Route 10. Catch Zapdos.', 1, c => legend(c, 145), R(3000, { ultraball: 5 }), 'bolt'),
    Q('s_articuno', 'story', '❄️ Frost on the Open Sea', 'Rumor: after the Soul Badge, the sea on Route 19 begins to freeze. Catch Articuno.', 1, c => legend(c, 144), R(3500, { ultraball: 5 }), 'star'),
    Q('s_moltres', 'story', '🔥 Flames on Victory Road', 'Rumor: once all 8 badges are won, fire lights up Route 23. Catch Moltres.', 1, c => legend(c, 146), R(4000, { ultraball: 6 }), 'star'),
    Q('s_birds', 'story', 'Legendary Birds', 'Catch Zapdos, Articuno and Moltres.', 3, c => legend(c, 144) + legend(c, 145) + legend(c, 146), R(5000, { masterball: 1 }), 'star'),
    Q('s_mewtwo', 'story', '🧬 The Cave Beyond', 'Only a Champion may enter Cerulean Cave. Something waits in its depths. Catch Mewtwo.', 1, c => legend(c, 150), R(8000, { masterball: 1 }), 'star'),
    Q('s_mew', 'story', '🌸 Where It All Began', 'Catch every other legendary, then return to Route 1. Catch Mew.', 1, c => legend(c, 151), R(10000, { masterball: 2 }), 'star'),
    Q('s_e4_all', 'story', 'Elite Four Conquered', 'Defeat Glacier Lapras, Titan Machamp, Phantom Gengar and Elder Dragonite.', 4, c => league(c, ['lorelei', 'bruno', 'agatha', 'lance']), R(5000, { masterball: 1 }), 'badge'),
    Q('s_cave', 'story', 'Into Cerulean Cave', 'Catch a Pokémon inside Cerulean Cave.', 1, c => c.routeCaught('route26'), R(3000, { ultraball: 8 }), 'ball'),
    Q('s_dratini', 'story', 'Dragon Sighting', 'Catch the rare Dratini, rumored to appear on Route 25.', 1, c => has(c, [147]), R(1500, { ultraball: 4 }), 'star'),
    Q('s_dragonite', 'story', 'Dragon Master', 'Own a Dragonite.', 1, c => has(c, [149]), R(5000, { masterball: 1 }), 'star'),
    // ---------- COLLECTION ----------
    Q('c_starters', 'collection', 'Starter Trio', 'Own Bulbasaur, Charmander and Squirtle.', 3, c => has(c, [1, 4, 7]), R(2000, { ultraball: 5 }), 'book'),
    Q('c_eevee', 'collection', 'Eeveelution Set', 'Own Eevee, Vaporeon, Jolteon and Flareon.', 4, c => has(c, [133, 134, 135, 136]), R(3000, { waterStone: 1, thunderStone: 1, fireStone: 1 }), 'book'),
    Q('c_pika', 'collection', 'Electric Mice', 'Own Pikachu and Raichu.', 2, c => has(c, [25, 26]), R(1200, { thunderStone: 1 }), 'bolt'),
    Q('c_water10', 'collection', 'Tidal Collection', 'Own 10 different Water-type species.', 10, c => c.typeCount('Water'), R(2000, { waterStone: 1 }), 'book'),
    Q('c_fire6', 'collection', 'Flame Collection', 'Own 6 different Fire-type species.', 6, c => c.typeCount('Fire'), R(2000, { fireStone: 1 }), 'book'),
    Q('c_grass8', 'collection', 'Garden Collection', 'Own 8 different Grass-type species.', 8, c => c.typeCount('Grass'), R(2000, { leafStone: 1 }), 'book'),
    Q('c_psychic5', 'collection', 'Mind Collection', 'Own 5 different Psychic-type species.', 5, c => c.typeCount('Psychic'), R(2000, { ultraball: 5 }), 'book'),
    Q('c_ghost3', 'collection', 'Haunted Trio', 'Own Gastly, Haunter and Gengar.', 3, c => has(c, [92, 93, 94]), R(2500, { ultraball: 5 }), 'book'),
    Q('c_dragon', 'collection', 'Dragon Line', 'Own Dratini, Dragonair and Dragonite.', 3, c => has(c, [147, 148, 149]), R(4000, { masterball: 1 }), 'book')
  ];
  // ---------- ROUTE (one per route) ----------
  for (let n = 1; n <= 25; n++) {
    KANTO_QUESTS.push(Q(`r_route${n}`, 'route', `Route ${n} · ${ROUTE_NAMES[n]}`, `Fully explore Route ${n}: see and catch its Pokémon, find its 3 hidden items and beat its Alpha.`, 100, c => c.routePct(`route${n}`), R(200 + n * 60, n % 5 === 0 ? { ultraball: 3 } : { greatball: 3 }), 'star'));
  }
  const TIERS = [['easy', '⭐ Easy', '#22c55e'], ['medium', '⭐⭐ Medium', '#38bdf8'], ['hard', '⭐⭐⭐ Hard', '#f59e0b'], ['expert', '💎 Expert', '#e879f9'], ['route', '🗺️ Routes', '#14b8a6'], ['story', '🌟 Legendary', '#a78bfa'], ['collection', '📚 Collection', '#fb7185']];
  const ITEM_NAMES = { pokeball: 'Poké Ball', greatball: 'Great Ball', ultraball: 'Ultra Ball', masterball: 'Master Ball', potion: 'Potion', superpotion: 'Super Potion', oran: 'Oran Berry', razz: 'Razz Berry', fireStone: 'Fire Stone', waterStone: 'Water Stone', thunderStone: 'Thunder Stone', leafStone: 'Leaf Stone', moonStone: 'Moon Stone' };
  function rewardText(r) { return Object.entries(r).map(([k, v]) => { if (k === 'coins') return `🪙 ${v}`; let n = ITEM_NAMES[k] || k; if (v > 1) n = /Berry$/.test(n) ? n.replace(/Berry$/, 'Berries') : n + 's'; return `${v} ${n}`; }).join(' + '); }
  KANTO_QUESTS.forEach(q => { q.rewardText = rewardText(q.reward); q.grant = inv => Object.entries(q.reward).forEach(([k, v]) => { inv[k] = (inv[k] || 0) + v; }); });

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
  const RANKS = [[0, 'Rookie Scout', '#94a3b8'], [10, 'Route Ace', '#38bdf8'], [25, 'Elite Ranger', '#a78bfa'], [50, 'Master Ranger', '#f472b6'], [80, 'Kanto Grandmaster', '#fbbf24']];

  /* ---------- metrics & daily state ---------- */
  function getQuestMetrics() {
    const s = loadSave() || {};
    const box = K().box();
    const p = PA().getPlayerMon() || { lv: 5 };
    const caught = new Set(box.map(m => m.id));
    Object.keys(s.pokedex || {}).forEach(k => { if ((s.pokedex[k].caught || 0) > 0) caught.add(Number(k)); });
    const typesOf = id => (PA().getSpeciesTypes && PA().getSpeciesTypes(id)) || [];
    const ownedTypes = new Set(); caught.forEach(id => typesOf(id).forEach(t => ownedTypes.add(t)));
    const rp = s.routeProgress || {};
    const routePct = rid => (window.__EXPLORE_WORLD && window.__EXPLORE_WORLD.pct) ? window.__EXPLORE_WORLD.pct(rid) : 0;
    let routesDone = 0; for (let n = 1; n <= 25; n++) if (routePct('route' + n) >= 100) routesDone++;
    const alphas = Object.values(s.alphas || {});
    return {
      s, caught,
      catches: Math.max(s.totalCatches || 0, Math.max(0, box.length - 1)),
      dex: caught.size,
      wins: s.totalBattlesWon || 0,
      partnerLv: p.lv || 5,
      badges: Array.isArray(s.badges) ? s.badges.length : 0,
      shinies: box.filter(m => m.isShiny).length,
      team: PA().getPartyUids ? PA().getPartyUids().length : 1,
      hatched: s.totalHatched || 0,
      evolutions: s.totalEvolutions || 0,
      berries: s.totalBerries || 0,
      digs: s.totalDigs || 0,
      hidden: Object.values(rp).reduce((a, r) => a + Math.min(3, (r.hidden || []).length), 0),
      life: s.lifetime || {},
      typesOwned: ownedTypes.size,
      typeCount: t => [...caught].filter(id => typesOf(id).includes(t)).length,
      alphaWins: alphas.reduce((a, r) => a + (r.wins || 0), 0),
      alphaRoutes: alphas.filter(r => r.wins).length,
      clears: Array.isArray(s.leagueClears) ? s.leagueClears : [],
      hof: !!s.hallOfFame,
      routeCaught: rid => ((rp[rid] || {}).caught || []).length,
      routePct, routesDone
    };
  }
  const qv = (q, m) => Math.max(0, Math.min(q.goal, Math.floor(q.val(m) || 0)));
  const claimedList = () => { const s = loadSave() || {}; return Array.isArray(s.claimedQuests) ? s.claimedQuests : []; };
  const dailyToday = () => new Date().toLocaleDateString('en-CA');
  function dailyState(s) { const d = dailyToday(); if (!s.daily || s.daily.day !== d) s.daily = { day: d, prog: {}, claimed: [] }; return s.daily; }
  function todaysDailies() {
    const n = Math.floor(new Date(dailyToday() + 'T00:00:00Z').getTime() / 86400000);
    return [0, 2, 4].map(o => DAILY_POOL[(n + o) % DAILY_POOL.length]);
  }
  window.__bumpDaily = function (metric, n) {
    try { const s = loadSave(); if (!s) return; const d = dailyState(s); d.prog[metric] = (d.prog[metric] || 0) + (n || 1); s.lifetime = s.lifetime || {}; s.lifetime[metric] = (s.lifetime[metric] || 0) + (n || 1); writeSave(s); refreshHud(); } catch (_) {}
  };
  function dailyClaimable() {
    const s = loadSave() || {}; const d = (s.daily && s.daily.day === dailyToday()) ? s.daily : { prog: {}, claimed: [] };
    return todaysDailies().filter(q => !d.claimed.includes(q.id) && (d.prog[q.metric] || 0) >= q.goal).length;
  }
  function refreshHud() {
    try {
      const m = getQuestMetrics(), cl = claimedList();
      const n = KANTO_QUESTS.filter(q => !cl.includes(q.id) && qv(q, m) >= q.goal).length + dailyClaimable();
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
    const isReady = q => !cl.includes(q.id) && qv(q, m) >= q.goal;
    const list = KANTO_QUESTS.filter(q => {
      const c = cl.includes(q.id);
      if (tab === 'ready') return isReady(q);
      if (tab === 'done') return c;
      if (tab === 'all') return true;
      return q.tier === tab;
    }).sort((a, b) => {
      const rank = q => cl.includes(q.id) ? 3 : isReady(q) ? 0 : (qv(q, m) > 0 ? 1 : 2);
      return rank(a) - rank(b) || (qv(b, m) / b.goal) - (qv(a, m) / a.goal);
    });
    const readyCount = KANTO_QUESTS.filter(isReady).length;
    const tierOf = q => TIERS.find(t => t[0] === q.tier) || TIERS[0];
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
      <nav class="qx-tabs qx-tabs-scroll">${[['all', 'All'], ['ready', `Ready${readyCount ? ` (${readyCount})` : ''}`], ...TIERS.map(t => [t[0], `${t[1]} <em>${KANTO_QUESTS.filter(q => q.tier === t[0] && cl.includes(q.id)).length}/${KANTO_QUESTS.filter(q => q.tier === t[0]).length}</em>`]), ['done', 'Completed']].map(([k, l]) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}">${l}</button>`).join('')}</nav>
      <section class="qx-list">${list.length ? list.map(q => {
        const v = qv(q, m), isDone = cl.includes(q.id), ready = !isDone && v >= q.goal;
        const pct = v / q.goal, t = tierOf(q);
        return `<article class="qx-card${ready ? ' ready' : ''}${isDone ? ' done' : ''}" style="--tier:${t[2]}">
          <div class="qx-ring-wrap">${ring(isDone ? 1 : pct, isDone ? '#22c55e' : ready ? '#f59e0b' : t[2])}<span class="qx-ico">${ICON_SVG[q.icon] || ICON_SVG.star}</span></div>
          <div class="qx-card-txt"><span class="qx-tier">${t[1]}</span><b>${K().esc(q.title)}</b><small>${K().esc(q.desc)}</small><span class="qx-rew">${K().esc(q.rewardText)}</span></div>
          <div class="qx-card-side">${isDone ? '<span class="qx-done">✓</span>' : ready ? `<button class="qx-claim" data-quest="${q.id}">Claim</button>` : `<span class="qx-prog">${q.tier === 'route' ? v + '%' : v + '/' + q.goal}</span>`}</div>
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
