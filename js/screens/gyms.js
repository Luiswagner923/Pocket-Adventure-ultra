/* Pocket Adventure — gyms, Indigo League, rematches, gym scenes and badge awards
   Part of the v25 module split. Shares core helpers (loadSave, writeSave, showToast, playTone, …) declared in js/core/core.js. */

  // =========================================================================
  // V20 COMPLETE MODULE: KANTO GYMS, POKÉ MART SHOP, RANGER QUESTS & VOICE PICKER
  // =========================================================================
  (() => {
    // --- 1. DEXTER VOICE PICKER + CUSTOM voices/001.mp3 SUPPORT ---
    const dexVoiceSel = document.getElementById('dex-voice-select');
    function populateDexVoices() {
      if (!dexVoiceSel || !('speechSynthesis' in window)) return;
      const voices = window.speechSynthesis.getVoices() || [];
      if (!voices.length) return;
      const enVoices = voices.filter(v => (v.lang || '').toLowerCase().startsWith('en'));
      const list = enVoices.length ? enVoices : voices;
      const savedName = localStorage.getItem('pa_dex_voice') || '';
      dexVoiceSel.innerHTML = list.map(v =>
        `<option value="${v.name}"${v.name === savedName ? ' selected' : ''}>${v.name.replace(/Microsoft |Google |Apple /gi, '').slice(0, 18)}</option>`
      ).join('');
    }
    if ('speechSynthesis' in window) {
      populateDexVoices();
      window.speechSynthesis.addEventListener('voiceschanged', populateDexVoices);
    }
    if (dexVoiceSel) {
      dexVoiceSel.addEventListener('change', () => {
        localStorage.setItem('pa_dex_voice', dexVoiceSel.value);
        showToast(`Dex voice set to ${dexVoiceSel.value.slice(0, 22)}`);
      });
    }

    // --- 2. KANTO 8-GYM CIRCUIT DATA & UI ---
    // v26: the 8 Kanto badges use the player's own badge art (badges/badge-<gym>.png); others keep their emoji
    const BADGE_ART_IDS = ['pewter', 'cerulean', 'vermilion', 'celadon', 'fuchsia', 'saffron', 'cinnabar', 'viridian'];
    function badgeArt(g, cls = '') {
      const id = g && (BADGE_ART_IDS.includes(g.id) ? g.id : BADGE_ART_IDS.includes(g.rematchOf) ? g.rematchOf : null);
      const emo = (g && g.badgeIcon) || '🏅';
      if (!id) return `<span class="badge-emoji ${cls}">${emo}</span>`;
      return `<img class="badge-art ${cls}" src="./badges/badge-${id}.png" alt="${(g.badgeName || '').replace(/"/g, '')}" draggable="false" onerror="this.outerHTML='<span class=&quot;badge-emoji ${cls}&quot;>${emo}</span>'">`;
    }
    window.__badgeArt = badgeArt;

    const KANTO_GYMS = [
      {
        id: 'pewter', city: 'Pewter City Gym', leader: 'Apex Onix', pack: 'Rock Guardians', type: 'Rock',
        badgeName: 'Boulder Badge', badgeIcon: '🪨', recLv: 8,
        accent: '#a8a29e', glow: 'rgba(168,162,158,0.42)', bg1: 'rgba(68,64,60,0.92)',
        quote: '"Wild Geodude, Graveler, and a towering Apex Onix fiercely guard this ancient stone arena."',
        team: [{ id: 74, lv: 8 }, { id: 75, lv: 10 }, { id: 95, lv: 12 }],
        rewardCoins: 250, rewardBall: 'greatball', rewardBallQty: 3,
        rewardTmKey: 'tm_rockslide', rewardTmName: 'TM39 Rock Slide'
      },
      {
        id: 'cerulean', city: 'Cerulean City Gym', leader: 'Apex Starmie', pack: 'Tide Guardians', type: 'Water',
        badgeName: 'Cascade Badge', badgeIcon: '💧', recLv: 15,
        accent: '#38bdf8', glow: 'rgba(56,189,248,0.45)', bg1: 'rgba(12,74,110,0.92)',
        quote: '"Staryu drift through the flooded arena while an Apex Starmie pulses at its heart."',
        team: [{ id: 120, lv: 14 }, { id: 121, lv: 18 }],
        rewardCoins: 350, rewardBall: 'greatball', rewardBallQty: 4
      },
      {
        id: 'vermilion', city: 'Vermilion City Gym', leader: 'Apex Raichu', pack: 'Storm Guardians', type: 'Electric',
        badgeName: 'Thunder Badge', badgeIcon: '⚡', recLv: 22,
        accent: '#facc15', glow: 'rgba(250,204,21,0.45)', bg1: 'rgba(113,63,18,0.92)',
        quote: '"Voltorb crackle along the rafters. Somewhere in the static, an Apex Raichu is waiting."',
        team: [{ id: 100, lv: 19 }, { id: 25, lv: 21 }, { id: 26, lv: 24 }],
        rewardCoins: 450, rewardBall: 'ultraball', rewardBallQty: 3
      },
      {
        id: 'celadon', city: 'Celadon City Gym', leader: 'Apex Vileplume', pack: 'Bloom Guardians', type: 'Grass',
        badgeName: 'Rainbow Badge', badgeIcon: '🌿', recLv: 28,
        accent: '#4ade80', glow: 'rgba(74,222,128,0.45)', bg1: 'rgba(20,83,45,0.92)',
        quote: '"The greenhouse air is thick with pollen. Vines part only for those an Apex Vileplume allows."',
        team: [{ id: 71, lv: 26 }, { id: 114, lv: 27 }, { id: 45, lv: 29 }],
        rewardCoins: 550, rewardBall: 'ultraball', rewardBallQty: 4
      },
      {
        id: 'fuchsia', city: 'Fuchsia City Gym', leader: 'Apex Weezing', pack: 'Miasma Guardians', type: 'Poison',
        badgeName: 'Soul Badge', badgeIcon: '☠️', recLv: 35,
        accent: '#c084fc', glow: 'rgba(192,132,252,0.45)', bg1: 'rgba(88,28,135,0.92)',
        quote: '"A violet haze hangs over the dojo floor. Something huge drifts inside it: an Apex Weezing."',
        team: [{ id: 109, lv: 33 }, { id: 89, lv: 35 }, { id: 110, lv: 38 }],
        rewardCoins: 700, rewardBall: 'ultraball', rewardBallQty: 5
      },
      {
        id: 'saffron', city: 'Saffron City Gym', leader: 'Apex Alakazam', pack: 'Mind Guardians', type: 'Psychic',
        badgeName: 'Marsh Badge', badgeIcon: '🔮', recLv: 42,
        accent: '#f472b6', glow: 'rgba(244,114,182,0.45)', bg1: 'rgba(131,24,67,0.92)',
        quote: '"Spoons float in mid-air. The Apex Alakazam already knows you are coming."',
        team: [{ id: 64, lv: 39 }, { id: 122, lv: 41 }, { id: 65, lv: 44 }],
        rewardCoins: 850, rewardBall: 'ultraball', rewardBallQty: 6
      },
      {
        id: 'cinnabar', city: 'Cinnabar Island Gym', leader: 'Apex Magmar', pack: 'Ember Guardians', type: 'Fire',
        badgeName: 'Volcano Badge', badgeIcon: '🔥', recLv: 48,
        accent: '#fb923c', glow: 'rgba(251,146,60,0.48)', bg1: 'rgba(124,45,18,0.92)',
        quote: '"Lava glows beneath the island arena, where an Apex Magmar rules the heat."',
        team: [{ id: 78, lv: 45 }, { id: 59, lv: 48 }, { id: 126, lv: 50 }],
        rewardCoins: 1000, rewardBall: 'ultraball', rewardBallQty: 8
      },
      {
        id: 'viridian', city: 'Viridian City Gym', leader: 'Apex Rhydon', pack: 'Earth Guardians', type: 'Ground',
        badgeName: 'Earth Badge', badgeIcon: '🌍', recLv: 54,
        accent: '#f59e0b', glow: 'rgba(245,158,11,0.52)', bg1: 'rgba(69,26,3,0.94)',
        quote: '"The ground trembles in steady beats: the footsteps of the Apex Rhydon, Kanto\'s final Guardian."',
        team: [{ id: 51, lv: 50 }, { id: 34, lv: 53 }, { id: 112, lv: 56 }],
        rewardCoins: 1500, rewardBall: 'masterball', rewardBallQty: 1
      }
    ];

    // =========================================================================
    // INDIGO LEAGUE: rival duels, Elite Four and the Champion
    // =========================================================================
    const INDIGO_LEAGUE = [
      { id: 'rival1', league: true, kind: 'rival', needBadges: 2, city: 'Route Duel', leader: 'Rival Pack', pack: 'Rival Pack', type: 'Mixed',
        badgeName: 'Rival Purse', badgeIcon: '⚔️', recLv: 18, accent: '#f97316', glow: 'rgba(249,115,22,0.45)', bg1: 'rgba(67,20,7,0.92)',
        quote: '"A wild pack has shadowed you since Pallet Town. Its leader is your partner\'s natural rival."',
        team: [{ id: 17, lv: 17 }, { id: 20, lv: 16 }, { line: 0, lv: 18 }], rewardCoins: 400, rewardBall: 'greatball', rewardBallQty: 3 },
      { id: 'rival2', league: true, kind: 'rival', needBadges: 4, city: 'Route Duel', leader: 'Rival Pack', pack: 'Rival Pack', type: 'Mixed',
        badgeName: 'Rival Purse', badgeIcon: '⚔️', recLv: 30, accent: '#f97316', glow: 'rgba(249,115,22,0.45)', bg1: 'rgba(67,20,7,0.92)',
        quote: '"The Rival Pack is back, bigger and bolder. Its leader has evolved."',
        team: [{ id: 17, lv: 30 }, { id: 64, lv: 29 }, { id: 58, lv: 29 }, { line: 1, lv: 32 }], rewardCoins: 800, rewardBall: 'ultraball', rewardBallQty: 3 },
      { id: 'rival3', league: true, kind: 'rival', needBadges: 6, city: 'Route Duel', leader: 'Rival Pack', pack: 'Rival Pack', type: 'Mixed',
        badgeName: 'Rival Purse', badgeIcon: '⚔️', recLv: 44, accent: '#f97316', glow: 'rgba(249,115,22,0.5)', bg1: 'rgba(67,20,7,0.94)',
        quote: '"Before Victory Road, the Rival Pack makes its last stand."',
        team: [{ id: 18, lv: 43 }, { id: 65, lv: 42 }, { id: 112, lv: 43 }, { id: 103, lv: 42 }, { line: 2, lv: 46 }], rewardCoins: 1400, rewardBall: 'ultraball', rewardBallQty: 5 },
      { id: 'lorelei', league: true, kind: 'elite', needBadges: 8, city: 'Indigo Plateau · Elite Four', leader: 'Glacier Lapras', pack: 'Glacier Lapras', type: 'Ice',
        badgeName: 'Glacier Seal', badgeIcon: '❄️', recLv: 56, accent: '#7dd3fc', glow: 'rgba(125,211,252,0.5)', bg1: 'rgba(12,74,110,0.94)',
        quote: '"Frost creeps across the first chamber of the Plateau. A Lapras song echoes off the ice."',
        team: [{ id: 87, lv: 54 }, { id: 91, lv: 53 }, { id: 80, lv: 54 }, { id: 124, lv: 56 }, { id: 131, lv: 56 }], rewardCoins: 2000, rewardBall: 'ultraball', rewardBallQty: 5 },
      { id: 'bruno', league: true, kind: 'elite', after: 'lorelei', city: 'Indigo Plateau · Elite Four', leader: 'Titan Machamp', pack: 'Titan Machamp', type: 'Fighting',
        badgeName: 'Titan Seal', badgeIcon: '🥊', recLv: 58, accent: '#f87171', glow: 'rgba(248,113,113,0.5)', bg1: 'rgba(69,10,10,0.94)',
        quote: '"Fists pound stone in rhythm. The Titan Machamp\'s pack has never lost a contest of strength."',
        team: [{ id: 95, lv: 53 }, { id: 107, lv: 55 }, { id: 106, lv: 55 }, { id: 95, lv: 56 }, { id: 68, lv: 58 }], rewardCoins: 2300, rewardBall: 'ultraball', rewardBallQty: 5 },
      { id: 'agatha', league: true, kind: 'elite', after: 'bruno', city: 'Indigo Plateau · Elite Four', leader: 'Phantom Gengar', pack: 'Phantom Gengar', type: 'Ghost',
        badgeName: 'Phantom Seal', badgeIcon: '👻', recLv: 60, accent: '#a78bfa', glow: 'rgba(167,139,250,0.5)', bg1: 'rgba(46,16,101,0.94)',
        quote: '"The torches gutter out. Laughter echoes from every shadow at once."',
        team: [{ id: 94, lv: 56 }, { id: 42, lv: 56 }, { id: 93, lv: 55 }, { id: 24, lv: 58 }, { id: 94, lv: 60 }], rewardCoins: 2600, rewardBall: 'ultraball', rewardBallQty: 6 },
      { id: 'lance', league: true, kind: 'elite', after: 'agatha', city: 'Indigo Plateau · Elite Four', leader: 'Elder Dragonite', pack: 'Elder Dragonite', type: 'Dragon',
        badgeName: 'Dragon Seal', badgeIcon: '🐉', recLv: 62, accent: '#fb923c', glow: 'rgba(251,146,60,0.5)', bg1: 'rgba(67,20,7,0.94)',
        quote: '"Wings beat in the last chamber. The Elder Dragonite has guarded the Plateau for a century."',
        team: [{ id: 130, lv: 58 }, { id: 148, lv: 56 }, { id: 148, lv: 56 }, { id: 142, lv: 60 }, { id: 149, lv: 62 }], rewardCoins: 3000, rewardBall: 'ultraball', rewardBallQty: 8 },
      { id: 'champion', league: true, kind: 'champion', after: 'lance', needBadges: 8, city: 'Indigo Plateau · Champion', leader: 'Indigo Champion', pack: 'Crowned Pack', type: 'Mixed',
        badgeName: 'Champion Crown', badgeIcon: '👑', recLv: 64, accent: '#fde047', glow: 'rgba(253,224,71,0.55)', bg1: 'rgba(66,32,6,0.95)',
        quote: '"The crowned pack of the Indigo Plateau. Only one challenger in a generation reaches this hall."',
        team: [{ id: 18, lv: 60 }, { id: 65, lv: 59 }, { id: 112, lv: 60 }, { id: 59, lv: 60 }, { id: 103, lv: 59 }, { line: 2, lv: 64 }], rewardCoins: 6000, rewardBall: 'masterball', rewardBallQty: 2 }
    ];
    const REMATCH_QUOTES = ['"The Guardians have grown stronger since your last visit."', '"The arena trembles. They remember you."', '"A fiercer pack has gathered here, hungry for a rematch."'];
    function getRematchEntries() {
      return KANTO_GYMS.map((g, i) => {
        const base = 54 + i * 2.5;
        let team = g.team.map((t, k) => ({ id: t.id, lv: Math.min(80, Math.round(base + k * 1.5 + (t.lv - g.team[0].lv) * 0.4)) }));
        while (team.length < 4) { const last = team[team.length - 1]; team.push({ id: last.id, lv: last.lv + 1 }); }
        const isLast = g.id === 'viridian';
        return {
          id: 'rm_' + g.id, rematchOf: g.id, backdropId: g.id, league: true, kind: 'rematch',
          city: g.city.replace(' Gym', '') + ' · Rematch', leader: g.leader, pack: g.pack, type: g.type,
          badgeName: g.badgeName.replace(' Badge', ' Medal'), badgeIcon: g.badgeIcon,
          recLv: team[team.length - 1].lv, accent: g.accent, glow: g.glow, bg1: g.bg1,
          quote: REMATCH_QUOTES[i % REMATCH_QUOTES.length], team,
          rewardCoins: g.rewardCoins * 2 + 500, rewardBall: (isLast && !getLeagueClears().includes('rm_viridian')) ? 'masterball' : 'ultraball', rewardBallQty: (isLast && !getLeagueClears().includes('rm_viridian')) ? 1 : 3
        };
      });
    }
    const RIVAL_LINES = { Bulbasaur: [4, 5, 6], Charmander: [7, 8, 9], Squirtle: [1, 2, 3], Pikachu: [74, 75, 76] };
    function getLeagueClears() { const sv = loadSave() || {}; return Array.isArray(sv.leagueClears) ? sv.leagueClears : []; }
    function isClearedId(id) { return getEarnedBadges().includes(id) || getLeagueClears().includes(id); }
    function leagueLockReason(g) {
      if (!g || !g.league) return '';
      if (g.needBadges && getEarnedBadges().length < g.needBadges) return `Needs ${g.needBadges} Gym Badges`;
      if (g.after && !getLeagueClears().includes(g.after)) {
        const prev = INDIGO_LEAGUE.find(x => x.id === g.after);
        return `Defeat ${prev ? prev.leader : 'the previous challenger'} first`;
      }
      return '';
    }
    function resolveLeagueTeam(g) {
      if (!g.league) return g.team;
      const sv = loadSave() || {};
      const line = RIVAL_LINES[sv.starterName] || RIVAL_LINES.Bulbasaur;
      const bump = getLeagueClears().includes(g.id) ? 4 : 0; // rematches hit harder
      return g.team.map(t => ({ id: t.line !== undefined ? line[Math.min(t.line, line.length - 1)] : t.id, lv: t.lv + bump }));
    }
    function allGymEntries() { const sv = loadSave() || {}; return KANTO_GYMS.concat(INDIGO_LEAGUE, sv.hallOfFame ? getRematchEntries() : []); }

    const gymModal = document.getElementById('gym-modal');
    const gymBadgeCase = document.getElementById('gym-badge-case');
    const gymBadgeCounter = document.getElementById('gym-badge-counter');
    const gymHeroCard = document.getElementById('gym-hero-card');
    const gymHeroEmblem = document.getElementById('gym-hero-emblem');
    const gymHeroCity = document.getElementById('gym-hero-city');
    const gymHeroName = document.getElementById('gym-hero-name');
    const gymHeroMeta = document.getElementById('gym-hero-meta');
    const gymHeroStatus = document.getElementById('gym-hero-status');
    const gymHeroQuote = document.getElementById('gym-hero-quote');
    const gymHeroTeam = document.getElementById('gym-hero-team');
    const gymHeroRewards = document.getElementById('gym-hero-rewards');
    const gymGrid = document.getElementById('gym-grid');
    const btnGymChallenge = document.getElementById('btn-gym-challenge');

    let selectedGymId = 'pewter';

    function getEarnedBadges() {
      const s = loadSave() || {};
      return Array.isArray(s.badges) ? s.badges : [];
    }

    function renderGymModal() {
      if (!window.__PA || !gymModal) return;
      const earned = getEarnedBadges();
      if (gymBadgeCounter) gymBadgeCounter.textContent = `🏅 ${earned.length} / 8`;
      const mini = document.getElementById('sanc-badge-mini');
      if (mini) mini.textContent = `${earned.length}/8`;

      if (gymBadgeCase) {
        gymBadgeCase.innerHTML = KANTO_GYMS.map(g => {
          const on = earned.includes(g.id);
          return `<button class="gym-badge-slot${on ? ' earned' : ''}${g.id === selectedGymId ? ' sel' : ''}" data-badge-gym="${g.id}" style="--gym-accent:${g.accent}" title="${g.badgeName}${on ? '' : ' (not earned yet)'}"><span>${badgeArt(g)}</span></button>`;
        }).join('');
        gymBadgeCase.querySelectorAll('[data-badge-gym]').forEach(b => b.addEventListener('click', () => { selectedGymId = b.dataset.badgeGym; playTone(540, 0.04, 'triangle', 0.05, 0); renderGymModal(); }));
      }
      const ALL = allGymEntries();
      const activeGym = ALL.find(g => g.id === selectedGymId) || KANTO_GYMS[0];
      if (gymModal) gymModal.dataset.gym = activeGym.id;
      const isCleared = isClearedId(activeGym.id);
      const lockReason = leagueLockReason(activeGym);
      if (gymHeroCard) {
        gymHeroCard.style.setProperty('--gym-accent', activeGym.accent);
        gymHeroCard.style.setProperty('--gym-glow', activeGym.glow);
        gymHeroCard.style.setProperty('--gym-bg-1', activeGym.bg1);
      }
      if (gymHeroEmblem) gymHeroEmblem.innerHTML = badgeArt(activeGym);
      if (gymHeroCity) gymHeroCity.textContent = activeGym.city.toUpperCase();
      if (gymHeroName) gymHeroName.textContent = activeGym.leader;
      if (gymHeroMeta) gymHeroMeta.textContent = lockReason ? `🔒 ${lockReason}` : `${activeGym.type === 'Mixed' ? 'Mixed pack' : activeGym.type + '-type pack'} · Recommended Lv. ${activeGym.recLv}+${isCleared && activeGym.league ? ' · Rematch +4 Lv' : ''}`;
      if (gymHeroStatus) {
        gymHeroStatus.textContent = lockReason ? '🔒 LOCKED' : (isCleared ? '🏅 CLEARED' : '⚔️ OPEN');
        gymHeroStatus.classList.toggle('cleared', isCleared);
      }
      if (gymHeroQuote) gymHeroQuote.textContent = activeGym.quote;
      const heroTeam = resolveLeagueTeam(activeGym);
      const bossT = heroTeam[heroTeam.length - 1];
      const bossImg = document.getElementById('gym-hero-boss');
      if (bossImg && bossT) { const src = window.__PA.homeArt(bossT.id, false); if (bossImg.getAttribute('src') !== src) { bossImg.classList.remove('in'); void bossImg.offsetWidth; bossImg.src = src; bossImg.classList.add('in'); } bossImg.alt = activeGym.leader; bossImg.classList.toggle('locked', !!lockReason); }
      const bgEl = document.getElementById('gx-bg');
      if (bgEl) bgEl.style.backgroundImage = `url('${gymBackdropUrl(activeGym)}')`;
      const packEl = document.getElementById('gym-hero-pack');
      if (packEl) packEl.textContent = (activeGym.pack || 'The pack').toUpperCase();
      if (gymModal) { gymModal.style.setProperty('--gym-accent', activeGym.accent); gymModal.style.setProperty('--gym-glow', activeGym.glow); }
      if (gymHeroTeam) {
        gymHeroTeam.innerHTML = resolveLeagueTeam(activeGym).map(t => {
          const sp = window.__PA.SPECIES_DB[t.id] || { name: 'Pokémon' };
          return `<div class="gym-team-chip"><img src="${window.__PA.homeArt(t.id, false)}" alt="${sp.name}" /><strong>${sp.name}</strong><small>Lv. ${t.lv}</small></div>`;
        }).join('');
      }
      if (gymHeroRewards) {
        const bName = activeGym.rewardBall === 'masterball' ? 'Master Ball' : (activeGym.rewardBall === 'ultraball' ? 'Ultra Ball' : 'Great Ball');
        gymHeroRewards.innerHTML = `REWARD: ${badgeArt(activeGym, 'badge-inline')} ${activeGym.badgeName}<br/>🪙 +${activeGym.rewardCoins} · +${activeGym.rewardBallQty} ${bName}`;
      }
      if (btnGymChallenge) {
        btnGymChallenge.textContent = lockReason ? '🔒 LOCKED' : (isCleared ? '⚔️ REMATCH' : (activeGym.league ? '⚔️ BATTLE' : '⚔️ ENTER THE ARENA'));
        btnGymChallenge.disabled = !!lockReason;
      }

      if (gymGrid) {
        gymGrid.innerHTML = '<div class="gx-sec">🏛️ The Eight Gyms</div>';
        ALL.forEach((g, gi) => {
          if (g.kind === 'rematch' && ALL[gi - 1].kind !== 'rematch') {
            const hd2 = document.createElement('div');
            hd2.className = 'gx-sec rematch';
            hd2.textContent = '🔁 Champion Rematch Circuit';
            gymGrid.appendChild(hd2);
          } else if (g.league && !ALL[gi - 1].league) {
            const hd = document.createElement('div');
            hd.className = 'gx-sec league';
            hd.textContent = '⭐ Rival Pack & Indigo League';
            gymGrid.appendChild(hd);
          }
          const done = isClearedId(g.id);
          const lk = leagueLockReason(g);
          const card = document.createElement('div');
          card.className = `gym-card${g.id === selectedGymId ? ' selected' : ''}`;
          card.style.setProperty('--gym-accent', g.accent);
          card.style.setProperty('--gym-glow', g.glow);
          const cardTeam = g.league ? resolveLeagueTeam(g) : g.team;
          card.style.setProperty('--thumb', `url('${gymBackdropUrl(g)}')`);
          if (done) card.classList.add('done');
          if (lk) card.classList.add('locked');
          card.innerHTML = `
            <img class="gym-card-boss" src="${window.__PA.homeArt(cardTeam[cardTeam.length - 1].id, false)}" alt="" loading="lazy" />
            <div class="gym-card-ico">${badgeArt(g)}</div>
            <div class="gym-card-info">
              <div class="gym-card-name">${g.leader}</div>
              <div class="gym-card-sub">${lk ? '🔒 ' + lk : g.type + ' · Lv.' + g.recLv + '+'}</div>
            </div>
            <div class="gym-card-done">${lk ? '🔒' : (done ? '🏅' : '›')}</div>
          `;
          card.addEventListener('click', () => {
            playTone(540, 0.04, 'triangle', 0.05, 0);
            selectedGymId = g.id;
            renderGymModal();
          });
          gymGrid.appendChild(card);
        });
      }
    }
    window.__renderGymModal = renderGymModal;

    function showHallOfFame() {
      const sv = loadSave() || {};
      const hof = sv.hallOfFame || {};
      const dexCount = sv.pokedex ? Object.keys(sv.pokedex).length : 0;
      let el = document.getElementById('hof-overlay');
      if (el) el.remove();
      el = document.createElement('div');
      el.id = 'hof-overlay';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-label', 'Hall of Fame');
      el.style.cssText = 'position:fixed;inset:0;z-index:99999;background:radial-gradient(circle at 50% 30%,#3b2a05,#05070f 70%);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;overflow:hidden;font-family:inherit';
      const art = hof.partnerId && window.__PA && window.__PA.homeArt ? window.__PA.homeArt(hof.partnerId, !!hof.shiny) : '';
      el.innerHTML = `
        <style>
          @keyframes hofGlow{0%,100%{text-shadow:0 0 18px #fde047}50%{text-shadow:0 0 38px #f59e0b}}
          @keyframes hofRise{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}
          #hof-overlay h1{font-size:34px;letter-spacing:.12em;color:#fde047;margin:0 0 6px;animation:hofGlow 2.4s infinite}
          #hof-overlay .hof-row{animation:hofRise .8s both}
          #hof-overlay .hof-stat{display:inline-block;margin:6px 8px;padding:8px 14px;border:1px solid rgba(253,224,71,.4);border-radius:12px;background:rgba(0,0,0,.35);font-size:13px}
          @media (prefers-reduced-motion: reduce){#hof-overlay *{animation:none!important}}
        </style>
        <div class="hof-row" style="font-size:54px">👑</div>
        <h1 class="hof-row" style="animation-delay:.2s">HALL OF FAME</h1>
        <div class="hof-row" style="animation-delay:.4s;opacity:.85;margin-bottom:14px">You defeated the Indigo Champion and conquered the Indigo League!</div>
        ${art ? `<img class="hof-row" style="animation-delay:.6s;width:150px;height:150px;object-fit:contain;filter:drop-shadow(0 6px 18px rgba(253,224,71,.5))" src="${art}" alt="${hof.partner || 'Partner'}" />` : ''}
        <div class="hof-row" style="animation-delay:.8s;font-size:20px;font-weight:800;margin:6px 0">${sv.trainerName || 'Trainer'} &amp; ${hof.partner || 'Partner'} · Lv. ${hof.partnerLv || '?'}</div>
        <div class="hof-row" style="animation-delay:1s">
          <span class="hof-stat">🏅 ${(sv.badges || []).length}/8 Badges</span>
          <span class="hof-stat">📖 ${dexCount} Pokédex</span>
          <span class="hof-stat">⚔️ ${sv.totalBattlesWon || 0} Wins</span>
        </div>
        <div class="hof-row" style="animation-delay:1.3s;opacity:.7;font-size:13px;margin:14px 0 18px;max-width:320px">Thank you for playing Pocket Adventure. Rematches stay open on the Gym screen with tougher teams, and the Rival Pack is always ready for another clash.</div>
        <button id="hof-close" class="btn-primary hof-row" style="animation-delay:1.5s;padding:12px 28px">CONTINUE ADVENTURE ▸</button>`;
      document.body.appendChild(el);
      try { playTone(523.25, 0.2, 'triangle', 0.14, 0); playTone(659.25, 0.2, 'triangle', 0.14, 0.2); playTone(783.99, 0.2, 'triangle', 0.14, 0.4); playTone(1046.5, 0.6, 'triangle', 0.16, 0.6); } catch (_) {}
      document.getElementById('hof-close').addEventListener('click', () => el.remove());
    }
    window.__showHallOfFame = showHallOfFame;

    // =========================================================================
    // GYM DRAMA: leader VS intro + badge award scene
    // =========================================================================
    const GYM_LINES = {
      pewter:   { intro: 'The ground rumbles. Geodude roll into formation as the Apex Onix rises from the rubble!', win: 'The Apex Onix lowers its great head and the stone arena falls quiet.' },
      cerulean: { intro: 'The pools swirl. Staryu spin out of the water and the Apex Starmie\'s core flares red!', win: 'The Apex Starmie\'s core softens to a calm blue. The current lets you pass.' },
      vermilion:{ intro: 'The lights burst! Static fills the air as the Apex Raichu leaps down from the rafters!', win: 'Sparks fade to a gentle glow. The Apex Raichu chirps approvingly.' },
      celadon:  { intro: 'Petals swirl through the greenhouse. The Apex Vileplume unfurls its great bloom!', win: 'The Apex Vileplume closes its petals and showers you with sweet pollen.' },
      fuchsia:  { intro: 'The haze thickens. Twin faces loom out of the smog: the Apex Weezing has found you!', win: 'The miasma clears. The Apex Weezing drifts back into the shadows.' },
      saffron:  { intro: 'Every spoon in the hall points at you. The Apex Alakazam opens its eyes.', win: 'The spoons clatter to the floor. The Apex Alakazam bows its head.' },
      cinnabar: { intro: 'The lava surges! The Apex Magmar bursts from the flames with a roar!', win: 'The flames settle to embers. The Apex Magmar steps aside.' },
      viridian: { intro: 'The arena splits open. The Apex Rhydon charges, horn spinning!', win: 'The Apex Rhydon kneels. The earth itself seems to acknowledge you.' },
      rival1:   { intro: 'Rustling in the grass! The Rival Pack bursts out, its leader glaring at your partner!', win: 'The Rival Pack scatters into the grass. Its leader looks back once, already planning the next clash.' },
      rival2:   { intro: 'The Rival Pack is back, and its leader has evolved. It wants a rematch!', win: 'The pack retreats, but its leader roars a promise to return.' },
      rival3:   { intro: 'At the edge of Victory Road, the Rival Pack blocks the path one last time!', win: 'The rival leader steps aside and watches you head for the Plateau.' },
      lorelei:  { intro: 'The temperature plummets. The Glacier Lapras glides out across the ice!', win: 'The ice cracks and melts. The Glacier Lapras sings you onward.' },
      bruno:    { intro: 'Fists pound the stone floor. The Titan Machamp steps into the ring!', win: 'The Titan Machamp offers a four-armed salute.' },
      agatha:   { intro: 'The torches die. A grin appears in the dark: the Phantom Gengar is here!', win: 'The Phantom Gengar cackles and melts into the floor. The torches flicker back to life.' },
      lance:    { intro: 'A great wind fills the chamber. The Elder Dragonite descends!', win: 'The Elder Dragonite lands gently and bows. The final hall is open.' },
      champion: { intro: 'Golden light floods the hall. The crowned pack of the Indigo Plateau awaits!', win: 'The crowned pack bows as one. A new Champion stands in the Hall of Fame.' }
    };
    const GYM_BACKDROP_OVERRIDES = {
      lorelei: 'biome-water.jpg', bruno: 'gym-pewter.jpg', agatha: 'gym-saffron.jpg', lance: 'biome-fire.jpg',
      champion: 'gym-viridian.jpg', rival1: 'route1-map.jpg', rival2: 'route1-map.jpg', rival3: 'route1-map.jpg'
    };
    function ensureGymSceneStyle() {
      if (document.getElementById('gym-scene-style')) return;
      const st = document.createElement('style');
      st.id = 'gym-scene-style';
      st.textContent = `
        .gs-overlay{position:fixed;inset:0;z-index:99990;display:flex;flex-direction:column;overflow:hidden;color:#fff;font-family:inherit;background:#05070f;animation:gsFade .3s ease}
        @keyframes gsFade{from{opacity:0}to{opacity:1}}
        .gs-bg{position:absolute;inset:-20px;background-size:cover;background-position:center;filter:saturate(1.1) brightness(.62);animation:gsDrift 14s ease-in-out infinite alternate}
        @keyframes gsDrift{from{transform:scale(1.04) translateX(-6px)}to{transform:scale(1.1) translateX(6px)}}
        .gs-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,7,15,.55),rgba(5,7,15,.1) 40%,rgba(5,7,15,.85))}
        .gs-glow{position:absolute;inset:0;background:radial-gradient(circle at 50% 38%,var(--gc,rgba(255,255,255,.2)),transparent 62%)}
        .gs-vs-row{position:relative;flex:1;display:flex;align-items:center;justify-content:space-between;padding:0 4%;gap:6px}
        .gs-side{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0}
        .gs-side img{max-width:100%;max-height:34vh;object-fit:contain;filter:drop-shadow(0 12px 22px rgba(0,0,0,.65))}
        .gs-side.l{animation:gsInL .7s cubic-bezier(.2,.9,.25,1) both}.gs-side.r{animation:gsInR .7s cubic-bezier(.2,.9,.25,1) .1s both}
        @keyframes gsInL{from{transform:translateX(-120%);opacity:0}to{transform:none;opacity:1}}
        @keyframes gsInR{from{transform:translateX(120%);opacity:0}to{transform:none;opacity:1}}
        .gs-tag{padding:4px 12px;border-radius:999px;background:rgba(5,7,15,.78);border:1px solid var(--ac,#fde047);font-weight:800;font-size:12px;letter-spacing:.06em;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
        .gs-vs{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);font-weight:900;font-size:64px;letter-spacing:.06em;color:var(--ac,#fde047);text-shadow:0 0 24px var(--ac,#fde047),0 4px 0 rgba(0,0,0,.6);animation:gsSlam .55s cubic-bezier(.2,1.4,.3,1) .55s both}
        @keyframes gsSlam{0%{transform:translate(-50%,-50%) scale(3);opacity:0}60%{transform:translate(-50%,-50%) scale(.92);opacity:1}100%{transform:translate(-50%,-50%) scale(1)}}
        .gs-dialog{position:relative;margin:0 12px calc(16px + env(safe-area-inset-bottom));padding:14px 16px 12px;border-radius:18px;background:rgba(7,11,24,.9);border:1.5px solid var(--ac,#fde047);box-shadow:0 14px 34px rgba(0,0,0,.55);animation:gsRise .5s ease 1s both}
        @keyframes gsRise{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}
        .gs-name{display:inline-block;margin:-26px 0 6px;padding:3px 14px;border-radius:10px;background:var(--ac,#fde047);color:#1a1203;font-weight:900;font-size:13px;letter-spacing:.05em}
        .gs-text{min-height:46px;font-size:15px;line-height:1.45;font-weight:600}
        .gs-hint{margin-top:6px;text-align:right;font-size:11px;opacity:.6;letter-spacing:.1em}
        .gs-badge-wrap{position:relative;display:flex;align-items:center;justify-content:center;margin:auto 0 0;height:230px}
        .gs-rays{position:absolute;width:300px;height:300px;border-radius:50%;background:conic-gradient(from 0deg,transparent,var(--ac,#fde047) 8%,transparent 16%,transparent 25%,var(--ac,#fde047) 33%,transparent 41%,transparent 50%,var(--ac,#fde047) 58%,transparent 66%,transparent 75%,var(--ac,#fde047) 83%,transparent 91%);opacity:.38;animation:gsSpin 9s linear infinite;-webkit-mask-image:radial-gradient(circle,transparent 18%,#000 34%,transparent 70%);mask-image:radial-gradient(circle,transparent 18%,#000 34%,transparent 70%)}
        @keyframes gsSpin{to{transform:rotate(360deg)}}
        .gs-badge{position:relative;width:132px;height:132px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:68px;background:radial-gradient(circle at 35% 30%,#fff6c8,var(--ac,#fde047) 55%,#5b3a05);box-shadow:0 0 40px var(--ac,#fde047),inset 0 -8px 18px rgba(0,0,0,.35),0 14px 30px rgba(0,0,0,.5);border:4px solid rgba(255,255,255,.7);animation:gsBadge 1s cubic-bezier(.2,1.5,.3,1) .25s both}
        @keyframes gsBadge{0%{transform:scale(0) rotate(-200deg);opacity:0}100%{transform:scale(1) rotate(0);opacity:1}}
        .gs-title{text-align:center;font-weight:900;font-size:26px;letter-spacing:.14em;color:var(--ac,#fde047);text-shadow:0 0 18px var(--ac,#fde047);animation:gsRise .5s ease .6s both;margin-top:10px}
        .gs-sub{text-align:center;font-weight:800;font-size:17px;animation:gsRise .5s ease .75s both}
        .gs-quote{text-align:center;font-size:13.5px;opacity:.88;margin:8px 22px 0;font-style:italic;animation:gsRise .5s ease .9s both}
        .gs-rewards{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:14px 14px 0;animation:gsRise .5s ease 1.05s both}
        .gs-chip{padding:6px 12px;border-radius:12px;background:rgba(7,11,24,.8);border:1px solid rgba(255,255,255,.25);font-weight:800;font-size:13px}
        .gs-count{text-align:center;margin-top:10px;font-weight:800;font-size:14px;color:#fde68a;animation:gsRise .5s ease 1.2s both}
        .gs-btn{margin:auto 18px calc(18px + env(safe-area-inset-bottom));animation:gsRise .5s ease 1.35s both}
        .gs-spark{position:absolute;width:6px;height:6px;border-radius:50%;background:var(--ac,#fde047);box-shadow:0 0 10px var(--ac,#fde047);animation:gsFloat 3.2s ease-in infinite}
        @keyframes gsFloat{from{transform:translateY(0) scale(1);opacity:1}to{transform:translateY(-260px) scale(.3);opacity:0}}
        @media (prefers-reduced-motion:reduce){.gs-overlay *{animation-duration:.01ms!important}}`;
      document.head.appendChild(st);
    }
    function gymBackdropUrl(gym) { const bid = gym.backdropId || gym.id; return mediaPath(GYM_BACKDROP_OVERRIDES[bid] || ('gym-' + bid + '.jpg')); }

    function showGymVs(gym, bossSpec, onDone) {
      try {
        ensureGymSceneStyle();
        const PA = window.__PA || {};
        const pm = PA.getPlayerMon ? PA.getPlayerMon() : null;
        const bossSp = (PA.SPECIES_DB && PA.SPECIES_DB[bossSpec.id]) || { name: 'Guardian' };
        const lines = GYM_LINES[gym.rematchOf || gym.id] || { intro: gym.quote ? gym.quote.replace(/^"|"$/g, '') : 'Let\'s battle!' };
        const ac = gym.accent || '#fde047';
        const ov = document.createElement('div');
        ov.className = 'gs-overlay'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', `${gym.leader} challenges you`);
        ov.style.setProperty('--ac', ac); ov.style.setProperty('--gc', gym.glow || 'rgba(255,255,255,.2)');
        ov.innerHTML = `
          <div class="gs-bg" style="background-image:url('${gymBackdropUrl(gym)}')"></div><div class="gs-shade"></div><div class="gs-glow"></div>
          <div style="position:relative;text-align:center;padding:calc(18px + env(safe-area-inset-top)) 12px 0;font-weight:800;font-size:12px;letter-spacing:.18em;opacity:.9">${gym.city.toUpperCase()}</div>
          <div class="gs-vs-row">
            <div class="gs-side l"><img src="${pm && PA.homeArt ? PA.homeArt(pm.id, !!pm.isShiny) : ''}" alt="${pm ? pm.name : 'You'}" /><span class="gs-tag">${pm ? pm.name + ' · Lv. ' + pm.lv : 'You'}</span></div>
            <div class="gs-vs">VS</div>
            <div class="gs-side r"><img src="${PA.homeArt ? PA.homeArt(bossSpec.id, false) : ''}" alt="${bossSp.name}" /><span class="gs-tag">${bossSp.name} · Lv. ${bossSpec.lv}</span></div>
          </div>
          <div class="gs-dialog"><div class="gs-name">${gym.leader}</div><div class="gs-text" id="gs-text"></div><div class="gs-hint">TAP TO CONTINUE ▸</div></div>`;
        document.body.appendChild(ov);
        try { playTone(196, 0.25, 'sawtooth', 0.1, 0.5); playTone(147, 0.4, 'sawtooth', 0.12, 0.62); } catch (_) {}
        const textEl = ov.querySelector('#gs-text');
        const full = lines.intro; let i = 0, done = false, timer = null, autoT = null;
        const finish = () => { if (done === 'closed') return; done = 'closed'; clearInterval(timer); clearTimeout(autoT); ov.remove(); if (onDone) onDone(); };
        const startType = setTimeout(() => {
          timer = setInterval(() => {
            i++; textEl.textContent = full.slice(0, i);
            if (i >= full.length) { clearInterval(timer); done = true; autoT = setTimeout(finish, 2200); }
          }, 24);
        }, 1100);
        ov.addEventListener('click', () => {
          if (done === 'closed') return;
          if (done !== true) { clearTimeout(startType); clearInterval(timer); textEl.textContent = full; done = true; autoT = setTimeout(finish, 1600); }
          else finish();
        });
      } catch (e) { console.warn('gym vs scene failed', e); if (onDone) onDone(); }
    }
    window.__showGymVs = showGymVs;
    window.__gymBackdropUrl = gymBackdropUrl;

    function showBadgeAward(gym, firstClear, onDone) {
      try {
        ensureGymSceneStyle();
        const sv = loadSave() || {};
        const lines = GYM_LINES[gym.rematchOf || gym.id] || { win: 'Well fought!' };
        const ac = gym.accent || '#fde047';
        const bn = (sv.badges || []).length;
        const ballName = ({ pokeball: 'Poké Ball', greatball: 'Great Ball', ultraball: 'Ultra Ball', masterball: 'Master Ball' })[gym.rewardBall] || 'Poké Ball';
        const chips = [`🪙 +${gym.rewardCoins || 0}`];
        if (gym.rewardBall) chips.push(`${ballName} ×${gym.rewardBallQty || 1}`);
        if (gym.rewardTmName) chips.push(`💿 ${gym.rewardTmName}`);
        const allEight = !gym.league && bn >= 8;
        const ov = document.createElement('div');
        ov.className = 'gs-overlay'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Badge earned');
        ov.style.setProperty('--ac', ac); ov.style.setProperty('--gc', gym.glow || 'rgba(255,255,255,.2)');
        let sparks = ''; for (let k = 0; k < 14; k++) sparks += `<i class="gs-spark" style="left:${8 + Math.random() * 84}%;bottom:${Math.random() * 30}%;animation-delay:${(Math.random() * 3).toFixed(2)}s"></i>`;
        ov.innerHTML = `
          <div class="gs-bg" style="background-image:url('${gymBackdropUrl(gym)}')"></div><div class="gs-shade"></div><div class="gs-glow"></div>${sparks}
          <div class="gs-badge-wrap" style="margin-top:calc(60px + env(safe-area-inset-top))"><div class="gs-rays"></div><div class="gs-badge">${badgeArt(gym, 'badge-award')}</div></div>
          <div class="gs-title">${firstClear ? (gym.league ? 'VICTORY!' : 'BADGE EARNED!') : 'REMATCH WON!'}</div>
          <div class="gs-sub">${gym.badgeName}</div>
          <div class="gs-quote">“${lines.win}”<br/><small style="opacity:.75;font-style:normal">— ${gym.leader}</small></div>
          <div class="gs-rewards">${chips.map(c => `<span class="gs-chip">${c}</span>`).join('')}</div>
          ${gym.league ? '' : `<div class="gs-count">🏅 ${bn} / 8 Badges${allEight ? ' · The Indigo Plateau is open!' : ''}</div>`}
          <button class="btn-primary gs-btn" id="gs-continue">CONTINUE ▸</button>`;
        document.body.appendChild(ov);
        try { playTone(523.25, 0.14, 'triangle', 0.14, 0.2); playTone(659.25, 0.14, 'triangle', 0.14, 0.34); playTone(783.99, 0.14, 'triangle', 0.14, 0.48); playTone(1046.5, 0.5, 'triangle', 0.16, 0.62); } catch (_) {}
        ov.querySelector('#gs-continue').addEventListener('click', () => { ov.remove(); if (onDone) onDone(); });
      } catch (e) { console.warn('badge award scene failed', e); if (onDone) onDone(); }
    }
    window.__showBadgeAward = showBadgeAward;

    // Hatchery, Pokémon Center, Poké Mart and Quest Board now live in js/facilities/*.js (v25).

    if (btnGymChallenge) {
      btnGymChallenge.addEventListener('click', () => {
        const gym = allGymEntries().find(g => g.id === selectedGymId) || KANTO_GYMS[0];
        const lockWhy = leagueLockReason(gym);
        if (lockWhy) { showToast('🔒 ' + lockWhy); return; }
        gymModal.classList.add('hidden');
        if (gym.league && (gym.kind === 'elite' || gym.kind === 'champion') && window.__startGymCinematicWalkthrough) {
          // Elite Four & Champion: story cutscene, then walk the chamber and face each Guardian (like the gyms)
          window.__startGymCinematicWalkthrough(Object.assign({}, gym, { team: resolveLeagueTeam(gym) }));
        } else if (gym.league) {
          const g2 = Object.assign({}, gym, { team: resolveLeagueTeam(gym) });
          const ace = g2.team[g2.team.length - 1];
          window.__showGymVs(g2, ace, () => window.__PA.startGymBattle(g2));
        } else if (window.__startGymCinematicWalkthrough) {
          window.__startGymCinematicWalkthrough(gym);
        } else if (window.__PA && window.__PA.startGymBattle) {
          window.__PA.startGymBattle(gym);
        }
      });
    }

    // --- 5. WIRE OPEN / CLOSE BUTTONS ACROSS SANCTUARY & EXPLORE ---
    function openGym()    { if (gymModal)    { gymModal.classList.remove('hidden');    renderGymModal();    } }

    const bindClick = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
    bindClick('btn-sanc-gyms', openGym);
    bindClick('btn-explore-gyms', openGym);
    bindClick('btn-close-gym', () => gymModal.classList.add('hidden'));

  })();
