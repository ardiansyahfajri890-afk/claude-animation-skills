// ---------- shared shot helpers + characters for the Jokowi reel ----------
const SHOTS = [];
const C = (base, extra) => Object.assign({}, base, extra);
const handheld = (t, a = 4) => shake(t * .35, a, 1, 2);
const walkLegs = (t, sp = 9, amp = .55) => ({ L: [Math.sin(t * sp) * amp + .05, -Math.max(0, Math.sin(t * sp + 1)) * .7], R: [-Math.sin(t * sp) * amp + .05, -Math.max(0, -Math.sin(t * sp + 1)) * .7] });
const walkArms = (t, sp = 9, amp = .6) => ({ L: [.3 - Math.sin(t * sp) * amp, -.3], R: [.3 + Math.sin(t * sp) * amp, -.3] });

// ---- cast ----
// JKW = Pak Jokowi (skin head, black peci, white shirt, dark shorts) — defined in chars.js
const MENTERI = (i = 0) => ({ skin: SKINS[i % SKINS.length], skinSh: mix(SKINS[i % SKINS.length], '#6a3a1a', .25), hat: (i % 4 === 1) ? 'peci' : 'none', cols: ['#f7f6fb', '#f7f6fb'], shirtGrad: 'rgba(150,160,215,.5)', shirtShade: .08, collar: '#fff', shorts: i % 3 === 0 ? '#262b45' : (i % 3 === 1 ? '#2a2a2f' : '#3a2e2a'), armCol: '#d3d4de', belt: false });
const MARUF = Object.assign({}, JKW, { skin: '#e2a468', skinSh: '#c98a50' });
const PRABOWO = { skin: '#e8a370', skinSh: '#cf8856', hat: 'none', cols: ['#f1e9d8', '#f1e9d8'], shirtGrad: 'rgba(190,160,110,.45)', shirtShade: .1, collar: '#fff', shorts: '#2a2a2f', armCol: '#e3dccb', belt: false };
const SANDI = { skin: '#f0b786', skinSh: '#d99a66', hat: 'none', cols: ['#f6f6f6', '#f6f6f6'], shirtGrad: 'rgba(160,170,220,.45)', shirtShade: .08, collar: '#fff', shorts: '#222a44', armCol: '#d3d4de', belt: false };
// face presets (merge into drawStick's `face`)
const F = {
  grin: { eyes: 'happy', mouth: 'teeth' }, wow: { eyes: 'wide', mouth: 'o', browUp: 1 }, shock: { eyes: 'wide', mouth: 'o', browUp: 1, browAng: -.3 }, smile: { eyes: 'normal', mouth: 'smile' },
  laugh: { eyes: 'squint', mouth: 'grin', browUp: .6 }, worry: { eyes: 'normal', mouth: 'frown', browAng: -.35, browUp: .6 }, smug: { eyes: 'normal', mouth: 'smirk', browAng: .2 },
};
