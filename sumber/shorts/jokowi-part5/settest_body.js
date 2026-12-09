const HIDE = []; const SC = {};
const VIEWS = [
  ['pitung', 'pagi', { pos: [0.2, 1.7, 9.5], look: [0.1, 2.7, -8], fov: 44 }, [['gubKerja', [-0.2, 0, 0]]]],
  ['pitung', 'pagi', { pos: [0.45, 1.3, 4.2], look: [0.45, 1.5, 0], fov: 30 }, [['gubKerja', [0.4, 0, 0]]]],
  ['tps', 'pagi', { pos: [0.1, 1.5, 6.4], look: [0.05, 1.5, -1], fov: 36 }, [['warga1', [-0.3, 0, 0.3]]]],
  ['tps', 'pagi', { pos: [0.1, 1.9, 11], look: [0.05, 1.9, -4], fov: 42 }, [['warga1', [-0.3, 0, 0.3]]]],
  ['senayan', 'pagi', { pos: [0.3, 1.6, 9], look: [0.2, 6.5, -60], fov: 40 }, [['presJas', [0, 0, 0]]]],
  ['senayan', 'pagi', { pos: [0.3, 1.2, 7], look: [0.1, 2.6, -10], fov: 36 }, [['presJas', [-0.4, 0, 0]], ['jkJas', [0.5, 0, 0]]]],
  ['thamrin', 'siang', { pos: [1.8, 1.5, 12.5], look: [1.8, 3.3, 0], fov: 44 }, [['presJas', [-0.55, 0.8, 0.6]], ['jkJas', [0.2, 0.8, 0.55]], ['kusir', [1.15, 0.62, 0.6]]]],
  ['thamrin', 'siang', { pos: [-0.2, 2.1, 7.6], look: [-0.2, 2.15, 0.6], fov: 34 }, [['presJas', [-0.55, 0.8, 0.6]], ['jkJas', [0.2, 0.8, 0.55]], ['kusir', [1.15, 0.62, 0.6]]]],
  ['istana', 'pagi', { pos: [0.3, 1.5, 9], look: [0.1, 4.6, -30], fov: 40 }, [['presJas', [0, 0, 0]]]],
  ['istana', 'senja', { pos: [0.1, 0.65, 6.4], look: [0.08, 1.3, 0], fov: 34 }, [['presJas', [-0.4, 0, 0]]]],
  ['thamrin', 'siang', { pos: [0.5, 1.6, 7.5], look: [0.3, 1.5, -5], fov: 40 }, [['warga1', [-1.2, 0, -3.4]], ['warga4', [0.2, 0, -3.3]]]],
  ['podium', 'stage', { pos: [0.2, 1.7, 5.5], look: [0.1, 1.78, 0.6], fov: 34 }, [['presJas', [0.05, 0, 0]]]],
];
const DEF = {};
VIEWS.forEach((v, i) => { DEF['v' + i] = { sets: [v[0]], ext: 30, cam: () => ({ ...v[2] }), act: (f, A) => v[3].forEach(([w, p]) => A(w, p, { expr: 'smile' })),
  fx: (f, X) => { if (v[0] === 'thamrin' && i < 8) { X('kudaA', kudaC(0.1, '#8a5a34', '#3a2418'), [3.2, 1.069 * 1.75, 0.85], 1.75); X('kudaB', kudaC(0.6, '#e9e4d8', '#9a958a'), [3.35, 1.069 * 1.75, 0.3], 1.75);
      for (let k = 0; k < 6; k++) X('crowd' + k % 3, crowdC(k, 0.5), [-7 + k * 2.6, 1.069 * 1.85, -5.2], 1.85, { order: 1 }); }
    if (v[0] === 'thamrin' && i >= 8) for (let k = 0; k < 4; k++) X('crowd' + k % 3, crowdC(k, 0.5), [-3.6 + k * 2.5, 1.069 * 1.85, -5.0], 1.85, { order: 1 });
    if (v[0] === 'podium') X('garuda', garudaC, [0.05, 3.35, -2.9], 1.25, { order: 1 });
    if (v[0] === 'tps' ) X('kotak', kotak5C(0.4), [0.55, 1.069 * 0.62, 0.3], 0.62); } }; });
