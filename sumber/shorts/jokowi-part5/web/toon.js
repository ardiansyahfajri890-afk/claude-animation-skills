export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
const SH_SKIN = [
    0.96,
    0.86,
    0.84
];
const SH_CLOTH = [
    0.64,
    0.66,
    0.74
];
const SH_FELT = [
    0.62,
    0.62,
    0.7
];
const rad = (d)=>d * Math.PI / 180;
const clamp = (x, a, b)=>Math.max(a, Math.min(b, x));
export const mul = (c, m)=>{
    const n = parseInt(c.slice(1), 16);
    const ch = (v, k)=>Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
    return `#${ch(n >> 16 & 255, m[0])}${ch(n >> 8 & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c, k)=>mul(c, [
        k,
        k,
        k
    ]);
export const mix = (a, b, t)=>{
    const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
    const ch = (s)=>Math.round((A >> s & 255) * (1 - t) + (B >> s & 255) * t).toString(16).padStart(2, "0");
    return `#${ch(16)}${ch(8)}${ch(0)}`;
};
const rnd = (seed, k)=>{
    const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453;
    return x - Math.floor(x);
};
const rotPts = (pts, a, cx, cy)=>pts.map(([x, y])=>[
            cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a),
            cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)
        ]);
const rotAbout = (q, a, c)=>rotPts([
        q
    ], a, c[0], c[1])[0];
const lerp2 = (a, b, t)=>[
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t
    ];
const curve = (a, k, b, n = 10)=>{
    const c = [
        2 * k[0] - (a[0] + b[0]) / 2,
        2 * k[1] - (a[1] + b[1]) / 2
    ], out = [];
    for(let i = 0; i <= n; i++){
        const t = i / n, s = 1 - t;
        out.push([
            s * s * a[0] + 2 * s * t * c[0] + t * t * b[0],
            s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]
        ]);
    }
    return out;
};
export const RIFLEMAN = {
    jacket: "#357650",
    pants: "#3d4440",
    boots: INK,
    hat: "shako",
    belt: "#f1efe6",
    buttons: "#d9dde0",
    rifle: true
};
export const OFFICER = {
    ...RIFLEMAN,
    hat: "shako_tall",
    buttons: "#e8c45a",
    sash: "#c0353a",
    sword: true,
    moustache: "#4a3020",
    rifle: false,
    belt: null,
    build: "stout"
};
export const KID = {
    jacket: "#f08a2c",
    pants: "#3b5b9a",
    boots: "#f4f1ea",
    hat: "cap",
    cap: "#e2453c",
    build: "kid"
};
export const PARENT = {
    jacket: "#7b5ac9",
    pants: "#3b3f52",
    boots: "#5a3b2a",
    hat: "hair",
    hair: "#5a3b2a"
};
export const SKINS = [
    SKIN,
    "#f5c9a0",
    "#ecd0b6",
    "#c99067"
];
export const soldier = (v = 0, extra = {})=>{
    const o = {
        ...RIFLEMAN,
        skin: SKINS[v % 4]
    };
    if (v % 4 === 1) o.moustache = "#4a3426";
    if (v % 4 === 3) o.moustache = "#2a201a";
    return {
        ...o,
        ...extra
    };
};
export const townsfolk = (v = 0)=>{
    const coats = [
        "#3f6fb5",
        "#8c3b4a",
        "#5d7a3a",
        "#b5653f",
        "#2f5f6a",
        "#7b5ac9"
    ];
    const o = {
        jacket: coats[v % 6],
        pants: "#3b3f52",
        boots: "#4a3426",
        skin: SKINS[v % 4]
    };
    return v % 2 ? {
        ...o,
        hat: "bonnet",
        dress: [
            "#d9a441",
            "#c25a7a",
            "#5a8fc2"
        ][v % 3]
    } : {
        ...o,
        hat: "tophat"
    };
};
export class Pen {
    g;
    ol = 12;
    rot = null;
    constructor(g){
        this.g = g;
    }
    P(x, y) {
        if (!this.rot) return [
            x,
            y
        ];
        const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
        return [
            cx + (x - cx) * c - (y - cy) * s + dx,
            cy + (x - cx) * s + (y - cy) * c + dy
        ];
    }
    path(pts, close) {
        const g = this.g;
        g.beginPath();
        pts.forEach((p, i)=>{
            const [x, y] = this.P(p[0], p[1]);
            if (i) g.lineTo(x, y);
            else g.moveTo(x, y);
        });
        if (close) g.closePath();
    }
    poly(pts, fill, ol) {
        const g = this.g, w = ol ?? this.ol;
        this.path(pts, true);
        if (fill) {
            g.fillStyle = fill;
            g.fill();
        }
        if (w) {
            g.lineWidth = w;
            g.strokeStyle = INK;
            g.lineJoin = "round";
            g.stroke();
        }
    }
    ell(cx, cy, rx, ry, fill, ol, a0 = 0, a1 = 360, rot = 0) {
        this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
    }
    line(pts, fill, w, ink = true) {
        const g = this.g;
        g.lineCap = "round";
        g.lineJoin = "round";
        if (ink) {
            this.path(pts, false);
            g.strokeStyle = INK;
            g.lineWidth = w + 2 * this.ol * 0.9;
            g.stroke();
        }
        this.path(pts, false);
        g.strokeStyle = fill;
        g.lineWidth = w;
        g.stroke();
    }
    stroke(pts, w, fill = INK) {
        const g = this.g;
        g.lineCap = "round";
        g.lineJoin = "round";
        this.path(pts, false);
        g.strokeStyle = fill;
        g.lineWidth = w;
        g.stroke();
    }
    arc(cx, cy, rx, ry, a0, a1, w, fill = INK) {
        const pts = [];
        for(let i = 0; i <= 24; i++)pts.push([
            cx + rx * Math.cos(rad(a0 + (a1 - a0) * i / 24)),
            cy + ry * Math.sin(rad(a0 + (a1 - a0) * i / 24))
        ]);
        this.stroke(pts, w, fill);
    }
    dot(cx, cy, r, fill = INK) {
        const [x, y] = this.P(cx, cy);
        this.g.beginPath();
        this.g.arc(x, y, r, 0, Math.PI * 2);
        this.g.fillStyle = fill;
        this.g.fill();
    }
    clip(pts, fn) {
        const g = this.g;
        g.save();
        this.path(pts, true);
        g.clip();
        fn();
        g.restore();
    }
    shadedFill(pts, base, shadow, light, R, shift = 0.45, r0 = 1.05, r1 = 1.25) {
        const g = this.g, n = pts.length;
        let cx = 0, cy = 0;
        for (const [x, y] of pts){
            cx += x / n;
            cy += y / n;
        }
        const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
        const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
        gr.addColorStop(0, base);
        gr.addColorStop(r0 / r1, base);
        gr.addColorStop(1, shadow);
        this.path(pts, true);
        g.fillStyle = gr;
        g.fill();
    }
    gradFill(pts, base, shadow, light, flat = 0.22) {
        const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
        let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
        for (const [x, y] of pts){
            cx += x / n;
            cy += y / n;
            const d = x * dx + y * dy;
            lo = Math.min(lo, d);
            hi = Math.max(hi, d);
        }
        const dc = cx * dx + cy * dy;
        const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
        const gr = g.createLinearGradient(ax, ay, bx, by);
        gr.addColorStop(0, base);
        gr.addColorStop(flat, base);
        gr.addColorStop(1, shadow);
        this.path(pts, true);
        g.fillStyle = gr;
        g.fill();
    }
    inkRing(pts, w0, thick, k = 0.45, col = INK) {
        const n = pts.length;
        let cx = 0, cy = 0;
        for (const [x, y] of pts){
            cx += x / n;
            cy += y / n;
        }
        const out = [], inn = [];
        pts.forEach((q, i)=>{
            const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
            let nx = b[1] - a[1], ny = a[0] - b[0];
            const l = Math.hypot(nx, ny) || 1;
            nx /= l;
            ny /= l;
            const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
            out.push([
                q[0] + nx * h,
                q[1] + ny * h
            ]);
            inn.push([
                q[0] - nx * h,
                q[1] - ny * h
            ]);
        });
        const g = this.g;
        const trace = (r)=>{
            r.forEach(([x0, y0], i)=>{
                const [x, y] = this.P(x0, y0);
                if (i) g.lineTo(x, y);
                else g.moveTo(x, y);
            });
            g.closePath();
        };
        g.beginPath();
        trace(out);
        trace(inn.reverse());
        g.fillStyle = col;
        g.fill("evenodd");
    }
    band(pts, fill, w, rim, cap = "butt") {
        const g = this.g;
        g.lineCap = cap;
        g.lineJoin = "round";
        this.path(pts, false);
        g.strokeStyle = INK;
        g.lineWidth = w + 2 * rim;
        g.stroke();
        this.path(pts, false);
        g.strokeStyle = fill;
        g.lineWidth = w;
        g.stroke();
        g.lineCap = "round";
    }
}
const ellPts = (cx, cy, rx, ry, a0 = 0, a1 = 360, rot = 0, n = 48)=>{
    const r = rad(rot), pts = [];
    for(let i = 0; i <= n; i++){
        const a = rad(a0 + (a1 - a0) * i / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
        pts.push([
            cx + x * Math.cos(r) - y * Math.sin(r),
            cy + x * Math.sin(r) + y * Math.cos(r)
        ]);
    }
    return pts;
};
const rrect = (x0, y0, x1, y1, r, n = 8)=>{
    const pts = [];
    for (const [cx, cy, a] of [
        [
            x1 - r,
            y0 + r,
            -90
        ],
        [
            x1 - r,
            y1 - r,
            0
        ],
        [
            x0 + r,
            y1 - r,
            90
        ],
        [
            x0 + r,
            y0 + r,
            180
        ]
    ])for(let i = 0; i <= n; i++)pts.push([
        cx + r * Math.cos(rad(a + 90 * i / n)),
        cy + r * Math.sin(rad(a + 90 * i / n))
    ]);
    return pts;
};
const taper = (p, a, b, wa, wb, col = INK)=>{
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    p.poly([
        [
            a[0] + nx * wa / 2,
            a[1] + ny * wa / 2
        ],
        [
            b[0] + nx * wb / 2,
            b[1] + ny * wb / 2
        ],
        [
            b[0] - nx * wb / 2,
            b[1] - ny * wb / 2
        ],
        [
            a[0] - nx * wa / 2,
            a[1] - ny * wa / 2
        ]
    ], col, 0);
    p.dot(a[0], a[1], wa / 2, col);
    p.dot(b[0], b[1], wb / 2, col);
};
export const blobPts = (cx, cy, B, n = 72)=>{
    const ph = [
        rnd(B.seed, 11),
        rnd(B.seed, 12),
        rnd(B.seed, 13)
    ].map((v)=>v * Math.PI * 2);
    const pts = [];
    for(let i = 0; i < n; i++){
        const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
        let X = Math.sign(c) * Math.abs(c) ** e;
        const Y = Math.sign(s) * Math.abs(s) ** e;
        X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
        const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
        const x = B.a * X * r, y = B.b * Y * r;
        pts.push([
            cx + x * Math.cos(B.rot) - y * Math.sin(B.rot),
            cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)
        ]);
    }
    return pts;
};
export const headBlob = (seed, a = 118, facing = 0)=>({
        a,
        b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
        nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5),
        nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
        egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
        asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
        rot: rad(8 * (rnd(seed, 7) - 0.5)),
        noise: 0.008,
        seed
    });
