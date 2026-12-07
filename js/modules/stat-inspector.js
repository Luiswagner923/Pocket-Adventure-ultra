/* Pocket Adventure — PC stat inspector
   Part of the v25 module split. Shares core helpers (loadSave, writeSave, showToast, playTone, …) declared in js/core/core.js. */


// =========================================================================
// V24.1 MODULE: STRANGE TRAINER DEVICE STAT INSPECTOR
// =========================================================================
(() => {
  const btnStats = document.getElementById('btn-pc-stats');
  const modal = document.getElementById('v241-stat-modal');
  const body = document.getElementById('v241-stat-body');
  const btnClose = document.getElementById('btn-close-v241-stats');

  if (btnClose && modal) {
    btnClose.addEventListener('click', () => modal.classList.add('hidden'));
  }

  if (btnStats && modal && body) {
    btnStats.addEventListener('click', () => {
      const PA = window.__PA;
      if (!PA) return;
      const box = PA.getStorageBox ? PA.getStorageBox() : [];
      const activeCard = document.querySelector('#pc-grid .pc-card.selected');
      let mon = null;
      if (activeCard && activeCard.dataset.uid) {
        mon = box.find(m => m.uid === activeCard.dataset.uid);
      }
      if (!mon) {
        const pMon = PA.getPlayerMon ? PA.getPlayerMon() : null;
        mon = box.find(m => pMon && m.uid === pMon.uid) || box[0];
      }
      if (!mon) return;

      const lv = mon.lv || mon.level || 5;
      const ivs = mon.ivs || { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 };
      const evs = mon.evs || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
      const natName = (typeof mon.nature === 'object' && mon.nature) ? mon.nature.name : (mon.nature || 'Hardy');
      const natObj = PA.getNatureObj ? PA.getNatureObj(natName) : { name: natName };
      const stats = PA.calcAuthenticStats ? PA.calcAuthenticStats(mon.id, lv, ivs, evs, natObj) : { hp: mon.maxHp || 20, atk: 12, def: 12, spa: 12, spd: 12, spe: 12 };
      const spName = (PA.SPECIES_DB && PA.SPECIES_DB[mon.id] && PA.SPECIES_DB[mon.id].name) || mon.name || ('#' + mon.id);
      const art = PA.showdownArt ? PA.showdownArt(mon.id, !!mon.isShiny) : '';
      const rawSave = localStorage.getItem('pocket_adventure_kanto_save_v2') || localStorage.getItem('pocket_adventure_kanto_save_v1');
      const save = rawSave ? JSON.parse(rawSave) : {};
      const pMon = PA.getPlayerMon ? PA.getPlayerMon() : null;
      const isActive = pMon && pMon.uid === mon.uid;
      const gear = isActive && save.equippedGear ? save.equippedGear : 'None';
      const moves = Array.isArray(mon.moves) && mon.moves.length ? mon.moves : (PA.buildStartingMovesForLevel ? PA.buildStartingMovesForLevel(mon.id, lv) : []);

      const statRows = [
        { k: 'hp',  label: 'HP',     val: stats.hp,  col: '#22c55e' },
        { k: 'atk', label: 'ATK',    val: stats.atk, col: '#f97316' },
        { k: 'def', label: 'DEF',    val: stats.def, col: '#eab308' },
        { k: 'spa', label: 'SP.ATK', val: stats.spa, col: '#38bdf8' },
        { k: 'spd', label: 'SP.DEF', val: stats.spd, col: '#a855f7' },
        { k: 'spe', label: 'SPEED',  val: stats.spe, col: '#ec4899' }
      ];

      body.innerHTML = `
        <div class="v241-stat-hero">
          <img src="${art}" alt="${spName}" />
          <div class="v241-stat-meta">
            <strong>${spName} ${mon.isShiny ? '✨' : ''}</strong>
            Lv.${lv} · Nature: <span style="color:#fde047;">${natName}</span><br/>
            HP: ${Math.round(mon.hp ?? stats.hp)} / ${stats.hp}<br/>
            Held Gear: <span style="color:#7dd3fc;">${gear}</span>
          </div>
        </div>
        <div style="margin-bottom:10px;">
          ${statRows.map(r => {
            const pct = Math.min(100, Math.round((r.val / 160) * 100));
            return `
              <div class="v241-stat-row">
                <span style="color:#94a3b8;">${r.label}</span>
                <span>${r.val}</span>
                <div class="v241-stat-bar-bg"><div class="v241-stat-bar-fill" style="width:${pct}%;background:${r.col};"></div></div>
                <span style="font-size:10px;color:#94a3b8;text-align:right;">IV ${ivs[r.k] ?? 0} · EV ${evs[r.k] ?? 0}</span>
              </div>`;
          }).join('')}
        </div>
        <div style="font-size:11px;font-weight:800;color:#94a3b8;letter-spacing:1px;">KNOWN MOVES</div>
        <div class="v241-moves-list">
          ${moves.slice(0, 4).map(m => `
            <div class="v241-move-pill">
              ${m.icon || '⚔️'} ${m.name}<br/>
              <span style="font-size:10px;color:#94a3b8;">${m.type || 'Normal'} · Pwr ${m.power || '—'}</span>
            </div>
          `).join('')}
        </div>
      `;
      modal.classList.remove('hidden');
    });
  }
})();
