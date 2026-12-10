// Light / grade presets. A shot picks one with `light:'day'` (or an object that overrides day) and may animate it with `lightAt(lf,f,S)` -> partial overrides.
// Fields: az/el sun direction, sky/ground hemisphere colours, hemi/sunI intensities, fog colour+range, skyTop/skyHor gradient, sunDisc/sunSize,
// sat/gain/lift grade, vig vignette, shadowExt (half-size of the sun shadow box, metres).
export const LIGHTS = {
  day: { az: 140, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 70, fogFar: 900,
    skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, vig: 0.2, shadowExt: 18 },
  bright: { az: 125, el: 55, sky: '#d6e6fb', ground: '#a39a78', hemi: 1.3, sun: '#fff6e8', sunI: 2.3, fog: '#d4e6f8', fogNear: 90, fogFar: 1000,
    skyTop: '#4a92e6', skyHor: '#cfe6fb', sat: 1.16, vig: 0.16, shadowExt: 20 },
  golden: { az: 8, el: 9, sky: '#9a90c8', ground: '#6a4c40', hemi: 1.0, sun: '#ffb46c', sunI: 2.9, fog: '#f0b88c', fogNear: 60, fogFar: 760,
    skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, gain: '#fff2e2', vig: 0.26, shadowExt: 18 },
  sunset: { az: 200, el: 6, sky: '#a98bb8', ground: '#6a4a48', hemi: 1.0, sun: '#ff9a52', sunI: 2.8, fog: '#f3a98a', fogNear: 50, fogFar: 700,
    skyTop: '#5b5aa8', skyHor: '#ff9a6e', sunDisc: '#fff0c0', sunSize: 0.004, sat: 1.15, gain: '#fff0e0', vig: 0.28, shadowExt: 18 },
  overcast: { az: 150, el: 60, sky: '#c9d0da', ground: '#8f8b7e', hemi: 1.55, sun: '#e8ecf4', sunI: 1.0, fog: '#c4ccd8', fogNear: 50, fogFar: 600,
    skyTop: '#9aa6b8', skyHor: '#d2d8e2', sat: 0.95, vig: 0.22, shadowExt: 18 },
  interior: { az: 160, el: 62, sky: '#f5ecd8', ground: '#9a8a6a', hemi: 1.35, sun: '#ffe9c4', sunI: 1.7, fog: '#d9c9a6', fogNear: 40, fogFar: 400,
    skyTop: '#e9dcc0', skyHor: '#f1e6cc', sat: 1.08, vig: 0.28, shadowExt: 14 },
  night: { az: 60, el: 38, sky: '#3a4a8c', ground: '#202a44', hemi: 0.85, sun: '#9fb4ff', sunI: 1.2, fog: '#1b2447', fogNear: 30, fogFar: 380,
    skyTop: '#0e1538', skyHor: '#2c3a78', sat: 1.05, gain: '#dbe4ff', vig: 0.34, shadowExt: 18 },
  storm: { az: 150, el: 35, sky: '#6a748c', ground: '#3f4254', hemi: 0.95, sun: '#b9c4e0', sunI: 1.0, fog: '#4a5266', fogNear: 25, fogFar: 330,
    skyTop: '#1d2234', skyHor: '#58607a', sat: 0.82, gain: '#e4ecff', vig: 0.4, shadowExt: 20 },
  tropic: { az: 120, el: 52, sky: '#cfe8ff', ground: '#6f9a4e', hemi: 1.25, sun: '#fff4dc', sunI: 2.4, fog: '#d6ecf8', fogNear: 80, fogFar: 950,
    skyTop: '#3d98e8', skyHor: '#d5ecfa', sat: 1.22, vig: 0.18, shadowExt: 22 },
};
const hexToRgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgbToHex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
/** blend two light presets / colours (for time-lapse style changes): lerpLight(LIGHTS.day, LIGHTS.storm, t) */
export const lerpLight = (A, B, t) => {
  const out = { ...A };
  for (const k of Object.keys(B)) {
    const a = A[k], b = B[k];
    if (typeof a === 'number' && typeof b === 'number') out[k] = a + (b - a) * t;
    else if (typeof a === 'string' && typeof b === 'string' && a[0] === '#' && b[0] === '#' && a.length === 7 && b.length === 7) { const ca = hexToRgb(a), cb = hexToRgb(b); out[k] = rgbToHex(ca.map((v, i) => v + (cb[i] - v) * t)); }
    else if (t >= 0.5) out[k] = b;
  }
  return out;
};
export const lightFor = (S, lf, f) => {
  const base = typeof S.light === 'string' ? LIGHTS[S.light] : { ...LIGHTS.day, ...(S.light || {}) };
  const L = { ...base };
  if (S.lightAt) Object.assign(L, S.lightAt(lf, f, S) || {});
  return L;
};
