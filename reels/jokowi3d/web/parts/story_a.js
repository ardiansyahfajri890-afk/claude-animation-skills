// Part A shots (A1..A13) — see ../NOTES.md for the shot contract.
import { slot, camFromKeys, dist3, pop, rampf, q, idle, blinkAt, M } from '../kit/shot.js';
import { person, fx, T } from '../kit/actors.js';

export const SETS_A = {};
const A1 = slot('A1');
export const SHOTS_A = [
  { id: 'A1', set: 'palace', light: 'day',
    cam: (lf) => camFromKeys([{ f: 0, pos: [0.6, 1.5, 5.2], look: [0, 1.45, 0], fov: 38 }, { f: 40, pos: [0.4, 1.5, 4.4], look: [0, 1.5, 0], fov: 34 }, { f: 98, pos: [0.2, 1.6, 4.0], look: [0, 1.55, 0], fov: 32 }], lf),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.6, 0]), cinf: 10 }),
    actors: (lf, f) => [person('jkw', { expr: lf > 20 ? 'beam' : 'smile', L: 'wave', R: 'hang', wv: q(lf * 0.5, 1), blink: blinkAt(lf, 3), ...idle(lf, 3) }, [0, 0, 0], {})],
    ov: (g, lf) => { nameTag(g, 'PRESIDEN', 540, 280, 52); },
  },
  { id: 'A5', skip3d: true,
    bg: (g, lf) => { const lt = lf / 30; const gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, '#ffd23a'); gr.addColorStop(1, '#ff8a2a'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); speedLines(g, 540, 820, lt, { a: 0.35 }); },
    ov: (g, lf) => { const lt = lf / 30; calendar(g, 540, 820, 1.2, lt, { month: 'OKTOBER', big: 26, small: '2014', at: 0.1 }); confetti(g, 540, 900, lt, 0.45, 60); },
  },
];
