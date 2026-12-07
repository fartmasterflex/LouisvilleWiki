// --- js/three/landmarks.js ---
// The caricature: Louisville's greatest hits, oversized, soft-shaded and outlined, west (left) to east (right).
// House style: rounded, slightly leaning storybook shapes; cel shading (toon.js); a warm ink outline.
// Static scenery is merged by material into a few meshes; the moving gags are small groups.
import * as THREE from 'three';
import { toon } from './toon.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { beam } from './shapes.js';

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
const _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), _c2 = new THREE.Color(), _ctr = new THREE.Vector3(), _sz = new THREE.Vector3();
const smooth01 = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------------------------------------------------------------
// ROUNDED BOX: soft corners read as "toy", not "low poly"
// ---------------------------------------------------------------
export function roundedBox(w, h, d, r = .1, seg = 6) {
    r = Math.max(0, Math.min(r, w / 2 - .002, h / 2 - .002, d / 2 - .002));
    const g = new THREE.BoxGeometry(2, 2, 2, seg, seg, seg);
    g.deleteAttribute('uv');
    g.deleteAttribute('normal');
    const pos = g.attributes.position, half = [w / 2, h / 2, d / 2];
    const flat = 1 / 3;     // the middle third of each edge stays flat
    const v = [0, 0, 0], inner = [0, 0, 0];
    for (let i = 0; i < pos.count; i++) {
        v[0] = pos.getX(i); v[1] = pos.getY(i); v[2] = pos.getZ(i);
        for (let k = 0; k < 3; k++) {
            const a = Math.abs(v[k]), s = Math.sign(v[k]);
            const hk = half[k] - r;
            v[k] = s * (a <= flat ? (a / flat) * hk : hk + (a - flat) / (1 - flat) * r);
            inner[k] = Math.max(-hk, Math.min(hk, v[k]));
        }
        const dx = v[0] - inner[0], dy = v[1] - inner[1], dz = v[2] - inner[2];
        const L = Math.hypot(dx, dy, dz);
        if (L > 1e-6) { v[0] = inner[0] + dx / L * r; v[1] = inner[1] + dy / L * r; v[2] = inner[2] + dz / L * r; }
        pos.setXYZ(i, v[0], v[1], v[2]);
    }
    const m = mergeVertices(g);
    g.dispose();
    m.computeVertexNormals();
    return m;
}

// ---------------------------------------------------------------
// KIT: collects coloured parts into merged meshes, plus a cartoon outline
// (an inverted hull: each part's back faces, grown by `inkT` in world units).
// Parts can lean and wobble (at(..., { lean, wob })) for the storybook look,
// and get a soft fake ambient-occlusion tint near the ground.
// ---------------------------------------------------------------
const INK = 1.7;   // outline weight multiplier
export class Kit {
    constructor({ ink = true, inkT = .14, round = true, ao = true } = {}) {
        this.buckets = {};
        this.inkGeos = [];
        this.ink = ink;
        this.inkT = inkT;
        this.round = round;
        this.ao = ao;
        this.ps = 1;
        this.parent = new THREE.Matrix4();
        this.bend = null;
    }
    // parent transform for the next parts (position, y-rotation, uniform scale) + optional lean/wobble
    at(x = 0, y = 0, z = 0, ry = 0, s = 1, bend = null) {
        this.parent.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(0, ry, 0)), _s.set(s, s, s));
        this.ps = s;
        this.bend = bend ? { x, y, z, lean: 0, leanZ: 0, wob: 0, H: 8, ph: x * .37, ...bend } : null;
        return this;
    }
    _bend(geo) {
        const b = this.bend;
        if (!b) return;
        const p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const ry = Math.max(0, p.getY(i) - b.y), t = ry / b.H;
            p.setX(i, p.getX(i) + b.lean * t * t + Math.sin(ry * .9 + b.ph) * b.wob * t);
            p.setZ(i, p.getZ(i) + b.leanZ * t * t);
        }
    }
    add(geo, color, o = {}) {
        const { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, bucket = 'paint', ink = true } = o;
        const sx = (o.sx ?? 1) * s, sy = (o.sy ?? 1) * s, sz = (o.sz ?? 1) * s;
        let g = geo.index ? geo.toNonIndexed() : geo.clone();
        if (o.hull !== geo) geo.dispose();
        for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
        if (!g.attributes.normal) g.computeVertexNormals();
        _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)).premultiply(this.parent);
        if (ink && this.ink) {
            const src = o.hull ? (o.hull.index ? o.hull.toNonIndexed() : o.hull) : g;
            src.computeBoundingBox();
            src.boundingBox.getCenter(_ctr);
            src.boundingBox.getSize(_sz);
            const t = INK * (o.inkT ?? this.inkT) / this.ps;
            const h = new THREE.BufferGeometry();
            h.setAttribute('position', src.attributes.position.clone());
            if (o.hull) { if (src !== o.hull) src.dispose(); o.hull.dispose(); }
            h.translate(-_ctr.x, -_ctr.y, -_ctr.z);
            h.scale(1 + 2 * t / Math.max(_sz.x * sx, .03), 1 + 2 * t / Math.max(_sz.y * sy, .03), 1 + 2 * t / Math.max(_sz.z * sz, .03));
            h.translate(_ctr.x, _ctr.y, _ctr.z);
            h.applyMatrix4(_m);
            this._bend(h);
            this.inkGeos.push(h);
        }
        g.applyMatrix4(_m);
        this._bend(g);
        if (this.bend) g.computeVertexNormals();
        // colour, with a touch of variation and a soft darkening toward the ground
        const n = g.attributes.position.count, col = new Float32Array(n * 3), pos = g.attributes.position;
        _c.set(color);
        if (o.jitter) _c.offsetHSL((Math.random() - .5) * o.jitter * .1, 0, (Math.random() - .5) * o.jitter * .12);
        const ao = this.ao && o.ao !== false;
        for (let i = 0; i < n; i++) {
            const k = ao ? .74 + .26 * smooth01(-.2, 2.4, pos.getY(i)) : 1;
            col[i * 3] = _c.r * k; col[i * 3 + 1] = _c.g * k; col[i * 3 + 2] = _c.b * (k * .92 + .08);
        }
        g.setAttribute('color', new THREE.BufferAttribute(col, 3));
        (this.buckets[bucket] ||= []).push(g);
        return g;
    }
    // outline for geometry that is already in world space (the downtown towers)
    inkOnly(worldGeo, t = this.inkT) {
        if (!this.ink) return;
        t *= INK;
        worldGeo.computeBoundingBox();
        worldGeo.boundingBox.getCenter(_ctr);
        worldGeo.boundingBox.getSize(_sz);
        const src = worldGeo.index ? worldGeo.toNonIndexed() : worldGeo;
        const h = new THREE.BufferGeometry();
        h.setAttribute('position', src.attributes.position.clone());
        if (src !== worldGeo) src.dispose();
        h.translate(-_ctr.x, -_ctr.y, -_ctr.z);
        h.scale(1 + 2 * t / Math.max(_sz.x, .03), 1 + 2 * t / Math.max(_sz.y, .03), 1 + 2 * t / Math.max(_sz.z, .03));
        h.translate(_ctr.x, _ctr.y, _ctr.z);
        this.inkGeos.push(h);
    }
    // a rounded box (sharp if tiny, or in lite mode)
    box(w, h, d, color, o = {}) {
        const r = o.r ?? Math.min(.16, Math.min(w, h, d) * .22);
        if (!this.round || r < .035) return this.add(new THREE.BoxGeometry(w, h, d), color, o);
        return this.add(roundedBox(w, h, d, r, 6), color, { ...o, hull: roundedBox(w, h, d, r, 2) });
    }
    cyl(rt, rb, h, seg, color, o) { return this.add(new THREE.CylinderGeometry(rt, rb, h, this.round ? Math.max(seg, 14) : seg), color, o); }
    cone(r, h, seg, color, o) { return this.add(new THREE.ConeGeometry(r, h, seg), color, o); }
    ball(r, color, o, ws = 16, hs = 12) { return this.add(new THREE.SphereGeometry(r, this.round ? ws : Math.min(ws, 8), this.round ? hs : Math.min(hs, 6)), color, o); }
    capsule(r, len, color, o) { return this.add(new THREE.CapsuleGeometry(r, len, 4, this.round ? 12 : 6), color, o); }
    beam(a, b, r, color, o = {}) { return this.add(beam(a, b, r, this.round ? 8 : 5), color, o); }
    // gable roof: triangle (w wide, h tall) running d deep along z, with a little overhang lip
    gable(w, h, d, color, o) {
        const s = new THREE.Shape();
        s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0);
        const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: this.round, bevelThickness: .06, bevelSize: .06, bevelSegments: 2 });
        g.translate(0, 0, -d / 2);
        return this.add(g, color, o);
    }
    // an arch-topped shape (windows, doors, gates), facing +z
    arch(w, h, color, o) {
        const s = new THREE.Shape(), r = w / 2;
        s.moveTo(-r, 0); s.lineTo(-r, h - r); s.absarc(0, h - r, r, Math.PI, 0, true); s.lineTo(r, 0); s.lineTo(-r, 0);
        return this.add(new THREE.ShapeGeometry(s, 10), color, { ink: false, ...o });
    }
    // framed windows on a face pointing +z (parent frame): frame, glass, sill, optional shutters / flower box
    windows(x0, y0, z, cols, rows, dx, dy, w, h, o = {}) {
        const lit = o.lit ?? .6, rnd = o.rnd || Math.random;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
            const x = x0 + c * dx, y = y0 + r * dy;
            const on = rnd() < lit;
            if (o.frame !== false) this.add(new THREE.PlaneGeometry(w + .14, h + .14), o.frame ?? 0xfbf5e8, { x, y, z, ink: false, ao: false });
            if (o.arch) this.arch(w, h, 0xffffff, { x, y: y - h / 2, z: z + .01, bucket: on ? 'glass' : 'glassOff' });
            else this.add(new THREE.PlaneGeometry(w, h), 0xffffff, { x, y, z: z + .01, bucket: on ? 'glass' : 'glassOff', ink: false });
            if (o.mullion !== false && w > .3) this.add(new THREE.PlaneGeometry(.05, h), o.frame ?? 0xfbf5e8, { x, y, z: z + .02, ink: false, ao: false });
            if (o.sill !== false) this.box(w + .26, .09, .14, o.frame ?? 0xfbf5e8, { x, y: y - h / 2 - .05, z: z + .06, ink: false });
            if (o.shutters) [-1, 1].forEach(sd => this.add(new THREE.PlaneGeometry(w * .42, h), o.shutters, { x: x + sd * (w / 2 + w * .26), y, z: z + .01, ink: false }));
            if (o.flowers && r === 0) {
                this.box(w + .1, .18, .2, 0x8a5a36, { x, y: y - h / 2 - .14, z: z + .12, ink: false });
                for (let f = 0; f < 4; f++) this.ball(.07, [0xff5f7e, 0xffd23f, 0xff8fb1, 0xffffff][f], { x: x - w / 2 + .1 + f * (w - .2) / 3, y: y - h / 2 - .02, z: z + .16, ink: false, ao: false }, 6, 4);
            }
        }
    }
    // a round, cheerful "lollipop" tree
    tree(x, z, s = 1, cols = [0x5e9e4a, 0x77b356, 0x8fc764], y = 0) {
        this.cyl(.11 * s, .16 * s, 1.3 * s, 6, 0x8a5a36, { x, y: y + .65 * s, z, ink: false });
        const n = this.round ? 3 : 1;
        for (let i = 0; i < n; i++) {
            const a = i * 2.1 + x;
            this.ball((.72 - i * .1) * s, cols[i % cols.length], { x: x + Math.cos(a) * .32 * s * (i ? 1 : 0), y: y + (1.55 + i * .35) * s, z: z + Math.sin(a) * .25 * s * (i ? 1 : 0), inkT: .07, ao: false }, 12, 9);
        }
    }
    build(target, mats, inkMat) {
        const out = {};
        for (const [k, list] of Object.entries(this.buckets)) {
            if (!list.length) continue;
            const g = mergeGeometries(list);
            list.forEach(x => x.dispose());
            const m = new THREE.Mesh(g, mats[k] || mats.paint);
            target.add(m);
            out[k] = m;
        }
        if (this.inkGeos.length) {
            const g = mergeGeometries(this.inkGeos);
            this.inkGeos.forEach(x => x.dispose());
            out.ink = new THREE.Mesh(g, inkMat);
            target.add(out.ink);
        }
        this.buckets = {};
        this.inkGeos = [];
        return out;
    }
}

// Outline every opaque mesh in a ready-made group (the Belle, the billboard frame)
export function inkify(root, inkMat, t = .05) {
    root.updateMatrixWorld(true);
    const meshes = [];
    root.traverse(o => { if (o.isMesh && o.material && !o.material.transparent && o.material.visible !== false && !o.material.isMeshBasicMaterial) meshes.push(o); });
    meshes.forEach(m => {
        const g = m.geometry;
        g.computeBoundingBox();
        const bb = g.boundingBox, size = bb.getSize(new THREE.Vector3()), ctr = bb.getCenter(new THREE.Vector3());
        const ws = m.getWorldScale(new THREE.Vector3());
        const h = new THREE.Mesh(g, inkMat);
        h.position.copy(ctr);
        h.scale.set(1 + 2 * t * INK / Math.max(size.x * ws.x, .03), 1 + 2 * t * INK / Math.max(size.y * ws.y, .03), 1 + 2 * t * INK / Math.max(size.z * ws.z, .03));
        // scale about the bbox centre: shift geometry by -ctr via a child pivot
        const pivot = new THREE.Group();
        pivot.position.copy(ctr);
        pivot.scale.copy(h.scale);
        h.position.set(-ctr.x, -ctr.y, -ctr.z);
        h.scale.set(1, 1, 1);
        pivot.add(h);
        m.add(pivot);
    });
}