export const thickAngle = (light)=>Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);
const FACE = {
    neutral: {
        eye: [
            "lid",
            "lid"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "dash"
    },
    stern: {
        eye: [
            "lid",
            "lid"
        ],
        brow: [
            3,
            -2
        ],
        mouth: "frown"
    },
    grin: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            -3,
            -3
        ],
        mouth: "grin"
    },
    laugh: {
        eye: [
            "squeeze",
            "squeeze"
        ],
        brow: [
            -4,
            -4
        ],
        mouth: "laugh"
    },
    whistle: {
        eye: [
            "dash",
            "dash"
        ],
        brow: [
            -2,
            -4
        ],
        mouth: "o"
    },
    nervous: {
        eye: [
            "small",
            "small"
        ],
        brow: [
            -3,
            2
        ],
        mouth: "wave"
    },
    shock: {
        eye: [
            "shock",
            "shock"
        ],
        brow: [
            -7,
            -6
        ],
        mouth: "O"
    },
    relief: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            -2,
            1
        ],
        mouth: "smileWide"
    },
    relief_open: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            -2,
            1
        ],
        mouth: "grin"
    },
    dazed: {
        eye: [
            "spiral",
            "spiral"
        ],
        brow: [
            -3,
            2
        ],
        mouth: "wave"
    },
    pained: {
        eye: [
            "squeeze",
            "lid"
        ],
        brow: [
            -3,
            2
        ],
        mouth: "teeth"
    },
    smile: {
        eye: [
            "dot",
            "dot"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "smirk"
    },
    smile_closed: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "smile"
    },
    lick: {
        eye: [
            "dot",
            "dot"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "lick"
    }
};
const halfLid = (k)=>k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k;
const eyeKind = (k, lid)=>lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b)=>b === true ? 1 : Number(b) || 0;
const eye = (p, kind, x, ey, u, side, look, skin)=>{
    const lx = x + look * 3 * u, lw = 3.8 * u;
    switch(kind){
        case "dot":
            p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0);
            break;
        case "small":
            p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0);
            break;
        case "lid":
            p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180);
            p.stroke([
                [
                    x - 9 * u,
                    ey - u
                ],
                [
                    x + 9 * u,
                    ey - u
                ]
            ], lw);
            break;
        case "slit":
            p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180);
            p.stroke([
                [
                    x - 9 * u,
                    ey
                ],
                [
                    x + 9 * u,
                    ey
                ]
            ], lw);
            break;
        case "happy":
            p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw);
            break;
        case "dash":
            p.stroke([
                [
                    x - 8.5 * u,
                    ey
                ],
                [
                    x + 8.5 * u,
                    ey
                ]
            ], lw);
            break;
        case "squeeze":
            p.stroke([
                [
                    x + 6 * u * side,
                    ey - 5 * u
                ],
                [
                    x - 6 * u * side,
                    ey
                ],
                [
                    x + 6 * u * side,
                    ey + 5 * u
                ]
            ], lw);
            break;
        case "shock":
        case "shockHalf":
            p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u);
            p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
            if (kind === "shockHalf") {
                p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360);
                p.stroke([
                    [
                        x - 11 * u,
                        ey
                    ],
                    [
                        x + 11 * u,
                        ey
                    ]
                ], 2.6 * u);
            }
            break;
        default:
            {
                const s = [];
                for(let t = 1; t < 15; t++)s.push([
                    x + Math.cos(t * 0.9) * t * 0.55 * u,
                    ey + Math.sin(t * 0.9) * t * 0.55 * u
                ]);
                p.stroke(s, 2.4 * u);
            }
    }
};
const dmouth = (p, mx, y, rx, ry, u, tongue = false)=>{
    p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
    p.clip([
        [
            mx - rx,
            y
        ],
        [
            mx + rx,
            y
        ],
        [
            mx + rx,
            y + 3 * u
        ],
        [
            mx - rx,
            y + 3 * u
        ]
    ], ()=>p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
    if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
    p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};
const mouth = (p, kind, mx, my, u, k = 1)=>{
    const mw = 4 * u;
    switch(kind){
        case "dash":
            p.stroke([
                [
                    mx - 5.5 * u * k,
                    my
                ],
                [
                    mx + 5.5 * u * k,
                    my - 0.8 * u
                ]
            ], mw);
            break;
        case "frown":
            p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw);
            break;
        case "smirk":
            p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw);
            break;
        case "smile":
            p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw);
            break;
        case "smileWide":
            p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw);
            break;
        case "grin":
            dmouth(p, mx, my - u, 12 * u * k, 8 * u, u);
            break;
        case "laugh":
            dmouth(p, mx, my, 16 * u * k, 11 * u, u, true);
            break;
        case "o":
            p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u);
            break;
        case "O":
            p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u);
            break;
        case "wave":
            {
                const s = [];
                for(let i = 0; i <= 12; i++)s.push([
                    mx - 9 * u * k + i * 1.5 * u * k,
                    my + 1.5 * u * Math.sin(i * 1.3)
                ]);
                p.stroke(s, 3 * u);
                break;
            }
        case "teeth":
            p.poly([
                [
                    mx - 12 * u * k,
                    my - 4 * u
                ],
                [
                    mx + 12 * u * k,
                    my - 4 * u
                ],
                [
                    mx + 11 * u * k,
                    my + 4 * u
                ],
                [
                    mx - 11 * u * k,
                    my + 4 * u
                ]
            ], WHITE, 3 * u);
            for (const j of [
                -1,
                0,
                1
            ])p.stroke([
                [
                    mx + j * 6 * u * k,
                    my - 4 * u
                ],
                [
                    mx + j * 6 * u * k,
                    my + 4 * u
                ]
            ], 1.5 * u);
            break;
        case "lick":
            p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw);
            p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u);
            break;
    }
};
const faceFront = (p, cx, cy, W, expr, facing, look, lid, brim, skin, moustache, stout = false)=>{
    const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
    const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
    for (const side of [
        -1,
        1
    ]){
        const x = fx + side * ex;
        const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
        eye(p, kind, x, ey, u, side, look, skin);
        const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;
        if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
        else taper(p, [
            x - side * 8.5 * u,
            by + dI * u
        ], [
            x + side * 8.5 * u,
            by + dO * u
        ], 5 * u, 2.5 * u);
    }
    const mx = cx + 8 * u * facing, my = cy + 20 * u;
    mouth(p, F.mouth, mx, my, u);
    if (moustache) for (const s of [
        -1,
        1
    ])taper(p, [
        mx + s * 1.5 * u,
        cy + 12.5 * u
    ], [
        mx + s * (stout ? 19 : 15) * u,
        cy + (stout ? 10.5 : 15) * u
    ], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
    if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};
const faceSide = (p, hx, hy, W, expr, lid, brim, skin, moustache, stout = false)=>{
    const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
    const kind = eyeKind(F.eye[1], lid);
    eye(p, kind, ex, ey, u, 1, 0.6, skin);
    const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
    if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [
        ex + 8 * u,
        by + dI * u
    ], [
        ex - 7 * u,
        by - u + dO * u
    ], 5 * u, 2.5 * u);
    p.stroke([
        [
            hx + 44 * u,
            hy + 4 * u
        ],
        [
            hx + 47.5 * u,
            hy + 9 * u
        ],
        [
            hx + 43 * u,
            hy + 10 * u
        ]
    ], 3 * u);
    mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
    if (moustache) taper(p, [
        hx + 41 * u,
        hy + 13.5 * u
    ], [
        hx + 25 * u,
        hy + (stout ? 11.5 : 16) * u
    ], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
    if (expr === "nervous") p.ell(hx - 30 * u, hy - 24 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
const hatBehind = (p, o, H, cx, hc, light, thick, ow, side)=>{
    if (o.hat !== "bonnet") return;
    const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, {
        ...H,
        a: H.a * 1.17,
        b: H.b * 1.13,
        asym: 0,
        egg: 0.04,
        seed: H.seed + 3
    });
    p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
    p.inkRing(bb, ow * 0.85, thick);
};
const hatOn = (p, o, hp, H, cx, hc, light, seed, facing, side)=>{
    const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
    const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5));
    const R = (pts)=>rotPts(pts, a, cx, hc);
    const sag = (yb, wb)=>{
        const base = [];
        for(let i = 0; i <= 12; i++){
            const t = i / 12;
            base.push([
                cx + wb * (2 * t - 1),
                yb + 3 * u * (1 - (2 * t - 1) ** 2)
            ]);
        }
        return base;
    };
    if (o.hat === "shako" || o.hat === "shako_tall") {
        const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
        const body = R([
            ...sag(yb, wb).reverse(),
            [
                cx - wt,
                yb - ht
            ],
            [
                cx + wt,
                yb - ht
            ]
        ]);
        p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
        if (tall) p.clip(body, ()=>p.band(R([
                [
                    cx - wt - 5 * u,
                    yb - ht + 0.07 * HH
                ],
                [
                    cx + wt + 5 * u,
                    yb - ht + 0.07 * HH
                ]
            ]), "#e8c45a", 0.06 * HH, 1.5 * u));
        p.poly(body, null, ow);
        const deg = a * 180 / Math.PI;
        if (side) {
            p.poly(R([
                [
                    cx + 36 * u,
                    yb - 1 * u
                ],
                [
                    cx + 60 * u,
                    yb + 8 * u
                ],
                [
                    cx + 34 * u,
                    yb + 6 * u
                ]
            ]), "#16171b", 2.5 * u);
            const [tx, ty] = R([
                [
                    cx + 24 * u,
                    yb - ht - 6 * u
                ]
            ])[0];
            p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
        } else {
            const [px, py] = R([
                [
                    cx + 3 * u * facing,
                    yb + 3 * u
                ]
            ])[0];
            p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg);
            const [bx, by] = R([
                [
                    cx,
                    yb - 0.45 * ht
                ]
            ])[0];
            p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg);
            p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
            const [tx, ty] = R([
                [
                    cx,
                    yb - ht - 6 * u
                ]
            ])[0];
            p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
        }
    } else if (o.hat === "cap" || o.hat === "hair") {
        const cut = crown + (o.hat === "cap" ? 0.3 : 0.42) * HH;
        const keep = (x, y)=>y < cut || side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b;
        const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i)=>keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
        const arc = [
            ...hp.slice(startIdx),
            ...hp.slice(0, startIdx)
        ].filter(([x, y])=>keep(x, y)).map(([x, y])=>[
                cx + (x - cx) * 1.03,
                hc + (y - hc) * 1.03
            ]);
        if (arc.length < 3) return;
        if (o.hat === "hair") {
            const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
            for(let i = 1; i < 6; i++)arc.push([
                x0 + (x1 - x0) * i / 6,
                y0 + (y1 - y0) * i / 6 + (i % 2 ? 4 * u : 0)
            ]);
        }
        const col = o.hat === "cap" ? o.cap : o.hair;
        p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
        p.poly(arc, null, ow);
        if (o.hat === "hair") {
            const s = side ? -1 : facing || 1;
            p.stroke([
                [
                    cx + s * 10 * u,
                    cut - 30 * u
                ],
                [
                    cx + s * 2 * u,
                    cut - 12 * u
                ]
            ], 1.2 * u);
        }
        if (o.hat === "cap") {
            const deg = a * 180 / Math.PI;
            if (side) p.poly(R([
                [
                    cx + 40 * u,
                    cut - 2 * u
                ],
                [
                    cx + 74 * u,
                    cut + 4 * u
                ],
                [
                    cx + 40 * u,
                    cut + 6 * u
                ]
            ]), shade(col, 0.8), ow);
            else {
                const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([
                    [
                        cx + s * 4 * u,
                        cut + 1.5 * u
                    ]
                ])[0];
                p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
            }
        }
    } else if (o.hat === "tophat") {
        const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
        const body = R([
            ...sag(yb, wb).reverse(),
            [
                cx - wt,
                yb - ht
            ],
            [
                cx + wt,
                yb - ht
            ]
        ]);
        p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
        p.clip(body, ()=>p.band(R([
                [
                    cx - wt - 4 * u,
                    yb - 0.13 * HH
                ],
                [
                    cx + wt + 4 * u,
                    yb - 0.13 * HH
                ]
            ]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
        p.poly(body, null, ow);
        const [bx, by] = R([
            [
                cx,
                yb + 1 * u
            ]
        ])[0];
        p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, a * 180 / Math.PI);
    } else if (o.hat === "bonnet") {
        const [bx, by] = R([
            [
                cx + (side ? 6 * u : 0),
                crown + 0.16 * HH
            ]
        ])[0];
        p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
        p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
        const cy = hc + H.b * 0.98;
        p.stroke([
            [
                cx - 14 * u,
                cy - 4 * u
            ],
            [
                cx,
                cy + 2 * u
            ],
            [
                cx + 14 * u,
                cy - 4 * u
            ]
        ], 2 * u, BONNET_BRIM);
    }
};
const BUILD = {
    adult: {
        a: 118,
        torso: 1.1,
        legs: 1.4,
        tw: 0.8
    },
    stout: {
        a: 118,
        torso: 1.15,
        legs: 1.32,
        tw: 0.92
    },
    kid: {
        a: 112,
        torso: 0.85,
        legs: 1.0,
        tw: 0.72
    }
};
const footStroke = (p, a, b, w, col)=>{
    if (col !== INK) p.stroke([
        a,
        b
    ], w + 3, INK);
    p.stroke([
        a,
        b
    ], w, col);
};
export const bodyFront = (p, o, opts)=>{
    const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave, light = DEF_LIGHT, facing = 0, seed = 1 } = opts;
    const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
    const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
    const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
    const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0;
    const torsoBot = mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + bob;
    const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
    const thick = thickAngle(light), ow = 5 * u;
    const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots;
    const legW = 5.8 * u, footW = 7.5 * u;
    p.rot = null;
    if (mode === "sit") {
        for (const side of [
            -1,
            1
        ]){
            const h = [
                300 + side * 15 * u,
                hipY
            ], k = [
                300 + side * 36 * u,
                hipY + 0.2 * HH
            ], f = [
                300 + side * 44 * u,
                sole - 8 * u
            ];
            p.stroke(curve(h, k, f), legW, legCol);
            footStroke(p, [
                f[0] - side * 2 * u,
                f[1]
            ], [
                f[0] + side * 12 * u,
                f[1] - 5 * u
            ], footW, footCol);
        }
    } else if (mode === "fall") {
        const legs = [
            [
                [
                    300 - 15 * u,
                    hipY
                ],
                [
                    300 - 46 * u,
                    hipY + 0.5 * HH
                ],
                [
                    300 - 70 * u,
                    hipY + 0.72 * HH
                ]
            ],
            [
                [
                    300 + 15 * u,
                    hipY
                ],
                [
                    300 + 50 * u,
                    hipY + 0.45 * HH
                ],
                [
                    300 + 76 * u,
                    hipY + 0.22 * HH
                ]
            ]
        ];
        legs.forEach(([h, k, f], i)=>{
            p.stroke(curve(h, k, f), legW, legCol);
            footStroke(p, f, [
                f[0] + (i ? 14 : -14) * u,
                f[1] + (i ? -6 : 4) * u
            ], footW, footCol);
        });
    } else if (o.dress) {
        for (const side of [
            -1,
            1
        ]){
            const fx = 300 + side * 12 * u, fy = sole - 4 * u;
            p.stroke([
                [
                    fx,
                    sole - 0.4 * HH
                ],
                [
                    fx + side * u,
                    fy
                ]
            ], legW, legCol);
            footStroke(p, [
                fx - side * 3 * u,
                fy
            ], [
                fx + side * 12 * u,
                fy + u
            ], footW, footCol);
        }
    } else {
        const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
        for (const [side, ph] of [
            [
                -1,
                0
            ],
            [
                1,
                0.5
            ]
        ]){
            const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
            const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
            const k = [
                (hx + fx) / 2 + side * (1.5 * u + up * 0.16),
                (hipY + fy) / 2 - up * 0.08
            ];
            p.stroke(curve([
                hx,
                hipY
            ], k, [
                fx,
                fy
            ]), legW, legCol);
            footStroke(p, [
                fx - side * 3 * u,
                fy
            ], [
                fx + side * 13 * u,
                fy + 0.5 * u
            ], footW, footCol);
        }
    }
    const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
    const A = tilt + sway;
    p.rot = A ? [
        rad(A),
        300,
        hipY
    ] : null;
    const dress = !!o.dress && mode !== "sit" && mode !== "fall";
    const T = {
        a: Bd.tw / 2 * W / 1.06,
        b: 0.5 * (torsoBot - (chin - 0.25 * HH)),
        nTop: 2.2,
        nBot: 2.6,
        egg: o.build === "stout" ? 0.17 : 0.12,
        asym: 0.04 * facing,
        rot: 0,
        noise: 0.006,
        seed: seed + 7
    };
    const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
    const sh = (side)=>[
            tcx + side * 0.85 * T.a,
            chin + 0.12 * HH
        ];
    const hang = (side, fwd)=>{
        const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
        const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
        return [
            S,
            [
                ex,
                S[1] + 0.48 * HH
            ],
            [
                hx,
                chin + 1.04 * HH - Math.abs(fwd) * 9 * u
            ]
        ];
    };
    const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
    const R0 = [
        300 + 47 * u,
        torsoBot + 0.12 * HH
    ], R1 = [
        300 + 64 * u,
        crown - 0.32 * HH
    ];
    const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
    const arms = [];
    if (mode === "sit") for (const side of [
        -1,
        1
    ])arms.push({
        pts: [
            sh(side),
            [
                tcx + side * (1.1 * T.a + 6 * u),
                sh(side)[1] + 0.4 * HH
            ],
            [
                tcx + side * (1.2 * T.a + 10 * u),
                torsoBot + 0.04 * HH
            ]
        ],
        front: false
    });
    else if (mode === "fall") for (const side of [
        -1,
        1
    ])arms.push({
        pts: [
            sh(side),
            [
                tcx + side * (1.15 * T.a + 12 * u),
                sh(side)[1] - 0.25 * HH
            ],
            [
                tcx + side * (1.3 * T.a + 24 * u),
                sh(side)[1] - 0.68 * HH
            ]
        ],
        front: false
    });
    else {
        arms.push({
            pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw),
            front: false
        });
        if (rifle) {
            const G = lerp2(R0, R1, 0.1);
            arms.push({
                pts: [
                    sh(1),
                    [
                        tcx + 1.12 * T.a + 5 * u,
                        sh(1)[1] + 0.45 * HH
                    ],
                    G
                ],
                front: false
            });
        } else if (wave !== undefined) {
            const S = sh(1);
            arms.push({
                pts: [
                    S,
                    [
                        tcx + 1.1 * T.a + 10 * u + 3 * u * wave,
                        S[1] - 0.22 * HH
                    ],
                    [
                        tcx + 1.18 * T.a + 16 * u + 12 * u * wave,
                        S[1] - 0.6 * HH
                    ]
                ],
                front: false
            });
        } else if (prop === "icecream") {
            const S = sh(1);
            arms.push({
                pts: [
                    S,
                    [
                        tcx + 1.05 * T.a + 4 * u,
                        S[1] + 0.45 * HH
                    ],
                    [
                        tcx + 0.5 * T.a,
                        S[1] + 0.4 * HH
                    ]
                ],
                front: true
            });
        } else if (Array.isArray(prop)) {
            const S = sh(1), k = clamp(prop[1], 0, 1);
            const E = lerp2([
                tcx + 1.1 * T.a + 10 * u,
                S[1] - 0.15 * HH
            ], [
                tcx + 1.2 * T.a + 10 * u,
                S[1] + 0.3 * HH
            ], k);
            const Hd = lerp2([
                tcx + 1.15 * T.a + 14 * u,
                S[1] - 0.55 * HH
            ], [
                tcx + 1.45 * T.a + 22 * u,
                S[1] + 0.35 * HH
            ], k);
            arms.push({
                pts: [
                    S,
                    E,
                    Hd
                ],
                front: true
            });
        } else arms.push({
            pts: hang(1, sw),
            front: false
        });
    }
    const drawArm = (a)=>{
        p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
        p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u);
    };
    if (rifle) {
        p.band([
            R0,
            R1
        ], "#7a4b2a", 5 * u, 1.5 * u, "round");
        p.band([
            lerp2(R0, R1, 0.6),
            R1
        ], "#8d949c", 2.4 * u, 1.2 * u, "round");
    }
    if (o.sword && mode !== "sit") {
        const s0 = [
            tcx - 0.75 * T.a,
            torsoBot - 0.2 * HH
        ];
        p.band([
            s0,
            [
                s0[0] - Math.sin(rad(25)) * 0.8 * HH,
                s0[1] + Math.cos(rad(25)) * 0.8 * HH
            ]
        ], "#c9ccd2", 3 * u, 1.2 * u, "round");
    }
    for (const a of arms)if (!a.front) drawArm(a);
    if (dress) {
        const D = {
            a: 0.5 * W * 0.98,
            b: 0.5 * (sole - 0.35 * HH - (chin - 0.2 * HH)),
            nTop: 2.0,
            nBot: 3.0,
            egg: 0.35,
            asym: 0.03 * facing,
            rot: 0,
            noise: 0.006,
            seed: seed + 9
        };
        const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
        p.gradFill(dp, o.dress, mul(o.dress, SH_CLOTH), light);
        p.inkRing(dp, ow, thick);
        const Sw = {
            a: 0.37 * W,
            b: 0.3 * HH,
            nTop: 2.2,
            nBot: 2.4,
            egg: 0.1,
            asym: 0,
            rot: 0,
            noise: 0.006,
            seed: seed + 8
        };
        const sp = blobPts(300, chin + 0.12 * HH, Sw);
        p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
        p.inkRing(sp, ow * 0.9, thick);
    } else {
        p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
        p.clip(tp, ()=>{
            if (o.belt) {
                for (const s of [
                    -1,
                    1
                ])p.band([
                    [
                        tcx - s * 0.75 * T.a,
                        chin - 0.05 * HH
                    ],
                    [
                        tcx + s * 0.8 * T.a,
                        torsoBot - 0.1 * HH
                    ]
                ], o.belt, 5.5 * u, 1.8 * u);
                const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
                p.poly([
                    [
                        xc - 3.5 * u,
                        yc - 3.5 * u
                    ],
                    [
                        xc + 3.5 * u,
                        yc - 3.5 * u
                    ],
                    [
                        xc + 3.5 * u,
                        yc + 3.5 * u
                    ],
                    [
                        xc - 3.5 * u,
                        yc + 3.5 * u
                    ]
                ], "#d9dde0", 1.5 * u);
            }
            if (o.sash) p.band([
                [
                    tcx - 1.3 * T.a,
                    torsoBot - 0.32 * HH
                ],
                [
                    tcx + 1.3 * T.a,
                    torsoBot - 0.32 * HH
                ]
            ], o.sash, 0.13 * HH, 1.8 * u);
            for(let i = 0; i < 4; i++){
                const y = chin + 0.12 * HH + i * 0.2 * HH;
                if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
                p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK);
                p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
            }
        });
        if (o.sash) {
            const s = facing || 1;
            p.poly([
                [
                    tcx + s * 0.55 * T.a,
                    torsoBot - 0.3 * HH
                ],
                [
                    tcx + s * 0.75 * T.a,
                    torsoBot + 0.05 * HH
                ],
                [
                    tcx + s * 0.45 * T.a,
                    torsoBot + 0.02 * HH
                ]
            ], o.sash, 1.6 * u);
        }
        p.inkRing(tp, ow, thick);
    }
    for (const a of arms)if (a.front) {
        drawArm(a);
        const [hx, hy] = a.pts[2];
        if (prop === "icecream") {
            p.poly([
                [
                    hx - 8 * u,
                    hy - 12 * u
                ],
                [
                    hx + 8 * u,
                    hy - 12 * u
                ],
                [
                    hx,
                    hy + 7 * u
                ]
            ], "#e0a35a", 1.8 * u);
            p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
            p.dot(hx, hy, 5.5 * u);
        } else if (Array.isArray(prop)) {
            const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
            const Rh = (pts)=>rotPts(pts, ang, hx, hy);
            p.band(Rh([
                [
                    hx,
                    hy + 12 * u
                ],
                [
                    hx,
                    hy - 44 * u
                ]
            ]), "#8a5a34", 5 * u, 1.5 * u, "round");
            p.poly(Rh([
                [
                    hx - 12 * u,
                    hy - 58 * u
                ],
                [
                    hx + 20 * u,
                    hy - 58 * u
                ],
                [
                    hx + 20 * u,
                    hy - 42 * u
                ],
                [
                    hx - 12 * u,
                    hy - 42 * u
                ]
            ]), "#7d848c", 2.2 * u);
            p.dot(hx, hy, 5.5 * u);
        }
    }
    if (prop === "shako") {
        const [hx, hy] = arms[0].pts[2];
        p.poly([
            [
                hx - 14 * u,
                hy + 3 * u
            ],
            [
                hx + 14 * u,
                hy + 3 * u
            ],
            [
                hx + 16 * u,
                hy + 30 * u
            ],
            [
                hx - 16 * u,
                hy + 30 * u
            ]
        ], "#3a3d47", 2.2 * u);
        p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
        p.dot(hx, hy, 5.5 * u);
    }
    const Ah = A + headTilt, [cpx, cpy] = rotAbout([
        300,
        chin
    ], rad(A), [
        300,
        hipY
    ]);
    p.rot = Ah ? [
        rad(Ah),
        300,
        chin,
        cpx - 300,
        cpy - chin
    ] : null;
    hatBehind(p, o, H, 300, hc, light, thick, ow, false);
    const hp = blobPts(300, hc, H);
    p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
    p.inkRing(hp, ow, thick);
    hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
    const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
    faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout");
    p.rot = null;
};
const ik = (hip, ank, l1, l2)=>{
    const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
    const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
    return [
        hip[0] + l1 * Math.cos(k),
        hip[1] + l1 * Math.sin(k)
    ];
};
const SWING_HIP = 733;
export const bodySide = (p, o, opts)=>{
    const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1 } = opts;
    const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
    const H = {
        ...headBlob(seed, Bd.a, 1),
        asym: 0.12,
        rot: rad(3 + 3 * (rnd(seed, 7) - 0.5))
    };
    const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
    const thick = thickAngle(light), ow = 5 * u;
    const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
    const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
    const legs = [];
    let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
    if (mode === "march") {
        const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
        const st = (ph)=>{
            const c = ((phase + ph) % 1 + 1) % 1;
            if (c < 0.5) {
                const s = c / 0.5;
                return {
                    x: S / 2 - S * s,
                    h: 0,
                    stance: true,
                    s
                };
            }
            const s = (c - 0.5) / 0.5;
            return {
                x: -S / 2 + S * s - S / Math.PI * Math.sin(2 * Math.PI * s),
                h: liftH * Math.sin(Math.PI * s),
                stance: false,
                s
            };
        };
        const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
        const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
        hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
        for (const [L, near] of [
            [
                fL,
                false
            ],
            [
                nL,
                true
            ]
        ])legs.push({
            ank: [
                300 + L.x,
                ankY - L.h
            ],
            pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)),
            near
        });
        lean = 4 + 3 * Math.cos(2 * two * phase);
        nearFwd = nL.x / (S / 2);
    } else if (mode === "push") {
        hipY = ankY - 0.87 * legLen;
        legs.push({
            ank: [
                300 - 0.5 * legLen,
                ankY
            ],
            pitch: rad(-8),
            near: false
        }, {
            ank: [
                300 + 0.32 * legLen,
                ankY
            ],
            pitch: 0,
            near: true
        });
        lean = 14 * pose;
    } else if (mode === "swing") {
        hipY = SWING_HIP;
        const a = rad(60 * pose);
        for (const [dx, near] of [
            [
                -6,
                false
            ],
            [
                0,
                true
            ]
        ]){
            const knee = [
                300 + l1 * 0.98 + dx * u,
                hipY + 6 * u
            ];
            legs.push({
                ank: [
                    knee[0] + l2 * Math.sin(a),
                    knee[1] + l2 * Math.cos(a)
                ],
                pitch: -a * 0.5,
                near
            });
        }
    } else {
        legs.push({
            ank: [
                300 - 4 * u,
                ankY
            ],
            pitch: 0,
            near: false
        }, {
            ank: [
                300 + 4 * u,
                ankY
            ],
            pitch: 0,
            near: true
        });
    }
    const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip = [
        300,
        hipY
    ];
    p.rot = null;
    for (const L of legs){
        const knee = mode === "swing" ? [
            300 + l1 * 0.98 + (L.near ? 0 : -6 * u),
            hipY + 6 * u
        ] : ik(hip, L.ank, l1, l2);
        const hp0 = [
            300 + (L.near ? 0 : -5 * u),
            hipY
        ];
        p.stroke([
            hp0,
            knee,
            L.ank
        ], 5.8 * u, L.near ? nearCol : farCol);
        const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
        footStroke(p, [
            L.ank[0] - 3 * u * c,
            L.ank[1] - 3 * u * s
        ], [
            L.ank[0] + 13 * u * c,
            L.ank[1] + 13 * u * s + 0.5 * u
        ], 7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
    }
    p.rot = lean ? [
        rad(lean),
        300,
        hipY
    ] : null;
    const T = {
        a: (o.build === "stout" ? 0.36 : 0.31) * W,
        b: 0.5 * (torsoBot - (chin - 0.25 * HH)),
        nTop: 2.2,
        nBot: 2.5,
        egg: 0.1,
        asym: 0.06,
        rot: 0,
        noise: 0.006,
        seed: seed + 7
    };
    const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
    const armCol = mix(o.jacket, INK, 0.5), farArm = mix(o.jacket, INK, 0.68);
    const S = [
        tcx + 0.05 * T.a,
        chin + 0.14 * HH
    ], aLen = 0.95 * HH;
    const swingArm = (ang)=>{
        const e = [
            S[0] + Math.sin(ang) * aLen * 0.5,
            S[1] + Math.cos(ang) * aLen * 0.5
        ], a2 = ang + rad(16) * Math.sign(ang || 1);
        return [
            S,
            e,
            [
                e[0] + Math.sin(a2) * aLen * 0.5,
                e[1] + Math.cos(a2) * aLen * 0.5
            ]
        ];
    };
    const rifle = !!o.rifle && (mode === "march" || mode === "stand");
    const B0 = [
        tcx + 0.72 * T.a,
        chin + 0.58 * HH
    ], B1 = [
        tcx - 0.95 * T.a - 22 * u,
        crown - 0.4 * HH
    ];
    let near, far;
    if (mode === "swing") {
        near = [
            S,
            [
                S[0] + 12 * u,
                S[1] - 0.16 * HH
            ],
            [
                300 + 6 * u,
                chin - 0.3 * HH
            ]
        ];
        far = [
            S,
            [
                S[0] + 8 * u,
                S[1] - 0.18 * HH
            ],
            [
                300 + 2 * u,
                chin - 0.36 * HH
            ]
        ];
    } else if (mode === "push") {
        const reach = 0.55 * HH + 0.45 * HH * pose;
        let hN = [
            S[0] + reach,
            S[1] + 0.06 * HH
        ];
        if (opts.hand) {
            const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
            const tg = [
                300 + dx * Math.cos(th) - dy * Math.sin(th),
                hipY + dx * Math.sin(th) + dy * Math.cos(th)
            ];
            hN = [
                hN[0] + (tg[0] - hN[0]) * pose,
                hN[1] + (tg[1] - hN[1]) * pose
            ];
        }
        near = [
            S,
            [
                (S[0] + hN[0]) / 2,
                (S[1] + hN[1]) / 2 + 0.06 * HH
            ],
            hN
        ];
        far = [
            S,
            [
                (S[0] + hN[0]) / 2 - 4 * u,
                (S[1] + hN[1]) / 2 - 0.02 * HH
            ],
            [
                hN[0] - 6 * u,
                hN[1] - 0.08 * HH
            ]
        ];
    } else if (rifle) {
        near = [
            S,
            [
                S[0] - 4 * u,
                S[1] + 0.42 * HH
            ],
            B0
        ];
        far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0);
    } else {
        near = swingArm(rad(-30) * nearFwd);
        far = mode === "march" ? swingArm(rad(30) * nearFwd) : null;
    }
    if (far) {
        p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm);
        p.dot(far[2][0], far[2][1], 5.5 * u);
    }
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, ()=>{
        if (o.belt) p.band([
            [
                tcx - 0.65 * T.a,
                chin - 0.05 * HH
            ],
            [
                tcx + 0.75 * T.a,
                torsoBot - 0.1 * HH
            ]
        ], o.belt, 5.5 * u, 1.8 * u);
        if (o.sash) p.band([
            [
                tcx - 1.3 * T.a,
                torsoBot - 0.32 * HH
            ],
            [
                tcx + 1.3 * T.a,
                torsoBot - 0.32 * HH
            ]
        ], o.sash, 0.13 * HH, 1.8 * u);
        if (!o.dress) for(let i = 0; i < 3; i++){
            const y = chin + 0.16 * HH + i * 0.24 * HH;
            p.dot(tcx + 0.8 * T.a, y, 3 * u, INK);
            p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
        }
    });
    p.inkRing(tp, ow, thick);
    if (rifle) {
        p.band([
            B0,
            B1
        ], "#7a4b2a", 5 * u, 1.5 * u, "round");
        p.band([
            lerp2(B0, B1, 0.6),
            B1
        ], "#8d949c", 2.4 * u, 1.2 * u, "round");
    }
    p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol);
    p.dot(near[2][0], near[2][1], 5.5 * u);
    const hx = 300 + 4 * u;
    hatBehind(p, o, H, hx, hc, light, thick, ow, true);
    const hp = blobPts(hx, hc, H);
    p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
    p.inkRing(hp, ow, thick);
    hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
    const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
    faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout");
    p.rot = null;
};
export const swingKid = (p, o, kick, expr, light = DEF_LIGHT, blink = 0)=>{
    const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
    const seat = rope + 18, x0 = 150, x1 = 550;
    p.line([
        [
            350,
            20
        ],
        [
            x0 + 16,
            seat + 4
        ]
    ], "#a07a4c", 10);
    p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
    const g = p.g;
    g.save();
    g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
    g.scale(k, k);
    bodySide(new Pen(g), o, {
        expr,
        mode: "swing",
        pose: kick,
        light,
        seed: 5,
        blink
    });
    g.restore();
    p.line([
        [
            350,
            20
        ],
        [
            x1 - 16,
            seat + 4
        ]
    ], "#a07a4c", 10);
};
export const fxNote = (p, kind, col = "#1f2a44")=>{
    p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
    p.stroke([
        [
            110,
            190
        ],
        [
            110,
            40
        ]
    ], 14);
    if (kind === 0) p.poly([
        [
            110,
            40
        ],
        [
            170,
            70
        ],
        [
            170,
            110
        ],
        [
            110,
            82
        ]
    ], col, 8);
    else {
        p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
        p.stroke([
            [
                186,
                160
            ],
            [
                186,
                20
            ]
        ], 14);
        p.poly([
            [
                110,
                40
            ],
            [
                186,
                20
            ],
            [
                186,
                50
            ],
            [
                110,
                70
            ]
        ], col, 8);
    }
};
export const fxBurst = (p, t, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230)=>{
    const c = 250, e = 1 - (1 - t) ** 3;
    for(let i = 0; i < rays; i++){
        const a = rad(i * 360 / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
        p.poly([
            [
                c + r0 * 0.5 * Math.cos(a + 0.18),
                c + r0 * 0.5 * Math.sin(a + 0.18)
            ],
            [
                c + ra * Math.cos(a),
                c + ra * Math.sin(a)
            ],
            [
                c + r0 * 0.5 * Math.cos(a - 0.18),
                c + r0 * 0.5 * Math.sin(a - 0.18)
            ]
        ], col, Math.max(3, 8 * (1 - t)));
    }
    if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};
export const fxSplash = (p, t)=>{
    const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
    const blue = "#bfe8ff", deep = "#6cc0f0";
    if (rise > 0.02) {
        const pts = [];
        for(let i = 0; i < 19; i++){
            const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
            pts.push([
                c - 330 + 660 * i / 18,
                size - 120 - h
            ]);
        }
        p.poly([
            ...pts,
            [
                c + 330,
                size - 90
            ],
            [
                c - 330,
                size - 90
            ]
        ], blue, 10);
        p.ell(c, size - 100, 360, 46, deep, 10);
    }
    for(let i = 0; i < 8; i++){
        const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
        if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
    }
};
export const fxPuff = (p, t)=>{
    for(let i = 0; i < 5; i++){
        const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
        p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
    }
};
export const fxStars = (p, t)=>{
    for(let i = 0; i < 4; i++){
        const a = t * Math.PI * 2 + i * Math.PI / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts = [];
        for(let k = 0; k < 10; k++){
            const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90);
            pts.push([
                x + r * Math.cos(b),
                y + r * Math.sin(b)
            ]);
        }
        p.poly(pts, "#ffd84a", 6);
    }
};
export const fxCreak = (p, t)=>{
    const j = 6 * Math.sin(t * 40);
    for (const a of [
        -30,
        0,
        30
    ]){
        const b = rad(a - 90);
        p.stroke([
            [
                150 + 70 * Math.cos(b) + j,
                230 + 70 * Math.sin(b)
            ],
            [
                150 + 100 * Math.cos(b) + 10 + j,
                230 + 100 * Math.sin(b)
            ],
            [
                150 + 130 * Math.cos(b) + j,
                230 + 130 * Math.sin(b)
            ]
        ], 10);
    }
};
export const fxRing = (p, t)=>{
    const g = p.g;
    for(let k = 0; k < 3; k++){
        const u = t - k * 0.22;
        if (u <= 0 || u >= 1) continue;
        g.beginPath();
        g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
        g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa";
        g.lineWidth = 9 * (1 - u) + 3;
        g.stroke();
    }
};
export const fxSign = (p)=>{
    const g = p.g, RED = "#d42f2f";
    p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
    p.poly(rrect(14, 14, 686, 506, 40), null, 14);
    p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
    g.beginPath();
    g.moveTo(112, 470);
    g.quadraticCurveTo(350, 300, 588, 470);
    g.strokeStyle = INK;
    g.lineWidth = 16;
    g.lineCap = "round";
    g.stroke();
    for (const x of [
        88,
        612
    ])p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
    for (const x of [
        150,
        278,
        406,
        534
    ]){
        p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);
        p.stroke([
            [
                x - 8,
                210
            ],
            [
                x + 34,
                262
            ],
            [
                x + 46,
                338
            ]
        ], 15, INK);
        p.stroke([
            [
                x + 6,
                210
            ],
            [
                x - 12,
                274
            ],
            [
                x - 36,
                336
            ]
        ], 15, INK);
        p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);
        p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
    }
    for (const [a, b] of [
        [
            [
                96,
                70
            ],
            [
                604,
                452
            ]
        ],
        [
            [
                604,
                70
            ],
            [
                96,
                452
            ]
        ]
    ]){
        p.stroke([
            a,
            b
        ], 58, "#ffffff");
        p.stroke([
            a,
            b
        ], 42, RED);
    }
};
export const fxCloud = (p, seed)=>{
    const blobs = [
        [
            150,
            190,
            80
        ],
        [
            250,
            150,
            105
        ],
        [
            360,
            160,
            95
        ],
        [
            450,
            195,
            70
        ],
        [
            300,
            210,
            90
        ]
    ];
    for (const [x, y, r] of blobs)p.ell(x + seed * 37 % 20 - 10, y, r, r * 0.8, "#ffffff", 0);
    p.ell(300, 235, 230, 40, "#ffffff", 0);
};
export const fxShadow = (p, col)=>{
    const g = p.g;
    g.fillStyle = WHITE;
    g.fillRect(0, 0, 128, 256);
    g.save();
    g.filter = "blur(9px)";
    const lg = g.createLinearGradient(0, 205, 0, 22);
    lg.addColorStop(0, mix(col, WHITE, 0.08));
    lg.addColorStop(0.55, mix(col, WHITE, 0.3));
    lg.addColorStop(1, mix(col, WHITE, 0.85));
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(40, 205);
    g.bezierCurveTo(36, 120, 46, 50, 64, 30);
    g.bezierCurveTo(82, 50, 92, 120, 88, 205);
    g.closePath();
    g.fill();
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
};
export const fxContact = (p, col)=>{
    const g = p.g;
    g.fillStyle = WHITE;
    g.fillRect(0, 0, 128, 128);
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [r, k] of [
        [
            0,
            0
        ],
        [
            0.32,
            0.02
        ],
        [
            0.5,
            0.22
        ],
        [
            0.66,
            0.58
        ],
        [
            0.82,
            0.88
        ],
        [
            1,
            1
        ]
    ])gr.addColorStop(r, mix(col, WHITE, k));
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
};
export const fxPlank = (p)=>{
    p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
    p.line([
        [
            40,
            46
        ],
        [
            150,
            44
        ],
        [
            270,
            50
        ]
    ], "#7d5234", 4);
    p.line([
        [
            60,
            62
        ],
        [
            200,
            64
        ],
        [
            284,
            60
        ]
    ], "#7d5234", 4);
    p.dot(36, 54, 5, INK);
    p.dot(284, 54, 5, INK);
};
export const fxDrum = (p)=>{
    p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
    p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
    p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
    p.line([
        [
            52,
            88
        ],
        [
            82,
            172
        ],
        [
            112,
            88
        ],
        [
            142,
            172
        ],
        [
            172,
            88
        ],
        [
            202,
            172
        ]
    ], INK, 6);
    p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};
