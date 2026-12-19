// Campaign / debate stage: plank stage, big back screen (text from W.screen), light truss, speakers, two podiums (W.podiums).
// W.screen: string for the big screen, W.screenCol: background colour, W.podiums: bool
export const build = (ctx) => {
  const { THREE, k, M, mat, add, panelTex } = ctx; const g = new THREE.Group();
  g.add(k.ground(300, 300, M.concrete, { tile: 4, y: -0.9 }));
  k.slab(18, 0.9, 9, M.woodFloor, 0, -0.9, -2.5, g, 2);
  const ground = g; // stage top is y=0 (stage block sits under it)
  k.slab(20, 0.3, 0.4, mat('#d62f33'), 0, -0.3, 2.05, g);
  // back screen
  const cvs = document.createElement('canvas'); cvs.width = 1024; cvs.height = 512; const sg = cvs.getContext('2d');
  const tex = new THREE.CanvasTexture(cvs); tex.colorSpace = THREE.SRGBColorSpace;
  const scr = add(new THREE.PlaneGeometry(14, 7), new THREE.MeshBasicMaterial({ map: tex }), 0, 4.6, -6.8, g, { cast: false });
  k.slab(14.8, 7.8, 0.4, mat('#1b1a21'), 0, 0.7, -7.1, g);
  let cur = '';
  const paint = (txt, col) => { const key = txt + col; if (key === cur) return; cur = key;
    const grd = sg.createLinearGradient(0, 0, 0, 512); grd.addColorStop(0, col); grd.addColorStop(1, '#1b1a40'); sg.fillStyle = grd; sg.fillRect(0, 0, 1024, 512);
    sg.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 12; i++) sg.fillRect(i * 90, 0, 40, 512);
    sg.fillStyle = '#fff'; sg.font = '700 120px Poppins'; sg.textAlign = 'center'; sg.textBaseline = 'middle'; const lines = txt.split('|'); lines.forEach((l, i) => sg.fillText(l, 512, 256 + (i - (lines.length - 1) / 2) * 130)); tex.needsUpdate = true; };
  // truss + lights
  for (const s of [-1, 1]) k.slab(0.4, 9, 0.4, mat('#3b3b44'), s * 8.6, -0.9, -5.8, g);
  k.slab(17.6, 0.4, 0.4, mat('#3b3b44'), 0, 8.1, -5.8, g);
  for (let i = 0; i < 6; i++) { const c = k.cyl(0.25, 0.32, 0.5, mat('#26262c'), -6 + i * 2.4, 7.5, -5.6, g, 12); }
  for (const s of [-1, 1]) { k.slab(1.2, 2.4, 1, mat('#26262c'), s * 7.6, 0, -4.4, g); k.cyl(0.35, 0.35, 0.1, mat('#555'), s * 7.6, 1.6, -3.88, g, 16).rotation.x = Math.PI / 2; }
  // podiums
  const pods = new THREE.Group(); g.add(pods);
  for (const s of [-1, 1]) { k.slab(1.3, 0.95, 0.7, mat(s < 0 ? '#2f63c9' : '#d62f33'), s * 2.6, 0, 0.1, pods); k.slab(1.5, 0.08, 0.8, mat('#f4f1e8'), s * 2.6, 0.95, 0.1, pods); }
  // flags at the sides
  g.userData.flags = [];
  for (const x of [-11, 11]) { const f = k.flagpole(7, { w: 1.8, hh: 1.2 }); f.group.position.set(x, -0.9, -4); g.add(f.group); g.userData.flags.push(f); }
  g.add(k.skyline(20, 300, -120, 4, { h0: 20, h1: 70 }));
  g.position.y = 0;
  return { group: g, update: (W, lf, f) => { paint(W.screen || '', W.screenCol || '#d62f33'); pods.visible = !!W.podiums; for (const fl of g.userData.flags) fl.tick(f, 1); } };
};