// A small canvas label, for signs
function labelTexture(text, { w = 256, h = 64, bg = '#141414', fg = '#ffe27a', font = '700 40px "Space Mono", monospace', border = null } = {}) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d');
    const paint = () => {
        x.fillStyle = bg; x.fillRect(0, 0, w, h);
        if (border) { x.strokeStyle = border; x.lineWidth = 6; x.strokeRect(5, 5, w - 10, h - 10); }
        x.fillStyle = fg; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillText(text, w / 2, h / 2 + 2);
        t.needsUpdate = true;
    };
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    paint();
    document.fonts?.ready.then(paint);
    return t;
}

const hitBox = (w, h, d, x, y, z, parent) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false }));
    m.position.set(x, y, z);
    parent.add(m);
    return m;
};

// storybook palette
export const P = {
    white: 0xfbf5e8, cream: 0xf3e6c8, stone: 0xdccfb2, brick: 0xc0583f, darkBrick: 0x93402f,
    red: 0xd3283b, gold: 0xf2b632, green: 0x3d8a55, grass: 0x8cc265, lawn: 0xa6d16e, dirt: 0xc98d58,
    slate: 0x515a78, ink: 0x2a2238, purple: 0x8a5cc2, teal: 0x2fa59b, mustard: 0xf0b23a, pink: 0xf5a3c0,
    sky: 0x7cc4e4, mint: 0xa6e3c0, orange: 0xf08a3c, wood: 0x8a5a36, black: 0x2b2733, peach: 0xf7c59f,
    lilac: 0xc9b2ec, coral: 0xf27a6a, navy: 0x2f3f74, sage: 0x9db88a,
};