export const fxBlob = (p, col)=>{
    const g = p.g;
    g.fillStyle = WHITE;
    g.fillRect(0, 0, 128, 128);
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [r, k] of [
        [
            0,
            0
        ],
        [
            0.5,
            0.04
        ],
        [
            0.64,
            0.18
        ],
        [
            0.76,
            0.42
        ],
        [
            0.87,
            0.72
        ],
        [
            0.95,
            0.92
        ],
        [
            1,
            1
        ]
    ])gr.addColorStop(r, mix(col, WHITE, k));
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
};
FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };

// ---------------- Roman-era cast (our own designs), built on the Pen / blob / face helpers above ----------------
const STEEL = "#aeb6bf", BRASS = "#d9a845", LEATHER = "#7a4a2a";
export const OUTFITS = {
  legion: { tunic: "#b8322f", cape: "#8f2228", skin: SKIN, helmet: true, armor: true, spear: true, shield: true },
  old: { tunic: "#9c4a3c", cape: "#6e3330", skin: "#f3d6bb", helmet: "old", armor: true, spear: true, shield: false, beard: "#f4f1ea", brows: "#f4f1ea" },
  toga: { tunic: "#f1ead8", skin: "#f5c9a0", toga: "#6b3c8f", hair: "#3b2a20", stout: true },
  civA: { tunic: "#4f7fb8", skin: "#f5c9a0", hair: "#5a3b2a" },
  civB: { tunic: "#d9a441", skin: SKIN, hair: "#2b211c", dress: "#c25a7a" },
  civC: { tunic: "#5d8a3a", skin: "#c99067", hair: "#1e1714", stout: true },
  workA: { tunic: "#8a5d3b", skin: "#f5c9a0", cap: "#c2733a", apron: "#d8c9a6" },
  workB: { tunic: "#3f6a6f", skin: "#ecd0b6", cap: "#5b4a8a", moustache: "#4a3020" },
};

/** galea: iron bowl, brass brow band, cheek guards, transverse red crest */
const galea = (p, H, cx, hc, light, thick, ow, old, u) => {
  const crest = old ? "#8d4b3f" : "#d2372f", bowl = old ? "#8f8a7e" : STEEL;
  // crest (behind the bowl top)
  const cy0 = hc - H.b * 0.98;
  const cr = ellPts(cx, cy0, 0.66 * 2 * H.a, 0.42 * 2 * H.b, 180, 360, 0, 40);
  cr.push([cx + 0.66 * 2 * H.a * 0.98, cy0 + 4 * u], [cx - 0.66 * 2 * H.a * 0.98, cy0 + 4 * u]);
  const crP = [...ellPts(cx, cy0 + 2 * u, 0.62 * 2 * H.a, 0.36 * 2 * H.b, 180, 360, 0, 40)];
  p.shadedFill(crP, crest, mul(crest, [0.7, 0.62, 0.7]), light, 0.62 * 2 * H.a, 0.3);
  p.clip(crP, () => { for (let i = -9; i <= 9; i++) p.stroke([[cx + i * 7.4 * u, cy0], [cx + i * 9.4 * u, cy0 - 0.62 * H.b * Math.cos(i / 11)]], 1.4 * u, mul(crest, [0.62, 0.55, 0.62])); });
  if (old) p.clip(crP, () => { for (let i = 0; i < 6; i++) p.ell(cx + (i - 3) * 22 * u, cy0 - 18 * u - (i % 2) * 10 * u, 9 * u, 5 * u, "#6f6a5e", 0); });
  p.inkRing(crP, ow * 0.85, thick);
  p.poly(rrect(cx - 10 * u, cy0 - 6 * u, cx + 10 * u, cy0 + 6 * u, 3 * u), BRASS, 2 * u);
  // bowl: upper head cap
  const bandY = hc - H.b * 0.42;
  const bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  p.shadedFill(bp, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => {
    p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 4 * u, "#ffffff55");
    if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (3 + (i % 3) * 2) * u, (2 + (i % 2)) * u, "#8a4b22", 0);
  });
  p.inkRing(bp, ow * 0.9, thick);
  p.band([[cx - H.a * 1.04, bandY], [cx + H.a * 1.04, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
  for (const s of [-1, 1]) p.dot(cx + s * 0.55 * H.a, bandY, 2.2 * u, "#fff3c4");
};
const cheeks = (p, H, cx, hc, light, ow, old, u) => {
  const bowl = old ? "#8f8a7e" : STEEL;
  for (const s of [-1, 1]) {
    const x0 = cx + s * 0.78 * H.a, x1 = cx + s * 1.07 * H.a, y0 = hc - H.b * 0.42, y1 = hc + H.b * 0.48;
    const pts = [[x0, y0], [x1, y0], [x1 - s * 0.04 * H.a, y1 - 0.1 * H.b], [x0 + s * 0.06 * H.a, y1], [x0 - s * 0.05 * H.a, (y0 + y1) / 2]];
    p.shadedFill(pts, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, 0.2 * H.a, 0.3);
    p.poly(pts, null, ow * 0.8);
    p.dot((x0 + x1) / 2, (y0 + y1) / 2 - 0.05 * H.b, 2.2 * u, BRASS);
  }
};
const cobweb = (p, cx, cy, r, u) => {
  const g = p.g; g.save(); g.globalAlpha = 0.8;
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); p.stroke([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], 1.1 * u, "#f2f2f2"); }
  for (let k = 1; k <= 4; k++) { const rr = r * k / 4.3, pts = []; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } p.stroke(pts, 1 * u, "#f2f2f2"); }
  g.restore();
};

