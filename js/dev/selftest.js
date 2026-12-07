/* Pocket Adventure — in-browser self test.
   Open index.html?selftest=1 . Your real save is backed up first and restored afterwards. */
(() => {
  if (!/[?&]selftest=1\b/.test(location.search)) return;
  const KEY = 'pocket_adventure_kanto_save_v2';
  const results = [];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const check = (name, ok, info = '') => results.push({ name, ok: !!ok, info });
  const until = async (fn, ms = 4000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (fn()) return true; } catch (_) {} await sleep(50); } return false; };

  function panel() {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;inset:12px;z-index:200000;background:#0f172a;color:#e2e8f0;border-radius:16px;padding:16px;overflow:auto;font:14px/1.5 system-ui;box-shadow:0 20px 60px rgba(0,0,0,.6)';
    const pass = results.filter(r => r.ok).length;
    el.innerHTML = `<h2 style="margin:0 0 6px">Self test: ${pass} / ${results.length} passed</h2><p style="margin:0 0 12px;opacity:.75">Your save was restored. Close this panel or reload without ?selftest=1.</p>` +
      results.map(r => `<div style="padding:6px 0;border-top:1px solid #1e293b"><b style="color:${r.ok ? '#4ade80' : '#f87171'}">${r.ok ? 'PASS' : 'FAIL'}</b> ${r.name}${r.info ? ` <span style="opacity:.6">— ${r.info}</span>` : ''}</div>`).join('') +
      `<button style="margin-top:12px;padding:10px 16px;border:0;border-radius:10px;font-weight:800" onclick="this.parentNode.remove()">Close</button>`;
    document.body.appendChild(el);
    window.__SELFTEST_RESULTS = results;
  }

  async function run() {
    const backup = localStorage.getItem(KEY);
    try {
      await until(() => window.__CORE && window.__PA && window.UIKit, 8000);
      const C = window.__CORE, PA = window.__PA, K = window.UIKit;
      check('Core modules loaded', C && PA && K);

      // Fresh test save
      const box = [{ uid: 'st1', id: 4, name: 'Charmander', lv: 12, exp: 0, nature: 'Hardy', hp: 1, moves: [] }, { uid: 'st2', id: 7, name: 'Squirtle', lv: 9, exp: 0, nature: 'Bold', hp: 2, moves: [] }];
      C.writeSave({ trainerName: 'Test', starterName: 'Charmander', caughtList: box, activePartnerUid: 'st1', inventory: { coins: 1000, pokeball: 5 }, badges: [], pokedex: {} });
      const s1 = C.loadSave();
      check('Save write / load round trip', s1 && s1.trainerName === 'Test' && s1.saveVersion >= 3, `version ${s1 && s1.saveVersion}`);

      const chart = PA.TYPE_CHART || {};
      const wf = chart.Water && (chart.Water.Fire ?? (chart.Water.strong || []).includes?.('Fire'));
      check('Type chart: Water beats Fire', wf === 2 || wf === true, JSON.stringify(chart.Water || {}).slice(0, 60));

      const list = PA.getStorageBox();
      check('Storage box reads caughtList', list.length >= 2, `${list.length} Pokémon`);

      // Hatchery
      const before = (C.loadSave().nurseryEggs || []).length;
      check('Hatchery: found egg is stored', window.__addFoundEgg('ember', 'Ember Egg') && (C.loadSave().nurseryEggs || []).length === before + 1);
      const s2 = C.loadSave(); s2.nurseryEggs[0].warmerUid = 'st1'; s2.nurseryEggs[0].lastTick = Date.now() - 60000; s2.nurseryEggs[0].progress = 0; C.writeSave(s2);
      const s3 = C.loadSave(); window.__HATCHERY.tickEggs(s3);
      check('Hatchery: Fire warmer warms over time', s3.nurseryEggs[0].progress >= 35, `progress ${Math.round(s3.nurseryEggs[0].progress)} after 60 s`);
      s3.nurseryEggs[0].progress = 100; C.writeSave(s3);
      window.__openHatchery();
      await until(() => document.querySelector('#fx-hatchery [data-act="hatch"]'));
      const n0 = C.loadSave().caughtList.length;
      document.querySelector('#fx-hatchery [data-act="hatch"]').click();
      await sleep(200);
      check('Hatchery: hatching adds to the real box', C.loadSave().caughtList.length === n0 + 1 && PA.getStorageBox().length === n0 + 1);
      await sleep(2600);
      document.getElementById('hx-cine-ok')?.click();
      document.querySelector('#fx-hatchery .fx-back')?.click();
      await sleep(350);

      // Mart
      const items = window.__SHOP_ITEMS || [];
      check('Mart: catalogue is valid', items.length > 10 && items.every(i => i.price > 0 && i.name && i.cat));
      window.__openMart();
      await until(() => document.querySelector('#fx-mart .mart-card[data-key="pokeball"]'));
      const coins0 = PA.getInventory().coins, balls0 = PA.getInventory().pokeball || 0;
      document.querySelector('#fx-mart .mart-card[data-key="pokeball"]').click();
      await sleep(50);
      document.querySelector('#fx-mart .mart-buy').click();
      await sleep(50);
      const sv = C.loadSave();
      check('Mart: buying spends coins and saves', sv.inventory.coins === coins0 - 50 && sv.inventory.pokeball === balls0 + 1, `${coins0} → ${sv.inventory.coins}`);
      document.querySelector('#fx-mart .fx-back')?.click();
      await sleep(350);

      // Center
      window.__openCenter();
      await until(() => document.getElementById('cn-heal'));
      document.getElementById('cn-heal').click();
      await until(() => !document.getElementById('cn-heal').disabled && document.querySelector('.cm-led').textContent === 'READY', 9000);
      const healed = PA.getStorageBox().every(m => m.hp === m.maxHp);
      check('Pokémon Center heals the whole box', healed, PA.getStorageBox().map(m => `${m.hp}/${m.maxHp}`).join(' '));
      document.querySelector('#fx-center .fx-back')?.click();
      await sleep(350);

      // Quests
      window.__bumpDaily('wins', 2);
      check('Daily challenges count progress', (C.loadSave().daily || { prog: {} }).prog.wins === 2);
      window.__openQuests();
      check('Mission board renders', await until(() => document.querySelectorAll('#fx-quests .qx-card').length >= 5));
      document.querySelector('#fx-quests .fx-back')?.click();

      // Battle UI
      const ov = document.getElementById('wild-battle-overlay');
      check('Battle UI: modern layout active', ov && ov.classList.contains('bx-modern') && ov.querySelector('.bx-menu') && ov.querySelector('.bx-scene'));
    } catch (e) {
      check('Self test crashed', false, String(e && e.message || e));
    } finally {
      if (backup === null) localStorage.removeItem(KEY); else localStorage.setItem(KEY, backup);
      panel();
    }
  }
  window.addEventListener('load', () => setTimeout(run, 600));
})();