// ===============================================================
export function buildCaricature({ scene, lite = false, rnd = Math.random, puffTex, egg = () => { }, addNeon = () => { } }) {
    const full = !lite;
    const kit = new Kit({ ink: full, inkT: .12, round: full });
    const clickables = [];
    const updaters = [];
    const acts = {};
    const click = (obj, fn, when) => clickables.push({ obj, fn, when });
    const smokeSpots = [];     // chimneys that puff

    // materials
    const paintMat = toon({ vertexColors: true });
    const glassMat = toon({ vertexColors: true, color: 0x6f86a6, emissive: 0xffc96b, emissiveIntensity: 0 });
    const glassOffMat = toon({ vertexColors: true, color: 0x6f86a6 });
    const witchMat = toon({ vertexColors: true, emissive: 0x39ff6a, emissiveIntensity: 0 });
    const goldMat = toon({ vertexColors: true, emissive: 0x6a4600 });
    const inkMat = new THREE.MeshBasicMaterial({ color: P.ink, side: THREE.BackSide });
    const mats = { paint: paintMat, glass: glassMat, glassOff: glassOffMat, witch: witchMat, gold: goldMat };
    const sub = (o = {}) => new Kit({ ink: full, round: full, ...o });
    const dyn = (k, target) => k.build(target, mats, inkMat);   // build a moving group's own meshes

    const winOpts = { rnd };
    const greens = [[0x5e9e4a, 0x77b356, 0x8fc764], [0x4f8f4f, 0x67a85a, 0x84c06a], [0x6a9e3e, 0x86b84a, 0xa3cf5e]];

    // -----------------------------------------------------------
    // BACK HILLS (Olmsted green, rolling across the horizon, dotted with trees)
    // -----------------------------------------------------------
    const hillMat = toon({ color: 0x9fc08a });
    const hillFarMat = toon({ color: 0xb4cba6 });
    const hills = [];
    for (let i = 0; i < 11; i++) {
        const far = i % 2 === 1;
        const x = -110 + i * 21 + rnd() * 6;
        const h = new THREE.Mesh(new THREE.SphereGeometry(1, full ? 40 : 16, full ? 16 : 8), far ? hillFarMat : hillMat);
        h.scale.set(15 + rnd() * 8, (far ? 9 : 6) + rnd() * 4, 9);
        h.position.set(x, -2, far ? -108 - rnd() * 6 : -94 - rnd() * 6);
        scene.add(h);
        hills.push(h);
    }
    kit.at();
    for (let i = 0; i < (full ? 70 : 24); i++) {
        const x = -96 + rnd() * 196, z = -62 - rnd() * 26;
        kit.tree(x, z, .9 + rnd() * .8, greens[i % 3]);
    }

    // -----------------------------------------------------------
    // CHURCHILL DOWNS: the Twin Spires, the grandstand, the track
    // -----------------------------------------------------------
    const CD = { x: -66, z: -20 };
    kit.at(CD.x, 0, CD.z);
    kit.box(18, 3, 5.4, P.white, { y: 1.6 });                         // lower stand
    kit.box(18.4, .3, 5.8, P.cream, { y: 3.15 });
    kit.box(17, 2, 4.4, P.white, { y: 4.2, z: -.4 });                 // upper stand
    for (let i = 0; i < 13; i++) {
        kit.arch(.8, 1.5, 0x5a6b8c, { x: -7.8 + i * 1.3, y: .5, z: 2.71 });           // arcade
        kit.box(.22, 1.9, .22, P.cream, { x: -8.45 + i * 1.3, y: 1.15, z: 2.75, ink: false });
        kit.windows(-7.8 + i * 1.3, 4.3, 1.81, 1, 1, 0, 0, .55, .7, { ...winOpts, lit: .8, sill: false });
    }
    // the green roof canopy with a scalloped valance
    kit.box(18.8, .32, 6.6, P.green, { y: 5.45, z: .2, rx: -.07 });
    for (let i = 0; i < 24; i++) kit.add(new THREE.CylinderGeometry(.4, .4, .08, 14, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI), P.green, { x: -8.85 + i * .77, y: 5.25, z: 3.45, ink: false });
    kit.box(18, .5, .3, P.red, { y: 3.4, z: 2.9, ink: false });
    // the spires: square base, hexagonal steeple with dormers, gold ball and a pennant
    [-2.6, 2.6].forEach(sx => {
        kit.box(2.4, 3.2, 2.4, P.white, { x: sx, y: 7.1 });
        kit.box(2.8, .35, 2.8, P.cream, { x: sx, y: 8.8 });
        kit.windows(sx, 7.1, 1.21, 1, 1, 0, 0, .7, 1.2, { ...winOpts, arch: true, lit: .9, sill: false });
        kit.cone(1.5, 8.4, 6, 0xf7f1e4, { x: sx, y: 13.2 });
        kit.cone(1.53, 2.2, 6, 0x9fb3c8, { x: sx, y: 10.1, ink: false, sy: .1 });   // a painted band
        [0, 2.1, 4.2].forEach((a, j) => {
            const r = 1.05 - j * .2;
            kit.box(.42, .7, .35, P.white, { x: sx + Math.sin(a + .5) * r, y: 10.2 + j * 1.4, z: Math.cos(a + .5) * r, ry: a + .5, inkT: .05 });
            kit.cone(.32, .4, 4, 0xf7f1e4, { x: sx + Math.sin(a + .5) * r, y: 10.75 + j * 1.4, z: Math.cos(a + .5) * r, ry: a + .5 + Math.PI / 4, ink: false });
        });
        kit.ball(.38, P.gold, { x: sx, y: 17.6 });
        kit.cyl(.04, .04, 1.4, 4, P.ink, { x: sx, y: 18.5, ink: false });
        kit.add(new THREE.PlaneGeometry(.8, .45), P.red, { x: sx + .42, y: 18.9, ink: false });
    });
    kit.box(2.8, 1.6, 1.5, P.white, { y: 7.3 });                     // the bit between the spires
    kit.gable(3.2, 1.2, 1.6, P.green, { y: 8.1 });
    // bunting between the spires
    for (let i = 0; i < 11; i++) {
        const t = i / 10, x = -2.1 + t * 4.2, y = 9.4 - Math.sin(t * Math.PI) * .9;
        kit.add(new THREE.ConeGeometry(.16, .34, 3).rotateX(Math.PI), i % 2 ? P.white : P.red, { x, y, z: .2, ink: false, ao: false });
    }
    // flags on the roof
    [-8, -5, 5, 8].forEach((fx, i) => {
        kit.cyl(.05, .05, 2.4, 4, P.ink, { x: fx, y: 6.6, ink: false });
        kit.add(new THREE.PlaneGeometry(.9, .5), [P.red, P.gold, P.sky, P.green][i], { x: fx + .45, y: 7.5, ink: false });
    });
    // track + infield (with roses) + white rails + the starting gate
    const TR = { x: CD.x, z: -11.6, rx: 9.6, rz: 3.6 };
    kit.at(TR.x, 0, TR.z);
    kit.add(new THREE.CylinderGeometry(1, 1, .3, 48), P.dirt, { y: .1, sx: TR.rx + 1.3, sz: TR.rz + 1.3, inkT: .08 });
    kit.add(new THREE.CylinderGeometry(1, 1, .36, 48), P.grass, { y: .12, sx: TR.rx - 1.3, sz: TR.rz - 1.3, ink: false });
    kit.add(new THREE.TorusGeometry(1, .035, 4, 64).rotateX(Math.PI / 2), 0xffffff, { y: .8, sx: TR.rx + 1.25, sz: TR.rz + 1.25, ink: false });
    kit.add(new THREE.TorusGeometry(1, .035, 4, 64).rotateX(Math.PI / 2), 0xffffff, { y: .8, sx: TR.rx - 1.25, sz: TR.rz - 1.25, ink: false });
    for (let i = 0; i < 40; i++) {
        const a = i / 40 * Math.PI * 2;
        kit.box(.06, .55, .06, 0xffffff, { x: Math.cos(a) * (TR.rx + 1.25), y: .55, z: Math.sin(a) * (TR.rz + 1.25), ink: false });
    }
    for (let i = 0; i < 9; i++) {
        kit.ball(.36, 0x3f8a4a, { x: -5 + i * 1.25, y: .55, z: 0, ink: false, sy: .8 }, 10, 8);
        kit.ball(.12, P.red, { x: -5 + i * 1.25, y: .85, z: .25, ink: false, ao: false }, 6, 4);   // the roses
    }
    kit.box(2.2, 1.1, 1, 0x3f8a4a, { x: 5.4, y: .65, z: TR.rz - .1 });                         // starting gate
    for (let i = 0; i < 5; i++) kit.box(.06, 1, .9, P.white, { x: 4.4 + i * .5, y: .65, z: TR.rz - .1, ink: false });

    // horse + jockey
    const horse = new THREE.Group();
    scene.add(horse);
    const hk = new THREE.Group();          // body, bobs while it runs
    horse.add(hk);
    const HK = sub({ inkT: .05 });
    const bay = 0x8a4b27, mane = 0x2a1a14;
    HK.capsule(.44, 1.15, bay, { y: 1.55, rz: Math.PI / 2 });
    HK.capsule(.22, .75, bay, { x: .88, y: 2.05, rz: -.75 });
    HK.capsule(.2, .5, bay, { x: 1.35, y: 2.38, rz: -1.75 });
    HK.ball(.13, 0xf3e6c8, { x: 1.62, y: 2.34, z: 0, ink: false }, 8, 6);                   // blaze
    HK.box(.1, .85, .14, mane, { x: .72, y: 2.25, rz: -.7 });
    HK.capsule(.1, .8, mane, { x: -1.05, y: 1.35, rz: -1.0 });
    [-.08, .08].forEach(z => HK.cone(.06, .2, 6, bay, { x: 1.15, y: 2.72, z }));
    [-.12, .12].forEach(z => HK.ball(.045, P.ink, { x: 1.32, y: 2.5, z, ink: false }, 6, 4));
    // jockey: red/gold silks, helmet, crouched
    HK.capsule(.25, .35, P.red, { x: .25, y: 2.38, rz: -1.1 });
    HK.box(.18, .2, .52, P.gold, { x: .28, y: 2.4, rz: -.35, inkT: .03 });
    HK.ball(.21, P.gold, { x: .64, y: 2.74 });
    HK.ball(.14, P.peach, { x: .74, y: 2.62, ink: false });
    HK.capsule(.08, .35, 0xf2f2f2, { x: .05, y: 2.0, z: .28, rz: Math.PI / 2 });
    HK.capsule(.08, .35, 0xf2f2f2, { x: .05, y: 2.0, z: -.28, rz: Math.PI / 2 });
    HK.box(.18, .4, .18, P.black, { x: -.12, y: 1.86, z: .3 });
    HK.add(new THREE.PlaneGeometry(.55, .5), 0x2a2a2a, { x: -.35, y: 1.6, z: .45, ink: false });
    HK.add(new THREE.CircleGeometry(.18, 14), 0xffffff, { x: -.35, y: 1.6, z: .46, ink: false });
    dyn(HK, hk);
    const legs = [[.55, .2], [.55, -.2], [-.55, .2], [-.55, -.2]].map(([x, z]) => {
        const leg = new THREE.Group();
        leg.position.set(x, 1.3, z);
        const LK = sub({ inkT: .04 });
        LK.capsule(.09, .85, bay, { y: -.55 });
        LK.box(.2, .14, .22, mane, { y: -1.1 });
        dyn(LK, leg);
        hk.add(leg);
        return leg;
    });
    horse.scale.setScalar(1.2);
    const run = { a: 1.2, sprint: 0 };
    const horseHit = hitBox(26, 20, 14, CD.x, 7, CD.z + 2, scene);
    const sprint = () => { if (run.sprint <= 0) run.sprint = 4.2; egg('horse'); };
    click(horseHit, sprint);
    acts.horse = sprint;
    updaters.push((dt, T, E) => {
        const fast = run.sprint > 0;
        run.sprint = Math.max(0, run.sprint - dt);
        run.a += (fast ? 1.5 : .16) * E.k * dt;
        const ca = Math.cos(run.a), sa = Math.sin(run.a);
        horse.position.set(TR.x + ca * TR.rx, .22 + E.floodY, TR.z + sa * TR.rz);
        horse.rotation.y = -Math.atan2(TR.rz * ca, -TR.rx * sa);
        const gait = T * (fast ? 22 : 8) * E.k;
        legs.forEach((l, i) => { l.rotation.z = Math.sin(gait + (i < 2 ? 0 : Math.PI) + (i % 2) * .6) * (fast ? .9 : .45); });
        hk.position.y = Math.abs(Math.sin(gait)) * (fast ? .25 : .1);
        hk.rotation.z = Math.sin(gait) * (fast ? .06 : .03);
    });

    // -----------------------------------------------------------
    // OLD LOUISVILLE: painted-lady Victorians + the Witches' Tree
    // -----------------------------------------------------------
    const vics = [
        { x: -53.6, c: P.purple, t: P.mustard, h: 5.8, turret: true, lean: .25 },
        { x: -49.6, c: P.teal, t: P.pink, h: 5.1, lean: -.2 },
        { x: -46, c: P.mustard, t: P.purple, h: 6.2, turret: true, lean: .3 },
        { x: -42.1, c: P.coral, t: P.cream, h: 5.3, lean: -.15 },
    ];
    vics.forEach((v, i) => {
        const z = -16 - (i % 2) * 1.6;
        kit.at(v.x, 0, z, 0, 1, { lean: v.lean, wob: .05, H: v.h + 2.5 });
        kit.box(3.2, .5, 3.6, P.stone, { y: .25 });                      // foundation
        kit.box(3.2, v.h, 3.4, v.c, { y: v.h / 2 + .4 });
        kit.box(3.5, .22, 3.7, v.t, { y: v.h + .45 });                    // cornice
        kit.gable(3.8, 2.5, 3.9, P.slate, { y: v.h + .5 });
        kit.gable(3.0, 1.9, .2, v.t, { y: v.h + .6, z: 1.95, ink: false });  // gable face in trim colour
        kit.add(new THREE.CircleGeometry(.4, 20), 0xffffff, { y: v.h + 1.35, z: 2.07, bucket: 'glass', ink: false });
        // gingerbread: a row of little scallops under the eaves
        for (let k = 0; k < 9; k++) kit.ball(.12, v.t, { x: -1.6 + k * .4, y: v.h + .28, z: 1.78, sz: .4, ink: false, ao: false }, 8, 6);
        // bay window
        kit.box(1.4, 2.4, .6, v.c, { x: -.75, y: 2.2, z: 1.9 });
        kit.box(1.6, .2, .8, v.t, { x: -.75, y: 3.5, z: 1.95 });
        kit.windows(-.75, 2.2, 2.21, 1, 1, 0, 0, .9, 1.4, { ...winOpts, frame: v.t, lit: .8 });
        // upper windows with shutters
        kit.windows(-.75, 4.4, 1.71, 2, Math.max(1, Math.floor((v.h - 3.6) / 1.4)), 1.5, 1.4, .55, .9, { ...winOpts, frame: v.t, shutters: P.navy, flowers: i % 2 === 0 });
        // porch: roof, turned posts, rail, steps, door
        kit.box(1.7, .18, 1.3, v.t, { x: .85, y: 2.2, z: 2.25 });
        [.1, 1.6].forEach(px => kit.cyl(.07, .07, 1.8, 8, v.t, { x: px, y: 1.3, z: 2.75, ink: false }));
        kit.box(1.6, .08, .08, v.t, { x: .85, y: 1.1, z: 2.78, ink: false });
        for (let k = 0; k < 6; k++) kit.box(.04, .55, .04, v.t, { x: .2 + k * .27, y: .82, z: 2.78, ink: false });
        kit.box(1, .2, .5, P.stone, { x: .85, y: .1, z: 2.9 });
        kit.arch(.6, 1.35, 0x5a2a3a, { x: .85, y: .5, z: 1.72 });
        // chimney
        kit.box(.5, 1.6, .5, P.darkBrick, { x: 1, y: v.h + 2.1, z: -.6 });
        kit.box(.62, .14, .62, P.stone, { x: 1, y: v.h + 2.95, z: -.6 });
        smokeSpots.push(new THREE.Vector3(v.x + 1 + v.lean, v.h + 3.2, z - .6));
        if (v.turret) {
            kit.cyl(.95, .95, v.h + .9, 20, v.c, { x: 1.75, y: (v.h + .9) / 2 + .2, z: 1.2 });
            kit.cyl(1.05, 1.05, .2, 20, v.t, { x: 1.75, y: v.h + .7, z: 1.2 });
            kit.windows(1.75, v.h - .7, 2.16, 1, 1, 0, 0, .45, .8, { ...winOpts, frame: v.t, sill: false, mullion: false });
            kit.cone(1.2, 2.9, 20, P.slate, { x: 1.75, y: v.h + 2.2, z: 1.2 });
            kit.cone(1.22, .5, 20, v.t, { x: 1.75, y: v.h + 1.15, z: 1.2, ink: false, sy: .4 });
            kit.ball(.16, P.gold, { x: 1.75, y: v.h + 3.75, z: 1.2 });
        }
        // a picket fence and a tree in the yard
        kit.at(v.x, 0, z);
        for (let k = 0; k < 12; k++) kit.box(.07, .5, .05, 0xffffff, { x: -1.7 + k * .31, y: .3, z: 3.5, ink: false });
        kit.box(3.6, .05, .05, 0xffffff, { y: .42, z: 3.5, ink: false });
    });
    // the tree: gnarled, leafless, a little sinister
    const WT = { x: -45.6, z: -10.6 };
    const TK = sub({ inkT: .06 });
    const trunkCol = 0x5b4636;
    const branch = (a, dir, len, r, depth) => {
        const b = a.clone().addScaledVector(dir, len);
        TK.beam(a, b, r, trunkCol, { bucket: 'witch' });
        TK.ball(r * 1.04, trunkCol, { x: b.x, y: b.y, z: b.z, bucket: 'witch', ink: false }, 8, 6);
        if (depth <= 0) {
            // little curly twig ends
            TK.ball(r * 1.3, trunkCol, { x: b.x + dir.x * .1, y: b.y + .05, z: b.z, bucket: 'witch', ink: false }, 6, 4);
            return;
        }
        const n = depth > 2 ? 2 : 3;
        for (let i = 0; i < n; i++) {
            const d = dir.clone().add(new THREE.Vector3((rnd() - .5) * 1.6, (rnd() - .2) * .9, (rnd() - .5) * .9)).normalize();
            branch(b, d, len * (.62 + rnd() * .2), r * .62, depth - 1);
        }
    };
    const base = new THREE.Vector3(0, 0, 0), k1 = new THREE.Vector3(.55, 1.6, 0), k2 = new THREE.Vector3(-.3, 2.9, .2);
    TK.beam(base, k1, .58, trunkCol, { bucket: 'witch' });
    TK.beam(k1, k2, .46, trunkCol, { bucket: 'witch' });
    TK.ball(.52, trunkCol, { x: k1.x, y: k1.y, z: k1.z, bucket: 'witch', ink: false }, 10, 8);
    TK.add(new THREE.ConeGeometry(1, .9, 12), trunkCol, { y: .3, bucket: 'witch' });   // root flare
    TK.add(new THREE.CircleGeometry(.22, 14), 0x1a1418, { x: .35, y: 1.4, z: .52, ry: .3, ink: false });   // a knot-hole face...
    branch(k2, new THREE.Vector3(.7, .6, 0).normalize(), 1.6, .32, 4);
    branch(k2, new THREE.Vector3(-.8, .5, .1).normalize(), 1.5, .3, 4);
    branch(k2, new THREE.Vector3(0, 1, -.2).normalize(), 1.4, .3, 3);
    // trinkets people leave, on strings
    [[.9, 3.4, .3, P.red], [-1.4, 3.6, .2, P.gold], [.2, 4.6, .3, P.purple], [-.6, 2.6, .5, P.mint], [1.3, 4.2, -.2, P.pink]].forEach(([x, y, z, c]) => {
        TK.add(new THREE.CylinderGeometry(.008, .008, .35, 3), 0x333333, { x, y: y + .2, z, ink: false });
        TK.ball(.13, c, { x, y, z, ink: false, ao: false }, 8, 6);
    });
    TK.add(new THREE.CylinderGeometry(1.6, 1.6, .12, 24), 0x6e5a42, { y: .06, ink: false });   // mulch ring
    const witchTree = new THREE.Group();
    witchTree.position.set(WT.x, .1, WT.z);
    witchTree.scale.setScalar(1.25);
    dyn(TK, witchTree);
    scene.add(witchTree);
    const witchSparks = [];
    for (let i = 0; i < (full ? 16 : 6); i++) {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0x6dff8a, transparent: true, opacity: 0, depthWrite: false, fog: false }));
        s.visible = false;
        s.scale.setScalar(.7);
        scene.add(s);
        witchSparks.push({ s, ph: rnd() * 6, r: 1.6 + rnd() * 1.6 });
    }
    let witchGlow = 0;
    const witchHit = hitBox(5, 7, 4, WT.x, 3.4, WT.z, scene);
    const clickWitch = () => { witchGlow = 4; egg('witch'); };
    click(witchHit, clickWitch);
    acts.witch = clickWitch;
    updaters.push((dt, T, E) => {
        witchGlow = Math.max(0, witchGlow - dt);
        const g = Math.max(E.N * .35, Math.min(1, witchGlow)) * (E.N > .5 ? 1 : .6);
        witchMat.emissiveIntensity = g * (.6 + .4 * Math.sin(T * 6));
        witchTree.rotation.z = witchGlow > 0 ? Math.sin(T * 30) * .02 * Math.min(1, witchGlow) : 0;
        witchSparks.forEach((w, i) => {
            const on = g > .3;
            w.s.visible = on;
            if (!on) return;
            const a = T * .8 + w.ph;
            w.s.position.set(WT.x + Math.cos(a) * w.r, 2.6 + ((T * .5 + w.ph) % 4), WT.z + Math.sin(a) * w.r * .6);
            w.s.material.opacity = g * (.5 + .5 * Math.sin(T * 3 + i));
        });
    });

    // -----------------------------------------------------------
    // GERMANTOWN SHOTGUN HOUSES (long, skinny, gable to the street, candy colours)
    // -----------------------------------------------------------
    const sgCols = [[P.sky, P.white], [P.pink, P.white], [P.mint, P.coral], [P.mustard, P.white], [P.lilac, P.mustard], [P.peach, P.teal]];
    const doors = [];
    sgCols.forEach(([c, t], i) => {
        const x = -38.6 + i * 1.75, z = -12.6 - (i % 2) * .3;
        kit.at(x, 0, z, 0, 1, { lean: (i % 3 - 1) * .12, wob: .03, H: 4 });
        kit.box(1.55, .35, 5.4, P.stone, { y: .18 });
        kit.box(1.45, 2.4, 5.4, c, { y: 1.55 });
        kit.gable(1.75, 1.2, 5.7, i % 2 ? P.slate : 0x8a4a3a, { y: 2.75 });
        kit.gable(1.35, .9, .12, t, { y: 2.8, z: 2.78, ink: false });        // painted gable face
        kit.add(new THREE.CircleGeometry(.17, 14), 0xffffff, { y: 3.2, z: 2.86, bucket: 'glass', ink: false });
        kit.box(1.65, .12, .8, t, { y: 2.45, z: 3.05 });                     // porch roof
        [-.68, .68].forEach(px => kit.cyl(.05, .05, 2, 8, t, { x: px, y: 1.4, z: 3.35, ink: false }));
        kit.box(1.4, .24, .8, P.stone, { y: .3, z: 3.1 });                   // stoop
        kit.box(1.2, .12, .4, P.stone, { y: .08, z: 3.6, ink: false });
        kit.windows(.36, 1.75, 2.71, 1, 1, 0, 0, .42, .8, { ...winOpts, frame: t, shutters: i % 2 ? P.navy : P.green, lit: .7, flowers: i % 3 === 0 });
        if (i % 2 === 0) {
            kit.box(.32, .9, .32, P.darkBrick, { x: .3, y: 3.6, z: -1 });
            smokeSpots.push(new THREE.Vector3(x + .3, 4.1, z - 1));
        }
        const door = new THREE.Group();
        door.position.set(x - .58, .45, z + 2.73);
        const dm = new THREE.Mesh(new THREE.BoxGeometry(.46, 1.2, .06).translate(.23, .6, 0), toon({ color: [P.red, P.teal, P.purple][i % 3] }));
        door.add(dm);
        scene.add(door);
        doors.push(door);
    });
    const sgHit = hitBox(11, 4.5, 6, -34.2, 2, -12.6, scene);
    const door = { t: -1 };
    const clickShotgun = () => { if (door.t < 0) door.t = 0; egg('shotgun'); };
    click(sgHit, clickShotgun);
    acts.shotgun = clickShotgun;
    updaters.push((dt) => {
        if (door.t < 0) return;
        door.t += dt;
        doors.forEach((d, i) => {
            const u = Math.max(0, Math.min(1, (door.t - i * .08) / .35));
            const back = Math.max(0, Math.min(1, (door.t - 2.2 - i * .05) / .5));
            d.rotation.y = -1.7 * (u - back);
        });
        if (door.t > 3.2) door.t = -1;
    });

    // -----------------------------------------------------------
    // MAG BAR (Magnolia Bar & Grill), with a car parked inside it
    // -----------------------------------------------------------
    const MB = { x: -26.6, z: -13.8 };
    kit.at(MB.x, 0, MB.z, 0, 1, { lean: -.15, wob: .04, H: 5 });
    kit.box(4.8, 4.8, 4.2, P.darkBrick, { y: 2.5 });
    kit.box(5, .35, 4.4, 0x4a3a33, { y: 5 });
    for (let k = 0; k < 9; k++) kit.box(.5, .22, .3, 0x4a3a33, { x: -2.2 + k * .55, y: 5.25, ink: false });   // crenellated parapet
    kit.box(4.9, .25, .2, P.cream, { y: 2.75, z: 2.15 });
    kit.windows(-1.4, 3.75, 2.11, 3, 1, 1.4, 0, .7, .8, { ...winOpts, lit: .85, frame: P.cream });
    // the hole: rubble around where the car went in
    [[-.9, .3, 2.4], [.9, .25, 2.5], [-.3, .2, 2.8], [.4, .45, 2.3], [1.3, .2, 2.7], [-1.3, .18, 2.6]].forEach(([x, y, z], i) => kit.box(.42, .3, .3, i % 2 ? P.darkBrick : 0xa8523f, { x, y, z, ry: i, rz: i * .4, inkT: .04 }));
    kit.box(2.7, 1.8, .14, 0x15131a, { y: 1.1, z: 2.12, ink: false, r: 0 });
    const magTex = labelTexture('MAG BAR', { w: 256, h: 64, bg: '#141414', fg: '#7dffd2', border: '#ff5fa8' });
    const magSign = new THREE.Mesh(new THREE.PlaneGeometry(2.7, .68), new THREE.MeshBasicMaterial({ map: magTex, toneMapped: false }));
    magSign.position.set(MB.x - .3, 3.25, MB.z + 2.26);
    scene.add(magSign);
    const openTex = labelTexture('OPEN', { w: 128, h: 64, bg: '#1a0d14', fg: '#ff4fa3', font: '700 40px "Space Mono", monospace' });
    const openSign = new THREE.Mesh(new THREE.PlaneGeometry(.7, .34), new THREE.MeshBasicMaterial({ map: openTex, toneMapped: false }));
    openSign.position.set(MB.x + 1.4, 3.75, MB.z + 2.14);
    scene.add(openSign);
    addNeon(new THREE.BoxGeometry(2.8, .75, .05).translate(MB.x - .3, 3.25, MB.z + 2.22), false);
    // the back half of a sedan, nose-first into the wall
    const car = new THREE.Group();
    const CK = sub({ inkT: .045 });
    CK.box(1.95, .85, 2.5, 0x3d7fc7, { y: .7, r: .28 });
    CK.box(1.65, .72, 1.3, 0x3d7fc7, { y: 1.4, z: -.35, r: .28 });
    CK.add(new THREE.PlaneGeometry(1.4, .5), 0xbfe0f5, { y: 1.42, z: .32, rx: -.3, ink: false, ao: false });     // rear window
    CK.box(2, .26, .22, 0xc9c9c9, { y: .38, z: 1.28, r: .1 });                                                 // bumper
    CK.add(new THREE.PlaneGeometry(.6, .2), 0xf3e6c8, { y: .7, z: 1.27, ink: false });                          // plate
    [-.95, .95].forEach(x => {
        CK.add(new THREE.CylinderGeometry(.38, .38, .32, 18).rotateZ(Math.PI / 2), P.black, { x, y: .4, z: .5 });
        CK.add(new THREE.CylinderGeometry(.2, .2, .34, 14).rotateZ(Math.PI / 2), 0xd8d8d8, { x, y: .4, z: .5, ink: false });
    });
    dyn(CK, car);
    const tail = [-.72, .72].map(x => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(.38, .22, .05), new THREE.MeshBasicMaterial({ color: 0x5a0d0d, toneMapped: false }));
        m.position.set(x, .95, 1.26);
        car.add(m);
        return m;
    });
    car.position.set(MB.x + .1, .1, MB.z + 2.7);
    car.rotation.set(-.07, .14, .04);
    scene.add(car);
    const hazard = { t: 0 };
    const magHit = hitBox(5, 5.4, 6, MB.x, 2.5, MB.z + 1.2, scene);
    const clickMag = () => { hazard.t = 4; egg('magbar'); };
    click(magHit, clickMag);
    acts.magbar = clickMag;
    updaters.push((dt, T, E) => {
        hazard.t = Math.max(0, hazard.t - dt);
        const on = hazard.t > 0 ? Math.sin(T * 14) > 0 : E.N > .5;
        tail.forEach(t => t.material.color.setHex(on ? (hazard.t > 0 ? 0xffb020 : 0xff2a2a) : 0x5a0d0d));
        car.position.y = .1 + (hazard.t > 0 ? Math.abs(Math.sin(T * 20)) * .05 : 0);
        openSign.material.color.setScalar(Math.sin(T * 1.3) > -.7 ? 1 : .35);
    });

    // -----------------------------------------------------------
    // MAIN STREET: Ali Center + the red Schwinn, the golden David
    // -----------------------------------------------------------
    const AC = { x: -21, z: -16.6 };
    kit.at(AC.x, 0, AC.z);
    kit.box(6.2, 7.2, 4.2, 0xece6da, { y: 3.7 });
    kit.box(6.6, .35, 4.6, 0x8a8c95, { y: 7.4 });
    kit.box(2.4, 1.2, 2.4, 0xece6da, { x: 1.6, y: 8.1, z: -.4 });
    // the colourful tile facade (rounded tiles, a few sticking out)
    const tiles = [P.red, P.gold, P.sky, P.green, P.orange, P.purple, P.white, P.pink];
    for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) {
        if (rnd() < .28) continue;
        kit.box(.74, .9, .12 + (rnd() < .2 ? .14 : 0), tiles[Math.floor(rnd() * tiles.length)], { x: -2.6 + c * .86, y: 1.4 + r * .98, z: 2.12, ink: false, r: .06 });
    }
    // the bike (Oct 1954: Cassius Clay's red Schwinn, stolen)
    const bike = new THREE.Group();
    const BK = sub({ inkT: .035 });
    [-.62, .62].forEach(x => {
        BK.add(new THREE.TorusGeometry(.48, .07, 8, 24), P.black, { x, y: .5 });
        BK.add(new THREE.TorusGeometry(.3, .015, 3, 16), 0xd8d8d8, { x, y: .5, ink: false });
    });
    BK.beam(new THREE.Vector3(-.62, .5, 0), new THREE.Vector3(0, .55, 0), .06, P.red);
    BK.beam(new THREE.Vector3(0, .55, 0), new THREE.Vector3(.5, 1.05, 0), .06, P.red);
    BK.beam(new THREE.Vector3(-.62, .5, 0), new THREE.Vector3(-.2, 1.05, 0), .06, P.red);
    BK.beam(new THREE.Vector3(-.2, 1.05, 0), new THREE.Vector3(.5, 1.05, 0), .07, P.red);
    BK.beam(new THREE.Vector3(.62, .5, 0), new THREE.Vector3(.5, 1.3, 0), .05, 0xd8d8d8);
    BK.box(.12, .06, .8, 0xd8d8d8, { x: .5, y: 1.32 });
    BK.box(.45, .12, .2, P.black, { x: -.22, y: 1.15 });
    BK.add(new THREE.CylinderGeometry(.5, .5, .04, 16, 1, false, 0, Math.PI).rotateX(Math.PI / 2), P.red, { x: .62, y: .55, ink: false });   // fender
    BK.ball(.08, 0xffe680, { x: .64, y: 1.2, ink: false }, 8, 6);
    dyn(BK, bike);
    bike.position.set(AC.x + 3.8, .2, AC.z + 5.7);
    bike.rotation.y = -.5;
    bike.scale.setScalar(1.35);
    scene.add(bike);
    const bikeState = { gone: 0 };
    const bikeHit = hitBox(2.6, 2.4, 2.2, AC.x + 3.8, 1, AC.z + 5.7, scene);
    const clickBike = () => { if (bikeState.gone > 0) return; bikeState.gone = 20; egg('redbike'); };
    click(bikeHit, clickBike, () => bikeState.gone <= 0);
    const acHit = hitBox(6.4, 7.6, 4.4, AC.x, 3.8, AC.z, scene);
    click(acHit, () => egg('alicenter'));
    acts.bike = clickBike;
    updaters.push((dt) => {
        if (bikeState.gone <= 0) return;
        bikeState.gone -= dt;
        const away = bikeState.gone > 1 ? Math.min(1, (20 - bikeState.gone) / .35) : bikeState.gone;
        bike.scale.setScalar(1.35 * (1 - away));
        bike.position.x = AC.x + 3.8 + away * 6;
        bike.rotation.z = -away * 1.5;
        bike.visible = away < .99;
        if (bikeState.gone <= 0) { bike.scale.setScalar(1.35); bike.position.x = AC.x + 3.8; bike.rotation.z = 0; bike.visible = true; }
    });

    // the golden David on his plinth
    const DV = { x: -12.6, z: -9.5 };
    const DK = sub({ inkT: .045 });
    DK.box(1.6, 1.1, 1.6, P.stone, { y: .55 });
    DK.box(1.8, .2, 1.8, P.cream, { y: 1.15 });
    const G = 0xf4c63a;
    DK.capsule(.19, 1.4, G, { x: -.22, y: 2.1, bucket: 'gold' });
    DK.capsule(.19, 1.4, G, { x: .3, y: 2.1, rz: -.12, bucket: 'gold' });
    DK.ball(.42, G, { y: 3.1, sx: 1.1, sy: .7, sz: .8, bucket: 'gold' });
    DK.capsule(.42, .7, G, { y: 3.85, sx: 1.05, sz: .8, bucket: 'gold' });
    DK.ball(.33, G, { y: 4.95, bucket: 'gold' });
    for (let k = 0; k < 7; k++) DK.ball(.12, 0xd9a31b, { x: Math.cos(k) * .25, y: 5.15 + Math.sin(k * 2) * .05, z: Math.sin(k) * .22 - .05, bucket: 'gold', ink: false }, 8, 6);   // curls
    DK.capsule(.11, 1.1, G, { x: -.6, y: 3.6, rz: -.15, bucket: 'gold' });
    DK.capsule(.11, .9, G, { x: .52, y: 4.15, rz: 2.4, bucket: 'gold' });     // the sling arm, up at the shoulder
    const david = new THREE.Group();
    dyn(DK, david);
    david.position.set(DV.x, .1, DV.z);
    david.scale.setScalar(1.2);
    scene.add(david);
    const davidSpin = { t: -1 };
    const davidHit = hitBox(2, 7, 2, DV.x, 3.4, DV.z, scene);
    const clickDavid = () => { if (davidSpin.t < 0) davidSpin.t = 0; egg('david'); };
    click(davidHit, clickDavid);
    acts.david = clickDavid;
    updaters.push((dt) => {
        if (davidSpin.t < 0) return;
        davidSpin.t += dt;
        const u = davidSpin.t;
        david.rotation.y = u < .6 ? Math.PI * (u / .6) : u < 2.2 ? Math.PI : u < 2.8 ? Math.PI * (1 + (u - 2.2) / .6) : 0;
        david.position.y = .1 + (u < 2.8 ? Math.abs(Math.sin(u * 8)) * .08 : 0);
        if (u >= 2.8) { davidSpin.t = -1; david.rotation.y = 0; david.position.y = .1; }
    });

    // -----------------------------------------------------------
    // SLUGGER MUSEUM (the bat itself lives in hero.js) + WHISKEY ROW
    // -----------------------------------------------------------
    kit.at(-9.4, 0, -14.2, 0, 1, { lean: .1, wob: .03, H: 5 });
    kit.box(4.6, 4.6, 3.8, P.brick, { y: 2.4 });
    kit.box(4.9, .35, 4.1, P.cream, { y: 4.8 });
    kit.windows(-1.5, 1.7, 1.91, 3, 2, 1.5, 1.45, .7, .9, { ...winOpts, frame: P.cream, arch: true });
    const slugSign = new THREE.Mesh(new THREE.PlaneGeometry(3.6, .58), new THREE.MeshBasicMaterial({ map: labelTexture('SLUGGER', { bg: '#7a1d14', fg: '#fff3da', border: '#f2b632' }), toneMapped: false }));
    slugSign.position.set(-9.4, 4.2, -12.25);
    scene.add(slugSign);
    // Whiskey Row: cast-iron fronts, arched windows, cornices with brackets, striped awnings
    const wr = [[P.cream, 4.8, P.green], [P.brick, 5.4, P.red], [0xe0caa0, 5, P.navy], [P.darkBrick, 5.6, P.mustard], [P.cream, 4.6, P.teal]];
    wr.forEach(([c, h, aw], i) => {
        kit.at(-4.6 + i * 1.78, 0, -13.4, 0, 1, { lean: (i % 2 ? .1 : -.08), wob: .03, H: h });
        kit.box(1.72, h, 3.4, c, { y: h / 2 + .1 });
        kit.box(1.9, .3, 3.6, 0x6d6457, { y: h + .15 });
        for (let k = 0; k < 4; k++) kit.box(.12, .22, .2, 0x6d6457, { x: -.75 + k * .5, y: h - .1, z: 1.75, ink: false });
        kit.windows(-.4, 2.6, 1.71, 2, 2, .8, 1.3, .42, .85, { ...winOpts, arch: true, frame: P.white });
        kit.add(new THREE.PlaneGeometry(1.4, 1.2), 0xffffff, { y: .85, z: 1.72, bucket: 'glass', ink: false });   // shopfront
        for (let k = 0; k < 4; k++) kit.box(.42, .08, .7, k % 2 ? aw : P.white, { x: -.63 + k * .42, y: 1.7, z: 2, rx: .45, ink: false, r: .03 });   // awning stripes
    });
    // barrel pyramid on the sidewalk
    const BR = sub({ inkT: .045 });
    const barrel = (k, o) => {
        k.add(new THREE.CylinderGeometry(.5, .5, 1.15, 18).rotateZ(Math.PI / 2), 0x9a5b2f, { ...o, ry: Math.PI / 2 });
        k.add(new THREE.CylinderGeometry(.54, .54, .3, 18).rotateZ(Math.PI / 2), 0xa8683a, { ...o, ry: Math.PI / 2, ink: false });   // the bulge
        [-.36, .36].forEach(dz => k.add(new THREE.TorusGeometry(.53, .035, 6, 20), 0x3a3a3a, { ...o, z: (o.z || 0) + dz, ink: false }));
        k.add(new THREE.CircleGeometry(.44, 18), 0xc28a52, { ...o, z: (o.z || 0) + .58, ink: false });
    };
    [4, 3, 2].forEach((n, r) => {
        for (let i = 0; i < n; i++) barrel(BR, { x: (i - (n - 1) / 2) * 1.08, y: .5 + r * .92 });
    });
    const barrels = new THREE.Group();
    dyn(BR, barrels);
    const BARZ = -10;
    barrels.position.set(-1.6, .1, BARZ);
    scene.add(barrels);
    const topBarrel = new THREE.Group();
    const TB = sub({ inkT: .045 });
    barrel(TB, {});
    dyn(TB, topBarrel);
    const TBHOME = new THREE.Vector3(-1.6, .1 + .5 + 3 * .92, BARZ);
    topBarrel.position.copy(TBHOME);
    scene.add(topBarrel);
    const roll = { t: -1 };
    const barrelHit = hitBox(5, 4.4, 1.6, -1.6, 2, BARZ, scene);
    const wrHit = hitBox(9, 5.5, 3.6, -1.1, 2.8, -13.4, scene);
    const clickBarrels = () => { if (roll.t < 0) roll.t = 0; egg('barrels'); };
    click(barrelHit, clickBarrels);
    click(wrHit, clickBarrels);
    acts.barrels = clickBarrels;
    updaters.push((dt) => {
        if (roll.t < 0) return;
        roll.t += dt;
        const u = roll.t;
        if (u < 1.4) {
            const x = Math.min(u * 2.6, 3.6);
            const y = Math.max(.6, TBHOME.y - Math.max(0, x - .4) * 1.1);
            topBarrel.position.set(TBHOME.x + x, y + (x > 3 ? Math.abs(Math.sin(u * 14)) * .15 : 0), TBHOME.z + Math.max(0, u - .9) * 4);
            topBarrel.rotation.z = -u * 6;
        } else if (u < 4) {
            topBarrel.visible = false;
        } else {
            topBarrel.visible = true;
            topBarrel.position.copy(TBHOME);
            topBarrel.rotation.z = 0;
            roll.t = -1;
        }
    });

    // -----------------------------------------------------------
    // THE PALACE (Spanish-baroque crest, blade sign with chasing bulbs, marquee)
    // -----------------------------------------------------------
    const PL = { x: 6.2, z: -12.8 };
    kit.at(PL.x, 0, PL.z);
    kit.box(4.8, 6.6, 3.4, 0xe0b48a, { y: 3.4 });
    kit.box(5, .4, 3.6, 0xb57d55, { y: 6.8 });
    // the ornate crest over the facade
    const crest = new THREE.Shape();
    crest.moveTo(-2.2, 0); crest.bezierCurveTo(-2.2, .8, -1, .6, -.8, 1.2); crest.bezierCurveTo(-.5, 2, .5, 2, .8, 1.2); crest.bezierCurveTo(1, .6, 2.2, .8, 2.2, 0); crest.lineTo(-2.2, 0);
    kit.add(new THREE.ExtrudeGeometry(crest, { depth: .3, bevelEnabled: full, bevelThickness: .05, bevelSize: .05, bevelSegments: 2 }), 0xe0b48a, { y: 6.95, z: 1.2 });
    kit.ball(.25, P.gold, { y: 8.75, z: 1.35 });
    kit.windows(-1.4, 5, 1.71, 3, 1, 1.4, 0, .6, 1, { ...winOpts, arch: true, frame: 0xf3d7b0, lit: .9 });
    kit.box(4.6, 1, 1.5, 0x26222e, { y: 2.65, z: 2.35 });                 // marquee
    kit.box(.95, 4.6, .32, P.red, { x: 1.45, y: 5.7, z: 1.95 });            // blade sign
    kit.arch(1.8, 2, 0x3a2a3a, { y: .1, z: 1.72 });                        // doors
    const palTex = new THREE.CanvasTexture(document.createElement('canvas'));
    palTex.image.width = 64; palTex.image.height = 256;
    palTex.colorSpace = THREE.SRGBColorSpace;
    const pc = palTex.image.getContext('2d');
    const paintPalace = () => {
        pc.fillStyle = '#d3283b'; pc.fillRect(0, 0, 64, 256);
        pc.fillStyle = '#fff2c4'; pc.font = '700 38px "Space Mono", monospace'; pc.textAlign = 'center'; pc.textBaseline = 'middle';
        'PALACE'.split('').forEach((ch, i) => pc.fillText(ch, 32, 24 + i * 41));
        palTex.needsUpdate = true;
    };
    paintPalace();
    document.fonts?.ready.then(paintPalace);
    const blade = new THREE.Mesh(new THREE.PlaneGeometry(.8, 4.4), new THREE.MeshBasicMaterial({ map: palTex, toneMapped: false }));
    blade.position.set(PL.x + 1.45, 5.7, PL.z + 2.13);
    scene.add(blade);
    const marqTex = labelTexture('TONIGHT: LOUISVILLE', { w: 512, h: 64, bg: '#fff6dc', fg: '#141414', font: '700 34px "Space Mono", monospace' });
    const marq = new THREE.Mesh(new THREE.PlaneGeometry(4.3, .66), new THREE.MeshBasicMaterial({ map: marqTex, toneMapped: false }));
    marq.position.set(PL.x, 2.65, PL.z + 3.11);
    scene.add(marq);
    const MARQ = ['TONIGHT: LOUISVILLE', 'NOW SHOWING: DERBY', 'HOT BROWN THE MUSICAL', 'SOLD OUT: THUNDER', 'HELD OVER: WINTER'];
    let marqI = 0;
    const bulbPts = [];
    for (let i = 0; i < 24; i++) {
        const per = 2 * (.95 + 4.6), d = i / 24 * per;
        let x, y;
        if (d < .95) { x = -.47 + d; y = 2.3; } else if (d < 5.55) { x = .47; y = 2.3 - (d - .95); } else if (d < 6.5) { x = .47 - (d - 5.55); y = -2.3; } else { x = -.47; y = -2.3 + (d - 6.5); }
        bulbPts.push(new THREE.Vector3(PL.x + 1.45 + x, 5.7 + y, PL.z + 2.15));
    }
    for (let i = 0; i < 15; i++) bulbPts.push(new THREE.Vector3(PL.x - 2.15 + i * .307, 3.2, PL.z + 3.12));
    for (let i = 0; i < 15; i++) bulbPts.push(new THREE.Vector3(PL.x - 2.15 + i * .307, 2.1, PL.z + 3.12));
    const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.09, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), bulbPts.length);
    const tm = new THREE.Matrix4();
    bulbPts.forEach((p, i) => { tm.makeTranslation(p.x, p.y, p.z); bulbs.setMatrixAt(i, tm); bulbs.setColorAt(i, _c.setHex(0xffe08a)); });
    scene.add(bulbs);
    addNeon(new THREE.BoxGeometry(.95, 4.6, .32).translate(PL.x + 1.45, 5.7, PL.z + 1.95), false);
    let chase = 0;
    const palHit = hitBox(5, 9, 4.4, PL.x, 4.4, PL.z + .6, scene);
    const clickPalace = () => {
        chase = 2.5;
        marqI = (marqI + 1) % MARQ.length;
        const cx = marqTex.image.getContext('2d');
        cx.fillStyle = '#fff6dc'; cx.fillRect(0, 0, 512, 64);
        cx.fillStyle = '#141414'; cx.font = '700 34px "Space Mono", monospace'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
        cx.fillText(MARQ[marqI], 256, 34);
        marqTex.needsUpdate = true;
        egg('palace', MARQ[marqI]);
    };
    click(palHit, clickPalace);
    acts.palace = clickPalace;
    updaters.push((dt, T, E) => {
        chase = Math.max(0, chase - dt);
        const sp = chase > 0 ? 18 : 5;
        for (let i = 0; i < bulbPts.length; i++) {
            const on = Math.floor(T * sp - i) % 3 === 0;
            _c.setHex(on ? 0xfff1b0 : 0x8a7440).multiplyScalar(on ? .85 + E.N * .7 : 1);
            bulbs.setColorAt(i, _c);
        }
        bulbs.instanceColor.needsUpdate = true;
    });

    // -----------------------------------------------------------
    // WATERFRONT PARK (rolling lawns, lollipop trees, flags, a little fountain)
    // -----------------------------------------------------------
    kit.at();
    [[22, -10.8, 5, 2.4], [27, -12.2, 4, 2], [20, -15, 3.6, 1.8], [30.5, -10.6, 3, 1.6]].forEach(([x, z, r, h]) => {
        kit.add(new THREE.SphereGeometry(1, full ? 32 : 12, full ? 10 : 5, 0, Math.PI * 2, 0, Math.PI / 2), P.lawn, { x, y: -.2, z, sx: r, sy: h * .5, sz: r * .55, inkT: .08 });
    });
    for (let i = 0; i < 18; i++) {
        const x = 18.5 + rnd() * 13, z = -9.6 - rnd() * 7;
        kit.tree(x, z, .85 + rnd() * .5, greens[i % 3], .2);
    }
    kit.cyl(1.1, 1.3, .45, 20, P.stone, { x: 25, y: .3, z: -8.9 });             // fountain basin
    kit.cyl(.9, .9, .1, 20, 0x8fd0ea, { x: 25, y: .5, z: -8.9, ink: false });
    for (let i = 0; i < 3; i++) kit.cyl(.05, .06, 5, 6, 0xdedede, { x: 19 + i * 3.2, y: 2.6, z: -7.7, ink: false });
    const flags = [];
    for (let i = 0; i < 3; i++) {
        const f = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .8, 8, 1), toon({ color: [P.red, 0xffffff, 0x2a4ea0][i], side: THREE.DoubleSide }));
        f.position.set(19 + i * 3.2 + .72, 4.6, -7.7);
        scene.add(f);
        flags.push(f);
    }
    const jet = [];
    if (full) for (let i = 0; i < 8; i++) {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xd8f3ff, transparent: true, opacity: .7, depthWrite: false }));
        s.scale.setScalar(.5);
        scene.add(s);
        jet.push({ s, t: i / 8 });
    }
    updaters.push((dt, T, E) => {
        flags.forEach((f, i) => {
            const p = f.geometry.attributes.position;
            for (let k = 0; k < p.count; k++) { const x = p.getX(k) + .7; p.setZ(k, Math.sin(x * 4 - T * 6 + i) * .12 * x); }
            p.needsUpdate = true;
        });
        jet.forEach((j, i) => {
            j.t = (j.t + dt * .7) % 1;
            const a = i * 2.4;
            j.s.position.set(25 + Math.cos(a) * j.t * .7, .55 + Math.sin(j.t * Math.PI) * 1.5 + E.floodY, -8.9 + Math.sin(a) * j.t * .4);
            j.s.material.opacity = .75 * (1 - j.t) * (1 - E.N * .5);
        });
    });

    // -----------------------------------------------------------
    // THE WATER TOWER (1860), with the 1937 high-water line
    // -----------------------------------------------------------
    const WTW = { x: 36.5, z: -13 };
    kit.at(WTW.x, 0, WTW.z);
    kit.cyl(3.6, 3.8, .8, 32, P.stone, { y: .4 });
    kit.cyl(3.35, 3.35, .45, 32, P.white, { y: 4.55 });
    kit.cyl(3.45, 3.45, .2, 32, P.cream, { y: 4.85, ink: false });
    for (let i = 0; i < 16; i++) {                                       // the portico columns + balustrade statues
        const a = i / 16 * Math.PI * 2;
        kit.cyl(.17, .21, 3.6, 10, P.white, { x: Math.cos(a) * 2.95, y: 2.6, z: Math.sin(a) * 2.95, inkT: .06 });
        kit.box(.42, .2, .42, P.cream, { x: Math.cos(a) * 2.95, y: 4.3, z: Math.sin(a) * 2.95, ink: false });
        if (i % 2 === 0) {
            kit.capsule(.13, .42, 0xe9e5da, { x: Math.cos(a) * 3.05, y: 5.4, z: Math.sin(a) * 3.05, inkT: .04 });
            kit.ball(.12, 0xe9e5da, { x: Math.cos(a) * 3.05, y: 5.85, z: Math.sin(a) * 3.05, ink: false }, 8, 6);
        }
    }
    kit.cyl(1.7, 2, 3.8, 20, P.white, { y: 2.6 });                      // pump house core
    kit.cyl(.85, 1.15, 10.5, 24, P.white, { y: 9.9 });                  // the column
    [6.2, 8.6, 11, 13.4].forEach(y => kit.cyl(1.05 - (y - 6) * .02, 1.05 - (y - 6) * .02, .2, 24, P.cream, { y, ink: false }));
    kit.cyl(1.35, 1.35, .4, 24, P.cream, { y: 9.2 });
    kit.cyl(1.1, 1.1, .4, 24, P.cream, { y: 15.2 });
    kit.cyl(.75, .75, 1.7, 16, P.white, { y: 16.25 });                  // lantern
    kit.windows(0, 16.25, .76, 1, 1, 0, 0, .42, .9, { ...winOpts, lit: 1, arch: true, sill: false, mullion: false });
    kit.ball(.95, 0x8ec2b8, { y: 17.2, sy: .9 });                       // copper-green dome
    kit.cyl(.12, .2, .8, 8, 0x8ec2b8, { y: 18.3 });
    kit.cyl(.03, .03, 1.6, 4, P.ink, { y: 19.6, ink: false });
    kit.add(new THREE.PlaneGeometry(.7, .4), P.red, { x: .35, y: 20, ink: false });
    // the 1937 line: a blue ring and a plaque, at "flood height"
    const FLOOD_H = 3.1;
    kit.add(new THREE.TorusGeometry(2.05, .08, 6, 40).rotateX(Math.PI / 2), 0x1a5cff, { y: FLOOD_H, ink: false });
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .42), new THREE.MeshBasicMaterial({ map: labelTexture('▼ 1937 ▼', { w: 256, h: 64, bg: '#1a5cff', fg: '#ffffff' }), toneMapped: false }));
    plaque.position.set(WTW.x, FLOOD_H + .42, WTW.z + 2.06);
    scene.add(plaque);
    addNeon(new THREE.CylinderGeometry(.85, 1.15, 10.5, 12).translate(WTW.x, 9.9, WTW.z), true);
    const flood = { t: -1, y: 0 };
    const towerHit = hitBox(7, 20, 7, WTW.x, 9, WTW.z, scene);
    const clickFlood = () => { if (flood.t < 0) flood.t = 0; egg('flood'); };
    click(towerHit, clickFlood);
    acts.flood = clickFlood;

    // -----------------------------------------------------------
    // CAVE HILL (gatehouse with its clock tower, headstones, obelisks, an angel)
    // -----------------------------------------------------------
    const CH = { x: 50, z: -19 };
    const hillY = (x, z) => Math.max(0, 3.4 * Math.sqrt(Math.max(0, 1 - (x / 10) ** 2 - (z / 6) ** 2))) - .35;
    kit.at(CH.x, 0, CH.z);
    kit.add(new THREE.SphereGeometry(1, full ? 40 : 14, full ? 14 : 6, 0, Math.PI * 2, 0, Math.PI / 2), 0x86b062, { y: -.3, sx: 10, sy: 3.4, sz: 6, inkT: .08 });
    for (let i = 0; i < (full ? 34 : 12); i++) {
        const a = rnd() * Math.PI * 2, r = 2 + rnd() * 6.5;
        const x = Math.cos(a) * r, z = Math.sin(a) * r * .5 + .5, y = hillY(x, z);
        if (i % 7 === 0) { kit.box(.32, 1.5, .32, 0xece8de, { x, y: y + .75, z }); kit.cone(.24, .45, 4, 0xece8de, { x, y: y + 1.72, z, ry: Math.PI / 4 }); }
        else { kit.box(.48, .5, .15, 0xe4e0d3, { x, y: y + .25, z, ry: (rnd() - .5) * .4, inkT: .04, r: .05 }); kit.add(new THREE.CylinderGeometry(.24, .24, .15, 14, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2 + Math.PI / 2), 0xe4e0d3, { x, y: y + .5, z, ry: 0, ink: false }); }
    }
    // a tiny angel and a mausoleum
    kit.box(1.6, 1.2, 1.2, 0xd8d2c2, { x: -4, y: hillY(-4, -1) + .6, z: -1 });
    kit.gable(1.9, .6, 1.4, 0xc8c2b2, { x: -4, y: hillY(-4, -1) + 1.2, z: -1 });
    kit.box(.5, .6, .5, P.stone, { x: 3, y: hillY(3, 1.5) + .3, z: 1.5 });
    kit.capsule(.14, .35, 0xf2efe6, { x: 3, y: hillY(3, 1.5) + .95, z: 1.5 });
    kit.ball(.12, 0xf2efe6, { x: 3, y: hillY(3, 1.5) + 1.35, z: 1.5, ink: false });
    [-1, 1].forEach(sd => kit.add(new THREE.SphereGeometry(.3, 10, 6, 0, Math.PI), 0xf2efe6, { x: 3 + sd * .2, y: hillY(3, 1.5) + 1.05, z: 1.4, ry: sd * 1.2, sx: .5, ink: false }));
    for (let i = 0; i < 6; i++) {
        const x = -7 + i * 2.8, z = -2.2 - rnd() * 1.5;
        kit.cone(.85, 3.4, 16, 0x3e6a42, { x, y: hillY(x, z) + 1.9, z });          // cedars
    }
    // gatehouse + clock tower out front (Romanesque: arches, rough stone, pyramid roof)
    kit.at(CH.x - 1, 0, CH.z + 7.6);
    kit.box(5.4, 2.5, 1.7, 0xc4b08e, { y: 1.35 });
    kit.arch(1.5, 1.9, 0x3a3230, { y: .1, z: .86 });
    kit.box(1.6, 5.8, 1.6, 0xcdb998, { y: 3.4 });
    kit.box(1.8, .25, 1.8, 0xb09a78, { y: 6.35 });
    kit.cone(1.25, 2, 4, P.slate, { y: 7.45, ry: Math.PI / 4 });
    kit.add(new THREE.CircleGeometry(.5, 24), 0xfff8e6, { y: 5.4, z: .82, ink: false, bucket: 'glass' });
    kit.add(new THREE.RingGeometry(.5, .58, 24), P.ink, { y: 5.4, z: .83, ink: false });
    kit.box(.05, .36, .02, P.ink, { y: 5.52, z: .85, ink: false, r: 0 });
    kit.box(.28, .05, .02, P.ink, { x: .1, y: 5.4, z: .85, ink: false, r: 0 });
    const chHit = hitBox(20, 8, 14, CH.x, 2.5, CH.z + 2, scene);
    click(chHit, () => egg('cavehill'));
    acts.cavehill = () => egg('cavehill');

    // -----------------------------------------------------------
    // GREAT BALLOON RACE (daytime)
    // -----------------------------------------------------------
    const balloons = [];
    if (full) [[-48, 19, -44, [P.red, P.gold]], [-6, 23, -52, [P.sky, 0xffffff]], [34, 20, -46, [P.purple, P.mint]], [70, 17, -48, [P.orange, P.white]]].forEach(([x, y, z, [a, b]], bi) => {
        const g = new THREE.Group();
        const BK2 = sub({ inkT: .07, ao: false });
        for (let i = 0; i < 10; i++) BK2.add(new THREE.SphereGeometry(2.2, 4, 18, i / 10 * Math.PI * 2, Math.PI / 5, 0, Math.PI * .8), i % 2 ? a : b, { sy: 1.2, ink: false });
        BK2.add(new THREE.SphereGeometry(2.25, 16, 12, 0, Math.PI * 2, 0, Math.PI * .8), 0x000000, { sy: 1.2, bucket: 'none' });
        BK2.cone(1.25, 1.3, 16, b, { y: -2.2, rz: Math.PI });
        BK2.box(.75, .6, .75, P.wood, { y: -3.65, r: .1 });
        [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]].forEach(([dx, dz]) => BK2.beam(new THREE.Vector3(dx, -3.4, dz), new THREE.Vector3(dx * 2.4, -2.5, dz * 2.4), .02, 0x5a4636, { ink: false }));
        BK2.buckets.none = [];        // only its outline
        dyn(BK2, g);
        g.position.set(x, y, z);
        scene.add(g);
        const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xffa630, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
        flame.position.set(0, -2.95, 0);
        flame.scale.setScalar(1.4);
        g.add(flame);
        const hit = hitBox(5, 8, 5, 0, -.8, 0, g);
        const b0 = { g, x, y, flame, burn: 0, lift: 0, ph: bi * 2.1 };
        click(hit, () => { b0.burn = 1.6; egg('balloon'); }, () => g.visible);
        balloons.push(b0);
    });
    acts.balloon = () => { if (balloons[1]) balloons[1].burn = 1.6; egg('balloon'); };
    updaters.push((dt, T, E) => {
        balloons.forEach(b => {
            b.burn = Math.max(0, b.burn - dt);
            b.lift = Math.max(0, b.lift + (b.burn > 0 ? 3.2 : -.7) * dt);
            b.g.position.x += dt * .5 * E.k;
            if (b.g.position.x > 100) b.g.position.x = -100;
            b.g.position.y = b.y + Math.sin(T * .4 + b.ph) * .8 + b.lift;
            b.g.rotation.z = Math.sin(T * .5 + b.ph) * .04;
            b.flame.material.opacity = b.burn > 0 ? .7 + Math.random() * .3 : 0;
            b.g.visible = E.N < .9;
            b.g.traverse(o => { if (o.material && o !== b.flame) { o.material.transparent = E.N > .02; o.material.opacity = 1 - E.N; } });
        });
    });

    // -----------------------------------------------------------
    // SWIMMERS: every few minutes, a row of heads bobs up out of the Ohio
    // (a cartoon nod to a certain Louisville album cover, not a copy of it)
    // -----------------------------------------------------------
    const swimmers = new THREE.Group();
    const SW = [[-4.4, 12.6, 0xe9c4a2, 0x2a211c], [-1.5, 15.2, 0xf0cfae, 0x5a3b22], [1.3, 13.4, 0xdcb08c, 0x1d1a18], [4.1, 16, 0xeccaa8, 0x3c2a1e]];
    const swimHeads = SW.map(([x, z, skin, hair], i) => {
        const h = new THREE.Group();
        const SK = sub({ inkT: .035, ao: false });
        SK.ball(.46, skin, { y: 0 });
        SK.add(new THREE.SphereGeometry(.49, 16, 8, 0, Math.PI * 2, 0, Math.PI * .45), hair, { y: .02, rx: -.25 });
        SK.ball(.06, P.ink, { x: -.15, y: .06, z: .42, ink: false }, 6, 4);
        SK.ball(.06, P.ink, { x: .15, y: .06, z: .42, ink: false }, 6, 4);
        SK.ball(.08, 0xf29a8a, { x: -.27, y: -.08, z: .36, ink: false, sz: .3 }, 6, 4);   // cheeks
        SK.ball(.08, 0xf29a8a, { x: .27, y: -.08, z: .36, ink: false, sz: .3 }, 6, 4);
        dyn(SK, h);
        h.position.set(x, -1, z);
        h.userData.ph = i * 1.3;
        swimmers.add(h);
        return h;
    });
    const ripples = swimHeads.map(h => {
        const r = new THREE.Mesh(new THREE.RingGeometry(.55, .68, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
        r.position.set(h.position.x, .32, h.position.z);
        swimmers.add(r);
        return r;
    });
    swimmers.visible = false;
    scene.add(swimmers);
    const swimHit = hitBox(11, 1.8, 5, 0, .3, 14.3, swimmers);
    const swim = { next: 45, t: -1 };
    const showSwimmers = () => { if (swim.t < 0) swim.t = 0; };
    click(swimHit, () => egg('swimmers'), () => swim.t > .8 && swim.t < 10);
    acts.swimmers = () => { showSwimmers(); egg('swimmers'); };
    updaters.push((dt, T, E) => {
        if (swim.t < 0) {
            swim.next -= dt;
            if (swim.next <= 0 && !E.reduced) { swim.next = 150 + Math.random() * 90; showSwimmers(); swimmers.position.x = E.swimX; }
            return;
        }
        if (swim.t === 0) swimmers.position.x = E.swimX;
        swim.t += dt;
        const u = swim.t;
        swimmers.visible = true;
        swimHeads.forEach((h, i) => {
            const up = Math.min(1, Math.max(0, (u - i * .18) / .6)) * Math.min(1, Math.max(0, (11 - u - i * .1) / .9));
            h.position.y = -1 + up * 1.18 + Math.sin(T * 1.7 + h.userData.ph) * .06 * up + E.floodY;
            h.rotation.z = Math.sin(T * 1.1 + h.userData.ph) * .08;
            const rp = ripples[i], ph = (T * .8 + i * .3) % 1;
            rp.position.y = .32 + E.floodY;
            rp.scale.setScalar(1 + ph * 1.4);
            rp.material.opacity = up * (1 - ph) * .6;
        });
        if (u > 12) { swim.t = -1; swimmers.visible = false; }
    });

    // -----------------------------------------------------------
    // HIGHLANDS / BARDSTOWN ROAD fill: small leaning houses behind the landmarks
    // -----------------------------------------------------------
    const fillCols = [0xeedcb6, 0xe0b893, 0xc4dccd, 0xf0c3b8, 0xd5c8ea, 0xe6dba6, 0xd27a5e, 0xa9cfe0];
    for (let i = 0, tries = 0; i < (full ? 74 : 30) && tries < 500; tries++) {
        const x = -86 + rnd() * 176, z = -31 - rnd() * 22;
        if (Math.abs(x - 7) < 11 && z > -40) continue;            // downtown towers
        if (Math.abs(x - CD.x) < 11 && z > -30) continue;
        const w = 1.6 + rnd() * 1.2, h = 1.4 + rnd() * 1.6, d = 2 + rnd();
        kit.at(x, 0, z, (rnd() - .5) * .3, 1, { lean: (rnd() - .5) * .5, wob: .04, H: h + 1 });
        kit.box(w, h, d, fillCols[i % fillCols.length], { y: h / 2 + .1, inkT: .09, jitter: 1 });
        kit.gable(w + .3, .9 + rnd() * .5, d + .2, i % 3 ? P.slate : 0x8a4a3a, { y: h + .1, inkT: .09 });
        if (rnd() < .7) kit.windows((rnd() - .5) * (w - .7), h * .55, d / 2 + .02, 1, 1, 0, 0, .38, .48, { ...winOpts, sill: false, mullion: false });
        if (rnd() < .2) { kit.box(.28, .7, .28, P.darkBrick, { x: w * .25, y: h + .7, z: -.2, ink: false }); smokeSpots.push(new THREE.Vector3(x + w * .25, h + 1.2, z - .2)); }
        i++;
    }

    // -----------------------------------------------------------
    // RIVER ROAD + RIVERWALK: a ribbon of road, lamp posts, and little cars
    // -----------------------------------------------------------
    const ROAD = { x0: -53, x1: 57, z: -7.55 };
    kit.at();
    kit.box(ROAD.x1 - ROAD.x0, .12, 1.2, 0x5b5866, { x: (ROAD.x0 + ROAD.x1) / 2, y: .22, z: ROAD.z, ink: false, r: .05 });
    for (let x = ROAD.x0 + 1; x < ROAD.x1; x += 1.6) kit.add(new THREE.PlaneGeometry(.7, .07).rotateX(-Math.PI / 2), 0xf3d75a, { x, y: .29, z: ROAD.z, ink: false, ao: false });
    const lamps = [];
    for (let x = ROAD.x0 + 2; x < ROAD.x1; x += 7) {
        if (Math.abs(x - 25) < 2) continue;
        kit.cyl(.05, .08, 2.2, 8, P.navy, { x, y: 1.3, z: -6.85, ink: false });
        kit.cyl(.12, .12, .1, 8, P.navy, { x, y: .25, z: -6.85, ink: false });
        lamps.push(new THREE.Vector3(x, 2.5, -6.85));
    }
    const lampMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(.2, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), lamps.length);
    lamps.forEach((p, i) => { tm.makeTranslation(p.x, p.y, p.z); lampMesh.setMatrixAt(i, tm); lampMesh.setColorAt(i, _c.setHex(0xfff2cf)); });
    scene.add(lampMesh);
    const lampGlow = lamps.map(p => {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xffd27a, transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
        s.position.copy(p);
        s.scale.setScalar(1.8);
        scene.add(s);
        return s;
    });
    const carCols = [P.red, P.sky, P.mustard, P.mint, P.lilac, P.orange, 0xffffff];
    const cars = [];
    for (let i = 0; i < (full ? 7 : 3); i++) {
        const g = new THREE.Group();
        const K = sub({ inkT: .04 });
        const col = carCols[i % carCols.length];
        const van = i % 4 === 3;
        K.box(1.5, .45, .78, col, { y: .42, r: .18 });
        K.box(van ? 1.3 : .85, .42, .7, col, { x: van ? -.05 : -.1, y: .8, r: .18 });
        K.add(new THREE.PlaneGeometry(van ? 1.1 : .7, .28), 0xbfe0f5, { x: van ? -.05 : -.1, y: .82, z: .356, ink: false, ao: false });
        K.add(new THREE.PlaneGeometry(van ? 1.1 : .7, .28), 0xbfe0f5, { x: van ? -.05 : -.1, y: .82, z: -.356, ry: Math.PI, ink: false, ao: false });
        [-.48, .48].forEach(x => [-.36, .36].forEach(z => K.add(new THREE.CylinderGeometry(.17, .17, .12, 14).rotateX(Math.PI / 2), P.black, { x, y: .2, z, ink: false })));
        dyn(K, g);
        const head = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xfff1b0, transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
        head.position.set(.85, .45, 0);
        head.scale.setScalar(.9);
        g.add(head);
        const dir = i % 2 ? 1 : -1;
        g.rotation.y = dir > 0 ? 0 : Math.PI;
        g.position.set(ROAD.x0 + rnd() * (ROAD.x1 - ROAD.x0), .22, ROAD.z + (dir > 0 ? .28 : -.28));
        scene.add(g);
        cars.push({ g, dir, v: 2.2 + rnd() * 1.6, head });
    }
    updaters.push((dt, T, E) => {
        lampGlow.forEach(s => { s.material.opacity = E.N * .75; s.visible = E.N > .02; });
        for (let i = 0; i < lamps.length; i++) lampMesh.setColorAt(i, _c.setHex(E.N > .5 ? 0xffe3a0 : 0xf4efe2));
        lampMesh.instanceColor.needsUpdate = true;
        cars.forEach(c => {
            c.g.position.x += c.dir * c.v * dt * E.k;
            if (c.g.position.x > ROAD.x1) c.g.position.x = ROAD.x0;
            if (c.g.position.x < ROAD.x0) c.g.position.x = ROAD.x1;
            const edge = Math.min(c.g.position.x - ROAD.x0, ROAD.x1 - c.g.position.x);
            c.g.scale.setScalar(Math.min(1, edge / 1.5));
            c.g.position.y = .22 + E.floodY * .9 + Math.abs(Math.sin(T * 9 + c.v)) * .02;
            c.head.material.opacity = E.N * .9;
        });
    });

    // -----------------------------------------------------------
    // CARDINALS: a little flock crosses the sky now and then
    // -----------------------------------------------------------
    const birds = [];
    const flock = new THREE.Group();
    scene.add(flock);
    for (let i = 0; i < 3; i++) {
        const b = new THREE.Group();
        const K = sub({ inkT: .03, ao: false });
        K.ball(.32, P.red, { sx: 1.4 });
        K.ball(.22, P.red, { x: .38, y: .14 });
        K.cone(.12, .3, 8, P.red, { x: .38, y: .38, rz: -.3 });                  // crest
        K.cone(.08, .2, 8, 0xf2a03a, { x: .62, y: .12, rz: -Math.PI / 2, ink: false });
        K.ball(.07, P.black, { x: .52, y: .12, z: 0, sx: .4, ink: false }, 6, 4);
        K.cone(.14, .5, 8, 0xa81c2c, { x: -.55, y: .05, rz: Math.PI / 2 + .2 });
        dyn(K, b);
        const wings = [-1, 1].map(sd => {
            const w = new THREE.Mesh(new THREE.SphereGeometry(.35, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), toon({ color: 0xb91f30 }));
            w.scale.set(1, .2, 1.4);
            w.position.set(0, .12, sd * .15);
            w.userData.sd = sd;
            b.add(w);
            return w;
        });
        b.position.set(i * -1.6, (i % 2) * .7, i * .8);
        flock.add(b);
        birds.push({ b, wings, ph: i * 1.7 });
    }
    flock.scale.setScalar(1.1);
    const fly = { next: 12, t: -1, y: 18, x0: 0 };
    flock.visible = false;
    updaters.push((dt, T, E) => {
        if (fly.t < 0) {
            fly.next -= dt;
            if (fly.next <= 0 && !E.reduced && E.N < .6) { fly.t = 0; fly.y = 15 + Math.random() * 7; fly.x0 = E.camX - 60; }
            flock.visible = false;
            return;
        }
        fly.t += dt;
        flock.visible = true;
        flock.position.set(fly.x0 + fly.t * 7, fly.y + Math.sin(fly.t * 1.3) * 1.2, -24);
        birds.forEach(B => {
            B.b.position.y = (B.ph % 2) * .5 + Math.sin(T * 3 + B.ph) * .25;
            B.wings.forEach(w => { w.rotation.x = w.userData.sd * (Math.sin(T * 14 + B.ph) * .9 + .2); });
        });
        if (fly.t > 18) { fly.t = -1; fly.next = 35 + Math.random() * 40; }
    });

    // -----------------------------------------------------------
    // CHIMNEY SMOKE
    // -----------------------------------------------------------
    const smoke = [];
    if (full) smokeSpots.forEach((p, i) => {
        for (let k = 0; k < 3; k++) {
            const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xf2efe9, transparent: true, opacity: 0, depthWrite: false }));
            scene.add(s);
            smoke.push({ s, p, t: (k / 3 + i * .17) % 1 });
        }
    });
    updaters.push((dt, T, E) => {
        smoke.forEach(m => {
            m.t = (m.t + dt * .22 * E.k) % 1;
            m.s.position.set(m.p.x + m.t * 1.2 + Math.sin(m.t * 6 + m.p.x) * .2, m.p.y + m.t * 2.6, m.p.z);
            m.s.scale.setScalar(.45 + m.t * 1.4);
            m.s.material.opacity = Math.sin(m.t * Math.PI) * .55;
            m.s.material.color.setHex(E.N > .5 ? 0x5e5a70 : 0xf2efe9);
        });
    });

    // -----------------------------------------------------------
    // GOATMAN (peeks from behind a trestle leg; hero.js owns the trestle + eyes)
    // -----------------------------------------------------------
    const goat = new THREE.Group();
    const GK = sub({ inkT: .05 });
    GK.capsule(.55, 1.4, 0x3a3330, { y: 1.4 });
    GK.ball(.5, 0x3a3330, { y: 2.9, sx: .9, sz: 1.2 });
    GK.cone(.25, .5, 8, 0x3a3330, { y: 2.5, z: .5, rx: 1.9 });
    [-1, 1].forEach(sd => GK.add(new THREE.TorusGeometry(.35, .08, 6, 14, Math.PI * 1.2), 0xd8cfb6, { x: .32 * sd, y: 3.4, ry: Math.PI / 2, rz: sd > 0 ? .2 : -.2 }));
    dyn(GK, goat);
    scene.add(goat);

    // -----------------------------------------------------------
    // build the merged statics
    // -----------------------------------------------------------
    const statics = kit.build(scene, mats, inkMat);

    // -----------------------------------------------------------
    // RIVER LIFE: a towboat shoving coal barges, a duck family, a kayaker,
    // and at night the lamps and towers smear warm streaks across the water
    // -----------------------------------------------------------
    const tow = new THREE.Group();
    {
        const K = sub({ inkT: .05 });
        // three rust-red hopper barges, heaped with coal
        for (let b = 0; b < 3; b++) {
            const bx = 3.2 + b * 4.25;
            K.box(4.1, .7, 2.3, b === 1 ? 0x8f3b2c : 0xa4482f, { x: bx, y: .12, r: .12 });
            K.box(3.7, .14, 2.0, 0x5e2a20, { x: bx, y: .5, ink: false, r: .04 });
            for (let c = 0; c < (full ? 9 : 4); c++) K.ball(.42 + rnd() * .25, 0x2c2a33, { x: bx - 1.4 + (c % 3) * 1.4 + (rnd() - .5) * .4, y: .62, z: -.6 + Math.floor(c / 3) * .6, sy: .55, ink: false }, 10, 6);
        }
        // the towboat: square bow with push knees, white decks stacked like a wedding cake
        K.box(3.4, .8, 2.4, 0x2f4f7a, { x: -1, y: .15, r: .14 });
        K.box(.25, 1.1, .3, 0xf2b632, { x: .75, y: .7, z: -.75 });
        K.box(.25, 1.1, .3, 0xf2b632, { x: .75, y: .7, z: .75 });
        K.box(2.6, .8, 2.0, 0xf7f3ea, { x: -1.25, y: .95, r: .1 });
        K.box(1.8, .7, 1.7, 0xf7f3ea, { x: -1.35, y: 1.7, r: .1 });
        K.box(1.3, .62, 1.5, 0xf7f3ea, { x: -1.3, y: 2.35, r: .1 });
        K.box(1.5, .1, 1.7, P.red, { x: -1.3, y: 2.72, r: .03 });
        K.box(2.7, .08, 2.06, P.red, { x: -1.25, y: 1.38, ink: false, r: .02 });
        K.windows(-1.75, 2.38, .76, 3, 1, .38, 1, .26, .26, { frame: 0xffffff, sill: false, mullion: false, rnd, lit: .9 });
        K.windows(-2.0, 1.72, .86, 3, 1, .5, 1, .3, .26, { frame: 0xffffff, sill: false, mullion: false, rnd, lit: .5 });
        [-.35, .35].forEach(z => { K.cyl(.11, .13, 1.4, 12, 0x2a2238, { x: -2.2, y: 2.8, z }); K.cyl(.17, .11, .18, 12, P.red, { x: -2.2, y: 3.52, z }); });
        K.cyl(.05, .05, .9, 6, 0x2a2238, { x: -.75, y: 3.1, ink: false });
        dyn(K, tow);
        const flag = new THREE.Mesh(new THREE.PlaneGeometry(.5, .3), toon({ color: P.red, side: THREE.DoubleSide }));
        flag.position.set(-.5, 3.4, 0);
        tow.add(flag);
        tow.userData.flag = flag;
        const wake = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 2.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: puffTex, color: 0xffffff, transparent: true, opacity: .55, depthWrite: false }));
        wake.position.set(-3.6, .05, 0);
        tow.add(wake);
    }
    tow.scale.setScalar(.85);
    tow.position.set(20, 0, 9.6);
    scene.add(tow);
    const towLight = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xfff1b0, transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
    towLight.position.set(15.5, 1.4, 0); towLight.scale.setScalar(1.4);
    tow.add(towLight);

    // mama duck and four ducklings paddling along the bank
    const ducks = new THREE.Group();
    const duckList = [];
    for (let i = 0; i < 5; i++) {
        const d = new THREE.Group();
        const K = sub({ inkT: .025, ao: false });
        const big = i === 0, s = big ? 1 : .55;
        const body = big ? 0x9a7650 : 0xffd84a, head = big ? 0x3f8f5a : 0xffd84a;
        K.ball(.32 * s, body, { sx: 1.45, sy: .8 });
        K.cone(.14 * s, .3 * s, 8, body, { x: -.42 * s, y: .1 * s, rz: Math.PI / 2 + .6 });
        K.ball(.2 * s, head, { x: .33 * s, y: .3 * s });
        K.cone(.07 * s, .2 * s, 8, 0xf29a2e, { x: .55 * s, y: .27 * s, rz: -Math.PI / 2, sz: .6, ink: false });
        K.ball(.035 * s + .01, P.black, { x: .45 * s, y: .36 * s, z: .1 * s, ink: false }, 6, 4);
        K.ball(.035 * s + .01, P.black, { x: .45 * s, y: .36 * s, z: -.1 * s, ink: false }, 6, 4);
        if (big) K.ball(.05, 0xffffff, { x: .26, y: .14, z: .17, sx: 2, ink: false }, 6, 4);
        dyn(K, d);
        d.position.x = -i * (i === 1 ? .95 : .7);
        ducks.add(d);
        duckList.push(d);
    }
    ducks.scale.setScalar(1.8);
    ducks.position.set(-10, 0, -3.6);
    scene.add(ducks);
    const duckRun = { x0: -50, x1: 58, v: .55 };

    // a kayaker, paddling hard and getting nowhere fast
    const kayak = new THREE.Group();
    let paddle;
    {
        const K = sub({ inkT: .03 });
        K.capsule(.22, 1.9, 0xff6b3d, { rz: Math.PI / 2, sy: .55, y: .08 });
        K.ball(.2, 0x2a2238, { y: .15, sx: 1.6, sy: .3, ink: false });
        K.capsule(.16, .25, 0x2f9fd8, { y: .45 });                // life vest
        K.ball(.14, P.peach, { y: .8 });
        K.ball(.15, P.mustard, { y: .86, sy: .6 });               // helmet
        dyn(K, kayak);
        const P2 = sub({ inkT: .02 });
        P2.cyl(.03, .03, 1.8, 6, 0x2a2238, { rx: Math.PI / 2, ink: false });
        P2.box(.08, .32, .18, P.mustard, { z: .9, r: .03 });
        P2.box(.08, .32, .18, P.mustard, { z: -.9, r: .03 });
        paddle = new THREE.Group();
        dyn(P2, paddle);
        paddle.position.set(.12, .55, 0);
        kayak.add(paddle);
    }
    kayak.position.set(30, 0, 3.2);
    kayak.rotation.y = Math.PI;
    scene.add(kayak);

    // night reflections: warm streaks under the lamps and downtown windows
    const streakTex = (() => {
        const c = document.createElement('canvas'); c.width = 16; c.height = 64;
        const g = c.getContext('2d');
        const gr = g.createLinearGradient(0, 0, 0, 64);
        gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr;
        for (let y = 0; y < 64; y += 5) { const w = 8 + Math.random() * 6; g.fillRect(8 - w / 2, y, w, 3); }
        const t = new THREE.CanvasTexture(c); return t;
    })();
    const streaks = [];
    const addStreak = (x, col, w, len) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len).rotateX(-Math.PI / 2).translate(0, 0, len / 2), new THREE.MeshBasicMaterial({ map: streakTex, color: col, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
        m.position.set(x, .2, -5.9);
        m.visible = false;
        scene.add(m);
        streaks.push({ m, ph: rnd() * 6, base: .7 + rnd() * .3 });
    };
    lamps.forEach(p => addStreak(p.x, 0xffc76b, .9, 6 + rnd() * 3));
    if (full) [[-1.8, 0xffcf6b], [2.4, 0x9fe8ff], [6.2, 0xffcf6b], [10, 0xffb48a], [14, 0xffcf6b], [-26.6, 0xff4fa3], [6.2, 0xff4a4a]].forEach(([x, c]) => addStreak(x + (rnd() - .5), c, 1.6, 10 + rnd() * 4));

    updaters.push((dt, T, E) => {
        const k = E.k, fy = E.floodY;
        // towboat: slow and steady, east to west and back
        tow.position.x += dt * k * 1.1 * (tow.userData.dir || 1);
        if (tow.position.x > 95) { tow.userData.dir = -1; tow.rotation.y = Math.PI; }
        if (tow.position.x < -95) { tow.userData.dir = 1; tow.rotation.y = 0; }
        tow.position.y = fy + Math.sin(T * .9) * .05;
        tow.rotation.z = Math.sin(T * .7) * .012;
        tow.userData.flag.rotation.y = Math.sin(T * 4) * .35;
        towLight.material.opacity = E.N * .9;
        // ducks: bob, wiggle and follow mama
        ducks.position.x += dt * k * duckRun.v;
        if (ducks.position.x > duckRun.x1) ducks.position.x = duckRun.x0;
        ducks.position.y = fy;
        duckList.forEach((d, i) => {
            d.position.y = .06 + Math.sin(T * 3 + i * 1.3) * .04;
            d.rotation.z = Math.sin(T * 3 + i * 1.3) * .08;
            d.rotation.y = Math.sin(T * 1.7 + i) * .15;
        });
        // kayak: wobbly paddling, drifting upstream
        kayak.position.x -= dt * k * .7;
        if (kayak.position.x < -60) kayak.position.x = 60;
        kayak.position.y = fy + Math.sin(T * 2.2) * .05;
        kayak.rotation.x = Math.sin(T * 3) * .06;
        paddle.rotation.x = Math.sin(T * 3) * .7;
        paddle.rotation.z = .2;
        // reflections
        const vis = E.N > .03;
        streaks.forEach(s => {
            s.m.visible = vis;
            if (!vis) return;
            s.m.position.y = .2 + fy;
            s.m.material.opacity = E.N * s.base * (E.reduced ? 1 : .8 + .2 * Math.sin(T * 2.3 + s.ph));
            s.m.scale.x = 1 + .15 * Math.sin(T * 1.7 + s.ph);
        });
    });

    // Big Four Bridge walkers, cyclists and a dog (hero.js hands over the bridge group once it exists)
    const onBridge = (bridge, deckY, len) => {
        const people = [];
        const cols = [P.red, P.teal, P.mustard, P.purple, P.coral, P.sky, P.mint, P.pink];
        for (let i = 0; i < (full ? 12 : 5); i++) {
            const g = new THREE.Group();
            const K = sub({ inkT: .02, ao: false });
            const kind = i % 5 === 4 ? 'bike' : i % 7 === 3 ? 'dog' : 'walk';
            const c = cols[i % cols.length];
            if (kind === 'dog') {
                K.capsule(.1, .22, 0xb07a45, { rx: Math.PI / 2, y: .16 });
                K.ball(.1, 0xb07a45, { z: .22, y: .26 });
                K.cyl(.025, .025, .14, 5, 0x7a5030, { z: -.2, y: .28, rx: .9, ink: false });
            } else {
                K.capsule(.13, .32, c, { y: kind === 'bike' ? .75 : .45 });
                K.ball(.12, [P.peach, 0xc68a5e, 0x8a5a3c][i % 3], { y: kind === 'bike' ? 1.12 : .82 });
                if (kind === 'bike') {
                    [-.32, .32].forEach(z => K.add(new THREE.TorusGeometry(.2, .03, 6, 16).rotateY(Math.PI / 2), 0x2a2238, { z, y: .22, ink: false }));
                    K.beam(new THREE.Vector3(0, .22, -.32), new THREE.Vector3(0, .5, .2), .025, c, { ink: false });
                } else {
                    K.cyl(.05, .05, .3, 6, 0x2a2238, { y: .14, z: .05, ink: false });
                    K.cyl(.05, .05, .3, 6, 0x2a2238, { y: .14, z: -.05, ink: false });
                }
            }
            dyn(K, g);
            const dir = i % 2 ? 1 : -1;
            g.rotation.y = dir > 0 ? 0 : Math.PI;
            g.scale.setScalar(.75);
            g.position.set(dir * .45, deckY + .1, rnd() * len);
            bridge.add(g);
            people.push({ g, dir, v: (kind === 'bike' ? 1.8 : .55) * (.8 + rnd() * .4), kind, ph: rnd() * 6 });
            if (kind === 'dog' && people.length > 1) { const owner = people[people.length - 2]; g.position.z = owner.g.position.z + owner.dir * .6; g.position.x = owner.g.position.x; people[people.length - 1].v = owner.v; people[people.length - 1].dir = owner.dir; g.rotation.y = owner.g.rotation.y; }
        }
        updaters.push((dt, T, E) => people.forEach(p => {
            p.g.position.z += p.dir * p.v * dt * E.k;
            if (p.g.position.z > len) p.g.position.z = 0;
            if (p.g.position.z < 0) p.g.position.z = len;
            p.g.position.y = deckY + .1 + (p.kind === 'bike' ? 0 : Math.abs(Math.sin(T * 7 + p.ph)) * .06);
        }));
    };

    // a kite over Waterfront Park, tugging on its string
    const kite = new THREE.Group();
    {
        const K = sub({ inkT: .03, ao: false });
        const s = new THREE.Shape(); s.moveTo(0, .9); s.lineTo(.55, 0); s.lineTo(0, -.9); s.lineTo(-.55, 0); s.lineTo(0, .9);
        K.add(new THREE.ShapeGeometry(s), P.red, {});
        const s2 = new THREE.Shape(); s2.moveTo(0, .9); s2.lineTo(.55, 0); s2.lineTo(0, 0); s2.lineTo(0, .9);
        K.add(new THREE.ShapeGeometry(s2), P.gold, { z: .01, ink: false });
        const s3 = new THREE.Shape(); s3.moveTo(0, -.9); s3.lineTo(-.55, 0); s3.lineTo(0, 0); s3.lineTo(0, -.9);
        K.add(new THREE.ShapeGeometry(s3), P.gold, { z: .01, ink: false });
        for (let b = 0; b < 4; b++) K.box(.22, .12, .02, [P.teal, P.pink, P.mustard, P.teal][b], { x: Math.sin(b) * .12, y: -1.15 - b * .32, rz: b % 2 ? .5 : -.5, ink: false, r: .02 });
        dyn(K, kite);
    }
    kite.position.set(24, 12.5, -11);
    scene.add(kite);
    const kiteStr = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0x2a2238, transparent: true, opacity: .55 }));
    scene.add(kiteStr);
    const kiteAnchor = new THREE.Vector3(22.5, .9, -10.2);
    {   // the flyer
        const g = new THREE.Group(), K = sub({ inkT: .02, ao: false });
        K.capsule(.13, .3, P.purple, { y: .45 });
        K.ball(.12, 0x8a5a3c, { y: .82 });
        K.cyl(.05, .05, .3, 6, 0x2a2238, { y: .14, ink: false });
        dyn(K, g);
        g.position.set(22.3, .2, -10.2);
        scene.add(g);
    }
    updaters.push((dt, T, E) => {
        kite.visible = kiteStr.visible = E.N < .6;
        kite.position.set(24 + Math.sin(T * .5) * 1.4, 12.5 + Math.sin(T * .8) * .7, -11);
        kite.rotation.z = Math.sin(T * 1.1) * .25;
        const p = kiteStr.geometry.attributes.position;
        p.setXYZ(0, kiteAnchor.x, kiteAnchor.y, kiteAnchor.z);
        p.setXYZ(1, kite.position.x, kite.position.y - .9, kite.position.z);
        p.needsUpdate = true;
    });

    return {
        kit, clickables, acts, inkMat, statics, goat, sub, onBridge,
        // where each clickable thing stands, so a keyboard press can slide the camera to it
        focus: { horse: CD.x + 6, witch: WT.x, shotgun: -34, magbar: MB.x, bike: AC.x + 3.8, david: DV.x, barrels: -2, palace: PL.x, flood: WTW.x, cavehill: CH.x },
        floodH: FLOOD_H,
        hills, hillMat, hillFarMat,
        flood,
        update(dt, T, E) {
            glassMat.emissiveIntensity = E.N * 1.1 * (1 - E.X * .25);
            goldMat.emissive.setHex(0x6a4600).multiplyScalar(1 + E.N * 1.2);
            inkMat.color.setHex(P.ink).lerp(_c2.setHex(0x07060f), E.N);
            updaters.forEach(fn => fn(dt, T, E));
        },
    };
}
