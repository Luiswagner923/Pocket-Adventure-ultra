/* Pocket Adventure — explore mode, routes, map, bag, PC storage and the battle engine
   Part of the v25 module split. Shares core helpers (loadSave, writeSave, showToast, playTone, …) declared in js/core/core.js. */
  /* =========================================================================
     EXPLORE MODE v5 (NATURAL ANIMATED LOCOMOTION + WEIGHTED ITEMS + GEN III+ IV/EV/NATURES + 1/64 SHINY)
     ========================================================================= */
  (() => {
    const canvas = document.getElementById('explore-canvas');
    const spriteLayer = document.getElementById('explore-sprite-layer');
    if (!canvas || !spriteLayer) return;
    const ctx = canvas.getContext('2d', { alpha: false });

    const btnBack = document.getElementById('btn-explore-back');
    const btnOpenKmap = document.getElementById('btn-open-kanto-map');
    const routeLabelEl = document.getElementById('explore-route-label');
    const kmapModal = document.getElementById('kanto-map-modal');
    const btnCloseKmap = document.getElementById('btn-close-kmap');
    const kmapListEl = document.getElementById('kmap-list');
    const btnKmapViewToggle = document.getElementById('btn-kmap-view-toggle');
    const kmapVisualWrap = document.getElementById('kmap-visual-wrap');
    const kmapNodesLayer = document.getElementById('kmap-nodes-layer');
    const kmdName = document.getElementById('kmd-name');
    const kmdLv = document.getElementById('kmd-lv');
    const kmdMeta = document.getElementById('kmd-meta');
    const kmdTravelBtn = document.getElementById('kmd-travel-btn');
    const kmdWildIcons = document.getElementById('kmd-wild-icons');
    const kmdRareChip = document.getElementById('kmd-rare-chip');
    const routeCurtain = document.getElementById('route-transition-curtain');
    const routeCurtainTitle = document.getElementById('route-curtain-title');
    const routeCurtainSub = document.getElementById('route-curtain-sub');
    const btnSprint = document.getElementById('btn-explore-sprint');
    const btnCry = document.getElementById('btn-explore-cry');
    const btnInteract = document.getElementById('btn-explore-interact');
    const btnBag = document.getElementById('btn-explore-bag');
    const interactIcon = document.getElementById('explore-interact-icon');
    const interactLabel = document.getElementById('explore-interact-label');
    const hintBanner = document.getElementById('explore-hint-banner');
    const coinsCountEl = document.getElementById('explore-coins-count');
    const ballsPillBtn = document.getElementById('explore-balls-pill');
    const ballIconEl = document.getElementById('explore-ball-icon');
    const ballsCountEl = document.getElementById('explore-balls-count');
    const partnerChip = document.getElementById('explore-partner-chip');
    const partnerThumb = document.getElementById('explore-partner-thumb');
    const partnerNameEl = document.getElementById('explore-partner-name');
    const partnerLvEl = document.getElementById('explore-partner-lv');
    const partnerHpEl = document.getElementById('explore-partner-hp');
    const partnerNatureEl = document.getElementById('explore-partner-nature');
    const battleFlash = document.getElementById('explore-battle-flash');

    // Modals
    const statsModal = document.getElementById('explore-stats-modal');
    const btnCloseStats = document.getElementById('btn-close-stats');
    const esmTitle = document.getElementById('esm-title');
    const esmSubtitle = document.getElementById('esm-subtitle');
    const esmGrid = document.getElementById('esm-grid');
    const esmEvTotal = document.getElementById('esm-ev-total');
    const esmExpText = document.getElementById('esm-exp-text');

    const bagModal = document.getElementById('explore-bag-modal');
    const btnCloseBag = document.getElementById('btn-close-bag');
    const ebmSummary = document.getElementById('ebm-summary');
    const ebmList = document.getElementById('ebm-list');
    const bagCoinsVal = document.getElementById('bag-coins-val');
    const bagPartnerThumb = document.getElementById('bag-partner-thumb');
    const bagPartnerName = document.getElementById('bag-partner-name');
    const bagPartnerLv = document.getElementById('bag-partner-lv');
    const bagPartnerHpFill = document.getElementById('bag-partner-hp-fill');
    const bagPartnerHpText = document.getElementById('bag-partner-hp-text');
    const bagEquippedIcon = document.getElementById('bag-equipped-icon');
    const bagEquippedLabel = document.getElementById('bag-equipped-label');
    const bagFxCanvas = document.getElementById('bag-fx-canvas');
    const bagFxCtx = bagFxCanvas ? bagFxCanvas.getContext('2d') : null;
    const bagHealFloat = document.getElementById('bag-heal-float');
    const bagSpotPedestal = document.getElementById('bag-spot-pedestal');
    const bagSpotGlow = document.getElementById('bag-spot-glow');
    const bagSpotStatBar = document.getElementById('bag-spot-stat-bar');
    const bagSpotStatLabel = document.getElementById('bag-spot-stat-label');
    const bagSpotMeterFill = document.getElementById('bag-spot-meter-fill');
    const bagTabsEl = document.getElementById('bag-tabs');
    const bagTabBallIco = document.getElementById('bag-tab-ball-ico');
    const bagTabMedIco = document.getElementById('bag-tab-med-ico');
    const bagTabStoneIco = document.getElementById('bag-tab-stone-ico');
    const bagTabKeyIco = document.getElementById('bag-tab-key-ico');
    const bagDetailIcon = document.getElementById('bag-detail-icon');
    const bagDetailName = document.getElementById('bag-detail-name');
    const bagDetailRarity = document.getElementById('bag-detail-rarity');
    const bagDetailDesc = document.getElementById('bag-detail-desc');
    const bagDetailQty = document.getElementById('bag-detail-qty');
    const bagDetailActionBtn = document.getElementById('bag-detail-action-btn');

    const joyZone = document.getElementById('explore-joy-zone');
    const joyBase = document.getElementById('explore-joy-base');
    const joyKnob = document.getElementById('explore-joy-knob');

    // Wild Battle DOM
    const wbOverlay = document.getElementById('wild-battle-overlay');
    const wbFxCanvas = document.getElementById('wb-fx-canvas');
    const wbFxCtx = wbFxCanvas.getContext('2d');
    const wbBallsLeft = document.getElementById('wb-balls-left');
    const wbEnemyName = document.getElementById('wb-enemy-name');
    const wbEnemyLv = document.getElementById('wb-enemy-lv');
    const wbEnemyNature = document.getElementById('wb-enemy-nature');
    const wbEnemyHpFill = document.getElementById('wb-enemy-hp-fill');
    const wbEnemyHpText = document.getElementById('wb-enemy-hp-text');
    const wbEnemyImg = document.getElementById('wb-enemy-img');
    const wbPokeballActor = document.getElementById('wb-pokeball-actor');
    const wbPlayerName = document.getElementById('wb-player-name');
    const wbPlayerLv = document.getElementById('wb-player-lv');
    const wbPlayerNature = document.getElementById('wb-player-nature');
    const wbPlayerHpFill = document.getElementById('wb-player-hp-fill');
    const wbPlayerHpText = document.getElementById('wb-player-hp-text');
    const wbPlayerImg = document.getElementById('wb-player-img');
    const wbLog = document.getElementById('wb-log');
    const wbCycleBall = document.getElementById('wb-cycle-ball');
    const wbBtnRazz = document.getElementById('wb-btn-razz');
    const wbBtnHeal = document.getElementById('wb-btn-heal');
    const wbMoveBtns = [0, 1, 2, 3].map(i => document.getElementById(`wb-move-${i}`));
    const wbBtnBall = document.getElementById('wb-btn-ball');
    const wbBtnSwitch = document.getElementById('wb-btn-switch');
    const wbBtnRun = document.getElementById('wb-btn-run');
    const wbArena = document.getElementById('wb-arena');
    const wbBgLayer = document.getElementById('wb-bg-layer');
    const wbRouteTag = document.getElementById('wb-route-tag');
    const wbFloatLayer = document.getElementById('wb-float-layer');
    const wbCineIntro = document.getElementById('wb-cinematic-intro');
    const wbCineTag = document.getElementById('wb-cine-tag');
    const wbCineTitle = document.getElementById('wb-cine-title');
    const wbCineSub = document.getElementById('wb-cine-sub');
    const wbEnemyTypesEl = document.getElementById('wb-enemy-types');
    const wbPlayerTypesEl = document.getElementById('wb-player-types');
    const wbEnemyStatusEl = document.getElementById('wb-enemy-status-badges');
    const wbPlayerStatusEl = document.getElementById('wb-player-status-badges');
    const wbPlayerLaunchFlash = document.getElementById('wb-player-launch-flash');

    // PC Storage Box DOM refs
    const btnExploreBox = document.getElementById('btn-explore-box');
    const exploreBoxCountEl = document.getElementById('explore-box-count');
    const pcModal = document.getElementById('pc-storage-modal');
    const btnClosePc = document.getElementById('btn-close-pc');
    const pcDexBadge = document.getElementById('pc-dex-badge');
    const pcFilterRow = document.getElementById('pc-filter-row');
    const pcGrid = document.getElementById('pc-grid');
    const pcSpotImg = document.getElementById('pc-spot-img');
    const pcSpotDex = document.getElementById('pc-spot-dex');
    const pcSpotName = document.getElementById('pc-spot-name');
    const pcSpotLv = document.getElementById('pc-spot-lv');
    const pcSpotTypes = document.getElementById('pc-spot-types');
    const pcSpotMeta = document.getElementById('pc-spot-meta');
    const pcSpotHpFill = document.getElementById('pc-spot-hp-fill');
    const pcSpotHpText = document.getElementById('pc-spot-hp-text');
    const btnPcSetActive = document.getElementById('btn-pc-set-active');
    const btnPcHeal = document.getElementById('btn-pc-heal');
    const btnPcCry = document.getElementById('btn-pc-cry');
    const btnPcRelease = document.getElementById('btn-pc-release');

    // World dimensions matching painted 1200x896 Route 1 artwork
    const WORLD_W = 1600;
    const WORLD_H = 1195;
    const MAX_DPR = 2;

    // Shiny odds (v25.8): 1 in 40, and a catch streak of the same species raises it up to 1 in 15.
    const SHINY_RATE = 1 / 40;
    const SHINY_STREAK_BEST = 1 / 15;
    function shinyStreak() { const st = (loadSave() || {}).shinyStreak; return st && st.id ? st : null; }
    function shinyChanceFor(id) {
      const st = shinyStreak();
      if (st && st.id === id) return SHINY_RATE + (SHINY_STREAK_BEST - SHINY_RATE) * Math.min(10, st.n || 0) / 10;
      return SHINY_RATE;
    }

    // v25.2 Living wild Pokémon: each species has a temperament that decides how it reacts to you.
    const TEMPERAMENT = (() => {
      const t = {};
      const set = (k, ids) => ids.forEach(id => { t[id] = k; });
      set('flee',    [19, 20, 25, 63, 64, 77, 78, 84, 85, 113, 133, 147, 148, 151, 132, 102, 10, 13, 46, 37, 129]);
      set('charge',  [15, 21, 22, 23, 24, 32, 33, 34, 41, 42, 56, 57, 66, 67, 74, 95, 111, 112, 115, 127, 128, 130, 58, 59, 104, 105, 106, 107]);
      set('sleepy',  [143, 79, 80, 39, 40, 96, 97, 54, 35, 36, 43, 44, 131, 108, 114, 137, 88, 89]);
      set('curious', [52, 53, 16, 17, 25, 1, 4, 7, 27, 29, 50, 60, 69, 81, 100, 120, 122, 124, 125, 126, 92, 93]);
      return t;
    })();
    function temperamentFor(id) { return TEMPERAMENT[id] || 'calm'; }
    // Nocturnal visitors that join the spawn table at night (real clock).
    // v25.9: every route has exactly one Pokémon that only comes out at night
    const ROUTE_NIGHT = {
      route1: 43, route2: 48, route3: 41, route4: 46, route5: 96, route6: 60, route7: 109, route8: 92,
      route9: 104, route10: 93, route11: 35, route12: 120, route13: 98, route14: 42, route15: 49, route16: 53,
      route17: 110, route18: 24, route19: 121, route20: 87, route21: 102, route22: 39, route23: 105, route24: 54,
      route25: 79, route26: 94
    };
    const isNightNow = () => window.__PA_TIMEPHASE === 'night';
    function nightMonFor(rid) { const id = ROUTE_NIGHT[rid]; return id && SPECIES_DB[id] ? id : null; }

    const ROUTE1_MAP_SRC = window.__ROUTE1_MAP_DATA_URI || mediaPath('route1-map.jpg');
    let mapImg = new Image();
    let mapLoaded = false;
    mapImg.onload = () => { mapLoaded = true; };
    mapImg.src = ROUTE1_MAP_SRC;
    // v25.2: optional painted top-down maps per biome (./maps/<biome>.jpg). Missing files fall back to Route 1.
    const routeMapCache = {};
    let activeMapIsCustom = false;
    function routeMapKey(rt) {
      const b = String((rt && rt.biome) || '') + ' ' + String((rt && rt.name) || '');
      if (/Cave|Cavern|Tunnel|Mt\. Moon/i.test(b)) return 'cave';
      if (/Volcan|Ash|Cinnabar|Lava/i.test(b)) return 'volcano';
      if (/Sea|Coast|Shore|Bay|Water|Board|Bridge|Cape|River/i.test(b)) return 'coast';
      if (/Rock|Crag|Canyon|Cliff|Ridge|Bluff|Foothill/i.test(b)) return 'mountain';
      if (/Forest|Woods|Dusk|Autumn/i.test(b)) return 'forest';
      if (/Highway|Gate|Road|Plant|Overpass|Champion/i.test(b)) return 'road';
      return 'meadow';
    }
    function loadRouteMap(rt) {
      const key = routeMapKey(rt);
      const useImg = (img, custom) => { if (typeof gymRun !== 'undefined' && gymRun) { gymRun.prev.mapImg = img; gymRun.prev.mapLoaded = true; gymRun.prev.activeMapIsCustom = custom; return; } mapImg = img; mapLoaded = true; activeMapIsCustom = custom; };
      if (routeMapCache[key] === false) return useImg(routeMapCache.__default || mapImg, false);
      if (routeMapCache[key]) return useImg(routeMapCache[key], true);
      if (!routeMapCache.__default) routeMapCache.__default = mapImg;
      const im = new Image();
      im.onload = () => { routeMapCache[key] = im; if (routeMapKey(ROUTE_TABLES[ACTIVE_ROUTE_ID]) === key) useImg(im, true); };
      im.onerror = () => { routeMapCache[key] = false; if (routeMapKey(ROUTE_TABLES[ACTIVE_ROUTE_ID]) === key) useImg(routeMapCache.__default, false); };
      im.src = './maps/' + key + '.jpg';
    }

    // Animated Showdown GIF URL (falls back to homeArt PNG if unavailable)
    const showdownArt = (id, shiny = false) =>
      shiny
        ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/shiny/${id}.gif`
        : `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/${id}.gif`;

    function setAnimatedSpriteSrc(imgEl, id, shiny) {
      const target = showdownArt(id, shiny);
      if (imgEl.dataset.srcKey === target) return;
      imgEl.dataset.srcKey = target;
      imgEl.onerror = () => {
        imgEl.onerror = null;
        imgEl.src = homeArt(id, shiny);
      };
      imgEl.src = target;
    }

    // =========================================================================
    // AUTHENTIC POKÉMON DATA: BASE STATS, EV YIELDS, LOCOMOTION & 25 NATURES
    // =========================================================================
    const SPECIES_DB = {
      1: { name: 'Bulbasaur', loco: 'walk', base: { hp: 45, atk: 49, def: 49, spa: 65, spd: 65, spe: 45 }, evYield: { spa: 1 }, moveType: 'special', color: '#22c55e' },
      2: { name: 'Ivysaur', loco: 'walk', base: { hp: 60, atk: 62, def: 63, spa: 80, spd: 80, spe: 60 }, evYield: { spa: 1 }, moveType: 'special', color: '#22c55e' },
      3: { name: 'Venusaur', loco: 'walk', base: { hp: 80, atk: 82, def: 83, spa: 100, spd: 100, spe: 80 }, evYield: { spa: 1 }, moveType: 'special', color: '#22c55e' },
      4: { name: 'Charmander', loco: 'walk', base: { hp: 39, atk: 52, def: 43, spa: 60, spd: 50, spe: 65 }, evYield: { spe: 1 }, moveType: 'special', color: '#f97316' },
      5: { name: 'Charmeleon', loco: 'walk', base: { hp: 58, atk: 64, def: 58, spa: 80, spd: 65, spe: 80 }, evYield: { spe: 1 }, moveType: 'special', color: '#f97316' },
      6: { name: 'Charizard', loco: 'fly', base: { hp: 78, atk: 84, def: 78, spa: 109, spd: 85, spe: 100 }, evYield: { spa: 1 }, moveType: 'special', color: '#f97316' },
      7: { name: 'Squirtle', loco: 'walk', base: { hp: 44, atk: 48, def: 65, spa: 50, spd: 64, spe: 43 }, evYield: { spa: 1 }, moveType: 'special', color: '#3b82f6' },
      8: { name: 'Wartortle', loco: 'walk', base: { hp: 59, atk: 63, def: 80, spa: 65, spd: 80, spe: 58 }, evYield: { spa: 1 }, moveType: 'special', color: '#3b82f6' },
      9: { name: 'Blastoise', loco: 'walk', base: { hp: 79, atk: 83, def: 100, spa: 85, spd: 105, spe: 78 }, evYield: { spa: 1 }, moveType: 'special', color: '#3b82f6' },
      10: { name: 'Caterpie', loco: 'crawl', base: { hp: 45, atk: 30, def: 35, spa: 20, spd: 20, spe: 45 }, evYield: { spe: 1 }, moveType: 'physical', color: '#84cc16' },
      11: { name: 'Metapod', loco: 'crawl', base: { hp: 50, atk: 20, def: 55, spa: 25, spd: 25, spe: 30 }, evYield: { spa: 1 }, moveType: 'special', color: '#84cc16' },
      12: { name: 'Butterfree', loco: 'fly', base: { hp: 60, atk: 45, def: 50, spa: 90, spd: 80, spe: 70 }, evYield: { spa: 1 }, moveType: 'special', color: '#84cc16' },
      13: { name: 'Weedle', loco: 'crawl', base: { hp: 40, atk: 35, def: 30, spa: 20, spd: 20, spe: 50 }, evYield: { spe: 1 }, moveType: 'physical', color: '#84cc16' },
      14: { name: 'Kakuna', loco: 'crawl', base: { hp: 45, atk: 25, def: 50, spa: 25, spd: 25, spe: 35 }, evYield: { atk: 1 }, moveType: 'special', color: '#84cc16' },
      15: { name: 'Beedrill', loco: 'fly', base: { hp: 65, atk: 90, def: 40, spa: 45, spd: 80, spe: 75 }, evYield: { atk: 1 }, moveType: 'physical', color: '#84cc16' },
      16: { name: 'Pidgey', loco: 'fly', base: { hp: 40, atk: 45, def: 40, spa: 35, spd: 35, spe: 56 }, evYield: { spe: 1 }, moveType: 'physical', color: '#94a3b8' },
      17: { name: 'Pidgeotto', loco: 'fly', base: { hp: 63, atk: 60, def: 55, spa: 50, spd: 50, spe: 71 }, evYield: { spe: 1 }, moveType: 'physical', color: '#94a3b8' },
      18: { name: 'Pidgeot', loco: 'fly', base: { hp: 83, atk: 80, def: 75, spa: 70, spd: 70, spe: 101 }, evYield: { spe: 1 }, moveType: 'physical', color: '#94a3b8' },
      19: { name: 'Rattata', loco: 'walk', base: { hp: 30, atk: 56, def: 35, spa: 25, spd: 35, spe: 72 }, evYield: { spe: 1 }, moveType: 'physical', color: '#94a3b8' },
      20: { name: 'Raticate', loco: 'walk', base: { hp: 55, atk: 81, def: 60, spa: 50, spd: 70, spe: 97 }, evYield: { spe: 1 }, moveType: 'physical', color: '#94a3b8' },
      21: { name: 'Spearow', loco: 'fly', base: { hp: 40, atk: 60, def: 30, spa: 31, spd: 31, spe: 70 }, evYield: { spe: 1 }, moveType: 'physical', color: '#94a3b8' },
      22: { name: 'Fearow', loco: 'fly', base: { hp: 65, atk: 90, def: 65, spa: 61, spd: 61, spe: 100 }, evYield: { spe: 1 }, moveType: 'physical', color: '#94a3b8' },
      23: { name: 'Ekans', loco: 'crawl', base: { hp: 35, atk: 60, def: 44, spa: 40, spd: 54, spe: 55 }, evYield: { atk: 1 }, moveType: 'physical', color: '#a855f7' },
      24: { name: 'Arbok', loco: 'crawl', base: { hp: 60, atk: 95, def: 69, spa: 65, spd: 79, spe: 80 }, evYield: { atk: 1 }, moveType: 'physical', color: '#a855f7' },
      25: { name: 'Pikachu', loco: 'walk', base: { hp: 35, atk: 55, def: 40, spa: 50, spd: 50, spe: 90 }, evYield: { spe: 1 }, moveType: 'physical', color: '#eab308' },
      26: { name: 'Raichu', loco: 'walk', base: { hp: 60, atk: 90, def: 55, spa: 90, spd: 80, spe: 110 }, evYield: { spe: 1 }, moveType: 'special', color: '#eab308' },
      27: { name: 'Sandshrew', loco: 'walk', base: { hp: 50, atk: 75, def: 85, spa: 20, spd: 30, spe: 40 }, evYield: { atk: 1 }, moveType: 'physical', color: '#d97706' },
      28: { name: 'Sandslash', loco: 'walk', base: { hp: 75, atk: 100, def: 110, spa: 45, spd: 55, spe: 65 }, evYield: { atk: 1 }, moveType: 'physical', color: '#d97706' },
      29: { name: 'Nidoran♀', loco: 'walk', base: { hp: 55, atk: 47, def: 52, spa: 40, spd: 40, spe: 41 }, evYield: { atk: 1 }, moveType: 'physical', color: '#a855f7' },
      30: { name: 'Nidorina', loco: 'walk', base: { hp: 70, atk: 62, def: 67, spa: 55, spd: 55, spe: 56 }, evYield: { atk: 1 }, moveType: 'physical', color: '#a855f7' },
      31: { name: 'Nidoqueen', loco: 'walk', base: { hp: 90, atk: 92, def: 87, spa: 75, spd: 85, spe: 76 }, evYield: { atk: 1 }, moveType: 'physical', color: '#a855f7' },
      32: { name: 'Nidoran♂', loco: 'walk', base: { hp: 46, atk: 57, def: 40, spa: 40, spd: 40, spe: 50 }, evYield: { atk: 1 }, moveType: 'physical', color: '#a855f7' },
      33: { name: 'Nidorino', loco: 'walk', base: { hp: 61, atk: 72, def: 57, spa: 55, spd: 55, spe: 65 }, evYield: { atk: 1 }, moveType: 'physical', color: '#a855f7' },
      34: { name: 'Nidoking', loco: 'walk', base: { hp: 81, atk: 102, def: 77, spa: 85, spd: 75, spe: 85 }, evYield: { atk: 1 }, moveType: 'physical', color: '#a855f7' },
      35: { name: 'Clefairy', loco: 'walk', base: { hp: 70, atk: 45, def: 48, spa: 60, spd: 65, spe: 35 }, evYield: { spa: 1 }, moveType: 'special', color: '#f472b6' },
      36: { name: 'Clefable', loco: 'walk', base: { hp: 95, atk: 70, def: 73, spa: 95, spd: 90, spe: 60 }, evYield: { spa: 1 }, moveType: 'special', color: '#f472b6' },
      37: { name: 'Vulpix', loco: 'walk', base: { hp: 38, atk: 41, def: 40, spa: 50, spd: 65, spe: 65 }, evYield: { spe: 1 }, moveType: 'special', color: '#f97316' },
      38: { name: 'Ninetales', loco: 'walk', base: { hp: 73, atk: 76, def: 75, spa: 81, spd: 100, spe: 100 }, evYield: { spe: 1 }, moveType: 'special', color: '#f97316' },
      39: { name: 'Jigglypuff', loco: 'walk', base: { hp: 115, atk: 45, def: 20, spa: 45, spd: 25, spe: 20 }, evYield: { atk: 1 }, moveType: 'special', color: '#94a3b8' },
      40: { name: 'Wigglytuff', loco: 'walk', base: { hp: 140, atk: 70, def: 45, spa: 85, spd: 50, spe: 45 }, evYield: { spa: 1 }, moveType: 'special', color: '#94a3b8' },
      41: { name: 'Zubat', loco: 'fly', base: { hp: 40, atk: 45, def: 35, spa: 30, spd: 40, spe: 55 }, evYield: { spe: 1 }, moveType: 'physical', color: '#a855f7' },
      42: { name: 'Golbat', loco: 'fly', base: { hp: 75, atk: 80, def: 70, spa: 65, spd: 75, spe: 90 }, evYield: { spe: 1 }, moveType: 'physical', color: '#a855f7' },
      43: { name: 'Oddish', loco: 'walk', base: { hp: 45, atk: 50, def: 55, spa: 75, spd: 65, spe: 30 }, evYield: { spa: 1 }, moveType: 'special', color: '#22c55e' },
      44: { name: 'Gloom', loco: 'walk', base: { hp: 60, atk: 65, def: 70, spa: 85, spd: 75, spe: 40 }, evYield: { spa: 1 }, moveType: 'special', color: '#22c55e' },
      45: { name: 'Vileplume', loco: 'walk', base: { hp: 75, atk: 80, def: 85, spa: 110, spd: 90, spe: 50 }, evYield: { spa: 1 }, moveType: 'special', color: '#22c55e' },
      46: { name: 'Paras', loco: 'crawl', base: { hp: 35, atk: 70, def: 55, spa: 45, spd: 55, spe: 25 }, evYield: { atk: 1 }, moveType: 'physical', color: '#84cc16' },
      47: { name: 'Parasect', loco: 'crawl', base: { hp: 60, atk: 95, def: 80, spa: 60, spd: 80, spe: 30 }, evYield: { atk: 1 }, moveType: 'physical', color: '#84cc16' },
      48: { name: 'Venonat', loco: 'walk', base: { hp: 60, atk: 55, def: 50, spa: 40, spd: 55, spe: 45 }, evYield: { atk: 1 }, moveType: 'physical', color: '#84cc16' },
      49: { name: 'Venomoth', loco: 'fly', base: { hp: 70, atk: 65, def: 60, spa: 90, spd: 75, spe: 90 }, evYield: { spe: 1 }, moveType: 'special', color: '#84cc16' },
      50: { name: 'Diglett', loco: 'crawl', base: { hp: 10, atk: 55, def: 25, spa: 35, spd: 45, spe: 95 }, evYield: { spe: 1 }, moveType: 'physical', color: '#d97706' },
      51: { name: 'Dugtrio', loco: 'crawl', base: { hp: 35, atk: 100, def: 50, spa: 50, spd: 70, spe: 120 }, evYield: { spe: 1 }, moveType: 'physical', color: '#d97706' },
      52: { name: 'Meowth', loco: 'walk', base: { hp: 40, atk: 45, def: 35, spa: 40, spd: 40, spe: 90 }, evYield: { spe: 1 }, moveType: 'physical', color: '#94a3b8' },
      53: { name: 'Persian', loco: 'walk', base: { hp: 65, atk: 70, def: 60, spa: 65, spd: 65, spe: 115 }, evYield: { spe: 1 }, moveType: 'physical', color: '#94a3b8' },
      54: { name: 'Psyduck', loco: 'walk', base: { hp: 50, atk: 52, def: 48, spa: 65, spd: 50, spe: 55 }, evYield: { spa: 1 }, moveType: 'special', color: '#3b82f6' },
      55: { name: 'Golduck', loco: 'walk', base: { hp: 80, atk: 82, def: 78, spa: 95, spd: 80, spe: 85 }, evYield: { spa: 1 }, moveType: 'special', color: '#3b82f6' },
      56: { name: 'Mankey', loco: 'walk', base: { hp: 40, atk: 80, def: 35, spa: 35, spd: 45, spe: 70 }, evYield: { atk: 1 }, moveType: 'physical', color: '#dc2626' },
      57: { name: 'Primeape', loco: 'walk', base: { hp: 65, atk: 105, def: 60, spa: 60, spd: 70, spe: 95 }, evYield: { atk: 1 }, moveType: 'physical', color: '#dc2626' },
      58: { name: 'Growlithe', loco: 'walk', base: { hp: 55, atk: 70, def: 45, spa: 70, spd: 50, spe: 60 }, evYield: { atk: 1 }, moveType: 'special', color: '#f97316' },
      59: { name: 'Arcanine', loco: 'walk', base: { hp: 90, atk: 110, def: 80, spa: 100, spd: 80, spe: 95 }, evYield: { atk: 1 }, moveType: 'physical', color: '#f97316' },
      60: { name: 'Poliwag', loco: 'walk', base: { hp: 40, atk: 50, def: 40, spa: 40, spd: 40, spe: 90 }, evYield: { spe: 1 }, moveType: 'physical', color: '#3b82f6' },
      61: { name: 'Poliwhirl', loco: 'walk', base: { hp: 65, atk: 65, def: 65, spa: 50, spd: 50, spe: 90 }, evYield: { spe: 1 }, moveType: 'physical', color: '#3b82f6' },
      62: { name: 'Poliwrath', loco: 'walk', base: { hp: 90, atk: 95, def: 95, spa: 70, spd: 90, spe: 70 }, evYield: { atk: 1 }, moveType: 'physical', color: '#3b82f6' },
      63: { name: 'Abra', loco: 'fly', base: { hp: 25, atk: 20, def: 15, spa: 105, spd: 55, spe: 90 }, evYield: { spa: 1 }, moveType: 'special', color: '#ec4899' },
      64: { name: 'Kadabra', loco: 'walk', base: { hp: 40, atk: 35, def: 30, spa: 120, spd: 70, spe: 105 }, evYield: { spa: 1 }, moveType: 'special', color: '#ec4899' },
      65: { name: 'Alakazam', loco: 'walk', base: { hp: 55, atk: 50, def: 45, spa: 135, spd: 95, spe: 120 }, evYield: { spa: 1 }, moveType: 'special', color: '#ec4899' },
      66: { name: 'Machop', loco: 'walk', base: { hp: 70, atk: 80, def: 50, spa: 35, spd: 35, spe: 35 }, evYield: { atk: 1 }, moveType: 'physical', color: '#dc2626' },
      67: { name: 'Machoke', loco: 'walk', base: { hp: 80, atk: 100, def: 70, spa: 50, spd: 60, spe: 45 }, evYield: { atk: 1 }, moveType: 'physical', color: '#dc2626' },
      68: { name: 'Machamp', loco: 'walk', base: { hp: 90, atk: 130, def: 80, spa: 65, spd: 85, spe: 55 }, evYield: { atk: 1 }, moveType: 'physical', color: '#dc2626' },
      69: { name: 'Bellsprout', loco: 'walk', base: { hp: 50, atk: 75, def: 35, spa: 70, spd: 30, spe: 40 }, evYield: { atk: 1 }, moveType: 'physical', color: '#22c55e' },
      70: { name: 'Weepinbell', loco: 'walk', base: { hp: 65, atk: 90, def: 50, spa: 85, spd: 45, spe: 55 }, evYield: { atk: 1 }, moveType: 'physical', color: '#22c55e' },
      71: { name: 'Victreebel', loco: 'walk', base: { hp: 80, atk: 105, def: 65, spa: 100, spd: 70, spe: 70 }, evYield: { atk: 1 }, moveType: 'physical', color: '#22c55e' },
      72: { name: 'Tentacool', loco: 'fly', base: { hp: 40, atk: 40, def: 35, spa: 50, spd: 100, spe: 70 }, evYield: { spe: 1 }, moveType: 'special', color: '#3b82f6' },
      73: { name: 'Tentacruel', loco: 'fly', base: { hp: 80, atk: 70, def: 65, spa: 80, spd: 120, spe: 100 }, evYield: { spe: 1 }, moveType: 'special', color: '#3b82f6' },
      74: { name: 'Geodude', loco: 'walk', base: { hp: 40, atk: 80, def: 100, spa: 30, spd: 30, spe: 20 }, evYield: { atk: 1 }, moveType: 'physical', color: '#b45309' },
      75: { name: 'Graveler', loco: 'walk', base: { hp: 55, atk: 95, def: 115, spa: 45, spd: 45, spe: 35 }, evYield: { atk: 1 }, moveType: 'physical', color: '#b45309' },
      76: { name: 'Golem', loco: 'walk', base: { hp: 80, atk: 120, def: 130, spa: 55, spd: 65, spe: 45 }, evYield: { atk: 1 }, moveType: 'physical', color: '#b45309' },
      77: { name: 'Ponyta', loco: 'walk', base: { hp: 50, atk: 85, def: 55, spa: 65, spd: 65, spe: 90 }, evYield: { spe: 1 }, moveType: 'physical', color: '#f97316' },
      78: { name: 'Rapidash', loco: 'walk', base: { hp: 65, atk: 100, def: 70, spa: 80, spd: 80, spe: 105 }, evYield: { spe: 1 }, moveType: 'physical', color: '#f97316' },
      79: { name: 'Slowpoke', loco: 'walk', base: { hp: 90, atk: 65, def: 65, spa: 40, spd: 40, spe: 15 }, evYield: { atk: 1 }, moveType: 'physical', color: '#3b82f6' },
      80: { name: 'Slowbro', loco: 'walk', base: { hp: 95, atk: 75, def: 110, spa: 100, spd: 80, spe: 30 }, evYield: { spa: 1 }, moveType: 'special', color: '#3b82f6' },
      81: { name: 'Magnemite', loco: 'fly', base: { hp: 25, atk: 35, def: 70, spa: 95, spd: 55, spe: 45 }, evYield: { spa: 1 }, moveType: 'special', color: '#eab308' },
      82: { name: 'Magneton', loco: 'fly', base: { hp: 50, atk: 60, def: 95, spa: 120, spd: 70, spe: 70 }, evYield: { spa: 1 }, moveType: 'special', color: '#eab308' },
      83: { name: "Farfetch'd", loco: 'walk', base: { hp: 52, atk: 90, def: 55, spa: 58, spd: 62, spe: 60 }, evYield: { atk: 1 }, moveType: 'physical', color: '#94a3b8' },
      84: { name: 'Doduo', loco: 'walk', base: { hp: 35, atk: 85, def: 45, spa: 35, spd: 35, spe: 75 }, evYield: { atk: 1 }, moveType: 'physical', color: '#94a3b8' },
      85: { name: 'Dodrio', loco: 'walk', base: { hp: 60, atk: 110, def: 70, spa: 60, spd: 60, spe: 110 }, evYield: { spe: 1 }, moveType: 'physical', color: '#94a3b8' },
      86: { name: 'Seel', loco: 'crawl', base: { hp: 65, atk: 45, def: 55, spa: 45, spd: 70, spe: 45 }, evYield: { atk: 1 }, moveType: 'special', color: '#3b82f6' },
      87: { name: 'Dewgong', loco: 'crawl', base: { hp: 90, atk: 70, def: 80, spa: 70, spd: 95, spe: 70 }, evYield: { atk: 1 }, moveType: 'special', color: '#3b82f6' },
      88: { name: 'Grimer', loco: 'crawl', base: { hp: 80, atk: 80, def: 50, spa: 40, spd: 50, spe: 25 }, evYield: { atk: 1 }, moveType: 'physical', color: '#a855f7' },
      89: { name: 'Muk', loco: 'crawl', base: { hp: 105, atk: 105, def: 75, spa: 65, spd: 100, spe: 50 }, evYield: { atk: 1 }, moveType: 'physical', color: '#a855f7' },
      90: { name: 'Shellder', loco: 'crawl', base: { hp: 30, atk: 65, def: 100, spa: 45, spd: 25, spe: 40 }, evYield: { atk: 1 }, moveType: 'physical', color: '#3b82f6' },
      91: { name: 'Cloyster', loco: 'fly', base: { hp: 50, atk: 95, def: 180, spa: 85, spd: 45, spe: 70 }, evYield: { atk: 1 }, moveType: 'physical', color: '#3b82f6' },
      92: { name: 'Gastly', loco: 'fly', base: { hp: 30, atk: 35, def: 30, spa: 100, spd: 35, spe: 80 }, evYield: { spa: 1 }, moveType: 'special', color: '#6366f1' },
      93: { name: 'Haunter', loco: 'fly', base: { hp: 45, atk: 50, def: 45, spa: 115, spd: 55, spe: 95 }, evYield: { spa: 1 }, moveType: 'special', color: '#6366f1' },
      94: { name: 'Gengar', loco: 'walk', base: { hp: 60, atk: 65, def: 60, spa: 130, spd: 75, spe: 110 }, evYield: { spa: 1 }, moveType: 'special', color: '#6366f1' },
      95: { name: 'Onix', loco: 'crawl', base: { hp: 35, atk: 45, def: 160, spa: 30, spd: 45, spe: 70 }, evYield: { spe: 1 }, moveType: 'physical', color: '#b45309' },
      96: { name: 'Drowzee', loco: 'walk', base: { hp: 60, atk: 48, def: 45, spa: 43, spd: 90, spe: 42 }, evYield: { atk: 1 }, moveType: 'physical', color: '#ec4899' },
      97: { name: 'Hypno', loco: 'walk', base: { hp: 85, atk: 73, def: 70, spa: 73, spd: 115, spe: 67 }, evYield: { atk: 1 }, moveType: 'special', color: '#ec4899' },
      98: { name: 'Krabby', loco: 'walk', base: { hp: 30, atk: 105, def: 90, spa: 25, spd: 25, spe: 50 }, evYield: { atk: 1 }, moveType: 'physical', color: '#3b82f6' },
      99: { name: 'Kingler', loco: 'walk', base: { hp: 55, atk: 130, def: 115, spa: 50, spd: 50, spe: 75 }, evYield: { atk: 1 }, moveType: 'physical', color: '#3b82f6' },
      100: { name: 'Voltorb', loco: 'walk', base: { hp: 40, atk: 30, def: 50, spa: 55, spd: 55, spe: 100 }, evYield: { spe: 1 }, moveType: 'special', color: '#eab308' },
      101: { name: 'Electrode', loco: 'walk', base: { hp: 60, atk: 50, def: 70, spa: 80, spd: 80, spe: 150 }, evYield: { spe: 1 }, moveType: 'special', color: '#eab308' },
      102: { name: 'Exeggcute', loco: 'walk', base: { hp: 60, atk: 40, def: 80, spa: 60, spd: 45, spe: 40 }, evYield: { spa: 1 }, moveType: 'special', color: '#22c55e' },
      103: { name: 'Exeggutor', loco: 'walk', base: { hp: 95, atk: 95, def: 85, spa: 125, spd: 75, spe: 55 }, evYield: { spa: 1 }, moveType: 'special', color: '#22c55e' },
      104: { name: 'Cubone', loco: 'walk', base: { hp: 50, atk: 50, def: 95, spa: 40, spd: 50, spe: 35 }, evYield: { atk: 1 }, moveType: 'physical', color: '#d97706' },
      105: { name: 'Marowak', loco: 'walk', base: { hp: 60, atk: 80, def: 110, spa: 50, spd: 80, spe: 45 }, evYield: { atk: 1 }, moveType: 'physical', color: '#d97706' },
      106: { name: 'Hitmonlee', loco: 'walk', base: { hp: 50, atk: 120, def: 53, spa: 35, spd: 110, spe: 87 }, evYield: { atk: 1 }, moveType: 'physical', color: '#dc2626' },
      107: { name: 'Hitmonchan', loco: 'walk', base: { hp: 50, atk: 105, def: 79, spa: 35, spd: 110, spe: 76 }, evYield: { atk: 1 }, moveType: 'physical', color: '#dc2626' },
      108: { name: 'Lickitung', loco: 'walk', base: { hp: 90, atk: 55, def: 75, spa: 60, spd: 75, spe: 30 }, evYield: { spa: 1 }, moveType: 'special', color: '#94a3b8' },
      109: { name: 'Koffing', loco: 'fly', base: { hp: 40, atk: 65, def: 95, spa: 60, spd: 45, spe: 35 }, evYield: { atk: 1 }, moveType: 'physical', color: '#a855f7' },
      110: { name: 'Weezing', loco: 'fly', base: { hp: 65, atk: 90, def: 120, spa: 85, spd: 70, spe: 60 }, evYield: { atk: 1 }, moveType: 'physical', color: '#a855f7' },
      111: { name: 'Rhyhorn', loco: 'walk', base: { hp: 80, atk: 85, def: 95, spa: 30, spd: 30, spe: 25 }, evYield: { atk: 1 }, moveType: 'physical', color: '#d97706' },
      112: { name: 'Rhydon', loco: 'walk', base: { hp: 105, atk: 130, def: 120, spa: 45, spd: 45, spe: 40 }, evYield: { atk: 1 }, moveType: 'physical', color: '#d97706' },
      113: { name: 'Chansey', loco: 'walk', base: { hp: 250, atk: 5, def: 5, spa: 35, spd: 105, spe: 50 }, evYield: { spa: 1 }, moveType: 'special', color: '#94a3b8' },
      114: { name: 'Tangela', loco: 'walk', base: { hp: 65, atk: 55, def: 115, spa: 100, spd: 40, spe: 60 }, evYield: { spa: 1 }, moveType: 'special', color: '#22c55e' },
      115: { name: 'Kangaskhan', loco: 'walk', base: { hp: 105, atk: 95, def: 80, spa: 40, spd: 80, spe: 90 }, evYield: { atk: 1 }, moveType: 'physical', color: '#94a3b8' },
      116: { name: 'Horsea', loco: 'fly', base: { hp: 30, atk: 40, def: 70, spa: 70, spd: 25, spe: 60 }, evYield: { spa: 1 }, moveType: 'special', color: '#3b82f6' },
      117: { name: 'Seadra', loco: 'fly', base: { hp: 55, atk: 65, def: 95, spa: 95, spd: 45, spe: 85 }, evYield: { spa: 1 }, moveType: 'special', color: '#3b82f6' },
      118: { name: 'Goldeen', loco: 'fly', base: { hp: 45, atk: 67, def: 60, spa: 35, spd: 50, spe: 63 }, evYield: { atk: 1 }, moveType: 'physical', color: '#3b82f6' },
      119: { name: 'Seaking', loco: 'fly', base: { hp: 80, atk: 92, def: 65, spa: 65, spd: 80, spe: 68 }, evYield: { atk: 1 }, moveType: 'physical', color: '#3b82f6' },
      120: { name: 'Staryu', loco: 'walk', base: { hp: 30, atk: 45, def: 55, spa: 70, spd: 55, spe: 85 }, evYield: { spe: 1 }, moveType: 'special', color: '#3b82f6' },
      121: { name: 'Starmie', loco: 'fly', base: { hp: 60, atk: 75, def: 85, spa: 100, spd: 85, spe: 115 }, evYield: { spe: 1 }, moveType: 'special', color: '#3b82f6' },
      122: { name: 'Mr. Mime', loco: 'walk', base: { hp: 40, atk: 45, def: 65, spa: 100, spd: 120, spe: 90 }, evYield: { spa: 1 }, moveType: 'special', color: '#ec4899' },
      123: { name: 'Scyther', loco: 'fly', base: { hp: 70, atk: 110, def: 80, spa: 55, spd: 80, spe: 105 }, evYield: { atk: 1 }, moveType: 'physical', color: '#84cc16' },
      124: { name: 'Jynx', loco: 'walk', base: { hp: 65, atk: 50, def: 35, spa: 115, spd: 95, spe: 95 }, evYield: { spa: 1 }, moveType: 'special', color: '#38bdf8' },
      125: { name: 'Electabuzz', loco: 'walk', base: { hp: 65, atk: 83, def: 57, spa: 95, spd: 85, spe: 105 }, evYield: { spe: 1 }, moveType: 'special', color: '#eab308' },
      126: { name: 'Magmar', loco: 'walk', base: { hp: 65, atk: 95, def: 57, spa: 100, spd: 85, spe: 93 }, evYield: { spa: 1 }, moveType: 'special', color: '#f97316' },
      127: { name: 'Pinsir', loco: 'walk', base: { hp: 65, atk: 125, def: 100, spa: 55, spd: 70, spe: 85 }, evYield: { atk: 1 }, moveType: 'physical', color: '#84cc16' },
      128: { name: 'Tauros', loco: 'walk', base: { hp: 75, atk: 100, def: 95, spa: 40, spd: 70, spe: 110 }, evYield: { spe: 1 }, moveType: 'physical', color: '#94a3b8' },
      129: { name: 'Magikarp', loco: 'crawl', base: { hp: 20, atk: 10, def: 55, spa: 15, spd: 20, spe: 80 }, evYield: { spe: 1 }, moveType: 'special', color: '#3b82f6' },
      130: { name: 'Gyarados', loco: 'fly', base: { hp: 95, atk: 125, def: 79, spa: 60, spd: 100, spe: 81 }, evYield: { atk: 1 }, moveType: 'physical', color: '#3b82f6' },
      131: { name: 'Lapras', loco: 'crawl', base: { hp: 130, atk: 85, def: 80, spa: 85, spd: 95, spe: 60 }, evYield: { atk: 1 }, moveType: 'special', color: '#3b82f6' },
      132: { name: 'Ditto', loco: 'crawl', base: { hp: 48, atk: 48, def: 48, spa: 48, spd: 48, spe: 48 }, evYield: { spe: 1 }, moveType: 'special', color: '#94a3b8' },
      133: { name: 'Eevee', loco: 'walk', base: { hp: 55, atk: 55, def: 50, spa: 45, spd: 65, spe: 55 }, evYield: { spe: 1 }, moveType: 'physical', color: '#94a3b8' },
      134: { name: 'Vaporeon', loco: 'walk', base: { hp: 130, atk: 65, def: 60, spa: 110, spd: 95, spe: 65 }, evYield: { spa: 1 }, moveType: 'special', color: '#3b82f6' },
      135: { name: 'Jolteon', loco: 'walk', base: { hp: 65, atk: 65, def: 60, spa: 110, spd: 95, spe: 130 }, evYield: { spe: 1 }, moveType: 'special', color: '#eab308' },
      136: { name: 'Flareon', loco: 'walk', base: { hp: 65, atk: 130, def: 60, spa: 95, spd: 110, spe: 65 }, evYield: { atk: 1 }, moveType: 'physical', color: '#f97316' },
      137: { name: 'Porygon', loco: 'fly', base: { hp: 65, atk: 60, def: 70, spa: 85, spd: 75, spe: 40 }, evYield: { spa: 1 }, moveType: 'special', color: '#94a3b8' },
      138: { name: 'Omanyte', loco: 'crawl', base: { hp: 35, atk: 40, def: 100, spa: 90, spd: 55, spe: 35 }, evYield: { spa: 1 }, moveType: 'special', color: '#b45309' },
      139: { name: 'Omastar', loco: 'walk', base: { hp: 70, atk: 60, def: 125, spa: 115, spd: 70, spe: 55 }, evYield: { spa: 1 }, moveType: 'special', color: '#b45309' },
      140: { name: 'Kabuto', loco: 'crawl', base: { hp: 30, atk: 80, def: 90, spa: 55, spd: 45, spe: 55 }, evYield: { atk: 1 }, moveType: 'physical', color: '#b45309' },
      141: { name: 'Kabutops', loco: 'walk', base: { hp: 60, atk: 115, def: 105, spa: 65, spd: 70, spe: 80 }, evYield: { atk: 1 }, moveType: 'physical', color: '#b45309' },
      142: { name: 'Aerodactyl', loco: 'fly', base: { hp: 80, atk: 105, def: 65, spa: 60, spd: 75, spe: 130 }, evYield: { spe: 1 }, moveType: 'physical', color: '#b45309' },
      143: { name: 'Snorlax', loco: 'walk', base: { hp: 160, atk: 110, def: 65, spa: 65, spd: 110, spe: 30 }, evYield: { atk: 1 }, moveType: 'physical', color: '#94a3b8' },
      144: { name: 'Articuno', loco: 'fly', base: { hp: 90, atk: 85, def: 100, spa: 95, spd: 125, spe: 85 }, evYield: { spa: 1 }, moveType: 'special', color: '#38bdf8' },
      145: { name: 'Zapdos', loco: 'fly', base: { hp: 90, atk: 90, def: 85, spa: 125, spd: 90, spe: 100 }, evYield: { spa: 1 }, moveType: 'special', color: '#eab308' },
      146: { name: 'Moltres', loco: 'fly', base: { hp: 90, atk: 100, def: 90, spa: 125, spd: 85, spe: 90 }, evYield: { spa: 1 }, moveType: 'special', color: '#f97316' },
      147: { name: 'Dratini', loco: 'crawl', base: { hp: 41, atk: 64, def: 45, spa: 50, spd: 50, spe: 50 }, evYield: { atk: 1 }, moveType: 'physical', color: '#7c3aed' },
      148: { name: 'Dragonair', loco: 'crawl', base: { hp: 61, atk: 84, def: 65, spa: 70, spd: 70, spe: 70 }, evYield: { atk: 1 }, moveType: 'physical', color: '#7c3aed' },
      149: { name: 'Dragonite', loco: 'fly', base: { hp: 91, atk: 134, def: 95, spa: 100, spd: 100, spe: 80 }, evYield: { atk: 1 }, moveType: 'physical', color: '#7c3aed' },
      150: { name: 'Mewtwo', loco: 'fly', base: { hp: 106, atk: 110, def: 90, spa: 154, spd: 90, spe: 130 }, evYield: { spa: 1 }, moveType: 'special', color: '#ec4899' },
      151: { name: 'Mew', loco: 'fly', base: { hp: 100, atk: 100, def: 100, spa: 100, spd: 100, spe: 100 }, evYield: { spe: 1 }, moveType: 'special', color: '#ec4899' },
    };

    const NATURES = [
      { name: 'Hardy',   up: null,  down: null },
      { name: 'Lonely',  up: 'atk', down: 'def' },
      { name: 'Brave',   up: 'atk', down: 'spe' },
      { name: 'Adamant', up: 'atk', down: 'spa' },
      { name: 'Naughty', up: 'atk', down: 'spd' },
      { name: 'Bold',    up: 'def', down: 'atk' },
      { name: 'Docile',  up: null,  down: null },
      { name: 'Relaxed', up: 'def', down: 'spe' },
      { name: 'Impish',  up: 'def', down: 'spa' },
      { name: 'Lax',     up: 'def', down: 'spd' },
      { name: 'Timid',   up: 'spe', down: 'atk' },
      { name: 'Hasty',   up: 'spe', down: 'def' },
      { name: 'Serious', up: null,  down: null },
      { name: 'Jolly',   up: 'spe', down: 'spa' },
      { name: 'Naive',   up: 'spe', down: 'spd' },
      { name: 'Modest',  up: 'spa', down: 'atk' },
      { name: 'Mild',    up: 'spa', down: 'def' },
      { name: 'Quiet',   up: 'spa', down: 'spe' },
      { name: 'Bashful', up: null,  down: null },
      { name: 'Rash',    up: 'spa', down: 'spd' },
      { name: 'Calm',    up: 'spd', down: 'atk' },
      { name: 'Gentle',  up: 'spd', down: 'def' },
      { name: 'Sassy',   up: 'spd', down: 'spe' },
      { name: 'Careful', up: 'spd', down: 'spa' },
      { name: 'Quirky',  up: null,  down: null }
    ];

    const STAT_KEYS = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];
    const STAT_LABELS = { hp: 'HP', atk: 'Attack', def: 'Defense', spa: 'Sp. Atk', spd: 'Sp. Def', spe: 'Speed' };

    function rollIVs() {
      return {
        hp:  Math.floor(Math.random() * 32),
        atk: Math.floor(Math.random() * 32),
        def: Math.floor(Math.random() * 32),
        spa: Math.floor(Math.random() * 32),
        spd: Math.floor(Math.random() * 32),
        spe: Math.floor(Math.random() * 32)
      };
    }

    function zeroEVs() {
      return { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
    }

    function rollNature() {
      return NATURES[Math.floor(Math.random() * NATURES.length)];
    }

    function getNatureObj(name) {
      return NATURES.find(n => n.name === name) || NATURES[0];
    }

    // Authentic Gen III+ Stat Calculation Formula
    function calcAuthenticStats(speciesId, lv, ivs, evs, natureObj) {
      const sp = SPECIES_DB[speciesId] || SPECIES_DB[25];
      const out = {};
      out.hp = Math.floor(((2 * sp.base.hp + ivs.hp + Math.floor(evs.hp / 4)) * lv) / 100) + lv + 10;
      ['atk', 'def', 'spa', 'spd', 'spe'].forEach(k => {
        const raw = Math.floor(((2 * sp.base[k] + ivs[k] + Math.floor(evs[k] / 4)) * lv) / 100) + 5;
        const mod = natureObj.up === k ? 1.1 : natureObj.down === k ? 0.9 : 1.0;
        out[k] = Math.floor(raw * mod);
      });
      return out;
    }

    function awardEVs(targetEvs, evYield) {
      let total = STAT_KEYS.reduce((s, k) => s + (targetEvs[k] || 0), 0);
      Object.entries(evYield).forEach(([stat, amt]) => {
        if (total >= 510) return;
        const canAdd = Math.min(amt, 510 - total, 252 - (targetEvs[stat] || 0));
        if (canAdd > 0) {
          targetEvs[stat] = (targetEvs[stat] || 0) + canAdd;
          total += canAdd;
        }
      });
    }

    // Scalable Kanto Route Encounter Registry
    // Each route uses authentic Kanto wild encounters + 1 rare bonus encounter (~3.0%, slightly easier than 1/128 Shiny)
    let ACTIVE_ROUTE_ID = 'route1';
    const ROUTE_ORDER = Array.from({ length: 26 }, (_, i) => `route${i + 1}`);
    const ROUTE_TABLES = {
      route1:  { num: 1,  name: 'Route 1',  connection: 'Pallet → Viridian',       biome: 'Sunlit Meadow',      lvRange: 'Lv. 2–5',   tint: 'rgba(255, 240, 180, 0.00)', prevRoute: null,      nextRoute: 'route2',  rareRate: 0.04, rareBonus: { id: 133, minLv: 4,  maxLv: 5,  isRareBonus: true }, standard: [{ id: 16, minLv: 2, maxLv: 5, weight: 45 }, { id: 19, minLv: 2, maxLv: 4, weight: 45 }, { id: 10, minLv: 2, maxLv: 4, weight: 10 }] },
      route2:  { num: 2,  name: 'Route 2',  connection: 'Viridian → Pewter',       biome: 'Forest Edge',        lvRange: 'Lv. 3–6',   tint: 'rgba(22, 101, 52, 0.16)',   prevRoute: 'route1',  nextRoute: 'route3',  rareRate: 0.04, rareBonus: { id: 25,  minLv: 5,  maxLv: 6,  isRareBonus: true }, standard: [{ id: 16, minLv: 3, maxLv: 5, weight: 30 }, { id: 19, minLv: 3, maxLv: 5, weight: 25 }, { id: 10, minLv: 3, maxLv: 6, weight: 25 }, { id: 13, minLv: 3, maxLv: 6, weight: 20 }, { id: 1, minLv: 4, maxLv: 6, weight: 6 }] },
      route3:  { num: 3,  name: 'Route 3',  connection: 'Pewter → Mt. Moon',       biome: 'Rocky Foothills',    lvRange: 'Lv. 6–10',  tint: 'rgba(180, 83, 9, 0.14)',    prevRoute: 'route2',  nextRoute: 'route4',  rareRate: 0.04, rareBonus: { id: 35,  minLv: 8,  maxLv: 10, isRareBonus: true }, standard: [{ id: 21, minLv: 6, maxLv: 9, weight: 30 }, { id: 39, minLv: 6, maxLv: 9, weight: 20 }, { id: 32, minLv: 6, maxLv: 10, weight: 25 }, { id: 29, minLv: 6, maxLv: 10, weight: 25 }] },
      route4:  { num: 4,  name: 'Route 4',  connection: 'Mt. Moon → Cerulean',     biome: 'Canyon Trail',       lvRange: 'Lv. 8–12',  tint: 'rgba(194, 65, 12, 0.16)',   prevRoute: 'route3',  nextRoute: 'route5',  rareRate: 0.04, rareBonus: { id: 56,  minLv: 10, maxLv: 12, isRareBonus: true }, standard: [{ id: 19, minLv: 8, maxLv: 11, weight: 25 }, { id: 21, minLv: 8, maxLv: 11, weight: 25 }, { id: 23, minLv: 8, maxLv: 12, weight: 25 }, { id: 27, minLv: 8, maxLv: 12, weight: 25 }] },
      route5:  { num: 5,  name: 'Route 5',  connection: 'Cerulean → Saffron',      biome: 'Lush Valley',        lvRange: 'Lv. 10–15', tint: 'rgba(34, 197, 94, 0.10)',   prevRoute: 'route4',  nextRoute: 'route6',  rareRate: 0.04, rareBonus: { id: 63,  minLv: 12, maxLv: 15, isRareBonus: true }, standard: [{ id: 43, minLv: 10, maxLv: 14, weight: 30 }, { id: 69, minLv: 10, maxLv: 14, weight: 30 }, { id: 52, minLv: 11, maxLv: 15, weight: 20 }, { id: 16, minLv: 11, maxLv: 14, weight: 20 }] },
      route6:  { num: 6,  name: 'Route 6',  connection: 'Saffron → Vermilion',     biome: 'Riverside Path',     lvRange: 'Lv. 10–15', tint: 'rgba(14, 165, 233, 0.14)',  prevRoute: 'route5',  nextRoute: 'route7',  rareRate: 0.04, rareBonus: { id: 7,   minLv: 12, maxLv: 15, isRareBonus: true }, standard: [{ id: 43, minLv: 10, maxLv: 14, weight: 30 }, { id: 69, minLv: 10, maxLv: 14, weight: 30 }, { id: 52, minLv: 11, maxLv: 15, weight: 20 }, { id: 16, minLv: 11, maxLv: 14, weight: 20 }] },
      route7:  { num: 7,  name: 'Route 7',  connection: 'Celadon → Saffron',       biome: 'Autumn Crossroads',  lvRange: 'Lv. 15–20', tint: 'rgba(217, 119, 6, 0.16)',   prevRoute: 'route6',  nextRoute: 'route8',  rareRate: 0.04, rareBonus: { id: 137, minLv: 17, maxLv: 20, isRareBonus: true }, standard: [{ id: 58, minLv: 15, maxLv: 19, weight: 30 }, { id: 37, minLv: 15, maxLv: 19, weight: 30 }, { id: 52, minLv: 16, maxLv: 20, weight: 20 }, { id: 16, minLv: 15, maxLv: 18, weight: 20 }] },
      route8:  { num: 8,  name: 'Route 8',  connection: 'Lavender → Saffron',      biome: 'Dusk Meadow',        lvRange: 'Lv. 16–20', tint: 'rgba(88, 28, 135, 0.22)',   prevRoute: 'route7',  nextRoute: 'route9',  rareRate: 0.04, rareBonus: { id: 64,  minLv: 18, maxLv: 20, isRareBonus: true }, standard: [{ id: 58, minLv: 16, maxLv: 20, weight: 25 }, { id: 37, minLv: 16, maxLv: 20, weight: 25 }, { id: 23, minLv: 16, maxLv: 19, weight: 25 }, { id: 27, minLv: 16, maxLv: 19, weight: 25 }] },
      route9:  { num: 9,  name: 'Route 9',  connection: 'Cerulean → Rock Tunnel',  biome: 'Craggy Ridge',       lvRange: 'Lv. 13–18', tint: 'rgba(120, 53, 15, 0.18)',   prevRoute: 'route8',  nextRoute: 'route10', rareRate: 0.04, rareBonus: { id: 33,  minLv: 16, maxLv: 18, isRareBonus: true }, standard: [{ id: 21, minLv: 13, maxLv: 17, weight: 30 }, { id: 23, minLv: 13, maxLv: 17, weight: 25 }, { id: 27, minLv: 13, maxLv: 18, weight: 25 }, { id: 19, minLv: 14, maxLv: 17, weight: 20 }] },
      route10: { num: 10, name: 'Route 10', connection: 'Rock Tunnel → Lavender',  biome: 'Power Plant Cliffs', lvRange: 'Lv. 14–19', tint: 'rgba(202, 138, 4, 0.18)',   prevRoute: 'route9',  nextRoute: 'route11', rareRate: 0.04, rareBonus: { id: 125, minLv: 17, maxLv: 19, isRareBonus: true }, standard: [{ id: 100, minLv: 14, maxLv: 18, weight: 35 }, { id: 81, minLv: 14, maxLv: 18, weight: 30 }, { id: 21, minLv: 14, maxLv: 17, weight: 20 }, { id: 23, minLv: 14, maxLv: 18, weight: 15 }, { id: 66, minLv: 15, maxLv: 19, weight: 10 }] },
      route11: { num: 11, name: 'Route 11', connection: 'Vermilion → Route 12',    biome: 'Golden Grasslands',  lvRange: 'Lv. 12–17', tint: 'rgba(234, 179, 8, 0.14)',   prevRoute: 'route10', nextRoute: 'route12', rareRate: 0.04, rareBonus: { id: 122, minLv: 15, maxLv: 17, isRareBonus: true }, standard: [{ id: 96, minLv: 12, maxLv: 16, weight: 35 }, { id: 23, minLv: 12, maxLv: 16, weight: 25 }, { id: 27, minLv: 12, maxLv: 16, weight: 20 }, { id: 21, minLv: 13, maxLv: 17, weight: 20 }, { id: 50, minLv: 12, maxLv: 16, weight: 12 }] },
      route12: { num: 12, name: 'Route 12', connection: 'Lavender → Silence Br.',  biome: 'Fishing Boardwalk',  lvRange: 'Lv. 22–26', tint: 'rgba(2, 132, 199, 0.18)',   prevRoute: 'route11', nextRoute: 'route13', rareRate: 0.04, rareBonus: { id: 143, minLv: 25, maxLv: 26, isRareBonus: true }, standard: [{ id: 43, minLv: 22, maxLv: 25, weight: 30 }, { id: 69, minLv: 22, maxLv: 25, weight: 30 }, { id: 48, minLv: 23, maxLv: 26, weight: 25 }, { id: 16, minLv: 22, maxLv: 25, weight: 15 }, { id: 118, minLv: 22, maxLv: 26, weight: 12 }] },
      route13: { num: 13, name: 'Route 13', connection: 'Silence Bridge Coast',    biome: 'Coastal Maze',       lvRange: 'Lv. 23–27', tint: 'rgba(14, 116, 144, 0.18)',  prevRoute: 'route12', nextRoute: 'route14', rareRate: 0.04, rareBonus: { id: 83,  minLv: 25, maxLv: 27, isRareBonus: true }, standard: [{ id: 43, minLv: 23, maxLv: 26, weight: 25 }, { id: 69, minLv: 23, maxLv: 26, weight: 25 }, { id: 48, minLv: 24, maxLv: 27, weight: 30 }, { id: 132, minLv: 23, maxLv: 26, weight: 20 }] },
      route14: { num: 14, name: 'Route 14', connection: 'Coastal Cliffside',       biome: 'Windy Bluff',        lvRange: 'Lv. 24–28', tint: 'rgba(15, 118, 110, 0.16)',  prevRoute: 'route13', nextRoute: 'route15', rareRate: 0.04, rareBonus: { id: 123, minLv: 26, maxLv: 28, isRareBonus: true }, standard: [{ id: 44, minLv: 24, maxLv: 27, weight: 25 }, { id: 70, minLv: 24, maxLv: 27, weight: 25 }, { id: 48, minLv: 24, maxLv: 28, weight: 25 }, { id: 17, minLv: 25, maxLv: 28, weight: 25 }] },
      route15: { num: 15, name: 'Route 15', connection: 'Path to Fuchsia City',    biome: 'Safari Outskirts',   lvRange: 'Lv. 25–29', tint: 'rgba(21, 128, 61, 0.18)',   prevRoute: 'route14', nextRoute: 'route16', rareRate: 0.04, rareBonus: { id: 127, minLv: 27, maxLv: 29, isRareBonus: true }, standard: [{ id: 44, minLv: 25, maxLv: 28, weight: 25 }, { id: 70, minLv: 25, maxLv: 28, weight: 25 }, { id: 48, minLv: 25, maxLv: 29, weight: 25 }, { id: 132, minLv: 25, maxLv: 28, weight: 25 }, { id: 111, minLv: 25, maxLv: 29, weight: 8 }, { id: 128, minLv: 26, maxLv: 29, weight: 5 }, { id: 115, minLv: 26, maxLv: 29, weight: 4 }] },
      route16: { num: 16, name: 'Route 16', connection: 'Celadon → Cycling Road',  biome: 'West Gate Trail',    lvRange: 'Lv. 18–22', tint: 'rgba(180, 83, 9, 0.14)',    prevRoute: 'route15', nextRoute: 'route17', rareRate: 0.04, rareBonus: { id: 143, minLv: 21, maxLv: 22, isRareBonus: true }, standard: [{ id: 84, minLv: 18, maxLv: 22, weight: 35 }, { id: 20, minLv: 19, maxLv: 22, weight: 25 }, { id: 21, minLv: 18, maxLv: 21, weight: 20 }, { id: 19, minLv: 18, maxLv: 20, weight: 20 }, { id: 88, minLv: 18, maxLv: 22, weight: 10 }] },
      route17: { num: 17, name: 'Route 17', connection: 'Cycling Road',            biome: 'Highway Overpass',   lvRange: 'Lv. 20–24', tint: 'rgba(234, 88, 12, 0.16)',   prevRoute: 'route16', nextRoute: 'route18', rareRate: 0.04, rareBonus: { id: 78,  minLv: 23, maxLv: 24, isRareBonus: true }, standard: [{ id: 84, minLv: 20, maxLv: 24, weight: 30 }, { id: 22, minLv: 21, maxLv: 24, weight: 25 }, { id: 20, minLv: 20, maxLv: 23, weight: 25 }, { id: 77, minLv: 20, maxLv: 24, weight: 20 }] },
      route18: { num: 18, name: 'Route 18', connection: 'Cycling Road → Fuchsia',  biome: 'South Coast Road',   lvRange: 'Lv. 21–25', tint: 'rgba(217, 119, 6, 0.15)',   prevRoute: 'route17', nextRoute: 'route19', rareRate: 0.04, rareBonus: { id: 85,  minLv: 24, maxLv: 25, isRareBonus: true }, standard: [{ id: 84, minLv: 21, maxLv: 24, weight: 30 }, { id: 22, minLv: 22, maxLv: 25, weight: 30 }, { id: 20, minLv: 21, maxLv: 24, weight: 20 }, { id: 21, minLv: 21, maxLv: 23, weight: 20 }, { id: 108, minLv: 21, maxLv: 25, weight: 6 }] },
      route19: { num: 19, name: 'Route 19', connection: 'Fuchsia → Seafoam Isl.',  biome: 'Open Sea',           lvRange: 'Lv. 26–32', tint: 'rgba(3, 105, 161, 0.28)',   prevRoute: 'route18', nextRoute: 'route20', rareRate: 0.04, rareBonus: { id: 131, minLv: 30, maxLv: 32, isRareBonus: true }, standard: [{ id: 72, minLv: 26, maxLv: 31, weight: 35 }, { id: 129, minLv: 26, maxLv: 30, weight: 20 }, { id: 116, minLv: 27, maxLv: 32, weight: 25 }, { id: 90, minLv: 27, maxLv: 31, weight: 20 }] },
      route20: { num: 20, name: 'Route 20', connection: 'Seafoam → Cinnabar',      biome: 'Volcanic Waters',    lvRange: 'Lv. 28–34', tint: 'rgba(185, 28, 28, 0.22)',   prevRoute: 'route19', nextRoute: 'route21', rareRate: 0.04, rareBonus: { id: 130, minLv: 32, maxLv: 34, isRareBonus: true }, standard: [{ id: 72, minLv: 28, maxLv: 33, weight: 30 }, { id: 120, minLv: 28, maxLv: 33, weight: 25 }, { id: 54, minLv: 28, maxLv: 34, weight: 25 }, { id: 86, minLv: 29, maxLv: 34, weight: 20 }, { id: 124, minLv: 29, maxLv: 34, weight: 6 }] },
      route21: { num: 21, name: 'Route 21', connection: 'Pallet → Cinnabar',       biome: 'Tropical Shoreline', lvRange: 'Lv. 28–34', tint: 'rgba(6, 182, 212, 0.20)',   prevRoute: 'route20', nextRoute: 'route22', rareRate: 0.04, rareBonus: { id: 134, minLv: 32, maxLv: 34, isRareBonus: true }, standard: [{ id: 114, minLv: 28, maxLv: 33, weight: 30 }, { id: 72, minLv: 28, maxLv: 33, weight: 25 }, { id: 17, minLv: 29, maxLv: 34, weight: 25 }, { id: 20, minLv: 28, maxLv: 32, weight: 20 }, { id: 138, minLv: 28, maxLv: 33, weight: 5 }, { id: 140, minLv: 28, maxLv: 33, weight: 5 }] },
      route22: { num: 22, name: 'Route 22', connection: 'Viridian → League Gate',  biome: 'Frontier Trail',     lvRange: 'Lv. 3–6',   tint: 'rgba(161, 98, 7, 0.14)',    prevRoute: 'route21', nextRoute: 'route23', rareRate: 0.04, rareBonus: { id: 61,  minLv: 5,  maxLv: 6,  isRareBonus: true }, standard: [{ id: 32, minLv: 3, maxLv: 5, weight: 30 }, { id: 29, minLv: 3, maxLv: 5, weight: 30 }, { id: 56, minLv: 3, maxLv: 6, weight: 25 }, { id: 21, minLv: 3, maxLv: 5, weight: 15 }] },
      route23: { num: 23, name: 'Route 23', connection: 'Badge Check → Victory Rd',biome: "Champion's Path",    lvRange: 'Lv. 36–44', tint: 'rgba(153, 27, 27, 0.24)',   prevRoute: 'route22', nextRoute: 'route24', rareRate: 0.04, rareBonus: { id: 59,  minLv: 42, maxLv: 44, isRareBonus: true }, standard: [{ id: 22, minLv: 36, maxLv: 42, weight: 25 }, { id: 24, minLv: 37, maxLv: 43, weight: 25 }, { id: 28, minLv: 37, maxLv: 44, weight: 25 }, { id: 57, minLv: 38, maxLv: 44, weight: 25 }, { id: 106, minLv: 38, maxLv: 43, weight: 5 }, { id: 107, minLv: 38, maxLv: 43, weight: 5 }] },
      route24: { num: 24, name: 'Route 24', connection: 'Cerulean → Nugget Bridge',biome: 'Northern Bridge',    lvRange: 'Lv. 8–13',  tint: 'rgba(59, 130, 246, 0.14)',  prevRoute: 'route23', nextRoute: 'route25', rareRate: 0.04, rareBonus: { id: 4,   minLv: 11, maxLv: 13, isRareBonus: true }, standard: [{ id: 10, minLv: 8, maxLv: 11, weight: 25 }, { id: 13, minLv: 8, maxLv: 11, weight: 25 }, { id: 43, minLv: 9, maxLv: 13, weight: 30 }, { id: 63, minLv: 9, maxLv: 12, weight: 20 }] },
      route25: { num: 25, name: 'Route 25', connection: "Sea Cottage / Bill's Cape",biome: 'Cliffside Cape',    lvRange: 'Lv. 9–14',  tint: 'rgba(14, 165, 233, 0.18)',  prevRoute: 'route24', nextRoute: null,      rareRate: 0.04, rareBonus: { id: 147, minLv: 12, maxLv: 14, isRareBonus: true }, standard: [{ id: 43, minLv: 9, maxLv: 13, weight: 30 }, { id: 69, minLv: 9, maxLv: 13, weight: 30 }, { id: 63, minLv: 10, maxLv: 14, weight: 20 }, { id: 16, minLv: 9, maxLv: 13, weight: 20 }] },
      route26: { num: 26, name: 'Cerulean Cave', connection: 'Post-Game · Champions Only', biome: 'Mystic Cavern', lvRange: 'Lv. 55–70', tint: 'rgba(76, 29, 149, 0.30)', prevRoute: null, nextRoute: null, postgame: true, rareRate: 0.09, rareBonus: { id: 132, minLv: 60, maxLv: 64, isRareBonus: true }, standard: [{ id: 149, minLv: 55, maxLv: 62, weight: 14 }, { id: 65, minLv: 55, maxLv: 62, weight: 20 }, { id: 130, minLv: 55, maxLv: 62, weight: 20 }, { id: 112, minLv: 56, maxLv: 63, weight: 18 }, { id: 143, minLv: 56, maxLv: 63, weight: 16 }, { id: 59, minLv: 55, maxLv: 62, weight: 12 }] }
    };

    function pickWeightedWild(routeId = ACTIVE_ROUTE_ID) {
      const table = ROUTE_TABLES[routeId] || ROUTE_TABLES.route1;
      if (table.legendary && Math.random() < (table.legendaryRate || 0.1)) {
        const lid = table.legendary[Math.floor(Math.random() * table.legendary.length)];
        const llv = 60 + Math.floor(Math.random() * 11);
        return { id: lid, minLv: llv, maxLv: llv, isRareBonus: true, isLegendary: true };
      }
      const nid = nightMonFor(routeId);
      if (isNightNow() && nid && Math.random() < 0.25) {
        const lvs = table.standard.map(s => [s.minLv, s.maxLv]);
        const lo = Math.min(...lvs.map(a => a[0])), hi = Math.max(...lvs.map(a => a[1]));
        return { id: nid, minLv: lo, maxLv: hi, isRareBonus: false, isNight: true };
      }
      const balancedRareRate = Math.min(0.09, Math.max(0.05, table.rareRate || 0.07));
      if (table.rareBonus && Math.random() < balancedRareRate) {
        return table.rareBonus;
      }
      // the species you're on a catch streak with shows up a bit more often
      const st = shinyStreak();
      const wt = w => w.weight * (st && st.id === w.id ? 1.6 : 1);
      const total = table.standard.reduce((a, b) => a + wt(b), 0);
      let r = Math.random() * total;
      for (const w of table.standard) {
        r -= wt(w);
        if (r <= 0) return { ...w, isRareBonus: false };
      }
      return { ...table.standard[0], isRareBonus: false };
    }

    // =========================================================================
    // OVERWORLD ITEM SPAWNS & WEIGHTED RARITY TABLE
    // =========================================================================
    const ITEM_DEFS = {
      egg_meadow:  { name: 'Meadow Egg',  icon: '🥚', weight: 2.8, rarity: 'rare',     glow: '#4ade80', desc: 'A mossy Kanto Egg! Warm it in the Hatchery.', isEgg: true, eggType: 'meadow' },
      egg_ember:   { name: 'Ember Egg',   icon: '🥚', weight: 2.4, rarity: 'rare',     glow: '#f97316', desc: 'A warm glowing Egg! Warm it in the Hatchery.', isEgg: true, eggType: 'ember' },
      egg_tide:    { name: 'Tide Egg',    icon: '🥚', weight: 2.4, rarity: 'rare',     glow: '#38bdf8', desc: 'A cool sea-spotted Egg! Warm it in the Hatchery.', isEgg: true, eggType: 'tide' },
      egg_spark:   { name: 'Spark Egg',   icon: '🥚', weight: 2.2, rarity: 'rare',     glow: '#facc15', desc: 'A crackling Kanto Egg! Warm it in the Hatchery.', isEgg: true, eggType: 'spark' },
      egg_mystery: { name: 'Mystery Egg', icon: '🥚', weight: 1.7, rarity: 'mythic',   glow: '#e879f9', desc: 'A rare shimmering Kanto Egg!', isEgg: true, eggType: 'mystery' },
      coins:       { name: 'Gold Coins',  icon: '🪙', weight: 30.0, rarity: 'common',   glow: '#facc15', desc: 'Currency for Kanto shops' },
      pokeball:    { name: 'Poké Ball',   icon: '🔴', weight: 26.0, rarity: 'common',   glow: '#ef4444', desc: '1.0× catch rate', ballMod: 1.0 },
      greatball:   { name: 'Great Ball',  icon: '🔵', weight: 12.0, rarity: 'uncommon', glow: '#3b82f6', desc: '1.5× catch rate', ballMod: 1.5 },
      potion:      { name: 'Potion',      icon: '🧪', weight: 11.0, rarity: 'common',   glow: '#a855f7', desc: 'Restores 40% of max HP (at least 20)', healAmt: 20, healPct: 0.4 },
      oran:        { name: 'Oran Berry',  icon: '🫐', weight: 6.0,  rarity: 'common',   glow: '#38bdf8', desc: 'Restores 25% of max HP (at least 10)', healAmt: 10, healPct: 0.25 },
      razz:        { name: 'Razz Berry',  icon: '🍓', weight: 5.0,  rarity: 'uncommon', glow: '#f472b6', desc: '+35% catch rate in battle' },
      ultraball:   { name: 'Ultra Ball',  icon: '🟡', weight: 5.0,  rarity: 'rare',     glow: '#eab308', desc: '2.0× catch rate', ballMod: 2.0 },
      superpotion: { name: 'Super Potion',icon: '🧴', weight: 4.2,  rarity: 'uncommon', glow: '#ec4899', desc: 'Restores 75% of max HP (at least 50)', healAmt: 50, healPct: 0.75 },
      masterball:  { name: 'Master Ball', icon: '🟣', weight: 0.8,  rarity: 'mythic',   glow: '#c084fc', desc: '100% guaranteed catch!', ballMod: 999 }
    };
    const ITEM_KEYS = Object.keys(ITEM_DEFS);
    const BALL_ORDER = ['pokeball', 'greatball', 'ultraball', 'masterball'];

    // Custom crisp SVG Poké Ball icons matching each equipped ball type
    function getPokeballSvg(ballKey) {
      if (ballKey === 'greatball') {
        return `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
          <circle cx="16" cy="16" r="14" fill="#f8fafc" stroke="#0f172a" stroke-width="2.2"/>
          <path d="M2 16 A14 14 0 0 1 30 16 Z" fill="#2563eb" stroke="#0f172a" stroke-width="2.2"/>
          <path d="M6.5 7.5 L12.5 11 L10.5 13.8 L4.8 10.6 Z" fill="#ef4444"/>
          <path d="M25.5 7.5 L19.5 11 L21.5 13.8 L27.2 10.6 Z" fill="#ef4444"/>
          <rect x="2" y="14.2" width="28" height="3.6" fill="#0f172a"/>
          <circle cx="16" cy="16" r="4.6" fill="#f8fafc" stroke="#0f172a" stroke-width="2.2"/>
          <circle cx="16" cy="16" r="1.9" fill="#e2e8f0"/>
        </svg>`;
      }
      if (ballKey === 'ultraball') {
        return `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
          <circle cx="16" cy="16" r="14" fill="#f8fafc" stroke="#0f172a" stroke-width="2.2"/>
          <path d="M2 16 A14 14 0 0 1 30 16 Z" fill="#1e293b" stroke="#0f172a" stroke-width="2.2"/>
          <path d="M9.5 4.2 L12.5 4.2 L12.5 14 L9.5 14 Z M19.5 4.2 L22.5 4.2 L22.5 14 L19.5 14 Z M9.5 7.5 L22.5 7.5 L22.5 10.3 L9.5 10.3 Z" fill="#facc15"/>
          <rect x="2" y="14.2" width="28" height="3.6" fill="#0f172a"/>
          <circle cx="16" cy="16" r="4.6" fill="#f8fafc" stroke="#0f172a" stroke-width="2.2"/>
          <circle cx="16" cy="16" r="1.9" fill="#fef08a"/>
        </svg>`;
      }
      if (ballKey === 'masterball') {
        return `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
          <circle cx="16" cy="16" r="14" fill="#f8fafc" stroke="#0f172a" stroke-width="2.2"/>
          <path d="M2 16 A14 14 0 0 1 30 16 Z" fill="#7e22ce" stroke="#0f172a" stroke-width="2.2"/>
          <ellipse cx="8.2" cy="9.5" rx="3.8" ry="2.6" transform="rotate(-28 8.2 9.5)" fill="#ec4899"/>
          <ellipse cx="23.8" cy="9.5" rx="3.8" ry="2.6" transform="rotate(28 23.8 9.5)" fill="#ec4899"/>
          <text x="16" y="12.5" text-anchor="middle" fill="#ffffff" font-size="8.5" font-weight="900" font-family="sans-serif">M</text>
          <rect x="2" y="14.2" width="28" height="3.6" fill="#0f172a"/>
          <circle cx="16" cy="16" r="4.6" fill="#f8fafc" stroke="#0f172a" stroke-width="2.2"/>
          <circle cx="16" cy="16" r="1.9" fill="#e9d5ff"/>
        </svg>`;
      }
      // Classic Poké Ball
      return `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
        <circle cx="16" cy="16" r="14" fill="#f8fafc" stroke="#0f172a" stroke-width="2.2"/>
        <path d="M2 16 A14 14 0 0 1 30 16 Z" fill="#ef4444" stroke="#0f172a" stroke-width="2.2"/>
        <path d="M7 9.5 A10 10 0 0 1 13.5 5.8" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2" stroke-linecap="round"/>
        <rect x="2" y="14.2" width="28" height="3.6" fill="#0f172a"/>
        <circle cx="16" cy="16" r="4.6" fill="#f8fafc" stroke="#0f172a" stroke-width="2.2"/>
        <circle cx="16" cy="16" r="1.9" fill="#e2e8f0"/>
      </svg>`;
    }

    // Extended Bag Pocket Metadata (Candy & Stones + Key Items)
    const BAG_EXTRA_DEFS = {
      speciesCandy: { name: 'Species Candy',  icon: '🍬', rarity: 'uncommon', glow: '#f472b6', desc: 'Collected from catching wild Pokémon. Used to power up and evolve companions.' },
      fireStone:    { name: 'Fire Stone',     icon: '🔥', rarity: 'rare',     glow: '#f97316', desc: 'Radiates intense heat. Evolves Flareon and Fire-type Kanto Pokémon.' },
      waterStone:   { name: 'Water Stone',    icon: '💧', rarity: 'rare',     glow: '#38bdf8', desc: 'Clear as ocean glass. Evolves Vaporeon and Water-type Kanto Pokémon.' },
      thunderStone: { name: 'Thunder Stone',  icon: '⚡', rarity: 'rare',     glow: '#facc15', desc: 'Crackles with static. Evolves Pikachu and Jolteon.' },
      leafStone:    { name: 'Leaf Stone',     icon: '🍃', rarity: 'rare',     glow: '#4ade80', desc: 'Patterned with an ancient leaf. Evolves Grass-type Kanto Pokémon.' },
      townMap:      { name: 'Kanto Town Map', icon: '🗺️', rarity: 'key',      glow: '#38bdf8', desc: 'Shows your current route and upcoming Kanto towns, PokéCenters & Gyms.', isKey: true },
      runningShoes: { name: 'Running Shoes',  icon: '👟', rarity: 'key',      glow: '#fbbf24', desc: 'Built for Kanto trails. Push the thumbstick fully or tap Dash to sprint.', isKey: true },
      incubator:    { name: 'Egg Incubator',  icon: '🥚', rarity: 'key',      glow: '#c084fc', desc: 'Keeps Kanto Pokémon Eggs warm from Professor Oak\'s Sanctuary.', isKey: true }
    };

    // Hand-crafted custom RPG SVG icons for every item in the Trainer Bag (zero generic emojis!)
    function getCustomItemSvg(key) {
      if (BALL_ORDER.includes(key)) return getPokeballSvg(key);
      switch (key) {
        case 'potion':
          return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
            <rect x="15" y="4" width="10" height="5" rx="2" fill="#e2e8f0" stroke="#0f172a" stroke-width="2"/>
            <path d="M23 6 L31 6 L31 9 L25 9" fill="#94a3b8" stroke="#0f172a" stroke-width="1.6"/>
            <path d="M13 11 L27 11 L31 19 L31 32 C31 35 28.5 37 25 37 L15 37 C11.5 37 9 35 9 32 L9 19 Z" fill="#a855f7" stroke="#0f172a" stroke-width="2.2"/>
            <path d="M11 22 L29 22 L29 31 C29 33.5 27 35 24.5 35 L15.5 35 C13 35 11 33.5 11 31 Z" fill="#d8b4fe" opacity="0.55"/>
            <rect x="13" y="21" width="14" height="8" rx="2.5" fill="#fef08a" stroke="#0f172a" stroke-width="1.5"/>
            <path d="M20 22.8 V27.2 M17.8 25 H22.2" stroke="#9333ea" stroke-width="2" stroke-linecap="round"/>
          </svg>`;
        case 'superpotion':
          return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
            <rect x="15" y="4" width="10" height="5" rx="2" fill="#fde047" stroke="#0f172a" stroke-width="2"/>
            <path d="M23 6 L31 6 L31 9 L25 9" fill="#f59e0b" stroke="#0f172a" stroke-width="1.6"/>
            <path d="M12 11 L28 11 L32 19 L32 32 C32 35 29.5 37 26 37 L14 37 C10.5 37 8 35 8 32 L8 19 Z" fill="#ec4899" stroke="#0f172a" stroke-width="2.2"/>
            <path d="M10 21 L30 21 L30 31 C30 33.5 28 35 25.5 35 L14.5 35 C12 35 10 33.5 10 31 Z" fill="#fbcfe8" opacity="0.55"/>
            <rect x="12.5" y="20" width="15" height="9" rx="2.5" fill="#fff1a8" stroke="#0f172a" stroke-width="1.5"/>
            <path d="M20 21.8 V27.2 M17.3 24.5 H22.7" stroke="#db2777" stroke-width="2.2" stroke-linecap="round"/>
          </svg>`;
        case 'oran':
          return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 11 C20 6 26 4 29 7 C27 11 23 12 20 11 Z" fill="#4ade80" stroke="#0f172a" stroke-width="1.8"/>
            <path d="M20 11 C18 6 13 5 11 8 C13 11 17 12 20 11 Z" fill="#22c55e" stroke="#0f172a" stroke-width="1.8"/>
            <circle cx="20" cy="23" r="12.5" fill="#2563eb" stroke="#0f172a" stroke-width="2.2"/>
            <circle cx="16.5" cy="19.5" r="5" fill="#60a5fa" opacity="0.65"/>
            <circle cx="14.5" cy="17.5" r="2" fill="#e0f2fe"/>
          </svg>`;
        case 'razz':
          return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
            <path d="M13 11 L20 6 L27 11 L23 13 L20 10 L17 13 Z" fill="#4ade80" stroke="#0f172a" stroke-width="1.7" stroke-linejoin="round"/>
            <circle cx="15" cy="19" r="5.5" fill="#f43f5e" stroke="#0f172a" stroke-width="1.8"/>
            <circle cx="25" cy="19" r="5.5" fill="#f43f5e" stroke="#0f172a" stroke-width="1.8"/>
            <circle cx="20" cy="17" r="5.8" fill="#fb7185" stroke="#0f172a" stroke-width="1.8"/>
            <circle cx="16.5" cy="26.5" r="5.5" fill="#e11d48" stroke="#0f172a" stroke-width="1.8"/>
            <circle cx="23.5" cy="26.5" r="5.5" fill="#e11d48" stroke="#0f172a" stroke-width="1.8"/>
            <circle cx="20" cy="30.5" r="4.8" fill="#be123c" stroke="#0f172a" stroke-width="1.8"/>
            <circle cx="18.5" cy="15.5" r="1.8" fill="#ffe4e6"/>
          </svg>`;
        case 'speciesCandy':
          return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
            <path d="M5 14 L12 19 L5 26 Z" fill="#f472b6" stroke="#0f172a" stroke-width="1.8" stroke-linejoin="round"/>
            <path d="M35 14 L28 19 L35 26 Z" fill="#f472b6" stroke="#0f172a" stroke-width="1.8" stroke-linejoin="round"/>
            <circle cx="20" cy="20" r="11" fill="#38bdf8" stroke="#0f172a" stroke-width="2.2"/>
            <path d="M13 15 C17 11 25 13 26 20 C27 25 21 28 16 25 C13 23 14 18 19 18 C22 18 22 22 19 22" fill="none" stroke="#fef08a" stroke-width="2.6" stroke-linecap="round"/>
          </svg>`;
        case 'fireStone':
          return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
            <polygon points="20,3 33,13 29,35 11,35 7,13" fill="#ea580c" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round"/>
            <polygon points="20,7 29,15 26,32 14,32 11,15" fill="#fb923c"/>
            <path d="M20 11 C25 17 26 22 24 27 C22 30 18 30 16 27 C14 23 16 18 20 11 Z" fill="#fef08a"/>
            <path d="M20 17 C22.5 21 22.5 25 20 27.5 C17.5 25 17.5 21 20 17 Z" fill="#ef4444"/>
          </svg>`;
        case 'waterStone':
          return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
            <polygon points="20,3 34,15 28,36 12,36 6,15" fill="#0284c7" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round"/>
            <polygon points="20,7 30,16 25,32 15,32 10,16" fill="#38bdf8"/>
            <path d="M20 12 C24 19 25 23 23 27 C21.5 29.5 18.5 29.5 17 27 C15 23 16 19 20 12 Z" fill="#e0f2fe"/>
          </svg>`;
        case 'thunderStone':
          return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
            <polygon points="20,3 33,14 29,35 11,35 7,14" fill="#0f766e" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round"/>
            <polygon points="20,7 29,15 26,32 14,32 11,15" fill="#14b8a6"/>
            <polygon points="22,10 14,22 20,22 17,31 27,18 21,18" fill="#fde047" stroke="#0f172a" stroke-width="1.3" stroke-linejoin="round"/>
          </svg>`;
        case 'leafStone':
          return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
            <polygon points="20,3 33,14 29,35 11,35 7,14" fill="#15803d" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round"/>
            <polygon points="20,7 29,15 26,32 14,32 11,15" fill="#4ade80"/>
            <path d="M20 11 C26 15 27 23 20 29 C13 23 14 15 20 11 Z" fill="#dcfce7" stroke="#166534" stroke-width="1.4"/>
            <path d="M20 13 V28" stroke="#166534" stroke-width="1.6" stroke-linecap="round"/>
          </svg>`;
        case 'townMap':
          return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
            <polygon points="5,9 15,6 25,10 35,7 35,31 25,34 15,30 5,33" fill="#fef3c7" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M15 6 V30 M25 10 V34" stroke="#d97706" stroke-width="1.5" opacity="0.65"/>
            <path d="M9 24 C14 19 19 25 24 18 C27 14 30 16 31 14" fill="none" stroke="#ef4444" stroke-width="2.2" stroke-dasharray="3 2" stroke-linecap="round"/>
            <circle cx="10" cy="24" r="2.6" fill="#22c55e" stroke="#0f172a" stroke-width="1.2"/>
            <circle cx="31" cy="14" r="2.6" fill="#ef4444" stroke="#0f172a" stroke-width="1.2"/>
          </svg>`;
        case 'runningShoes':
          return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
            <path d="M6 25 L11 13 L18 13 L21 19 L33 21 C35.5 21.5 36 24 35.5 27 L6 27 Z" fill="#ef4444" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round"/>
            <rect x="5" y="26.5" width="31" height="4.5" rx="2" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
            <path d="M14 21 L23 21 L21 24 L13 24 Z" fill="#fde047"/>
            <path d="M22 14 L26 11 M25 16 L29 14" stroke="#fde047" stroke-width="2" stroke-linecap="round"/>
          </svg>`;
        case 'incubator':
          return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
            <rect x="10" y="30" width="20" height="6" rx="2.5" fill="#475569" stroke="#0f172a" stroke-width="2"/>
            <rect x="12" y="5" width="16" height="5" rx="2" fill="#64748b" stroke="#0f172a" stroke-width="2"/>
            <rect x="11" y="10" width="18" height="20" rx="4" fill="#38bdf8" fill-opacity="0.32" stroke="#7dd3fc" stroke-width="2"/>
            <ellipse cx="20" cy="21" rx="6.2" ry="7.8" fill="#fef3c7" stroke="#0f172a" stroke-width="1.8"/>
            <circle cx="18" cy="19" r="1.8" fill="#4ade80"/>
            <circle cx="22.5" cy="23" r="1.4" fill="#4ade80"/>
          </svg>`;
        default:
          return getPokeballSvg('pokeball');
      }
    }

    function pickWeightedItemKey() {
      const total = ITEM_KEYS.reduce((sum, k) => sum + ITEM_DEFS[k].weight, 0);
      let r = Math.random() * total;
      for (const k of ITEM_KEYS) {
        r -= ITEM_DEFS[k].weight;
        if (r <= 0) return k;
      }
      return 'pokeball';
    }

    // Map-aligned Tall Grass Zones, Colliders & Signposts
    const grassPatches = [
      { x: 325, y: 310, w: 320, h: 205 },
      { x: 955, y: 135, w: 290, h: 195 },
      { x: 885, y: 640, w: 310, h: 205 }
    ];
    const rockColliders = [
      { x: 145, y: 360, r: 46 }, { x: 268, y: 552, r: 46 },
      { x: 256, y: 920, r: 44 }, { x: 305, y: 95,  r: 44 },
      { x: 1215, y: 85, r: 44 }, { x: 1360, y: 170, r: 44 },
      { x: 1295, y: 325, r: 48 }, { x: 1330, y: 705, r: 52 }
    ];
    const ledgeColliders = [
      { x: 390, y: 255, w: 485, h: 48 },
      { x: 1095, y: 505, w: 315, h: 52 }
    ];
    const signs = [
      { x: 815, y: 405, text: '🪧 ROUTE 1 · North to Viridian Meadow · South to Pallet Outskirts' },
      { x: 800, y: 705, text: '🌿 Wild Pokémon have authentic IVs, EVs & Natures—tap your status chip to inspect!' },
      { x: 690, y: 910, text: '✨ Rumor: Rare Eevee & Shiny Pokémon (1 in 40) hide in Route 1 grass!' },
      { x: 945, y: 1075, text: '🎒 Collect Coins, Berries, Potions & rare Great/Ultra/Master Balls around the route!' }
    ];

    // Pooled Particles & Floating Text Popups
    const POOL_SIZE = 90;
    const particlePool = Array.from({ length: POOL_SIZE }, () => ({
      active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, size: 3, color: '#fff'
    }));
    function spawnParticle(x, y, vx, vy, maxLife, size, color) {
      for (let i = 0; i < POOL_SIZE; i++) {
        const p = particlePool[i];
        if (!p.active) {
          p.active = true; p.x = x; p.y = y; p.vx = vx; p.vy = vy;
          p.life = maxLife; p.maxLife = maxLife; p.size = size; p.color = color;
          return;
        }
      }
    }

    const floatingTexts = [];
    function spawnFloatingText(x, y, text, color = '#fef08a') {
      floatingTexts.push({ x, y, text, color, life: 1.25, maxLife: 1.25 });
    }

    const ambientMotes = Array.from({ length: 30 }, () => ({
      x: Math.random() * WORLD_W, y: Math.random() * WORLD_H,
      vx: 8 + Math.random() * 11, vy: 4 + Math.random() * 8,
      r: 1.8 + Math.random() * 2.2, a: 0.25 + Math.random() * 0.42,
      isLeaf: Math.random() < 0.26
    }));

    // Inventory & Player Pokémon State
    let inventory = {
      coins: 100,
      pokeball: 10,
      greatball: 2,
      ultraball: 0,
      masterball: 0,
      potion: 2,
      superpotion: 0,
      oran: 2,
      razz: 1,
      speciesCandy: 0,
      fireStone: 0,
      waterStone: 0,
      thunderStone: 0,
      leafStone: 0,
      townMap: 1,
      runningShoes: 1,
      incubator: 1
    };
    let selectedBallKey = 'pokeball';
    let caughtCount = 0;

    const playerMon = {
      id: 25,
      name: 'Pikachu',
      isShiny: false,
      lv: 5,
      exp: 0,
      ivs: rollIVs(),
      evs: zeroEVs(),
      nature: rollNature(),
      stats: null,
      hp: 20,
      maxHp: 20,
      moveName: 'Thunder Shock',
      moveIcon: '⚡',
      accent: '#eab308',
      x: 770,
      y: 970,
      vx: 0,
      vy: 0,
      facingLeft: false,
      faceScale: -1,
      moveBlend: 0,
      leanDeg: 0,
      skewDeg: 0,
      tilt: 0,
      stride: 0,
      lastStepSign: 1,
      sprinting: false,
      dustTimer: 0,
      grassRustleTimer: 0,
      inTallGrass: false,
      domEl: null
    };

    const camera = { x: 770, y: 970, zoom: 1, targetZoom: 1 };
    let wildSpawns = [];
    let itemSpawns = [];
    let gymRun = null; // v26: walking a gym arena (same engine as Explore)
    let itemRespawnTimer = 0;
    let inBattle = false;
    let activeWild = null;
    let activeGymBattle = null;
    let battleRazzActive = false;
    let battleBusy = false;
    let encounterCooldown = 0;
    let wanderT = 30;

    const input = { dx: 0, dy: 0, mag: 0, joyId: null, originX: 0, originY: 0 };
    const keys = {};

    function totalBalls() {
      return (inventory.pokeball || 0) + (inventory.greatball || 0) + (inventory.ultraball || 0) + (inventory.masterball || 0);
    }

    function totalHeals() {
      return (inventory.potion || 0) + (inventory.superpotion || 0) + (inventory.oran || 0);
    }
    // v25.9: one healing rule everywhere: a share of max HP, never less than the item's base amount
    function healAmountFor(key, maxHp) {
      const d = ITEM_DEFS[key]; if (!d || !d.healAmt) return 0;
      return Math.max(d.healAmt, Math.ceil((maxHp || 0) * (d.healPct || 0)));
    }
    // pick the smallest healing item that covers the damage, otherwise the strongest one you have
    function pickHealItem(missing, maxHp) {
      const have = ['oran', 'potion', 'superpotion'].filter(k => (inventory[k] || 0) > 0);
      if (!have.length) return null;
      const covers = have.find(k => healAmountFor(k, maxHp) >= missing);
      return covers || have.sort((a, b) => healAmountFor(b, maxHp) - healAmountFor(a, maxHp))[0];
    }
    function fixHp(m) { if (m && !Number.isFinite(m.hp)) m.hp = Number.isFinite(m.maxHp) ? m.maxHp : 1; if (m && !Number.isFinite(m.maxHp)) m.maxHp = Math.max(1, m.hp || 1); }

    function ensureValidBallSelected() {
      if ((inventory[selectedBallKey] || 0) > 0) return;
      for (const k of BALL_ORDER) {
        if ((inventory[k] || 0) > 0) { selectedBallKey = k; return; }
      }
      selectedBallKey = 'pokeball';
    }

    function saveExploreState() {
      const save = loadSave() || {};
      save.inventory = inventory;
      save.selectedBallKey = selectedBallKey;
      save.activeRouteId = ACTIVE_ROUTE_ID;
      save.activePartnerUid = playerMon.uid;
      save.activePartnerId = playerMon.id;
      save.activePartnerName = playerMon.name;
      save.activePartnerShiny = playerMon.isShiny;
      save.partnerLv = playerMon.lv;
      save.partnerExp = playerMon.exp;
      save.partnerHp = playerMon.hp;
      save.partnerIVs = playerMon.ivs;
      save.partnerEVs = playerMon.evs;
      save.partnerNature = playerMon.nature.name;
      // Sync active partner stats into storage box & keep auto-sorted by Pokédex #
      syncActivePartnerToBox(save);
      save.caughtCount = Array.isArray(save.caughtList) ? save.caughtList.length : caughtCount;
      caughtCount = save.caughtCount;
      writeSave(save);
    }

    function refreshTopHud() {
      ensureValidBallSelected();
      coinsCountEl.textContent = inventory.coins;
      const curRoute = ROUTE_TABLES[ACTIVE_ROUTE_ID] || ROUTE_TABLES.route1;
      if (routeLabelEl) routeLabelEl.textContent = curRoute.name.toUpperCase();
      const eqDef = ITEM_DEFS[selectedBallKey] || ITEM_DEFS.pokeball;
      const eqQty = inventory[selectedBallKey] || 0;
      if (ballIconEl) ballIconEl.innerHTML = getPokeballSvg(selectedBallKey);
      ballsCountEl.textContent = eqQty;
      if (ballsPillBtn) {
        ballsPillBtn.style.borderColor = eqDef.glow;
        ballsPillBtn.style.boxShadow = `0 0 10px ${eqDef.glow}38`;
        ballsPillBtn.title = `${eqDef.name} (×${eqQty}) — Tap to switch ball`;
      }
      partnerNameEl.textContent = playerMon.isShiny ? `${playerMon.name} ✨` : playerMon.name;
      partnerLvEl.textContent = `Lv. ${playerMon.lv}`;
      partnerNatureEl.textContent = playerMon.nature.name;
      const pct = Math.max(0, Math.round((playerMon.hp / playerMon.maxHp) * 100));
      partnerHpEl.style.width = `${pct}%`;
      if (exploreBoxCountEl) exploreBoxCountEl.textContent = String(getStorageBox().length);
    }

    function syncPartnerFromSave() {
      const save = loadSave() || {};
      const chosen = STARTERS.find(s => s.id === (save.hatchedPartner?.id || save.starterId)) || STARTERS[selectedIndex] || STARTERS[3];
      const activeId = save.activePartnerId || chosen.id;
      const activeSp = SPECIES_DB[activeId] || SPECIES_DB[25];
      playerMon.uid = save.activePartnerUid || `mon_starter_${activeId}`;
      playerMon.id = activeId;
      playerMon.name = save.activePartnerName || activeSp.name;
      playerMon.isShiny = save.activePartnerShiny !== undefined ? !!save.activePartnerShiny : !!(save.hatchedPartner?.isShiny ?? save.isShiny);
      playerMon.lv = save.partnerLv || 5;
      playerMon.exp = save.partnerExp || 0;
      playerMon.ivs = save.partnerIVs || rollIVs();
      playerMon.evs = save.partnerEVs || zeroEVs();
      playerMon.nature = save.partnerNature ? getNatureObj(save.partnerNature) : rollNature();
      playerMon.stats = calcAuthenticStats(playerMon.id, playerMon.lv, playerMon.ivs, playerMon.evs, playerMon.nature);
      playerMon.maxHp = playerMon.stats.hp;
      playerMon.hp = save.partnerHp !== undefined ? Math.min(playerMon.maxHp, Math.max(1, save.partnerHp)) : playerMon.maxHp;
      const kit = getMovesetForSpecies(playerMon.id);
      playerMon.moveName = kit[0].name;
      playerMon.moveIcon = kit[0].icon;
      playerMon.accent = activeSp.color || chosen.accent || '#fbbf24';
      ensureStorageInitialized(save);
      const savedMe = Array.isArray(save.caughtList) ? save.caughtList.find(m => m.uid === playerMon.uid) : null;
      playerMon.moves = (savedMe && Array.isArray(savedMe.moves) && savedMe.moves.length)
        ? savedMe.moves.map(m => ({ ...m }))
        : buildStartingMovesForLevel(playerMon.id, playerMon.lv || 5);

      if (save.inventory) {
        inventory = { ...inventory, ...save.inventory };
      }
      if (save.selectedBallKey && BALL_ORDER.includes(save.selectedBallKey)) {
        selectedBallKey = save.selectedBallKey;
      }
      if (save.activeRouteId && ROUTE_TABLES[save.activeRouteId]) {
        ACTIVE_ROUTE_ID = save.activeRouteId;
      }
      caughtCount = Array.isArray(save.caughtList) ? save.caughtList.length : (save.caughtCount || 0);
      ensureValidBallSelected();

      partnerThumb.src = homeArt(playerMon.id, playerMon.isShiny);
      if (!playerMon.domEl || !playerMon.domEl.isConnected) {
        const el = document.createElement('img');
        el.className = 'overworld-mon-actor is-player';
        el.alt = playerMon.name;
        spriteLayer.appendChild(el);
        playerMon.domEl = el;
      }
      playerMon.domEl.style.display = 'block';
      playerMon.domEl.style.opacity = '1';
      playerMon.domEl.classList.toggle('is-shiny', playerMon.isShiny);
      setAnimatedSpriteSrc(playerMon.domEl, playerMon.id, playerMon.isShiny);

      refreshTopHud();
      saveExploreState();
    }

    function collidesAt(nx, ny) {
      if (gymRun && window.__GYM_ARENA) return window.__GYM_ARENA.collides(nx, ny, gymRun.sealed);
      if (nx < 185 || nx > WORLD_W - 185 || ny < 75 || ny > WORLD_H - 115) return true;
      for (let i = 0; i < rockColliders.length; i++) {
        const r = rockColliders[i];
        const dx = nx - r.x;
        const dy = ny - r.y;
        if (dx * dx + dy * dy < r.r * r.r) return true;
      }
      for (let i = 0; i < ledgeColliders.length; i++) {
        const l = ledgeColliders[i];
        if (nx > l.x && nx < l.x + l.w && ny > l.y && ny < l.y + l.h) return true;
      }
      return false;
    }

    function isInsideGrass(x, y) {
      if (gymRun) return false;
      for (let i = 0; i < grassPatches.length; i++) {
        const p = grassPatches[i];
        if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) return true;
      }
      return false;
    }

    // Create a wild Pokémon with authentic IVs, EVs, Nature, Stats & 1/64 Shiny roll
    function createWildObject(uid, existingEl = null) {
      const patch = grassPatches[uid % grassPatches.length];
      const proto = pickWeightedWild();
      const sp = SPECIES_DB[proto.id];
      const isShiny = Math.random() < shinyChanceFor(proto.id);
      if (isShiny) setTimeout(() => { try { showToast('✨ Something is sparkling nearby! Look for the gold dot on your map.'); } catch (_) {} }, 700);
      const lv = proto.minLv + Math.floor(Math.random() * (proto.maxLv - proto.minLv + 1));
      const ivs = rollIVs();
      const evs = zeroEVs();
      const nature = rollNature();
      const stats = calcAuthenticStats(proto.id, lv, ivs, evs, nature);
      const wx = patch.x + 36 + Math.random() * (patch.w - 72);
      const wy = patch.y + 36 + Math.random() * (patch.h - 72);

      let domEl = existingEl;
      if (!domEl) {
        domEl = document.createElement('img');
        domEl.className = 'overworld-mon-actor';
        spriteLayer.appendChild(domEl);
      }
      domEl.alt = sp.name;
      domEl.classList.toggle('is-shiny', isShiny);
      setAnimatedSpriteSrc(domEl, proto.id, isShiny);

      return {
        uid,
        id: proto.id,
        name: sp.name,
        loco: sp.loco,
        lv,
        ivs,
        evs,
        nature,
        stats,
        hp: stats.hp,
        maxHp: stats.hp,
        isShiny,
        isRareBonus: !!proto.isRareBonus,
        color: sp.color,
        x: wx,
        y: wy,
        homeX: wx,
        homeY: wy,
        vx: 0,
        vy: 0,
        targetVx: 0,
        targetVy: 0,
        wanderAng: Math.random() * Math.PI * 2,
        aiState: 'idle',
        temper: temperamentFor(proto.id),
        mode: (temperamentFor(proto.id) === 'sleepy' && Math.random() < 0.75) || (proto.id !== 92 && window.__PA_TIMEPHASE === 'night' && Math.random() < 0.18) ? 'sleep' : 'wander',
        noticed: false,
        reactT: 0,
        emote: null,
        hidden: false,
        teleportCd: 0,
        zzzT: 0,
        isNight: !!proto.isNight,
        aiTimer: 0.6 + Math.random() * 2,
        lookTimer: 1.2 + Math.random() * 2.2,
        stride: Math.random() * Math.PI * 2,
        lastStepSign: 1,
        facingLeft: Math.random() > 0.5,
        faceScale: Math.random() > 0.5 ? 1 : -1,
        moveBlend: 0,
        leanDeg: 0,
        skewDeg: 0,
        domEl
      };
    }

    function spawnWildPokemon() {
      wildSpawns.forEach(w => { if (w.domEl) w.domEl.remove(); });
      wildSpawns = [];
      for (let i = 0; i < 6; i++) {
        wildSpawns.push(createWildObject(i));
      }
    }

    function respawnOneWild(oldMon) {
      const fresh = createWildObject(oldMon.uid, oldMon.domEl);
      Object.assign(oldMon, fresh);
    }

    function despawnWildMon(targetMon) {
      if (!targetMon) return;
      const idx = wildSpawns.indexOf(targetMon);
      if (idx !== -1) wildSpawns.splice(idx, 1);
      if (targetMon.domEl && targetMon.domEl.parentNode) {
        targetMon.domEl.parentNode.removeChild(targetMon.domEl);
      }
      setTimeout(() => {
        if (wildSpawns.length < 5 && !inBattle) {
          wildSpawns.push(createWildObject(Date.now() % 100000));
        }
      }, 16000);
    }

    // Spawn glowing overworld items based on weighted rarity
    function pickRandomEggKey() {
      const r = Math.random();
      if (r < 0.28) return 'egg_meadow';
      if (r < 0.52) return 'egg_ember';
      if (r < 0.74) return 'egg_tide';
      if (r < 0.90) return 'egg_spark';
      return 'egg_mystery';
    }

    function spawnOneItem(forcedKey) {
      for (let tries = 0; tries < 35; tries++) {
        const ix = 210 + Math.random() * (WORLD_W - 420);
        const iy = 115 + Math.random() * (WORLD_H - 250);
        if (collidesAt(ix, iy)) continue;
        if (Math.hypot(ix - playerMon.x, iy - playerMon.y) < 115) continue;
        let key = forcedKey || pickWeightedItemKey();
      if (ITEM_DEFS[key] && ITEM_DEFS[key].isEgg) {
        const eggsOnMap = itemSpawns.filter(it => ITEM_DEFS[it.key] && ITEM_DEFS[it.key].isEgg).length;
        if (eggsOnMap >= 2) key = 'coins';
      }
        const amount = key === 'coins' ? (25 + Math.floor(Math.random() * 11) * 5) : 1;
        itemSpawns.push({
          key,
          amount,
          x: ix,
          y: iy,
          phase: Math.random() * Math.PI * 2
        });
        return;
      }
    }

    function seedInitialItems() {
      itemSpawns = [];
      if (Math.random() < 0.45) spawnOneItem(pickRandomEggKey());
      for (let i = 0; i < 6; i++) spawnOneItem();
    }

    function collectItem(item, index) {
      itemSpawns.splice(index, 1);
      const def = ITEM_DEFS[item.key];
      if (def && def.isEgg) {
        const added = window.__addFoundEgg ? window.__addFoundEgg(def.eggType, def.name) : false;
        const msg = added ? `🥚 Found ${def.name}! Sent to Hatchery!` : `🥚 Hatchery Full (6/6)! +80 Coins`;
        if (!added) { inventory.coins = (inventory.coins || 0) + 80; refreshTopHud(); saveExploreState(); }
        spawnFloatingText(item.x, item.y - 18, msg, def.glow);
        for (let k = 0; k < 18; k++) {
          const ang = (k / 18) * Math.PI * 2;
          spawnParticle(item.x, item.y - 6, Math.cos(ang) * 62, Math.sin(ang) * 50 - 14, 0.65, 4.0, def.glow);
        }
        playTone(587.33, 0.11, 'triangle', 0.14, 0);
        playTone(783.99, 0.11, 'triangle', 0.14, 0.1);
        playTone(1046.5, 0.22, 'triangle', 0.16, 0.2);
        showToast(msg);
        return;
      }
      inventory[item.key] = (inventory[item.key] || 0) + item.amount;
      ensureValidBallSelected();
      refreshTopHud();
      saveExploreState();

      const label = item.key === 'coins' ? `+${item.amount} Coins!` : `+1 ${def.name}!`;
      spawnFloatingText(item.x, item.y - 16, `${def.icon} ${label}`, def.glow);
      for (let k = 0; k < 14; k++) {
        const ang = (k / 14) * Math.PI * 2;
        spawnParticle(item.x, item.y - 6, Math.cos(ang) * 55, Math.sin(ang) * 45 - 12, 0.55, 3.6, def.glow);
      }

      if (def.rarity === 'mythic') {
        playTone(523.25, 0.12, 'triangle', 0.14, 0);
        playTone(783.99, 0.14, 'triangle', 0.14, 0.10);
        playTone(1046.5, 0.28, 'triangle', 0.16, 0.22);
        showToast(`✨ MYTHIC DROP! Found a ${def.name}!`);
      } else if (def.rarity === 'rare') {
        playTone(659.25, 0.12, 'triangle', 0.12, 0);
        playTone(880, 0.18, 'triangle', 0.12, 0.10);
      } else {
        playTone(740, 0.09, 'sine', 0.09, 0);
      }
    }

    // =========================================================================
    // STATS MODAL & BAG MODAL
    // =========================================================================
    function openStatsModal() {
      const nat = playerMon.nature;
      const modStr = nat.up ? `(+${STAT_LABELS[nat.up]} / -${STAT_LABELS[nat.down]})` : '(Neutral)';
      esmTitle.textContent = `${playerMon.isShiny ? '✨ ' : ''}${playerMon.name} · Lv. ${playerMon.lv}`;
      esmSubtitle.textContent = `Nature: ${nat.name} ${modStr}`;
      esmGrid.innerHTML = '';

      STAT_KEYS.forEach(k => {
        const isUp = nat.up === k;
        const isDown = nat.down === k;
        const box = document.createElement('div');
        box.className = 'esm-stat-box';
        box.innerHTML = `
          <div class="esm-stat-top">
            <span class="esm-stat-label ${isUp ? 'up' : isDown ? 'down' : ''}">${STAT_LABELS[k]}${isUp ? ' ↑' : isDown ? ' ↓' : ''}</span>
            <span class="esm-stat-val">${playerMon.stats[k]}</span>
          </div>
          <div class="esm-stat-meta">
            <span>IV: ${playerMon.ivs[k]}/31</span>
            <span>EV: ${playerMon.evs[k]}</span>
          </div>
        `;
        esmGrid.appendChild(box);
      });

      const totalEvs = STAT_KEYS.reduce((s, k) => s + (playerMon.evs[k] || 0), 0);
      const nextExp = playerMon.lv * 25;
      esmEvTotal.textContent = `Total EVs: ${totalEvs} / 510`;
      esmExpText.textContent = `EXP: ${playerMon.exp} / ${nextExp}`;
      statsModal.classList.remove('hidden');
    }

    const BAG_POCKETS = {
      balls:    ['pokeball', 'greatball', 'ultraball', 'masterball'],
      medicine: ['potion', 'superpotion', 'oran', 'razz'],
      stones:   ['fireStone', 'waterStone', 'thunderStone', 'leafStone'],
      key:      ['townMap', 'runningShoes', 'incubator']
    };
    const POCKET_FX_COLORS = {
      balls:    ['#fde047', '#ef4444', '#fb923c', '#ffffff'],
      medicine: ['#4ade80', '#38bdf8', '#a7f3d0', '#ffffff'],
      stones:   ['#c084fc', '#f472b6', '#fde047', '#38bdf8'],
      key:      ['#38bdf8', '#fde047', '#93c5fd', '#ffffff']
    };

    let activeBagPocket = 'balls';
    let selectedBagItemKey = 'pokeball';
    let bagFxRaf = null;
    let bagFxParticles = [];

    function initBagFxCanvas() {
      if (!bagFxCanvas || !bagFxCtx) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      bagFxCanvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      bagFxCanvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
      bagFxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnBagBurst(cx, cy, color, count) {
      if (!bagFxCanvas) return;
      const palette = [color || '#fde047', '#ffffff', ...(POCKET_FX_COLORS[activeBagPocket] || ['#fde047'])];
      for (let i = 0; i < (count || 18); i++) {
        const ang = (Math.PI * 2 * i) / (count || 18) + (Math.random() - 0.5) * 0.4;
        const spd = 45 + Math.random() * 115;
        bagFxParticles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 20,
          r: 2 + Math.random() * 3.2,
          life: 0.45 + Math.random() * 0.4,
          maxLife: 0.85,
          color: palette[i % palette.length],
          burst: true
        });
      }
    }

    function startBagFxLoop() {
      if (!bagFxCanvas || !bagFxCtx) return;
      initBagFxCanvas();
      stopBagFxLoop();
      // Seed gentle ambient floating motes
      bagFxParticles = [];
      const w = window.innerWidth, h = window.innerHeight;
      const cols = POCKET_FX_COLORS[activeBagPocket] || POCKET_FX_COLORS.balls;
      for (let i = 0; i < 24; i++) {
        bagFxParticles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 14,
          vy: -(10 + Math.random() * 20),
          r: 1.5 + Math.random() * 2.5,
          life: 99,
          maxLife: 99,
          color: cols[i % cols.length],
          burst: false,
          phase: Math.random() * Math.PI * 2
        });
      }

      let prevT = performance.now();
      function frame(now) {
        if (bagModal.classList.contains('hidden')) { stopBagFxLoop(); return; }
        const dt = Math.min(0.05, (now - prevT) / 1000);
        prevT = now;
        const cw = window.innerWidth, ch = window.innerHeight;
        bagFxCtx.clearRect(0, 0, cw, ch);

        const activeCols = POCKET_FX_COLORS[activeBagPocket] || POCKET_FX_COLORS.balls;
        for (let i = bagFxParticles.length - 1; i >= 0; i--) {
          const p = bagFxParticles[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.burst) {
            p.vy += 120 * dt;
            p.life -= dt;
            if (p.life <= 0) { bagFxParticles.splice(i, 1); continue; }
            const alpha = Math.max(0, p.life / p.maxLife);
            bagFxCtx.globalAlpha = alpha;
            bagFxCtx.fillStyle = p.color;
            bagFxCtx.beginPath();
            bagFxCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            bagFxCtx.fill();
          } else {
            if (p.y < -12) {
              p.y = ch + 12;
              p.x = Math.random() * cw;
              p.color = activeCols[Math.floor(Math.random() * activeCols.length)];
            }
            if (p.x < -12) p.x = cw + 12;
            if (p.x > cw + 12) p.x = -12;
            const twinkle = 0.28 + 0.42 * (0.5 + 0.5 * Math.sin(now * 0.0025 + p.phase));
            bagFxCtx.globalAlpha = twinkle;
            bagFxCtx.fillStyle = p.color;
            bagFxCtx.beginPath();
            bagFxCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            bagFxCtx.fill();
          }
        }
        bagFxCtx.globalAlpha = 1;
        bagFxRaf = requestAnimationFrame(frame);
      }
      bagFxRaf = requestAnimationFrame(frame);
    }

    function stopBagFxLoop() {
      if (bagFxRaf) { cancelAnimationFrame(bagFxRaf); bagFxRaf = null; }
    }

    function getAnyItemDef(key) {
      return ITEM_DEFS[key] || BAG_EXTRA_DEFS[key];
    }

    function renderItemIconHtml(key) {
      return getCustomItemSvg(key);
    }

    function triggerSpotlightPop() {
      if (!bagDetailIcon) return;
      bagDetailIcon.classList.remove('pop');
      void bagDetailIcon.offsetWidth;
      bagDetailIcon.classList.add('pop');
    }

    function renderBagDetail(withPop) {
      const def = getAnyItemDef(selectedBagItemKey);
      if (!def) return;
      const qty = inventory[selectedBagItemKey] || 0;
      const isBall = BALL_ORDER.includes(selectedBagItemKey);
      const isHeal = !!def.healAmt;
      const isKey = !!def.isKey;

      bagDetailIcon.innerHTML = renderItemIconHtml(selectedBagItemKey);
      if (withPop) triggerSpotlightPop();
      if (bagSpotGlow) bagSpotGlow.style.background = `radial-gradient(circle, ${def.glow || '#fbbf24'} 0%, transparent 72%)`;

      bagDetailName.textContent = def.name;
      bagDetailRarity.textContent = (def.rarity || 'common').toUpperCase();
      bagDetailRarity.style.color = def.glow || '#e2e8f0';
      bagDetailRarity.style.background = `${def.glow || '#94a3b8'}28`;
      bagDetailRarity.style.borderColor = `${def.glow || '#94a3b8'}66`;
      bagDetailDesc.textContent = def.desc;
      bagDetailQty.textContent = isKey ? 'KEY' : `×${qty}`;

      // Contextual power / healing / rarity gauge bar
      if (bagSpotStatBar && bagSpotStatLabel && bagSpotMeterFill) {
        if (isBall) {
          bagSpotStatBar.style.display = 'flex';
          bagSpotStatLabel.textContent = 'CATCH POWER';
          const pct = selectedBagItemKey === 'masterball' ? 100 : selectedBagItemKey === 'ultraball' ? 78 : selectedBagItemKey === 'greatball' ? 56 : 36;
          bagSpotMeterFill.style.width = `${pct}%`;
          bagSpotMeterFill.style.background = `linear-gradient(90deg, ${def.glow}, #ffffff)`;
        } else if (isHeal) {
          bagSpotStatBar.style.display = 'flex';
          bagSpotStatLabel.textContent = 'RESTORE HP';
          const pct = Math.min(100, Math.round((def.healAmt / 50) * 100));
          bagSpotMeterFill.style.width = `${pct}%`;
          bagSpotMeterFill.style.background = 'linear-gradient(90deg, #22c55e, #86efac)';
        } else if (selectedBagItemKey === 'razz') {
          bagSpotStatBar.style.display = 'flex';
          bagSpotStatLabel.textContent = 'CATCH BOOST';
          bagSpotMeterFill.style.width = '68%';
          bagSpotMeterFill.style.background = 'linear-gradient(90deg, #f43f5e, #fda4af)';
        } else {
          bagSpotStatBar.style.display = 'none';
        }
      }

      bagDetailActionBtn.disabled = false;
      if (isBall) {
        if (selectedBallKey === selectedBagItemKey) {
          bagDetailActionBtn.textContent = '★ EQUIPPED';
          bagDetailActionBtn.disabled = true;
        } else if (qty <= 0) {
          bagDetailActionBtn.textContent = 'OUT OF STOCK';
          bagDetailActionBtn.disabled = true;
        } else {
          bagDetailActionBtn.textContent = 'EQUIP BALL';
        }
      } else if (isHeal) {
        if (qty <= 0) {
          bagDetailActionBtn.textContent = 'NONE OWNED';
          bagDetailActionBtn.disabled = true;
        } else if (playerMon.hp >= playerMon.maxHp) {
          bagDetailActionBtn.textContent = 'HP FULL';
          bagDetailActionBtn.disabled = true;
        } else {
          bagDetailActionBtn.textContent = `HEAL ${playerMon.name.toUpperCase()} (+${def.healAmt} HP)`;
        }
      } else if (selectedBagItemKey === 'razz') {
        bagDetailActionBtn.textContent = 'USE IN WILD BATTLE';
        bagDetailActionBtn.disabled = true;
      } else if (isKey) {
        bagDetailActionBtn.textContent = selectedBagItemKey === 'townMap' ? 'VIEW ROUTE INFO' : 'ACTIVE KEY ITEM';
        bagDetailActionBtn.disabled = selectedBagItemKey !== 'townMap';
      } else {
        bagDetailActionBtn.textContent = 'EVOLUTION ITEM';
        bagDetailActionBtn.disabled = true;
      }
    }

    function renderBagScreen(withPop) {
      ensureValidBallSelected();
      bagModal.dataset.pocket = activeBagPocket;
      ebmSummary.textContent = `⭐ ${caughtCount} Caught · ${(ROUTE_TABLES[ACTIVE_ROUTE_ID] || ROUTE_TABLES.route1).name}`;
      bagCoinsVal.textContent = inventory.coins;

      // Render crisp SVG pocket tab icons
      if (bagTabBallIco) bagTabBallIco.innerHTML = getPokeballSvg(selectedBallKey);
      if (bagTabMedIco) bagTabMedIco.innerHTML = getCustomItemSvg('potion');
      if (bagTabStoneIco) bagTabStoneIco.innerHTML = getCustomItemSvg('fireStone');
      if (bagTabKeyIco) bagTabKeyIco.innerHTML = getCustomItemSvg('townMap');

      // Update Partner Quick-Status Strip
      bagPartnerThumb.src = homeArt(playerMon.id, playerMon.isShiny);
      bagPartnerName.textContent = playerMon.isShiny ? `${playerMon.name} ✨` : playerMon.name;
      bagPartnerLv.textContent = `Lv. ${playerMon.lv}`;
      const hpPct = Math.max(0, Math.round((playerMon.hp / playerMon.maxHp) * 100));
      bagPartnerHpFill.style.width = `${hpPct}%`;
      bagPartnerHpFill.style.background = hpPct > 50 ? 'linear-gradient(90deg, #22c55e, #4ade80)' : hpPct > 22 ? 'linear-gradient(90deg, #eab308, #facc15)' : 'linear-gradient(90deg, #dc2626, #ef4444)';
      bagPartnerHpText.textContent = `${playerMon.hp} / ${playerMon.maxHp}`;

      const eqDef = ITEM_DEFS[selectedBallKey] || ITEM_DEFS.pokeball;
      bagEquippedIcon.innerHTML = getPokeballSvg(selectedBallKey);
      bagEquippedLabel.textContent = eqDef.name;

      // Sync active tab visuals
      bagTabsEl.querySelectorAll('.bag-tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.pocket === activeBagPocket);
      });

      const keysInPocket = BAG_POCKETS[activeBagPocket] || BAG_POCKETS.balls;
      if (!keysInPocket.includes(selectedBagItemKey)) {
        selectedBagItemKey = (activeBagPocket === 'balls') ? selectedBallKey : keysInPocket[0];
      }

      ebmList.innerHTML = '';
      keysInPocket.forEach(k => {
        const def = getAnyItemDef(k);
        if (!def) return;
        const qty = inventory[k] || 0;
        const isEquipped = BALL_ORDER.includes(k) && selectedBallKey === k;
        const card = document.createElement('div');
        card.className = `bag-grid-card${selectedBagItemKey === k ? ' selected' : ''}${(!def.isKey && qty <= 0) ? ' is-empty' : ''}`;
        card.style.setProperty('--card-glow', def.glow || '#fbbf24');
        card.innerHTML = `
          ${isEquipped ? '<span class="bag-equipped-pill">EQUIPPED</span>' : ''}
          <span class="bag-card-qty">${def.isKey ? 'KEY' : `×${qty}`}</span>
          <div class="bag-item-ico">${renderItemIconHtml(k)}</div>
          <div class="bag-item-name">${def.name}</div>
          <div class="bag-item-short">${def.desc}</div>
        `;
        card.addEventListener('click', () => {
          const changed = selectedBagItemKey !== k;
          selectedBagItemKey = k;
          playTone(changed ? 580 : 660, 0.05, 'triangle', 0.06, 0);
          renderBagScreen(true);
        });
        ebmList.appendChild(card);
      });

      renderBagDetail(withPop);
    }

    function openBagModal(startPocket) {
      if (startPocket && BAG_POCKETS[startPocket]) {
        activeBagPocket = startPocket;
      }
      bagModal.classList.remove('hidden');
      renderBagScreen(true);
      startBagFxLoop();
    }

    function closeBagModal() {
      bagModal.classList.add('hidden');
      stopBagFxLoop();
    }

    if (bagSpotPedestal) {
      bagSpotPedestal.addEventListener('click', () => {
        const rect = bagSpotPedestal.getBoundingClientRect();
        const def = getAnyItemDef(selectedBagItemKey);
        triggerSpotlightPop();
        spawnBagBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, def ? def.glow : '#fde047', 16);
        playTone(760, 0.07, 'sine', 0.07, 0);
      });
    }

    bagTabsEl.querySelectorAll('.bag-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        activeBagPocket = tab.dataset.pocket;
        selectedBagItemKey = (activeBagPocket === 'balls') ? selectedBallKey : BAG_POCKETS[activeBagPocket][0];
        playTone(640, 0.06, 'sine', 0.07, 0);
        renderBagScreen(true);
      });
    });

    bagDetailActionBtn.addEventListener('click', () => {
      const k = selectedBagItemKey;
      const def = getAnyItemDef(k);
      if (!def) return;
      const spotRect = bagSpotPedestal ? bagSpotPedestal.getBoundingClientRect() : { left: window.innerWidth * 0.25, top: 200, width: 80, height: 80 };

      if (BALL_ORDER.includes(k)) {
        if ((inventory[k] || 0) <= 0) return;
        selectedBallKey = k;
        playTone(720, 0.08, 'triangle', 0.09, 0);
        playTone(980, 0.11, 'sine', 0.08, 0.07);
        spawnBagBurst(spotRect.left + spotRect.width / 2, spotRect.top + spotRect.height / 2, def.glow, 24);
        showToast(`Equipped ${def.name}!`);
        refreshTopHud();
        saveExploreState();
        renderBagScreen(true);
      } else if (def.healAmt) {
        if ((inventory[k] || 0) <= 0 || playerMon.hp >= playerMon.maxHp) return;
        inventory[k]--;
        const beforeHp = playerMon.hp;
        fixHp(playerMon); playerMon.hp = Math.min(playerMon.maxHp, playerMon.hp + healAmountFor(selectedBagItemKey, playerMon.maxHp));
        const gained = playerMon.hp - beforeHp;
        playTone(660, 0.11, 'sine', 0.1, 0);
        playTone(880, 0.14, 'sine', 0.1, 0.1);
        playTone(1046, 0.14, 'sine', 0.09, 0.19);
        if (bagHealFloat) {
          bagHealFloat.textContent = `+${gained} HP`;
          bagHealFloat.classList.remove('pop');
          void bagHealFloat.offsetWidth;
          bagHealFloat.classList.add('pop');
        }
        const avRect = bagPartnerThumb ? bagPartnerThumb.getBoundingClientRect() : spotRect;
        spawnBagBurst(avRect.left + avRect.width / 2, avRect.top + avRect.height / 2, '#4ade80', 22);
        showToast(`${playerMon.name} recovered ${gained} HP!`);
        refreshTopHud();
        saveExploreState();
        renderBagScreen(false);
      } else if (k === 'townMap') {
        playTone(680, 0.08, 'sine', 0.08, 0);
        closeBagModal();
        openKantoMap();
      }
    });

    // Quick-cycle equipped Poké Ball right from the Top-Right HUD Pill
    if (ballsPillBtn) {
      ballsPillBtn.addEventListener('click', () => {
        if (inBattle) return;
        const owned = BALL_ORDER.filter(k => (inventory[k] || 0) > 0);
        if (owned.length <= 1) {
          if (window.__openBag) window.__openBag('balls'); else openBagModal('balls');
          return;
        }
        const curIdx = owned.indexOf(selectedBallKey);
        selectedBallKey = owned[(curIdx + 1) % owned.length];
        const eqDef = ITEM_DEFS[selectedBallKey];
        playTone(700, 0.07, 'triangle', 0.08, 0);
        showToast(`Equipped ${eqDef.name} (×${inventory[selectedBallKey]})`);
        refreshTopHud();
        saveExploreState();
      });
    }

    // =========================================================================
    // 25-ROUTE KANTO TRAVEL SYSTEM (MAP FAST-TRAVEL + SEAMLESS WALKING GATES)
    // =========================================================================
    let routeTransitionLock = 0;

    // Verified 1200x896 coordinates aligned directly to the painted roads & landmarks
    const KANTO_MAP_W = 1200;
    const KANTO_MAP_H = 896;
    const KANTO_NODE_COORDS = {
      route1:  { x: 302,  y: 490 },
      route2:  { x: 300,  y: 280 },
      route3:  { x: 515,  y: 175 },
      route4:  { x: 650,  y: 175 },
      route5:  { x: 768,  y: 268 },
      route6:  { x: 765,  y: 442 },
      route7:  { x: 658,  y: 362 },
      route8:  { x: 890,  y: 358 },
      route9:  { x: 865,  y: 175 },
      route10: { x: 968,  y: 260 },
      route11: { x: 890,  y: 522 },
      route12: { x: 1012, y: 445 },
      route13: { x: 985,  y: 580 },
      route14: { x: 885,  y: 628 },
      route15: { x: 785,  y: 632 },
      route16: { x: 460,  y: 378 },
      route17: { x: 415,  y: 518 },
      route18: { x: 550,  y: 618 },
      route19: { x: 688,  y: 725 },
      route20: { x: 425,  y: 780 },
      route21: { x: 304,  y: 685 },
      route22: { x: 220,  y: 395 },
      route23: { x: 150,  y: 280 },
      route24: { x: 825,  y: 118 },
      route25: { x: 895,  y: 75  },
      route26: { x: 745,  y: 62  }
    };

    const kmapFrame = document.getElementById('kmap-canvas-frame');
    const kmapStage = document.getElementById('kmap-panzoom-stage');
    const kantoMapArtImg = document.getElementById('kanto-map-art');
    const btnZoomIn = document.getElementById('btn-kmap-zoom-in');
    const btnZoomOut = document.getElementById('btn-kmap-zoom-out');
    const btnZoomReset = document.getElementById('btn-kmap-zoom-reset');

    if (kantoMapArtImg && window.__KANTO_MAP_DATA_URI) {
      kantoMapArtImg.src = window.__KANTO_MAP_DATA_URI;
    }

    let selectedMapRouteId = 'route1';
    let kmapListMode = false;

    // Silky-Smooth Pointer + Momentum Pan & Pinch-to-Zoom Engine
    let mapScale = 1;
    let mapMinScale = 0.6;
    let mapMaxScale = 2.4;
    let mapTx = 0;
    let mapTy = 0;
    let mapVelX = 0;
    let mapVelY = 0;
    let mapMomentumRaf = null;
    let mapDragMoved = false;
    const activePointers = new Map();
    let prevPanX = 0;
    let prevPanY = 0;
    let prevPinchDist = 0;

    function getFrameDims() {
      if (!kmapFrame) return { fw: 360, fh: 360 };
      return {
        fw: kmapFrame.clientWidth || 360,
        fh: kmapFrame.clientHeight || 360
      };
    }

    function applyMapTransform() {
      if (!kmapFrame || !kmapStage) return;
      const { fw, fh } = getFrameDims();
      // Always cover the frame so zero empty blue space ever appears
      mapMinScale = Math.max(fw / KANTO_MAP_W, fh / KANTO_MAP_H);
      if (mapScale < mapMinScale) mapScale = mapMinScale;
      if (mapScale > mapMaxScale) mapScale = mapMaxScale;

      const sw = KANTO_MAP_W * mapScale;
      const sh = KANTO_MAP_H * mapScale;
      mapTx = Math.min(0, Math.max(fw - sw, mapTx));
      mapTy = Math.min(0, Math.max(fh - sh, mapTy));

      kmapStage.style.transform = `translate3d(${mapTx.toFixed(2)}px, ${mapTy.toFixed(2)}px, 0) scale(${mapScale.toFixed(4)})`;
    }

    function stopMapMomentum() {
      if (mapMomentumRaf) {
        cancelAnimationFrame(mapMomentumRaf);
        mapMomentumRaf = null;
      }
      mapVelX = 0;
      mapVelY = 0;
    }

    function startMapMomentum() {
      stopMapMomentum();
      const step = () => {
        if (Math.hypot(mapVelX, mapVelY) < 0.35 || activePointers.size > 0) {
          mapMomentumRaf = null;
          return;
        }
        mapTx += mapVelX;
        mapTy += mapVelY;
        mapVelX *= 0.91;
        mapVelY *= 0.91;
        applyMapTransform();
        mapMomentumRaf = requestAnimationFrame(step);
      };
      mapMomentumRaf = requestAnimationFrame(step);
    }

    function centerMapOnRoute(rId, targetScale = null) {
      stopMapMomentum();
      const { fw, fh } = getFrameDims();
      const coverScale = Math.max(fw / KANTO_MAP_W, fh / KANTO_MAP_H);
      mapMinScale = coverScale;
      mapScale = targetScale !== null
        ? Math.max(mapMinScale, Math.min(mapMaxScale, targetScale))
        : Math.max(coverScale * 1.15, 0.85);
      const pos = KANTO_NODE_COORDS[rId] || { x: 600, y: 448 };
      mapTx = fw / 2 - pos.x * mapScale;
      mapTy = fh / 2 - pos.y * mapScale;
      applyMapTransform();
    }

    function zoomMapAtPoint(factor, clientX, clientY) {
      if (!kmapFrame) return;
      stopMapMomentum();
      const rect = kmapFrame.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      const worldX = (px - mapTx) / mapScale;
      const worldY = (py - mapTy) / mapScale;
      mapScale = Math.max(mapMinScale, Math.min(mapMaxScale, mapScale * factor));
      mapTx = px - worldX * mapScale;
      mapTy = py - worldY * mapScale;
      applyMapTransform();
    }

    function zoomMapCenter(factor) {
      if (!kmapFrame) return;
      const rect = kmapFrame.getBoundingClientRect();
      zoomMapAtPoint(factor, rect.left + rect.width / 2, rect.top + rect.height / 2);
    }

    if (kmapFrame) {
      let mapDownX = 0;
      let mapDownY = 0;
      let tappedNodeRoute = null;
      let hasCapture = false;

      kmapFrame.addEventListener('pointerdown', (e) => {
        if (e.target.closest('.kmap-zoom-controls')) return;
        stopMapMomentum();
        const nodeEl = e.target.closest('.kmap-node');
        tappedNodeRoute = nodeEl ? nodeEl.dataset.route : null;
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

        if (activePointers.size === 1) {
          mapDragMoved = false;
          hasCapture = false;
          mapDownX = e.clientX;
          mapDownY = e.clientY;
          prevPanX = e.clientX;
          prevPanY = e.clientY;
        } else if (activePointers.size === 2) {
          mapDragMoved = true;
          tappedNodeRoute = null;
          if (!hasCapture) {
            try { kmapFrame.setPointerCapture(e.pointerId); hasCapture = true; } catch {}
          }
          kmapFrame.classList.add('is-dragging');
          const pts = Array.from(activePointers.values());
          prevPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          prevPanX = (pts[0].x + pts[1].x) / 2;
          prevPanY = (pts[0].y + pts[1].y) / 2;
        }
      });

      kmapFrame.addEventListener('pointermove', (e) => {
        if (!activePointers.has(e.pointerId)) return;
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

        if (activePointers.size === 1) {
          const totalMoved = Math.hypot(e.clientX - mapDownX, e.clientY - mapDownY);
          if (!mapDragMoved && totalMoved > 7) {
            mapDragMoved = true;
            tappedNodeRoute = null;
            kmapFrame.classList.add('is-dragging');
            if (!hasCapture) {
              try { kmapFrame.setPointerCapture(e.pointerId); hasCapture = true; } catch {}
            }
          }
          if (!mapDragMoved) return;
          const dx = e.clientX - prevPanX;
          const dy = e.clientY - prevPanY;
          mapTx += dx;
          mapTy += dy;
          mapVelX = dx * 0.85;
          mapVelY = dy * 0.85;
          prevPanX = e.clientX;
          prevPanY = e.clientY;
          applyMapTransform();
        } else if (activePointers.size === 2) {
          const pts = Array.from(activePointers.values());
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          const midX = (pts[0].x + pts[1].x) / 2;
          const midY = (pts[0].y + pts[1].y) / 2;

          // Pan with midpoint
          mapTx += (midX - prevPanX);
          mapTy += (midY - prevPanY);
          prevPanX = midX;
          prevPanY = midY;

          // Zoom around midpoint
          if (prevPinchDist > 8) {
            zoomMapAtPoint(dist / prevPinchDist, midX, midY);
          }
          prevPinchDist = dist;
        }
      });

      const endPointer = (e) => {
        if (!activePointers.has(e.pointerId)) return;
        activePointers.delete(e.pointerId);
        if (hasCapture) {
          try { kmapFrame.releasePointerCapture(e.pointerId); } catch {}
          hasCapture = false;
        }
        if (activePointers.size === 1) {
          const rem = Array.from(activePointers.values())[0];
          prevPanX = rem.x;
          prevPanY = rem.y;
          prevPinchDist = 0;
        } else if (activePointers.size === 0) {
          kmapFrame.classList.remove('is-dragging');
          if (!mapDragMoved && tappedNodeRoute) {
            const targetId = tappedNodeRoute;
            tappedNodeRoute = null;
            playTone(620, 0.05, 'triangle', 0.07, 0);
            if (selectedMapRouteId === targetId && targetId !== ACTIVE_ROUTE_ID) {
              closeKantoMap();
              travelToRoute(targetId, 'map');
            } else {
              updateKmapDrawer(targetId);
            }
          } else if (mapDragMoved) {
            startMapMomentum();
          }
          tappedNodeRoute = null;
        }
      };

      kmapFrame.addEventListener('pointerup', endPointer);
      kmapFrame.addEventListener('pointercancel', endPointer);

      kmapFrame.addEventListener('wheel', (e) => {
        e.preventDefault();
        zoomMapAtPoint(e.deltaY < 0 ? 1.15 : 0.87, e.clientX, e.clientY);
      }, { passive: false });

      window.addEventListener('resize', () => {
        if (!kmapModal.classList.contains('hidden') && !kmapListMode) {
          applyMapTransform();
        }
      });
    }

    if (btnZoomIn) btnZoomIn.addEventListener('click', (e) => { e.stopPropagation(); zoomMapCenter(1.28); });
    if (btnZoomOut) btnZoomOut.addEventListener('click', (e) => { e.stopPropagation(); zoomMapCenter(0.78); });
    if (btnZoomReset) btnZoomReset.addEventListener('click', (e) => { e.stopPropagation(); centerMapOnRoute(selectedMapRouteId || ACTIVE_ROUTE_ID); });

    function nightChipHtml(rId) {
      const nid = nightMonFor(rId); if (!nid) return '';
      const nm = SPECIES_DB[nid].name, now = isNightNow();
      return `<div class="kmap-night-chip${now ? ' is-now' : ''}" title="${now ? 'Out right now (night)' : 'Only appears at night'}"><img src="${homeArt(nid, false)}" alt="${nm}" loading="lazy" /><span>🌙 ${nm}${now ? '' : ' · night'}</span></div>`;
    }
    function updateKmapDrawer(rId) {
      selectedMapRouteId = rId;
      const r = ROUTE_TABLES[rId] || ROUTE_TABLES.route1;
      const isCurrent = rId === ACTIVE_ROUTE_ID;

      if (kmdName) kmdName.textContent = r.name;
      if (kmdLv) kmdLv.textContent = r.lvRange;
      if (kmdMeta) kmdMeta.textContent = `${r.connection} · ${r.biome}`;

      if (kmdWildIcons) {
        kmdWildIcons.innerHTML = r.standard
          .map(w => `<img src="${homeArt(w.id, false)}" alt="${(SPECIES_DB[w.id] || {}).name || ''}" />`)
          .join('');
      }
      if (kmdRareChip) {
        const rareSp = SPECIES_DB[r.rareBonus.id] || { name: 'Rare' };
        kmdRareChip.innerHTML = `<img src="${homeArt(r.rareBonus.id, false)}" alt="${rareSp.name}" /><span>★ ${rareSp.name}</span>`;
      }
      if (kmdRareChip && kmdRareChip.parentNode) {
        let nc = document.getElementById('kmd-night-chip');
        if (!nc) { nc = document.createElement('div'); nc.id = 'kmd-night-chip'; kmdRareChip.parentNode.appendChild(nc); }
        nc.innerHTML = nightChipHtml(rId);
      }
      if (kmdTravelBtn) {
        kmdTravelBtn.textContent = isCurrent ? 'CURRENT ROUTE' : `GO TO ${r.name.toUpperCase()}`;
        kmdTravelBtn.disabled = isCurrent;
      }

      if (kmapNodesLayer) {
        kmapNodesLayer.querySelectorAll('.kmap-node').forEach(g => {
          g.classList.toggle('is-selected', g.dataset.route === rId);
          g.classList.toggle('is-current', g.dataset.route === ACTIVE_ROUTE_ID);
        });
      }
    }

    function renderKantoSvgNodes() {
      if (!kmapNodesLayer) return;
      kmapNodesLayer.innerHTML = '';
      const SVG_NS = 'http://www.w3.org/2000/svg';

      ROUTE_ORDER.forEach(rId => {
        const r = ROUTE_TABLES[rId];
        const pos = KANTO_NODE_COORDS[rId];
        if (!r || !pos) return;

        const g = document.createElementNS(SVG_NS, 'g');
        g.setAttribute('class', `kmap-node${rId === selectedMapRouteId ? ' is-selected' : ''}${rId === ACTIVE_ROUTE_ID ? ' is-current' : ''}`);
        g.dataset.route = rId;
        g.setAttribute('transform', `translate(${pos.x}, ${pos.y})`);

        // Large thumb-friendly hit area
        const hit = document.createElementNS(SVG_NS, 'circle');
        hit.setAttribute('r', '26');
        hit.setAttribute('fill', 'transparent');
        g.appendChild(hit);

        // Ground shadow
        const sh = document.createElementNS(SVG_NS, 'ellipse');
        sh.setAttribute('class', 'node-shadow');
        sh.setAttribute('cx', '0');
        sh.setAttribute('cy', '14');
        sh.setAttribute('rx', '14');
        sh.setAttribute('ry', '6');
        g.appendChild(sh);

        // Pulsing ring
        const ring = document.createElementNS(SVG_NS, 'circle');
        ring.setAttribute('class', 'node-ring');
        ring.setAttribute('r', '18');
        g.appendChild(ring);

        // Pin Body
        const dot = document.createElementNS(SVG_NS, 'circle');
        dot.setAttribute('class', 'node-dot');
        dot.setAttribute('r', '15.5');
        dot.setAttribute('fill', 'rgba(10, 16, 32, 0.92)');
        dot.setAttribute('stroke', '#fbbf24');
        dot.setAttribute('stroke-width', '3');
        g.appendChild(dot);

        // Route Number
        const txt = document.createElementNS(SVG_NS, 'text');
        txt.setAttribute('y', '4.5');
        txt.setAttribute('text-anchor', 'middle');
        txt.setAttribute('fill', '#ffffff');
        txt.setAttribute('font-size', '12.5');
        txt.setAttribute('font-weight', '900');
        txt.setAttribute('font-family', '-apple-system, BlinkMacSystemFont, sans-serif');
        txt.setAttribute('pointer-events', 'none');
        txt.textContent = String(r.num);
        g.appendChild(txt);

        g.addEventListener('click', (e) => {
          if (mapDragMoved) return;
          e.stopPropagation();
          updateKmapDrawer(rId);
        });

        kmapNodesLayer.appendChild(g);
      });
    }

    function renderKmapList() {
      kmapListEl.innerHTML = '';
      ROUTE_ORDER.forEach(rId => {
        const r = ROUTE_TABLES[rId];
        const isCurrent = rId === ACTIVE_ROUTE_ID;
        const card = document.createElement('div');
        card.className = `kmap-card${isCurrent ? ' is-current' : ''}`;
        const wildImgs = r.standard.map(w => `<img src="${homeArt(w.id, false)}" alt="${(SPECIES_DB[w.id] || {}).name || ''}" loading="lazy" />`).join('');
        const rareSp = SPECIES_DB[r.rareBonus.id] || { name: 'Rare' };
        card.innerHTML = `
          <div class="kmap-card-top">
            <div class="kmap-card-title">
              <span class="kmap-route-num">${r.name}</span>
              ${isCurrent ? '<span class="kmap-here-tag">YOU ARE HERE</span>' : ''}
            </div>
            <span class="kmap-lv-pill">${r.lvRange}</span>${window.__EXPLORE_WORLD ? window.__EXPLORE_WORLD.mapPills(rId) : ''}
          </div>
          <div class="kmap-card-meta">
            <span>${r.connection}</span>
            <span>${r.biome}</span>
          </div>
          <div class="kmap-sprites-row">
            <div class="kmap-wild-icons">${wildImgs}</div>
            <div class="kmap-rare-chip">
              <img src="${homeArt(r.rareBonus.id, false)}" alt="${rareSp.name}" loading="lazy" />
              <span>★ ${rareSp.name}</span>
            </div>
            ${nightChipHtml(rId)}
          </div>
        `;
        card.addEventListener('click', () => {
          closeKantoMap();
          if (rId !== ACTIVE_ROUTE_ID) {
            travelToRoute(rId, 'map');
          }
        });
        kmapListEl.appendChild(card);
      });
    }

    function syncKmapViewMode() {
      if (kmapVisualWrap) kmapVisualWrap.classList.toggle('hidden', kmapListMode);
      if (kmapListEl) kmapListEl.classList.toggle('hidden', !kmapListMode);
      if (btnKmapViewToggle) btnKmapViewToggle.textContent = kmapListMode ? '🗺️ Map' : '☰ List';
      if (!kmapListMode) {
        requestAnimationFrame(() => centerMapOnRoute(selectedMapRouteId || ACTIVE_ROUTE_ID));
      }
    }

    function openKantoMap() {
      if (inBattle) return;
      selectedMapRouteId = ACTIVE_ROUTE_ID;
      kmapListMode = false;
      kmapModal.classList.remove('hidden');
      syncKmapViewMode();
      renderKantoSvgNodes();
      updateKmapDrawer(ACTIVE_ROUTE_ID);
      renderKmapList();
      requestAnimationFrame(() => centerMapOnRoute(ACTIVE_ROUTE_ID));
    }

    function closeKantoMap() {
      stopMapMomentum();
      kmapModal.classList.add('hidden');
    }

    if (btnKmapViewToggle) {
      btnKmapViewToggle.addEventListener('click', () => {
        kmapListMode = !kmapListMode;
        playTone(640, 0.05, 'sine', 0.06, 0);
        syncKmapViewMode();
      });
    }

    if (kmdTravelBtn) {
      kmdTravelBtn.addEventListener('click', () => {
        if (selectedMapRouteId && selectedMapRouteId !== ACTIVE_ROUTE_ID) {
          closeKantoMap();
          travelToRoute(selectedMapRouteId, 'map');
        }
      });
    }

    function travelToRoute(targetRouteId, entrySide = 'map') {
      const target = ROUTE_TABLES[targetRouteId];
      if (!target || routeTransitionLock > 0) return;
      if (target.postgame && !(loadSave() || {}).hallOfFame) { showToast('🔒 Defeat the Indigo Champion to enter Cerulean Cave'); return; }
      routeTransitionLock = 1.1;

      if (routeCurtain && routeCurtainTitle && routeCurtainSub) {
        routeCurtainTitle.textContent = target.name.toUpperCase();
        routeCurtainSub.textContent = `${target.connection} · ${target.biome}`;
        routeCurtain.classList.remove('hidden');
        requestAnimationFrame(() => routeCurtain.classList.add('show'));
      }
      playTone(580, 0.08, 'sine', 0.08, 0);
      playTone(780, 0.11, 'sine', 0.08, 0.07);

      setTimeout(() => {
        ACTIVE_ROUTE_ID = targetRouteId;
        loadRouteMap(target);
        if (entrySide === 'south') {
          // Walked north into next route -> enter from south gate
          playerMon.x = WORLD_W / 2;
          playerMon.y = WORLD_H - 185;
        } else if (entrySide === 'north') {
          // Walked south into previous route -> enter from north gate
          playerMon.x = WORLD_W / 2;
          playerMon.y = 155;
        } else {
          // Fast-traveled via Kanto Map -> spawn in center
          playerMon.x = WORLD_W / 2;
          playerMon.y = WORLD_H / 2 + 120;
        }
        playerMon.vx = 0;
        playerMon.vy = 0;
        camera.x = playerMon.x;
        camera.y = playerMon.y;

        spawnWildPokemon();
        seedInitialItems();
        refreshTopHud();
        saveExploreState();
        showToast(`Arrived at ${target.name} (${target.lvRange})`);

        if (routeCurtain) {
          routeCurtain.classList.remove('show');
          setTimeout(() => routeCurtain.classList.add('hidden'), 260);
        }
      }, 240);
    }

    if (btnOpenKmap) btnOpenKmap.addEventListener('click', openKantoMap);
    if (btnCloseKmap) btnCloseKmap.addEventListener('click', closeKantoMap);

    partnerChip.addEventListener('click', () => { if (!inBattle) openStatsModal(); });
    btnCloseStats.addEventListener('click', () => statsModal.classList.add('hidden'));
    btnBag.addEventListener('click', () => { if (!inBattle) openBagModal(); });
    btnCloseBag.addEventListener('click', closeBagModal);

    // Floating virtual thumbstick touch handlers
    const JOY_MAX = 42;
    joyZone.addEventListener('pointerdown', (e) => {
      if (inBattle || input.joyId !== null) return;
      input.joyId = e.pointerId;
      joyZone.setPointerCapture(e.pointerId);
      const rect = joyZone.getBoundingClientRect();
      input.originX = e.clientX;
      input.originY = e.clientY;
      joyBase.style.left = `${Math.max(10, Math.min(rect.width - 126, e.clientX - rect.left - 58))}px`;
      joyBase.style.bottom = `${Math.max(14, Math.min(rect.height - 126, rect.bottom - e.clientY - 58))}px`;
      joyBase.classList.add('active');
      joyKnob.style.transform = 'translate3d(0,0,0)';
    });

    joyZone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== input.joyId) return;
      const dx = e.clientX - input.originX;
      const dy = e.clientY - input.originY;
      const dist = Math.hypot(dx, dy);
      const clamped = Math.min(dist, JOY_MAX);
      const nx = dist > 0.001 ? (dx / dist) : 0;
      const ny = dist > 0.001 ? (dy / dist) : 0;
      input.dx = nx;
      input.dy = ny;
      input.mag = clamped / JOY_MAX;
      joyKnob.style.transform = `translate3d(${nx * clamped}px, ${ny * clamped}px, 0)`;
    });

    function releaseJoystick(e) {
      if (e.pointerId !== input.joyId) return;
      input.joyId = null;
      input.dx = 0; input.dy = 0; input.mag = 0;
      joyBase.classList.remove('active');
      joyKnob.style.transform = 'translate3d(0,0,0)';
    }
    joyZone.addEventListener('pointerup', releaseJoystick);
    joyZone.addEventListener('pointercancel', releaseJoystick);

    window.addEventListener('keydown', (e) => { if (document.querySelector('.fx-scene')) return; keys[e.key.toLowerCase()] = true; });
    window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

    btnSprint.addEventListener('click', () => {
      playerMon.sprinting = !playerMon.sprinting;
      btnSprint.classList.toggle('active', playerMon.sprinting);
      showToast(playerMon.sprinting ? `${playerMon.name} Dash ON ⚡` : 'Normal pace');
    });

    btnCry.addEventListener('click', () => {
      playCry(playerMon.id);
      for (let k = 0; k < 10; k++) {
        const ang = (k / 10) * Math.PI * 2;
        spawnParticle(playerMon.x, playerMon.y - 24, Math.cos(ang) * 48, Math.sin(ang) * 42 - 14, 0.55, 4, playerMon.accent);
      }
    });

    btnBack.addEventListener('click', () => {
      if (inBattle) return;
      saveExploreState();
      transitionTo(sanctuaryScreen, () => {
        if (window.__initHomeSanctuary) window.__initHomeSanctuary();
      });
    });

    // Resize canvas with DPR cap at 2 for crisp 60fps mobile rendering
    let viewW = 390, viewH = 844;
    function resizeExploreCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      canvas.width = Math.round(viewW * dpr);
      canvas.height = Math.round(viewH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      wbFxCanvas.width = Math.round(viewW * dpr);
      wbFxCanvas.height = Math.round(viewH * dpr);
      wbFxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // =========================================================================
    // NATURAL GROUNDED LOCOMOTION SYNC (WEIGHTED GAIT, SMOOTH TURNS & LEAN)
    // =========================================================================
    function syncActorTransform(mon, isPlayer, speed, isDashing, now, dt, effZoom) {
      if (!mon.domEl) return;
      const sx = (mon.x - camera.x) * effZoom + viewW / 2;
      const sy = (mon.y - camera.y) * effZoom + viewH / 2;
      const offscreen = sx < -90 || sx > viewW + 90 || sy < -90 || sy > viewH + 100;
      if (offscreen) {
        mon.domEl.style.display = 'none';
        return;
      }
      mon.domEl.style.display = 'block';

      const sp = SPECIES_DB[mon.id] || SPECIES_DB[25];
      const loco = sp.loco;

      // Smooth horizontal turn (3D-like flip instead of abrupt 1-frame snap)
      const targetFace = mon.facingLeft ? 1 : -1;
      mon.faceScale += (targetFace - mon.faceScale) * Math.min(1, dt * 16);
      // Avoid zero-width invisibility at exact midpoint of turn
      const safeFace = Math.abs(mon.faceScale) < 0.14 ? (mon.faceScale < 0 ? -0.14 : 0.14) : mon.faceScale;

      // Smooth idle-to-walk blend factor (0 = idle, 1 = full stride)
      const normSpd = Math.min(1, speed / (isPlayer ? 150 : 34));
      mon.moveBlend += (normSpd - mon.moveBlend) * Math.min(1, dt * 11);
      const b = mon.moveBlend;

      let offsetX = 0;
      let offsetY = 0;
      let targetLean = 0;
      let targetSkew = 0;
      let scaleX = 1;
      let scaleY = 1;

      const phaseSeed = (typeof mon.uid === 'number' && Number.isFinite(mon.uid)) ? mon.uid : (Number(mon.id) || 0);
      const idleBreath = Math.sin(now * 0.0032 + phaseSeed * 1.7);

      if (loco === 'fly') {
        // Smooth gliding altitude + banking into turns
        const hover = Math.sin(now * 0.0042 + mon.stride * 0.5) * (3.8 - b * 1.2);
        offsetY = -(13 + hover);
        targetLean = (mon.vx || 0) * 0.12 * (mon.facingLeft ? 1 : -1);
        targetLean = Math.max(-10, Math.min(10, targetLean));
        scaleY = 1 + idleBreath * 0.015;
        scaleX = 1 / scaleY;
        mon._altRatio = (13 + hover) / 18;
      } else if (loco === 'crawl') {
        // Authentic inchworm wave: elongate forward, anchor, pull rear up
        const wave = Math.sin(mon.stride);
        scaleX = 1 + (wave * 0.14 * b) + (idleBreath * 0.018 * (1 - b));
        scaleY = 1 - (wave * 0.10 * b) - (idleBreath * 0.018 * (1 - b));
        offsetX = Math.cos(mon.stride) * 2.2 * b * (mon.facingLeft ? -1 : 1);
        offsetY = 0;
      } else {
        // Grounded bipedal/quadruped walking gait:
        // Alternating left/right footfall weight transfer + subtle forward lean + contact squash
        const sinS = Math.sin(mon.stride);
        const cos2S = Math.cos(mon.stride * 2);
        const plantSquash = Math.max(0, -cos2S); // Peaks right when each foot plants

        // Very subtle grounded stride lift (never a pogo hop)
        const stepLift = Math.abs(sinS) * (isDashing ? 2.8 : 1.7) * b;
        offsetY = -stepLift;
        // Slight lateral weight shift per step
        offsetX = sinS * (isDashing ? 1.8 : 1.1) * b;

        // Forward momentum lean + alternating shoulder/hip sway
        const forwardLean = (isDashing ? 5.5 : 3.0) * b * (mon.facingLeft ? -1 : 1);
        const strideSway = sinS * (isDashing ? 5.2 : 3.6) * b;
        targetLean = forwardLean + strideSway;

        // Subtle forward shear during dash/walk makes feet feel planted while torso leads
        targetSkew = (isDashing ? 5.0 : 2.4) * b * (mon.facingLeft ? 1 : -1) + sinS * 1.8 * b;

        // Ground-contact squash on footfall blended with calm idle breathing
        const walkScaleY = 1 - plantSquash * (isDashing ? 0.055 : 0.035) * b;
        const walkScaleX = 1 + plantSquash * (isDashing ? 0.045 : 0.028) * b;
        const idleScaleY = 1 + idleBreath * 0.02 * (1 - b);
        const idleScaleX = 1 / idleScaleY;

        scaleX = walkScaleX * idleScaleX;
        scaleY = walkScaleY * idleScaleY;
      }

      mon.leanDeg += (targetLean - mon.leanDeg) * Math.min(1, dt * 14);
      mon.skewDeg += (targetSkew - mon.skewDeg) * Math.min(1, dt * 14);

      mon.domEl.style.zIndex = String(Math.round(mon.y));
      const zm = effZoom * (mon.sizeMul || 1);
      mon.domEl.style.transform = `translate3d(${(sx + offsetX * effZoom).toFixed(1)}px, ${(sy + offsetY * effZoom).toFixed(1)}px, 0) scale(${(safeFace * scaleX * zm).toFixed(3)}, ${(scaleY * zm).toFixed(3)}) skewX(${mon.skewDeg.toFixed(2)}deg) rotate(${mon.leanDeg.toFixed(2)}deg)`;
    }

    // Draw Detailed, Authentic Overworld Items Directly on the Route 1 Ground
    function drawPokeBallArt(key) {
      const r = 11.5;
      // Clip to sphere
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.clip();

      // Bottom white half with shading
      const botGrad = ctx.createRadialGradient(-3, 4, 1, 0, 4, r);
      botGrad.addColorStop(0, '#ffffff');
      botGrad.addColorStop(1, '#cbd5e1');
      ctx.fillStyle = botGrad;
      ctx.fillRect(-r, 0, r * 2, r);

      // Top half by Ball Type
      if (key === 'pokeball') {
        const g = ctx.createRadialGradient(-4, -5, 1, 0, -2, r);
        g.addColorStop(0, '#ff6b6b');
        g.addColorStop(0.55, '#ef4444');
        g.addColorStop(1, '#991b1b');
        ctx.fillStyle = g;
        ctx.fillRect(-r, -r, r * 2, r);
      } else if (key === 'greatball') {
        const g = ctx.createRadialGradient(-4, -5, 1, 0, -2, r);
        g.addColorStop(0, '#60a5fa');
        g.addColorStop(0.55, '#2563eb');
        g.addColorStop(1, '#1e3a8a');
        ctx.fillStyle = g;
        ctx.fillRect(-r, -r, r * 2, r);
        // Iconic diagonal red Great Ball flaps
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(-r, -3); ctx.lineTo(-4, -r); ctx.lineTo(-1.5, -r); ctx.lineTo(-7.5, -1); ctx.closePath();
        ctx.moveTo(r, -3);  ctx.lineTo(4, -r);  ctx.lineTo(1.5, -r);  ctx.lineTo(7.5, -1);  ctx.closePath();
        ctx.fill();
      } else if (key === 'ultraball') {
        const g = ctx.createRadialGradient(-4, -5, 1, 0, -2, r);
        g.addColorStop(0, '#475569');
        g.addColorStop(0.6, '#1e293b');
        g.addColorStop(1, '#090d18');
        ctx.fillStyle = g;
        ctx.fillRect(-r, -r, r * 2, r);
        // Iconic yellow Ultra Ball 'H' band
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-6, -r); ctx.lineTo(-6, -1);
        ctx.moveTo(6, -r);  ctx.lineTo(6, -1);
        ctx.moveTo(-6, -6.5); ctx.lineTo(6, -6.5);
        ctx.stroke();
      } else if (key === 'masterball') {
        const g = ctx.createRadialGradient(-4, -5, 1, 0, -2, r);
        g.addColorStop(0, '#c084fc');
        g.addColorStop(0.55, '#7e22ce');
        g.addColorStop(1, '#4c1d95');
        ctx.fillStyle = g;
        ctx.fillRect(-r, -r, r * 2, r);
        // Iconic magenta side bumps
        ctx.fillStyle = '#ec4899';
        ctx.beginPath();
        ctx.ellipse(-7.5, -5.5, 4.2, 3.2, -0.45, 0, Math.PI * 2);
        ctx.ellipse(7.5, -5.5, 4.2, 3.2, 0.45, 0, Math.PI * 2);
        ctx.fill();
        // Crisp white 'M'
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 7.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('M', 0, -5.2);
      }

      // Center black band
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-r, -1.7, r * 2, 3.4);

      // Gloss highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.beginPath();
      ctx.ellipse(-4, -5.5, 3.2, 1.8, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Outer outline
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      // Center latch button
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.arc(0, 0, 3.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = key === 'masterball' ? '#f5d0fe' : '#e2e8f0';
      ctx.beginPath();
      ctx.arc(0, 0, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawGoldCoinsArt(now) {
      // Three gleaming gold coins resting naturally on the ground
      const coins = [
        { x: -6, y: 2,  rx: 6.2, ry: 3.4 },
        { x: 6,  y: 3,  rx: 6.0, ry: 3.3 },
        { x: 0,  y: -2, rx: 6.6, ry: 3.7 }
      ];
      coins.forEach((c, idx) => {
        // Coin edge thickness
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.ellipse(c.x, c.y + 2.2, c.rx, c.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        // Coin face
        const g = ctx.createLinearGradient(c.x - c.rx, c.y - c.ry, c.x + c.rx, c.y + c.ry);
        g.addColorStop(0, '#fef08a');
        g.addColorStop(0.5, '#facc15');
        g.addColorStop(1, '#d97706');
        ctx.fillStyle = g;
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Inner stamped rim
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, c.rx * 0.65, c.ry * 0.6, 0, 0, Math.PI * 2);
        ctx.stroke();
      });
      // Animated golden glint star
      const glint = Math.max(0, Math.sin(now * 0.007));
      if (glint > 0.35) {
        ctx.fillStyle = `rgba(255, 255, 255, ${glint.toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(2, -9); ctx.lineTo(3.2, -5.5); ctx.lineTo(6.5, -4.3); ctx.lineTo(3.2, -3.1);
        ctx.lineTo(2, 0.3); ctx.lineTo(0.8, -3.1); ctx.lineTo(-2.5, -4.3); ctx.lineTo(0.8, -5.5);
        ctx.closePath();
        ctx.fill();
      }
    }

    function drawBerryArt(key) {
      if (key === 'oran') {
        // Plump blue Oran Berry with green leaf
        const g = ctx.createRadialGradient(-3, -3, 1.5, 0, 0, 10.5);
        g.addColorStop(0, '#7dd3fc');
        g.addColorStop(0.55, '#2563eb');
        g.addColorStop(1, '#1e3a8a');
        ctx.fillStyle = g;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(0, 1, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Pale speckles
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.arc(-3.5, -2.5, 1.8, 0, Math.PI * 2);
        ctx.arc(3.5, 3, 1.2, 0, Math.PI * 2);
        ctx.fill();
        // Green leaf crown
        ctx.fillStyle = '#22c55e';
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(-4, -8.5, 5, 2.5, -0.4, 0, Math.PI * 2);
        ctx.ellipse(4, -8.5, 5, 2.5, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        // Clustered pink/red Razz Berry with green calyx
        const drupelets = [
          [0, 5], [-4.5, 3], [4.5, 3], [-5.5, -1.5], [0, -1], [5.5, -1.5], [-3, -5], [3, -5]
        ];
        drupelets.forEach(([dx, dy]) => {
          const g = ctx.createRadialGradient(dx - 1, dy - 1, 0.5, dx, dy, 4.2);
          g.addColorStop(0, '#fbcfe8');
          g.addColorStop(0.5, '#ec4899');
          g.addColorStop(1, '#9d174d');
          ctx.fillStyle = g;
          ctx.strokeStyle = '#500724';
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.arc(dx, dy, 3.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
        // Green leaf cap
        ctx.fillStyle = '#4ade80';
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(-4, -8.5, 4.8, 2.3, -0.35, 0, Math.PI * 2);
        ctx.ellipse(4, -8.5, 4.8, 2.3, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    function drawPotionArt(key) {
      const isSuper = key === 'superpotion';
      const bodyColor = isSuper ? '#e11d48' : '#7c3aed';
      const bodyLight = isSuper ? '#fb7185' : '#a78bfa';
      const capColor = isSuper ? '#fde047' : '#facc15';

      // Spray bottle body
      const g = ctx.createLinearGradient(-8, -4, 8, 10);
      g.addColorStop(0, bodyLight);
      g.addColorStop(0.55, bodyColor);
      g.addColorStop(1, '#312e81');
      ctx.fillStyle = g;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-7.5, -3, 15, 14, 4.5);
      ctx.fill();
      ctx.stroke();

      // White label stripe
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-6, 1.5, 12, 4.5);
      ctx.fillStyle = isSuper ? '#be123c' : '#6d28d9';
      ctx.fillRect(-3.5, 3, 7, 1.5);

      // Bottle neck & spray nozzle
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.2;
      ctx.fillRect(-3, -7.5, 6, 4.5);
      ctx.strokeRect(-3, -7.5, 6, 4.5);

      ctx.fillStyle = capColor;
      ctx.beginPath();
      ctx.roundRect(-4.5, -11.5, 11.5, 4.5, 2);
      ctx.fill();
      ctx.stroke();
    }

    
    function drawEggArt(key, now, phase) {
      const palettes = {
        egg_meadow:  { shell: '#f7fee7', shade: '#bef264', spot: '#16a34a', rim: '#14532d', glow: '#4ade80' },
        egg_ember:   { shell: '#fff7ed', shade: '#fdba74', spot: '#ea580c', rim: '#7c2d12', glow: '#f97316' },
        egg_tide:    { shell: '#f0f9ff', shade: '#7dd3fc', spot: '#0284c7', rim: '#0c4a6e', glow: '#38bdf8' },
        egg_spark:   { shell: '#fefce8', shade: '#fde047', spot: '#ca8a04', rim: '#713f12', glow: '#facc15' },
        egg_mystery: { shell: '#faf5ff', shade: '#d8b4fe', spot: '#9333ea', rim: '#3b0764', glow: '#c084fc' }
      };
      const pal = palettes[key] || palettes.egg_meadow;
      const rock = Math.sin(now * 0.006 + (phase || 0)) * 0.14;

      ctx.save();
      ctx.rotate(rock);

      ctx.save();
      ctx.globalAlpha = 0.42 + Math.sin(now * 0.007 + (phase || 0)) * 0.16;
      const aura = ctx.createRadialGradient(0, -4, 2, 0, -4, 18);
      aura.addColorStop(0, pal.glow);
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -4, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const grad = ctx.createRadialGradient(-3.5, -8, 1.5, 0, -3, 14);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.55, pal.shell);
      grad.addColorStop(1, pal.shade);

      ctx.fillStyle = grad;
      ctx.strokeStyle = pal.rim;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -14.5);
      ctx.bezierCurveTo(7.5, -14, 10.5, -4, 9.2, 2.5);
      ctx.bezierCurveTo(8.2, 7.5, 4.5, 9.2, 0, 9.2);
      ctx.bezierCurveTo(-4.5, 9.2, -8.2, 7.5, -9.2, 2.5);
      ctx.bezierCurveTo(-10.5, -4, -7.5, -14, 0, -14.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = pal.spot;
      ctx.beginPath(); ctx.ellipse(-3.6, -2.5, 2.6, 3.2, -0.35, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(4.1, 1.2, 2.8, 2.4, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(1.4, -7.8, 2.0, 1.6, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-2.2, 5.0, 2.1, 1.5, -0.2, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.beginPath();
      ctx.ellipse(-3.2, -8.8, 1.6, 3.0, -0.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    function drawOverworldItem(item, now) {
      const def = ITEM_DEFS[item.key];
      const pulse = 1 + Math.sin(now * 0.0055 + item.phase) * 0.14;
      const isBall = item.key.endsWith('ball');
      const isCoin = item.key === 'coins';
      const isBerry = item.key === 'oran' || item.key === 'razz';

      ctx.save();
      ctx.translate(item.x, item.y);

      // Subtle rarity shimmer ring on the ground (stronger for Ultra/Master Ball)
      if (def.rarity !== 'common' || isCoin) {
        const rad = def.rarity === 'mythic' ? 23 : def.rarity === 'rare' ? 19 : 14;
        const grd = ctx.createRadialGradient(0, 1, 2, 0, 1, rad * pulse);
        grd.addColorStop(0, def.glow);
        grd.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = def.rarity === 'mythic' ? 0.65 : def.rarity === 'rare' ? 0.42 : 0.24;
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.ellipse(0, 2, rad * pulse, rad * 0.55 * pulse, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Grounded contact shadow directly beneath the item
      ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
      ctx.beginPath();
      ctx.ellipse(0, isCoin ? 4.5 : 3.5, isCoin ? 13 : 10.5, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Render the actual item resting on the floor (gentle breath/wobble for Eggs & mythic items)
      const isEgg = !!(def && def.isEgg);
      const gentleLift = (def.rarity === 'mythic' || isEgg) ? Math.sin(now * 0.0055 + item.phase) * 2.8 : 0;
      ctx.translate(0, (isCoin ? 0 : -7) + gentleLift);

      if (isEgg) drawEggArt(item.key, now, item.phase);
      else if (isBall) drawPokeBallArt(item.key);
      else if (isCoin) drawGoldCoinsArt(now);
      else if (isBerry) drawBerryArt(item.key);
      else drawPotionArt(item.key);

      ctx.restore();
    }

    // =========================================================================
    // FULL-BLEED WILD BATTLE SYSTEM (AUTHENTIC GEN III+ DAMAGE, SPEED, EVs & BALL TIERS)
    // =========================================================================
    let wbParticles = [];
    let wbFxRaf = null;

    function spawnWbParticles(x, y, color, count = 24) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 2 + Math.random() * 6;
        wbParticles.push({
          x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 1.5,
          life: 1, decay: 0.025 + Math.random() * 0.02, r: 3 + Math.random() * 4, color
        });
      }
      if (!wbFxRaf) runWbFx();
    }

    let wbFxList = [];
    function drawWbParticle(p) {
      const c = wbFxCtx;
      c.globalAlpha = Math.max(0, Math.min(1, p.life));
      c.fillStyle = p.color;
      switch (p.kind) {
        case 'ember':
          c.shadowColor = p.color; c.shadowBlur = 12;
          c.beginPath(); c.arc(p.x, p.y, Math.max(1, p.r * Math.max(0.3, p.life)), 0, 6.283); c.fill();
          c.shadowBlur = 0; break;
        case 'leaf':
          c.save(); c.translate(p.x, p.y); c.rotate(p.rot || 0);
          c.beginPath(); c.ellipse(0, 0, p.r * 1.9, p.r * 0.8, 0, 0, 6.283); c.fill();
          c.strokeStyle = 'rgba(0,60,20,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-p.r * 1.7, 0); c.lineTo(p.r * 1.7, 0); c.stroke();
          c.restore(); break;
        case 'shard':
          c.save(); c.translate(p.x, p.y); c.rotate(p.rot || 0);
          c.beginPath(); c.moveTo(0, -p.r * 1.8); c.lineTo(p.r * 0.7, 0); c.lineTo(0, p.r * 1.8); c.lineTo(-p.r * 0.7, 0); c.closePath(); c.fill();
          c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1; c.stroke(); c.restore(); break;
        case 'rock':
          c.save(); c.translate(p.x, p.y); c.rotate(p.rot || 0);
          c.fillRect(-p.r, -p.r, p.r * 2, p.r * 2);
          c.strokeStyle = 'rgba(40,20,5,.8)'; c.lineWidth = 2; c.strokeRect(-p.r, -p.r, p.r * 2, p.r * 2); c.restore(); break;
        case 'wisp': {
          const rr = p.r * (2.2 - p.life);
          const gr = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, rr);
          gr.addColorStop(0, p.color); gr.addColorStop(1, 'rgba(0,0,0,0)');
          c.globalAlpha = Math.max(0, p.life * 0.55); c.fillStyle = gr;
          c.beginPath(); c.arc(p.x, p.y, rr, 0, 6.283); c.fill(); break; }
        case 'star':
          c.save(); c.translate(p.x, p.y); c.rotate(p.rot || 0);
          c.beginPath();
          for (let k = 0; k < 8; k++) { const rr = k % 2 ? p.r * 0.35 : p.r * 1.5; const a = (k / 8) * 6.283; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
          c.closePath(); c.fill(); c.restore(); break;
        case 'drop':
          c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.283); c.fill();
          c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.35, 0, 6.283); c.fill(); break;
        default:
          c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.283); c.fill();
      }
    }
    function drawWbEffect(e) {
      const c = wbFxCtx; const t = 1 - e.life;
      c.save(); c.globalAlpha = Math.max(0, Math.min(1, e.life * (e.alpha || 1)));
      if (e.type === 'ring') {
        c.strokeStyle = e.color; c.lineWidth = Math.max(0.5, e.lw * e.life);
        c.beginPath(); c.arc(e.x, e.y, e.r0 + (e.r1 - e.r0) * t, 0, 6.283); c.stroke();
      } else if (e.type === 'bolt') {
        c.lineJoin = 'round'; c.lineCap = 'round';
        c.strokeStyle = e.color; c.shadowColor = e.color; c.shadowBlur = 20; c.lineWidth = 8; c.globalAlpha *= 0.45;
        c.beginPath(); e.pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke();
        c.globalAlpha = Math.max(0, e.life); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.shadowBlur = 8;
        c.beginPath(); e.pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke();
      } else if (e.type === 'slash') {
        const k = Math.min(1, t * 3.2);
        c.lineCap = 'round'; c.strokeStyle = '#ffffff'; c.shadowColor = e.color; c.shadowBlur = 16; c.lineWidth = Math.max(0.5, e.lw * e.life);
        c.beginPath(); c.moveTo(e.x1, e.y1); c.lineTo(e.x1 + (e.x2 - e.x1) * k, e.y1 + (e.y2 - e.y1) * k); c.stroke();
        c.strokeStyle = e.color; c.globalAlpha *= 0.5; c.lineWidth = Math.max(0.5, e.lw * 2 * e.life); c.stroke();
      } else if (e.type === 'glow') {
        const rr = e.r * (1 + t * 0.35);
        const gr = c.createRadialGradient(e.x, e.y, 0, e.x, e.y, rr);
        gr.addColorStop(0, e.color); gr.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = gr; c.beginPath(); c.arc(e.x, e.y, rr, 0, 6.283); c.fill();
      }
      c.restore();
    }

    function runWbFx() {
      wbFxCtx.clearRect(0, 0, viewW, viewH);
      for (let i = wbParticles.length - 1; i >= 0; i--) {
        const p = wbParticles[i];
        p.x += p.vx; p.y += p.vy; p.vy += (p.g !== undefined ? p.g : 0.12); p.life -= p.decay;
        if (p.vr) p.rot = (p.rot || 0) + p.vr;
        if (p.drag) { p.vx *= p.drag; p.vy *= p.drag; }
        if (p.life <= 0) { wbParticles.splice(i, 1); continue; }
        drawWbParticle(p);
      }
      for (let i = wbFxList.length - 1; i >= 0; i--) {
        const e = wbFxList[i];
        e.life -= e.decay;
        if (e.life <= 0) { wbFxList.splice(i, 1); continue; }
        drawWbEffect(e);
      }
      wbFxCtx.globalAlpha = 1;
      if ((wbParticles.length > 0 || wbFxList.length > 0) && inBattle) {
        wbFxRaf = requestAnimationFrame(runWbFx);
      } else {
        wbFxRaf = null;
      }
    }

    // =========================================================================
    // V15 AUTHENTIC 18-TYPE CHART, 4-MOVE TACTICAL KITS & KANTO PC STORAGE BOX
    // =========================================================================
    const TYPE_COLORS = {
      Normal: '#94a3b8', Fire: '#f97316', Water: '#3b82f6', Grass: '#22c55e',
      Electric: '#eab308', Ice: '#38bdf8', Fighting: '#dc2626', Poison: '#a855f7',
      Ground: '#ca8a04', Flying: '#818cf8', Psychic: '#ec4899', Bug: '#84cc16',
      Rock: '#b45309', Ghost: '#6366f1', Dragon: '#4f46e5', Dark: '#475569',
      Steel: '#64748b', Fairy: '#f472b6'
    };

    const SPECIES_TYPES = {
      1: ['Grass', 'Poison'],
      2: ['Grass', 'Poison'],
      3: ['Grass', 'Poison'],
      4: ['Fire'],
      5: ['Fire'],
      6: ['Fire', 'Flying'],
      7: ['Water'],
      8: ['Water'],
      9: ['Water'],
      10: ['Bug'],
      11: ['Bug'],
      12: ['Bug', 'Flying'],
      13: ['Bug', 'Poison'],
      14: ['Bug', 'Poison'],
      15: ['Bug', 'Poison'],
      16: ['Normal', 'Flying'],
      17: ['Normal', 'Flying'],
      18: ['Normal', 'Flying'],
      19: ['Normal'],
      20: ['Normal'],
      21: ['Normal', 'Flying'],
      22: ['Normal', 'Flying'],
      23: ['Poison'],
      24: ['Poison'],
      25: ['Electric'],
      26: ['Electric'],
      27: ['Ground'],
      28: ['Ground'],
      29: ['Poison'],
      30: ['Poison'],
      31: ['Poison', 'Ground'],
      32: ['Poison'],
      33: ['Poison'],
      34: ['Poison', 'Ground'],
      35: ['Fairy'],
      36: ['Fairy'],
      37: ['Fire'],
      38: ['Fire'],
      39: ['Normal', 'Fairy'],
      40: ['Normal', 'Fairy'],
      41: ['Poison', 'Flying'],
      42: ['Poison', 'Flying'],
      43: ['Grass', 'Poison'],
      44: ['Grass', 'Poison'],
      45: ['Grass', 'Poison'],
      46: ['Bug', 'Grass'],
      47: ['Bug', 'Grass'],
      48: ['Bug', 'Poison'],
      49: ['Bug', 'Poison'],
      50: ['Ground'],
      51: ['Ground'],
      52: ['Normal'],
      53: ['Normal'],
      54: ['Water'],
      55: ['Water'],
      56: ['Fighting'],
      57: ['Fighting'],
      58: ['Fire'],
      59: ['Fire'],
      60: ['Water'],
      61: ['Water'],
      62: ['Water', 'Fighting'],
      63: ['Psychic'],
      64: ['Psychic'],
      65: ['Psychic'],
      66: ['Fighting'],
      67: ['Fighting'],
      68: ['Fighting'],
      69: ['Grass', 'Poison'],
      70: ['Grass', 'Poison'],
      71: ['Grass', 'Poison'],
      72: ['Water', 'Poison'],
      73: ['Water', 'Poison'],
      74: ['Rock', 'Ground'],
      75: ['Rock', 'Ground'],
      76: ['Rock', 'Ground'],
      77: ['Fire'],
      78: ['Fire'],
      79: ['Water', 'Psychic'],
      80: ['Water', 'Psychic'],
      81: ['Electric', 'Steel'],
      82: ['Electric', 'Steel'],
      83: ['Normal', 'Flying'],
      84: ['Normal', 'Flying'],
      85: ['Normal', 'Flying'],
      86: ['Water'],
      87: ['Water', 'Ice'],
      88: ['Poison'],
      89: ['Poison'],
      90: ['Water'],
      91: ['Water', 'Ice'],
      92: ['Ghost', 'Poison'],
      93: ['Ghost', 'Poison'],
      94: ['Ghost', 'Poison'],
      95: ['Rock', 'Ground'],
      96: ['Psychic'],
      97: ['Psychic'],
      98: ['Water'],
      99: ['Water'],
      100: ['Electric'],
      101: ['Electric'],
      102: ['Grass', 'Psychic'],
      103: ['Grass', 'Psychic'],
      104: ['Ground'],
      105: ['Ground'],
      106: ['Fighting'],
      107: ['Fighting'],
      108: ['Normal'],
      109: ['Poison'],
      110: ['Poison'],
      111: ['Ground', 'Rock'],
      112: ['Ground', 'Rock'],
      113: ['Normal'],
      114: ['Grass'],
      115: ['Normal'],
      116: ['Water'],
      117: ['Water'],
      118: ['Water'],
      119: ['Water'],
      120: ['Water'],
      121: ['Water', 'Psychic'],
      122: ['Psychic', 'Fairy'],
      123: ['Bug', 'Flying'],
      124: ['Ice', 'Psychic'],
      125: ['Electric'],
      126: ['Fire'],
      127: ['Bug'],
      128: ['Normal'],
      129: ['Water'],
      130: ['Water', 'Flying'],
      131: ['Water', 'Ice'],
      132: ['Normal'],
      133: ['Normal'],
      134: ['Water'],
      135: ['Electric'],
      136: ['Fire'],
      137: ['Normal'],
      138: ['Rock', 'Water'],
      139: ['Rock', 'Water'],
      140: ['Rock', 'Water'],
      141: ['Rock', 'Water'],
      142: ['Rock', 'Flying'],
      143: ['Normal'],
      144: ['Ice', 'Flying'],
      145: ['Electric', 'Flying'],
      146: ['Fire', 'Flying'],
      147: ['Dragon'],
      148: ['Dragon'],
      149: ['Dragon', 'Flying'],
      150: ['Psychic'],
      151: ['Psychic'],
    };

    const TYPE_CHART = {
      Normal:   { Rock: 0.5, Ghost: 0, Steel: 0.5 },
      Fire:     { Fire: 0.5, Water: 0.5, Grass: 2, Ice: 2, Bug: 2, Rock: 0.5, Dragon: 0.5, Steel: 2 },
      Water:    { Fire: 2, Water: 0.5, Grass: 0.5, Ground: 2, Rock: 2, Dragon: 0.5 },
      Electric: { Water: 2, Electric: 0.5, Grass: 0.5, Ground: 0, Flying: 2, Dragon: 0.5 },
      Grass:    { Fire: 0.5, Water: 2, Grass: 0.5, Poison: 0.5, Ground: 2, Flying: 0.5, Bug: 0.5, Rock: 2, Dragon: 0.5, Steel: 0.5 },
      Ice:      { Fire: 0.5, Water: 0.5, Grass: 2, Ice: 0.5, Ground: 2, Flying: 2, Dragon: 2, Steel: 0.5 },
      Fighting: { Normal: 2, Ice: 2, Poison: 0.5, Flying: 0.5, Psychic: 0.5, Bug: 0.5, Rock: 2, Ghost: 0, Dark: 2, Steel: 2, Fairy: 0.5 },
      Poison:   { Grass: 2, Poison: 0.5, Ground: 0.5, Rock: 0.5, Ghost: 0.5, Steel: 0, Fairy: 2 },
      Ground:   { Fire: 2, Electric: 2, Grass: 0.5, Poison: 2, Flying: 0, Bug: 0.5, Rock: 2, Steel: 2 },
      Flying:   { Electric: 0.5, Grass: 2, Fighting: 2, Bug: 2, Rock: 0.5, Steel: 0.5 },
      Psychic:  { Fighting: 2, Poison: 2, Psychic: 0.5, Dark: 0, Steel: 0.5 },
      Bug:      { Fire: 0.5, Grass: 2, Fighting: 0.5, Poison: 0.5, Flying: 0.5, Psychic: 2, Ghost: 0.5, Dark: 2, Steel: 0.5, Fairy: 0.5 },
      Rock:     { Fire: 2, Ice: 2, Fighting: 0.5, Ground: 0.5, Flying: 2, Bug: 2, Steel: 0.5 },
      Ghost:    { Normal: 0, Psychic: 2, Ghost: 2, Dark: 0.5 },
      Dragon:   { Dragon: 2, Steel: 0.5, Fairy: 0 },
      Dark:     { Fighting: 0.5, Psychic: 2, Ghost: 2, Dark: 0.5, Fairy: 0.5 },
      Steel:    { Fire: 0.5, Water: 0.5, Electric: 0.5, Ice: 2, Rock: 2, Steel: 0.5, Fairy: 2 },
      Fairy:    { Fire: 0.5, Fighting: 2, Poison: 0.5, Dragon: 2, Dark: 2, Steel: 0.5 }
    };

    function getSpeciesTypes(id) {
      return SPECIES_TYPES[id] || ['Normal'];
    }

    function getTypeEffectiveness(moveType, defTypes) {
      const row = TYPE_CHART[moveType] || {};
      let mult = 1;
      (defTypes || ['Normal']).forEach(dt => {
        if (row[dt] !== undefined) mult *= row[dt];
      });
      return mult;
    }

    const TYPE_MOVE_TEMPLATES = {
      Grass:    [
        { name: 'Vine Whip',    type: 'Grass',   cat: 'special',  power: 52, icon: '🌿', vfx: 'beam' },
        { name: 'Razor Leaf',   type: 'Grass',   cat: 'physical', power: 68, icon: '🍃', critBonus: 0.25, vfx: 'slash' },
        { name: 'Sleep Powder', type: 'Grass',   cat: 'status',   power: 0,  icon: '💤', status: 'SLP', acc: 0.80, vfx: 'ring' },
        { name: 'Solar Beam',   type: 'Grass',   cat: 'special',  power: 88, icon: '☀️', vfx: 'burst' }
      ],
      Fire:     [
        { name: 'Ember',        type: 'Fire',    cat: 'special',  power: 50, icon: '🔥', statusChance: 0.20, status: 'BRN', vfx: 'beam' },
        { name: 'Flame Wheel',  type: 'Fire',    cat: 'physical', power: 66, icon: '☄️', vfx: 'slash' },
        { name: 'Will-O-Wisp',  type: 'Fire',    cat: 'status',   power: 0,  icon: '🕯️', status: 'BRN', acc: 0.85, vfx: 'ring' },
        { name: 'Flamethrower', type: 'Fire',    cat: 'special',  power: 86, icon: '💥', statusChance: 0.15, status: 'BRN', vfx: 'burst' }
      ],
      Water:    [
        { name: 'Water Gun',    type: 'Water',   cat: 'special',  power: 50, icon: '💧', vfx: 'beam' },
        { name: 'Aqua Jet',     type: 'Water',   cat: 'physical', power: 52, icon: '🌊', priority: true, vfx: 'slash' },
        { name: 'Withdraw',     type: 'Water',   cat: 'buff',     power: 0,  icon: '🛡️', buff: 'def', vfx: 'ring' },
        { name: 'Hydro Pulse',  type: 'Water',   cat: 'special',  power: 84, icon: '🌀', vfx: 'burst' }
      ],
      Electric: [
        { name: 'Thunder Shock',type: 'Electric',cat: 'special',  power: 52, icon: '⚡', statusChance: 0.20, status: 'PAR', vfx: 'beam' },
        { name: 'Quick Attack', type: 'Normal',  cat: 'physical', power: 48, icon: '💨', priority: true, vfx: 'slash' },
        { name: 'Thunder Wave', type: 'Electric',cat: 'status',   power: 0,  icon: '⚡', status: 'PAR', acc: 0.90, vfx: 'ring' },
        { name: 'Thunderbolt',  type: 'Electric',cat: 'special',  power: 88, icon: '🌩️', statusChance: 0.15, status: 'PAR', vfx: 'burst' }
      ],
      Psychic:  [
        { name: 'Confusion',    type: 'Psychic', cat: 'special',  power: 54, icon: '🔮', vfx: 'beam' },
        { name: 'Psybeam',      type: 'Psychic', cat: 'special',  power: 68, icon: '✨', statusChance: 0.15, status: 'CNF', vfx: 'beam' },
        { name: 'Calm Mind',    type: 'Psychic', cat: 'buff',     power: 0,  icon: '🧘', buff: 'atk', vfx: 'ring' },
        { name: 'Psychic',      type: 'Psychic', cat: 'special',  power: 88, icon: '🧠', vfx: 'burst' }
      ],
      Flying:   [
        { name: 'Gust',         type: 'Flying',  cat: 'special',  power: 48, icon: '🌪️', vfx: 'beam' },
        { name: 'Quick Attack', type: 'Normal',  cat: 'physical', power: 46, icon: '💨', priority: true, vfx: 'slash' },
        { name: 'Feather Dance',type: 'Flying',  cat: 'buff',     power: 0,  icon: '🪶', buff: 'def', vfx: 'ring' },
        { name: 'Aerial Ace',   type: 'Flying',  cat: 'physical', power: 78, icon: '🦅', critBonus: 0.2, vfx: 'slash' }
      ],
      Poison:   [
        { name: 'Poison Sting', type: 'Poison',  cat: 'physical', power: 46, icon: '☠️', statusChance: 0.30, status: 'PSN', vfx: 'beam' },
        { name: 'Bite',         type: 'Dark',    cat: 'physical', power: 60, icon: '🦷', vfx: 'slash' },
        { name: 'Toxic Spore',  type: 'Poison',  cat: 'status',   power: 0,  icon: '🧪', status: 'PSN', acc: 0.88, vfx: 'ring' },
        { name: 'Sludge Bomb',  type: 'Poison',  cat: 'special',  power: 82, icon: '💜', statusChance: 0.20, status: 'PSN', vfx: 'burst' }
      ],
      Ground:   [
        { name: 'Mud Shot',     type: 'Ground',  cat: 'special',  power: 52, icon: '🪨', vfx: 'beam' },
        { name: 'Slash',        type: 'Normal',  cat: 'physical', power: 64, icon: '⚔️', critBonus: 0.25, vfx: 'slash' },
        { name: 'Sand Armor',   type: 'Ground',  cat: 'buff',     power: 0,  icon: '🛡️', buff: 'def', vfx: 'ring' },
        { name: 'Earthquake',   type: 'Ground',  cat: 'physical', power: 88, icon: '🌋', vfx: 'burst' }
      ],
      Ice: [
        { name: 'Ice Shard',    type: 'Ice',     cat: 'physical', power: 40, icon: '🧊', priority: true, vfx: 'slash' },
        { name: 'Icy Wind',     type: 'Ice',     cat: 'special',  power: 55, icon: '❄️', vfx: 'wave' },
        { name: 'Harden',       type: 'Normal',  cat: 'buff',     power: 0,  icon: '🛡️', buff: 'def', vfx: 'ring' },
        { name: 'Ice Beam',     type: 'Ice',     cat: 'special',  power: 90, icon: '🧊', statusChance: 0.10, status: 'FRZ', vfx: 'beam' }
      ],
      Ghost: [
        { name: 'Lick',         type: 'Ghost',   cat: 'physical', power: 30, icon: '👅', vfx: 'slash' },
        { name: 'Shadow Claw',  type: 'Ghost',   cat: 'physical', power: 70, icon: '👻', critBonus: 0.2, vfx: 'slash' },
        { name: 'Agility',      type: 'Psychic', cat: 'buff',     power: 0,  icon: '💨', buff: 'atk', vfx: 'ring' },
        { name: 'Shadow Ball',  type: 'Ghost',   cat: 'special',  power: 80, icon: '🌑', vfx: 'burst' }
      ],
      Rock: [
        { name: 'Rock Throw',   type: 'Rock',    cat: 'physical', power: 50, icon: '🪨', vfx: 'burst' },
        { name: 'Rock Slide',   type: 'Rock',    cat: 'physical', power: 75, icon: '⛰️', vfx: 'burst' },
        { name: 'Harden',       type: 'Normal',  cat: 'buff',     power: 0,  icon: '🛡️', buff: 'def', vfx: 'ring' },
        { name: 'Stone Edge',   type: 'Rock',    cat: 'physical', power: 100,icon: '💎', critBonus: 0.2, vfx: 'burst' }
      ],
      Fighting: [
        { name: 'Karate Chop',  type: 'Fighting',cat: 'physical', power: 56, icon: '🥊', critBonus: 0.25, vfx: 'slash' },
        { name: 'Mach Punch',   type: 'Fighting',cat: 'physical', power: 48, icon: '👊', priority: true, vfx: 'slash' },
        { name: 'Bulk Up',      type: 'Fighting',cat: 'buff',     power: 0,  icon: '💪', buff: 'atk', vfx: 'ring' },
        { name: 'Cross Chop',   type: 'Fighting',cat: 'physical', power: 86, icon: '💥', critBonus: 0.2, vfx: 'burst' }
      ],
      Bug:      [
        { name: 'Bug Bite',     type: 'Bug',     cat: 'physical', power: 54, icon: '🐛', vfx: 'slash' },
        { name: 'Quick Attack', type: 'Normal',  cat: 'physical', power: 46, icon: '💨', priority: true, vfx: 'slash' },
        { name: 'Swords Dance', type: 'Normal',  cat: 'buff',     power: 0,  icon: '⚔️', buff: 'atk', vfx: 'ring' },
        { name: 'X-Scissor',    type: 'Bug',     cat: 'physical', power: 82, icon: '✂️', critBonus: 0.2, vfx: 'slash' }
      ],
      Fairy:    [
        { name: 'Fairy Wind',   type: 'Fairy',   cat: 'special',  power: 50, icon: '✨', vfx: 'beam' },
        { name: 'Swift',        type: 'Normal',  cat: 'special',  power: 60, icon: '⭐', vfx: 'beam' },
        { name: 'Sing',         type: 'Normal',  cat: 'status',   power: 0,  icon: '🎵', status: 'SLP', acc: 0.78, vfx: 'ring' },
        { name: 'Moonblast',    type: 'Fairy',   cat: 'special',  power: 86, icon: '🌙', vfx: 'burst' }
      ],
      Dragon:   [
        { name: 'Dragon Breath',type: 'Dragon',  cat: 'special',  power: 60, icon: '🐉', statusChance: 0.25, status: 'PAR', vfx: 'beam' },
        { name: 'Aqua Tail',    type: 'Water',   cat: 'physical', power: 68, icon: '🌊', vfx: 'slash' },
        { name: 'Dragon Dance', type: 'Dragon',  cat: 'buff',     power: 0,  icon: '🔥', buff: 'atk', vfx: 'ring' },
        { name: 'Dragon Rush',  type: 'Dragon',  cat: 'physical', power: 90, icon: '☄️', vfx: 'burst' }
      ],
      Normal:   [
        { name: 'Tackle',       type: 'Normal',  cat: 'physical', power: 48, icon: '💥', vfx: 'slash' },
        { name: 'Quick Attack', type: 'Normal',  cat: 'physical', power: 46, icon: '💨', priority: true, vfx: 'slash' },
        { name: 'Focus Energy', type: 'Normal',  cat: 'buff',     power: 0,  icon: '🔥', buff: 'atk', vfx: 'ring' },
        { name: 'Hyper Fang',   type: 'Normal',  cat: 'physical', power: 80, icon: '🦷', critBonus: 0.2, vfx: 'burst' }
      ]
    };

    function getMovesetForSpecies(id) {
      const types = getSpeciesTypes(id);
      const primary = types[0] || 'Normal';
      const secondary = types[1];
      const baseKit = TYPE_MOVE_TEMPLATES[primary] || TYPE_MOVE_TEMPLATES.Normal;
      const kit = baseKit.map(m => ({ ...m }));
      if (secondary && TYPE_MOVE_TEMPLATES[secondary]) {
        // Give dual-type Pokémon a coverage move from their second type in slot 1
        kit[1] = { ...TYPE_MOVE_TEMPLATES[secondary][0] };
      }
      return kit;
    }

    // =========================================================================
    // PC POKÉMON STORAGE SYSTEM (AUTO-SORTED BY POKÉDEX NUMBER #001 -> #151)
    // =========================================================================
    
    // =========================================================================
    // V22 AUTHENTIC LEVEL-UP LEARNSET ENGINE & 4-MOVE LEARNING SYSTEM
    // =========================================================================
    const LEVEL_LEARNSETS_BY_TYPE = {
      Fire: [
        { lv: 1,  move: { name: 'Scratch',      type: 'Normal',   cat: 'physical', power: 40, icon: '🐾', vfx: 'slash' } },
        { lv: 1,  move: { name: 'Growl',        type: 'Normal',   cat: 'buff',     power: 0,  icon: '🛡️', buff: 'def', vfx: 'ring' } },
        { lv: 5,  move: { name: 'Ember',        type: 'Fire',     cat: 'special',  power: 45, icon: '🔥', statusChance: 0.15, status: 'BRN', vfx: 'beam' } },
        { lv: 10, move: { name: 'Smokescreen',  type: 'Normal',   cat: 'buff',     power: 0,  icon: '💨', buff: 'def', vfx: 'ring' } },
        { lv: 14, move: { name: 'Flame Wheel',  type: 'Fire',     cat: 'physical', power: 62, icon: '🔥', statusChance: 0.15, status: 'BRN', vfx: 'slash' } },
        { lv: 19, move: { name: 'Fire Fang',    type: 'Fire',     cat: 'physical', power: 68, icon: '🦷', statusChance: 0.2,  status: 'BRN', vfx: 'slash' } },
        { lv: 25, move: { name: 'Will-O-Wisp',  type: 'Fire',     cat: 'status',   power: 0,  icon: '👻', status: 'BRN', acc: 0.85, vfx: 'ring' } },
        { lv: 30, move: { name: 'Flamethrower', type: 'Fire',     cat: 'special',  power: 88, icon: '🌋', statusChance: 0.2,  status: 'BRN', vfx: 'burst' } },
        { lv: 38, move: { name: 'Fire Blast',   type: 'Fire',     cat: 'special',  power: 105,icon: '☄️', statusChance: 0.25, status: 'BRN', vfx: 'burst' } }
      ],
      Water: [
        { lv: 1,  move: { name: 'Tackle',       type: 'Normal',   cat: 'physical', power: 40, icon: '💥', vfx: 'slash' } },
        { lv: 1,  move: { name: 'Tail Whip',    type: 'Normal',   cat: 'buff',     power: 0,  icon: '⚡', buff: 'atk', vfx: 'ring' } },
        { lv: 5,  move: { name: 'Water Gun',    type: 'Water',    cat: 'special',  power: 45, icon: '💧', vfx: 'beam' } },
        { lv: 10, move: { name: 'Withdraw',     type: 'Water',    cat: 'buff',     power: 0,  icon: '🛡️', buff: 'def', vfx: 'ring' } },
        { lv: 14, move: { name: 'Aqua Jet',     type: 'Water',    cat: 'physical', power: 48, icon: '💨', priority: true, vfx: 'slash' } },
        { lv: 19, move: { name: 'Water Pulse',  type: 'Water',    cat: 'special',  power: 65, icon: '🌊', vfx: 'beam' } },
        { lv: 26, move: { name: 'Surf',         type: 'Water',    cat: 'special',  power: 85, icon: '🌊', vfx: 'burst' } },
        { lv: 34, move: { name: 'Hydro Pump',   type: 'Water',    cat: 'special',  power: 104,icon: '🌀', vfx: 'burst' } }
      ],
      Grass: [
        { lv: 1,  move: { name: 'Tackle',       type: 'Normal',   cat: 'physical', power: 40, icon: '💥', vfx: 'slash' } },
        { lv: 1,  move: { name: 'Growl',        type: 'Normal',   cat: 'buff',     power: 0,  icon: '🛡️', buff: 'def', vfx: 'ring' } },
        { lv: 5,  move: { name: 'Vine Whip',    type: 'Grass',    cat: 'physical', power: 46, icon: '🌿', vfx: 'slash' } },
        { lv: 10, move: { name: 'Sleep Powder', type: 'Grass',    cat: 'status',   power: 0,  icon: '💤', status: 'SLP', acc: 0.80, vfx: 'ring' } },
        { lv: 15, move: { name: 'Razor Leaf',   type: 'Grass',    cat: 'physical', power: 60, icon: '🍃', critBonus: 0.2, vfx: 'slash' } },
        { lv: 22, move: { name: 'Mega Drain',   type: 'Grass',    cat: 'special',  power: 66, icon: '💚', drain: 0.35, vfx: 'beam' } },
        { lv: 30, move: { name: 'Energy Ball',  type: 'Grass',    cat: 'special',  power: 84, icon: '🟢', vfx: 'burst' } },
        { lv: 38, move: { name: 'Solar Beam',   type: 'Grass',    cat: 'special',  power: 105,icon: '☀️', vfx: 'burst' } }
      ],
      Electric: [
        { lv: 1,  move: { name: 'Thunder Shock',type: 'Electric', cat: 'special',  power: 44, icon: '⚡', statusChance: 0.15, status: 'PAR', vfx: 'beam' } },
        { lv: 1,  move: { name: 'Quick Attack', type: 'Normal',   cat: 'physical', power: 42, icon: '💨', priority: true, vfx: 'slash' } },
        { lv: 8,  move: { name: 'Thunder Wave', type: 'Electric', cat: 'status',   power: 0,  icon: '⚡', status: 'PAR', acc: 0.92, vfx: 'ring' } },
        { lv: 14, move: { name: 'Spark',        type: 'Electric', cat: 'physical', power: 65, icon: '⚡', statusChance: 0.25, status: 'PAR', vfx: 'slash' } },
        { lv: 21, move: { name: 'Electro Ball', type: 'Electric', cat: 'special',  power: 75, icon: '🟡', vfx: 'beam' } },
        { lv: 28, move: { name: 'Thunderbolt',  type: 'Electric', cat: 'special',  power: 90, icon: '🌩️', statusChance: 0.2,  status: 'PAR', vfx: 'burst' } },
        { lv: 36, move: { name: 'Thunder',      type: 'Electric', cat: 'special',  power: 106,icon: '⛈️', statusChance: 0.3,  status: 'PAR', vfx: 'burst' } }
      ],
      Flying: [
        { lv: 1,  move: { name: 'Tackle',       type: 'Normal',   cat: 'physical', power: 40, icon: '💥', vfx: 'slash' } },
        { lv: 5,  move: { name: 'Gust',         type: 'Flying',   cat: 'special',  power: 44, icon: '🌪️', vfx: 'beam' } },
        { lv: 9,  move: { name: 'Quick Attack', type: 'Normal',   cat: 'physical', power: 44, icon: '💨', priority: true, vfx: 'slash' } },
        { lv: 15, move: { name: 'Wing Attack',  type: 'Flying',   cat: 'physical', power: 62, icon: '🪶', vfx: 'slash' } },
        { lv: 22, move: { name: 'Air Slash',    type: 'Flying',   cat: 'special',  power: 76, icon: '🌬️', vfx: 'beam' } },
        { lv: 31, move: { name: 'Brave Bird',   type: 'Flying',   cat: 'physical', power: 96, icon: '🦅', vfx: 'burst' } }
      ],
      Bug: [
        { lv: 1,  move: { name: 'Tackle',       type: 'Normal',   cat: 'physical', power: 38, icon: '💥', vfx: 'slash' } },
        { lv: 5,  move: { name: 'Bug Bite',     type: 'Bug',      cat: 'physical', power: 50, icon: '🪲', vfx: 'slash' } },
        { lv: 10, move: { name: 'Stun Spore',   type: 'Grass',    cat: 'status',   power: 0,  icon: '✨', status: 'PAR', acc: 0.82, vfx: 'ring' } },
        { lv: 16, move: { name: 'Silver Wind',  type: 'Bug',      cat: 'special',  power: 64, icon: '🦋', vfx: 'beam' } },
        { lv: 24, move: { name: 'X-Scissor',    type: 'Bug',      cat: 'physical', power: 82, icon: '✂️', vfx: 'slash' } },
        { lv: 32, move: { name: 'Bug Buzz',     type: 'Bug',      cat: 'special',  power: 92, icon: '🔊', vfx: 'burst' } }
      ],
      Poison: [
        { lv: 1,  move: { name: 'Poison Sting', type: 'Poison',   cat: 'physical', power: 38, icon: '☠️', statusChance: 0.25, status: 'PSN', vfx: 'slash' } },
        { lv: 6,  move: { name: 'Acid',         type: 'Poison',   cat: 'special',  power: 46, icon: '🧪', vfx: 'beam' } },
        { lv: 12, move: { name: 'Toxic',        type: 'Poison',   cat: 'status',   power: 0,  icon: '🟣', status: 'PSN', acc: 0.90, vfx: 'ring' } },
        { lv: 18, move: { name: 'Venoshock',    type: 'Poison',   cat: 'special',  power: 68, icon: '☣️', vfx: 'beam' } },
        { lv: 26, move: { name: 'Sludge Bomb',  type: 'Poison',   cat: 'special',  power: 88, icon: '💥', statusChance: 0.3, status: 'PSN', vfx: 'burst' } }
      ],
      Ground: [
        { lv: 1,  move: { name: 'Scratch',      type: 'Normal',   cat: 'physical', power: 40, icon: '🐾', vfx: 'slash' } },
        { lv: 6,  move: { name: 'Mud-Slap',     type: 'Ground',   cat: 'special',  power: 45, icon: '🪨', vfx: 'beam' } },
        { lv: 13, move: { name: 'Bulldoze',     type: 'Ground',   cat: 'physical', power: 62, icon: '🏜️', vfx: 'slash' } },
        { lv: 20, move: { name: 'Dig',          type: 'Ground',   cat: 'physical', power: 78, icon: '🕳️', vfx: 'slash' } },
        { lv: 29, move: { name: 'Earthquake',   type: 'Ground',   cat: 'physical', power: 98, icon: '🌋', vfx: 'burst' } }
      ],
      Rock: [
        { lv: 1,  move: { name: 'Tackle',       type: 'Normal',   cat: 'physical', power: 40, icon: '💥', vfx: 'slash' } },
        { lv: 6,  move: { name: 'Rock Throw',   type: 'Rock',     cat: 'physical', power: 50, icon: '🪨', vfx: 'slash' } },
        { lv: 12, move: { name: 'Harden',       type: 'Normal',   cat: 'buff',     power: 0,  icon: '🛡️', buff: 'def', vfx: 'ring' } },
        { lv: 19, move: { name: 'Rock Slide',   type: 'Rock',     cat: 'physical', power: 75, icon: '⛰️', vfx: 'burst' } },
        { lv: 28, move: { name: 'Stone Edge',   type: 'Rock',     cat: 'physical', power: 95, icon: '💎', critBonus: 0.25, vfx: 'burst' } }
      ],
      Psychic: [
        { lv: 1,  move: { name: 'Confusion',    type: 'Psychic',  cat: 'special',  power: 48, icon: '🔮', vfx: 'beam' } },
        { lv: 8,  move: { name: 'Calm Mind',    type: 'Psychic',  cat: 'buff',     power: 0,  icon: '✨', buff: 'atk', vfx: 'ring' } },
        { lv: 15, move: { name: 'Psybeam',      type: 'Psychic',  cat: 'special',  power: 66, icon: '🌈', statusChance: 0.15, status: 'CNF', vfx: 'beam' } },
        { lv: 22, move: { name: 'Hypnosis',     type: 'Psychic',  cat: 'status',   power: 0,  icon: '💤', status: 'SLP', acc: 0.78, vfx: 'ring' } },
        { lv: 28, move: { name: 'Psychic',      type: 'Psychic',  cat: 'special',  power: 92, icon: '👁️', vfx: 'burst' } }
      ],
      Fighting: [
        { lv: 1,  move: { name: 'Low Kick',     type: 'Fighting', cat: 'physical', power: 46, icon: '🥋', vfx: 'slash' } },
        { lv: 7,  move: { name: 'Karate Chop',  type: 'Fighting', cat: 'physical', power: 55, icon: '✋', critBonus: 0.2, vfx: 'slash' } },
        { lv: 14, move: { name: 'Bulk Up',      type: 'Fighting', cat: 'buff',     power: 0,  icon: '💪', buff: 'atk', vfx: 'ring' } },
        { lv: 21, move: { name: 'Brick Break',  type: 'Fighting', cat: 'physical', power: 75, icon: '🧱', vfx: 'slash' } },
        { lv: 30, move: { name: 'Close Combat', type: 'Fighting', cat: 'physical', power: 98, icon: '💥', vfx: 'burst' } }
      ],
      Ghost: [
        { lv: 1,  move: { name: 'Lick',         type: 'Ghost',    cat: 'physical', power: 40, icon: '👅', statusChance: 0.25, status: 'PAR', vfx: 'slash' } },
        { lv: 8,  move: { name: 'Hypnosis',     type: 'Psychic',  cat: 'status',   power: 0,  icon: '💤', status: 'SLP', acc: 0.78, vfx: 'ring' } },
        { lv: 12, move: { name: 'Confuse Ray',  type: 'Ghost',    cat: 'status',   power: 0,  icon: '💫', status: 'CNF', acc: 0.85, vfx: 'ring' } },
        { lv: 15, move: { name: 'Night Shade',  type: 'Ghost',    cat: 'special',  power: 62, icon: '🌑', vfx: 'beam' } },
        { lv: 23, move: { name: 'Shadow Punch', type: 'Ghost',    cat: 'physical', power: 74, icon: '👻', vfx: 'slash' } },
        { lv: 30, move: { name: 'Shadow Ball',  type: 'Ghost',    cat: 'special',  power: 90, icon: '🟣', vfx: 'burst' } }
      ],
      Ice: [
        { lv: 1,  move: { name: 'Powder Snow',  type: 'Ice',      cat: 'special',  power: 44, icon: '❄️', vfx: 'beam' } },
        { lv: 10, move: { name: 'Ice Shard',    type: 'Ice',      cat: 'physical', power: 48, icon: '🧊', priority: true, vfx: 'slash' } },
        { lv: 18, move: { name: 'Aurora Beam',  type: 'Ice',      cat: 'special',  power: 68, icon: '🌌', vfx: 'beam' } },
        { lv: 27, move: { name: 'Ice Beam',     type: 'Ice',      cat: 'special',  power: 90, icon: '❄️', statusChance: 0.10, status: 'FRZ', vfx: 'burst' } },
        { lv: 36, move: { name: 'Blizzard',     type: 'Ice',      cat: 'special',  power: 104,icon: '🌨️', statusChance: 0.15, status: 'FRZ', vfx: 'burst' } }
      ],
      Fairy: [
        { lv: 1,  move: { name: 'Pound',        type: 'Normal',   cat: 'physical', power: 40, icon: '💥', vfx: 'slash' } },
        { lv: 6,  move: { name: 'Fairy Wind',   type: 'Fairy',    cat: 'special',  power: 46, icon: '🌸', vfx: 'beam' } },
        { lv: 12, move: { name: 'Sing',         type: 'Normal',   cat: 'status',   power: 0,  icon: '🎵', status: 'SLP', acc: 0.78, vfx: 'ring' } },
        { lv: 20, move: { name: 'Dazzling Gleam',type:'Fairy',    cat: 'special',  power: 74, icon: '✨', vfx: 'burst' } },
        { lv: 30, move: { name: 'Moonblast',    type: 'Fairy',    cat: 'special',  power: 92, icon: '🌙', vfx: 'burst' } }
      ],
      Dragon: [
        { lv: 1,  move: { name: 'Wrap',         type: 'Normal',   cat: 'physical', power: 38, icon: '🌀', vfx: 'slash' } },
        { lv: 8,  move: { name: 'Twister',      type: 'Dragon',   cat: 'special',  power: 50, icon: '🌪️', vfx: 'beam' } },
        { lv: 16, move: { name: 'Dragon Breath',type: 'Dragon',   cat: 'special',  power: 66, icon: '🐉', statusChance: 0.25, status: 'PAR', vfx: 'beam' } },
        { lv: 24, move: { name: 'Dragon Dance', type: 'Dragon',   cat: 'buff',     power: 0,  icon: '🔥', buff: 'atk', vfx: 'ring' } },
        { lv: 34, move: { name: 'Dragon Rush',  type: 'Dragon',   cat: 'physical', power: 96, icon: '☄️', vfx: 'burst' } }
      ],
      Normal: [
        { lv: 1,  move: { name: 'Tackle',       type: 'Normal',   cat: 'physical', power: 40, icon: '💥', vfx: 'slash' } },
        { lv: 5,  move: { name: 'Quick Attack', type: 'Normal',   cat: 'physical', power: 44, icon: '💨', priority: true, vfx: 'slash' } },
        { lv: 11, move: { name: 'Focus Energy', type: 'Normal',   cat: 'buff',     power: 0,  icon: '🔥', buff: 'atk', vfx: 'ring' } },
        { lv: 17, move: { name: 'Bite',         type: 'Dark',     cat: 'physical', power: 62, icon: '🦷', vfx: 'slash' } },
        { lv: 24, move: { name: 'Hyper Fang',   type: 'Normal',   cat: 'physical', power: 80, icon: '🦷', critBonus: 0.2, vfx: 'burst' } },
        { lv: 32, move: { name: 'Body Slam',    type: 'Normal',   cat: 'physical', power: 90, icon: '💥', statusChance: 0.25, status: 'PAR', vfx: 'burst' } }
      ]
    };

    function getLearnsetForSpecies(id) {
      const types = getSpeciesTypes(id);
      const primary = types[0] || 'Normal';
      const secondary = types[1];
      const base = (LEVEL_LEARNSETS_BY_TYPE[primary] || LEVEL_LEARNSETS_BY_TYPE.Normal).map(e => ({ lv: e.lv, move: { ...e.move } }));
      if (secondary && LEVEL_LEARNSETS_BY_TYPE[secondary]) {
        const secList = LEVEL_LEARNSETS_BY_TYPE[secondary];
        const picks = [secList[Math.min(1, secList.length - 1)], secList[Math.min(3, secList.length - 1)]];
        picks.forEach((p, idx) => {
          if (p && !base.some(b => b.move.name === p.move.name)) {
            base.push({ lv: idx === 0 ? 7 : 21, move: { ...p.move } });
          }
        });
      }
      return base.sort((a, b) => a.lv - b.lv);
    }

    function buildStartingMovesForLevel(id, lv) {
      const learnset = getLearnsetForSpecies(id);
      const unlocked = learnset.filter(e => e.lv <= Math.max(5, lv || 5)).map(e => ({ ...e.move }));
      if (!unlocked.length) return getMovesetForSpecies(id).slice(0, 2);
      const uniq = [];
      unlocked.forEach(m => {
        if (!uniq.some(u => u.name === m.name)) uniq.push(m);
      });
      return uniq.slice(-4);
    }

    function getMovesForMon(mon) {
      if (!mon) return getMovesetForSpecies(25);
      if (Array.isArray(mon.moves) && mon.moves.length > 0) return mon.moves;
      mon.moves = buildStartingMovesForLevel(mon.id, mon.lv || 5);
      return mon.moves;
    }

    let pendingMoveLearnQueue = [];

    function checkLevelUpMoves(mon, oldLv, newLv) {
      if (!mon || newLv <= oldLv) return;
      const learnset = getLearnsetForSpecies(mon.id);
      const current = getMovesForMon(mon);
      const newlyUnlocked = learnset.filter(e => e.lv > oldLv && e.lv <= newLv && !current.some(m => m.name === e.move.name));
      newlyUnlocked.forEach(entry => {
        if (current.length < 4) {
          current.push({ ...entry.move });
          showToast(`✨ ${mon.name} learned ${entry.move.name}!`);
        } else {
          pendingMoveLearnQueue.push({ monUid: mon.uid, monId: mon.id, monName: mon.name, monLv: newLv, isShiny: !!mon.isShiny, newMove: { ...entry.move } });
        }
      });
      mon.moves = current;
    }

    function processPendingMoveLearns() {
      if (!pendingMoveLearnQueue.length) return;
      const modal = document.getElementById('move-learn-modal');
      if (!modal || !modal.classList.contains('hidden')) return;
      const item = pendingMoveLearnQueue.shift();
      const spriteEl = document.getElementById('ml-mon-sprite');
      const titleEl = document.getElementById('ml-title');
      const subEl = document.getElementById('ml-sub');
      const newCard = document.getElementById('ml-new-move-card');
      const curList = document.getElementById('ml-current-moves');
      const skipBtn = document.getElementById('btn-ml-skip');

      const curMoves = getMovesForMon(playerMon);
      if (spriteEl) spriteEl.src = showdownArt(item.monId, item.isShiny);
      if (titleEl) titleEl.textContent = `${item.monName.toUpperCase()} WANTS TO LEARN ${item.newMove.name.toUpperCase()}!`;
      if (subEl) subEl.textContent = `Lv. ${item.monLv} · Already knows 4 moves. Tap any move below to forget it and learn ${item.newMove.name}.`;

      const nm = item.newMove;
      const nmPwr = nm.power > 0 ? `${nm.power} PWR` : (nm.cat === 'status' ? `STATUS (${nm.status})` : `BUFF (${(nm.buff||'').toUpperCase()})`);
      if (newCard) {
        newCard.innerHTML = `
          <div class="ml-move-top"><span>${nm.icon || '⚡'} ${nm.name}</span><span style="color:#7dd3fc">${nm.type.toUpperCase()} · ${nmPwr}</span></div>
          <div class="ml-move-sub">${nm.cat.toUpperCase()} move${nm.priority ? ' · Strikes First' : ''}${nm.statusChance ? ` · ${Math.round(nm.statusChance*100)}% ${nm.status}` : ''}</div>
        `;
      }

      if (curList) {
        curList.innerHTML = '';
        curMoves.forEach((mv, idx) => {
          const btn = document.createElement('button');
          btn.className = 'ml-move-slot';
          const pwrTxt = mv.power > 0 ? `${mv.power} PWR` : (mv.cat === 'status' ? `STATUS (${mv.status})` : `BUFF`);
          btn.innerHTML = `
            <div class="ml-move-top"><span>${mv.icon || '💥'} ${mv.name}</span><span>${mv.type}</span></div>
            <div class="ml-move-sub">${pwrTxt} · Tap to Forget</div>
            ${mv.inherited ? `<div class="ml-egg-tag">★ EGG MOVE (${mv.inheritedFrom || 'Warmer'})</div>` : ''}
          `;
          btn.addEventListener('click', () => {
            const forgotten = curMoves[idx].name;
            curMoves[idx] = { ...nm };
            playerMon.moves = curMoves;
            saveExploreState();
            playTone(659.25, 0.1, 'triangle', 0.12, 0);
            playTone(880, 0.18, 'triangle', 0.14, 0.1);
            showToast(`✨ ${item.monName} forgot ${forgotten} and learned ${nm.name}!`);
            modal.classList.add('hidden');
            setTimeout(processPendingMoveLearns, 260);
          });
          curList.appendChild(btn);
        });
      }

      if (skipBtn) {
        skipBtn.textContent = `Keep Current 4 Moves (Don't Learn ${nm.name})`;
        skipBtn.onclick = () => {
          showToast(`${item.monName} did not learn ${nm.name}.`);
          modal.classList.add('hidden');
          setTimeout(processPendingMoveLearns, 260);
        };
      }
      modal.classList.remove('hidden');
    }

    let pcSelectedUid = null;
    let pcActiveFilter = 'all';
    let pcOpenedFromBattle = false;

    function formatDex(id) {
      return `#${String(id).padStart(3, '0')}`;
    }

    function autoSortStorageList(list) {
      return list.sort((a, b) => {
        if (a.id !== b.id) return a.id - b.id;                 // Primary: Pokédex # ascending (#001 -> #151)
        if (!!a.isShiny !== !!b.isShiny) return a.isShiny ? -1 : 1; // Shiny first within same species
        return (b.lv || 1) - (a.lv || 1);                      // Highest level first
      });
    }

    function normalizeBoxEntry(entry, idx = 0) {
      const sp = SPECIES_DB[entry.id] || SPECIES_DB[25];
      const ivs = entry.ivs || rollIVs();
      const evs = entry.evs || zeroEVs();
      const natureName = typeof entry.nature === 'string' ? entry.nature : (entry.nature?.name || 'Hardy');
      const lv = entry.lv || 5;
      const stats = calcAuthenticStats(entry.id, lv, ivs, evs, getNatureObj(natureName));
      return {
        uid: entry.uid || `mon_${entry.id}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
        id: Number(entry.id),
        name: entry.name || sp.name,
        lv,
        exp: entry.exp || 0,
        isShiny: !!entry.isShiny,
        nature: natureName,
        moves: Array.isArray(entry.moves) && entry.moves.length ? entry.moves.map(m => ({ ...m })) : buildStartingMovesForLevel(Number(entry.id), lv),
        ivs,
        evs,
        maxHp: stats.hp,
        hp: (entry.hp !== undefined && entry.hp !== null && Number.isFinite(Number(entry.hp))) ? Math.min(stats.hp, Math.max(0, Number(entry.hp))) : stats.hp
      };
    }

    function ensureStorageInitialized(save) {
      const list = Array.isArray(save.caughtList) ? save.caughtList.map((e, i) => normalizeBoxEntry(e, i)) : [];
      // Make sure the active partner is represented in the storage box so swapping never loses your starter!
      let activeEntry = list.find(m => m.uid === playerMon.uid);
      if (!activeEntry) {
        activeEntry = {
          uid: playerMon.uid,
          id: playerMon.id,
          name: playerMon.name,
          lv: playerMon.lv,
          exp: playerMon.exp,
          isShiny: playerMon.isShiny,
          nature: playerMon.nature.name,
          ivs: playerMon.ivs,
          evs: playerMon.evs,
          maxHp: playerMon.maxHp,
          hp: playerMon.hp
        };
        list.push(activeEntry);
      }
      save.caughtList = autoSortStorageList(list);
      save.caughtCount = save.caughtList.length;
      caughtCount = save.caughtCount;
    }

    function syncActivePartnerToBox(save) {
      const list = Array.isArray(save.caughtList) ? save.caughtList.map((e, i) => normalizeBoxEntry(e, i)) : [];
      const idx = list.findIndex(m => m.uid === playerMon.uid);
      const updated = {
        uid: playerMon.uid,
        id: playerMon.id,
        name: playerMon.name,
        lv: playerMon.lv,
        exp: playerMon.exp,
        isShiny: playerMon.isShiny,
        nature: playerMon.nature.name,
        ivs: playerMon.ivs,
        evs: playerMon.evs,
        maxHp: playerMon.maxHp,
        hp: playerMon.hp,
        moves: getMovesForMon(playerMon).map(m => ({ ...m }))
      };
      if (idx >= 0) list[idx] = updated;
      else list.push(updated);
      save.caughtList = autoSortStorageList(list);
    }

    function getStorageBox() {
      const save = loadSave() || {};
      const list = Array.isArray(save.caughtList) ? save.caughtList.map((e, i) => normalizeBoxEntry(e, i)) : [];
      return autoSortStorageList(list);
    }

    // v25.9: the Pokédex remembers every species you've owned, even after it evolves
    function registerDex(save, id, shiny) {
      if (!id) return;
      if (!save.pokedex || typeof save.pokedex !== 'object') save.pokedex = {};
      const e = save.pokedex[id] || (save.pokedex[id] = { caught: 0, shiny: false });
      e.caught = Math.max(1, e.caught || 0);
      if (shiny) e.shiny = true;
    }
    // one-time repair for saves that already lost pre-evolution entries
    function repairDexOnce() {
      const s = loadSave(); if (!s || s.dexEvoFixV1) return;
      const T = (window.__EVOS && window.__EVOS.table) || {};
      const prevOf = {}; Object.keys(T).forEach(f => T[f].forEach(e => { prevOf[e.to] = Number(f); }));
      (s.caughtList || []).forEach(m => {
        if (!m || !m.id) return;
        registerDex(s, m.id, !!m.isShiny);
        // only mons you raised yourself (starter, hatched, or caught as a lower form) evolved from a pre-form
        let cur = m.id, guard = 0;
        if (m.evolvedFrom || m.hatched || /^(starter|egg_|mon_)/.test(String(m.uid || ''))) {
          const caughtAs = Number(String(m.uid || '').split('_')[1]) || null;
          while (prevOf[cur] && guard++ < 3) {
            if (caughtAs && caughtAs === cur && !m.evolvedFrom) break; // caught already evolved: no pre-form
            cur = prevOf[cur]; registerDex(s, cur, false);
            if (caughtAs && caughtAs === cur) break;
          }
        }
      });
      s.dexEvoFixV1 = true; writeSave(s);
    }

    function addCapturedPokemonToBox(wildMon) {
      if (window.__EXPLORE_WORLD) { try { window.__EXPLORE_WORLD.onCaught(wildMon.id); } catch (_) {} }
      const save = loadSave() || {};
      const list = Array.isArray(save.caughtList) ? save.caughtList.map((e, i) => normalizeBoxEntry(e, i)) : [];
      const newMon = {
        uid: `mon_${wildMon.id}_${Date.now().toString(36)}`,
        id: wildMon.id,
        name: wildMon.name,
        lv: wildMon.lv,
        exp: 0,
        isShiny: !!wildMon.isShiny,
        nature: wildMon.nature.name,
        ivs: wildMon.ivs,
        evs: zeroEVs(),
        maxHp: wildMon.maxHp,
        hp: wildMon.maxHp // Healed when sent to Strange Trainer Device!
      };
      list.push(newMon);
      save.caughtList = autoSortStorageList(list);
      save.caughtCount = save.caughtList.length;
      if (wildMon.isAlpha) { newMon.isAlpha = true; }
      if (Array.isArray(save.party) && save.party.length < 6 && !save.party.includes(newMon.uid)) { save.party.push(newMon.uid); newMon._joinedParty = true; }
      registerDex(save, wildMon.id, !!wildMon.isShiny);
      // shiny catch streak: catching the same species in a row raises its shiny odds
      const prevStreak = save.shinyStreak && save.shinyStreak.id === wildMon.id ? save.shinyStreak.n || 0 : 0;
      save.shinyStreak = { id: wildMon.id, n: prevStreak + 1 };
      if (prevStreak + 1 >= 2) {
        const odds = Math.round(1 / (SHINY_RATE + (SHINY_STREAK_BEST - SHINY_RATE) * Math.min(10, prevStreak + 1) / 10));
        setTimeout(() => { try { showToast(`🔗 ${wildMon.name} catch streak ×${prevStreak + 1}: shiny odds now 1 in ${odds}`); } catch (_) {} }, 1800);
      }
      caughtCount = save.caughtCount;
      writeSave(save);
      return newMon;
    }


    // ===== v25.3 PARTY OF 6 =====
    // save.party holds up to 6 box uids; the active partner is always first.
    function getPartyUids(save) {
      save = save || loadSave() || {};
      const box = getStorageBox();
      const valid = new Set(box.map(m => m.uid));
      let uids = Array.isArray(save.party) ? save.party.filter(u => valid.has(u)) : null;
      if (!uids || !uids.length) {
        const rest = box.filter(m => m.uid !== playerMon.uid).sort((a, b) => (b.lv || 0) - (a.lv || 0)).slice(0, 5).map(m => m.uid);
        uids = [playerMon.uid, ...rest];
      }
      if (valid.has(playerMon.uid)) uids = [playerMon.uid, ...uids.filter(u => u !== playerMon.uid)];
      return [...new Set(uids)].slice(0, 6);
    }
    function setPartyUids(uids) {
      const s = loadSave() || {};
      s.party = [...new Set(uids)].slice(0, 6);
      writeSave(s);
    }
    function getParty() {
      const box = getStorageBox();
      return getPartyUids().map(u => box.find(m => m.uid === u)).filter(Boolean).map(m => (m.uid === playerMon.uid ? Object.assign({}, m, { hp: playerMon.hp, maxHp: playerMon.maxHp, lv: playerMon.lv }) : m));
    }
    function partyAliveOthers() { return getParty().filter(m => m.uid !== playerMon.uid && m.hp > 0); }
    function addToPartyIfRoom(uid) {
      const uids = getPartyUids();
      if (uids.length < 6 && !uids.includes(uid)) { uids.push(uid); setPartyUids(uids); return true; }
      return false;
    }
    // Switch the battling Pokémon. A voluntary switch costs your turn; a faint replacement does not.
    function battleSwitchTo(uid, afterFaint) {
      const chosen = getStorageBox().find(m => m.uid === uid);
      if (!chosen || chosen.uid === playerMon.uid || chosen.hp <= 0) return false;
      const prevName = playerMon.name;
      switchActivePartner(chosen);
      setPartyUids([chosen.uid, ...getPartyUids().filter(u => u !== chosen.uid)]);
      if (inBattle && activeWild) {
        battleState.playerStages = { atk: 0, def: 0 };
        battleState.playerStatus = null;
        wbPlayerName.textContent = playerMon.isShiny ? `${playerMon.name} ✨` : playerMon.name;
        wbPlayerLv.textContent = `Lv. ${playerMon.lv}`;
        wbPlayerImg.classList.remove('fainted');
        wbPlayerImg.src = homeArt(playerMon.id, playerMon.isShiny);
        triggerPlayerLaunchAnim();
        renderMoveButtons();
        wbLog.textContent = afterFaint ? `Go, ${playerMon.name}!` : `${prevName}, come back! Go, ${playerMon.name}!`;
        updateBattleHud();
        if (afterFaint) setBattleButtonsEnabled(true);
        else { setBattleButtonsEnabled(false); setTimeout(() => enemyCounterAttack(() => setBattleButtonsEnabled(true)), 760); }
      }
      return true;
    }

    function switchActivePartner(boxMon) {
      if (!boxMon) return;
      // Save current partner first
      saveExploreState();
      const sp = SPECIES_DB[boxMon.id] || SPECIES_DB[25];
      playerMon.uid = boxMon.uid;
      playerMon.id = boxMon.id;
      playerMon.name = boxMon.name || sp.name;
      playerMon.isShiny = !!boxMon.isShiny;
      playerMon.lv = boxMon.lv || 5;
      playerMon.exp = boxMon.exp || 0;
      playerMon.ivs = boxMon.ivs || rollIVs();
      playerMon.evs = boxMon.evs || zeroEVs();
      playerMon.nature = getNatureObj(boxMon.nature || 'Hardy');
      playerMon.moves = Array.isArray(boxMon.moves) && boxMon.moves.length ? boxMon.moves.map(m => ({ ...m })) : buildStartingMovesForLevel(playerMon.id, playerMon.lv);
      playerMon.stats = calcAuthenticStats(playerMon.id, playerMon.lv, playerMon.ivs, playerMon.evs, playerMon.nature);
      playerMon.maxHp = playerMon.stats.hp;
      playerMon.hp = Math.min(playerMon.maxHp, Math.max(0, boxMon.hp !== undefined ? boxMon.hp : playerMon.maxHp));
      const kit = getMovesetForSpecies(playerMon.id);
      playerMon.moveName = kit[0].name;
      playerMon.moveIcon = kit[0].icon;
      playerMon.accent = sp.color || '#fbbf24';

      // Update overworld sprite & HUD
      partnerThumb.src = homeArt(playerMon.id, playerMon.isShiny);
      if (playerMon.domEl) {
        playerMon.domEl.alt = playerMon.name;
        playerMon.domEl.classList.toggle('is-shiny', playerMon.isShiny);
        setAnimatedSpriteSrc(playerMon.domEl, playerMon.id, playerMon.isShiny);
      }
      saveExploreState();
      refreshTopHud();
      playCry(playerMon.id);
    }

    function renderTypePillsHtml(id) {
      return getSpeciesTypes(id).map(t =>
        `<span class="wb-type-pill" style="background:${TYPE_COLORS[t] || '#64748b'};">${t}</span>`
      ).join('');
    }

    function renderPcSpotlight(mon) {
      if (!mon || !pcSpotImg) return;
      pcSelectedUid = mon.uid;
      const isAct = mon.uid === playerMon.uid;
      const curHp = isAct ? playerMon.hp : mon.hp;
      const maxHp = isAct ? playerMon.maxHp : mon.maxHp;
      const pct = Math.max(0, Math.round((curHp / Math.max(1, maxHp)) * 100));

      pcSpotImg.src = homeArt(mon.id, mon.isShiny);
      pcSpotDex.textContent = formatDex(mon.id);
      pcSpotName.textContent = `${mon.name}${mon.isShiny ? ' ✨' : ''}`;
      pcSpotLv.textContent = `Lv. ${mon.lv}`;
      pcSpotTypes.innerHTML = renderTypePillsHtml(mon.id);
      const ivs = mon.ivs || { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 };
      pcSpotMeta.textContent = `${mon.nature} · IVs ${ivs.hp}/${ivs.atk}/${ivs.def}/${ivs.spa}/${ivs.spd}/${ivs.spe}`;
      pcSpotHpFill.style.width = `${pct}%`;
      pcSpotHpText.textContent = `${curHp} / ${maxHp} HP`;

      if (btnPcSetActive) {
        if (pcOpenedFromBattle) {
          btnPcSetActive.textContent = isAct ? 'CURRENTLY IN BATTLE' : (curHp <= 0 ? 'FAINTED' : '🔄 SEND OUT');
          btnPcSetActive.disabled = isAct || curHp <= 0;
        } else {
          btnPcSetActive.textContent = isAct ? '★ ACTIVE PARTNER' : '⭐ SET ACTIVE';
          btnPcSetActive.disabled = isAct;
        }
      }
      if (btnPcHeal) btnPcHeal.disabled = curHp >= maxHp || totalHeals() <= 0;
      if (btnPcRelease) btnPcRelease.disabled = isAct;
    }

    function renderPcStorage() {
      const allBox = getStorageBox();
      const uniqueDex = new Set(allBox.map(m => m.id)).size;
      if (pcDexBadge) pcDexBadge.textContent = `${uniqueDex} / 151 Dex · ${allBox.length} Total`;

      const filtered = allBox.filter(m => {
        if (pcActiveFilter === 'all') return true;
        if (pcActiveFilter === 'shiny') return !!m.isShiny;
        return getSpeciesTypes(m.id).includes(pcActiveFilter);
      });

      if (!pcGrid) return;
      pcGrid.innerHTML = '';

      if (filtered.length === 0) {
        pcGrid.innerHTML = '<div class="pc-empty">No Pokémon match this filter yet — catch more on Kanto routes!</div>';
        return;
      }

      if (!pcSelectedUid || !filtered.some(m => m.uid === pcSelectedUid)) {
        pcSelectedUid = (filtered.find(m => m.uid === playerMon.uid) || filtered[0]).uid;
      }

      filtered.forEach(m => {
        const isAct = m.uid === playerMon.uid;
        const curHp = isAct ? playerMon.hp : m.hp;
        const maxHp = isAct ? playerMon.maxHp : m.maxHp;
        const hpPct = Math.max(0, Math.round((curHp / Math.max(1, maxHp)) * 100));

        const card = document.createElement('div');
        card.className = `pc-card${m.uid === pcSelectedUid ? ' is-selected' : ''}${isAct ? ' is-active-partner' : ''}`;
        card.innerHTML = `
          <span class="pc-card-dex">${formatDex(m.id)}</span>
          <span class="pc-card-badge">${isAct ? '👑' : (m.isShiny ? '✨' : '')}</span>
          <img src="${homeArt(m.id, m.isShiny)}" alt="${m.name}" loading="lazy" />
          <div class="pc-card-name">${m.name}</div>
          <div class="pc-card-lv">Lv. ${m.lv}</div>
          <div class="pc-card-hp"><div style="width:${hpPct}%;"></div></div>
        `;
        card.addEventListener('click', () => {
          playTone(620, 0.04, 'triangle', 0.06, 0);
          renderPcSpotlight(m);
          pcGrid.querySelectorAll('.pc-card').forEach(c => c.classList.remove('is-selected'));
          card.classList.add('is-selected');
        });
        pcGrid.appendChild(card);
      });

      const sel = filtered.find(m => m.uid === pcSelectedUid) || filtered[0];
      renderPcSpotlight(sel);
    }

    function openPcStorage(fromBattle = false) {
      if (!fromBattle && inBattle) return;
      pcOpenedFromBattle = fromBattle;
      saveExploreState();
      if (pcModal) pcModal.classList.remove('hidden');
      renderPcStorage();
    }

    function closePcStorage() {
      const wasFromBattle = pcOpenedFromBattle;
      if (pcModal) pcModal.classList.add('hidden');
      pcOpenedFromBattle = false;
      if (wasFromBattle && inBattle && playerMon.hp <= 0) {
        if (wbLog) wbLog.textContent = `${playerMon.name} has no energy left! Retreating to the trail...`;
        setTimeout(() => endWildBattle(false, false), 450);
      }
    }

    if (btnExploreBox) btnExploreBox.addEventListener('click', () => openPcStorage(false));
    if (btnClosePc) btnClosePc.addEventListener('click', closePcStorage);
    if (pcFilterRow) {
      pcFilterRow.querySelectorAll('.pc-filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          pcActiveFilter = btn.dataset.filter || 'all';
          pcFilterRow.querySelectorAll('.pc-filter-btn').forEach(b => b.classList.toggle('active', b === btn));
          renderPcStorage();
        });
      });
    }

    if (btnPcSetActive) {
      btnPcSetActive.addEventListener('click', () => {
        const box = getStorageBox();
        const chosen = box.find(m => m.uid === pcSelectedUid);
        if (!chosen || chosen.uid === playerMon.uid) return;
        const wasFromBattle = pcOpenedFromBattle;
        switchActivePartner(chosen);
        closePcStorage();
        if (wasFromBattle && inBattle && activeWild) {
          // Reset player battle stages on switch & launch sprite!
          battleState.playerStages = { atk: 0, def: 0 };
          battleState.playerStatus = null;
          wbPlayerName.textContent = playerMon.isShiny ? `${playerMon.name} ✨` : playerMon.name;
          wbPlayerLv.textContent = `Lv. ${playerMon.lv}`;
          wbPlayerImg.src = homeArt(playerMon.id, playerMon.isShiny);
          triggerPlayerLaunchAnim();
          wbLog.textContent = `Go, ${playerMon.name}!`;
          updateBattleHud();
          setBattleButtonsEnabled(false);
          setTimeout(() => enemyCounterAttack(() => setBattleButtonsEnabled(true)), 720);
        } else {
          showToast(`${playerMon.name} is now your active partner!`);
        }
      });
    }

    if (btnPcHeal) {
      btnPcHeal.addEventListener('click', () => {
        const box = getStorageBox();
        const mon = box.find(m => m.uid === pcSelectedUid);
        if (!mon) return;
        const healKey = pickHealItem(mon.maxHp - mon.hp, mon.maxHp);
        if (!healKey) { showToast('No Potions or Oran Berries left!'); return; }
        inventory[healKey]--;
        const healAmt = healAmountFor(healKey, mon.maxHp);
        if (mon.uid === playerMon.uid) {
          playerMon.hp = Math.min(playerMon.maxHp, playerMon.hp + healAmt);
        } else {
          const save = loadSave() || {};
          const list = Array.isArray(save.caughtList) ? save.caughtList.map((e, i) => normalizeBoxEntry(e, i)) : [];
          const idx = list.findIndex(x => x.uid === mon.uid);
          if (idx >= 0) {
            list[idx].hp = Math.min(list[idx].maxHp, list[idx].hp + healAmt);
            save.caughtList = autoSortStorageList(list);
            writeSave(save);
          }
        }
        saveExploreState();
        playTone(523.25, 0.1, 'sine', 0.1, 0);
        playTone(783.99, 0.16, 'sine', 0.1, 0.1);
        renderPcStorage();
        showToast(`Healed ${mon.name} (+${healAmt} HP)!`);
      });
    }

    if (btnPcCry) {
      btnPcCry.addEventListener('click', () => {
        const mon = getStorageBox().find(m => m.uid === pcSelectedUid);
        if (mon) playCry(mon.id);
      });
    }

    if (btnPcRelease) {
      btnPcRelease.addEventListener('click', () => {
        const mon = getStorageBox().find(m => m.uid === pcSelectedUid);
        if (!mon || mon.uid === playerMon.uid) return;
        if (!confirm(`Release ${mon.name} (${formatDex(mon.id)}, Lv.${mon.lv}) back into Kanto?`)) return;
        const save = loadSave() || {};
        save.caughtList = (save.caughtList || []).filter(x => x.uid !== mon.uid);
        save.caughtCount = save.caughtList.length;
        caughtCount = save.caughtCount;
        writeSave(save);
        pcSelectedUid = null;
        refreshTopHud();
        renderPcStorage();
        showToast(`Bye-bye, ${mon.name}!`);
      });
    }

    // =========================================================================
    // V15 ENHANCED BATTLE ENGINE (CINEMATIC INTRO + CANVAS VFX + 4 MOVES + TYPES)
    // =========================================================================
    const battleState = {
      playerStatus: null,
      enemyStatus: null,
      playerStages: { atk: 0, def: 0 },
      enemyStages: { atk: 0, def: 0 }
    };

    function spawnFloatingPop(text, isEnemySide, cls = '') {
      if (!wbFloatLayer) return;
      const el = document.createElement('div');
      el.className = `wb-dmg-pop ${cls}`;
      el.textContent = text;
      el.style.left = isEnemySide ? '68%' : '30%';
      el.style.top = isEnemySide ? '24%' : '54%';
      wbFloatLayer.appendChild(el);
      setTimeout(() => el.remove(), 980);
    }

    function triggerArenaShake() {
      if (!wbArena) return;
      wbArena.classList.remove('shake-heavy');
      void wbArena.offsetWidth;
      wbArena.classList.add('shake-heavy');
    }

    function triggerPlayerLaunchAnim() {
      if (wbPlayerLaunchFlash) {
        wbPlayerLaunchFlash.classList.remove('pop');
        void wbPlayerLaunchFlash.offsetWidth;
        wbPlayerLaunchFlash.classList.add('pop');
      }
      wbPlayerImg.classList.remove('intro-reveal');
      void wbPlayerImg.offsetWidth;
      wbPlayerImg.classList.add('intro-reveal');
    }

    // ---- Battle arena backdrop + impact flash -------------------------------
    function setBattleBackdrop(img, glow) {
      if (!wbBgLayer) return;
      wbBgLayer.style.background = 'none';
      wbBgLayer.style.backgroundColor = '#060a14';
      wbBgLayer.style.backgroundImage =
        `radial-gradient(circle at 70% 26%, ${glow || 'rgba(255,255,255,0.12)'}, rgba(6,10,20,0) 58%), ` +
        `linear-gradient(180deg, rgba(6,10,20,0.30) 0%, rgba(6,10,20,0.18) 40%, rgba(6,10,20,0.72) 100%), url('${mediaPath(img)}')`;
      wbBgLayer.style.backgroundSize = 'cover';
      wbBgLayer.style.backgroundPosition = 'center';
      wbBgLayer.style.backgroundRepeat = 'no-repeat';
    }
    function biomeBackdropFor(biomeName) {
      const b = String(biomeName || '');
      if (/Volcan|Ash|Fire|Lava|Ember|Magma|Cinnabar/i.test(b)) return { img: 'biome-fire.jpg', glow: 'rgba(239,68,68,0.40)' };
      if (/Sea|Bay|Channel|Coast|River|Lake|Water|Tide|Shore|Cape|Island/i.test(b)) return { img: 'biome-water.jpg', glow: 'rgba(14,165,233,0.38)' };
      if (/Power|Electric|Plant|Spark|Thunder|Cliffs/i.test(b)) return { img: 'biome-electric.jpg', glow: 'rgba(250,204,21,0.34)' };
      if (/Dusk|Mist|Tower|Haunt|Cave|Tunnel|Night/i.test(b)) return { img: 'biome-electric.jpg', glow: 'rgba(139,92,246,0.42)' };
      return { img: 'biome-grass.jpg', glow: 'rgba(34,197,94,0.30)' };
    }
    const LEAGUE_BACKDROPS = {
      lorelei: ['biome-water.jpg', 'rgba(125,211,252,0.45)'], bruno: ['gym-pewter.jpg', 'rgba(248,113,113,0.40)'],
      agatha: ['gym-saffron.jpg', 'rgba(167,139,250,0.45)'], lance: ['biome-fire.jpg', 'rgba(251,146,60,0.45)'],
      champion: ['gym-viridian.jpg', 'rgba(253,224,71,0.45)'], rival1: ['route1-map.jpg', 'rgba(249,115,22,0.35)'],
      rival2: ['route1-map.jpg', 'rgba(249,115,22,0.35)'], rival3: ['route1-map.jpg', 'rgba(249,115,22,0.40)']
    };
    function flashBattleScreen(color, strength = 0.42) {
      try {
        if (document.body.classList.contains('reduce-motion') || !wbOverlay) return;
        let f = document.getElementById('wb-impact-flash');
        if (!f) {
          f = document.createElement('div');
          f.id = 'wb-impact-flash';
          f.style.cssText = 'position:absolute;inset:0;z-index:4;pointer-events:none;opacity:0;mix-blend-mode:screen';
          wbOverlay.appendChild(f);
        }
        f.style.background = `radial-gradient(circle at 50% 45%, ${color}, rgba(0,0,0,0) 70%)`;
        f.animate([{ opacity: 0 }, { opacity: strength, offset: 0.25 }, { opacity: 0 }], { duration: 340, easing: 'ease-out' });
      } catch (_) {}
    }

    const R = (a, b) => a + Math.random() * (b - a);
    function typeFromColor(color) { for (const k in TYPE_COLORS) if (TYPE_COLORS[k] === color) return k; return null; }
    function jaggedPath(x1, y1, x2, y2, segs = 9, amp = 22) {
      const pts = [[x1, y1]];
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
      for (let i = 1; i < segs; i++) { const t = i / segs, o = R(-amp, amp); pts.push([x1 + dx * t + nx * o, y1 + dy * t + ny * o]); }
      pts.push([x2, y2]); return pts;
    }

    function spawnTypeVfx(fromPlayer, type, color) {
      const sx = fromPlayer ? viewW * 0.28 : viewW * 0.72;
      const sy = fromPlayer ? viewH * 0.56 : viewH * 0.30;
      const tx = fromPlayer ? viewW * 0.72 : viewW * 0.28;
      const ty = fromPlayer ? viewH * 0.30 : viewH * 0.56;
      const P = (o) => wbParticles.push(Object.assign({ life: 1, decay: 0.03, r: 4, vx: 0, vy: 0, color }, o));
      const F = (o) => wbFxList.push(Object.assign({ life: 1, decay: 0.05, color, lw: 4, alpha: 1 }, o));
      const later = (ms, fn) => setTimeout(() => { if (!inBattle) return; fn(); if (!wbFxRaf) runWbFx(); }, ms);
      const travel = (n, dur, fn) => { for (let i = 0; i < n; i++) later(dur * i / Math.max(1, n - 1), () => { const t = i / Math.max(1, n - 1); fn(sx + (tx - sx) * t, sy + (ty - sy) * t, t); }); };
      const radial = (n, spd, extra) => { for (let i = 0; i < n; i++) { const a = R(0, 6.283), v = R(spd * 0.4, spd); P(Object.assign({ x: tx, y: ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v }, extra(i))); } };
      const ring = (delay, r1, col, lw) => later(delay, () => F({ type: 'ring', x: tx, y: ty, r0: 8, r1, color: col || color, lw: lw || 5, decay: 0.045 }));
      const glow = (delay, r, col) => later(delay, () => F({ type: 'glow', x: tx, y: ty, r, color: col || color, decay: 0.06, alpha: 0.9 }));
      const slash = (delay, ox, oy, ang) => later(delay, () => { const L = 70; F({ type: 'slash', x1: tx + ox - Math.cos(ang) * L, y1: ty + oy - Math.sin(ang) * L, x2: tx + ox + Math.cos(ang) * L, y2: ty + oy + Math.sin(ang) * L, lw: 7, decay: 0.07 }); });
      const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

      switch (type) {
        case 'Fire':
          travel(15, 300, (x, y) => { for (let k = 0; k < 3; k++) P({ kind: 'ember', x, y, vx: R(-1, 1), vy: R(-2, -0.2), g: -0.03, r: R(4, 9), decay: 0.05, color: pick(['#fb923c', '#fbbf24', '#ef4444']) }); });
          later(300, () => radial(34, 7, () => ({ kind: 'ember', g: -0.05, r: R(4, 10), decay: 0.032, color: pick(['#fb923c', '#fbbf24', '#ef4444', '#fff7ed']) })));
          glow(300, 110, '#fb923c'); ring(300, 90, '#fbbf24'); break;
        case 'Water':
          travel(13, 320, (x, y, t) => { const arc = Math.sin(t * Math.PI) * 55; for (let k = 0; k < 3; k++) P({ kind: 'drop', x, y: y - arc, vx: R(-1, 1), vy: R(-1, 1), g: 0.22, r: R(3, 6), decay: 0.04, color: pick(['#60a5fa', '#93c5fd', '#dbeafe']) }); });
          later(310, () => radial(28, 7, () => ({ kind: 'drop', vy: R(-7, -2), g: 0.28, r: R(3, 6), decay: 0.03, color: pick(['#38bdf8', '#7dd3fc', '#e0f2fe']) })));
          ring(310, 85, '#7dd3fc'); ring(380, 120, '#38bdf8', 3); break;
        case 'Electric':
          for (let i = 0; i < 3; i++) later(i * 90, () => F({ type: 'bolt', pts: jaggedPath(tx + R(-40, 40), -10, tx + R(-8, 8), ty, 10, 26), decay: 0.09, color: '#fde047' }));
          later(0, () => F({ type: 'bolt', pts: jaggedPath(sx, sy, tx, ty, 8, 20), decay: 0.08, color: '#facc15' }));
          later(120, () => radial(18, 8, () => ({ kind: 'star', rot: R(0, 6), vr: 0.3, g: 0.05, r: R(3, 6), decay: 0.06, color: pick(['#fde047', '#ffffff']) })));
          glow(100, 120, '#fde047'); break;
        case 'Grass':
          travel(18, 360, (x, y, t) => { for (let k = 0; k < 2; k++) P({ kind: 'leaf', x: x + Math.sin(t * 14 + k) * 14, y: y + Math.cos(t * 14 + k) * 10, vx: R(-1, 1), vy: R(-1, 1), g: 0.03, rot: R(0, 6), vr: R(-0.3, 0.3), r: R(4, 7), decay: 0.04, color: pick(['#22c55e', '#4ade80', '#16a34a', '#86efac']) }); });
          later(340, () => radial(24, 5, () => ({ kind: 'leaf', rot: R(0, 6), vr: R(-0.25, 0.25), g: 0.06, r: R(4, 8), decay: 0.028, color: pick(['#22c55e', '#4ade80', '#16a34a']) })));
          ring(340, 80, '#4ade80'); break;
        case 'Ice':
          travel(10, 280, (x, y) => { for (let k = 0; k < 2; k++) P({ kind: 'shard', x, y, vx: R(-1, 1), vy: R(-1, 1), g: 0.02, rot: R(0, 6), vr: 0.2, r: R(3, 5), decay: 0.05, color: pick(['#bae6fd', '#e0f2fe', '#7dd3fc']) }); });
          later(290, () => radial(22, 9, () => ({ kind: 'shard', rot: R(0, 6), vr: R(-0.3, 0.3), g: 0.14, r: R(4, 8), decay: 0.03, color: pick(['#bae6fd', '#ffffff', '#7dd3fc']) })));
          glow(290, 120, '#e0f2fe'); ring(290, 95, '#7dd3fc'); break;
        case 'Ghost':
          later(0, () => { for (let i = 0; i < 16; i++) { const a = R(0, 6.283), d = R(80, 130); P({ kind: 'wisp', x: tx + Math.cos(a) * d, y: ty + Math.sin(a) * d, vx: -Math.cos(a) * 3.2, vy: -Math.sin(a) * 3.2, g: 0, r: R(10, 20), decay: 0.035, color: pick(['#7c3aed', '#4c1d95', '#a78bfa']) }); } });
          glow(280, 130, '#4c1d95'); ring(300, 100, '#a78bfa', 4); break;
        case 'Psychic':
          for (let i = 0; i < 3; i++) ring(i * 110, 120 + i * 20, pick(['#f472b6', '#ec4899', '#fbcfe8']), 5);
          later(100, () => radial(14, 4, () => ({ kind: 'star', rot: R(0, 6), vr: 0.15, g: -0.02, r: R(3, 6), decay: 0.03, color: '#fbcfe8' })));
          glow(60, 120, '#ec4899'); break;
        case 'Fighting':
          slash(0, 0, 0, -0.7); slash(70, 0, 8, 0.7); slash(140, 0, -6, 0);
          later(150, () => radial(14, 9, () => ({ kind: 'star', rot: R(0, 6), vr: 0.35, g: 0.05, r: R(4, 8), decay: 0.05, color: pick(['#ffffff', '#f87171']) })));
          ring(140, 110, '#fecaca', 7); break;
        case 'Rock':
          for (let i = 0; i < 7; i++) later(i * 65, () => P({ kind: 'rock', x: tx + R(-55, 55), y: -20, vx: 0, vy: R(9, 13), g: 0.7, rot: R(0, 6), vr: R(-0.2, 0.2), r: R(8, 13), decay: 0.016, color: pick(['#a16207', '#92400e', '#78716c']) }));
          later(420, () => radial(16, 4, () => ({ kind: 'wisp', g: -0.02, r: R(10, 18), decay: 0.03, color: '#a8a29e' })));
          ring(420, 100, '#d6d3d1', 6); break;
        case 'Ground':
          later(120, () => { radial(14, 4, () => ({ kind: 'wisp', g: -0.02, r: R(12, 20), decay: 0.028, color: '#a16207' })); radial(12, 3, () => ({ kind: 'rock', vy: R(-10, -5), g: 0.5, rot: R(0, 6), vr: 0.2, r: R(4, 8), decay: 0.03, color: pick(['#a16207', '#78350f']) })); });
          ring(120, 110, '#ca8a04', 6); break;
        case 'Poison':
          travel(12, 300, (x, y) => P({ kind: 'drop', x, y: y + R(-8, 8), vx: R(-0.6, 0.6), vy: R(-1.4, -0.2), g: -0.03, r: R(4, 8), decay: 0.03, color: pick(['#a855f7', '#c084fc', '#84cc16']) }));
          later(300, () => radial(20, 3.5, () => ({ kind: 'drop', g: -0.05, r: R(4, 9), decay: 0.026, color: pick(['#a855f7', '#c084fc', '#4d7c0f']) })));
          glow(300, 100, '#7e22ce'); break;
        case 'Flying':
          slash(0, -10, -12, -0.5); slash(80, 12, 10, -0.5); slash(150, 0, 0, -0.5);
          later(120, () => radial(12, 6, () => ({ kind: 'wisp', g: 0, r: R(8, 14), decay: 0.04, color: '#e0e7ff' }))); break;
        case 'Bug':
          slash(0, -8, -6, -0.9); slash(90, 10, 6, -0.9);
          later(100, () => radial(12, 6, () => ({ kind: 'star', rot: R(0, 6), vr: 0.3, g: 0.05, r: R(3, 6), decay: 0.05, color: pick(['#a3e635', '#ecfccb']) }))); break;
        case 'Dragon':
          ring(0, 120, '#818cf8', 6); ring(110, 150, '#4f46e5', 4); slash(60, 0, 0, -0.6);
          later(60, () => radial(22, 8, () => ({ kind: 'ember', g: -0.02, r: R(4, 9), decay: 0.035, color: pick(['#6366f1', '#a5b4fc', '#c084fc']) }))); glow(60, 120, '#4f46e5'); break;
        case 'Fairy':
          later(120, () => radial(20, 5, () => ({ kind: 'star', rot: R(0, 6), vr: 0.2, g: -0.03, r: R(4, 8), decay: 0.03, color: pick(['#f9a8d4', '#fbcfe8', '#ffffff']) }))); glow(120, 110, '#f472b6'); ring(120, 90, '#f9a8d4'); break;
        case 'Dark':
          slash(0, 0, 0, -0.6); slash(80, 0, 6, 0.6);
          later(60, () => radial(14, 4, () => ({ kind: 'wisp', g: 0, r: R(10, 18), decay: 0.035, color: '#1e1b4b' }))); glow(60, 120, '#312e81'); break;
        case 'Steel':
          slash(0, 0, 0, -0.5); slash(80, 0, 0, 0.5);
          later(100, () => radial(16, 8, () => ({ kind: 'shard', rot: R(0, 6), vr: 0.25, g: 0.1, r: R(3, 6), decay: 0.04, color: pick(['#e2e8f0', '#94a3b8']) }))); ring(100, 90, '#e2e8f0'); break;
        default: // Normal and anything else: clean impact
          later(160, () => radial(16, 8, () => ({ kind: 'star', rot: R(0, 6), vr: 0.3, g: 0.05, r: R(4, 8), decay: 0.05, color: pick(['#ffffff', '#e2e8f0']) })));
          ring(160, 95, '#ffffff', 6); slash(120, 0, 0, -0.6);
      }
      if (!wbFxRaf) runWbFx();
    }

    function playImpactSfx(eff, crit) {
      try {
        const ctx = ensureAudioCtx(); if (!ctx) return;
        const t0 = ctx.currentTime, big = crit || eff >= 2;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(big ? 150 : 110, t0); o.frequency.exponentialRampToValueAtTime(38, t0 + 0.18);
        g.gain.setValueAtTime(eff < 1 ? 0.12 : (big ? 0.34 : 0.2), t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.2);
        o.connect(g); g.connect(ctx.destination); o.start(t0); o.stop(t0 + 0.22);
        const len = Math.floor(ctx.sampleRate * 0.09), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
        const n = ctx.createBufferSource(), ng = ctx.createGain(); n.buffer = buf; ng.gain.value = eff < 1 ? 0.06 : (big ? 0.22 : 0.13);
        n.connect(ng); ng.connect(ctx.destination); n.start(t0);
        if (crit) playTone(1320, 0.1, 'square', 0.07, 0.02);
        if (eff >= 2) playTone(880, 0.12, 'triangle', 0.08, 0.05);
      } catch (_) {}
    }

    function impactFeel(onEnemy, eff, isCrit) {
      const big = isCrit || eff >= 2;
      const x = onEnemy ? viewW * 0.72 : viewW * 0.28, y = onEnemy ? viewH * 0.30 : viewH * 0.56;
      playImpactSfx(eff, isCrit);
      if (!document.body.classList.contains('reduce-motion') && wbArena && big) {
        wbArena.classList.remove('impact-zoom'); void wbArena.offsetWidth; wbArena.classList.add('impact-zoom');
      }
      wbFxList.push({ type: 'ring', x, y, r0: 6, r1: big ? 125 : 70, life: 1, decay: 0.07, color: eff < 1 ? '#94a3b8' : '#ffffff', lw: big ? 8 : 4, alpha: 1 });
      const n = eff < 1 ? 4 : (big ? 16 : 8);
      for (let i = 0; i < n; i++) { const a = R(0, 6.283), v = R(3, 10); wbParticles.push({ kind: 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.05, rot: R(0, 6), vr: 0.3, life: 1, decay: 0.05, r: R(3, 8), color: isCrit ? '#fde047' : '#ffffff' }); }
      if (!wbFxRaf) runWbFx();
    }

    function showMoveBanner(name, color, fromPlayer) {
      try {
        if (!wbArena) return;
        const el = document.createElement('div');
        el.className = 'wb-move-banner ' + (fromPlayer ? 'from-player' : 'from-enemy');
        el.textContent = name; el.style.setProperty('--mv', color || '#fbbf24');
        wbArena.appendChild(el); setTimeout(() => el.remove(), 1000);
      } catch (_) {}
    }
    function showBattleBanner(title, sub, color) {
      try {
        if (!wbOverlay) return;
        const el = document.createElement('div');
        el.className = 'wb-result-banner';
        el.style.setProperty('--bn', color || '#4ade80');
        el.innerHTML = `<strong>${title}</strong>${sub ? `<span>${sub}</span>` : ''}`;
        wbOverlay.appendChild(el); setTimeout(() => el.remove(), 2200);
      } catch (_) {}
    }
    function faintFx(isEnemy) {
      const x = isEnemy ? viewW * 0.72 : viewW * 0.28, y = (isEnemy ? viewH * 0.30 : viewH * 0.56) + 40;
      playTone(420, 0.18, 'sawtooth', 0.09, 0); playTone(300, 0.2, 'sawtooth', 0.09, 0.14); playTone(190, 0.3, 'sawtooth', 0.09, 0.3);
      for (let i = 0; i < 14; i++) wbParticles.push({ kind: 'wisp', x: x + R(-30, 30), y: y + R(-10, 10), vx: R(-0.6, 0.6), vy: R(-2.4, -0.8), g: -0.01, life: 1, decay: 0.022, r: R(10, 18), color: '#94a3b8' });
      wbFxList.push({ type: 'ring', x, y: y - 30, r0: 10, r1: 90, life: 1, decay: 0.05, color: '#94a3b8', lw: 4, alpha: 1 });
      if (!wbFxRaf) runWbFx();
    }
    function levelUpBurst() {
      const x = viewW * 0.28, y = viewH * 0.56;
      playTone(659, 0.12, 'triangle', 0.12, 0); playTone(880, 0.12, 'triangle', 0.12, 0.1); playTone(1318, 0.3, 'triangle', 0.13, 0.2);
      for (let i = 0; i < 26; i++) { const a = R(0, 6.283), v = R(2, 8); wbParticles.push({ kind: 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, g: 0.04, rot: R(0, 6), vr: 0.25, life: 1, decay: 0.02, r: R(4, 9), color: '#fde047' }); }
      wbFxList.push({ type: 'ring', x, y, r0: 10, r1: 130, life: 1, decay: 0.035, color: '#fde047', lw: 6, alpha: 1 });
      if (!wbFxRaf) runWbFx();
    }

    // Trailing HP bar (ghost) + counting HP numbers
    function ensureHpGhost(fillEl) {
      const track = fillEl && fillEl.parentElement; if (!track) return null;
      let g = track.querySelector('.wb-hp-ghost');
      if (!g) { g = document.createElement('div'); g.className = 'wb-hp-ghost'; track.insertBefore(g, fillEl); }
      return g;
    }
    function tweenHpText(el, to, max) {
      if (!el) return;
      if (el._max !== max || el._shown === undefined) { el._max = max; el._shown = to; el.textContent = `${to} / ${max} HP`; return; }
      const from = el._shown; if (from === to) { el.textContent = `${to} / ${max} HP`; return; }
      cancelAnimationFrame(el._raf); const t0 = performance.now(), dur = 520;
      const step = (now) => { const k = Math.min(1, (now - t0) / dur); const v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); el._shown = v; el.textContent = `${v} / ${max} HP`; if (k < 1) el._raf = requestAnimationFrame(step); };
      el._raf = requestAnimationFrame(step);
    }

    function spawnAttackVfx(fromPlayer, color, style = 'beam') {
      setTimeout(() => flashBattleScreen(color), 140);
      const vType = typeFromColor(color);
      if (vType && style !== 'ring') { spawnTypeVfx(fromPlayer, vType, color); return; }
      const sx = fromPlayer ? viewW * 0.28 : viewW * 0.72;
      const sy = fromPlayer ? viewH * 0.56 : viewH * 0.30;
      const tx = fromPlayer ? viewW * 0.72 : viewW * 0.28;
      const ty = fromPlayer ? viewH * 0.30 : viewH * 0.56;

      if (style === 'beam') {
        for (let i = 0; i < 18; i++) {
          const t = i / 17;
          wbParticles.push({
            x: sx + (tx - sx) * t + (Math.random() - 0.5) * 14,
            y: sy + (ty - sy) * t + (Math.random() - 0.5) * 14,
            vx: (tx - sx) * 0.025 + (Math.random() - 0.5) * 2,
            vy: (ty - sy) * 0.025 + (Math.random() - 0.5) * 2,
            life: 1, decay: 0.04, r: 4 + Math.random() * 5, color
          });
        }
        spawnWbParticles(tx, ty, color, 22);
      } else if (style === 'burst') {
        spawnWbParticles(tx, ty, color, 38);
        spawnWbParticles(tx, ty, '#ffffff', 14);
      } else if (style === 'ring') {
        const cx = style === 'ring' ? (fromPlayer ? tx : sx) : tx;
        const cy = style === 'ring' ? (fromPlayer ? ty : sy) : ty;
        for (let i = 0; i < 24; i++) {
          const ang = (i / 24) * Math.PI * 2;
          wbParticles.push({
            x: cx + Math.cos(ang) * 16,
            y: cy + Math.sin(ang) * 16,
            vx: Math.cos(ang) * 3.8,
            vy: Math.sin(ang) * 3.8,
            life: 1, decay: 0.032, r: 4, color
          });
        }
      } else {
        spawnWbParticles(tx, ty, color, 26);
      }
      if (!wbFxRaf) runWbFx();
    }

    function stageMultiplier(stage) {
      if (stage > 0) return (2 + stage) / 2;
      if (stage < 0) return 2 / (2 - stage);
      return 1;
    }

    function computeTacticalDamage(attacker, defender, move, atkStages, defStages, attackerStatus) {
      const isSpecial = move.cat === 'special';
      let A = isSpecial ? attacker.stats.spa : attacker.stats.atk;
      let D = isSpecial ? defender.stats.spd : defender.stats.def;
      A *= stageMultiplier(atkStages.atk || 0);
      D *= stageMultiplier(defStages.def || 0);
      if (attackerStatus === 'BRN' && !isSpecial) A *= 0.65;

      const atkTypes = getSpeciesTypes(attacker.id);
      const defTypes = getSpeciesTypes(defender.id);
      const stab = atkTypes.includes(move.type) ? 1.5 : 1.0;
      const eff = getTypeEffectiveness(move.type, defTypes);
      if (eff === 0) return { dmg: 0, eff: 0, isCrit: false };

      // V24: Held Item, Weather & Sanctuary Bond modifiers + Balanced Pacing
      let itemMult = 1.0;
      let bondCritBonus = 0;
      if (attacker === playerMon) {
        const save = loadSave() || {};
        const held = save.equippedGear || null;
        if (held === 'charcoal' && move.type === 'Fire') itemMult = 1.22;
        else if (held === 'mysticWater' && move.type === 'Water') itemMult = 1.22;
        else if (held === 'miracleSeed' && move.type === 'Grass') itemMult = 1.22;
        else if (held === 'magnet' && move.type === 'Electric') itemMult = 1.22;
        else if (held === 'muscleBand' && !isSpecial) itemMult = 1.14;
        else if (held === 'wiseGlasses' && isSpecial) itemMult = 1.14;
        const care = save.sanctuaryCare && save.sanctuaryCare[playerMon.uid];
        if (care && (care.bondLv || 1) >= 5) bondCritBonus = 0.12;
        else if (care && (care.bondLv || 1) >= 3) bondCritBonus = 0.07;
      }
      let weatherMult = 1.0;
      const curW = window.__PA_WEATHER || 'clear';
      if (curW === 'rain') {
        if (move.type === 'Water') weatherMult = 1.25;
        else if (move.type === 'Fire') weatherMult = 0.80;
      } else if (curW === 'sun') {
        if (move.type === 'Fire') weatherMult = 1.25;
        else if (move.type === 'Water') weatherMult = 0.80;
      }
      const critChance = 0.06 + (move.critBonus || 0) + bondCritBonus;
      const isCrit = Math.random() < critChance;
      const critMult = isCrit ? 1.35 : 1.0;
      const randFactor = 0.88 + Math.random() * 0.12;
      const paceScale = 0.56;
      const stabBalanced = stab > 1 ? 1.3 : 1.0;
      const base = (((2 * attacker.lv / 5 + 2) * move.power * (A / Math.max(1, D))) / 50) + 2;
      let dmg = Math.max(1, Math.floor(base * stabBalanced * eff * critMult * randFactor * itemMult * weatherMult * paceScale));
      // Prevent accidental 1-hit KOs between similarly-leveled Pokémon (unless 4x super effective)
      const lvDiff = (attacker.lv || 5) - (defender.lv || 5);
      if (lvDiff <= 5 && eff < 4 && defender.maxHp) {
        const cap = Math.max(2, Math.floor(defender.maxHp * (eff >= 2 ? 0.62 : 0.45)));
        if (dmg > cap) dmg = cap;
      }
      return { dmg, eff, isCrit };
    }

    const STATUS_INFO = {
      BRN: { icon: '🔥', word: 'burned',         label: 'BRN', color: '#fb923c', tone: 220 },
      PAR: { icon: '⚡', word: 'paralyzed',      label: 'PAR', color: '#facc15', tone: 880 },
      PSN: { icon: '☠️', word: 'poisoned',       label: 'PSN', color: '#c084fc', tone: 180 },
      SLP: { icon: '💤', word: 'put to sleep',   label: 'SLP', color: '#93c5fd', tone: 330 },
      FRZ: { icon: '❄️', word: 'frozen solid',   label: 'FRZ', color: '#67e8f9', tone: 1040 },
      CNF: { icon: '💫', word: 'confused',       label: 'CNF', color: '#f9a8d4', tone: 500 }
    };
    function renderStatusBadges(el, status, stages) {
      if (!el) return;
      let out = '';
      if (status) {
        const si = STATUS_INFO[status];
        out += `<span class="wb-st-pill st-${status.toLowerCase()}">${si ? si.icon + ' ' : ''}${status}</span>`;
      }
      if (stages.atk > 0) out += `<span class="wb-st-pill st-buff">ATK+${stages.atk}</span>`;
      if (stages.def > 0) out += `<span class="wb-st-pill st-buff">DEF+${stages.def}</span>`;
      el.innerHTML = out;
    }

    function renderMoveButtons() {
      if (!activeWild) return;
      const moves = getMovesForMon(playerMon);
      const enemyTypes = getSpeciesTypes(activeWild.id);
      // Work out the strongest damaging option so new players get a gentle nudge.
      let bestIdx = -1, bestScore = 0;
      moves.forEach((m, i) => {
        if (!m || m.cat === 'status' || m.cat === 'buff' || !(m.power > 0)) return;
        const sc = m.power * getTypeEffectiveness(m.type, enemyTypes) * (getSpeciesTypes(playerMon.id).includes(m.type) ? 1.5 : 1);
        if (sc > bestScore) { bestScore = sc; bestIdx = i; }
      });

      wbMoveBtns.forEach((btn, idx) => {
        if (!btn) return;
        const mv = moves[idx];
        if (!mv) {
          btn.classList.add('empty-slot');
          btn.innerHTML = '<div class="wb-mv-top"><span class="wb-mv-name">— Empty Slot —</span></div><div class="wb-mv-bot"><span class="wb-mv-type">LEVEL UP</span></div>';
          return;
        }
        btn.classList.remove('empty-slot');
        const typeColor = TYPE_COLORS[mv.type] || '#64748b';
        let effLabel = `${mv.power} PWR`;
        let effClass = 'eff-neutral';

        if (mv.cat === 'status') {
          effLabel = `STATUS · ${mv.status}`;
          effClass = 'eff-status';
        } else if (mv.cat === 'buff') {
          effLabel = `BUFF · ${mv.buff.toUpperCase()}▲`;
          effClass = 'eff-status';
        } else {
          const eff = getTypeEffectiveness(mv.type, enemyTypes);
          if (eff >= 2) { effLabel = `${eff}× SUPER!`; effClass = 'eff-super'; }
          else if (eff === 0) { effLabel = '0× IMMUNE'; effClass = 'eff-immune'; }
          else if (eff < 1) { effLabel = `${eff}× RESIST`; effClass = 'eff-resist'; }
        }

        btn.style.borderColor = `${typeColor}88`;
        btn.innerHTML = `
          <div class="wb-mv-top">
            <span class="wb-mv-name">${mv.icon} ${mv.name}</span>
          </div>
          <div class="wb-mv-meta">
            <span class="wb-mv-type" style="background:${typeColor};">${mv.type}</span>
            <span class="wb-mv-eff ${effClass}">${idx === bestIdx && moves.filter(Boolean).length > 1 ? '★ ' : ''}${effLabel}</span>
          </div>
        `;
        btn.setAttribute('aria-label', `${mv.name}, ${mv.type}, ${effLabel}. Shortcut ${idx + 1}`);
      });
    }

    window.addEventListener('keydown', (e) => {
      if (!inBattle || e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[1-4]$/.test(e.key)) {
        const b = wbMoveBtns[Number(e.key) - 1];
        if (b && !b.disabled && !b.classList.contains('empty-slot')) { e.preventDefault(); b.click(); }
      } else if (e.key.toLowerCase() === 'c') {
        const cb = document.getElementById('wb-btn-ball'); if (cb && !cb.disabled) cb.click();
      }
    });
    if (wbLog) { wbLog.setAttribute('aria-live', 'polite'); wbLog.setAttribute('role', 'status'); }

    function updateBattleHud() {
      fixHp(playerMon); if (activeWild) fixHp(activeWild);
      if (!activeWild) return;
      ensureValidBallSelected();
      const ePct = Math.max(0, Math.round((activeWild.hp / activeWild.maxHp) * 100));
      const pPct = Math.max(0, Math.round((playerMon.hp / playerMon.maxHp) * 100));

      wbEnemyHpFill.style.width = `${ePct}%`;
      wbEnemyHpFill.className = `wb-hp-fill ${ePct <= 25 ? 'low' : ePct <= 55 ? 'mid' : ''}`;
      tweenHpText(wbEnemyHpText, Math.max(0, activeWild.hp), activeWild.maxHp);
      { const g = ensureHpGhost(wbEnemyHpFill); if (g) g.style.width = `${ePct}%`; }
      wbEnemyNature.textContent = `${activeWild.nature.name} Nature${battleRazzActive ? ' · 🍓 Razz' : ''}`;
      if (wbEnemyTypesEl) wbEnemyTypesEl.innerHTML = renderTypePillsHtml(activeWild.id);
      renderStatusBadges(wbEnemyStatusEl, battleState.enemyStatus, battleState.enemyStages);
      wbEnemyImg.dataset.st = battleState.enemyStatus || '';

      wbPlayerHpFill.style.width = `${pPct}%`;
      wbPlayerHpFill.className = `wb-hp-fill ${pPct <= 25 ? 'low' : pPct <= 55 ? 'mid' : ''}`;
      tweenHpText(wbPlayerHpText, Math.max(0, playerMon.hp), playerMon.maxHp);
      { const g = ensureHpGhost(wbPlayerHpFill); if (g) g.style.width = `${pPct}%`; }
      wbPlayerNature.textContent = `${playerMon.nature.name} Nature`;
      if (wbPlayerTypesEl) wbPlayerTypesEl.innerHTML = renderTypePillsHtml(playerMon.id);
      renderStatusBadges(wbPlayerStatusEl, battleState.playerStatus, battleState.playerStages);
      wbPlayerImg.dataset.st = battleState.playerStatus || '';

      const bDef = ITEM_DEFS[selectedBallKey] || ITEM_DEFS.pokeball;
      const bQty = inventory[selectedBallKey] || 0;
      const bSvg = getPokeballSvg(selectedBallKey);
      const wbTopBallSvg = document.getElementById('wb-top-ball-svg');
      const wbCatchOddsEl = document.getElementById('wb-catch-odds');
      if (wbTopBallSvg) wbTopBallSvg.innerHTML = bSvg;
      wbBallsLeft.textContent = totalBalls();
      wbCycleBall.innerHTML = `<span class="wb-inline-ball">${bSvg}</span><span>${bDef.name.replace(' Ball', '')} (${bQty})</span>`;
      wbBtnBall.innerHTML = `<span class="wb-inline-ball">${bSvg}</span><span>Catch</span>`;
      if (wbCatchOddsEl) {
        if (activeGymBattle) {
          wbCatchOddsEl.textContent = `🏛️ GYM ${activeGymBattle.monIdx + 1}/${activeGymBattle.team.length}`;
        } else {
          const hpRatio = Math.max(0, activeWild.hp / Math.max(1, activeWild.maxHp));
          const baseC = 0.36 + (1 - hpRatio) * 0.48;
          const razzM = battleRazzActive ? 1.35 : 1.0;
          const statM = (battleState.enemyStatus === 'SLP' || battleState.enemyStatus === 'FRZ') ? 1.40 : (battleState.enemyStatus ? 1.25 : 1.0);
          const pct = bDef.ballMod >= 100 ? 100 : Math.min(98, Math.round(baseC * (bDef.ballMod || 1) * razzM * statM * 100));
          wbCatchOddsEl.textContent = `🎯 ${pct}%`;
        }
      }
      wbBtnRazz.textContent = `🍓 Razz (${inventory.razz || 0})`;
      wbBtnRazz.classList.toggle('active-boost', battleRazzActive);
      wbBtnHeal.textContent = `🧪 Heal (${totalHeals()})`;
      renderMoveButtons();
      refreshTopHud();
    }

    function setBattleButtonsEnabled(enabled) {
      battleBusy = !enabled;
      wbMoveBtns.forEach(b => { if (b) b.disabled = !enabled; });
      wbBtnBall.disabled = !enabled || !!activeGymBattle || totalBalls() <= 0;
      if (wbBtnSwitch) wbBtnSwitch.disabled = !enabled || partyAliveOthers().length === 0;
      wbBtnRun.disabled = !enabled;
      wbCycleBall.disabled = !enabled;
      wbBtnRazz.disabled = !enabled || battleRazzActive || (inventory.razz || 0) <= 0;
      wbBtnHeal.disabled = !enabled || totalHeals() <= 0 || playerMon.hp >= playerMon.maxHp;
    }

    function expNeededForLv(lv) {
      const n = Math.max(1, Number(lv) || 1);
      return Math.floor(1.15 * n * n * n);
    }

    function grantVictoryRewards(wildMon) {
      const sp = (wildMon && SPECIES_DB[wildMon.id]) || SPECIES_DB[16];
      if (sp && sp.evYield && playerMon.evs) {
        try { awardEVs(playerMon.evs, sp.evYield); } catch (_) {}
      }
      const lvVal = (wildMon && Number(wildMon.lv)) || 5;
      const underdogMult = lvVal > (playerMon.lv || 5) ? 1.15 : 1.0;
      const rareMult = (wildMon && wildMon.isRareBonus) ? 1.25 : 1.0;
      const gymMult = activeGymBattle ? 1.50 : 1.0;
      const expGain = Math.floor(((lvVal * 10) + 12) * underdogMult * rareMult * gymMult);
      playerMon.exp = (Number(playerMon.exp) || 0) + expGain;
      const oldLv = playerMon.lv;
      let leveled = false;
      while (playerMon.exp >= expNeededForLv(playerMon.lv + 1) && playerMon.lv < 100) {
        playerMon.lv++;
        leveled = true;
        const oldMax = playerMon.maxHp;
        playerMon.stats = calcAuthenticStats(playerMon.id, playerMon.lv, playerMon.ivs, playerMon.evs, playerMon.nature);
        playerMon.maxHp = playerMon.stats.hp;
        playerMon.hp += Math.max(1, playerMon.maxHp - oldMax);
      }
      if (leveled) checkLevelUpMoves(playerMon, oldLv, playerMon.lv);
      if (leveled && window.__EVOS) {
        const evo = window.__EVOS.levelEvo(playerMon.id, playerMon.lv);
        const sv0 = loadSave() || {};
        const declinedAt = (sv0.evoDeclined || {})[playerMon.uid] || 0;
        if (evo && SPECIES_DB[evo.to] && declinedAt < playerMon.lv) pendingEvolution = { uid: playerMon.uid, toId: evo.to };
      }
      if (window.__advanceHatcheryEggs) window.__advanceHatcheryEggs(16);
      saveExploreState();
      refreshTopHud();
      return { expGain, leveled };
    }


    // ===== v25.3 ALPHA ROUTE BOSSES =====
    const ALPHA_TABLE = {
      route1: 20, route2: 15, route3: 22, route4: 24, route5: 44, route6: 55, route7: 59, route8: 38, route9: 75, route10: 82,
      route11: 97, route12: 143, route13: 85, route14: 45, route15: 123, route16: 53, route17: 57, route18: 22, route19: 130, route20: 126,
      route21: 131, route22: 34, route23: 68, route24: 64, route25: 148, route26: 149
    };
    const ALPHA_COOLDOWN_MS = 20 * 60 * 1000;

    // ===== v25.8 LEGENDARY HUNTS =====
    // Each legendary waits at one spot once you've reached the right point in the story.
    // It fights like an Alpha; if it faints it flees and comes back after the cooldown. Catch it to keep it.
    const LEGENDS = [
      { id: 145, rid: 'route10', lv: 34, unlock: 'Earn the Thunder Badge', need: s => (s.badges || []).includes('vermilion') },
      { id: 144, rid: 'route19', lv: 42, unlock: 'Earn the Soul Badge', need: s => (s.badges || []).includes('fuchsia') },
      { id: 146, rid: 'route23', lv: 50, unlock: 'Earn all 8 Gym Badges', need: s => (s.badges || []).length >= 8 },
      { id: 150, rid: 'route26', lv: 70, unlock: 'Become the Indigo Champion', need: s => !!s.hallOfFame },
      { id: 151, rid: 'route1', lv: 50, unlock: 'Catch Zapdos, Articuno, Moltres and Mewtwo', need: s => [144, 145, 146, 150].every(i => ((s.legendaries || {})[i] || {}).caught) }
    ];
    function legendFor(rid, s) {
      s = s || loadSave() || {};
      const L = LEGENDS.find(l => l.rid === rid); if (!L) return null;
      const rec = (s.legendaries || {})[L.id] || {};
      if (rec.caught || !L.need(s)) return null;
      return { L, rec };
    }
    function legendStatus() {
      const s = loadSave() || {};
      return LEGENDS.map(L => { const rec = (s.legendaries || {})[L.id] || {}; return { id: L.id, name: SPECIES_DB[L.id].name, rid: L.rid, routeName: (ROUTE_TABLES[L.rid] || {}).name || L.rid, lv: L.lv, unlock: L.unlock, unlocked: L.need(s), caught: !!rec.caught, fled: rec.fled || 0 }; });
    }
    function recordLegend(mon, caught) {
      const s = loadSave() || {};
      s.legendaries = s.legendaries || {};
      const rec = s.legendaries[mon.id] || {};
      if (caught) { rec.caught = true; rec.caughtAt = Date.now(); } else { rec.at = Date.now(); rec.fled = (rec.fled || 0) + 1; }
      s.legendaries[mon.id] = rec;
      writeSave(s);
      if (window.__EXPLORE_WORLD && window.__EXPLORE_WORLD.onAlphaDone) window.__EXPLORE_WORLD.onAlphaDone(mon.alphaRid);
      setTimeout(() => showToast(caught ? `🌟 You caught the legendary ${mon.name}!` : `${mon.name} fled! It will return to ${(ROUTE_TABLES[mon.alphaRid] || {}).name || 'its home'} in about 20 minutes.`), 400);
    }

    function alphaInfo(rid) {
      const rt = ROUTE_TABLES[rid]; const id = ALPHA_TABLE[rid];
      if (!rt || !id || !SPECIES_DB[id]) return null;
      const lg = legendFor(rid);
      if (lg) {
        const ready = !lg.rec.at || (Date.now() - lg.rec.at) > ALPHA_COOLDOWN_MS;
        return { rid, id: lg.L.id, name: SPECIES_DB[lg.L.id].name, lv: lg.L.lv, wins: 0, ready, legendary: true, returnsInMin: ready ? 0 : Math.ceil((ALPHA_COOLDOWN_MS - (Date.now() - lg.rec.at)) / 60000) };
      }
      const maxLv = Math.max(...rt.standard.map(s => s.maxLv), rt.rareBonus ? rt.rareBonus.maxLv : 0);
      const s = loadSave() || {};
      const rec = (s.alphas || {})[rid] || {};
      const ready = !rec.at || (Date.now() - rec.at) > ALPHA_COOLDOWN_MS;
      return { rid, id, name: SPECIES_DB[id].name, lv: Math.min(80, maxLv + 5 + Math.min(6, (rec.wins || 0) * 2)), wins: rec.wins || 0, ready, returnsInMin: ready ? 0 : Math.ceil((ALPHA_COOLDOWN_MS - (Date.now() - rec.at)) / 60000) };
    }
    function createAlphaMon(rid) {
      const info = alphaInfo(rid); if (!info) return null;
      const sp = SPECIES_DB[info.id];
      const ivs = rollIVs();
      ['hp', 'atk', 'def', 'spa', 'spd', 'spe'].sort(() => Math.random() - 0.5).slice(0, 3).forEach(k => { ivs[k] = 31; });
      const nature = rollNature();
      const stats = calcAuthenticStats(info.id, info.lv, ivs, zeroEVs(), nature);
      const boosted = Object.assign({}, stats, { atk: Math.round(stats.atk * 1.15), spa: Math.round(stats.spa * 1.15), def: Math.round(stats.def * 1.1), spd: Math.round(stats.spd * 1.1) });
      return {
        uid: 'alpha_' + rid, id: info.id, name: sp.name, loco: sp.loco, lv: info.lv, ivs, evs: zeroEVs(), nature, stats: boosted,
        hp: stats.hp * (info.legendary ? 1.6 : 2), maxHp: stats.hp * (info.legendary ? 1.6 : 2), isShiny: Math.random() < SHINY_RATE * (info.legendary ? 1 : 2), isRareBonus: false, isAlpha: true, isLegendaryHunt: !!info.legendary, alphaRid: rid,
        enraged: false, alphaTurn: 0, charged: false, color: sp.color, x: 0, y: 0, mode: 'wander', domEl: null
      };
    }
    function startAlphaBattle(rid) {
      if (inBattle) return false;
      const info = alphaInfo(rid);
      if (!info || !info.ready) return false;
      const mon = createAlphaMon(rid); if (!mon) return false;
      startWildBattle(mon);
      return true;
    }
    function recordAlphaWin(rid, caught) {
      const s = loadSave() || {};
      s.alphas = s.alphas || {};
      const rec = s.alphas[rid] || { wins: 0 };
      rec.wins = (rec.wins || 0) + 1; rec.at = Date.now(); if (caught) rec.caught = true;
      s.alphas[rid] = rec;
      writeSave(s);
      if (window.__EXPLORE_WORLD && window.__EXPLORE_WORLD.onAlphaDone) window.__EXPLORE_WORLD.onAlphaDone(rid);
      return rec;
    }
    function grantAlphaRewards(mon, caught) {
      if (mon.isLegendaryHunt) { recordLegend(mon, caught); return; }
      const rec = recordAlphaWin(mon.alphaRid, caught);
      const first = rec.wins === 1;
      const stones = ['fireStone', 'waterStone', 'thunderStone', 'leafStone'];
      const rewards = { coins: 250 + mon.lv * 12 + (first ? 500 : 0), ultraball: first ? 3 : 1 };
      const stone = stones[Math.floor(Math.random() * stones.length)];
      if (first || Math.random() < 0.5) rewards[stone] = 1;
      Object.entries(rewards).forEach(([k, v]) => { inventory[k] = (inventory[k] || 0) + v; });
      saveExploreState(); refreshTopHud();
      const names = { coins: 'coins', ultraball: 'Ultra Ball', fireStone: 'Fire Stone', waterStone: 'Water Stone', thunderStone: 'Thunder Stone', leafStone: 'Leaf Stone' };
      const txt = Object.entries(rewards).map(([k, v]) => k === 'coins' ? `${v} coins` : `${v}× ${names[k]}`).join(' + ');
      setTimeout(() => showToast(`👑 Alpha ${mon.name} ${caught ? 'caught' : 'defeated'}! ${first ? 'First clear bonus! ' : ''}${txt}`), 400);
    }


    // ===== v25.4 EVOLUTION =====
    let pendingEvolution = null;
    function applyEvolution(uid, toId) {
      if (uid === playerMon.uid) saveExploreState();
      const s = loadSave() || {};
      const list = Array.isArray(s.caughtList) ? s.caughtList : [];
      const entry = list.find(m => m.uid === uid);
      if (!entry || !SPECIES_DB[toId]) return null;
      const before = normalizeBoxEntry(entry);
      const ratio = before.maxHp ? Math.max(0, before.hp) / before.maxHp : 1;
      entry.id = toId;
      entry.name = SPECIES_DB[toId].name;
      const after = normalizeBoxEntry(entry);
      entry.maxHp = after.maxHp;
      entry.hp = Math.max(1, Math.round(after.maxHp * ratio));
      registerDex(s, before.id, !!entry.isShiny); // keep the pre-evolution entry
      registerDex(s, toId, !!entry.isShiny);
      entry.evolvedFrom = (entry.evolvedFrom || []).concat([before.id]);
      if (s.evoDeclined) delete s.evoDeclined[uid];
      s.totalEvolutions = (s.totalEvolutions || 0) + 1;
      s.caughtList = autoSortStorageList(list);
      if (s.activePartnerUid === uid) { s.activePartnerId = toId; s.activePartnerName = entry.name; }
      writeSave(s);
      if (uid === playerMon.uid) switchActivePartner(normalizeBoxEntry(entry));
      refreshTopHud();
      return entry;
    }
    async function evolveMon(uid, toId, opts = {}) {
      const mon = getStorageBox().find(m => m.uid === uid);
      if (!mon || !SPECIES_DB[toId]) return false;
      let evolved = true;
      if (window.__playEvolution) evolved = await window.__playEvolution({ fromId: mon.id, toId, shiny: mon.isShiny, name: mon.name, newName: SPECIES_DB[toId].name, cancelable: opts.cancelable !== false });
      if (evolved) applyEvolution(uid, toId);
      else if (opts.onDecline) opts.onDecline();
      return evolved;
    }
    function runPendingEvolution(then) {
      if (!pendingEvolution) { if (then) then(); return; }
      const floor = document.getElementById('gym-floor-overlay');
      if (inBattle || (floor && !floor.classList.contains('hidden')) || document.querySelector('.gs-overlay, .hx-cine, .evo-scene')) { setTimeout(() => runPendingEvolution(then), 1500); return; }
      const pe = pendingEvolution; pendingEvolution = null;
      evolveMon(pe.uid, pe.toId, { onDecline: () => { const s = loadSave() || {}; s.evoDeclined = s.evoDeclined || {}; s.evoDeclined[pe.uid] = playerMon.lv; writeSave(s); } }).then(() => { if (then) then(); });
    }
    window.__evolveMon = evolveMon;

    function startWildBattle(wildMon) {
      if (inBattle) return;
      inBattle = true;
      activeWild = wildMon;
      battleRazzActive = false;
      battleState.playerStatus = null;
      battleState.enemyStatus = null;
      battleState.playerStages = { atk: 0, def: 0 };
      battleState.enemyStages = { atk: 0, def: 0 };
      if (wildMon.mode === 'sleep') { battleState.enemyStatus = 'SLP'; battleState.enemySleepCount = 0; wildMon.sneakCaught = true; }
      if (wbOverlay) { wbOverlay.classList.toggle('is-alpha', !!wildMon.isAlpha); wbOverlay.classList.toggle('is-legend', !!wildMon.isLegendaryHunt); wbOverlay.classList.remove('is-enraged'); }
      if (window.__EXPLORE_WORLD) window.__EXPLORE_WORLD.onSeen(wildMon.id);
      input.dx = 0; input.dy = 0; input.mag = 0;

      const curRoute = ROUTE_TABLES[ACTIVE_ROUTE_ID] || ROUTE_TABLES.route1;
      if (wbRouteTag) wbRouteTag.textContent = `🌿 ${curRoute.name.toUpperCase()} · ${curRoute.biome.toUpperCase()}`;

      // Route-themed battle backdrop tint
      if (wbBgLayer) {
        const bgGrad = curRoute.biome.includes('Volcan') || curRoute.biome.includes('Ash')
          ? 'radial-gradient(circle at 70% 25%, rgba(239,68,68,0.45), rgba(15,23,42,0.92) 70%)'
          : curRoute.biome.includes('Sea') || curRoute.biome.includes('Bay') || curRoute.biome.includes('Channel')
          ? 'radial-gradient(circle at 70% 25%, rgba(14,165,233,0.45), rgba(7,18,38,0.94) 70%)'
          : curRoute.biome.includes('Dusk') || curRoute.biome.includes('Mist')
          ? 'radial-gradient(circle at 70% 25%, rgba(139,92,246,0.42), rgba(11,14,32,0.95) 70%)'
          : 'radial-gradient(circle at 70% 25%, rgba(34,197,94,0.34), rgba(8,18,34,0.94) 70%)';
        const bd = biomeBackdropFor(curRoute.biome);
        setBattleBackdrop(bd.img, bd.glow);
      }

      if (window.__startBattleMusic) window.__startBattleMusic();
      // Dramatic overworld zoom + flash + battle start fanfare
      camera.targetZoom = 1.42;
      battleFlash.classList.remove('trigger');
      void battleFlash.offsetWidth;
      battleFlash.classList.add('trigger');
      playTone(392.00, 0.09, 'sawtooth', 0.11, 0);
      playTone(493.88, 0.09, 'sawtooth', 0.11, 0.08);
      playTone(587.33, 0.09, 'sawtooth', 0.11, 0.16);
      playTone(783.99, 0.24, 'triangle', 0.14, 0.24);

      setTimeout(() => {
        wbEnemyName.textContent = wildMon.isShiny ? `${wildMon.name} ✨` : wildMon.name;
        wbEnemyLv.textContent = `Lv. ${wildMon.lv}`;
        wbEnemyImg.src = homeArt(wildMon.id, wildMon.isShiny);
        wbEnemyImg.className = 'wb-sprite intro-silhouette';
        wbPokeballActor.className = 'wb-pokeball-actor hidden';

        wbPlayerName.textContent = playerMon.isShiny ? `${playerMon.name} ✨` : playerMon.name;
        wbPlayerLv.textContent = `Lv. ${playerMon.lv}`;
        wbPlayerImg.src = homeArt(playerMon.id, playerMon.isShiny);
        wbPlayerImg.className = 'wb-sprite';
        wbPlayerImg.style.opacity = '0';

        wbLog.textContent = wildMon.isLegendaryHunt ? `🌟 The legendary ${wildMon.isShiny ? '✨ Shiny ' : ''}${wildMon.name} appears!` : wildMon.isAlpha ? `👑 The Alpha ${wildMon.isShiny ? '✨ Shiny ' : ''}${wildMon.name} awakens!` : `${wildMon.isRareBonus ? '💎 RARE ENCOUNTER! ' : ''}A wild ${wildMon.isShiny ? '✨ Shiny ' : ''}${wildMon.name} appeared!`;
        updateBattleHud();
        setBattleButtonsEnabled(false);

        // Configure & trigger Cinematic Anime Encounter Banner
        if (wbCineTag) {
          wbCineTag.textContent = wildMon.isShiny ? '✨ SHINY ENCOUNTER ✨' : (wildMon.isRareBonus ? '💎 RARE ENCOUNTER' : '⚔️ WILD ENCOUNTER');
        }
        if (wbCineTitle) wbCineTitle.textContent = `${wildMon.name.toUpperCase()} APPEARED!`;
        if (wbCineSub) wbCineSub.textContent = `Lv. ${wildMon.lv} · ${curRoute.name} · ${getSpeciesTypes(wildMon.id).join(' / ')}`;

        wbOverlay.classList.remove('hidden');
        if (wbCineIntro) {
          wbCineIntro.classList.remove('hidden', 'active');
          void wbCineIntro.offsetWidth;
          wbCineIntro.classList.add('active');
        }

        // Beat 1: Silhouette reveals wild Pokémon + Cry + Shiny/Rare burst
        setTimeout(() => {
          wbEnemyImg.className = 'wb-sprite intro-reveal';
          playCry(wildMon.id);
          if (wildMon.isShiny) {
            spawnWbParticles(viewW * 0.72, viewH * 0.30, '#fde047', 40);
            spawnFloatingPop('✨ SHINY!', true, 'is-callout');
          } else if (wildMon.isRareBonus) {
            spawnWbParticles(viewW * 0.72, viewH * 0.30, '#38bdf8', 32);
          }
        }, 380);

        // Beat 2: Partner Poké Ball Flash Launch + Unlock Controls
        setTimeout(() => {
          if (wbCineIntro) wbCineIntro.classList.add('hidden');
          wbPlayerImg.style.opacity = '1';
          triggerPlayerLaunchAnim();
          playTone(620, 0.1, 'triangle', 0.1, 0);
          spawnWbParticles(viewW * 0.28, viewH * 0.56, playerMon.accent || '#38bdf8', 20);
          if (wildMon.isLegendaryHunt) { wbLog.textContent = `The legendary ${wildMon.name} won't go down easily. Go, ${playerMon.name}!`; } else if (wildMon.isAlpha) { wbLog.textContent = `The Alpha ${wildMon.name} roars! It's far stronger than normal. Go, ${playerMon.name}!`; } else
          wbLog.textContent = wildMon.sneakCaught ? `You snuck up on a sleeping ${wildMon.name}! It's still asleep. Go, ${playerMon.name}!` : `Go, ${playerMon.name}! Choose your move!`;
          setBattleButtonsEnabled(true);
        }, 980);
      }, 260);
    }

    function endWildBattle(respawn = false, despawnCaught = false) {
      try {
        if (window.__stopBattleMusic) window.__stopBattleMusic();
        const wasGym = !!activeGymBattle;
        const floorLoseCb = (activeGymBattle && activeGymBattle.isFloorStage && playerMon.hp <= 0) ? activeGymBattle.onStageFleeOrLose : null;
        if (!wasGym && activeWild && activeWild.isAlpha) {
          if (wbOverlay) wbOverlay.classList.remove('is-alpha', 'is-enraged');
        } else if (!wasGym && activeWild) {
          if (despawnCaught) despawnWildMon(activeWild);
          else if (respawn) respawnOneWild(activeWild);
          else {
            // v25.2: the Pokémon you escaped from backs off instead of re-engaging immediately
            const w = activeWild;
            w.noticed = false; w.emote = null; w.reactT = 0; w.mode = 'wander'; w.calmT = 6;
            const ang = Math.atan2(w.y - playerMon.y, w.x - playerMon.x) || 0;
            for (let d = 90; d >= 30; d -= 20) {
              const nx = w.x + Math.cos(ang) * d, ny = w.y + Math.sin(ang) * d;
              if (!collidesAt(nx, ny)) { w.x = nx; w.y = ny; w.homeX = nx; w.homeY = ny; break; }
            }
          }
        }
        if (wasGym && gymRun) {
          gymRun.pending = false;
          const w = gymRun.activeActor;
          if (w && wildSpawns.includes(w)) {
            w.noticed = false; w.emote = null; w.reactT = 0; w.calmT = 5;
            if (!w.gymBoss) { w.x = w.homeX; w.y = w.homeY; }
          }
        }
        // nobody pounces the instant a battle ends
        wildSpawns.forEach(o => { if (o.temper === 'charge') { o.noticed = false; o.calmT = Math.max(o.calmT || 0, 4); } });
      } catch (e) { console.error('endWildBattle cleanup:', e); }
      if (wbOverlay) wbOverlay.classList.add('hidden');
      if (wbCineIntro) wbCineIntro.classList.add('hidden');
      if (wbEnemyImg) wbEnemyImg.classList.remove('fainted', 'captured');
      inBattle = false;
      activeWild = null;
      activeGymBattle = null;
      battleRazzActive = false;
      battleBusy = false;
      camera.targetZoom = 1;
      encounterCooldown = 2.0;
      if (pendingEvolution) setTimeout(() => runPendingEvolution(() => { if (pendingMoveLearnQueue.length) setTimeout(processPendingMoveLearns, 320); }), 600);
      else if (pendingMoveLearnQueue.length) setTimeout(processPendingMoveLearns, 320);
      if (window.__refreshV20Hud) {
        try { window.__refreshV20Hud(); } catch (_) {}
      }
      if (playerMon.hp <= 0) {
        playerMon.hp = playerMon.maxHp;
        refreshTopHud();
        saveExploreState();
        showToast(`${playerMon.name} recovered its energy!`);
        if (typeof floorLoseCb === 'function') floorLoseCb();
      }
    }



    // =========================================================================
    // v26 GYM ARENAS: walk the gym like a route, beat the guardians, then the Apex
    // =========================================================================
    function makeGuardian(spec, spot, idx) {
      const isBoss = idx === 'boss';
      const sp = SPECIES_DB[spec.id] || SPECIES_DB[25];
      const ivs = { hp: 20, atk: 20, def: 20, spa: 20, spd: 20, spe: 20 };
      const nature = getNatureObj('Hardy');
      const stats = calcAuthenticStats(spec.id, spec.lv, ivs, zeroEVs(), nature);
      const domEl = document.createElement('img');
      domEl.className = 'overworld-mon-actor' + (isBoss ? ' is-gym-boss' : ' is-guardian');
      domEl.alt = sp.name;
      domEl.draggable = false;
      spriteLayer.appendChild(domEl);
      setAnimatedSpriteSrc(domEl, spec.id, false);
      return {
        uid: isBoss ? 9099 : 9000 + idx, id: spec.id, name: sp.name, loco: sp.loco, lv: spec.lv,
        ivs, evs: zeroEVs(), nature, stats, hp: stats.hp, maxHp: stats.hp, isShiny: false, isRareBonus: false, color: sp.color,
        x: spot.x, y: spot.y, homeX: spot.x, homeY: spot.y, vx: 0, vy: 0, targetVx: 0, targetVy: 0,
        wanderAng: Math.random() * Math.PI * 2, aiState: 'idle',
        temper: isBoss ? 'calm' : (idx % 2 ? 'curious' : 'charge'),
        mode: isBoss ? 'sleep' : 'wander',
        noticed: false, reactT: 0, emote: null, hidden: false, teleportCd: 99, zzzT: 0, isNight: false,
        aiTimer: 0.6 + Math.random() * 2, lookTimer: 1.2 + Math.random() * 2.2, stride: Math.random() * Math.PI * 2,
        lastStepSign: 1, facingLeft: spot.x > WORLD_W / 2, faceScale: spot.x > WORLD_W / 2 ? 1 : -1, moveBlend: 0, leanDeg: 0, skewDeg: 0,
        leashBase: isBoss ? 26 : 110, sizeMul: isBoss ? 1.6 : 1.05,
        gymIdx: isBoss ? undefined : idx, gymBoss: isBoss, domEl
      };
    }

    function enterGymArena(gym, opts = {}) {
      const GA = window.__GYM_ARENA;
      if (!GA || !gym) return false;
      if (gymRun) exitGymArena(false);
      ensureExploreActiveForBattle();
      if (inBattle) return false;
      const roster = GA.buildRoster(gym, { SPECIES_TYPES, SPECIES_DB });
      if (!roster.boss) return false;
      window.__PA_TRIAL = gym;
      const prev = { x: playerMon.x, y: playerMon.y, wild: wildSpawns, items: itemSpawns, mapImg, mapLoaded, activeMapIsCustom };
      prev.wild.forEach(w => { if (w.domEl) w.domEl.style.display = 'none'; });
      gymRun = {
        gym, prev, opts,
        roster: roster.guardians.map(g => Object.assign({}, g, { done: false })),
        bossSpec: roster.boss, bossName: (SPECIES_DB[roster.boss.id] || {}).name || 'Apex',
        sealed: true, left: roster.guardians.length, pending: false, activeActor: null,
        floor: GA.paintFloor(gym)
      };
      // a drawn top-down floor (maps/gym-<id>.jpg) replaces the painted one when it exists
      const im = new Image();
      im.onload = () => { if (gymRun && gymRun.gym === gym) { gymRun.floor = im; mapImg = im; } };
      im.src = './maps/gym-' + gym.id + '.jpg';
      mapImg = gymRun.floor; mapLoaded = true; activeMapIsCustom = true;
      itemSpawns = [];
      const spots = GA.guardianSpots(gymRun.roster.length);
      wildSpawns = gymRun.roster.map((g, i) => makeGuardian(g, spots[i], i));
      wildSpawns.push(makeGuardian(gymRun.bossSpec, { x: GA.DAIS.x, y: GA.DAIS.y }, 'boss'));
      playerMon.x = GA.ENTRY.x; playerMon.y = GA.ENTRY.y; playerMon.vx = 0; playerMon.vy = 0;
      camera.x = playerMon.x; camera.y = playerMon.y; camera.targetZoom = 1;
      input.dx = 0; input.dy = 0; input.mag = 0;
      encounterCooldown = 1.5;
      if (exploreScreen) exploreScreen.classList.add('is-gym-run');
      GA.showHud(gymRun, () => exitGymArena(true));
      if (routeLabelEl) routeLabelEl.textContent = String(gym.city).toUpperCase();
      showToast(`${gym.city}: defeat ${gymRun.left} guardians to break the Apex's seal!`);
      if (window.__MUSIC && window.__MUSIC.sync) window.__MUSIC.sync();
      return true;
    }

    function exitGymArena(openGymModal) {
      const run = gymRun;
      if (!run) return;
      gymRun = null;
      window.__PA_TRIAL = null;
      wildSpawns.forEach(w => { if (w.domEl && w.domEl.parentNode) w.domEl.parentNode.removeChild(w.domEl); });
      wildSpawns = run.prev.wild;
      wildSpawns.forEach(w => { if (w.domEl) w.domEl.style.display = ''; });
      itemSpawns = run.prev.items;
      mapImg = run.prev.mapImg; mapLoaded = run.prev.mapLoaded; activeMapIsCustom = run.prev.activeMapIsCustom;
      playerMon.x = run.prev.x; playerMon.y = run.prev.y; playerMon.vx = 0; playerMon.vy = 0;
      camera.x = playerMon.x; camera.y = playerMon.y;
      encounterCooldown = 2;
      if (exploreScreen) exploreScreen.classList.remove('is-gym-run');
      if (window.__GYM_ARENA) window.__GYM_ARENA.hideHud();
      refreshTopHud();
      saveExploreState();
      if (window.__refreshV20Hud) { try { window.__refreshV20Hud(); } catch (_) {} }
      if (window.__MUSIC && window.__MUSIC.sync) window.__MUSIC.sync();
      if (openGymModal) {
        const gm = document.getElementById('gym-modal');
        if (gm) gm.classList.remove('hidden');
        if (window.__renderGymModal) window.__renderGymModal();
      }
      if (run.opts && typeof run.opts.onExit === 'function') run.opts.onExit();
    }

    function gymEncounter(w) {
      const run = gymRun;
      if (!run || inBattle || run.pending) return;
      if (w.gymBoss && run.sealed) return;
      run.pending = true;
      run.activeActor = w;
      const total = run.roster.length + 1;
      const stageIdx = w.gymBoss ? run.roster.length : w.gymIdx;
      const spec = w.gymBoss ? run.bossSpec : run.roster[w.gymIdx];
      input.dx = 0; input.dy = 0; input.mag = 0;
      w.emote = { ch: '!', t: 1.0 };
      playTone(880, 0.07, 'square', 0.05, 0);
      const launch = () => {
        if (!gymRun) return;
        startGymStageBattle(run.gym, spec, stageIdx, total, (wasBoss) => onArenaWin(w, wasBoss), () => onArenaLose());
        if (!inBattle) run.pending = false;
      };
      if (w.gymBoss && window.__showGymVs) window.__showGymVs(run.gym, spec, launch);
      else setTimeout(launch, 450);
    }

    function onArenaWin(w, wasBoss) {
      const run = gymRun;
      if (!run) return;
      run.pending = false;
      if (wasBoss) { exitGymArena(true); return; }
      if (run.roster[w.gymIdx]) run.roster[w.gymIdx].done = true;
      const i = wildSpawns.indexOf(w);
      if (i >= 0) wildSpawns.splice(i, 1);
      for (let k = 0; k < 14; k++) spawnParticle(w.x + (Math.random() - 0.5) * 30, w.y - 12 + (Math.random() - 0.5) * 24, (Math.random() - 0.5) * 80, -30 - Math.random() * 40, 0.7, 3, k % 2 ? '#fde047' : '#ffffff');
      if (w.domEl && w.domEl.parentNode) w.domEl.parentNode.removeChild(w.domEl);
      run.left = run.roster.filter(g => !g.done).length;
      if (run.left <= 0) {
        run.sealed = false;
        const boss = wildSpawns.find(o => o.gymBoss);
        if (boss) { boss.mode = 'wander'; boss.temper = 'curious'; boss.leashBase = 240; boss.emote = { ch: '!', t: 1.6 }; }
        showToast(`👑 The seal shatters! Apex ${run.bossName} awaits on the dais!`);
        playTone(523.25, 0.12, 'triangle', 0.12, 0); playTone(783.99, 0.12, 'triangle', 0.12, 0.12); playTone(1046.5, 0.3, 'triangle', 0.14, 0.24);
      } else {
        showToast(`Guardian down! ${run.left} left before the Apex.`);
      }
      if (window.__GYM_ARENA) window.__GYM_ARENA.updateHud(run);
    }

    function onArenaLose() {
      if (!gymRun) return;
      showToast(`Your team is worn out. You retreat from ${gymRun.gym.city} to recover.`);
      exitGymArena(true);
    }

    function makeGymOpponentMon(spec) {
      const sp = SPECIES_DB[spec.id] || SPECIES_DB[25];
      const ivs = { hp: 20, atk: 20, def: 20, spa: 20, spd: 20, spe: 20 };
      const nature = getNatureObj('Hardy');
      const stats = calcAuthenticStats(spec.id, spec.lv, ivs, zeroEVs(), nature);
      return {
        uid: `gym_${spec.id}_${Date.now()}`,
        id: spec.id,
        name: sp.name,
        lv: spec.lv,
        isShiny: false,
        isRareBonus: true,
        ivs,
        nature,
        stats,
        maxHp: stats.hp,
        hp: stats.hp
      };
    }

    function handleEnemyDefeated() {
      const { expGain, leveled } = grantVictoryRewards(activeWild);
      const s = loadSave() || {};
      s.totalBattlesWon = (s.totalBattlesWon || 0) + 1;
      writeSave(s);
      if (window.__bumpDaily) window.__bumpDaily('wins');

      if (activeGymBattle) {
        const gym = activeGymBattle.gym;
        if (activeGymBattle.isFloorStage) {
          const cbWin = activeGymBattle.onStageWin;
          const isBossStage = activeGymBattle.isBoss;
          if (wbEnemyImg) wbEnemyImg.classList.add('fainted');
          if (isBossStage) {
            const save = loadSave() || {};
            if (!Array.isArray(save.badges)) save.badges = [];
            if (!Array.isArray(save.leagueClears)) save.leagueClears = [];
            const clearList = gym.league ? save.leagueClears : save.badges;   // Elite Four / Champion count as league clears
            const firstBadge = !clearList.includes(gym.id);
            if (firstBadge) clearList.push(gym.id);
            if (gym.id === 'champion' && firstBadge) {
              save.hallOfFame = { date: new Date().toISOString(), partner: playerMon.name, partnerLv: playerMon.lv, partnerId: playerMon.id, shiny: !!playerMon.isShiny };
            }
            activeGymBattle.firstBadge = firstBadge;
            if (window.__bumpDaily) setTimeout(() => window.__bumpDaily('gym'), 0);
            inventory.coins = (inventory.coins || 0) + (gym.rewardCoins || 250);
            if (gym.rewardBall) inventory[gym.rewardBall] = (inventory[gym.rewardBall] || 0) + (gym.rewardBallQty || 3);
            if (gym.rewardTmKey) inventory[gym.rewardTmKey] = (inventory[gym.rewardTmKey] || 0) + 1;
            save.inventory = inventory;
            writeSave(save);
            refreshTopHud();
            spawnWbParticles(viewW * 0.5, viewH * 0.35, '#fde047', 60);
            spawnFloatingPop(`🏅 ${gym.badgeName.toUpperCase()}!`, true, 'is-callout');
            playTone(523.25, 0.12, 'triangle', 0.14, 0);
            playTone(659.25, 0.12, 'triangle', 0.14, 0.12);
            playTone(783.99, 0.12, 'triangle', 0.14, 0.24);
            playTone(1046.5, 0.38, 'triangle', 0.16, 0.36);
            wbLog.textContent = `VICTORY! Apex ${activeWild.name} defeated! Earned ${gym.badgeName}, +${gym.rewardCoins}🪙${gym.rewardTmName ? ` & ${gym.rewardTmName}` : ''}!`;
            showToast(`🏅 Earned ${gym.badgeName}! +${gym.rewardCoins} Coins!`);
          } else {
            wbLog.textContent = `Guardian ${activeWild.name} defeated! (+${expGain} EXP) Advancing deeper into ${gym.city}...`;
            spawnFloatingPop(`+${expGain} EXP`, false, 'is-buff');
            playTone(587.33, 0.12, 'triangle', 0.12, 0);
            playTone(880, 0.22, 'triangle', 0.14, 0.12);
          }
          const wasFirstBadge = isBossStage ? activeGymBattle.firstBadge : false;
          setTimeout(() => {
            endWildBattle(false);
            if (isBossStage && gym.id === 'champion' && wasFirstBadge && window.__showHallOfFame) { if (typeof cbWin === 'function') cbWin(isBossStage); window.__showHallOfFame(); }
            else if (isBossStage && window.__showBadgeAward) window.__showBadgeAward(gym, wasFirstBadge, () => { if (typeof cbWin === 'function') cbWin(isBossStage); });
            else if (typeof cbWin === 'function') cbWin(isBossStage);
          }, isBossStage ? 2100 : 1250);
          return;
        }
        activeGymBattle.monIdx++;
        if (activeGymBattle.monIdx < activeGymBattle.team.length) {
          const nextMon = makeGymOpponentMon(activeGymBattle.team[activeGymBattle.monIdx]);
          faintFx(true); if (wbEnemyImg) wbEnemyImg.classList.add('fainted');
          if (leveled) levelUpBurst();
          wbLog.textContent = `The ${(gym.pack || gym.leader)}${/s$/.test(gym.pack || gym.leader) ? "'" : "'s"} ${activeWild.name} fainted! (+${expGain} EXP) ${nextMon.name} steps up!`;
          playTone(587.33, 0.12, 'triangle', 0.12, 0);
          playTone(880, 0.22, 'triangle', 0.14, 0.12);
          setTimeout(() => {
            if (!inBattle || !activeGymBattle) return;
            activeWild = nextMon;
            battleState.enemyStatus = null;
            battleState.enemyStages = { atk: 0, def: 0 };
            wbEnemyName.textContent = nextMon.name;
            wbEnemyLv.textContent = `Lv. ${nextMon.lv}`;
            wbEnemyImg.src = homeArt(nextMon.id, false);
            wbEnemyImg.className = 'wb-sprite intro-reveal';
            playCry(nextMon.id);
            updateBattleHud();
            wbLog.textContent = `${nextMon.name} (Lv. ${nextMon.lv}) charges into the arena!`;
            setBattleButtonsEnabled(true);
          }, 1250);
          return;
        } else {
          // GYM LEADER DEFEATED -> AWARD BADGE & REWARDS!
          const save = loadSave() || {};
          if (!Array.isArray(save.badges)) save.badges = [];
          if (!Array.isArray(save.leagueClears)) save.leagueClears = [];
          const clearList = gym.league ? save.leagueClears : save.badges;
          const firstClear = !clearList.includes(gym.id);
          if (firstClear) clearList.push(gym.id);
          if (gym.id === 'champion' && firstClear) {
            save.hallOfFame = { date: new Date().toISOString(), partner: playerMon.name, partnerLv: playerMon.lv, partnerId: playerMon.id, shiny: !!playerMon.isShiny };
          }
          inventory.coins = (inventory.coins || 0) + gym.rewardCoins;
          inventory[gym.rewardBall] = (inventory[gym.rewardBall] || 0) + gym.rewardBallQty;
          save.inventory = inventory;
          writeSave(save);
          refreshTopHud();
          if (window.__bumpDaily) window.__bumpDaily('gym');

          spawnWbParticles(viewW * 0.5, viewH * 0.35, '#fde047', 55);
          spawnFloatingPop(`🏅 ${gym.badgeName.toUpperCase()}!`, true, 'is-callout');
          playTone(523.25, 0.12, 'triangle', 0.14, 0);
          playTone(659.25, 0.12, 'triangle', 0.14, 0.12);
          playTone(783.99, 0.12, 'triangle', 0.14, 0.24);
          playTone(1046.5, 0.38, 'triangle', 0.16, 0.36);
          wbLog.textContent = `VICTORY! You defeated the ${gym.leader} and earned the ${gym.badgeName}! (+${gym.rewardCoins}🪙, +${gym.rewardBallQty} ${ITEM_DEFS[gym.rewardBall].name})`;
          showToast(`🏅 Earned ${gym.badgeName}! +${gym.rewardCoins} Coins!`);
          setTimeout(() => {
            endWildBattle(false);
            if (window.__renderGymModal) window.__renderGymModal();
            if (gym.id === 'champion' && firstClear && window.__showHallOfFame) window.__showHallOfFame();
            else if (window.__showBadgeAward) window.__showBadgeAward(gym, firstClear, () => {});
          }, 2100);
          return;
        }
      }

      if (wbEnemyImg) wbEnemyImg.classList.add('fainted');
      faintFx(true);
      showBattleBanner(leveled ? 'LEVEL UP!' : 'VICTORY!', leveled ? `Lv. ${playerMon.lv} · +${expGain} EXP` : `+${expGain} EXP`, leveled ? '#fde047' : '#4ade80');
      if (leveled) levelUpBurst();
      const defeatedName = (activeWild && activeWild.name) || 'Wild Pokémon';
      wbLog.textContent = `${activeWild && activeWild.isLegendaryHunt ? '🌟 The legendary' : activeWild && activeWild.isAlpha ? '👑 Alpha' : 'Wild'} ${defeatedName} fainted! +${expGain} EXP${leveled ? ` · LEVEL UP to Lv.${playerMon.lv}!` : ''}`;
      if (activeWild && activeWild.isAlpha) { const lgd = activeWild.isLegendaryHunt; grantAlphaRewards(activeWild, false); showBattleBanner(lgd ? 'IT FLED!' : 'ALPHA DEFEATED!', lgd ? 'It will return later' : `+${expGain} EXP`, '#fde047'); }
      spawnFloatingPop(`+${expGain} EXP`, false, 'is-buff');
      playTone(587.33, 0.12, 'triangle', 0.12, 0);
      playTone(880, 0.22, 'triangle', 0.14, 0.12);
      setTimeout(() => endWildBattle(true, false), 1150);
    }

    function ensureExploreActiveForBattle() {
      if (currentScreen !== 'explore') {
        [startScreen, starterScreen, hatchScreen, sanctuaryScreen].forEach(sc => {
          if (sc) sc.classList.remove('active');
        });
        if (window.__stopSanctuaryLoop) window.__stopSanctuaryLoop();
        if (exploreScreen) exploreScreen.classList.add('active');
        currentScreen = 'explore';
        if (window.__initExploreMode) {
          try { window.__initExploreMode(); } catch (_) {}
        }
      }
    }

    function startGymStageBattle(gym, stageSpec, stageIdx, totalStages, onStageWin, onStageFleeOrLose) {
      if (inBattle || !gym || !stageSpec) return;
      ensureExploreActiveForBattle();
      if (playerMon.hp <= 0) playerMon.hp = Math.max(1, Math.floor(playerMon.maxHp * 0.5));
      inBattle = true;
      activeGymBattle = {
        gym,
        team: [stageSpec],
        monIdx: 0,
        isFloorStage: true,
        stageIdx,
        totalStages,
        isBoss: stageIdx === totalStages - 1,
        onStageWin,
        onStageFleeOrLose
      };
      const foe = makeGymOpponentMon(stageSpec);
      if (activeGymBattle.isBoss) {
        foe.maxHp = Math.round(foe.maxHp * 1.18);
        foe.hp = foe.maxHp;
      }
      activeWild = foe;
      battleRazzActive = false;
      battleState.playerStatus = null;
      battleState.enemyStatus = null;
      battleState.playerStages = { atk: 0, def: 0 };
      battleState.enemyStages = { atk: 0, def: 0 };
      input.dx = 0; input.dy = 0; input.mag = 0;

      const stageLabel = activeGymBattle.isBoss ? `👑 APEX BOSS` : `GUARDIAN ${stageIdx + 1}/${totalStages}`;
      if (wbRouteTag) wbRouteTag.textContent = `🏛️ ${gym.city.toUpperCase()} · ${stageLabel}`;
      if (wbBgLayer) {
        const lbStage = LEAGUE_BACKDROPS[gym.backdropId || gym.id];
        wbBgLayer.style.backgroundImage = `linear-gradient(180deg, rgba(6,10,20,0.45), rgba(6,10,20,0.72)), url('${lbStage ? mediaPath(lbStage[0]) : `./gym-${gym.backdropId || gym.id}.jpg`}')`;
        wbBgLayer.style.backgroundSize = 'cover';
        wbBgLayer.style.backgroundPosition = 'center';
      }
      if (window.__startBattleMusic) window.__startBattleMusic();

      wbEnemyName.textContent = activeGymBattle.isBoss ? `👑 Apex ${foe.name}` : foe.name;
      wbEnemyLv.textContent = `Lv. ${foe.lv}`;
      wbEnemyImg.src = homeArt(foe.id, false);
      wbEnemyImg.className = 'wb-sprite intro-silhouette';
      wbPokeballActor.className = 'wb-pokeball-actor hidden';

      wbPlayerName.textContent = playerMon.isShiny ? `${playerMon.name} ✨` : playerMon.name;
      wbPlayerLv.textContent = `Lv. ${playerMon.lv}`;
      wbPlayerImg.src = homeArt(playerMon.id, playerMon.isShiny);
      wbPlayerImg.className = 'wb-sprite';
      wbPlayerImg.style.opacity = '0';

      wbLog.textContent = activeGymBattle.isBoss
        ? `👑 APEX ${foe.name.toUpperCase()} emerges to defend ${gym.city}!`
        : `Wild Guardian ${foe.name} blocks the ${gym.city} arena!`;
      updateBattleHud();
      setBattleButtonsEnabled(false);

      if (wbCineTag) wbCineTag.textContent = `🏛️ ${gym.city.toUpperCase()}`;
      if (wbCineTitle) wbCineTitle.textContent = activeGymBattle.isBoss ? `APEX ${foe.name.toUpperCase()}!` : `GUARDIAN ${foe.name.toUpperCase()}!`;
      if (wbCineSub) wbCineSub.textContent = `${stageLabel} · ${gym.type} Territory`;

      wbOverlay.classList.remove('hidden');
      if (wbCineIntro) {
        wbCineIntro.classList.remove('hidden', 'active');
        void wbCineIntro.offsetWidth;
        wbCineIntro.classList.add('active');
      }
      playCry(foe.id);
      setTimeout(() => {
        if (!inBattle) return;
        if (wbCineIntro) wbCineIntro.classList.add('hidden');
        wbEnemyImg.className = 'wb-sprite intro-reveal';
        wbPlayerImg.style.opacity = '1';
        wbPlayerImg.className = 'wb-sprite intro-reveal';
        setBattleButtonsEnabled(true);
      }, 1550);
    }

    function startGymBattle(gym) {
      if (inBattle || !gym || !gym.team || !gym.team.length) return;
      ensureExploreActiveForBattle();
      if (playerMon.hp <= 0) playerMon.hp = playerMon.maxHp;
      inBattle = true;
      activeGymBattle = { gym, team: gym.team, monIdx: 0 };
      const firstMon = makeGymOpponentMon(gym.team[0]);
      activeWild = firstMon;
      battleRazzActive = false;
      battleState.playerStatus = null;
      battleState.enemyStatus = null;
      battleState.playerStages = { atk: 0, def: 0 };
      battleState.enemyStages = { atk: 0, def: 0 };
      input.dx = 0; input.dy = 0; input.mag = 0;

      if (wbRouteTag) wbRouteTag.textContent = `🏛️ ${gym.city.toUpperCase()} · ${gym.leader.toUpperCase()}`;
      if (wbBgLayer) {
        const lb = LEAGUE_BACKDROPS[gym.id];
        setBattleBackdrop(lb ? lb[0] : `gym-${gym.id}.jpg`, lb ? lb[1] : gym.glow);
      }
      if (window.__startBattleMusic) window.__startBattleMusic();

      wbEnemyName.textContent = firstMon.name;
      wbEnemyLv.textContent = `Lv. ${firstMon.lv}`;
      wbEnemyImg.src = homeArt(firstMon.id, false);
      wbEnemyImg.className = 'wb-sprite intro-silhouette';
      wbPokeballActor.className = 'wb-pokeball-actor hidden';

      wbPlayerName.textContent = playerMon.isShiny ? `${playerMon.name} ✨` : playerMon.name;
      wbPlayerLv.textContent = `Lv. ${playerMon.lv}`;
      wbPlayerImg.src = homeArt(playerMon.id, playerMon.isShiny);
      wbPlayerImg.className = 'wb-sprite';
      wbPlayerImg.style.opacity = '0';

      wbLog.textContent = `The ${gym.pack || gym.leader} ${/s$/.test(gym.pack || gym.leader) ? 'block' : 'blocks'} your path!`;
      updateBattleHud();
      setBattleButtonsEnabled(false);

      if (wbCineTag) wbCineTag.textContent = `🏛️ ${gym.city.toUpperCase()}`;
      if (wbCineTitle) wbCineTitle.textContent = `${gym.leader.toUpperCase()} APPEARS!`;
      if (wbCineSub) wbCineSub.textContent = `${gym.badgeName} · ${gym.type} Specialist`;

      wbOverlay.classList.remove('hidden');
      if (wbCineIntro) {
        wbCineIntro.classList.remove('hidden', 'active');
        void wbCineIntro.offsetWidth;
        wbCineIntro.classList.add('active');
      }
      setTimeout(() => {
        wbEnemyImg.className = 'wb-sprite intro-reveal';
        playCry(firstMon.id);
      }, 380);
      setTimeout(() => {
        if (wbCineIntro) wbCineIntro.classList.add('hidden');
        wbPlayerImg.style.opacity = '1';
        triggerPlayerLaunchAnim();
        playTone(620, 0.1, 'triangle', 0.1, 0);
        wbLog.textContent = `A wild ${firstMon.name} leads the charge! Go, ${playerMon.name}!`;
        setBattleButtonsEnabled(true);
      }, 980);
    }

    // ===== v24.8 STATUS ENGINE =====
    function statusSideName(isEnemy) { return isEnemy ? `${activeWild.isLegendaryHunt ? 'Legendary' : activeWild.isAlpha ? 'Alpha' : 'Wild'} ${activeWild.name}` : playerMon.name; }
    function statusSpot(isEnemy) { return isEnemy ? [viewW * 0.72, viewH * 0.30] : [viewW * 0.28, viewH * 0.56]; }
    function canAfflict(isEnemy, st) {
      const types = getSpeciesTypes(isEnemy ? activeWild.id : playerMon.id);
      if (st === 'BRN' && types.includes('Fire')) return false;
      if (st === 'PAR' && types.includes('Electric')) return false;
      if (st === 'PSN' && (types.includes('Poison') || types.includes('Steel'))) return false;
      if (st === 'FRZ' && types.includes('Ice')) return false;
      return true;
    }
    function statusAfflictFx(isEnemy, st) {
      const si = STATUS_INFO[st]; if (!si) return;
      const [x, y] = statusSpot(isEnemy);
      spawnWbParticles(x, y, si.color, 26);
      flashBattleScreen(si.color);
      spawnFloatingPop(`${si.icon} ${si.label}!`, isEnemy, 'is-callout');
      playTone(si.tone, 0.1, 'triangle', 0.1, 0);
      playTone(si.tone * 0.75, 0.16, 'sine', 0.09, 0.09);
    }
    // Returns true if the status was applied.
    function afflict(isEnemy, st) {
      if (!st || !STATUS_INFO[st]) return false;
      if ((isEnemy ? battleState.enemyStatus : battleState.playerStatus)) return false;
      if (!canAfflict(isEnemy, st)) {
        wbLog.textContent = `It doesn't affect ${statusSideName(isEnemy)}...`;
        spawnFloatingPop('IMMUNE', isEnemy, 'is-resist');
        return false;
      }
      const turns = st === 'CNF' ? 2 + Math.floor(Math.random() * 3) : 0;
      if (isEnemy) { battleState.enemyStatus = st; battleState.enemyStatusTurns = turns; battleState.enemySleepCount = 0; }
      else { battleState.playerStatus = st; battleState.playerStatusTurns = turns; battleState.playerSleepCount = 0; }
      if (isEnemy && window.__bumpDaily) window.__bumpDaily('status');
      wbLog.textContent = `${statusSideName(isEnemy)} was ${STATUS_INFO[st].word}!${isEnemy ? ' (+Catch Rate!)' : ''}`;
      statusAfflictFx(isEnemy, st);
      updateBattleHud();
      return true;
    }
    function clearStatus(isEnemy) {
      if (isEnemy) { battleState.enemyStatus = null; } else { battleState.playerStatus = null; }
      updateBattleHud();
    }
    // Decides whether a Pokémon can act this turn. cb(true) = acts, cb(false) = turn lost.
    function statusGate(isEnemy, cb) {
      const st = isEnemy ? battleState.enemyStatus : battleState.playerStatus;
      const nm = statusSideName(isEnemy);
      const mon = isEnemy ? activeWild : playerMon;
      const pop = (txt) => spawnFloatingPop(txt, isEnemy, 'is-callout');
      if (!st) { cb(true); return; }
      if (st === 'SLP') {
        const cnt = (isEnemy ? battleState.enemySleepCount : battleState.playerSleepCount) || 0;
        if (cnt >= 2 || Math.random() < 0.38) {
          clearStatus(isEnemy);
          wbLog.textContent = `${nm} woke up!`; pop('☀️ WOKE UP!');
          setTimeout(() => cb(true), 520);
        } else {
          if (isEnemy) battleState.enemySleepCount = cnt + 1; else battleState.playerSleepCount = cnt + 1;
          wbLog.textContent = `${nm} is fast asleep! 💤`; pop('💤 Zzz...');
          spawnWbParticles(...statusSpot(isEnemy), '#93c5fd', 10);
          setTimeout(() => cb(false), 560);
        }
        return;
      }
      if (st === 'FRZ') {
        if (Math.random() < 0.28) {
          clearStatus(isEnemy);
          wbLog.textContent = `${nm} thawed out!`; pop('💧 THAWED!');
          setTimeout(() => cb(true), 520);
        } else {
          wbLog.textContent = `${nm} is frozen solid! ❄️`; pop('❄️ FROZEN!');
          spawnWbParticles(...statusSpot(isEnemy), '#67e8f9', 12);
          setTimeout(() => cb(false), 560);
        }
        return;
      }
      if (st === 'PAR') {
        if (Math.random() < 0.25) {
          wbLog.textContent = `${nm} is paralyzed and can't move! ⚡`; pop('⚡ PARALYZED!');
          spawnWbParticles(...statusSpot(isEnemy), '#facc15', 12);
          setTimeout(() => cb(false), 560);
        } else cb(true);
        return;
      }
      if (st === 'CNF') {
        let t = (isEnemy ? battleState.enemyStatusTurns : battleState.playerStatusTurns) || 0;
        t -= 1;
        if (isEnemy) battleState.enemyStatusTurns = t; else battleState.playerStatusTurns = t;
        if (t <= 0) {
          clearStatus(isEnemy);
          wbLog.textContent = `${nm} snapped out of its confusion!`; pop('✨ SNAPPED OUT!');
          setTimeout(() => cb(true), 520);
          return;
        }
        if (Math.random() < 0.34) {
          const hurt = Math.max(1, Math.floor(mon.maxHp / 9));
          mon.hp = Math.max(0, mon.hp - hurt);
          wbLog.textContent = `${nm} is confused and hurt itself! 💫`;
          spawnFloatingPop(`-${hurt}`, isEnemy, 'is-resist'); pop('💫 CONFUSED!');
          (isEnemy ? wbEnemyImg : wbPlayerImg).classList.remove('hit-shake');
          void (isEnemy ? wbEnemyImg : wbPlayerImg).offsetWidth;
          (isEnemy ? wbEnemyImg : wbPlayerImg).classList.add('hit-shake');
          updateBattleHud();
          if (mon.hp <= 0) { setTimeout(() => { if (isEnemy) handleEnemyDefeated(); else handlePlayerFaint(); }, 500); return; }
          setTimeout(() => cb(false), 600);
        } else {
          wbLog.textContent = `${nm} is confused...`; pop('💫 ...');
          cb(true);
        }
        return;
      }
      cb(true); // BRN / PSN don't block the turn
    }
    // Ambient status particles so afflictions are visible while you fight.
    setInterval(() => {
      const ov = document.getElementById('wild-battle-overlay');
      if (!ov || ov.classList.contains('hidden') || !battleState) return;
      [[true, battleState.enemyStatus], [false, battleState.playerStatus]].forEach(([isE, st]) => {
        const si = st && STATUS_INFO[st]; if (!si) return;
        const [x, y] = statusSpot(isE);
        spawnWbParticles(x + (Math.random() - 0.5) * 70, y + (Math.random() - 0.3) * 60, si.color, 2);
      });
    }, 900);
    window.__battleDbg = { afflict, get state() { return battleState; } };
    // ===== END STATUS ENGINE =====

    function applyEndOfTurnStatus(onDone) {
      // V24: Leftovers recovery & Sanctuary Bond Status Shrug-Off
      try {
        const save = loadSave() || {};
        if (playerMon && playerMon.hp > 0 && playerMon.hp < playerMon.maxHp && save.equippedGear === 'leftovers') {
          const healAmt = Math.max(2, Math.floor(playerMon.maxHp / 14));
          playerMon.hp = Math.min(playerMon.maxHp, playerMon.hp + healAmt);
          spawnFloatingPop(`+${healAmt} 🍎`, false, 'is-heal');
          updateBattleHud();
        }
        const care = save.sanctuaryCare && save.sanctuaryCare[playerMon.uid];
        if (battleState.playerStatus && care && (care.bondLv || 1) >= 4 && Math.random() < 0.25) {
          battleState.playerStatus = null;
          wbLog.textContent = `💖 ${playerMon.name} shook off the status out of love for you!`;
          spawnFloatingPop('💖 CURED!', false, 'is-callout');
          updateBattleHud();
        }
      } catch (e) {}
      if (!activeWild || activeWild.hp <= 0 || playerMon.hp <= 0) { if (onDone) onDone(); return; }
      let delay = 0;

      if (battleState.enemyStatus === 'BRN' || battleState.enemyStatus === 'PSN') {
        const chip = Math.max(1, Math.floor(activeWild.maxHp / 10));
        activeWild.hp = Math.max(0, activeWild.hp - chip);
        spawnFloatingPop(`-${chip} ${battleState.enemyStatus}`, true, 'is-resist');
        wbLog.textContent = `Wild ${activeWild.name} is hurt by ${battleState.enemyStatus === 'BRN' ? 'its burn' : 'poison'}!`;
        updateBattleHud();
        delay = 520;
        if (activeWild.hp <= 0) {
          handleEnemyDefeated();
          return;
        }
      }

      if (battleState.playerStatus === 'BRN' || battleState.playerStatus === 'PSN') {
        setTimeout(() => {
          const chip = Math.max(1, Math.floor(playerMon.maxHp / 12));
          playerMon.hp = Math.max(0, playerMon.hp - chip);
          spawnFloatingPop(`-${chip} ${battleState.playerStatus}`, false, 'is-resist');
          updateBattleHud();
          if (playerMon.hp <= 0) handlePlayerFaint();
          else if (onDone) onDone();
        }, delay);
        return;
      }

      if (delay > 0) setTimeout(() => { if (onDone) onDone(); }, delay);
      else if (onDone) onDone();
    }

    function handlePlayerFaint() {
      faintFx(false);
      saveExploreState();
      const othersAlive = partyAliveOthers();
      if (othersAlive.length > 0) {
        wbLog.textContent = `${playerMon.name} fainted! Choose your next Pokémon!`;
        setTimeout(() => { if (window.__openBattleParty) window.__openBattleParty(true); else openPcStorage(true); }, 950);
      } else {
        wbLog.textContent = `${playerMon.name} fainted! Returning to trail to recover...`;
        setTimeout(() => endWildBattle(false), 1250);
      }
    }

    function pickEnemyMove(kit) {
      if (!kit || !kit.length) return null;
      // Level-aware: low-level foes shouldn't throw 80+ power moves. Always keep the weakest move available.
      const foeLv = (activeWild && (activeWild.lv || activeWild.level)) || 5;
      const powerCap = 38 + foeLv * 2.4;
      let pool = kit.slice(0, 4).filter(m => (m.power || 40) <= powerCap);
      if (!pool.length) pool = [kit.slice().sort((a, b) => (a.power || 40) - (b.power || 40))[0]];
      const defTypes = getSpeciesTypes(playerMon.id);
      const atkTypes = getSpeciesTypes(activeWild.id);
      const scored = pool.map(m => {
        const eff = getTypeEffectiveness(m.type, defTypes);
        const stab = atkTypes.includes(m.type) ? 1.5 : 1;
        return { m, score: (m.power || 40) * eff * stab * (0.85 + Math.random() * 0.3) };
      }).sort((a, b) => b.score - a.score);
      // 70% best move, otherwise a random other one so fights are not perfectly predictable
      if (scored.length === 1 || Math.random() < 0.7) return scored[0].m;
      return scored[1 + Math.floor(Math.random() * (scored.length - 1))].m;
    }

    function enemyCounterAttack(onDone) {
      if (!activeWild || activeWild.hp <= 0) { if (onDone) onDone(); return; }

      statusGate(true, canAct => {
        if (!canAct) { setTimeout(() => applyEndOfTurnStatus(onDone), 400); return; }
        enemyActNow(onDone);
      });
    }

    function enemyActNow(onDone) {
      if (!activeWild || activeWild.hp <= 0) { if (onDone) onDone(); return; }
      if (activeWild.isAlpha) {
        const a = activeWild;
        if (!a.enraged && a.hp <= a.maxHp / 2) {
          a.enraged = true;
          battleState.enemyStages.atk = Math.min(4, (battleState.enemyStages.atk || 0) + 2);
          if (wbOverlay) wbOverlay.classList.add('is-enraged');
          wbLog.textContent = `👑 Alpha ${a.name} is enraged! Its attack rose sharply!`;
          showBattleBanner('ENRAGED!', `Alpha ${a.name}`, '#ef4444');
          flashBattleScreen('#ef4444', 0.5);
          triggerArenaShake();
          playTone(140, 0.3, 'sawtooth', 0.12, 0); playTone(110, 0.4, 'sawtooth', 0.1, 0.15);
          updateBattleHud();
          setTimeout(() => applyEndOfTurnStatus(onDone), 1100);
          return;
        }
        a.alphaTurn = (a.alphaTurn || 0) + 1;
        if (!a.charged && a.alphaTurn % 3 === 0) {
          a.charged = true;
          wbLog.textContent = `⚠️ Alpha ${a.name} is gathering power! Brace yourself, heal or switch!`;
          showMoveBanner('Gathering power…', '#f59e0b', false);
          spawnWbParticles(viewW * 0.72, viewH * 0.30, '#f59e0b', 30);
          playTone(300, 0.5, 'triangle', 0.08, 0);
          setTimeout(() => applyEndOfTurnStatus(onDone), 900);
          return;
        }
      }

      const enemyKit = getMovesetForSpecies(activeWild.id).filter(m => m.power > 0);
      let eMove = pickEnemyMove(enemyKit) || { name: 'Tackle', type: 'Normal', cat: 'physical', power: 40, icon: '💥', vfx: 'slash' };
      if (activeWild.isAlpha && activeWild.charged) {
        // telegraphed full-power strike: its strongest move at 1.7× power
        const best = enemyKit.slice().sort((x, y) => (y.power || 0) - (x.power || 0))[0] || eMove;
        eMove = Object.assign({}, best, { name: `Full-Power ${best.name}`, power: Math.round((best.power || 60) * 1.7) });
        activeWild.charged = false;
        triggerArenaShake();
      }

      // Occasionally a foe opens with a status move instead of an attack.
      try {
        const foeLv = activeWild.lv || activeWild.level || 5;
        const sKit = getMovesetForSpecies(activeWild.id).filter(m => m.cat === 'status' && m.status);
        if (sKit.length && foeLv >= 8 && !battleState.playerStatus && !activeWild.isAlpha && Math.random() < 0.24) {
          const sm = sKit[Math.floor(Math.random() * sKit.length)];
          const sc = (STATUS_INFO[sm.status] || {}).color || '#f87171';
          wbEnemyImg.classList.remove('lunge-left'); void wbEnemyImg.offsetWidth; wbEnemyImg.classList.add('lunge-left');
          wbLog.textContent = `Wild ${activeWild.name} used ${sm.name}!`;
          showMoveBanner(sm.name, sc, false);
          spawnAttackVfx(false, sc, 'ring');
          setTimeout(() => {
            if (Math.random() <= (sm.acc || 0.85)) afflict(false, sm.status);
            else { wbLog.textContent = `${sm.name} missed ${playerMon.name}!`; spawnFloatingPop('MISSED', false, 'is-resist'); }
            setTimeout(() => applyEndOfTurnStatus(onDone), 620);
          }, 420);
          return;
        }
      } catch (e) { console.warn('status move failed', e); }

      wbEnemyImg.classList.remove('lunge-left');
      void wbEnemyImg.offsetWidth;
      wbEnemyImg.classList.add('lunge-left');

      const { dmg, eff, isCrit } = computeTacticalDamage(activeWild, playerMon, eMove, battleState.enemyStages, battleState.playerStages, battleState.enemyStatus);
      wbLog.textContent = `${activeWild.isLegendaryHunt ? 'Legendary' : activeWild.isAlpha ? 'Alpha' : 'Wild'} ${activeWild.name} used ${eMove.name}!`;
      playTone(230, 0.14, 'sawtooth', 0.10, 0);
      showMoveBanner(eMove.name, TYPE_COLORS[eMove.type] || '#f87171', false);
      spawnAttackVfx(false, TYPE_COLORS[eMove.type] || '#f87171', eMove.vfx);

      setTimeout(() => {
        if (eff === 0) {
          wbLog.textContent = `It doesn't affect ${playerMon.name}!`;
          spawnFloatingPop('NO EFFECT', false, 'is-callout');
        } else {
          let nextHp = Math.max(0, playerMon.hp - dmg);
          if (nextHp === 0 && playerMon.hp > 1 && !battleState.enduredOnce) {
            const save = loadSave() || {};
            const hasFocusBand = save.equippedGear === 'focusBand';
            const care = save.sanctuaryCare && save.sanctuaryCare[playerMon.uid];
            const highBond = care && (care.bondLv || 1) >= 3;
            if ((hasFocusBand && Math.random() < 0.25) || (highBond && Math.random() < 0.20)) {
              nextHp = 1;
              battleState.enduredOnce = true;
              setTimeout(() => {
                wbLog.textContent = hasFocusBand
                  ? `🎗️ ${playerMon.name} hung on using its Focus Band!`
                  : `💖 ${playerMon.name} toughed it out at 1 HP so you wouldn't feel sad!`;
                spawnFloatingPop('💖 ENDURED!', false, 'is-callout');
              }, 260);
            }
          }
          playerMon.hp = nextHp;
          wbPlayerImg.classList.remove('hit-shake');
          void wbPlayerImg.offsetWidth;
          wbPlayerImg.classList.add('hit-shake');
          if (isCrit || eff >= 2) triggerArenaShake();
          impactFeel(false, eff, isCrit);
          spawnFloatingPop(`-${dmg}`, false, isCrit ? 'is-crit' : (eff >= 2 ? 'is-super' : ''));
          if (isCrit) spawnFloatingPop('CRITICAL HIT!', false, 'is-callout');
          else if (eff >= 2) spawnFloatingPop('SUPER EFFECTIVE!', false, 'is-callout');
          else if (eff < 1) spawnFloatingPop('NOT VERY EFFECTIVE', false, 'is-callout');
          if (nextHp > 0 && eMove.status && !battleState.playerStatus && Math.random() < (eMove.statusChance || 0)) setTimeout(() => afflict(false, eMove.status), 260);
          updateBattleHud();
        }

        if (playerMon.hp <= 0) {
          handlePlayerFaint();
        } else {
          setTimeout(() => applyEndOfTurnStatus(onDone), 340);
        }
      }, 340);
    }

    function executePlayerMove(move, onDone) {
      if (!activeWild || playerMon.hp <= 0) return;
      statusGate(false, canAct => {
        if (!canAct) { setTimeout(() => { if (onDone) onDone(); else setBattleButtonsEnabled(true); }, 380); return; }
        executePlayerMoveNow(move, onDone);
      });
    }

    function executePlayerMoveNow(move, onDone) {
      if (!activeWild || playerMon.hp <= 0) return;

      wbPlayerImg.classList.remove('lunge-right');
      void wbPlayerImg.offsetWidth;
      wbPlayerImg.classList.add('lunge-right');

      const moveColor = TYPE_COLORS[move.type] || playerMon.accent || '#fbbf24';

      // Buff move
      if (move.cat === 'buff') {
        const key = move.buff || 'atk';
        battleState.playerStages[key] = Math.min(4, (battleState.playerStages[key] || 0) + 1);
        wbLog.textContent = `${playerMon.name} used ${move.name}! ${key.toUpperCase()} rose sharply!`;
        playTone(540, 0.11, 'triangle', 0.11, 0);
        playTone(740, 0.15, 'triangle', 0.11, 0.1);
        spawnWbParticles(viewW * 0.28, viewH * 0.56, '#4ade80', 22);
        spawnFloatingPop(`${key.toUpperCase()} ▲`, false, 'is-callout');
        updateBattleHud();
        setTimeout(() => { if (onDone) onDone(); else setBattleButtonsEnabled(true); }, 560);
        return;
      }

      // Status move
      if (move.cat === 'status') {
        wbLog.textContent = `${playerMon.name} used ${move.name}!`;
        playTone(620, 0.12, 'sine', 0.1, 0);
        showMoveBanner(move.name, (STATUS_INFO[move.status] || {}).color || moveColor, true);
        spawnAttackVfx(true, (STATUS_INFO[move.status] || {}).color || moveColor, 'ring');
        setTimeout(() => {
          if (battleState.enemyStatus) {
            wbLog.textContent = `Wild ${activeWild.name} already has a status condition!`;
          } else if (Math.random() <= (move.acc || 0.85)) {
            afflict(true, move.status);
          } else {
            wbLog.textContent = `${playerMon.name}'s ${move.name} missed!`;
            spawnFloatingPop('MISSED', true, 'is-resist');
          }
          setTimeout(() => { if (onDone) onDone(); else setBattleButtonsEnabled(true); }, 420);
        }, 340);
        return;
      }

      // Offensive Attack Move
      const { dmg, eff, isCrit } = computeTacticalDamage(playerMon, activeWild, move, battleState.playerStages, battleState.enemyStages, battleState.playerStatus);
      wbLog.textContent = `${playerMon.name} used ${move.name}!`;
      playTone(move.cat === 'special' ? 680 : 340, 0.14, move.cat === 'special' ? 'triangle' : 'square', 0.12, 0);
      showMoveBanner(move.name, moveColor, true);
      spawnAttackVfx(true, moveColor, move.vfx || 'beam');

      setTimeout(() => {
        if (eff === 0) {
          wbLog.textContent = `It doesn't affect wild ${activeWild.name}...`;
          spawnFloatingPop('0× IMMUNE', true, 'is-callout');
        } else {
          activeWild.hp = Math.max(0, activeWild.hp - dmg);
          wbEnemyImg.classList.remove('hit-shake');
          void wbEnemyImg.offsetWidth;
          wbEnemyImg.classList.add('hit-shake');
          if (isCrit || eff >= 2 || move.power >= 80) triggerArenaShake();
          impactFeel(true, eff, isCrit);

          spawnFloatingPop(`-${dmg}`, true, isCrit ? 'is-crit' : (eff >= 2 ? 'is-super' : (eff < 1 ? 'is-resist' : '')));
          if (isCrit) {
            wbLog.textContent = `A critical hit! ${playerMon.name}'s ${move.name} dealt ${dmg} dmg!`;
            spawnFloatingPop('CRITICAL HIT!', true, 'is-callout');
          } else if (eff >= 2) {
            wbLog.textContent = `It's super effective! (${dmg} dmg)`;
            spawnFloatingPop('SUPER EFFECTIVE!', true, 'is-callout');
          } else if (eff < 1) {
            wbLog.textContent = `It's not very effective... (${dmg} dmg)`;
          } else {
            wbLog.textContent = `${playerMon.name} dealt ${dmg} damage!`;
          }

          // Secondary status proc
          if (activeWild.hp > 0 && move.status && !battleState.enemyStatus && Math.random() < (move.statusChance || 0)) {
            setTimeout(() => afflict(true, move.status), 220);
          }
          updateBattleHud();
        }

        if (activeWild.hp <= 0) {
          handleEnemyDefeated();
        } else {
          if (onDone) onDone();
          else setBattleButtonsEnabled(true);
        }
      }, 340);
    }

    function doPlayerMoveSlot(slotIdx) {
      if (battleBusy || !activeWild) return;
      const moves = getMovesForMon(playerMon);
      const move = moves[slotIdx];
      if (!move) return;
      setBattleButtonsEnabled(false);

      const enemySpe = activeWild.stats.spe * (battleState.enemyStatus === 'PAR' ? 0.5 : 1);
      const playerFirst = !!move.priority || playerMon.stats.spe * (battleState.playerStatus === 'PAR' ? 0.5 : 1) >= enemySpe;

      if (playerFirst) {
        executePlayerMove(move, () => {
          setTimeout(() => enemyCounterAttack(() => setBattleButtonsEnabled(true)), 520);
        });
      } else {
        enemyCounterAttack(() => {
          setTimeout(() => executePlayerMove(move, () => setBattleButtonsEnabled(true)), 520);
        });
      }
    }

    wbMoveBtns.forEach((btn, idx) => {
      if (btn) btn.addEventListener('click', () => doPlayerMoveSlot(idx));
    });

    if (wbBtnSwitch) {
      wbBtnSwitch.addEventListener('click', () => {
        if (battleBusy) return;
        if (window.__openBattleParty) window.__openBattleParty(false);
        else openPcStorage(true);
      });
    }

    wbCycleBall.addEventListener('click', () => {
      if (battleBusy) return;
      const curIdx = BALL_ORDER.indexOf(selectedBallKey);
      for (let i = 1; i <= BALL_ORDER.length; i++) {
        const nextKey = BALL_ORDER[(curIdx + i) % BALL_ORDER.length];
        if ((inventory[nextKey] || 0) > 0) {
          selectedBallKey = nextKey;
          break;
        }
      }
      updateBattleHud();
    });

    wbBtnRazz.addEventListener('click', () => {
      if (battleBusy || battleRazzActive || (inventory.razz || 0) <= 0) return;
      inventory.razz--;
      battleRazzActive = true;
      saveExploreState();
      wbLog.textContent = `Fed a 🍓 Razz Berry! ${activeWild.name} is much easier to catch!`;
      spawnWbParticles(viewW * 0.72, viewH * 0.30, '#fb7185', 22);
      playTone(660, 0.12, 'sine', 0.10, 0);
      updateBattleHud();
    });

    wbBtnHeal.addEventListener('click', () => {
      if (battleBusy || playerMon.hp >= playerMon.maxHp || totalHeals() <= 0) return;
      setBattleButtonsEnabled(false);
      fixHp(playerMon);
      const healKey = pickHealItem(playerMon.maxHp - playerMon.hp, playerMon.maxHp);
      if (!healKey) { setBattleButtonsEnabled(true); return; }
      inventory[healKey]--;
      const usedName = ITEM_DEFS[healKey].name;
      const before = playerMon.hp;
      playerMon.hp = Math.min(playerMon.maxHp, playerMon.hp + healAmountFor(healKey, playerMon.maxHp));
      const healAmt = Math.round(playerMon.hp - before);
      saveExploreState();
      wbLog.textContent = `Used ${usedName}! ${playerMon.name} restored +${healAmt} HP!`;
      spawnFloatingPop(`+${healAmt} HP`, false, 'is-super');
      spawnWbParticles(viewW * 0.28, viewH * 0.56, '#4ade80', 22);
      playTone(523.25, 0.10, 'sine', 0.10, 0);
      playTone(783.99, 0.16, 'sine', 0.11, 0.10);
      updateBattleHud();
      setTimeout(() => enemyCounterAttack(() => setBattleButtonsEnabled(true)), 650);
    });

    wbBtnBall.addEventListener('click', () => {
      if (battleBusy || !activeWild || activeGymBattle || totalBalls() <= 0) return;
      ensureValidBallSelected();
      if ((inventory[selectedBallKey] || 0) <= 0) return;

      const targetMon = activeWild;
      setBattleButtonsEnabled(false);
      inventory[selectedBallKey] = Math.max(0, (inventory[selectedBallKey] || 0) - 1);
      saveExploreState();
      const ballDef = ITEM_DEFS[selectedBallKey] || ITEM_DEFS.pokeball;
      const ballTier = selectedBallKey.replace('ball', '');
      updateBattleHud();

      wbLog.textContent = `You threw a ${ballDef.name} at wild ${targetMon.name}!`;
      wbPokeballActor.className = `wb-pokeball-actor throwing ${ballTier}`;
      playTone(580, 0.08, 'sine', 0.10, 0);
      playTone(760, 0.09, 'triangle', 0.09, 0.08);

      const hpRatio = Math.max(0, targetMon.hp / Math.max(1, targetMon.maxHp));
      const lowLvBonus = targetMon.lv <= 8 ? 0.14 : 0;
      const legendPenalty = targetMon.isLegendaryHunt ? (targetMon.enraged ? 0.6 : 0.45) : ([144, 145, 146, 150, 151].includes(targetMon.id) && targetMon.lv >= 55 ? 0.32 : 1) * (targetMon.isAlpha ? (targetMon.enraged ? 0.55 : 0.4) : 1);
      const baseChance = (0.50 + (1 - hpRatio) * 0.46 + lowLvBonus) * legendPenalty;
      const razzMult = battleRazzActive ? 1.35 : 1.0;
      const statusMult = (battleState.enemyStatus === 'SLP' || battleState.enemyStatus === 'FRZ') ? 1.40 : (battleState.enemyStatus ? 1.25 : 1.0);
      const catchChance = ballDef.ballMod >= 100 ? 1.0 : Math.min(0.98, baseChance * (ballDef.ballMod || 1) * razzMult * statusMult);
      const caught = Math.random() < catchChance;

      // Phase 1: Ball impacts target -> absorbs Pokémon -> starts 3 wobble shakes
      setTimeout(() => {
        if (!inBattle || !activeWild) return;
        wbEnemyImg.classList.add('captured');
        spawnWbParticles(viewW * 0.72, viewH * 0.30, '#f87171', 20);
        wbPokeballActor.className = `wb-pokeball-actor wobble ${ballTier}`;
        playTone(440, 0.09, 'sine', 0.09, 0.05);
        playTone(465, 0.09, 'sine', 0.09, 0.58);
        playTone(490, 0.09, 'sine', 0.09, 1.12);
      }, 540);

      // Phase 2: Resolve Capture or Break Free
      setTimeout(() => {
        if (!inBattle || !activeWild) { battleBusy = false; return; }
        try {
          if (caught) {
            wbPokeballActor.className = `wb-pokeball-actor locked ${ballTier}`;
            addCapturedPokemonToBox(targetMon);
            if (targetMon.isAlpha) grantAlphaRewards(targetMon, true);
            const { expGain, leveled } = grantVictoryRewards(targetMon);
            const s = loadSave() || {};
            s.totalCatches = (s.totalCatches || 0) + 1;
            s.totalBattlesWon = (s.totalBattlesWon || 0) + 1;
            writeSave(s);
            if (window.__bumpDaily) { window.__bumpDaily('wins'); window.__bumpDaily('catches'); }

            spawnWbParticles(viewW * 0.72, viewH * 0.30, '#fde047', 42);
            spawnFloatingPop('★ CAUGHT!', true, 'is-callout');
            spawnFloatingPop(`+${expGain} EXP`, false, 'is-buff');
            playTone(523.25, 0.12, 'triangle', 0.13, 0);
            playTone(659.25, 0.12, 'triangle', 0.13, 0.11);
            playTone(783.99, 0.12, 'triangle', 0.13, 0.22);
            playTone(1046.5, 0.34, 'triangle', 0.16, 0.33);
            wbLog.textContent = `Gotcha! ${targetMon.name} was caught! ${playerMon.name} gained +${expGain} Catch EXP${leveled ? ` & leveled up to Lv.${playerMon.lv}!` : '!'}`;
            updateBattleHud();
            showToast(`★ Caught ${targetMon.name}! (+${expGain} EXP)`);
            setTimeout(() => endWildBattle(false, true), 1250);
          } else {
            wbPokeballActor.className = 'wb-pokeball-actor hidden';
            wbEnemyImg.classList.remove('captured');
            spawnWbParticles(viewW * 0.72, viewH * 0.30, '#ffffff', 16);
            playTone(260, 0.14, 'sawtooth', 0.10, 0);
            wbLog.textContent = `Oh no! Wild ${targetMon.name} broke free!`;
            setTimeout(() => {
              if (!inBattle || !activeWild) { battleBusy = false; return; }
              enemyCounterAttack(() => setBattleButtonsEnabled(true));
            }, 620);
          }
        } catch (err) {
          console.error('Catch resolution error:', err);
          wbPokeballActor.className = 'wb-pokeball-actor hidden';
          wbEnemyImg.classList.remove('captured');
          setBattleButtonsEnabled(true);
        }
      }, 2120);
    });

    wbBtnRun.addEventListener('click', () => {
      if (battleBusy) return;
      showToast('Escaped safely!');
      endWildBattle(false);
    });

    // Context button (Battle nearest wild Pokémon or read Signpost)
    let nearestWild = null;
    let nearestSign = null;
    btnInteract.addEventListener('click', () => {
      if (inBattle) return;
      if (nearestWild) {
        if (gymRun) { if (!(nearestWild.gymBoss && gymRun.sealed)) gymEncounter(nearestWild); else showToast('🔒 The Apex is sealed. Defeat every guardian first!'); }
        else startWildBattle(nearestWild);
      } else if (nearestSign) {
        showToast(nearestSign.text);
        playTone(660, 0.09, 'sine', 0.08, 0);
      } else if (gymRun) {
        showToast(gymRun.sealed ? `Defeat ${gymRun.left} more guardian${gymRun.left === 1 ? '' : 's'} to break the seal!` : `The Apex ${gymRun.bossName} awaits on the dais!`);
      } else if (window.__EXPLORE_WORLD && window.__EXPLORE_WORLD.interact(playerMon)) {
        // handled by the world module (berries, dig spots, scan pulse)
      } else {
        showToast('Explore the route for wild Pokémon & rare glowing items!');
      }
    });

    // =========================================================================
    // MAIN 60FPS GAME LOOP
    // =========================================================================
    let rafId = null;
    let lastTime = 0;
    let fpsFrames = 0;
    let fpsTimer = 0;

    function tick(now) {
      if (!lastTime) lastTime = now;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;



      if (encounterCooldown > 0) encounterCooldown -= dt;
      // wild Pokémon wander off now and then and new ones arrive (fresh encounters + fresh shiny rolls)
      if (!inBattle && !gymRun) {
        wanderT = (typeof wanderT === 'number' ? wanderT : 30) - dt;
        if (wanderT <= 0) {
          wanderT = 30 + Math.random() * 20;
          const far = wildSpawns.filter(w => !w.isShiny && !w.isAlpha && !w.noticed && Math.hypot(w.x - playerMon.x, w.y - playerMon.y) > 260);
          if (far.length) { const w = far[Math.floor(Math.random() * far.length)]; respawnOneWild(w); }
        }
      }
      if (routeTransitionLock > 0) routeTransitionLock -= dt;

      // Respawn overworld items periodically if under 6
      if (!inBattle && !gymRun && itemSpawns.length < 6) {
        itemRespawnTimer += dt;
        if (itemRespawnTimer >= 10) {
          itemRespawnTimer = 0;
          spawnOneItem();
        }
      }

      // 1. Direct Pokémon Movement with Smooth Acceleration & Braking
      let mx = input.dx * input.mag;
      let my = input.dy * input.mag;
      if (keys['arrowup'] || keys['w']) my -= 1;
      if (keys['arrowdown'] || keys['s']) my += 1;
      if (keys['arrowleft'] || keys['a']) mx -= 1;
      if (keys['arrowright'] || keys['d']) mx += 1;

      const mLen = Math.hypot(mx, my);
      const hasInput = !inBattle && mLen > 0.08;
      const isDashing = hasInput && (playerMon.sprinting || input.mag > 0.85);

      let targetVx = 0, targetVy = 0;
      if (hasInput) {
        const nx = mx / Math.max(1, mLen);
        const ny = my / Math.max(1, mLen);
        const moveSpeed = isDashing ? 250 : 165;
        targetVx = nx * moveSpeed;
        targetVy = ny * moveSpeed;
        if (Math.abs(nx) > 0.14) playerMon.facingLeft = nx < 0;
      }

      // Snappy acceleration + smooth grounded deceleration
      const accel = hasInput ? 14 : 11;
      playerMon.vx += (targetVx - playerMon.vx) * Math.min(1, dt * accel);
      playerMon.vy += (targetVy - playerMon.vy) * Math.min(1, dt * accel);

      const playerSpeed = Math.hypot(playerMon.vx, playerMon.vy);
      const isMoving = !inBattle && playerSpeed > 8;

      if (isMoving) {
        const stepX = playerMon.vx * dt;
        const stepY = playerMon.vy * dt;
        if (!collidesAt(playerMon.x + stepX, playerMon.y)) playerMon.x += stepX;
        else playerMon.vx *= 0.25;
        if (!collidesAt(playerMon.x, playerMon.y + stepY)) playerMon.y += stepY;
        else playerMon.vy *= 0.25;

        // Stride phase advances proportionally to actual ground speed
        playerMon.stride += (playerSpeed * dt) * 0.062;

        // Alternating left/right footstep dust synced to exact footfall!
        const curSign = Math.sin(playerMon.stride) >= 0 ? 1 : -1;
        if (curSign !== playerMon.lastStepSign) {
          playerMon.lastStepSign = curSign;
          const dirX = playerMon.vx / Math.max(1, playerSpeed);
          const dirY = playerMon.vy / Math.max(1, playerSpeed);
          spawnParticle(
            playerMon.x + curSign * 7,
            playerMon.y + 3,
            -dirX * 18 + curSign * 5,
            -dirY * 12 - 7,
            0.36,
            isDashing ? 3.8 : 2.5,
            isDashing ? playerMon.accent : 'rgba(246, 224, 174, 0.72)'
          );
        }
      }

      // Tall grass wade detection & leaf rustles
      playerMon.inTallGrass = isInsideGrass(playerMon.x, playerMon.y);
      if (playerMon.inTallGrass && isMoving) {
        playerMon.grassRustleTimer -= dt;
        if (playerMon.grassRustleTimer <= 0) {
          playerMon.grassRustleTimer = isDashing ? 0.12 : 0.18;
          spawnParticle(playerMon.x + (Math.random() - 0.5) * 18, playerMon.y - 4, (Math.random() - 0.5) * 34, -22 - Math.random() * 14, 0.44, 2.9, '#4ade80');
        }
      }

      // Check on-foot North / South Route Exit Gates
      if (!inBattle && !gymRun && routeTransitionLock <= 0) {
        const curRt = ROUTE_TABLES[ACTIVE_ROUTE_ID] || ROUTE_TABLES.route1;
        if (curRt.nextRoute && Math.abs(playerMon.x - WORLD_W / 2) < 95 && playerMon.y <= 102) {
          travelToRoute(curRt.nextRoute, 'south');
        } else if (curRt.prevRoute && Math.abs(playerMon.x - WORLD_W / 2) < 95 && playerMon.y >= WORLD_H - 142) {
          travelToRoute(curRt.prevRoute, 'north');
        }
      }

      // Check item pickups
      if (!inBattle) {
        for (let i = itemSpawns.length - 1; i >= 0; i--) {
          if (Math.hypot(playerMon.x - itemSpawns[i].x, playerMon.y - itemSpawns[i].y) < 34) {
            collectItem(itemSpawns[i], i);
          }
        }
      }

      // 2. Update Roaming Overworld Wild Pokémon (Organic Curved Steering & Idle Look-Arounds)
      nearestWild = null;
      let nearestWildDist = 104;
      for (let i = 0; i < wildSpawns.length; i++) {
        const w = wildSpawns[i];
        // ---- v25.2 temperament AI (notice → react: flee / charge / approach / sleep) ----
        let aiOverride = false;
        if (!inBattle) {
          const dP = Math.hypot(playerMon.x - w.x, playerMon.y - w.y);
          if (w.emote) { w.emote.t -= dt; if (w.emote.t <= 0) w.emote = null; }
          if (w.teleportCd > 0) w.teleportCd -= dt;
          if (w.calmT > 0) { w.calmT -= dt; w.noticed = false; }
          const inGrass = w.loco !== 'fly' && isInsideGrass(w.x, w.y);
          w.hidden = false; // always visible (v25.3): hiding in grass made routes look empty
          if (inGrass && !w.noticed && w.mode !== 'sleep') {
            // grass rustles around Pokémon moving through it
            w.rustleT = (w.rustleT || 0) - dt;
            if (w.rustleT <= 0) {
              w.rustleT = 1.4 + Math.random() * 2;
              for (let k = 0; k < 4; k++) spawnParticle(w.x + (Math.random() - 0.5) * 30, w.y - 4 - Math.random() * 10, (Math.random() - 0.5) * 50, -26 - Math.random() * 22, 0.55, 2.4 + Math.random() * 1.6, k % 3 ? '#4ade80' : '#a3e635');
            }
          }
          w.leash = w.leashBase || 102;
          if (w.mode === 'sleep') {
            aiOverride = true;
            w.targetVx = 0; w.targetVy = 0;
            w.zzzT -= dt;
            if (w.zzzT <= 0) { w.zzzT = 1.1; w._zzz = (w._zzz || 0) + 1; }
            // dashing nearby wakes it; tiptoeing lets you sneak up
            if ((isDashing && dP < 110) || (dP < 140 && Math.random() < dt * 0.04)) {
              w.mode = 'wander'; w.noticed = true; w.reactT = 0.45;
              w.emote = { ch: '!', t: 1.0 };
              playTone(880, 0.06, 'square', 0.05, 0);
            }
          } else {
            const noticeR = w.temper === 'charge' ? 160 : w.temper === 'calm' ? 70 : 120;
            if (!w.noticed && !(w.calmT > 0) && dP < noticeR) {
              w.noticed = true; w.reactT = 0.4;
              w.emote = { ch: w.temper === 'curious' ? '?' : (w.temper === 'calm' ? '…' : '!'), t: 1.0 };
              if (w.temper !== 'calm') playTone(w.temper === 'charge' ? 520 : 880, 0.06, 'square', 0.05, 0);
            } else if (w.noticed && dP > 260) {
              w.noticed = false; w.mode = 'wander';
            }
            if (w.noticed && w.temper !== 'calm') {
              aiOverride = true;
              const ax = (playerMon.x - w.x) / Math.max(1, dP), ay = (playerMon.y - w.y) / Math.max(1, dP);
              if (w.reactT > 0) {
                w.reactT -= dt; w.targetVx = 0; w.targetVy = 0; w.facingLeft = ax < 0;
              } else if (w.temper === 'flee') {
                if (w.id === 63 && w.teleportCd <= 0) {
                  // Abra teleports to another patch of grass
                  for (let k = 0; k < 10; k++) spawnParticle(w.x + (Math.random() - 0.5) * 30, w.y - 14 + (Math.random() - 0.5) * 30, (Math.random() - 0.5) * 60, (Math.random() - 0.5) * 60, 0.6, 3, '#f0abfc');
                  const gp = grassPatches[Math.floor(Math.random() * grassPatches.length)];
                  w.x = w.homeX = gp.x + 40 + Math.random() * (gp.w - 80);
                  w.y = w.homeY = gp.y + 40 + Math.random() * (gp.h - 80);
                  w.vx = w.vy = 0; w.noticed = false; w.teleportCd = 6;
                  playTone(1200, 0.08, 'sine', 0.05, 0); playTone(1600, 0.08, 'sine', 0.04, 0.06);
                } else {
                  const spd = w.loco === 'fly' ? 120 : 108;
                  w.targetVx = -ax * spd; w.targetVy = -ay * spd; w.leash = 300;
                  if (Math.random() < dt * 8) spawnParticle(w.x, w.y + 2, ax * 20, -6, 0.3, 2.2, 'rgba(246,224,174,.7)');
                }
              } else if (w.temper === 'charge') {
                const spd = 96;
                w.targetVx = ax * spd; w.targetVy = ay * spd; w.leash = 320;
                if (Math.random() < dt * 10) spawnParticle(w.x, w.y + 2, -ax * 24, -8, 0.32, 2.6, 'rgba(246,224,174,.8)');
              } else if (w.temper === 'curious') {
                if (dP > 66) { w.targetVx = ax * 38; w.targetVy = ay * 38; w.leash = 220; }
                else { w.targetVx = 0; w.targetVy = 0; w.facingLeft = ax < 0; }
              }
            }
          }
        }
        if (aiOverride) {
          w.aiState = 'walk';
          w.aiTimer = 0.8;
        }
        w.aiTimer -= dt;
        if (!aiOverride && w.aiTimer <= 0) {
          if (w.aiState === 'walk' && Math.random() < 0.62) {
            w.aiState = 'idle';
            w.targetVx = 0;
            w.targetVy = 0;
            w.aiTimer = 1.2 + Math.random() * 2.0;
          } else {
            w.aiState = 'walk';
            // Soft leash: steer gently back toward home grass patch if drifting far
            const homeDx = w.homeX - w.x;
            const homeDy = w.homeY - w.y;
            const homeDist = Math.hypot(homeDx, homeDy);
            if (homeDist > 58) {
              w.wanderAng = Math.atan2(homeDy, homeDx) + (Math.random() - 0.5) * 0.9;
            } else {
              w.wanderAng += (Math.random() - 0.5) * 1.9;
            }
            const baseSpd = w.loco === 'fly' ? (38 + Math.random() * 20) : w.loco === 'crawl' ? (16 + Math.random() * 10) : (28 + Math.random() * 18);
            w.targetVx = Math.cos(w.wanderAng) * baseSpd;
            w.targetVy = Math.sin(w.wanderAng) * baseSpd;
            w.aiTimer = 1.4 + Math.random() * 2.0;
          }
        }

        if (!inBattle) {
          // Gentle curved drift while wandering so paths arc naturally
          if (w.aiState === 'walk' && !aiOverride) {
            w.wanderAng += (Math.random() - 0.5) * 1.2 * dt;
            const curSpd = Math.hypot(w.targetVx, w.targetVy);
            w.targetVx = Math.cos(w.wanderAng) * curSpd;
            w.targetVy = Math.sin(w.wanderAng) * curSpd;
          } else if (!aiOverride) {
            // Natural idle look-around
            w.lookTimer -= dt;
            if (w.lookTimer <= 0) {
              w.lookTimer = 1.6 + Math.random() * 2.6;
              if (Math.random() < 0.5) w.facingLeft = !w.facingLeft;
            }
          }

          // Smooth velocity easing
          const ease = aiOverride ? 7 : 4.5;
          w.vx += (w.targetVx - w.vx) * Math.min(1, dt * ease);
          w.vy += (w.targetVy - w.vy) * Math.min(1, dt * ease);

          // Inchworm speed modulation for crawlers
          const crawlMod = w.loco === 'crawl' ? (0.45 + 0.55 * Math.max(0, Math.sin(w.stride))) : 1;
          const nwx = w.x + w.vx * crawlMod * dt;
          const nwy = w.y + w.vy * crawlMod * dt;
          if (Math.hypot(nwx - w.homeX, nwy - w.homeY) < (w.leash || 102) && !collidesAt(nwx, nwy)) {
            w.x = nwx; w.y = nwy;
            if (Math.abs(w.vx) > 3.5) w.facingLeft = w.vx < 0;
          } else {
            // Smoothly curve away from obstacle instead of harsh bounce
            w.wanderAng += Math.PI * 0.75;
            if (aiOverride) {
              // slide along the obstacle instead of reversing toward/away from the player
              const ang = Math.atan2(w.targetVy, w.targetVx) + (Math.random() < 0.5 ? 1.2 : -1.2);
              const sp = Math.hypot(w.targetVx, w.targetVy);
              const tx = w.x + Math.cos(ang) * sp * dt, ty = w.y + Math.sin(ang) * sp * dt;
              if (!collidesAt(tx, ty) && Math.hypot(tx - w.homeX, ty - w.homeY) < (w.leash || 102) + 20) { w.x = tx; w.y = ty; }
            } else {
              w.targetVx = -w.targetVx * 0.7;
              w.targetVy = -w.targetVy * 0.7;
            }
          }

          const wildSpeed = Math.hypot(w.vx, w.vy);
          if (wildSpeed > 3) {
            w.stride += (wildSpeed * dt) * (w.loco === 'crawl' ? 0.18 : 0.14);
          }

          if (w.isShiny && Math.random() < 0.12) {
            spawnParticle(w.x + (Math.random() - 0.5) * 28, w.y - 18 + (Math.random() - 0.5) * 20, 0, -20, 0.55, 3, '#fde047');
          } else if (w.isRareBonus && Math.random() < 0.08) {
            spawnParticle(w.x + (Math.random() - 0.5) * 26, w.y - 16 + (Math.random() - 0.5) * 18, 0, -16, 0.5, 2.5, '#38bdf8');
          }

          const distToPlayer = Math.hypot(playerMon.x - w.x, playerMon.y - w.y);
          const anyOverlayOpen = !!document.querySelector('.fx-scene, .hx-cine, .gs-overlay, .v20-modal:not(.hidden), .modal-backdrop.open, #kanto-map-modal:not(.hidden), #pc-modal:not(.hidden), #bag-modal:not(.hidden), #pokecenter-modal:not(.hidden), #v241-stat-modal:not(.hidden)');
          if (!anyOverlayOpen && distToPlayer < 36 && encounterCooldown <= 0 && !(w.calmT > 0) && !(gymRun && (gymRun.pending || (w.gymBoss && gymRun.sealed)))) {
            if (gymRun) gymEncounter(w); else startWildBattle(w);
          } else if (distToPlayer < nearestWildDist) {
            nearestWildDist = distToPlayer;
            nearestWild = w;
          }
        }
      }

      // Signpost proximity check
      nearestSign = null;
      for (let i = 0; i < (gymRun ? 0 : signs.length); i++) {
        if (Math.hypot(playerMon.x - signs[i].x, playerMon.y - signs[i].y) < 62) {
          nearestSign = signs[i];
          break;
        }
      }

      if (nearestWild) {
        interactIcon.textContent = '⚔️';
        interactLabel.textContent = 'BATTLE';
        btnInteract.classList.add('pulse-ready');
        hintBanner.textContent = gymRun ? (nearestWild.gymBoss ? (gymRun.sealed ? `👑 Apex ${nearestWild.name} Lv.${nearestWild.lv} · sealed until every guardian falls` : `👑 Apex ${nearestWild.name} Lv.${nearestWild.lv} · walk up to challenge it!`) : `⚔️ Guardian ${nearestWild.name} Lv.${nearestWild.lv} · walk into it to battle`) : nearestWild.hidden ? 'Something is rustling in the grass…' : `${nearestWild.isRareBonus ? '💎 RARE · ' : ''}${nearestWild.mode === 'sleep' ? '💤 Sleeping ' : 'Wild '}${nearestWild.isShiny ? '✨ Shiny ' : ''}${nearestWild.name} Lv.${nearestWild.lv}${nearestWild.mode === 'sleep' ? ' · sneak up for a better catch' : ` (${nearestWild.nature.name})`}`;
        hintBanner.classList.remove('hidden');
      } else if (nearestSign) {
        interactIcon.textContent = '🪧';
        interactLabel.textContent = 'READ';
        btnInteract.classList.add('pulse-ready');
        hintBanner.textContent = nearestSign.text;
        hintBanner.classList.remove('hidden');
      } else {
        const wi = !gymRun && window.__EXPLORE_WORLD && window.__EXPLORE_WORLD.nearestInteract && window.__EXPLORE_WORLD.nearestInteract(playerMon);
        if (wi) {
          interactIcon.textContent = wi.icon;
          interactLabel.textContent = wi.label;
          btnInteract.classList.add('pulse-ready');
          hintBanner.textContent = wi.hint;
          hintBanner.classList.remove('hidden');
        } else {
          interactIcon.textContent = gymRun ? '🏛️' : '🌿';
          interactLabel.textContent = gymRun ? 'GOAL' : 'SCAN';
          btnInteract.classList.remove('pulse-ready');
          hintBanner.classList.add('hidden');
        }
      }

      // 3. Smooth Follow-Cam with clamped edges
      const lookX = isMoving ? (input.dx * 28) : (playerMon.facingLeft ? -14 : 14);
      const lookY = isMoving ? (input.dy * 22) : 0;
      camera.zoom += (camera.targetZoom - camera.zoom) * Math.min(1, dt * 8);
      camera.x += (playerMon.x + lookX - camera.x) * Math.min(1, dt * 7.0);
      camera.y += (playerMon.y + lookY - camera.y) * Math.min(1, dt * 7.0);

      const minZoom = Math.max(viewW / WORLD_W, viewH / WORLD_H, 1.0);
      const effZoom = Math.max(minZoom, camera.zoom);
      const halfW = (viewW / 2) / effZoom;
      const halfH = (viewH / 2) / effZoom;
      camera.x = Math.max(halfW, Math.min(WORLD_W - halfW, camera.x));
      camera.y = Math.max(halfH, Math.min(WORLD_H - halfH, camera.y));

      // 4. Update Particles, Motes & Floating Pickup Popups
      for (let i = 0; i < POOL_SIZE; i++) {
        const p = particlePool[i];
        if (!p.active) continue;
        p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
        if (p.life <= 0) p.active = false;
      }
      for (let i = 0; i < ambientMotes.length; i++) {
        const m = ambientMotes[i];
        m.x += m.vx * dt; m.y += m.vy * dt;
        if (m.x > WORLD_W) m.x = 0;
        if (m.y > WORLD_H) m.y = 0;
      }
      for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        ft.y -= 26 * dt;
        ft.life -= dt;
        if (ft.life <= 0) floatingTexts.splice(i, 1);
      }

      // 5. RENDER CANVAS (Painted Route 1 + Shadows + Items + Auras + Badges)
      ctx.save();
      ctx.translate(viewW / 2, viewH / 2);
      ctx.scale(effZoom, effZoom);
      ctx.translate(-camera.x, -camera.y);

      const cullLeft = camera.x - halfW - 80;
      const cullRight = camera.x + halfW + 80;
      const cullTop = camera.y - halfH - 80;
      const cullBottom = camera.y + halfH + 90;

      if (mapLoaded) {
        ctx.drawImage(mapImg, 0, 0, WORLD_W, WORLD_H);
      } else {
        ctx.fillStyle = '#478f44';
        ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      }

      // Subtle biome atmospheric tint per Kanto route
      const activeRt = ROUTE_TABLES[ACTIVE_ROUTE_ID] || ROUTE_TABLES.route1;
      if (activeRt.tint && !activeMapIsCustom) {
        ctx.fillStyle = activeRt.tint;
        ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      }

      // Draw glowing North (Next Route) & South (Previous Route) walking gates
      const pulse = 0.65 + 0.35 * Math.sin(now * 0.005);
      const drawGate = (gx, gy, label, arrow) => {
        ctx.save();
        const grad = ctx.createRadialGradient(gx, gy, 8, gx, gy, 62);
        grad.addColorStop(0, `rgba(250, 204, 21, ${0.42 * pulse})`);
        grad.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(gx, gy, 68, 28, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(10, 15, 30, 0.86)';
        ctx.strokeStyle = `rgba(251, 191, 36, ${0.75 * pulse})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(gx - 78, gy - 16, 156, 30, 15);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fef08a';
        ctx.font = '800 12px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${arrow} ${label}`, gx, gy - 1);
        ctx.restore();
      };
      if (!gymRun && activeRt.nextRoute && ROUTE_TABLES[activeRt.nextRoute]) {
        drawGate(WORLD_W / 2, 92, ROUTE_TABLES[activeRt.nextRoute].name.toUpperCase(), '▲');
      }
      if (!gymRun && activeRt.prevRoute && ROUTE_TABLES[activeRt.prevRoute]) {
        drawGate(WORLD_W / 2, WORLD_H - 132, ROUTE_TABLES[activeRt.prevRoute].name.toUpperCase(), '▼');
      }

      // Draw glowing overworld items
      for (let i = 0; i < itemSpawns.length; i++) {
        const it = itemSpawns[i];
        if (it.x >= cullLeft && it.x <= cullRight && it.y >= cullTop && it.y <= cullBottom) {
          drawOverworldItem(it, now);
        }
      }

      if (gymRun) { if (window.__GYM_ARENA) window.__GYM_ARENA.drawOverlay(ctx, now, gymRun); }
      else if (window.__EXPLORE_WORLD) window.__EXPLORE_WORLD.drawGround(ctx, now, { camera, effZoom, playerMon, ACTIVE_ROUTE_ID });

      // Ground shadows & auras for wild Pokémon
      for (let i = 0; i < wildSpawns.length; i++) {
        const w = wildSpawns[i];
        const wildSpeed = Math.hypot(w.vx, w.vy);
        syncActorTransform(w, false, wildSpeed, false, now, dt, effZoom);
        if (w.domEl) { w.domEl.classList.toggle('ow-hidden', !!w.hidden); w.domEl.classList.toggle('ow-asleep', w.mode === 'sleep'); }
        if (w.x < cullLeft || w.x > cullRight || w.y < cullTop || w.y > cullBottom) continue;

        ctx.save();
        ctx.translate(w.x, w.y);
        if (w.isShiny) {
          const pulse = 1 + Math.sin(now * 0.006) * 0.14;
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.92)';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.ellipse(0, 2, 23 * pulse, 9.5 * pulse, 0, 0, Math.PI * 2);
          ctx.stroke();
        } else if (w.isRareBonus) {
          const pulse = 1 + Math.sin(now * 0.005) * 0.10;
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
          ctx.lineWidth = 1.9;
          ctx.beginPath();
          ctx.ellipse(0, 2, 21 * pulse, 8.5 * pulse, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = w.loco === 'fly' ? 'rgba(0, 0, 0, 0.25)' : 'rgba(0, 0, 0, 0.36)';
        ctx.beginPath();
        ctx.ellipse(0, 3, w.loco === 'fly' ? 15 : 18, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        if (w.hidden) { ctx.restore(); continue; }
        // Compact level badge below shadow
        ctx.fillStyle = 'rgba(10, 15, 28, 0.80)';
        ctx.beginPath();
        ctx.roundRect(-24, 10, 48, 15, 7);
        ctx.fill();
        ctx.fillStyle = w.gymBoss ? '#fde047' : w.isShiny ? '#fde047' : w.isRareBonus ? '#7dd3fc' : '#f8fafc';
        ctx.font = 'bold 9.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(w.gymBoss ? `👑 Lv.${w.lv}` : w.gymIdx !== undefined ? `⚔️ Lv.${w.lv}` : `Lv.${w.lv}${w.isShiny ? '✨' : w.isRareBonus ? '💎' : ''}`, 0, 18);
        ctx.restore();
      }

      // Player Pokémon ground shadow & active ring
      syncActorTransform(playerMon, true, playerSpeed, isDashing, now, dt, effZoom);
      ctx.save();
      ctx.translate(playerMon.x, playerMon.y);
      const ringPulse = 1 + Math.sin(now * 0.005) * 0.08;
      ctx.strokeStyle = playerMon.isShiny ? 'rgba(253, 224, 71, 0.90)' : 'rgba(255, 255, 255, 0.52)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 3, 24 * ringPulse, 9.5 * ringPulse, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
      ctx.beginPath();
      ctx.ellipse(0, 3, 21, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Pooled dust / leaf / sparkle particles
      for (let i = 0; i < POOL_SIZE; i++) {
        const p = particlePool[i];
        if (!p.active) continue;
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ambient drifting sunlit pollen & leaves
      for (let i = 0; i < ambientMotes.length; i++) {
        const m = ambientMotes[i];
        if (m.x < cullLeft || m.x > cullRight || m.y < cullTop || m.y > cullBottom) continue;
        ctx.globalAlpha = m.a;
        ctx.fillStyle = m.isLeaf ? '#86efac' : '#fef08a';
        ctx.beginPath();
        if (m.isLeaf) ctx.ellipse(m.x, m.y, m.r * 1.6, m.r * 0.8, now * 0.002 + i, 0, Math.PI * 2);
        else ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Floating item pickup popups
      ctx.globalAlpha = 1;
      for (let i = 0; i < floatingTexts.length; i++) {
        const ft = floatingTexts[i];
        ctx.globalAlpha = Math.max(0, Math.min(1, ft.life / ft.maxLife * 1.4));
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(6, 9, 18, 0.9)';
        ctx.lineWidth = 3.5;
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // Subtle golden-hour sunlight glow in screen space
      const sunGrad = ctx.createRadialGradient(viewW * 0.16, viewH * 0.08, 10, viewW * 0.16, viewH * 0.08, viewW * 0.85);
      sunGrad.addColorStop(0, 'rgba(254, 240, 138, 0.16)');
      sunGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, viewW, viewH);

      if (window.__EXPLORE_WORLD && !gymRun) {
        try {
          window.__EXPLORE_WORLD.frame(dt, now, { camera, effZoom, viewW, viewH, playerMon, wildSpawns, itemSpawns, grassPatches, rockColliders, signs, ACTIVE_ROUTE_ID, ROUTE_TABLES, WORLD_W, WORLD_H, inBattle, isMoving, isDashing, mapImg, spawnParticle, spawnFloatingText, collidesAt });
        } catch (err) { if (!window.__ewErr) { window.__ewErr = 1; console.warn('explore world frame failed', err); } }
      }
      rafId = requestAnimationFrame(tick);
    }

    function stopExploreLoop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTime = 0;
    }

    function initExploreMode() {
      try { repairDexOnce(); } catch (_) {}
      resizeExploreCanvas();
      syncPartnerFromSave();
      if (!gymRun) {
        loadRouteMap(ROUTE_TABLES[ACTIVE_ROUTE_ID]);
        if (wildSpawns.length === 0) spawnWildPokemon();
        if (itemSpawns.length === 0) seedInitialItems();
      }
      inBattle = false;
      routeTransitionLock = 0;
      wbOverlay.classList.add('hidden');
      statsModal.classList.add('hidden');
      bagModal.classList.add('hidden');
      camera.zoom = 1;
      camera.targetZoom = 1;
      stopExploreLoop();
      rafId = requestAnimationFrame(tick);
    }

    window.addEventListener('resize', () => {
      if (currentScreen === 'explore') resizeExploreCanvas();
    });

    window.__initExploreMode = initExploreMode;
    window.__stopExploreLoop = stopExploreLoop;
    window.__PA = {
      SPECIES_DB,
      SPECIES_TYPES,
      TYPE_COLORS,
      ROUTE_TABLES,
      TYPE_CHART,
      getSpeciesTypes,
      homeArt,
      showdownArt,
      setAnimatedSpriteSrc,
      formatDex,
      getStorageBox,
      autoSortStorageList,
      normalizeBoxEntry,
      switchActivePartner,
      syncPartnerFromSave,
      saveExploreState,
      refreshTopHud,
      buildStartingMovesForLevel,
      calcAuthenticStats,
      getNatureObj,
      startGymBattle,
      startGymStageBattle,
      getHomeArt: (id, shiny) => homeArt(id, shiny),
      getPokeballSvg,
      getInventory: () => inventory,
      openBagModal: (p) => openBagModal(p),
      getParty: () => getParty(),
      getItemDef: (k) => ITEM_DEFS[k] || BAG_EXTRA_DEFS[k] || null,
      getSelectedBall: () => selectedBallKey,
      setSelectedBall: (k) => { if (BALL_ORDER.includes(k)) { selectedBallKey = k; saveExploreState(); refreshTopHud(); } },
      healAmountFor: (key, maxHp) => healAmountFor(key, maxHp),
      enterGymArena: (gym, opts) => enterGymArena(gym, opts),
      exitGymArena: (open) => exitGymArena(open),
      inGymArena: () => !!gymRun,
      getWildSpawns: () => wildSpawns,
      gymArenaState: () => gymRun,
      nightMonFor: (rid) => nightMonFor(rid),
      pickWeightedWild: (rid) => pickWeightedWild(rid),
      healMon: (uid, amt) => {
        if (uid === playerMon.uid) { fixHp(playerMon); const b0 = playerMon.hp; playerMon.hp = Math.min(playerMon.maxHp, playerMon.hp + amt); saveExploreState(); refreshTopHud(); return playerMon.hp - b0; }
        const s = loadSave() || {}; const e = (s.caughtList || []).find(m => m.uid === uid); if (!e) return 0;
        const n = normalizeBoxEntry(e); const nh = Math.min(n.maxHp, Math.max(0, n.hp) + amt); e.hp = nh; e.maxHp = n.maxHp; writeSave(s); return nh - n.hp;
      },
      releaseMon: (uid) => {
        if (uid === playerMon.uid) return false;
        const s = loadSave() || {};
        if (!Array.isArray(s.caughtList) || s.caughtList.length <= 1) return false;
        s.caughtList = s.caughtList.filter(m => m.uid !== uid);
        if (Array.isArray(s.party)) s.party = s.party.filter(u => u !== uid);
        if (s.sanctuaryResidentUid === uid) s.sanctuaryResidentUid = playerMon.uid;
        s.caughtCount = s.caughtList.length; caughtCount = s.caughtCount;
        writeSave(s); refreshTopHud(); return true;
      },
      getPartyUids: () => getPartyUids(),
      setPartyUids: (u) => setPartyUids(u),
      addToPartyIfRoom: (u) => addToPartyIfRoom(u),
      battleSwitchTo: (uid, afterFaint) => battleSwitchTo(uid, afterFaint),
      endBattleRetreat: () => { if (inBattle) { wbLog.textContent = `${playerMon.name} can't fight! Retreating to the trail…`; setTimeout(() => endWildBattle(false, false), 700); } },
      alphaInfo: (rid) => alphaInfo(rid),
      startAlphaBattle: (rid) => startAlphaBattle(rid),
      isInBattle: () => inBattle,
      isGymBattle: () => !!activeGymBattle,
      legendStatus,
      setAnimatedSpriteSrc: (el, id, shiny) => setAnimatedSpriteSrc(el, id, shiny),
      getActiveRouteId: () => ACTIVE_ROUTE_ID,
      openPcStorage: () => openPcStorage(false),
      getPlayerMon: () => playerMon,
      pokeballSvg: (kind = 'poke', small = false) => {
        const cls = small ? 'pb-svg pb-svg-sm' : 'pb-svg';
        if (kind === 'unseen') {
          return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="#64748b" stroke-width="2" opacity="0.55"/><line x1="2" y1="12" x2="22" y2="12" stroke="#64748b" stroke-width="2" opacity="0.55"/><circle cx="12" cy="12" r="3" fill="#0f172a" stroke="#64748b" stroke-width="2" opacity="0.7"/></svg>`;
        }
        const topCol = kind === 'great' ? '#2563eb' : (kind === 'ultra' ? '#1e293b' : (kind === 'master' ? '#7c3aed' : (kind === 'shiny' ? '#f59e0b' : '#ef4444')));
        const rimCol = kind === 'shiny' ? '#fef08a' : '#0f172a';
        const btnCol = kind === 'shiny' ? '#fde047' : '#f8fafc';
        return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 12 A10 10 0 0 1 22 12 Z" fill="${topCol}"/>
          <path d="M2 12 A10 10 0 0 0 22 12 Z" fill="#f8fafc"/>
          <line x1="2" y1="12" x2="22" y2="12" stroke="#0f172a" stroke-width="2.4"/>
          <circle cx="12" cy="12" r="10" fill="none" stroke="${rimCol}" stroke-width="2"/>
          <circle cx="12" cy="12" r="3.4" fill="${btnCol}" stroke="#0f172a" stroke-width="2"/>
        </svg>`;
      },
      // v25.9: candy removed; evolutions use level and stones only
      getCandyCount: () => 0,
      addSpeciesCandy: () => 0
    };
  })();
