/* Pocket Adventure — Gen 1 evolution table.
   lv: evolves at this level. stone: needs that item. Trade evolutions evolve at Lv. 36 instead (no trading here). */
window.__EVOS = (() => {
  const E = {};
  const lv = (from, to, level) => { (E[from] = E[from] || []).push({ to, lv: level }); };
  const st = (from, to, stone) => { (E[from] = E[from] || []).push({ to, stone }); };
  lv(1, 2, 16); lv(2, 3, 32); lv(4, 5, 16); lv(5, 6, 36); lv(7, 8, 16); lv(8, 9, 36);
  lv(10, 11, 7); lv(11, 12, 10); lv(13, 14, 7); lv(14, 15, 10); lv(16, 17, 18); lv(17, 18, 36);
  lv(19, 20, 20); lv(21, 22, 20); lv(23, 24, 22); st(25, 26, 'thunderStone'); lv(27, 28, 22);
  lv(29, 30, 16); st(30, 31, 'moonStone'); lv(32, 33, 16); st(33, 34, 'moonStone'); st(35, 36, 'moonStone');
  st(37, 38, 'fireStone'); st(39, 40, 'moonStone'); lv(41, 42, 22); lv(43, 44, 21); st(44, 45, 'leafStone');
  lv(46, 47, 24); lv(48, 49, 31); lv(50, 51, 26); lv(52, 53, 28); lv(54, 55, 33); lv(56, 57, 28);
  st(58, 59, 'fireStone'); lv(60, 61, 25); st(61, 62, 'waterStone'); lv(63, 64, 16); lv(64, 65, 36);
  lv(66, 67, 28); lv(67, 68, 36); lv(69, 70, 21); st(70, 71, 'leafStone'); lv(72, 73, 30);
  lv(74, 75, 25); lv(75, 76, 36); lv(77, 78, 40); lv(79, 80, 37); lv(81, 82, 30); lv(84, 85, 31);
  lv(86, 87, 34); lv(88, 89, 38); st(90, 91, 'waterStone'); lv(92, 93, 25); lv(93, 94, 36);
  lv(96, 97, 26); lv(98, 99, 28); lv(100, 101, 30); st(102, 103, 'leafStone'); lv(104, 105, 28);
  lv(109, 110, 35); lv(111, 112, 42); lv(116, 117, 32); lv(118, 119, 33); st(120, 121, 'waterStone');
  lv(129, 130, 20); st(133, 134, 'waterStone'); st(133, 135, 'thunderStone'); st(133, 136, 'fireStone');
  lv(138, 139, 40); lv(140, 141, 40); lv(147, 148, 30); lv(148, 149, 55);
  const STONE_NAMES = { fireStone: 'Fire Stone', waterStone: 'Water Stone', thunderStone: 'Thunder Stone', leafStone: 'Leaf Stone', moonStone: 'Moon Stone' };
  return {
    table: E,
    STONE_NAMES,
    levelEvo(id, level) { return (E[id] || []).find(e => e.lv && level >= e.lv) || null; },
    stoneEvo(id, stone) { return (E[id] || []).find(e => e.stone === stone) || null; },
    next(id) { return E[id] || []; },
    stonesFor(id) { return (E[id] || []).filter(e => e.stone).map(e => e.stone); }
  };
})();