/** front-facing Roman-era character. opts: expr, blink, look, facing, seed, L/R arm poses, tilt, headTilt, bob, nohelmet, light */
export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = O.spear ? "spear" : "hang", tilt = 0, headTilt = 0,
    bob = 0, nohelmet = false, light = rad(-120), web = false, step = 0 } = opts;
  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = headBlob(seed, 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.08, legsL = 1.38, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = mix(O.tunic, INK, 0.62), armCol = mix(O.tunic, INK, 0.5);
  const helmet = !!O.helmet && !nohelmet, old = O.helmet === "old";
  p.rot = null;
  // ---- cape behind everything ----
  if (O.cape) {
    const cp = [[cx - 0.48 * W, chin + 0.08 * HH], [cx + 0.48 * W, chin + 0.08 * HH], [cx + 0.62 * W, sole - 0.55 * HH], [cx + 0.2 * W, sole - 0.45 * HH], [cx - 0.2 * W, sole - 0.5 * HH], [cx - 0.62 * W, sole - 0.55 * HH]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
  }
  // ---- legs ----
  const dress = !!O.dress;
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 30 * (step ? 1 : 0);
    const hx = cx + side * 16 * u, fx = cx + side * 22 * u, fy = sole - 4 * u - up;
    p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 5.8 * u, legCol);
    const sandal = O.helmet ? LEATHER : "#5a3b2a";
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u, sandal);
    if (O.helmet) for (let k = 1; k <= 3; k++) p.stroke([[fx - 4 * u, fy - k * 0.07 * HH], [fx + 4 * u, fy - k * 0.07 * HH - 2 * u]], 2 * u, LEATHER);
  }
  // ---- upper body ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "spear": return { pts: [s, [X(6), s[1] + 0.42 * HH], [X(10), s[1] + 0.2 * HH]], front: false };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]], front: false, finger: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.75 * HH]], front: false };
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]], front: false };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "temple": return { pts: [s, [X(26), s[1] + 0.05 * HH], [cx + side * (H.a + 16 * u), hc - 0.1 * HH]], front: false, swirl: true };
      case "lift": return { pts: [s, [X(20), s[1] - 0.25 * HH], [X(4), s[1] - 0.82 * HH]], front: false };
      case "shield": return { pts: [s, [X(4), s[1] + 0.4 * HH], [tcx + side * 0.6 * T.a, torsoBot - 0.1 * HH]], front: true };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      case "reach": { const lf = (opts.lift || 0) * 0.62 * HH; return { pts: [s, [X(42), s[1] - 0.12 * HH - lf * 0.6], [X(82), s[1] - 0.5 * HH - lf]], front: false }; }
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "thumb": return { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], front: false, thumb: true };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const drawArm = (a) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
    const [hx, hy] = a.pts[2];
    p.dot(hx, hy, 5.5 * u);
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u); }
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 6 * u, hy - 12 * u]], 2.6 * u);
  };
  // spear behind
  if (O.spear && R === "spear") {
    const [hx, hy] = arms[1].pts[2], s0 = [hx + 2 * u, sole - 2 * u], s1 = [hx - 3 * u, 70];
    p.band([s0, s1], old ? "#6d5236" : "#8a5a34", 4.2 * u, 1.4 * u, "round");
    const tip = [[s1[0] - 7 * u, s1[1] + 6 * u], [s1[0], s1[1] - 34 * u], [s1[0] + 7 * u, s1[1] + 6 * u], [s1[0], s1[1] + 14 * u]];
    p.poly(tip, old ? "#8b7c6a" : "#c9cfd6", 2 * u);
    if (web) cobweb(p, s1[0] - 2 * u, s1[1] + 60 * u, 70 * u, u);
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso
  if (dress) {
    const D = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(cx, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, O.dress, mul(O.dress, SH_CLOTH), light); p.inkRing(dp, ow, thick);
  }
  // skirt / pteruges below the torso
  if (!dress) {
    const sk = [[tcx - 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 1.0 * T.a, torsoBot + 0.3 * HH], [tcx - 1.0 * T.a, torsoBot + 0.3 * HH]];
    p.gradFill(sk, O.tunic, mul(O.tunic, SH_CLOTH), light); p.poly(sk, null, ow * 0.8);
    if (O.armor) for (let i = -3; i <= 3; i++) { const x = tcx + i * 0.27 * T.a, st = [[x - 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot + 0.22 * HH], [x - 9 * u, torsoBot + 0.22 * HH]]; p.poly(st, old ? "#5e4632" : LEATHER, 1.6 * u); }
  }
  p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light);
  p.clip(tp, () => {
    if (O.armor) {
      const top = chin - 0.1 * HH, bot = torsoBot - 0.25 * HH, n = 5;
      for (let i = 0; i < n; i++) {
        const y0 = top + (bot - top) * i / n, y1 = top + (bot - top) * (i + 1) / n;
        const c = old ? (i % 2 ? "#8d8679" : "#9a9384") : (i % 2 ? "#a7b0ba" : "#bcc4cc");
        p.poly([[tcx - 1.5 * T.a, y0], [tcx + 1.5 * T.a, y0 + 3 * u], [tcx + 1.5 * T.a, y1 + 3 * u], [tcx - 1.5 * T.a, y1]], c, 1.8 * u);
      }
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.2 * HH], [tcx + 1.4 * T.a, torsoBot - 0.2 * HH]], LEATHER, 0.08 * HH, 1.5 * u);
      for (let i = -2; i <= 2; i++) p.dot(tcx + i * 0.3 * T.a, torsoBot - 0.2 * HH, 2.4 * u, BRASS);
      if (old) for (let i = 0; i < 5; i++) p.ell(tcx + Math.sin(i * 1.7) * 0.7 * T.a, top + (bot - top) * ((i * 0.31) % 1), 6 * u, 3 * u, "#8a4b22", 0);
    } else {
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.24 * HH], [tcx + 1.4 * T.a, torsoBot - 0.24 * HH]], O.apron ? "#5a3b2a" : "#e2c27a", 0.05 * HH, 1.2 * u);
      if (O.toga) p.band([[tcx - 1.0 * T.a, chin - 0.1 * HH], [tcx + 1.1 * T.a, torsoBot - 0.1 * HH]], O.toga, 0.16 * HH, 1.6 * u);
      if (O.apron) p.poly([[tcx - 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.6 * T.a, torsoBot + 0.2 * HH], [tcx - 0.6 * T.a, torsoBot + 0.2 * HH]], O.apron, 1.6 * u);
      p.stroke([[tcx - 0.2 * T.a, chin + 0.02 * HH], [tcx, chin + 0.16 * HH], [tcx + 0.2 * T.a, chin + 0.02 * HH]], 2 * u);
    }
  });
  p.inkRing(tp, ow, thick);
  if (O.armor) for (const s of [-1, 1]) { // shoulder plates
    const sp = ellPts(tcx + s * 0.72 * T.a, chin + 0.1 * HH, 0.42 * T.a, 0.13 * HH, 180, 360, s * 8, 20);
    p.poly(sp, old ? "#9a9384" : "#c5ccd3", 1.8 * u);
  }
  if (O.moss) {/* reserved */}
  for (const a of arms) if (a.front) drawArm(a);
  // shield in front, held by the left hand
  if (O.shield && L === "shield") {
    const sx = tcx - 0.55 * T.a, sy = torsoBot + 0.05 * HH, sw = 0.36 * W, sh = 0.78 * HH;
    const sp = rrect(sx - sw, sy - sh, sx + sw, sy + sh, 8 * u);
    p.gradFill(sp, "#c0302c", "#7d1d22", light);
    p.clip(sp, () => {
      p.band([[sx - sw, sy], [sx + sw, sy]], BRASS, 6 * u, 1.2 * u);
      p.band([[sx, sy - sh], [sx, sy + sh]], BRASS, 6 * u, 1.2 * u);
      for (const s of [-1, 1]) { p.stroke([[sx + s * 12 * u, sy - 14 * u], [sx + s * 34 * u, sy - 46 * u], [sx + s * 22 * u, sy - 44 * u], [sx + s * 46 * u, sy - 74 * u]], 3.5 * u, BRASS); p.stroke([[sx + s * 12 * u, sy + 14 * u], [sx + s * 34 * u, sy + 46 * u], [sx + s * 22 * u, sy + 44 * u], [sx + s * 46 * u, sy + 74 * u]], 3.5 * u, BRASS); }
      p.stroke(ellPts(sx - sw * 0.5, sy - sh * 0.7, sw * 0.3, sh * 0.1, 200, 320, 0, 10), 3 * u, "#ffffff44");
    });
    p.ell(sx, sy, 13 * u, 13 * u, "#e6c068", 2.2 * u);
    p.inkRing(sp, ow, thick);
  }
  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  if (helmet) galea(p, H, cx, hc, light, thick, ow, old, u);
  const hp = blobPts(cx, hc, H);
  if (O.hair && !helmet) { const hb = blobPts(cx, hc - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); }
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (helmet) {
    const bandY = hc - H.b * 0.42, bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
    p.shadedFill(bp, old ? "#8f8a7e" : STEEL, mul(old ? "#8f8a7e" : STEEL, [0.62, 0.64, 0.72]), light, H.a, 0.4);
    p.clip(bp, () => { p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 5 * u, "#ffffff66");
      if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
    p.poly(bp, null, ow * 0.9);
    p.band([[cx - H.a * 1.05, bandY], [cx + H.a * 1.05, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
    p.poly(rrect(cx - 4 * u, bandY - 0.55 * H.b, cx + 4 * u, bandY - 3 * u, 2 * u), old ? "#a88a4a" : BRASS, 1.5 * u);
    cheeks(p, H, cx, hc, light, ow, old, u);
  } else if (O.cap) hatOn(p, { hat: "cap", cap: O.cap, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.hair) hatOn(p, { hat: "hair", hair: O.hair, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.helmet && nohelmet) { // bald old head with white side tufts
    for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a, hc - 0.1 * H.b, 0.22 * H.a, 0.3 * H.b, "#f4f1ea", 3 * u);
  }
  if (O.beard) {
    const bd = blobPts(cx + 6 * u * facing, hc + 0.85 * H.b, { a: 0.62 * H.a, b: 0.75 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
    p.clip(bd, () => { for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 9 * u, hc + 0.45 * H.b], [cx + i * 7 * u, hc + 1.35 * H.b]], 1.2 * u, "#c9c4bb"); });
    p.inkRing(bd, ow * 0.8, thick);
  }
  faceFront(p, cx, hc, W, expr, facing, look, lid, helmet, skin, O.beard ? O.beard : O.moustache, !!O.stout);
  if (O.brows) for (const s of [-1, 1]) p.ell(cx + 7 * u * facing + s * 14 * u, hc - 20 * u, 11 * u, 5 * u, O.brows, 2 * u);
  if (O.beard) { // re-draw the mouth over the beard for open mouths
    if (expr === "shock" || expr === "snore") p.ell(cx + 8 * u * facing, hc + 22 * u, 6 * u, 7 * u, "#5a1e28", 2 * u);
  }
  p.rot = null;
  if (arms.some((a) => a.swirl)) { // cuckoo swirl next to the temple
    const a = arms.find((x) => x.swirl), [hx, hy] = a.pts[2], ph = opts.swirl || 0, pts = [];
    for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 4 + ph, r = (4 + i * 0.7) * u; pts.push([hx + Math.cos(t) * r, hy - 40 * u + Math.sin(t) * r]); }
    p.stroke(pts, 3 * u, "#ffffff"); p.stroke(pts, 1.4 * u, INK);
  }
};

/** loose helmet prop card (lifted off the old soldier) */
export const helmetCard = (p) => {
  const H = headBlob(3, 118, 0), u = 2 * H.a / 100, hc = 560, light = rad(-120), thick = thickAngle(light), ow = 5 * u;
  galea(p, H, 300, hc, light, thick, ow, true, u);
  const bandY = hc - H.b * 0.42, bp = ellPts(300, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  // dark inside visible from below
  p.ell(300, bandY, H.a * 1.05, 0.12 * H.b, "#2a221e", 0);
  p.shadedFill(bp, "#8f8a7e", mul("#8f8a7e", [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => { for (let i = 0; i < 9; i++) p.ell(300 + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
  p.poly(bp, null, ow * 0.9);
  p.band([[300 - H.a * 1.05, bandY], [300 + H.a * 1.05, bandY]], "#a88a4a", 7 * u, 1.8 * u, "round");
  cheeks(p, H, 300, hc, light, ow, true, u);
};

/** ZZZ for the sleeping guard */
export const fxZ = (p, t) => {
  const g = p.g; g.save(); g.font = "900 120px Arial Black, Arial"; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1, x = 220 + i * 70 + Math.sin(k * 6) * 20, y = 700 - k * 500, s = 0.5 + k * 0.7;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - k) * 2.5);
    g.lineWidth = 16; g.strokeStyle = INK; g.strokeText("Z", 0, 0); g.fillStyle = "#ffffff"; g.fillText("Z", 0, 0); g.restore();
  }
  g.restore();
};
/** falling leaf */
export const fxLeaf = (p, col) => { p.poly([[300, 380], [420, 470], [300, 620], [180, 470]], col, 14); p.stroke([[300, 400], [300, 600]], 8); };
/** dust cloud puff (k 0..1 growth) */
export const fxDust = (p, k, col = "#e8dcc4") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxDrip = (p) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
export const fxWood = (p, seed) => { p.poly([[200, 420], [400, 400], [420, 560], [230, 600]], "#5b3d22", 14); p.stroke([[240, 450], [380, 440]], 6, "#3a2614"); p.ell(330, 520, 26, 18, "#4d7a32", 0); };

export const headCenter = (seed = 3) => { const H = headBlob(seed, 118, 0), HH = 2 * H.b; return 975 - 1.38 * HH - 1.08 * HH - H.b; };

// ================= Indonesian cast, hand props and 2D effect cards (own designs) =================
// Appended after toonbase.js and roman.js in one module scope, so it uses their helpers directly.
// Rebuild after editing:  cat web/toonbase.js web/roman.js web/indo.js > web/toon.js
FACE.sad = { eye: ["lid", "lid"], brow: [-4, 3], mouth: "frown" };
FACE.sigh = { eye: ["dash", "dash"], brow: [-3, 2], mouth: "frown" };
FACE.think = { eye: ["dot", "dot"], brow: [-4, 0], mouth: "dash" };
FACE.firm = { eye: ["dot", "dot"], brow: [3, -2], mouth: "smirk" };
FACE.sly = { eye: ["lid", "lid"], brow: [3, -3], mouth: "smirk" };
FACE.amazed = { eye: ["shock", "shock"], brow: [-7, -6], mouth: "grin" };
FACE.cry = { eye: ["squeeze", "squeeze"], brow: [-4, 3], mouth: "O" };
FACE.worry = { eye: ["dot", "dot"], brow: [-4, 3], mouth: "wave" };
FACE.ooh = { eye: ["dot", "dot"], brow: [-4, -4], mouth: "o" };

const INDO = (() => {
  const SK = "#e2ad7e", SK2 = "#cf9565", SK3 = "#ecc097", HAIR = "#211c20", GREY = "#b9b6b2", MOU = "#211c20";
  const FONT = (px, w = 900) => `${w} ${px}px Inter, 'DejaVu Sans', sans-serif`;
  const lerpN = (a, b, t) => a + (b - a) * t;
  const tf = (pts, ox, oy, a = 0, fl = 1, k = 1) => pts.map(([x, y]) => { const X = x * fl * k, Y = y * k, c = Math.cos(a * fl), s = Math.sin(a * fl); return [ox + X * c - Y * s, oy + X * s + Y * c]; });

  const PEOPLE = {
    // the hero at each age: same head (seed 5), same hair, always a white-ish shirt
    presiden: { seed: 5, face: "stencil", shirt: "#f6f5f0", pants: "#23242c", shoes: "#15151a", hair: HAIR, peci: true, collar: "#ffffff", buttons: "#c4c4cc", armMix: 0.3 },
    tukang: { seed: 5, face: "stencil", shirt: "#efeadc", pants: "#3b4150", shoes: "#4a3424", hair: HAIR, apron: "#c79f62", collar: "#ffffff", armMix: 0.32 },
    kecil: { seed: 5, build: "kid", shirt: "#f0e6c2", shorts: "#7b5b3d", barefoot: true, hair: HAIR, armMix: 0.36 },
    murid: { seed: 5, build: "kid", shirt: "#f6f5f0", shorts: "#34456b", shoes: "#2a2a30", hair: HAIR, collar: "#ffffff", bag: "#8a5a34", armMix: 0.3 },
    remaja: { seed: 5, build: "teen", shirt: "#efe9d6", shorts: "#4d5670", barefoot: true, hair: HAIR, collar: "#ffffff", armMix: 0.32 },
    mahasiswa: { seed: 5, face: "stencil", shirt: "#f1ecdc", pants: "#4b5273", flare: true, shoes: "#2a2a30", hair: HAIR, collar: "#ffffff", pocket: true, armMix: 0.32 },
    wisudawan: { seed: 5, face: "stencil", shirt: "#24232c", gown: "#24232c", stole: "#d9b548", toga: true, shoes: "#15151a", hair: HAIR, armMix: 0.25 },
    rimbawan: { seed: 5, face: "stencil", shirt: "#e9e2c8", pants: "#5d573c", shoes: "#3a2a20", hair: HAIR, collar: "#f6f1de", pocket: true, armMix: 0.34 },
    rimbawanHelm: { seed: 5, face: "stencil", shirt: "#e9e2c8", pants: "#5d573c", shoes: "#3a2a20", hair: HAIR, helm: "#f2c230", collar: "#f6f1de", pocket: true, armMix: 0.34 },
    pemuda: { seed: 5, face: "stencil", shirt: "#f1ecdc", pants: "#4b5273", shoes: "#2a2a30", hair: HAIR, collar: "#ffffff", armMix: 0.32 },
    // family
    ayah: { seed: 11, shirt: "#8b6b4b", lurik: "#5e4630", sarong: "#3f6860", sarongLine: "#d8cfa0", barefoot: true, hair: HAIR, peci: true, moustache: MOU, skin: SK2 },
    ibu: { seed: 12, shirt: "#b84f6c", kebaya: "#f3e6c4", jarik: "#6a4a2c", jarikLine: "#c9a060", barefoot: true, hair: HAIR, hairStyle: "bun", skin: SK3, blush: true },
    adik1: { seed: 21, build: "kid", shirt: "#e9879b", dress: "#e9879b", hair: HAIR, hairStyle: "pig", barefoot: true, blush: true, skin: SK3 },
    adik2: { seed: 22, build: "tot", shirt: "#efc65a", dress: "#efc65a", hair: HAIR, hairStyle: "bob", barefoot: true, blush: true },
    adik3: { seed: 23, build: "tot", shirt: "#8cc7a2", dress: "#8cc7a2", hair: HAIR, hairStyle: "tuft", barefoot: true, blush: true, skin: SK3 },
    // everyone else
    petugas: { seed: 31, build: "stout", shirt: "#b5a36c", pants: "#8f8052", shoes: "#1c1c20", cap: "#857745", moustache: MOU, belt: "#3a2a20", pocket: true, skin: SK2 },
    pembeli: { seed: 32, shirt: "#6f9b70", sarong: "#7a4f3a", sarongLine: "#e2c58a", barefoot: true, caping: true, hair: HAIR, skin: SK2 },
    ibuPasar: { seed: 33, build: "stout", shirt: "#3f8b8b", kebaya: "#f3e6c4", jarik: "#5a3f2a", jarikLine: "#c9a060", barefoot: true, hair: HAIR, hairStyle: "bun", skin: SK },
    penjual: { seed: 34, shirt: "#f1efe8", pants: "#5a4a3a", shoes: "#3a2a20", caping: true, hair: HAIR, moustache: MOU, skin: SK2, armMix: 0.3 },
    teman1: { seed: 35, build: "kid", shirt: "#f6f5f0", shorts: "#34456b", shoes: "#2a2a30", hair: HAIR, collar: "#ffffff", armMix: 0.3, skin: SK2 },
    teman2: { seed: 36, build: "kid", shirt: "#f6f5f0", skirt: "#34456b", shoes: "#2a2a30", hair: HAIR, hairStyle: "pig", collar: "#ffffff", armMix: 0.3, blush: true, skin: SK3 },
    mhs1: { seed: 41, shirt: "#c9685a", pants: "#3f4660", flare: true, shoes: "#2a2a30", hair: HAIR, hairStyle: "long", collar: "#e08c7e", skin: SK3, blush: true },
    mhs2: { seed: 42, shirt: "#7ea4c7", pants: "#5a4a3a", flare: true, shoes: "#2a2a30", hair: HAIR, glasses: true, collar: "#a3c0dc", skin: SK2 },
    pekerja1: { seed: 51, shirt: "#d9823a", pants: "#4f5568", shoes: "#3a2a20", helm: "#f2c230", hair: HAIR, skin: SK2 },
    pekerja2: { seed: 52, build: "stout", shirt: "#7c8f5a", pants: "#4a4a3a", shoes: "#3a2a20", helm: "#f2c230", hair: HAIR, moustache: MOU, skin: SK },
    paman: { seed: 61, build: "stout", shirt: "#8c5a2b", batik: "#e0b062", pants: "#2f2f38", shoes: "#1c1c20", peci: true, hair: HAIR, moustache: MOU, collar: "#a8713a", skin: SK2 },
    tukang2: { seed: 62, shirt: "#f1efe8", pants: "#5d6a52", shoes: "#3a2a20", cap: "#b4563c", hair: HAIR, armMix: 0.3, skin: SK2 },
    tukang3: { seed: 63, build: "stout", shirt: "#5f7f9f", pants: "#4a3f36", shoes: "#3a2a20", hair: GREY, moustache: GREY, apron: "#b9925a", skin: SK },
    pembeliKota: { seed: 64, shirt: "#e9eef2", pants: "#6a6f7a", shoes: "#1c1c20", hair: HAIR, glasses: true, tie: "#b23a48", collar: "#ffffff", armMix: 0.3, skin: SK3 },
    istri: { seed: 71, shirt: "#e79ab0", skirt: "#7b4b6c", shoes: "#5a3040", hair: HAIR, hairStyle: "bob", collar: "#f6c6d3", blush: true, skin: SK3 },
    pengusaha: { seed: 5, face: "stencil", shirt: "#8c5a2b", batik: "#e0b062", pants: "#2f2f38", shoes: "#1c1c20", hair: HAIR, collar: "#a8713a", armMix: 0.3 },
    walikota: { seed: 5, face: "stencil", shirt: "#f6f5f0", pants: "#23242c", shoes: "#15151a", hair: HAIR, peci: true, collar: "#ffffff", buttons: "#c4c4cc", armMix: 0.3 },
    rudy: { seed: 96, build: "stout", shirt: "#f6f5f0", pants: "#23242c", shoes: "#15151a", hair: HAIR, peci: true, moustache: MOU, collar: "#ffffff", buttons: "#c4c4cc", armMix: 0.3, skin: SK2 },
    bernard: { seed: 91, shirt: "#3f6fa6", pants: "#c9b48a", shoes: "#5a3a24", hair: "#8a6440", beret: "#2b2d3a", collar: "#5f8fc4", armMix: 0.3, skin: "#f3d2b8", blush: true },
    penipu: { seed: 81, shirt: "#59406e", pants: "#2b2a33", shoes: "#15151a", fedora: "#2f2a37", shades: true, moustache: MOU, collar: "#e9e2d0", tie: "#d9b548", skin: SK },
    // Part 4: Jakarta
    cagub: { seed: 5, face: "stencil", shirt: "#cf3d34", plaid: ["#22306c", "#fbf7ee"], pants: "#23242c", shoes: "#15151a", hair: HAIR, collar: "#b9302a", armMix: 0.3 },
    gubernur: { seed: 5, face: "stencil", shirt: "#fbfaf5", pants: "#eceae2", legMix: 0.16, shoes: "#15151a", hair: HAIR, peci: true, collar: "#ffffff", buttons: "#e2be55", epaulet: "#e2be55", pin: true, armMix: 0.16 },
    gubKerja: { seed: 5, face: "stencil", shirt: "#f6f5f0", pants: "#23242c", shoes: "#15151a", hair: HAIR, collar: "#ffffff", buttons: "#c4c4cc", armMix: 0.3 },
    ahok: { seed: 97, shirt: "#f6f5f0", pants: "#2b2d3a", shoes: "#15151a", hair: HAIR, glasses: true, collar: "#ffffff", buttons: "#c4c4cc", armMix: 0.3, skin: SK3 },
    ahokKotak: { seed: 97, shirt: "#cf3d34", plaid: ["#22306c", "#fbf7ee"], pants: "#2b2d3a", shoes: "#15151a", hair: HAIR, glasses: true, collar: "#b9302a", armMix: 0.3, skin: SK3 },
    ahokWagub: { seed: 97, shirt: "#fbfaf5", pants: "#eceae2", legMix: 0.16, shoes: "#15151a", hair: HAIR, peci: true, glasses: true, collar: "#ffffff", buttons: "#e2be55", epaulet: "#e2be55", pin: true, armMix: 0.16, skin: SK3 },
    foke: { seed: 98, build: "stout", shirt: "#fbfaf5", pants: "#eceae2", legMix: 0.16, shoes: "#15151a", hair: HAIR, peci: true, moustache: MOU, collar: "#ffffff", buttons: "#e2be55", epaulet: "#e2be55", pin: true, armMix: 0.16, skin: SK2 },
    smk1: { seed: 44, build: "teen", shirt: "#f6f5f0", pants: "#868d98", shoes: "#2a2a30", hair: HAIR, collar: "#ffffff", pocket: true, armMix: 0.3, skin: SK2 },
    smk2: { seed: 45, build: "teen", shirt: "#3f6fa6", pants: "#35608f", shoes: "#2a2a30", hair: HAIR, cap: "#35608f", collar: "#5f8fc4", pocket: true, skin: SK },
    smk3: { seed: 46, build: "teen", shirt: "#f6f5f0", skirt: "#868d98", shoes: "#2a2a30", hair: HAIR, hairStyle: "bob", collar: "#ffffff", armMix: 0.3, blush: true, skin: SK3 },
    wartawan1: { seed: 47, shirt: "#6f7f58", pants: "#3a3f4a", shoes: "#2a2a30", hair: HAIR, cap: "#3a3f4a", collar: "#8a9a70", pocket: true, skin: SK2 },
    wartawan2: { seed: 48, shirt: "#8a4f7a", pants: "#2f2f38", shoes: "#2a2a30", hair: HAIR, hairStyle: "bob", glasses: true, collar: "#a76a96", skin: SK3, blush: true },
    dokter: { seed: 49, shirt: "#fbfaf5", pants: "#3f4660", shoes: "#2a2a30", hair: HAIR, hairStyle: "bun", collar: "#ffffff", stetho: true, armMix: 0.16, skin: SK3, blush: true },
    mayor1: { seed: 92, shirt: "#2f3a55", pants: "#2f3a55", shoes: "#15151a", hair: "#c9c2b0", tie: "#b23a48", collar: "#ffffff", armMix: 0.3, skin: "#f3d2b8" },
    mayor2: { seed: 93, shirt: "#7a3f5a", skirt: "#5a2f44", shoes: "#3a2030", hair: "#b9783a", hairStyle: "bob", collar: "#f6e6ec", armMix: 0.3, skin: "#f3d2b8", blush: true },
    warga1: { seed: 94, shirt: "#e9a13b", pants: "#4f5568", shoes: "#3a2a20", hair: HAIR, collar: "#f0b860", skin: SK2 },
    warga2: { seed: 95, shirt: "#5f9f8f", skirt: "#3f5560", shoes: "#3a2a20", hair: "#7a4f86", hijab: "#7a4f86", skin: SK3, blush: true },
    warga3: { seed: 99, build: "stout", shirt: "#4f6f9f", pants: "#3a3a44", shoes: "#2a2a30", hair: GREY, moustache: GREY, collar: "#6f8fbf", skin: SK },
    ibuKjs: { seed: 100, shirt: "#e79ab0", skirt: "#6a4a6c", shoes: "#5a3040", hair: "#2f6b6b", hijab: "#2f6b6b", skin: SK, blush: true },
    anakSD: { seed: 101, build: "kid", shirt: "#f6f5f0", shorts: "#b8322e", shoes: "#2a2a30", hair: HAIR, collar: "#ffffff", bag: "#3f6fa6", armMix: 0.3, skin: SK2 },
    // Part 5: the 2014 election
    presJas: { seed: 5, face: "stencil", shirt: "#272830", jas: "#fbfaf5", pants: "#23242c", shoes: "#15151a", hair: HAIR, peci: true, collar: "#3b3c48", tie: "#c9302c", armMix: 0.12 },
    jk: { seed: 103, shirt: "#f6f5f0", pants: "#2b2d3a", shoes: "#15151a", hair: "#55525a", moustache: "#3d3a40", collar: "#ffffff", buttons: "#c4c4cc", armMix: 0.3, skin: SK2 },
    jkJas: { seed: 103, shirt: "#272830", jas: "#fbfaf5", pants: "#23242c", shoes: "#15151a", hair: "#55525a", moustache: "#3d3a40", peci: true, collar: "#3b3c48", tie: "#2f4fa0", armMix: 0.12, skin: SK2 },
    prabowo: { seed: 104, build: "stout", shirt: "#fbfaf5", pants: "#d6ccb0", legMix: 0.2, shoes: "#3a2a20", hair: HAIR, peci: true, collar: "#ffffff", buttons: "#c4c4cc", pocket: true, armMix: 0.2, skin: SK },
    hatta: { seed: 105, shirt: "#fbfaf5", pants: "#23242c", shoes: "#15151a", hair: "#e6e4de", collar: "#ffffff", buttons: "#c4c4cc", armMix: 0.2, skin: SK3 },
    kusir: { seed: 106, shirt: "#6f4a2c", lurik: "#4a3020", pants: "#2f2f38", shoes: "#1c1c20", hair: HAIR, blangkon: "#5a3f2a", moustache: MOU, skin: SK2 },
    kpps: { seed: 107, shirt: "#8c5a2b", batik: "#e0b062", skirt: "#3a3a44", shoes: "#2a2a30", hair: "#2f4a7a", hijab: "#2f4a7a", skin: SK3, blush: true },
    politisi: { seed: 108, build: "stout", shirt: "#2f3a55", jas: "#fbfaf5", pants: "#2f3a55", shoes: "#15151a", hair: GREY, glasses: true, collar: "#44506e", tie: "#d9b548", armMix: 0.2, skin: SK },
    jenderal: { seed: 109, build: "stout", shirt: "#5f6c3e", pants: "#4f5a32", shoes: "#15151a", cap: "#4f5a32", hair: HAIR, moustache: MOU, belt: "#3a2a20", pocket: true, epaulet: "#e2be55", ribbons: true, collar: "#6f7c4e", armMix: 0.4, skin: SK2 },
    warga4: { seed: 110, shirt: "#c9685a", pants: "#3f4660", shoes: "#2a2a30", hair: HAIR, cap: "#c9302c", collar: "#e08c7e", skin: SK },
    warga5: { seed: 111, shirt: "#f1efe8", skirt: "#5a4a6c", shoes: "#3a2a20", hair: "#c9685a", hijab: "#c9685a", skin: SK2, blush: true },
    anakSD2: { seed: 102, build: "kid", shirt: "#f6f5f0", skirt: "#b8322e", shoes: "#2a2a30", hair: HAIR, hairStyle: "pig", collar: "#ffffff", bag: "#e9a13b", armMix: 0.3, blush: true, skin: SK3 },
  };
  const BUILDS = {
    adult: { a: 118, torso: 1.08, legs: 1.38, tw: 1 }, stout: { a: 118, torso: 1.12, legs: 1.34, tw: 1.14 },
    teen: { a: 116, torso: 0.98, legs: 1.2, tw: 0.96 }, kid: { a: 112, torso: 0.86, legs: 0.98, tw: 0.94 }, tot: { a: 108, torso: 0.8, legs: 0.78, tw: 0.92 },
  };

  /** swaddled baby: bundle + round head; (bx,by) bundle centre, k size in card units, a tilt (rad) */
  const babyAt = (p, bx, by, k, a, expr = "smile_closed", skin = SK3, cloth = "#f4ecd6") => {
    const body = tf(ellPts(0, 0, 36, 21, 0, 360, 0, 28), bx, by, a, 1, k);
    p.poly(body, cloth, 1.8 * k);
    p.clip(body, () => { for (let i = -2; i <= 2; i++) p.stroke(tf([[i * 14 - 6, -24], [i * 14 + 6, 24]], bx, by, a, 1, k), 1.6 * k, "#d9c9a2"); });
    const [hx, hy] = tf([[-27, -9]], bx, by, a, 1, k)[0], r = 17 * k;
    p.ell(hx, hy, r, r, skin, 1.8 * k);
    p.stroke([[hx - 2 * k, hy - r], [hx + 3 * k, hy - r - 5 * k], [hx + 7 * k, hy - r + 1 * k]], 1.8 * k);
    const u = 2 * r / 100, F = FACE[expr] || FACE.smile_closed;
    for (const s of [-1, 1]) eye(p, F.eye[0] === "lid" ? "dot" : F.eye[0], hx + s * 15 * u, hy - 2 * u, u * 1.5, s, 0, skin);
    mouth(p, F.mouth, hx, hy + 24 * u, u * 1.4);
    for (const s of [-1, 1]) p.ell(hx + s * 30 * u, hy + 14 * u, 9 * u, 6 * u, "#f0808a77", 0);
  };

  /** hand props, drawn at the hand (hx, hy); side = which arm (-1 screen-left, +1 screen-right) */
  const prop = (p, name, hx, hy, side, u, x = {}) => {
    const col = x.col;
    switch (name) {
      case "saw": {
        const a = rad(x.ang ?? 10), f = -side;
        p.poly(tf([[8, -9], [72, -3], [72, 6], [8, 10]], hx, hy, a, f, u), "#cfd5db", 1.6 * u);
        const teeth = []; for (let i = 0; i <= 16; i++) teeth.push([8 + i * 4, 10 - i * 0.25 + (i % 2 ? 3 : 0)]);
        p.stroke(tf(teeth, hx, hy, a, f, u), 1.3 * u);
        p.poly(tf(rrect(-13, -11, 10, 12, 4), hx, hy, a, f, u), "#9a5f33", 1.6 * u);
        break;
      }
      case "hammer": {
        const a = -side * rad(x.ang ?? 0);
        p.band(tf([[0, 8], [0, -36]], hx, hy, a, 1, u), "#a8713f", 4.6 * u, 1.4 * u, "round");
        p.poly(tf(rrect(-13, -47, 13, -33, 3), hx, hy, a, 1, u), "#7d848c", 1.7 * u);
        break;
      }
      case "book": p.poly(tf(rrect(-11, -15, 11, 15, 2), hx, hy + (x.dy ?? 0) * u, rad(x.ang ?? -8), side, u), col || "#3f6fb0", 1.6 * u);
        p.stroke(tf([[7, -13], [7, 13]], hx, hy + (x.dy ?? 0) * u, rad(x.ang ?? -8), side, u), 2.2 * u, "#f4f0e2");
        p.poly(tf(rrect(-7, -9, 3, -3, 1), hx, hy + (x.dy ?? 0) * u, rad(x.ang ?? -8), side, u), "#f4f0e2", 0.8 * u); break;
      case "suitcase": case "briefcase": {
        const big = name === "suitcase", w = big ? 25 : 20, h = big ? 36 : 26, c = col || (big ? "#8a5a34" : "#2e2a36");
        p.arc(hx, hy + 5 * u, 8 * u, 6 * u, 180, 360, 2.6 * u);
        const b = tf(rrect(-w, 5, w, 5 + h, 4), hx, hy, 0, 1, u); p.poly(b, c, 1.8 * u);
        p.clip(b, () => { if (big) for (const s of [-1, 1]) p.stroke([[hx + s * 13 * u, hy], [hx + s * 13 * u, hy + 50 * u]], 4 * u, mul(c, [0.72, 0.7, 0.7])); else p.stroke([[hx - 30 * u, hy + 14 * u], [hx + 30 * u, hy + 14 * u]], 1.4 * u); });
        p.dot(hx, hy + (big ? 9 : 15) * u, 2.4 * u, "#e2be55"); break;
      }
      case "paper": {
        const a = rad(x.ang ?? -10), b = tf(rrect(-13, -17, 13, 17, 1.5), hx, hy - 8 * u, a, side, u);
        p.poly(b, "#fffdf6", 1.5 * u);
        for (let i = 0; i < 4; i++) p.stroke(tf([[-8, -10 + i * 6], [8, -10 + i * 6]], hx, hy - 8 * u, a, side, u), 1.1 * u, "#9a98a4");
        if (x.stamp) p.ell(...tf([[4, 8]], hx, hy - 8 * u, a, side, u)[0], 6 * u, 6 * u, null, 0), p.stroke(tf([[-2, 4], [9, 12]], hx, hy - 8 * u, a, side, u), 2.4 * u, "#d63b34"), p.stroke(tf([[9, 4], [-2, 12]], hx, hy - 8 * u, a, side, u), 2.4 * u, "#d63b34");
        break;
      }
      case "clip": {
        const b = tf(rrect(-14, -18, 14, 18, 2), hx, hy - 4 * u, rad(-6), side, u); p.poly(b, "#8a5a34", 1.6 * u);
        p.poly(tf(rrect(-11, -13, 11, 15, 1), hx, hy - 4 * u, rad(-6), side, u), "#fffdf6", 0.9 * u);
        for (let i = 0; i < 3; i++) p.stroke(tf([[-7, -6 + i * 6], [7, -6 + i * 6]], hx, hy - 4 * u, rad(-6), side, u), 1 * u, "#9a98a4");
        p.poly(tf(rrect(-6, -21, 6, -14, 1.5), hx, hy - 4 * u, rad(-6), side, u), "#aeb6bf", 1.2 * u); break;
      }
      case "diploma": {
        const a = rad(x.ang ?? -28);
        p.poly(tf(rrect(-19, -5.5, 19, 5.5, 5), hx, hy, a, side, u), "#f6efd6", 1.6 * u);
        p.band(tf([[0, -6.5], [0, 6.5]], hx, hy, a, side, u), "#c9373a", 5 * u, 1.1 * u); break;
      }
      case "coins": for (let i = 0; i < (x.n ?? 3); i++) { const cxx = hx + (i - ((x.n ?? 3) - 1) / 2) * 9 * u, cyy = hy - (9 + (i % 2) * 5) * u; p.ell(cxx, cyy, 5.5 * u, 5.5 * u, "#f4c531", 1.4 * u); p.dot(cxx - 1.5 * u, cyy - 1.5 * u, 1.5 * u, "#fff3b0"); } break;
      case "money": for (const d of [-22, 0, 22]) { const b = tf(rrect(-8, -30, 8, -4, 1.5), hx, hy, rad(d), 1, u); p.poly(b, d ? "#8fbf7a" : "#a9d08f", 1.3 * u); p.dot(...tf([[0, -17]], hx, hy, rad(d), 1, u)[0], 3.2 * u, "#e9f3dc"); } break;
      case "wallet": {
        p.poly(tf([[-16, -2], [0, 4], [0, 22], [-16, 16]], hx, hy, 0, 1, u), "#7a4a2a", 1.6 * u);
        p.poly(tf([[16, -2], [0, 4], [0, 22], [16, 16]], hx, hy, 0, 1, u), "#8f5a34", 1.6 * u); break;
      }
      case "es": {
        p.band([[hx, hy], [hx - side * 3 * u, hy - 12 * u]], "#d9b98a", 2.4 * u, 1 * u, "round");
        p.poly(tf(rrect(-6, -31, 6, -11, 5), hx - side * 2 * u, hy, rad(-side * 12), 1, u), col || "#ff8fb0", 1.5 * u);
        p.stroke(tf([[-2.5, -27], [-2.5, -19]], hx - side * 2 * u, hy, rad(-side * 12), 1, u), 1.6 * u, "#ffffffaa"); break;
      }
      case "rag": p.poly(tf([[-9, -6], [8, -9], [11, 5], [2, 9], [-10, 6]], hx, hy + 2 * u, 0, side, u), "#f2efe6", 1.4 * u); break;
      case "basket": {
        const b = tf([[-18, 4], [18, 4], [14, 28], [-14, 28]], hx, hy, 0, 1, u); p.poly(b, "#c9a25a", 1.6 * u);
        p.clip(b, () => { for (let i = -3; i <= 3; i++) p.stroke([[hx + i * 6 * u, hy], [hx + i * 6 * u + 4 * u, hy + 30 * u]], 1 * u, "#8f6d30"); });
        p.arc(hx, hy + 5 * u, 13 * u, 9 * u, 180, 360, 2.2 * u, "#8f6d30"); break;
      }
      case "wrench": {
        const a = -side * rad(x.ang ?? 22);
        p.band(tf([[0, 6], [0, -30]], hx, hy, a, 1, u), "#aeb6bf", 4.2 * u, 1.3 * u, "round");
        for (const d of [-1, 1]) p.band(tf([[0, -29], [d * 6.5, -40]], hx, hy, a, 1, u), "#aeb6bf", 3.8 * u, 1.2 * u, "round");
        break;
      }
      case "mic": {
        const a = -side * rad(x.ang ?? 25);
        p.band(tf([[0, 6], [0, -22]], hx, hy, a, 1, u), "#2a2a30", 4.4 * u, 1.2 * u, "round");
        p.poly(tf(rrect(-8, -20, 8, -8, 2), hx, hy, a, 1, u), col || "#d63b34", 1.3 * u);
        p.ell(...tf([[0, -30]], hx, hy, a, 1, u)[0], 8.5 * u, 9.5 * u, "#4a4f5a", 1.5 * u);
        break;
      }
      case "camera": {
        p.poly(tf(rrect(-17, -22, 17, 0, 3), hx, hy - 2 * u, 0, 1, u), "#2e3138", 1.6 * u);
        p.poly(tf(rrect(-9, -28, 3, -22, 1.5), hx, hy - 2 * u, 0, 1, u), "#2e3138", 1.4 * u);
        p.ell(hx, hy - 13 * u, 8 * u, 8 * u, "#8fb7d4", 1.6 * u); p.dot(hx - 2.5 * u, hy - 15.5 * u, 2.2 * u, "#ffffff");
        p.poly(tf(rrect(8, -20, 14, -16, 1), hx, hy - 2 * u, 0, 1, u), "#fff3b0", 0.9 * u);
        break;
      }
      case "card": {
        const a = rad(x.ang ?? -8), b = tf(rrect(-16, -32, 16, -10, 2.5), hx, hy, a, side, u);
        p.poly(b, col || "#3fae5a", 1.5 * u); p.stroke(tf([[-11, -25], [11, -25]], hx, hy, a, side, u), 3.2 * u, "#ffffffdd"); p.stroke(tf([[-11, -17], [3, -17]], hx, hy, a, side, u), 1.6 * u, "#ffffffaa");
        break;
      }
      case "trophy": {
        p.poly(tf(rrect(-9, -8, 9, -3, 1.5), hx, hy, 0, 1, u), "#8a5a34", 1.3 * u);
        p.band(tf([[0, -8], [0, -17]], hx, hy, 0, 1, u), "#e2b23a", 4 * u, 1.2 * u);
        for (const d of [-1, 1]) p.arc(hx + d * 13 * u, hy - 30 * u, 5 * u, 6 * u, 0, 360, 1.8 * u, "#c9962a");
        p.poly(tf([[-13, -38], [13, -38], [9, -22], [0, -16], [-9, -22]], hx, hy, 0, 1, u), "#f4c531", 1.5 * u);
        break;
      }
      case "bendera": {
        const a = side * rad(x.ang ?? 10);
        p.band(tf([[0, 8], [0, -50]], hx, hy, a, 1, u), "#d9c9a2", 2.3 * u, 1 * u, "round");
        p.poly(tf([[1.6, -50], [30, -49], [30, -39.5], [1.6, -40.5]], hx, hy, a, side, u), "#d63b34", 1.2 * u);
        p.poly(tf([[1.6, -40.5], [30, -39.5], [30, -30], [1.6, -31]], hx, hy, a, side, u), "#fffdf6", 1.2 * u);
        break;
      }
      case "pencil": p.band([[hx, hy], [hx - side * 4 * u, hy - 16 * u]], "#f2c230", 2.6 * u, 0.9 * u, "round"); break;
    }
  };

  // ---- stencil face of the hero: four ink shapes traced from the user's reference picture (source pixels, 480 px wide).
  //      R = right brow + nose bridge + right eye, L = left brow + eye, N = nose base, M = mouth ----
  const ST = {
    R: [[251.2,103.3],[252.7,94.3],[255.6,88.3],[264,77.5],[272,70.4],[296.7,53.1],[304.7,49.5],[312.7,47.8],[319.3,47.3],[327,47.6],[340.7,51.2],[360.3,55],[369.7,54.8],[385,50.8],[391.7,50.9],[399.3,52.8],[404.7,56.6],[409.6,64.7],[412.6,80.7],[415,107],[414.3,108.3],[412.7,108.1],[394.3,94],[378.3,84.1],[367.3,78.5],[351,72.7],[342.7,72.3],[336.5,73.7],[325.7,78.4],[312,86.5],[301.3,94],[301.2,95],[302.7,95.8],[326.3,100.1],[367.3,100.8],[383.3,107.7],[393.3,113.2],[401.4,120.3],[409.1,132.7],[408.3,134.4],[406.3,134.3],[375,124.6],[367.3,123],[365,124.3],[359.7,130.1],[356.3,132],[351,134.2],[342,134.3],[336.3,132.3],[334,130.6],[324.7,119.9],[313.7,121.6],[304.7,121.5],[296.7,117.5],[292.3,114.2],[290.7,114.7],[290.4,116.7],[292.3,135],[297.6,159],[298.8,160.7],[301.5,171],[306.5,181.7],[307.9,186.7],[316.1,205.3],[318.2,211.7],[321.1,216.7],[324.8,226.3],[330.7,238.3],[330.8,239.7],[329.3,240.3],[320.3,234.4],[309.7,225.8],[302.3,218.7],[295.3,210],[286.3,195.1],[269,161.7],[262.7,147.5],[255.8,128.3],[254.7,127],[251.3,111]],
    L: [[58.6,79],[59.3,72.7],[62,67.3],[67,62.8],[70,61.3],[88.7,56.5],[112.3,53.1],[129,52.1],[143.3,52.1],[151,52.8],[159.3,54.5],[172.3,60.3],[184.7,68.6],[196.2,78.3],[201.4,83],[202.6,87],[197.8,116],[195.3,123],[192,126.3],[188,127.8],[184,128.3],[180,127.9],[169.7,125],[164.7,125.5],[163,126.3],[154.8,135.7],[150.7,137.5],[142.3,137.4],[136.7,135.7],[133.2,133.3],[127.3,126.8],[123,126.8],[112,129.4],[107.4,131.3],[104,133.9],[97.8,141.7],[92.3,144.2],[90,144.5],[85.3,143.5],[82.2,141],[82.1,136.3],[83.8,128.3],[88.7,118.5],[96.3,112.2],[102.3,108.8],[112.3,105.3],[128.7,102.2],[151,102.2],[174.3,103.9],[176.3,103.5],[176.5,102.3],[172.4,96],[167.7,91.8],[159.3,86.9],[151,83.7],[143,81.5],[134.7,80.5],[112.3,81.3],[96.7,84],[90.3,86.7],[88.7,88.3],[87.1,91.7],[87.2,104.7],[86.7,106.4],[84,108.8],[79.7,110.9],[74.3,112.6],[70.3,112.7],[67.7,111.7],[64.2,109],[60.8,103.3]],
    N: [[225.6,264.7],[225.9,260.7],[227.7,258.3],[240.3,254.6],[288.7,249.4],[313.3,249.4],[327.3,254.5],[335.3,260.4],[344.7,270.1],[347.4,274.7],[347.7,278.7],[346.7,280.1],[343.3,281.5],[336.7,282.3],[328.7,282.3],[312.3,280],[275.7,272],[247,270.2],[238,270.2],[233.7,273.2],[229.3,274.4],[228,273.7],[226.6,271.3]],
    M: [[200.7,345],[201.5,341.7],[204,339.8],[207.3,339.2],[222.7,339.9],[227.3,338.6],[231,337.1],[248.3,325.8],[257,322],[266,321.6],[273.3,323.7],[278.3,326.1],[285,327.7],[292.7,327.2],[313,322.3],[321,321.5],[326.7,321.9],[335.3,325.4],[349.7,338.1],[373,352],[377.3,356.3],[378.8,362],[376.9,369.3],[370,381],[359.5,393.3],[352.7,399.3],[347,402.9],[339,406],[329.7,407.4],[297,406.2],[280.3,402.7],[270.6,399],[263.3,394.2],[262.7,391.3],[264,388.5],[269.3,387.9],[278.7,388.1],[311.3,392.4],[327,392.1],[332.1,389.7],[338.3,385],[346.2,375],[346.4,373],[345.3,371.8],[335.3,365.7],[323.2,361.7],[318.7,360.7],[302.7,360.3],[269.7,361.7],[236.3,366.7],[208.3,371.9],[206.3,369.7],[203,359],[201.3,351.3]],
  };
  ST.Rshut = ST.R.filter((_, i) => i < 43 || i > 49); ST.Lshut = ST.L.filter((_, i) => i < 24 || i > 30);   // the iris bumps cut off = eyes closed
  const stencilFace = (p, fx, hc, u, expr, facing, look, lid, brim) => {
    const F = FACE[expr] || FACE.neutral, s = (brim ? 0.145 : 0.152) * u, m = facing < 0 ? -1 : 1, top = hc - (brim ? 14.5 : 21) * u;
    const T = (pts) => pts.map(([x, y]) => [fx + look * 1.2 * u + (x - 237) * s * m, top + (y - 47.3) * s]);
    const shut = lid >= 0.5 || ["happy", "squeeze", "dash", "slit"].includes(F.eye[0]);
    p.poly(T(shut ? ST.Rshut : ST.R), INK, 0); p.poly(T(shut ? ST.Lshut : ST.L), INK, 0); p.poly(T(ST.N), INK, 0);
    const mk = F.mouth, mx = 290, hw = 89, bow = (A) => ST.M.map(([x, y]) => [x, y - A * (((x - mx) / hw) ** 2 - 0.3)]);
    if (mk === "grin" || mk === "laugh" || mk === "teeth") {                     // open smile in the same bold style, with a strip of teeth
      const dep = mk === "laugh" ? 62 : 44, yt = (t) => 336 + 12 * (1 - t * t), up = [], lo = [], te = [];
      for (let i = 0; i <= 24; i++) { const t = -1 + i / 12; up.push([mx + t * hw, yt(t)]); lo.push([mx - t * hw, yt(-t) + dep * (1 - t * t) ** 0.62]); }
      const shape = T([...up, ...lo]);
      p.poly(shape, INK, 0);
      for (let i = 0; i <= 20; i++) { const t = -0.86 + i * 0.086; te.push([mx + t * hw, yt(t) + 6]); }
      for (let i = 20; i >= 0; i--) { const t = -0.86 + i * 0.086; te.push([mx + t * hw, yt(t) + 6 + 15 * (1 - t * t) ** 0.4]); }
      p.clip(shape, () => p.poly(T(te), "#fbf7ee", 0));
    } else if (mk === "o" || mk === "O") p.ell(...T([[mx, 364]])[0], (mk === "O" ? 30 : 21) * s, (mk === "O" ? 38 : 26) * s, INK, 0);
    else p.poly(T(mk === "smile" || mk === "smileWide" || mk === "lick" ? bow(21) : mk === "frown" || mk === "wave" ? bow(-10) : ST.M), INK, 0);
  };

  /** front-facing character. opts: expr, blink, look, facing, seed, L / R arm poses, propL / propR, hold, carry, tilt, headTilt,
   *  bob, step, sit, droop, sawT, strike, wv, light */
  const personFront = (p, key, opts = {}) => {
    const O = typeof key === "string" ? PEOPLE[key] : key;
    const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = O.seed ?? 3, tilt = 0, headTilt = 0, bob = 0, step = 0, light = rad(-120),
      sit = 0, droop = 0, propL = null, propR = null, hold = null, carry = null } = opts;
    const L = opts.L || (sit ? "knees" : "hang"), R = opts.R || (sit ? "knees" : "hang");
    const B = BUILDS[O.build || "adult"], stout = O.build === "stout";
    const lid = lidOf(blink), skin = O.skin ?? SK;
    const H = headBlob(seed, B.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, cx = 300;
    const torsoBot = sole - lerpN(B.legs, 0.26, sit) * HH - bob * HH, chin = torsoBot - B.torso * HH;
    const hipY = torsoBot - 0.12 * HH, hc = chin - H.b + droop * 0.2 * HH, crown = hc - H.b, kneeY = hipY - 0.5 * HH;
    const thick = thickAngle(light), ow = 5 * u, shirt = O.shirt || "#888888";
    const armCol = mix(shirt, INK, O.armMix ?? 0.5);
    const longSkirt = !!(O.sarong || O.jarik), bare = !!(O.shorts || longSkirt || O.skirt || O.dress);
    const legCol = bare ? mix(skin, INK, 0.42) : mix(O.pants || "#333333", INK, O.legMix ?? 0.4);
    const footCol = O.barefoot ? mix(skin, "#7a4a30", 0.3) : (O.shoes || "#3a2a20");
    const T = { a: (0.4 * W) / 1.06 * B.tw, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: stout ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
    const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
    const Sh = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
    const arm = (side, pose) => {
      const s = Sh(side), X = (k) => tcx + side * (T.a * 1.1 + k * u), y0 = s[1];
      switch (pose) {
        case "spear": return { pts: [s, [X(6), y0 + 0.42 * HH], [X(10), y0 + 0.2 * HH]] };
        case "point": return { pts: [s, [X(28), y0 - 0.02 * HH], [X(62), y0 - 0.1 * HH]], finger: true };
        case "pointUp": return { pts: [s, [X(20), y0 - 0.2 * HH], [X(34), y0 - 0.7 * HH]], finger: true };
        case "dua": return { pts: [s, [X(24), y0 + 0.04 * HH], [X(40), y0 - 0.5 * HH]], vsign: 1 };
        case "duaUp": return { pts: [s, [X(20), y0 - 0.3 * HH], [X(27), y0 - 1.2 * HH]], vsign: 1.9 };                                 // two fingers held high above a crowd
        case "up": return { pts: [s, [X(14), y0 - 0.3 * HH], [X(22), y0 - 0.75 * HH]] };
        case "wave": return { pts: [s, [X(16), y0 - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), y0 - 0.62 * HH]] };
        case "hip": return { pts: [s, [X(22), y0 + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]] };
        case "belly": return { pts: [s, [X(8), y0 + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
        case "cross": return { pts: [s, [X(2), y0 + 0.38 * HH], [tcx - side * 0.45 * T.a, y0 + 0.32 * HH]], front: true };
        case "cheek": return { pts: [s, [X(16), y0 + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], over: true };
        case "thumb": return { pts: [s, [X(20), y0 + 0.12 * HH], [X(44), y0 - 0.12 * HH]], thumb: true };
        case "hold": return { pts: [s, [X(10), y0 + 0.42 * HH], [tcx + side * 0.62 * T.a, torsoBot - 0.45 * HH]], front: true };
        case "holdUp": return { pts: [s, [X(14), y0 + 0.3 * HH], [tcx + side * 0.66 * T.a, chin + 0.3 * HH]], front: true };
        case "show": return { pts: [s, [X(20), y0 + 0.28 * HH], [X(46), y0 + 0.1 * HH]] };
        case "shake": return { pts: [s, [X(22), y0 + 0.32 * HH], [X(52), y0 + 0.3 * HH]] };
        case "carry": return { pts: [s, [X(18), y0 + 0.1 * HH], [X(8), chin - 0.06 * HH]] };
        case "saw": { const t = opts.sawT || 0; return { pts: [s, [X(12), y0 + 0.4 * HH], [tcx + side * (0.15 * T.a + (16 + 14 * t) * u), torsoBot - 0.4 * HH]], front: true }; }
        case "hammer": {
          const k = opts.strike || 0, up = [X(16), chin - 0.5 * HH], dn = [tcx + side * 1.05 * T.a, torsoBot - 0.28 * HH];
          return { pts: [s, [X(20 - 6 * k), lerpN(y0 - 0.1 * HH, y0 + 0.34 * HH, k)], [lerpN(up[0], dn[0], k), lerpN(up[1], dn[1], k)]], front: k > 0.55, over: k <= 0.55, ang: lerpN(-35, 95, k) };
        }
        case "cradle": return { pts: [s, [X(8), y0 + 0.48 * HH], [tcx - side * 0.1 * T.a, torsoBot - 0.5 * HH]], front: true };
        case "hug": return { pts: [s, [X(6), y0 + 0.32 * HH], [tcx - side * 0.42 * T.a, y0 + 0.4 * HH]], front: true };
        case "head": return { pts: [s, [X(30), y0 - 0.15 * HH], [cx + side * 0.6 * H.a, hc - 0.86 * H.b]], over: true };
        case "face": return { pts: [s, [X(20), y0 + 0.02 * HH], [cx + side * 0.3 * H.a, hc + 0.02 * H.b]], over: true, palm: true };
        case "chin": return { pts: [s, [X(14), y0 + 0.22 * HH], [cx + side * 0.34 * H.a, hc + 0.96 * H.b]], over: true };
        case "lick": return { pts: [s, [X(18), y0 + 0.16 * HH], [cx + side * 0.72 * H.a, hc + 0.66 * H.b]], over: true };
        case "knees": return { pts: [s, [X(10), y0 + 0.3 * HH], [cx + side * 30 * u, kneeY + 2 * u]], front: true };
        case "push": return { pts: [s, [X(8), y0 + 0.44 * HH], [tcx + side * 0.8 * T.a, torsoBot - 0.02 * HH]], front: true };
        case "temple": return { pts: [s, [X(26), y0 + 0.05 * HH], [cx + side * (H.a + 16 * u), hc - 0.1 * HH]], over: true };
        default: return { pts: [s, [X(4), y0 + 0.48 * HH], [X(3), Math.min(chin + 1.04 * HH, sole - 8 * u)]] };
      }
    };
    const arms = [{ ...arm(-1, L), side: -1, prop: propL }, { ...arm(1, R), side: 1, prop: propR }];
    const drawArm = (a) => {
      p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
      const [hx, hy] = a.pts[2];
      if (a.prop && a.prop !== "pole") prop(p, a.prop, hx, hy, a.side, u, { ...(opts.px || {}), ang: a.ang ?? (opts.px || {}).ang, ...((a.side < 0 ? opts.pxL : opts.pxR) || {}) });
      p.dot(hx, hy, (a.palm ? 7.5 : 5.5) * u);
      if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u);
        if (opts.tinta) p.dot(hx + dx / l * 14.5 * u, hy + dy / l * 14.5 * u, 3.1 * u, "#7a3fc0"); }                              // the voter's inked finger
      if (a.vsign) for (const d of [-1, 1]) p.stroke([[hx, hy], [hx + (d * 6.5 + a.side * 1.5) * a.vsign * u, hy - 17 * a.vsign * u]], (2.7 + 0.9 * (a.vsign - 1)) * u);
      if (a.thumb) p.stroke([[hx, hy], [hx + a.side * 6 * u, hy - 12 * u]], 2.6 * u);
    };
    const foot = (fx, fy, side) => {
      p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u + 3, INK);
      p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u, footCol);
    };
    p.rot = null;
    // ---- planted pole (bamboo) behind everything ----
    for (const a of arms) if (a.prop === "pole") {
      const [hx] = a.pts[2], s0 = [hx + 2 * u, sole - 2 * u], s1 = [hx - 3 * u, 40];
      p.band([s0, s1], "#b9b455", 5.6 * u, 1.4 * u, "round");
      for (let k = 1; k < 7; k++) { const t = k / 7, x = lerpN(s0[0], s1[0], t), y = lerpN(s0[1], s1[1], t); p.stroke([[x - 3.2 * u, y], [x + 3.2 * u, y]], 1.3 * u, "#6f6a28"); }
    }
    const kissX = cx + 104 * u;
    if (opts.kiss) { p.band([[kissX, sole - 2 * u], [kissX, 46]], "#e4decb", 4.2 * u, 1.4 * u, "round"); p.ell(kissX, 40, 6 * u, 6 * u, "#e2be55", 1.6 * u); }
    // ---- legs (standing) ----
    if (!sit) for (const side of [-1, 1]) {
      const up = step ? Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 30 : 0;
      const hx = cx + side * 16 * u, fx = cx + side * 22 * u, fy = sole - 4 * u - up, top = longSkirt ? sole - 0.34 * HH : hipY;
      const mid = [(hx + fx) / 2 + side * 2 * u, (top + fy) / 2];
      p.stroke(curve([hx, top], mid, [fx, fy]), (bare ? 5.6 : 6.4) * u, legCol);
      if (O.flare) taper(p, [lerpN(mid[0], fx, 0.35), lerpN(mid[1], fy, 0.35)], [fx, fy - 3 * u], 6.4 * u, 12.5 * u, legCol);
      foot(fx, fy, side);
    }
    // ---- upper body leans about the hip ----
    p.rot = tilt ? [rad(tilt), cx, hipY] : null;
    if (carry === "plank" || carry === "bamboo") {
      const sy = chin + 0.02 * HH, a = rad(opts.carryAng ?? -7);
      if (carry === "plank") {
        const b = tf(rrect(-118, -7, 118, 7, 2), cx, sy, a, 1, u); p.poly(b, "#dcae6c", 1.8 * u);
        p.clip(b, () => { for (const d of [-3, 2]) p.stroke(tf([[-118, d], [-40, d + 1.5], [30, d - 1], [118, d + 1]], cx, sy, a, 1, u), 1 * u, "#b98a4c"); });
      } else for (const d of [-7, 0, 7]) {
        p.band(tf([[-118, d], [118, d]], cx, sy - 2 * u, a, 1, u), d ? "#b9b455" : "#c9c264", 5.4 * u, 1.3 * u, "round");
        for (const xx of [-80, -30, 25, 75]) p.stroke(tf([[xx + d, d - 2.7], [xx + d, d + 2.7]], cx, sy - 2 * u, a, 1, u), 1.1 * u, "#6f6a28");
      }
    }
    if (carry === "sack") {
      const sy = chin - 0.66 * HH, sb = blobPts(cx + 8 * u, sy, { a: 0.76 * W, b: 0.5 * HH, nTop: 2.6, nBot: 2.4, egg: 0.08, asym: 0, rot: rad(-5), noise: 0.02, seed: 4 });
      p.gradFill(sb, "#dccaa2", "#b39c6e", light);
      p.clip(sb, () => { for (const d of [-0.5, 0.5]) p.stroke([[cx + d * W, sy - 0.6 * HH], [cx + d * W * 0.9, sy + 0.6 * HH]], 1.6 * u, "#a08a5c"); });
      p.inkRing(sb, ow * 0.9, thick);
      for (const s of [-1, 1]) p.ell(cx + 8 * u + s * 0.78 * W, sy - 0.36 * HH, 8 * u, 5 * u, "#cdb98c", 1.6 * u, 0, 360, s * 40);
    }
    if (carry === "bundle") {
      const sb = blobPts(cx - 10 * u, chin - 0.05 * HH, { a: 0.5 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.05, asym: 0, rot: rad(8), noise: 0.02, seed: 9 });
      p.gradFill(sb, "#a9744a", "#7a4f30", light);
      p.clip(sb, () => { for (let i = -6; i <= 6; i++) p.stroke([[cx + i * 12 * u - 30 * u, chin - 0.4 * HH], [cx + i * 12 * u + 10 * u, chin + 0.3 * HH]], 1.6 * u, "#d9b98a"); });
      p.inkRing(sb, ow * 0.9, thick);
    }
    if (O.hair && O.hairStyle === "long") { const hb = blobPts(cx, hc + 0.24 * HH, { ...H, a: H.a * 1.12, b: H.b * 1.36, egg: 0.04, asym: 0 }); p.poly(hb, O.hair, ow * 0.8); }
    for (const a of arms) if (!a.front && !a.over) drawArm(a);
    // ---- lower garments ----
    const hipTop = torsoBot - 0.2 * HH;
    if (O.gown) {
      const gp = [[tcx - 0.98 * T.a, chin + 0.12 * HH], [tcx + 0.98 * T.a, chin + 0.12 * HH], [cx + 1.22 * T.a, sole - 0.3 * HH], [cx - 1.22 * T.a, sole - 0.3 * HH]];
      p.gradFill(gp, O.gown, mul(O.gown, [0.7, 0.7, 0.8]), light); p.inkRing(gp, ow * 0.9, thick);
    } else if (O.dress) {
      const D = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
      const dp = blobPts(cx, sole - 0.35 * HH - D.b, D);
      p.gradFill(dp, O.dress, mul(O.dress, SH_CLOTH), light); p.inkRing(dp, ow, thick);
    } else if (longSkirt) {
      const c = O.sarong || O.jarik, ln = O.sarongLine || O.jarikLine || shade(c, 0.7);
      const sp = [[tcx - 0.95 * T.a, hipTop], [tcx + 0.95 * T.a, hipTop], [cx + 0.84 * T.a, sole - 0.26 * HH], [cx - 0.84 * T.a, sole - 0.26 * HH]];
      p.gradFill(sp, c, mul(c, SH_CLOTH), light);
      p.clip(sp, () => {
        if (O.sarong) { for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 0.3 * T.a, hipTop], [cx + i * 0.27 * T.a, sole]], (i % 2 ? 1.2 : 2.6) * u, ln); for (let k = 1; k < 6; k++) p.stroke([[cx - 2 * T.a, hipTop + k * 0.2 * HH], [cx + 2 * T.a, hipTop + k * 0.2 * HH]], (k % 2 ? 2.6 : 1.2) * u, ln); }
        else for (let i = -8; i <= 8; i++) { p.stroke([[cx + i * 0.26 * T.a - 0.5 * T.a, hipTop], [cx + i * 0.26 * T.a + 0.5 * T.a, sole]], 2.2 * u, ln); p.dot(cx + i * 0.26 * T.a, hipTop + (0.3 + 0.12 * ((i + 8) % 3)) * HH, 1.6 * u, ln); }
      });
      p.inkRing(sp, ow * 0.85, thick);
    } else if (O.skirt) {
      const sp = [[tcx - 0.9 * T.a, hipTop], [tcx + 0.9 * T.a, hipTop], [tcx + 1.28 * T.a, torsoBot + 0.5 * HH], [tcx - 1.28 * T.a, torsoBot + 0.5 * HH]];
      p.gradFill(sp, O.skirt, mul(O.skirt, SH_CLOTH), light); p.inkRing(sp, ow * 0.85, thick);
    } else if (!sit) {
      const c = O.shorts || O.pants || "#333333", len = O.shorts ? 0.3 : 0.12;
      const sp = [[tcx - 0.9 * T.a, hipTop], [tcx + 0.9 * T.a, hipTop], [tcx + 0.9 * T.a, torsoBot + len * HH], [tcx + 3 * u, torsoBot + len * HH], [tcx, torsoBot + (len - 0.1) * HH], [tcx - 3 * u, torsoBot + len * HH], [tcx - 0.9 * T.a, torsoBot + len * HH]];
      p.gradFill(sp, c, mul(c, SH_CLOTH), light); p.poly(sp, null, ow * 0.8);
    }
    if (O.apron && !sit) {
      const sp = [[tcx - 0.78 * T.a, hipTop], [tcx + 0.78 * T.a, hipTop], [tcx + 0.84 * T.a, torsoBot + 0.34 * HH], [tcx - 0.84 * T.a, torsoBot + 0.34 * HH]];
      p.gradFill(sp, O.apron, mul(O.apron, SH_CLOTH), light); p.poly(sp, null, ow * 0.8);
    }
    // ---- torso ----
    p.gradFill(tp, shirt, mul(shirt, SH_CLOTH), light);
    p.clip(tp, () => {
      if (O.lurik) for (let i = -5; i <= 5; i++) p.stroke([[tcx + i * 0.2 * T.a, chin - 0.3 * HH], [tcx + i * 0.2 * T.a, torsoBot + 4]], (i % 2 ? 1.2 : 2.4) * u, O.lurik);
      if (O.batik) for (let r = 0; r < 7; r++) for (let c = -3; c <= 3; c++) { const x = tcx + (c + (r % 2) * 0.5) * 0.33 * T.a, y = chin + (0.02 + r * 0.16) * HH; p.ell(x, y, 3.4 * u, 3.4 * u, null, 1.2 * u); p.dot(x, y, 1.9 * u, O.batik); }
      if (O.plaid) { const [c1, c2] = O.plaid, st = 0.3 * T.a, y0 = chin - 0.3 * HH;
        for (let i = -4; i <= 4; i++) p.stroke([[tcx + i * st, y0], [tcx + i * st, torsoBot + 4]], 0.46 * st, c1 + "a8");
        for (let k = 0; k < 10; k++) p.stroke([[tcx - 1.5 * T.a, y0 + (k + 0.5) * st], [tcx + 1.5 * T.a, y0 + (k + 0.5) * st]], 0.46 * st, c1 + "a8");
        for (let i = -5; i <= 4; i++) p.stroke([[tcx + (i + 0.5) * st, y0], [tcx + (i + 0.5) * st, torsoBot + 4]], 0.07 * st, c2 + "cc");
        for (let k = 0; k < 10; k++) p.stroke([[tcx - 1.5 * T.a, y0 + k * st], [tcx + 1.5 * T.a, y0 + k * st]], 0.07 * st, c2 + "cc"); }
      if (O.kebaya) {
        const v = [[tcx - 0.34 * T.a, chin - 0.3 * HH], [tcx + 0.34 * T.a, chin - 0.3 * HH], [tcx + 0.04 * T.a, chin + 0.5 * HH], [tcx - 0.04 * T.a, chin + 0.5 * HH]];
        p.poly(v, O.kebaya, 1.6 * u); p.dot(tcx, chin + 0.5 * HH, 3 * u, "#e2be55");
      }
      if (O.jas) p.poly([[tcx - 0.4 * T.a, chin - 0.3 * HH], [tcx + 0.4 * T.a, chin - 0.3 * HH], [tcx + 0.06 * T.a, chin + 0.66 * HH], [tcx - 0.06 * T.a, chin + 0.66 * HH]], O.jas, 1.6 * u);
      if (O.collar && !O.gown) {
        for (const s of [-1, 1]) p.poly([[tcx + s * 0.46 * T.a, chin - 0.06 * HH], [tcx + s * 0.03 * T.a, chin + 0.22 * HH], [tcx + s * 0.44 * T.a, chin + 0.2 * HH]], O.collar, 1.5 * u);
        p.stroke([[tcx, chin + 0.22 * HH], [tcx, torsoBot]], 1.3 * u, mix(shirt, INK, 0.35));
        if (!O.tie && !O.apron) for (let i = 0; i < 3; i++) p.dot(tcx, chin + (0.36 + i * 0.2) * HH, 2.1 * u, O.buttons || mix(shirt, INK, 0.3));
      }
      if (O.tie) p.poly([[tcx - 4 * u, chin + 0.18 * HH], [tcx + 4 * u, chin + 0.18 * HH], [tcx + 6 * u, chin + 0.62 * HH], [tcx, chin + 0.72 * HH], [tcx - 6 * u, chin + 0.62 * HH]], O.tie, 1.4 * u);
      if (O.pin) { p.poly(rrect(tcx + 0.26 * T.a, chin + 0.3 * HH, tcx + 0.68 * T.a, chin + 0.375 * HH, 1.2 * u), "#23242c", 0.8 * u); p.dot(tcx - 0.46 * T.a, chin + 0.34 * HH, 2.8 * u, "#e2be55"); }
      if (O.stetho) { p.stroke(curve([tcx - 0.36 * T.a, chin - 0.1 * HH], [tcx - 0.34 * T.a, chin + 0.5 * HH], [tcx + 0.12 * T.a, chin + 0.6 * HH]), 1.9 * u, "#3a3f4a"); p.stroke([[tcx + 0.36 * T.a, chin - 0.1 * HH], [tcx + 0.3 * T.a, chin + 0.32 * HH]], 1.9 * u, "#3a3f4a"); p.dot(tcx + 0.12 * T.a, chin + 0.6 * HH, 3.6 * u, "#c9ccd2"); }
      if (O.medal) { for (const sd of [-1, 1]) p.stroke([[tcx + sd * 0.42 * T.a, chin - 0.1 * HH], [tcx, chin + 0.46 * HH]], 3.6 * u, sd < 0 ? "#2f6fb0" : "#c9302c"); p.ell(tcx, chin + 0.54 * HH, 7 * u, 7 * u, O.medal === 3 ? "#d08f4e" : O.medal === 2 ? "#c9ccd2" : "#f4c531", 1.5 * u); p.dot(tcx - 2 * u, chin + 0.54 * HH - 2 * u, 1.8 * u, "#fff3c9"); }
      if (O.ribbons) for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) p.poly(rrect(tcx - (0.74 - c * 0.16) * T.a, chin + (0.33 + r * 0.08) * HH, tcx - (0.6 - c * 0.16) * T.a, chin + (0.395 + r * 0.08) * HH, 0.6 * u), ["#d63b34", "#f4c531", "#2f6fb0", "#3fae5a", "#fffdf6", "#d63b34"][r * 3 + c], 0.8 * u);
      if (O.pocket) { p.poly(rrect(tcx + 0.3 * T.a, chin + 0.34 * HH, tcx + 0.72 * T.a, chin + 0.56 * HH, 2 * u), mix(shirt, INK, 0.08), 1.2 * u); }
      if (O.belt) { p.band([[tcx - 1.4 * T.a, torsoBot - 0.24 * HH], [tcx + 1.4 * T.a, torsoBot - 0.24 * HH]], O.belt, 0.07 * HH, 1.2 * u); p.poly(rrect(tcx - 5 * u, torsoBot - 0.29 * HH, tcx + 5 * u, torsoBot - 0.19 * HH, 1.5 * u), "#e2be55", 1.1 * u); }
      if (O.bag) p.band([[tcx + 0.9 * T.a, chin + 0.0 * HH], [tcx - 0.95 * T.a, torsoBot - 0.2 * HH]], O.bag, 5.5 * u, 1.2 * u);
      if (O.apron) {
        const bib = [[tcx - 0.52 * T.a, chin + 0.24 * HH], [tcx + 0.52 * T.a, chin + 0.24 * HH], [tcx + 0.8 * T.a, torsoBot + 6], [tcx - 0.8 * T.a, torsoBot + 6]];
        p.poly(bib, O.apron, 1.6 * u);
        for (const s of [-1, 1]) p.stroke([[tcx + s * 0.5 * T.a, chin + 0.24 * HH], [tcx + s * 0.66 * T.a, chin - 0.2 * HH]], 3.4 * u, shade(O.apron, 0.8));
        p.poly(rrect(tcx - 0.3 * T.a, chin + 0.56 * HH, tcx + 0.3 * T.a, chin + 0.8 * HH, 2 * u), shade(O.apron, 0.9), 1.3 * u);
      }
      if (O.stole) for (const s of [-1, 1]) p.band([[tcx + s * 0.36 * T.a, chin - 0.3 * HH], [tcx + s * 0.2 * T.a, torsoBot + 6]], O.stole, 6.5 * u, 1.2 * u);
    });
    p.inkRing(tp, ow, thick);
    if (O.epaulet) for (const sd of [-1, 1]) { const [ex, ey] = Sh(sd); p.poly(tf(rrect(-9, -3.4, 9, 3.4, 1.5), ex - sd * 3 * u, ey - 2.5 * u, rad(sd * 13), 1, u), O.epaulet, 1.3 * u); }
    if (O.stole) for (const s of [-1, 1]) p.band([[tcx + s * 0.2 * T.a, torsoBot - 2], [tcx + s * 0.16 * T.a, torsoBot + 0.3 * HH]], O.stole, 6.5 * u, 1.2 * u);
    if (O.bag) { const bx = tcx - 1.02 * T.a, by = torsoBot - 0.2 * HH; p.poly(rrect(bx - 15 * u, by - 4 * u, bx + 13 * u, by + 26 * u, 3 * u), O.bag, 1.7 * u); p.stroke([[bx - 15 * u, by + 6 * u], [bx + 13 * u, by + 6 * u]], 1.3 * u); p.dot(bx - 1 * u, by + 9 * u, 2 * u, "#e2be55"); }
    // ---- sitting: knees up in front of the torso ----
    if (sit) for (const side of [-1, 1]) {
      const pts = [[cx + side * 14 * u, hipY + 4 * u], [cx + side * 30 * u, kneeY], [cx + side * 37 * u, sole - 4 * u]];
      p.stroke(pts, 6.6 * u + 5, INK); p.stroke(pts, 6.6 * u, mix(O.pants || "#333333", INK, 0.25));
      foot(cx + side * 37 * u, sole - 4 * u, side);
    }
    // ---- things held against the chest, then the arms in front ----
    if (hold === "baby") babyAt(p, tcx + 3 * u, torsoBot - 0.56 * HH, u, rad(-14), opts.baby || "smile_closed");
    if (hold === "log") {
      const lx = tcx + 16 * u, y0 = chin + 0.08 * HH, y1 = sole - 2 * u, b = rrect(lx - 27 * u, y0, lx + 27 * u, y1, 9 * u);
      p.gradFill(b, "#96643a", "#6a4326", light);
      p.clip(b, () => { for (const d of [-16, -5, 8, 18]) p.stroke([[lx + d * u, y0], [lx + (d + 3) * u, lerpN(y0, y1, 0.35)], [lx + (d - 2) * u, lerpN(y0, y1, 0.7)], [lx + (d + 2) * u, y1]], 1.3 * u, "#5a3820"); });
      p.inkRing(b, ow * 0.85, thick);
      p.ell(lx, y0 + 3 * u, 27 * u, 9 * u, "#e6c28f", 1.6 * u); p.ell(lx, y0 + 3 * u, 16 * u, 5 * u, null, 1 * u); p.ell(lx, y0 + 3 * u, 6 * u, 2 * u, null, 1 * u);
    }
    if (hold === "bundle") {
      const sb = blobPts(tcx, torsoBot - 0.5 * HH, { a: 30 * u, b: 25 * u, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.02, seed: 9 });
      p.gradFill(sb, "#a9744a", "#7a4f30", light);
      p.clip(sb, () => { for (let i = -5; i <= 5; i++) p.stroke([[tcx + i * 11 * u - 20 * u, torsoBot - 0.8 * HH], [tcx + i * 11 * u + 10 * u, torsoBot - 0.2 * HH]], 1.6 * u, "#d9b98a"); });
      p.inkRing(sb, ow * 0.85, thick);
      for (const s of [-1, 1]) p.ell(tcx + s * 7 * u, torsoBot - 0.5 * HH - 27 * u, 7 * u, 5 * u, "#a9744a", 1.5 * u, 0, 360, s * 35);
    }
    if (O.hijab) { const dp = blobPts(cx, chin + 0.17 * HH, { a: 0.86 * H.a, b: 0.3 * HH, nTop: 2.2, nBot: 2.6, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: seed + 3 }); p.gradFill(dp, O.hijab, mul(O.hijab, SH_CLOTH), light); p.inkRing(dp, ow * 0.85, thick); }
    for (const a of arms) if (a.front && !a.over) drawArm(a);
    // ---- head ----
    const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
    const Ah = tilt + headTilt;
    p.rot = (Ah || tilt) ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
    const hp = blobPts(cx, hc, H), hair = O.hair, hs = O.hairStyle || "short", HR = (pts) => rotPts(pts, H.rot, cx, hc);
    const brim = !!(O.peci || O.caping || O.helm || O.fedora || O.toga || O.cap || O.blangkon);
    if (hair && hs === "bun") p.ell(cx - 5 * u * facing, crown + 0.0 * HH, 0.4 * H.a, 0.2 * HH, hair, ow * 0.8);
    if (hair && hs === "pig") for (const s of [-1, 1]) { p.ell(cx + s * 1.12 * H.a, hc - 0.02 * H.b, 0.19 * H.a, 0.36 * H.b, hair, ow * 0.8, 0, 360, -s * 18); p.dot(cx + s * 1.0 * H.a, hc - 0.36 * H.b, 4.6 * u, "#e9506a"); }
    if (hair && hs === "bob") { const hb = blobPts(cx, hc - 0.02 * HH, { ...H, a: H.a * 1.15, b: H.b * 0.96, egg: 0.14, asym: 0, nBot: 2.8 }); p.poly(hb, hair, ow * 0.8); }
    if (O.hijab) { const hb = blobPts(cx, hc + 0.05 * HH, { ...H, a: H.a * 1.13, b: H.b * 1.1, egg: 0.1, asym: 0, nBot: 2.6 }); p.poly(hb, O.hijab, ow * 0.8); }
    p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
    p.inkRing(hp, ow, thick);
    if (O.cap) hatOn(p, { hat: "cap", cap: O.cap, jacket: shirt }, hp, H, cx, hc, light, seed, facing, false);
    else if (hair && hs === "short" && O.face === "stencil" && !O.helm) {
      // the hero's hair: short, combed to one side, with the forehead left free for the stencil face
      const cut = crown + 0.25 * HH, n = hp.length, keep = ([, y]) => y < cut;
      const st = Math.max(0, hp.findIndex((q, i) => keep(q) && !keep(hp[(i + n - 1) % n])));
      const arc = [...hp.slice(st), ...hp.slice(0, st)].filter(keep).map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03]);
      if (arc.length > 2) {
        const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0], sd = facing < 0 ? -1 : 1;
        for (let i = 1; i < 14; i++) { const t = i / 14, k = sd > 0 ? t : 1 - t; arc.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - (7.5 * Math.sin(Math.PI * k ** 0.7) - 2.2 * Math.sin(Math.PI * 3 * k)) * u]); }
        p.shadedFill(arc, hair, mul(hair, SH_FELT), light, H.a, 0.35); p.poly(arc, null, ow);
        p.stroke([[cx + sd * 30 * u, cut - 17 * u], [cx + sd * 12 * u, cut - 9.5 * u]], 1.2 * u, "#ffffff2a");
      }
    }
    else if (hair && hs !== "tuft" && !O.helm) hatOn(p, { hat: "hair", hair, jacket: shirt }, hp, H, cx, hc, light, seed, facing, false);
    if (hair && hs === "tuft") for (const d of [-1, 0, 1]) p.stroke([[cx + d * 7 * u, crown + 3 * u], [cx + d * 13 * u, crown - 9 * u], [cx + d * 19 * u + 4 * u, crown - 4 * u]], 3 * u, hair);
    if (O.peci) {
      const yb = crown + 0.3 * HH, ht = 0.36 * HH, wb = 0.83 * H.a, wt = 0.9 * H.a, base = [];
      for (let i = 0; i <= 10; i++) { const t = i / 10; base.push([cx + wb * (1 - 2 * t), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
      const body = HR([...base, [cx - wt, yb - ht + 6 * u], [cx - wt + 7 * u, yb - ht], [cx + wt - 7 * u, yb - ht], [cx + wt, yb - ht + 6 * u]]);
      p.shadedFill(body, "#2c2a33", "#141318", light, wt, 0.4); p.poly(body, null, ow * 0.85);
      p.stroke(HR([[cx - 0.55 * wt, yb - ht + 10 * u], [cx - 0.12 * wt, yb - ht + 8 * u]]), 2.4 * u, "#ffffff3a");
    }
    if (O.blangkon) {
      const yb = crown + 0.33 * HH, c = O.blangkon, dome = HR(ellPts(cx, yb, 1.03 * H.a, 0.4 * HH, 180, 360, 0, 32));
      p.shadedFill(dome, c, mul(c, SH_FELT), light, H.a, 0.4);
      p.clip(dome, () => { for (let i = -5; i <= 5; i++) p.stroke(HR([[cx + (i * 0.24 - 0.16) * H.a, yb], [cx + (i * 0.24 + 0.16) * H.a, yb - 0.45 * HH]]), 1.5 * u, "#d9a85a"); p.band(HR([[cx - 1.1 * H.a, yb - 3 * u], [cx + 1.1 * H.a, yb - 3 * u]]), mul(c, [0.7, 0.7, 0.7]), 0.075 * HH, 1.1 * u); });
      p.poly(dome, null, ow * 0.9);
    }
    if (O.caping) {
      const yb = crown + 0.3 * HH, apex = [cx, crown - 0.28 * HH], hw = 0.8 * W, a = H.rot * 0.5;
      const body = rotPts([apex, ...ellPts(cx, yb, hw, 0.07 * HH, 0, 180, 0, 16)], a, cx, hc);
      p.gradFill(body, "#e3c070", "#b08a44", light);
      p.clip(body, () => { for (let i = -3; i <= 3; i++) p.stroke(rotPts([apex, [cx + i * hw / 3.1, yb + 0.07 * HH]], a, cx, hc), 1.3 * u, "#a57f3c"); });
      p.inkRing(body, ow * 0.85, thick);
    }
    if (O.helm) {
      const yb = crown + 0.33 * HH, c = O.helm, dome = HR(ellPts(cx, yb, 1.03 * H.a, 0.42 * HH, 180, 360, 0, 32));
      p.shadedFill(dome, c, mul(c, [0.78, 0.72, 0.6]), light, H.a, 0.4);
      p.clip(dome, () => p.band(HR([[cx, yb], [cx, yb - 0.45 * HH]]), mul(c, [0.9, 0.86, 0.7]), 9 * u, 1.2 * u));
      p.poly(dome, null, ow * 0.9);
      const [bx, by] = HR([[cx + 3 * u * facing, yb]])[0];
      p.ell(bx, by, 1.16 * H.a, 0.05 * HH, mul(c, [0.85, 0.8, 0.66]), ow * 0.85, 0, 180, H.rot * 180 / Math.PI);
    }
    if (O.toga) {
      const yb = crown + 0.27 * HH, by = crown + 0.02 * HH, bw = 1.3 * H.a, bh = 0.13 * HH, ts = opts.tassel ?? 1;
      p.poly(HR(ellPts(cx, yb, 0.92 * H.a, 0.27 * HH, 180, 360, 0, 24)), "#25242c", ow * 0.85);
      const board = HR([[cx - bw, by], [cx, by - bh], [cx + bw, by], [cx, by + bh]]);
      p.gradFill(board, "#3a3944", "#1d1c22", light); p.inkRing(board, ow * 0.85, thick);
      const c0 = HR([[cx, by]])[0], t1 = HR([[cx + ts * bw * 0.72, by + bh * 0.25]])[0];
      p.stroke([c0, t1, [t1[0] + ts * 2 * u, t1[1] + 0.3 * HH]], 2.2 * u, "#e2be55");
      p.ell(t1[0] + ts * 2 * u, t1[1] + 0.34 * HH, 3.5 * u, 7 * u, "#e2be55", 1.4 * u); p.dot(c0[0], c0[1], 3.4 * u, "#e2be55");
    }
    if (O.fedora) {
      const yb = crown + 0.27 * HH, c = O.fedora;
      const cr = HR([[cx - 0.74 * H.a, yb], [cx - 0.62 * H.a, yb - 0.36 * HH], [cx - 0.12 * H.a, yb - 0.43 * HH], [cx, yb - 0.37 * HH], [cx + 0.12 * H.a, yb - 0.43 * HH], [cx + 0.62 * H.a, yb - 0.36 * HH], [cx + 0.74 * H.a, yb]]);
      p.shadedFill(cr, c, mul(c, SH_FELT), light, H.a, 0.4);
      p.clip(cr, () => p.band(HR([[cx - H.a, yb - 0.07 * HH], [cx + H.a, yb - 0.07 * HH]]), "#15131a", 0.1 * HH, 0.8 * u));
      p.poly(cr, null, ow * 0.85);
      const [bx, by] = HR([[cx, yb + 1 * u]])[0];
      p.ell(bx, by, 1.38 * H.a, 0.065 * HH, shade(c, 0.85), ow * 0.85, 0, 360, H.rot * 180 / Math.PI);
    }
    if (O.beret) {
      const yb = crown + 0.24 * HH, c = O.beret, a = H.rot * 180 / Math.PI - 8;
      const [bx, by] = HR([[cx - 4 * u, yb - 0.1 * HH]])[0];
      p.ell(bx, by, 1.08 * H.a, 0.17 * HH, c, ow * 0.85, 0, 360, a);
      p.ell(bx - 0.25 * H.a, by - 0.05 * HH, 0.45 * H.a, 0.06 * HH, "#ffffff22", 0, 0, 360, a);
      const [tx, ty] = HR([[cx + 2 * u, yb - 0.27 * HH]])[0]; p.stroke([[tx, ty + 4 * u], [tx + 3 * u, ty - 6 * u]], 3.4 * u, c);
    }
    if (O.face === "stencil") stencilFace(p, cx + 7 * u * facing, hc, u, expr, facing, look, lid, brim || !!O.beret);
    else faceFront(p, cx, hc, W, expr, facing, look, lid, brim || !!O.beret, skin, O.moustache, stout);
    const fxx = cx + 7 * u * facing;
    if (O.blush) for (const s of [-1, 1]) p.ell(fxx + s * 28 * u, hc + 13 * u, 7 * u, 4.5 * u, "#f0808a66", 0);
    if (O.shades) {
      for (const s of [-1, 1]) { const x = fxx + s * 13 * u; p.poly(rrect(x - 11.5 * u, hc - 8 * u, x + 11.5 * u, hc + 8 * u, 4 * u), "#17151c", 1.6 * u); p.stroke([[x - 6 * u, hc - 4 * u], [x - 1 * u, hc - 5 * u]], 1.6 * u, "#ffffff66"); }
      p.stroke([[fxx - 3 * u, hc - 2 * u], [fxx + 3 * u, hc - 2 * u]], 2.2 * u);
    }
    if (O.glasses) { for (const s of [-1, 1]) p.ell(fxx + s * 13 * u, hc, 10.5 * u, 10.5 * u, "#ffffff22", 1.8 * u); p.stroke([[fxx - 2.5 * u, hc - 1 * u], [fxx + 2.5 * u, hc - 1 * u]], 1.8 * u); }
    if (opts.tear) for (const s of [-1, 1]) p.ell(fxx + s * 15 * u, hc + (9 + 8 * opts.tear) * u, 2.6 * u, 4.2 * u, "#9fd4ff", 1.2 * u);
    if (opts.sweat) p.ell(cx + 44 * u * (facing || 1), hc - (26 - 10 * opts.sweat) * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
    if (opts.kiss) {
      const t0 = [kissX, hc - 1.48 * H.b], b0 = [kissX, hc + 0.32 * H.b], t1 = [cx + 24 * u, hc + 0.3 * H.b], b1 = [cx - 32 * u, hc + 1.02 * H.b];
      const m0 = [kissX, (t0[1] + b0[1]) / 2], m1 = [(t1[0] + b1[0]) / 2, (t1[1] + b1[1]) / 2];
      p.poly([t0, t1, m1, m0], "#d63b34", 1.8 * u); p.poly([m0, m1, b1, b0], "#fffdf6", 1.8 * u);
      p.stroke([[lerpN(m0[0], m1[0], 0.3), lerpN(t0[1], t1[1], 0.3) + 10 * u], [lerpN(m0[0], m1[0], 0.6), lerpN(t0[1], t1[1], 0.6) + 12 * u]], 1.3 * u, "#00000030");
    }
    // ---- arms that pass in front of the head ----
    p.rot = tilt ? [rad(tilt), cx, hipY] : null;
    for (const a of arms) if (a.over) drawArm(a);
    p.rot = null;
  };

  /** y of the head centre on the card (design units) for a standing character */
  const headY = (key, seed) => { const O = PEOPLE[key], B = BUILDS[O.build || "adult"], H = headBlob(seed ?? O.seed ?? 3, B.a, 0), HH = 2 * H.b; return 975 - B.legs * HH - B.torso * HH - H.b; };

  // ---------------- 2D effect cards (600 x 1000 design space) ----------------
  const text = (g, s, x, y, px, fill, w = 900, stroke = 0, sc = INK) => { g.font = FONT(px, w); g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; if (stroke) { g.lineWidth = stroke; g.strokeStyle = sc; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); };
  const fxCalendar = (p, year, top = "TAHUN") => {
    const g = p.g, body = rrect(100, 250, 500, 770, 24);
    p.poly(rrect(112, 268, 512, 788, 24), "#00000030", 0);
    p.poly(body, "#fffdf6", 0);
    p.clip(body, () => { g.fillStyle = "#d63b34"; g.fillRect(90, 240, 420, 150); });
    p.poly(body, null, 14); p.stroke([[107, 390], [493, 390]], 9);
    for (const x of [190, 410]) p.poly(rrect(x - 13, 214, x + 13, 290, 12), "#c9ccd2", 8);
    text(g, top, 300, 328, 66, "#ffffff", 800);
    text(g, String(year), 300, 580, 146, INK);
  };
  const fxCheck = (p) => { p.ell(300, 500, 170, 170, "#3fae5a", 14); p.stroke([[212, 506], [276, 570], [392, 432]], 44, "#ffffff"); };
  const fxCross = (p) => { p.ell(300, 500, 170, 170, "#d63b34", 14); p.stroke([[226, 426], [374, 574]], 44, "#ffffff"); p.stroke([[374, 426], [226, 574]], 44, "#ffffff"); };
  const fxCoin = (p) => { p.ell(300, 500, 120, 120, "#f4c531", 14); p.ell(300, 500, 88, 88, "#f8d75c", 6); text(p.g, "Rp", 300, 506, 92, "#a8741a"); p.stroke(ellPts(262, 452, 40, 34, 190, 260, 0, 8), 10, "#fff6c4"); };
  const fxHeart = (p, col = "#e8475f") => {
    const g = p.g; g.beginPath(); g.moveTo(300, 610); g.bezierCurveTo(120, 480, 190, 350, 300, 440); g.bezierCurveTo(410, 350, 480, 480, 300, 610); g.closePath();
    g.fillStyle = col; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke();
  };
  const fxSpark = (p, k = 1, col = "#fff3a8") => { const pts = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = (i % 2 ? 34 : 170) * k; pts.push([300 + r * Math.cos(a), 500 + r * Math.sin(a)]); } p.poly(pts, col, 10); };
  const fxQ = (p, s = "?", col = "#ffffff") => text(p.g, s, 300, 500, 380, col, 900, 26);
  const fxSweat = (p) => { p.ell(250, 470, 34, 54, "#9fd4ff", 10); p.ell(350, 540, 24, 38, "#9fd4ff", 9); };
  const fxBubble = (p, kind = "home") => {
    p.ell(300, 400, 250, 190, "#ffffff", 14); p.ell(150, 640, 46, 38, "#ffffff", 12); p.ell(96, 720, 26, 22, "#ffffff", 10);
    if (kind === "home") {
      p.poly(rrect(205, 400, 395, 520, 6), "#f1dfb6", 10); p.poly([[180, 410], [300, 300], [420, 410]], "#c2553c", 10);
      p.poly(rrect(275, 440, 325, 520, 4), "#7a4a2a", 8); p.poly(rrect(345, 430, 380, 465, 3), "#9fd4ff", 6);
      fxHeartAt(p, 420, 300, 0.22);
    } else if (kind === "q") text(p.g, "?", 300, 405, 250, INK);
  };
  const fxHeartAt = (p, x, y, k, col = "#e8475f") => {
    const g = p.g; g.save(); g.translate(x, y); g.scale(k, k); g.translate(-300, -500); fxHeart(p, col); g.restore();
  };
  const fxBookCandy = (p, x = 0) => {
    p.poly(rrect(150, 320, 450, 700, 16), "#f29bb5", 14); p.stroke([[190, 322], [190, 698]], 8); p.stroke([[440, 330], [440, 690]], 10, "#fff6e6");
    p.stroke([[330, 610], [330, 480]], 12, "#f6efe0"); p.ell(330, 440, 66, 66, "#ffffff", 10);
    p.arc(330, 440, 44, 44, 0, 300, 14, "#e8475f"); p.arc(330, 440, 20, 20, 120, 420, 12, "#e8475f");
    if (x > 0) { const g = p.g; g.save(); g.translate(300, 510); g.scale(x, x); g.translate(-300, -510); p.stroke([[150, 330], [450, 690]], 70, "#ffffff"); p.stroke([[450, 330], [150, 690]], 70, "#ffffff"); p.stroke([[150, 330], [450, 690]], 46, "#d63b34"); p.stroke([[450, 330], [150, 690]], 46, "#d63b34"); g.restore(); }
  };
  const fxMoth = (p, t = 0) => {
    const w = 0.35 + 0.65 * Math.abs(Math.sin(t * Math.PI * 2));
    for (const s of [-1, 1]) { p.ell(300 + s * 62 * w, 470, 70 * w, 90, "#cfc3a4", 9, 0, 360, s * 18); p.ell(300 + s * 46 * w, 560, 44 * w, 54, "#b9ac8c", 8, 0, 360, -s * 20); }
    p.ell(300, 510, 20, 78, "#6f6350", 8); p.stroke([[294, 440], [270, 392]], 6); p.stroke([[306, 440], [330, 392]], 6);
  };
  const fxConfetti = (p, t = 0) => {
    const cols = ["#e8475f", "#f4c531", "#3fae5a", "#4f8fe0", "#ffffff", "#f08a3c"];
    for (let i = 0; i < 34; i++) {
      const x = 40 + ((i * 137) % 520), y0 = ((i * 71) % 900) - 300, y = y0 + t * (620 + (i % 5) * 90), a = i * 1.3 + t * (6 + (i % 4) * 2);
      if (y < 20 || y > 980) continue;
      p.poly(tf([[-15, -8], [15, -8], [15, 8], [-15, 8]], x + 30 * Math.sin(a), y, a, 1, 1), cols[i % cols.length], 4);
    }
  };
  const fxToga = (p) => {
    p.poly(ellPts(300, 560, 150, 60, 180, 360, 0, 24), "#25242c", 12);
    p.poly([[70, 500], [300, 430], [530, 500], [300, 570]], "#3a3944", 12);
    p.stroke([[300, 500], [470, 520], [478, 640]], 9, "#e2be55"); p.ell(478, 660, 14, 30, "#e2be55", 6); p.dot(300, 500, 14, "#e2be55");
  };
  const fxPaper = (p, stamp = "", col = "#d63b34") => {
    const g = p.g, b = rrect(130, 250, 470, 750, 8);
    p.poly(rrect(142, 266, 482, 766, 8), "#00000030", 0); p.poly(b, "#fffdf6", 12);
    p.stroke([[170, 310], [330, 310]], 16, "#5a5866");
    for (let i = 0; i < 6; i++) p.stroke([[170, 370 + i * 42], [430 - (i % 3) * 40, 370 + i * 42]], 8, "#a9a7b4");
    if (stamp) {
      g.save(); g.translate(300, 590); g.rotate(-0.2);
      const lines = stamp.split("|"), px = lines.length > 1 ? 70 : 96, w = Math.max(...lines.map((s) => { g.font = FONT(px); return g.measureText(s).width; })) + 44, h = lines.length * px * 1.05 + 30;
      g.lineWidth = 10; g.strokeStyle = col; g.strokeRect(-w / 2, -h / 2, w, h);
      lines.forEach((s, i) => text(g, s, 0, (i - (lines.length - 1) / 2) * px * 1.05 + 4, px, col));
      g.restore();
    }
  };
  const fxExclaim = (p, col = "#d63b34") => text(p.g, "!", 300, 500, 380, col, 900, 26, "#ffffff");
  const fxSpeed = (p, t = 0) => { for (let i = 0; i < 7; i++) { const y = 300 + i * 62, x0 = 60 + ((i * 97 + t * 400) % 200); p.stroke([[x0, y], [x0 + 220 + (i % 3) * 60, y]], 12, "#ffffffcc"); } };
  const fxSawdust = (p, t = 0) => {
    for (let i = 0; i < 16; i++) { const a = rad(200 + (i * 53) % 140), d = (40 + (i * 37) % 120) * (0.3 + t), y = 520 + d * Math.sin(a) + 260 * t * t; p.ell(300 + d * Math.cos(a) * 1.5, y, 9 - 4 * t, 7 - 3 * t, i % 3 ? "#e6c58f" : "#f4ddb0", 3); }
  };
  const fxGlow = (p, col = "255,214,130") => {
    const g = p.g, gr = g.createRadialGradient(300, 500, 0, 300, 500, 300);
    gr.addColorStop(0, `rgba(${col},0.85)`); gr.addColorStop(0.35, `rgba(${col},0.38)`); gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr; g.fillRect(0, 200, 600, 600);
  };
  const fxBaby = (p, expr = "grin") => babyAt(p, 320, 520, 5.2, rad(-10), expr);
  const fxNum = (p, s, col = "#ffffff") => text(p.g, s, 300, 500, 300, col, 900, 24);
  const fxArrow = (p, col = "#f4c531") => p.poly([[120, 440], [360, 440], [360, 360], [500, 500], [360, 640], [360, 560], [120, 560]], col, 14);
  const fxRain = (p, t = 0) => { for (let i = 0; i < 26; i++) { const x = (i * 97) % 600, y = ((i * 211 + t * 1000) % 1000); p.stroke([[x, y], [x - 14, y + 60]], 6, "#cfe6ffbb"); } };
  const fxTear = (p) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
  const fxKnock = (p, t = 0) => { for (const a of [-40, 0, 40]) { const b = rad(a), r0 = 60 + 60 * t, r1 = 130 + 90 * t; p.stroke([[300 + r0 * Math.sin(b), 500 - r0 * Math.cos(b)], [300 + r1 * Math.sin(b), 500 - r1 * Math.cos(b)]], 16 * (1 - 0.5 * t)); } };
  const fxBuku = (p) => {
    p.poly(rrect(140, 330, 400, 690, 14), "#3f6fb0", 14); p.stroke([[182, 334], [182, 686]], 9, "#2c4f82");
    p.poly(rrect(218, 400, 368, 492, 8), "#fffdf6", 8); p.stroke([[240, 432], [348, 432]], 7, "#9a98a4"); p.stroke([[240, 462], [318, 462]], 7, "#9a98a4");
    const a = rad(30), X = 440, Y = 520;
    p.poly(tf([[-18, -190], [18, -190], [18, 120], [-18, 120]], X, Y, a, 1, 1), "#f2c230", 10);
    p.poly(tf([[-18, 120], [18, 120], [0, 174]], X, Y, a, 1, 1), "#ecc097", 10); p.poly(tf([[-7, 152], [7, 152], [0, 174]], X, Y, a, 1, 1), "#2a2420", 0);
    p.poly(tf([[-18, -190], [18, -190], [18, -158], [-18, -158]], X, Y, a, 1, 1), "#e8475f", 10);
  };
  const fxUang = (p) => { for (const d of [-26, 0, 26]) { const b = tf(rrect(-74, -170, 74, 70, 10), 300, 600, rad(d), 1, 1); p.poly(b, d ? "#8fbf7a" : "#a9d08f", 10); const c = tf([[0, -50]], 300, 600, rad(d), 1, 1)[0]; p.ell(c[0], c[1], 36, 36, "#e9f3dc", 6); } };
  return { PEOPLE, personFront, headY, babyAt, fxCalendar, fxCheck, fxCross, fxCoin, fxHeart, fxSpark, fxQ, fxSweat, fxBubble, fxBookCandy, fxMoth, fxConfetti, fxToga,
    fxPaper, fxExclaim, fxSpeed, fxSawdust, fxGlow, fxBaby, fxNum, fxArrow, fxRain, fxTear, fxKnock, fxBuku, fxUang };
})();
export const PEOPLE = INDO.PEOPLE, personFront = INDO.personFront, headY = INDO.headY, fxCalendar = INDO.fxCalendar, fxCheck = INDO.fxCheck, fxCross = INDO.fxCross,
  fxCoin = INDO.fxCoin, fxHeart = INDO.fxHeart, fxSpark = INDO.fxSpark, fxQ = INDO.fxQ, fxSweat = INDO.fxSweat, fxBubble = INDO.fxBubble, fxBookCandy = INDO.fxBookCandy,
  fxMoth = INDO.fxMoth, fxConfetti = INDO.fxConfetti, fxToga = INDO.fxToga, fxPaper = INDO.fxPaper, fxExclaim = INDO.fxExclaim, fxSpeed = INDO.fxSpeed,
  fxSawdust = INDO.fxSawdust, fxGlow = INDO.fxGlow, fxBaby = INDO.fxBaby, fxNum = INDO.fxNum, fxArrow = INDO.fxArrow, fxRain = INDO.fxRain, fxTear = INDO.fxTear, fxKnock = INDO.fxKnock, fxBuku = INDO.fxBuku, fxUang = INDO.fxUang;
