// B2 set "sun": plain bright backdrop for the laugh (B16): a big rotating two-tone sunburst behind the character + warm soft glow + pale floor. No ink lines (ndSkip).
// world state W: { rot (radians), pulse (0..1) }
export const build = (ctx) => {
  const { THREE, mat } = ctx; const g = new THREE.Group();
  const n = 28, R = 60, pos = [], col = [], c1 = new THREE.Color('#ffd84a'), c2 = new THREE.Color('#ffb21c');
  for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, c = i % 2 ? c1 : c2; pos.push(0, 0, 0, Math.cos(a0) * R, Math.sin(a0) * R, 0, Math.cos(a1) * R, Math.sin(a1) * R, 0); for (let j = 0; j < 3; j++) col.push(c.r, c.g, c.b); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const burst = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide })); burst.userData.ndSkip = true; burst.position.set(0, 1.5, -9); g.add(burst);
  // soft white glow behind the head
  const gl = ctx.panelTex((c, W, H) => { const gr = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.45, 'rgba(255,246,200,.55)'); gr.addColorStop(1, 'rgba(255,230,140,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, H); }, 256, 256);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: gl, transparent: true, depthWrite: false, fog: false })); glow.userData.ndSkip = true; glow.position.set(0, 1.5, -8.8); g.add(glow);
  // floor (no ink)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshToonMaterial({ gradientMap: ctx.grad, color: '#ffe9a6' })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 4); floor.receiveShadow = true; floor.userData.ndSkip = true; g.add(floor);
  return { group: g, update: (W) => { burst.rotation.z = W.rot || 0; const s = 1 + 0.06 * (W.pulse || 0); glow.scale.set(s, s, 1); } };
};
