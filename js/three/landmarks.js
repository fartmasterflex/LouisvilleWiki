// --- js/three/landmarks.js ---
// The caricature: Louisville's greatest hits, oversized and outlined, west (left) to east (right).
// Static scenery is merged by material into a few meshes; the moving gags are small groups.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { beam } from './shapes.js';

const _m = new THREE.Matrix4(), _pm = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
const _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), _ctr = new THREE.Vector3(), _sz = new THREE.Vector3();

// ---------------------------------------------------------------
// KIT: collects coloured parts into merged meshes, plus a cartoon outline
// (an inverted hull: each part's back faces, grown by `inkT` in world units)
// ---------------------------------------------------------------
const INK = 1.9;   // outline weight multiplier (chunky)
export class Kit {
    constructor({ ink = true, inkT = .14 } = {}) {
        this.buckets = {};
        this.inkGeos = [];
        this.ink = ink;
        this.inkT = inkT;
        this.ps = 1;
        _pm.identity();
        this.parent = new THREE.Matrix4();
    }
    // set a parent transform for the next parts (position, y-rotation, uniform scale)
    at(x = 0, y = 0, z = 0, ry = 0, s = 1) {
        this.parent.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(0, ry, 0)), _s.set(s, s, s));
        this.ps = s;
        return this;
    }
    add(geo, color, o = {}) {
        const { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, bucket = 'paint', ink = true } = o;
        const sx = (o.sx ?? 1) * s, sy = (o.sy ?? 1) * s, sz = (o.sz ?? 1) * s;
        const g = geo.index ? geo.toNonIndexed() : geo.clone();
        geo.dispose();
        for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
        if (!g.attributes.normal) g.computeVertexNormals();
        _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)).premultiply(this.parent);
        if (ink && this.ink) {
            g.computeBoundingBox();
            g.boundingBox.getCenter(_ctr);
            g.boundingBox.getSize(_sz);
            const t = INK * (o.inkT ?? this.inkT) / this.ps;
            const h = new THREE.BufferGeometry();
            h.setAttribute('position', g.attributes.position.clone());
            h.translate(-_ctr.x, -_ctr.y, -_ctr.z);
            h.scale(1 + 2 * t / Math.max(_sz.x * sx, .03), 1 + 2 * t / Math.max(_sz.y * sy, .03), 1 + 2 * t / Math.max(_sz.z * sz, .03));
            h.translate(_ctr.x, _ctr.y, _ctr.z);
            h.applyMatrix4(_m);
            this.inkGeos.push(h);
        }
        g.applyMatrix4(_m);
        const n = g.attributes.position.count, col = new Float32Array(n * 3);
        _c.set(color);
        for (let i = 0; i < n; i++) { col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b; }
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
    box(w, h, d, color, o) { return this.add(new THREE.BoxGeometry(w, h, d), color, o); }
    cyl(rt, rb, h, seg, color, o) { return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), color, o); }
    cone(r, h, seg, color, o) { return this.add(new THREE.ConeGeometry(r, h, seg), color, o); }
    ball(r, color, o, ws = 10, hs = 7) { return this.add(new THREE.SphereGeometry(r, ws, hs), color, o); }
    beam(a, b, r, color, o = {}) { return this.add(beam(a, b, r, 5), color, o); }
    // gable roof: triangle (w wide, h tall) running d deep along z
    gable(w, h, d, color, o) {
        const s = new THREE.Shape();
        s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0);
        const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
        g.translate(0, 0, -d / 2);
        return this.add(g, color, o);
    }
    // a grid of window panes on a face pointing +z (in the parent frame)
    windows(x0, y0, z, cols, rows, dx, dy, w, h, o = {}) {
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
            const lit = (o.rnd ? o.rnd() : Math.random()) < (o.lit ?? .6);
            this.add(new THREE.PlaneGeometry(w, h), lit ? 0xffffff : 0x8a8f99, { x: x0 + c * dx, y: y0 + r * dy, z, ry: o.ry || 0, bucket: lit ? 'glass' : 'glassOff', ink: false });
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

// A small canvas label, for signs
function labelTexture(text, { w = 256, h = 64, bg = '#141414', fg = '#ffe27a', font = '700 40px "Space Mono", monospace' } = {}) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d');
    const paint = () => {
        x.fillStyle = bg; x.fillRect(0, 0, w, h);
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

// palette
const P = {
    white: 0xf6f1e6, cream: 0xefe3c4, stone: 0xd8cdb4, brick: 0xb4553d, darkBrick: 0x8c3b2c,
    red: 0xc8102e, gold: 0xe6b422, green: 0x3f7d4e, grass: 0x86b35e, lawn: 0x9cc46a, dirt: 0xb98352,
    slate: 0x4b4f63, ink: 0x1d1b26, purple: 0x7d55a8, teal: 0x2f9c95, mustard: 0xe3a72f, pink: 0xf2a7bd,
    sky: 0x6fb7d6, mint: 0x9fd8b5, orange: 0xec7a33, wood: 0x7a5232, black: 0x24222b,
};

// ===============================================================
export function buildCaricature({ scene, lite = false, rnd = Math.random, puffTex, egg = () => { }, addNeon = () => { } }) {
    const full = !lite;
    const kit = new Kit({ ink: full, inkT: .13 });
    const clickables = [];
    const updaters = [];
    const acts = {};
    const click = (obj, fn, when) => clickables.push({ obj, fn, when });

    // materials
    const paintMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    const glassMat = new THREE.MeshLambertMaterial({ vertexColors: true, color: 0x58657a, emissive: 0xffc96b, emissiveIntensity: 0 });
    const glassOffMat = new THREE.MeshLambertMaterial({ vertexColors: true, color: 0x58657a });
    const witchMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: 0x39ff6a, emissiveIntensity: 0 });
    const goldMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: 0x5a3c00 });
    const inkMat = new THREE.MeshBasicMaterial({ color: P.ink, side: THREE.BackSide });
    const mats = { paint: paintMat, glass: glassMat, glassOff: glassOffMat, witch: witchMat, gold: goldMat };
    const dyn = (k, target) => k.build(target, mats, inkMat);   // build a moving group's own meshes

    const winOpts = { rnd };

    // -----------------------------------------------------------
    // BACK HILLS (Olmsted green, rolling across the horizon)
    // -----------------------------------------------------------
    const hillMat = new THREE.MeshLambertMaterial({ color: 0x9fb98a, flatShading: true });
    const hills = [];
    for (let i = 0; i < 9; i++) {
        const x = -96 + i * 22 + rnd() * 6;
        const h = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), hillMat);
        h.scale.set(16 + rnd() * 8, 6 + rnd() * 5, 9);
        h.position.set(x, -2, -96 - rnd() * 8);
        scene.add(h);
        hills.push(h);
    }
    // a few round park trees on the hills
    kit.at();
    for (let i = 0; i < (full ? 46 : 20); i++) {
        const x = -90 + rnd() * 170, z = -62 - rnd() * 24;
        const s = .9 + rnd() * .8;
        kit.cyl(.12 * s, .16 * s, 1 * s, 5, P.wood, { x, y: .5 * s, z, ink: false });
        kit.add(new THREE.IcosahedronGeometry(1.05 * s, 0), i % 3 ? 0x5f8a4a : 0x6f9a52, { x, y: 1.7 * s, z, ink: false });
    }

    // -----------------------------------------------------------
    // CHURCHILL DOWNS: the Twin Spires, the grandstand, the track
    // -----------------------------------------------------------
    const CD = { x: -66, z: -20 };
    kit.at(CD.x, 0, CD.z);
    kit.box(18, 4.6, 5, P.white, { y: 2.5 });                       // grandstand
    kit.box(18.6, .35, 6.4, P.green, { y: 5, z: .4, rx: -.08 });     // roof
    for (let i = 0; i < 12; i++) kit.box(.9, 1.6, .1, 0x9aa6b8, { x: -7.7 + i * 1.4, y: 3.1, z: 2.55, ink: false });   // boxes / arches
    kit.box(18, .5, .3, P.red, { y: 1.3, z: 2.6, ink: false });
    // the spires: square base, tall hexagonal steeple, dormers, gold finial
    [-2.4, 2.4].forEach(sx => {
        kit.box(2.2, 3, 2.2, P.white, { x: sx, y: 6.6 });
        kit.box(2.5, .3, 2.5, 0xe2dccd, { x: sx, y: 8.2 });
        kit.cone(1.35, 7.6, 6, 0xf4efe2, { x: sx, y: 12.1 });
        kit.box(.5, .9, .3, 0x9aa6b8, { x: sx, y: 9.4, z: 1.02, ink: false });
        kit.box(.4, .7, .3, 0x9aa6b8, { x: sx, y: 11, z: .7, ink: false });
        kit.ball(.32, P.gold, { x: sx, y: 16.1 });
        kit.cyl(.04, .04, 1.2, 4, P.ink, { x: sx, y: 16.9, ink: false });
    });
    kit.box(2.6, 1.4, 1.4, P.white, { y: 7.2 });                     // the bit between the spires
    kit.gable(3, 1.1, 1.5, P.green, { y: 7.9 });
    // flags
    [-8, -5, 5, 8].forEach((fx, i) => {
        kit.cyl(.05, .05, 2.2, 4, P.ink, { x: fx, y: 6.2, ink: false });
        kit.box(.9, .5, .03, [P.red, P.gold, P.sky, P.green][i], { x: fx + .45, y: 7, ink: false });
    });
    // track + infield + rail, in front of the stands
    const TR = { x: CD.x, z: -11.6, rx: 9.6, rz: 3.6 };
    kit.at(TR.x, 0, TR.z);
    kit.add(new THREE.CylinderGeometry(1, 1, .3, 40), P.dirt, { y: .1, sx: TR.rx + 1.3, sz: TR.rz + 1.3, inkT: .08 });
    kit.add(new THREE.CylinderGeometry(1, 1, .36, 40), P.grass, { y: .12, sx: TR.rx - 1.3, sz: TR.rz - 1.3, ink: false });
    kit.add(new THREE.TorusGeometry(1, .03, 4, 48).rotateX(Math.PI / 2), 0xffffff, { y: .75, sx: TR.rx + 1.25, sz: TR.rz + 1.25, ink: false });
    kit.add(new THREE.TorusGeometry(1, .03, 4, 48).rotateX(Math.PI / 2), 0xffffff, { y: .75, sx: TR.rx - 1.25, sz: TR.rz - 1.25, ink: false });
    for (let i = 0; i < 6; i++) kit.cone(.35, .8, 6, P.green, { x: -4 + i * 1.6, y: .7, z: 0, ink: false });   // infield shrubs
    // horse + jockey
    const horse = new THREE.Group();
    scene.add(horse);
    const hk = new THREE.Group();          // body, bobs while it runs
    horse.add(hk);
    const HK = new Kit({ ink: full, inkT: .06 });
    const bay = 0x7a4426, mane = 0x1f1713;
    HK.add(new THREE.CapsuleGeometry(.42, 1.2, 3, 8).rotateZ(Math.PI / 2), bay, { y: 1.55 });
    HK.box(.42, 1.0, .36, bay, { x: .86, y: 2.05, rz: -.7 });
    HK.box(.82, .34, .32, bay, { x: 1.32, y: 2.42, rz: -.3 });
    HK.box(.12, .9, .12, mane, { x: .72, y: 2.25, rz: -.7 });
    HK.cone(.16, 1, 6, mane, { x: -1.0, y: 1.45, rz: -1.1 });
    [-.08, .08].forEach(z => HK.cone(.06, .2, 4, bay, { x: 1.1, y: 2.75, z }));
    // jockey: silks, helmet, crouched
    HK.box(.62, .5, .48, P.red, { x: .25, y: 2.35, rz: -.35 });
    HK.box(.22, .22, .5, P.gold, { x: .25, y: 2.35, rz: -.35, s: 1.02 });
    HK.ball(.2, P.gold, { x: .62, y: 2.72 });
    HK.box(.5, .2, .2, 0xf2f2f2, { x: .05, y: 2.0, z: .26 });
    HK.box(.5, .2, .2, 0xf2f2f2, { x: .05, y: 2.0, z: -.26 });
    HK.box(.18, .42, .2, P.black, { x: -.12, y: 1.85, z: .3 });
    HK.add(new THREE.PlaneGeometry(.5, .5), 0x2a2a2a, { x: -.4, y: 1.55, z: .44, ink: false });   // saddle cloth
    HK.add(new THREE.PlaneGeometry(.38, .38), 0xffffff, { x: -.4, y: 1.55, z: .45, ink: false });
    dyn(HK, hk);
    const legs = [[.55, .2], [.55, -.2], [-.55, .2], [-.55, -.2]].map(([x, z]) => {
        const leg = new THREE.Group();
        leg.position.set(x, 1.3, z);
        const LK = new Kit({ ink: full, inkT: .05 });
        LK.box(.16, 1.1, .16, bay, { y: -.55 });
        LK.box(.2, .14, .2, mane, { y: -1.12 });
        dyn(LK, leg);
        hk.add(leg);
        return leg;
    });
    horse.scale.setScalar(1.15);
    const run = { a: 1.2, sprint: 0 };
    const horseHit = hitBox(26, 18, 14, CD.x, 6, CD.z + 2, scene);
    const sprint = () => { if (run.sprint <= 0) run.sprint = 4.2; egg('horse'); };
    click(horseHit, sprint);
    acts.horse = sprint;
    updaters.push((dt, T, E) => {
        const fast = run.sprint > 0;
        run.sprint = Math.max(0, run.sprint - dt);
        const w = (fast ? 1.5 : .16) * E.k;
        run.a += w * dt;
        const ca = Math.cos(run.a), sa = Math.sin(run.a);
        horse.position.set(TR.x + ca * TR.rx, .22 + E.floodY, TR.z + sa * TR.rz);
        // heading = direction of travel
        horse.rotation.y = Math.atan2(-(TR.rz * ca), -TR.rx * sa) * -1 + Math.PI;
        horse.rotation.y = -Math.atan2(TR.rz * ca, -TR.rx * sa);
        const gait = T * (fast ? 22 : 8) * E.k;
        legs.forEach((l, i) => { l.rotation.z = Math.sin(gait + (i < 2 ? 0 : Math.PI) + (i % 2) * .6) * (fast ? .9 : .45); });
        hk.position.y = Math.abs(Math.sin(gait)) * (fast ? .25 : .1);
    });

    // -----------------------------------------------------------
    // OLD LOUISVILLE: painted-lady Victorians + the Witches' Tree
    // -----------------------------------------------------------
    const vics = [
        { x: -53.5, c: P.purple, t: P.mustard, h: 5.6, turret: true },
        { x: -49.6, c: P.teal, t: P.pink, h: 5 },
        { x: -46, c: P.mustard, t: P.purple, h: 6, turret: true },
        { x: -42.2, c: 0xd2604f, t: P.cream, h: 5.2 },
    ];
    vics.forEach((v, i) => {
        kit.at(v.x, 0, -16 - (i % 2) * 1.6);
        kit.box(3.2, v.h, 3.4, v.c, { y: v.h / 2 + .1 });
        kit.gable(3.7, 2.4, 3.8, P.slate, { y: v.h + .1 });
        kit.box(3.6, .25, .9, v.t, { y: 1.5, z: 2.1 });              // porch roof
        kit.box(.16, 1.4, .16, v.t, { x: -1.6, y: .8, z: 2.4 });
        kit.box(.16, 1.4, .16, v.t, { x: 1.6, y: .8, z: 2.4 });
        kit.box(3.5, .18, .1, v.t, { y: v.h - .2, z: 1.72 });         // trim band
        kit.windows(-.8, 2.4, 1.72, 2, Math.floor((v.h - 2) / 1.5), 1.6, 1.5, .55, .9, winOpts);
        kit.add(new THREE.CircleGeometry(.4, 12), 0xffffff, { y: v.h + 1, z: 1.92, bucket: 'glass', ink: false });   // gable window
        if (v.turret) {
            kit.cyl(.9, .9, v.h + .6, 8, v.c, { x: 1.7, y: (v.h + .6) / 2, z: 1.2 });
            kit.cone(1.15, 2.6, 8, P.slate, { x: 1.7, y: v.h + 1.9, z: 1.2 });
            kit.ball(.14, P.gold, { x: 1.7, y: v.h + 3.25, z: 1.2 });
        }
    });
    // the tree: gnarled, leafless, a little sinister
    const WT = { x: -45.6, z: -10.2 };
    const TK = new Kit({ ink: full, inkT: .07 });
    const trunkCol = 0x5b4636;
    const branch = (a, dir, len, r, depth) => {
        const b = a.clone().addScaledVector(dir, len);
        TK.beam(a, b, r, trunkCol, { bucket: 'witch' });
        TK.ball(r * 1.05, trunkCol, { x: b.x, y: b.y, z: b.z, bucket: 'witch', ink: false }, 6, 4);
        if (depth <= 0) return;
        const n = depth > 2 ? 2 : 3;
        for (let i = 0; i < n; i++) {
            const d = dir.clone().add(new THREE.Vector3((rnd() - .5) * 1.6, (rnd() - .2) * .9, (rnd() - .5) * .9)).normalize();
            branch(b, d, len * (.62 + rnd() * .2), r * .62, depth - 1);
        }
    };
    // a fat twisted trunk that leans, kinks, then explodes into branches
    const base = new THREE.Vector3(0, 0, 0), k1 = new THREE.Vector3(.5, 1.6, 0), k2 = new THREE.Vector3(-.3, 2.9, .2);
    TK.beam(base, k1, .55, trunkCol, { bucket: 'witch' });
    TK.beam(k1, k2, .45, trunkCol, { bucket: 'witch' });
    TK.ball(.5, trunkCol, { x: k1.x, y: k1.y, z: k1.z, bucket: 'witch', ink: false }, 7, 5);
    TK.add(new THREE.ConeGeometry(.9, .8, 7), trunkCol, { y: .3, bucket: 'witch' });   // root flare
    branch(k2, new THREE.Vector3(.7, .6, 0).normalize(), 1.6, .32, 4);
    branch(k2, new THREE.Vector3(-.8, .5, .1).normalize(), 1.5, .3, 4);
    branch(k2, new THREE.Vector3(0, 1, -.2).normalize(), 1.4, .3, 3);
    // trinkets people leave
    [[.9, 3.4, .3, P.red], [-1.4, 3.6, .2, P.gold], [.2, 4.6, .3, P.purple], [-.6, 2.6, .5, P.mint]].forEach(([x, y, z, c]) => TK.ball(.13, c, { x, y, z, ink: false }, 6, 4));
    const witchTree = new THREE.Group();
    witchTree.position.set(WT.x, .1, WT.z);
    witchTree.scale.setScalar(1.25);
    dyn(TK, witchTree);
    scene.add(witchTree);
    const witchSparks = [];
    for (let i = 0; i < (full ? 14 : 6); i++) {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0x6dff8a, transparent: true, opacity: 0, depthWrite: false, fog: false }));
        s.visible = false;
        s.scale.setScalar(.7);
        scene.add(s);
        witchSparks.push({ s, ph: rnd() * 6, r: 1.6 + rnd() * 1.6 });
    }
    let witchGlow = 0;
    const witchHit = hitBox(5, 7, 4, WT.x, 3.4, WT.z, scene);
    const clickWitch = (night) => { witchGlow = 4; egg('witch', { night }); };
    click(witchHit, () => clickWitch(null));
    acts.witch = () => clickWitch(null);
    updaters.push((dt, T, E) => {
        witchGlow = Math.max(0, witchGlow - dt);
        const g = Math.max(E.N * .35, Math.min(1, witchGlow)) * (E.N > .5 ? 1 : .6);
        witchMat.emissiveIntensity = g * (.6 + .4 * Math.sin(T * 6));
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
    // GERMANTOWN SHOTGUN HOUSES (long, skinny, gable to the street)
    // -----------------------------------------------------------
    const sgCols = [P.sky, P.pink, P.mint, P.mustard, 0xc9b6e4, 0xf0d9a0];
    const doors = [];
    sgCols.forEach((c, i) => {
        const x = -38.6 + i * 1.75, z = -12.4 - (i % 2) * .3;
        kit.at(x, 0, z);
        kit.box(1.45, 2.4, 5.4, c, { y: 1.3 });
        kit.gable(1.7, 1.15, 5.7, i % 2 ? P.slate : 0x7b3f35, { y: 2.5 });
        kit.box(1.6, .14, .7, P.white, { y: 2.1, z: 3 });            // porch roof
        kit.box(1.4, .2, .7, P.stone, { y: .2, z: 3 });              // stoop
        kit.windows(.38, 1.5, 2.71, 1, 1, 0, 0, .4, .7, { ...winOpts, lit: .7 });
        kit.add(new THREE.CircleGeometry(.18, 8), 0xffffff, { y: 3.05, z: 2.76, bucket: 'glass', ink: false });
        const door = new THREE.Group();
        door.position.set(x - .55, .3, z + 2.72);
        const dm = new THREE.Mesh(new THREE.BoxGeometry(.45, 1.15, .06).translate(.225, .575, 0), new THREE.MeshLambertMaterial({ color: [P.red, P.teal, P.purple][i % 3] }));
        door.add(dm);
        scene.add(door);
        doors.push(door);
    });
    const sgHit = hitBox(11, 4.5, 6, -34.2, 2, -12.4, scene);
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
    const MB = { x: -26.6, z: -13.6 };
    kit.at(MB.x, 0, MB.z);
    kit.box(4.6, 4.6, 4, P.darkBrick, { y: 2.4 });
    kit.box(4.8, .35, 4.2, 0x4a3a33, { y: 4.8 });
    kit.box(4.7, .25, .2, P.cream, { y: 2.6, z: 2.05 });
    kit.windows(-1.4, 3.5, 2.02, 3, 1, 1.4, 0, .7, .8, { ...winOpts, lit: .8 });
    // the hole: rubble around where the car went in
    [[-.9, .3, 2.3], [.9, .25, 2.4], [-.3, .2, 2.7], [.4, .45, 2.2], [1.3, .2, 2.6]].forEach(([x, y, z], i) => kit.box(.4, .3, .3, i % 2 ? P.darkBrick : 0x9e4b39, { x, y, z, ry: i, rz: i * .4, inkT: .04 }));
    kit.box(2.6, 1.7, .12, 0x15131a, { y: 1.05, z: 2.02, ink: false });
    const magTex = labelTexture('MAG BAR', { w: 256, h: 64, bg: '#141414', fg: '#7dffd2' });
    const magSign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .62), new THREE.MeshBasicMaterial({ map: magTex, toneMapped: false }));
    magSign.position.set(MB.x, 3.15, MB.z + 2.14);
    scene.add(magSign);
    addNeon(new THREE.BoxGeometry(2.7, .7, .05).translate(MB.x, 3.15, MB.z + 2.1), false);
    // the back half of a sedan, nose-first into the wall
    const car = new THREE.Group();
    const CK = new Kit({ ink: full, inkT: .05 });
    CK.box(1.9, .8, 2.4, 0x2f6fb5, { y: .65 });
    CK.box(1.6, .7, 1.2, 0x2f6fb5, { y: 1.35, z: -.3 });
    CK.box(1.5, .55, .05, 0x9fc3e0, { y: 1.35, z: .31, rx: -.25, ink: false });     // rear window
    CK.box(1.95, .25, .2, 0x9a9a9a, { y: .35, z: 1.25 });                          // bumper
    [-.75, .75].forEach(x => CK.add(new THREE.CylinderGeometry(.36, .36, .3, 10).rotateZ(Math.PI / 2), P.black, { x: x * 1.2, y: .38, z: .5 }));
    dyn(CK, car);
    const tail = [-.72, .72].map(x => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(.36, .2, .05), new THREE.MeshBasicMaterial({ color: 0x5a0d0d, toneMapped: false }));
        m.position.set(x, .9, 1.22);
        car.add(m);
        return m;
    });
    car.position.set(MB.x + .1, .1, MB.z + 2.6);
    car.rotation.set(-.06, .12, .03);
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
    });

    // -----------------------------------------------------------
    // MAIN STREET: Ali Center + the red Schwinn, the golden David
    // -----------------------------------------------------------
    const AC = { x: -21, z: -16.5 };
    kit.at(AC.x, 0, AC.z);
    kit.box(6, 7, 4, 0xe6e1d6, { y: 3.6 });
    kit.box(6.3, .3, 4.3, 0x8a8c95, { y: 7.2 });
    // the colourful tile facade
    const tiles = [P.red, P.gold, P.sky, P.green, P.orange, P.purple, P.white];
    for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) {
        if (rnd() < .3) continue;
        kit.box(.72, .9, .08, tiles[Math.floor(rnd() * tiles.length)], { x: -2.6 + c * .86, y: 1.3 + r * .96, z: 2.04, ink: false });
    }
    // the bike (Oct 1954: Cassius Clay's red Schwinn, stolen)
    const bike = new THREE.Group();
    const BK = new Kit({ ink: full, inkT: .04 });
    [-.62, .62].forEach(x => BK.add(new THREE.TorusGeometry(.48, .07, 6, 16), P.black, { x, y: .5 }));
    BK.beam(new THREE.Vector3(-.62, .5, 0), new THREE.Vector3(0, .55, 0), .06, P.red);
    BK.beam(new THREE.Vector3(0, .55, 0), new THREE.Vector3(.5, 1.05, 0), .06, P.red);
    BK.beam(new THREE.Vector3(-.62, .5, 0), new THREE.Vector3(-.2, 1.05, 0), .06, P.red);
    BK.beam(new THREE.Vector3(-.2, 1.05, 0), new THREE.Vector3(.5, 1.05, 0), .07, P.red);
    BK.beam(new THREE.Vector3(.62, .5, 0), new THREE.Vector3(.5, 1.3, 0), .05, 0xcfcfcf);
    BK.box(.12, .05, .7, 0xcfcfcf, { x: .5, y: 1.32 });
    BK.box(.4, .1, .18, P.black, { x: -.22, y: 1.15 });
    dyn(BK, bike);
    bike.position.set(AC.x + 3.8, .2, AC.z + 5.6);
    bike.rotation.y = -.5;
    bike.scale.setScalar(1.35);
    scene.add(bike);
    const bikeState = { gone: 0 };
    const bikeHit = hitBox(2.6, 2.4, 2.2, AC.x + 3.8, 1, AC.z + 5.6, scene);
    const clickBike = () => { if (bikeState.gone > 0) return; bikeState.gone = 20; egg('redbike'); };
    click(bikeHit, clickBike, () => bikeState.gone <= 0);
    const acHit = hitBox(6.4, 7.6, 4.4, AC.x, 3.8, AC.z, scene);
    click(acHit, () => egg('alicenter'));
    acts.bike = clickBike;
    updaters.push((dt) => {
        if (bikeState.gone <= 0) return;
        bikeState.gone -= dt;
        // whisked away fast; eases back in after a while
        const away = bikeState.gone > 1 ? Math.min(1, (20 - bikeState.gone) / .35) : bikeState.gone;
        bike.scale.setScalar(1.35 * (1 - away));
        bike.position.x = AC.x + 3.8 + away * 6;
        bike.visible = away < .99;
        if (bikeState.gone <= 0) { bike.scale.setScalar(1.35); bike.position.x = AC.x + 3.8; bike.visible = true; }
    });

    // the golden David on his plinth
    const DV = { x: -12.6, z: -8.6 };
    const DK = new Kit({ ink: full, inkT: .05 });
    DK.box(1.5, 1, 1.5, P.stone, { y: .5 });
    const G = 0xf1c232;
    DK.cyl(.2, .16, 1.8, 6, G, { x: -.22, y: 1.9, bucket: 'gold' });
    DK.cyl(.2, .16, 1.8, 6, G, { x: .28, y: 1.9, rz: -.12, bucket: 'gold' });
    DK.box(.8, .5, .45, G, { y: 2.95, bucket: 'gold' });
    DK.cyl(.48, .36, 1.4, 7, G, { y: 3.85, bucket: 'gold' });
    DK.ball(.32, G, { y: 4.85, bucket: 'gold' }, 8, 6);
    DK.ball(.34, 0xd9a31b, { y: 5, z: -.06, sy: .7, bucket: 'gold' }, 8, 5);   // curls
    DK.cyl(.12, .1, 1.3, 5, G, { x: -.62, y: 3.6, rz: -.18, bucket: 'gold' });
    DK.cyl(.12, .1, 1.1, 5, G, { x: .56, y: 4.1, rz: 2.4, bucket: 'gold' });   // the sling arm, up at the shoulder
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
        // turns his back, holds it, turns back around
        const u = davidSpin.t;
        david.rotation.y = u < .6 ? Math.PI * (u / .6) : u < 2.2 ? Math.PI : u < 2.8 ? Math.PI * (1 + (u - 2.2) / .6) : 0;
        if (u >= 2.8) { davidSpin.t = -1; david.rotation.y = 0; }
    });

    // -----------------------------------------------------------
    // SLUGGER MUSEUM (the bat itself lives in hero.js) + WHISKEY ROW
    // -----------------------------------------------------------
    kit.at(-9.4, 0, -14);
    kit.box(4.4, 4.4, 3.6, P.brick, { y: 2.3 });
    kit.box(4.6, .3, 3.8, P.cream, { y: 4.6 });
    kit.windows(-1.5, 1.6, 1.82, 3, 2, 1.5, 1.4, .7, .9, winOpts);
    const slugSign = new THREE.Mesh(new THREE.PlaneGeometry(3.6, .55), new THREE.MeshBasicMaterial({ map: labelTexture('SLUGGER', { bg: '#7a1d14', fg: '#fff3da' }), toneMapped: false }));
    slugSign.position.set(-9.4, 4.1, -12.15);
    scene.add(slugSign);
    // Whiskey Row: cast-iron fronts
    const wr = [[P.cream, 4.6], [P.brick, 5.2], [0xd9c7a3, 4.8], [P.darkBrick, 5.4], [P.cream, 4.4]];
    wr.forEach(([c, h], i) => {
        kit.at(-4.6 + i * 1.75, 0, -13.2);
        kit.box(1.7, h, 3.4, c, { y: h / 2 + .1 });
        kit.box(1.8, .3, 3.5, 0x6d6457, { y: h + .1 });
        kit.windows(-.4, 1.4, 1.71, 2, 3, .8, 1.2, .4, .8, winOpts);
    });
    // barrel pyramid on the sidewalk
    const BR = new Kit({ ink: full, inkT: .05 });
    const barrelGeo = () => new THREE.CylinderGeometry(.52, .52, 1.15, 12).rotateZ(Math.PI / 2);
    const rows = [4, 3, 2, 1];
    rows.forEach((n, r) => {
        for (let i = 0; i < n; i++) {
            if (r === 3) continue;            // the top barrel is its own (it rolls)
            const x = (i - (n - 1) / 2) * 1.08, y = .52 + r * .92;
            BR.add(barrelGeo(), 0x9a5b2f, { x, y, ry: Math.PI / 2 });
            BR.add(new THREE.TorusGeometry(.53, .04, 4, 12), 0x3a3a3a, { x, y, z: .32, ink: false });
            BR.add(new THREE.TorusGeometry(.53, .04, 4, 12), 0x3a3a3a, { x, y, z: -.32, ink: false });
        }
    });
    const barrels = new THREE.Group();
    dyn(BR, barrels);
    barrels.position.set(-1.6, .1, -8.9);
    scene.add(barrels);
    const topBarrel = new THREE.Group();
    const TB = new Kit({ ink: full, inkT: .05 });
    TB.add(barrelGeo(), 0x9a5b2f, { ry: Math.PI / 2 });
    TB.add(new THREE.TorusGeometry(.53, .04, 4, 12), 0x3a3a3a, { z: .32, ink: false });
    TB.add(new THREE.TorusGeometry(.53, .04, 4, 12), 0x3a3a3a, { z: -.32, ink: false });
    dyn(TB, topBarrel);
    const TBHOME = new THREE.Vector3(-1.6, .1 + .52 + 3 * .92, -8.9);
    topBarrel.position.copy(TBHOME);
    scene.add(topBarrel);
    const roll = { t: -1 };
    const barrelHit = hitBox(5, 4.4, 1.6, -1.6, 2, -8.9, scene);
    const wrHit = hitBox(9, 5.5, 3.6, -1.1, 2.8, -13.2, scene);
    const clickBarrels = () => { if (roll.t < 0) roll.t = 0; egg('barrels'); };
    click(barrelHit, clickBarrels);
    click(wrHit, clickBarrels);
    acts.barrels = clickBarrels;
    updaters.push((dt) => {
        if (roll.t < 0) return;
        roll.t += dt;
        const u = roll.t;
        if (u < 1.4) {
            // bump down the stack, then roll off toward the river
            const x = Math.min(u * 2.6, 3.6);
            const y = Math.max(.62, TBHOME.y - Math.max(0, x - .4) * 1.1);
            topBarrel.position.set(TBHOME.x + x, y, TBHOME.z + Math.max(0, u - .9) * 4);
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
    // THE PALACE (marquee + vertical blade sign with chasing bulbs)
    // -----------------------------------------------------------
    const PL = { x: 6.2, z: -12.6 };
    kit.at(PL.x, 0, PL.z);
    kit.box(4.6, 6.4, 3.4, 0xd8a77a, { y: 3.3 });
    kit.box(4.8, .4, 3.6, 0x9e6a45, { y: 6.6 });
    kit.box(4.4, .9, 1.4, 0x22202a, { y: 2.6, z: 2.3 });                 // marquee
    kit.box(.9, 4.4, .3, P.red, { x: 1.4, y: 5.6, z: 1.9 });               // blade sign
    const palTex = labelTexture('PALACE', { w: 64, h: 256, bg: '#c8102e', fg: '#fff2c4', font: '700 44px "Space Mono", monospace' });
    const palC = palTex.image, pc = palC.getContext('2d');
    const paintPalace = () => {
        pc.fillStyle = '#c8102e'; pc.fillRect(0, 0, 64, 256);
        pc.fillStyle = '#fff2c4'; pc.font = '700 38px "Space Mono", monospace'; pc.textAlign = 'center'; pc.textBaseline = 'middle';
        'PALACE'.split('').forEach((ch, i) => pc.fillText(ch, 32, 24 + i * 41));
        palTex.needsUpdate = true;
    };
    paintPalace();
    document.fonts?.ready.then(paintPalace);
    const blade = new THREE.Mesh(new THREE.PlaneGeometry(.8, 4.2), new THREE.MeshBasicMaterial({ map: palTex, toneMapped: false }));
    blade.position.set(PL.x + 1.4, 5.6, PL.z + 2.06);
    scene.add(blade);
    const marqTex = labelTexture('TONIGHT: LOUISVILLE', { w: 512, h: 64, bg: '#fff6dc', fg: '#141414', font: '700 34px "Space Mono", monospace' });
    const marq = new THREE.Mesh(new THREE.PlaneGeometry(4.2, .62), new THREE.MeshBasicMaterial({ map: marqTex, toneMapped: false }));
    marq.position.set(PL.x, 2.6, PL.z + 3.01);
    scene.add(marq);
    const MARQ = ['TONIGHT: LOUISVILLE', 'NOW SHOWING: DERBY', 'HOT BROWN THE MUSICAL', 'SOLD OUT: THUNDER', 'HELD OVER: WINTER'];
    let marqI = 0;
    const bulbPts = [];
    for (let i = 0; i < 22; i++) {
        const t = i / 22;
        // around the blade sign's outline
        const per = 2 * (.9 + 4.4), d = t * per;
        let x, y;
        if (d < .9) { x = -.45 + d; y = 2.2; } else if (d < 5.3) { x = .45; y = 2.2 - (d - .9); } else if (d < 6.2) { x = .45 - (d - 5.3); y = -2.2; } else { x = -.45; y = -2.2 + (d - 6.2); }
        bulbPts.push(new THREE.Vector3(PL.x + 1.4 + x, 5.6 + y, PL.z + 2.1));
    }
    for (let i = 0; i < 14; i++) bulbPts.push(new THREE.Vector3(PL.x - 2.1 + i * .32, 3.12, PL.z + 3.02));
    const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.09, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), bulbPts.length);
    const tm = new THREE.Matrix4();
    bulbPts.forEach((p, i) => { tm.makeTranslation(p.x, p.y, p.z); bulbs.setMatrixAt(i, tm); bulbs.setColorAt(i, _c.setHex(0xffe08a)); });
    scene.add(bulbs);
    addNeon(new THREE.BoxGeometry(.9, 4.4, .3).translate(PL.x + 1.4, 5.6, PL.z + 1.9), false);
    let chase = 0;
    const palHit = hitBox(5, 7, 4.4, PL.x, 3.5, PL.z + .6, scene);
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
            _c.setHex(on ? 0xfff1b0 : 0x6b5a2a).multiplyScalar(on ? .8 + E.N * .7 : 1);
            bulbs.setColorAt(i, _c);
        }
        bulbs.instanceColor.needsUpdate = true;
    });

    // -----------------------------------------------------------
    // WATERFRONT PARK (lawns, trees, flags) — east of the bridge
    // -----------------------------------------------------------
    kit.at();
    [[22, -10.5, 5, 2.4], [27, -12, 4, 2], [20, -15, 3.6, 1.8]].forEach(([x, z, r, h]) => {
        kit.add(new THREE.SphereGeometry(1, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2), P.lawn, { x, y: -.2, z, sx: r, sy: h * .5, sz: r * .55, inkT: .08 });
    });
    for (let i = 0; i < 16; i++) {
        const x = 18.5 + rnd() * 10, z = -9 - rnd() * 7, s = .8 + rnd() * .5;
        kit.cyl(.12 * s, .16 * s, 1.2 * s, 5, P.wood, { x, y: .6 * s + .5, z, ink: false });
        kit.add(new THREE.IcosahedronGeometry(1 * s, 0), i % 2 ? 0x5f8f48 : 0x79a957, { x, y: 1.9 * s + .5, z, inkT: .07 });
    }
    // flagpoles along the river walk
    for (let i = 0; i < 3; i++) {
        kit.cyl(.05, .06, 5, 5, 0xdedede, { x: 19 + i * 3.2, y: 2.6, z: -7.6, ink: false });
    }
    const flags = [];
    for (let i = 0; i < 3; i++) {
        const f = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .8, 6, 1), new THREE.MeshLambertMaterial({ color: [P.red, 0xffffff, 0x2a4ea0][i], side: THREE.DoubleSide }));
        f.position.set(19 + i * 3.2 + .72, 4.6, -7.6);
        scene.add(f);
        flags.push(f);
    }
    updaters.push((dt, T) => { flags.forEach((f, i) => { f.rotation.y = Math.sin(T * 2.5 + i) * .25; }); });

    // -----------------------------------------------------------
    // THE WATER TOWER (1860), with the 1937 high-water line
    // -----------------------------------------------------------
    const WTW = { x: 36.5, z: -13 };
    kit.at(WTW.x, 0, WTW.z);
    kit.cyl(3.4, 3.6, .8, 24, P.stone, { y: .4 });
    kit.cyl(3.2, 3.2, .4, 24, P.white, { y: 4.5 });
    for (let i = 0; i < 14; i++) {                                       // the portico columns
        const a = i / 14 * Math.PI * 2;
        kit.cyl(.17, .2, 3.6, 6, P.white, { x: Math.cos(a) * 2.8, y: 2.6, z: Math.sin(a) * 2.8 });
        if (i % 2 === 0) kit.add(new THREE.CapsuleGeometry(.14, .4, 2, 5), 0xd8d4c8, { x: Math.cos(a) * 2.95, y: 5.15, z: Math.sin(a) * 2.95 });   // statues
    }
    kit.cyl(1.6, 1.9, 3.8, 10, P.white, { y: 2.6 });                    // pump house core
    kit.cyl(.85, 1.1, 10.5, 10, P.white, { y: 9.9 });                   // the column
    kit.cyl(1.25, 1.25, .35, 10, 0xe5ded0, { y: 9.2 });
    kit.cyl(1.05, 1.05, .35, 10, 0xe5ded0, { y: 15.2 });
    kit.cyl(.7, .7, 1.6, 8, P.white, { y: 16.2 });                     // lantern
    kit.windows(-.25, 15.9, .71, 1, 1, 0, 0, .5, .8, { ...winOpts, lit: 1 });
    kit.cone(.9, 1.6, 8, 0x8ca6a1, { y: 17.8 });
    kit.cyl(.03, .03, 1.6, 4, P.ink, { y: 19.2, ink: false });
    kit.box(.7, .4, .02, P.red, { x: .35, y: 19.6, ink: false });
    // the 1937 line: a blue ring and a plaque, at "flood height"
    const FLOOD_H = 3.1;
    kit.add(new THREE.TorusGeometry(1.95, .07, 4, 32).rotateX(Math.PI / 2), 0x1a5cff, { y: FLOOD_H, ink: false });
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .42), new THREE.MeshBasicMaterial({ map: labelTexture('▼ 1937 ▼', { w: 256, h: 64, bg: '#1a5cff', fg: '#ffffff' }), toneMapped: false }));
    plaque.position.set(WTW.x, FLOOD_H + .4, WTW.z + 1.98);
    scene.add(plaque);
    addNeon(new THREE.CylinderGeometry(.85, 1.1, 10.5, 10).translate(WTW.x, 9.9, WTW.z), true);
    const flood = { t: -1, y: 0 };
    const towerHit = hitBox(7, 20, 7, WTW.x, 9, WTW.z, scene);
    const clickFlood = () => { if (flood.t < 0) flood.t = 0; egg('flood'); };
    click(towerHit, clickFlood);
    acts.flood = clickFlood;

    // -----------------------------------------------------------
    // CAVE HILL (gatehouse with its clock tower, headstones, obelisks)
    // -----------------------------------------------------------
    const CH = { x: 50, z: -19 };
    kit.at(CH.x, 0, CH.z);
    kit.add(new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0x7ea35c, { y: -.3, sx: 10, sy: 3.4, sz: 6, inkT: .08 });
    for (let i = 0; i < (full ? 30 : 12); i++) {
        const a = rnd() * Math.PI * 2, r = 2 + rnd() * 6.5;
        const x = Math.cos(a) * r, z = Math.sin(a) * r * .5 + .5;
        const y = Math.max(0, 3.4 * Math.sqrt(Math.max(0, 1 - (x / 10) ** 2 - (z / 6) ** 2))) - .4;
        if (i % 6 === 0) { kit.box(.3, 1.4, .3, 0xe8e4da, { x, y: y + .7, z }); kit.cone(.22, .4, 4, 0xe8e4da, { x, y: y + 1.6, z }); }
        else kit.box(.45, .55, .14, 0xe0dccf, { x, y: y + .25, z, ry: (rnd() - .5) * .4, inkT: .04 });
    }
    for (let i = 0; i < 5; i++) {
        const x = -6 + i * 3, z = -2 - rnd() * 2;
        const y = Math.max(0, 3.4 * Math.sqrt(Math.max(0, 1 - (x / 10) ** 2 - (z / 6) ** 2))) - .4;
        kit.cone(.9, 3.2, 6, 0x3e5f3a, { x, y: y + 1.9, z });
    }
    // gatehouse + clock tower out front
    kit.at(CH.x - 1, 0, CH.z + 7.6);
    kit.box(5, 2.4, 1.6, 0xb9a98a, { y: 1.3 });
    kit.box(1.6, 1.8, 1.8, 0xb9a98a, { y: 1.1 }, 0);
    kit.box(1.4, 5.6, 1.4, 0xc4b495, { y: 3.4 });
    kit.cone(1.1, 1.8, 4, P.slate, { y: 7.1, ry: Math.PI / 4 });
    kit.add(new THREE.CircleGeometry(.45, 16), 0xfff8e6, { y: 5.4, z: .72, ink: false, bucket: 'glass' });
    kit.box(.04, .34, .02, P.ink, { y: 5.52, z: .74, ink: false });
    kit.box(.26, .04, .02, P.ink, { x: .1, y: 5.4, z: .74, ink: false });
    const chHit = hitBox(20, 8, 14, CH.x, 2.5, CH.z + 2, scene);
    click(chHit, () => egg('cavehill'));
    acts.cavehill = () => egg('cavehill');

    // -----------------------------------------------------------
    // GREAT BALLOON RACE (daytime)
    // -----------------------------------------------------------
    const balloons = [];
    if (full) [[-48, 19, -44, [P.red, P.gold]], [-6, 23, -52, [P.sky, 0xffffff]], [34, 20, -46, [P.purple, P.mint]]].forEach(([x, y, z, [a, b]], bi) => {
        const g = new THREE.Group();
        const BK2 = new Kit({ ink: true, inkT: .08 });
        // gores: alternating coloured wedges
        for (let i = 0; i < 8; i++) {
            BK2.add(new THREE.SphereGeometry(2.2, 3, 10, i / 8 * Math.PI * 2, Math.PI / 4, 0, Math.PI * .78), i % 2 ? a : b, { sy: 1.18, ink: false });
        }
        BK2.add(new THREE.SphereGeometry(2.25, 12, 8, 0, Math.PI * 2, 0, Math.PI * .78), 0x000000, { sy: 1.18, bucket: 'none' });
        BK2.cone(1.2, 1.2, 8, b, { y: -2.2, rz: Math.PI });
        BK2.box(.7, .55, .7, P.wood, { y: -3.6 });
        BK2.buckets.none = [];        // only its outline
        dyn(BK2, g);
        g.position.set(x, y, z);
        scene.add(g);
        const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xffa630, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
        flame.position.set(0, -2.9, 0);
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
            if (b.g.position.x > 80) b.g.position.x = -90;
            b.g.position.y = b.y + Math.sin(T * .4 + b.ph) * .8 + b.lift;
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
        const SK = new Kit({ ink: full, inkT: .04 });
        SK.ball(.46, skin, { y: 0 }, 12, 8);
        SK.add(new THREE.SphereGeometry(.49, 12, 6, 0, Math.PI * 2, 0, Math.PI * .45), hair, { y: .02, rx: -.25 });
        SK.ball(.06, P.ink, { x: -.15, y: .06, z: .42, ink: false }, 6, 4);
        SK.ball(.06, P.ink, { x: .15, y: .06, z: .42, ink: false }, 6, 4);
        dyn(SK, h);
        h.position.set(x, -1, z);
        h.userData.ph = i * 1.3;
        swimmers.add(h);
        return h;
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
        // pop up one after another, hang around, sink
        swimmers.visible = true;
        swimHeads.forEach((h, i) => {
            const up = Math.min(1, Math.max(0, (u - i * .18) / .6)) * Math.min(1, Math.max(0, (11 - u - i * .1) / .9));
            h.position.y = -1 + up * 1.18 + Math.sin(T * 1.7 + h.userData.ph) * .06 * up + E.floodY;
            h.rotation.z = Math.sin(T * 1.1 + h.userData.ph) * .08;
        });
        if (u > 12) { swim.t = -1; swimmers.visible = false; }
    });

    // -----------------------------------------------------------
    // HIGHLANDS / BARDSTOWN ROAD fill: small houses behind the landmarks
    // -----------------------------------------------------------
    const fillCols = [0xe8d9b8, 0xd7b08b, 0xbfd0c4, 0xe3c1b8, 0xcfc4dd, 0xd9d2a6, 0xc96f53];
    for (let i = 0, tries = 0; i < (full ? 70 : 30) && tries < 400; tries++) {
        const x = -84 + rnd() * 160, z = -31 - rnd() * 22;
        if (Math.abs(x - 6) < 10 && z > -40) continue;            // downtown towers
        if (Math.abs(x - CD.x) < 11 && z > -30) continue;
        const w = 1.6 + rnd() * 1.2, h = 1.4 + rnd() * 1.6, d = 2 + rnd();
        kit.at(x, 0, z, (rnd() - .5) * .3);
        kit.box(w, h, d, fillCols[i % fillCols.length], { y: h / 2 + .1, inkT: .1 });
        kit.gable(w + .3, .9 + rnd() * .5, d + .2, i % 3 ? P.slate : 0x7b3f35, { y: h + .1, inkT: .1 });
        if (rnd() < .6) kit.add(new THREE.PlaneGeometry(.4, .5), 0xffffff, { x: (rnd() - .5) * (w - .6), y: h * .55, z: d / 2 + .02, bucket: rnd() < .5 ? 'glass' : 'glassOff', ink: false });
        i++;
    }

    // -----------------------------------------------------------
    // GOATMAN (peeks from behind a trestle leg; hero.js owns the trestle + eyes)
    // -----------------------------------------------------------
    const goat = new THREE.Group();
    const GK = new Kit({ ink: full, inkT: .06 });
    GK.add(new THREE.CapsuleGeometry(.55, 1.4, 3, 8), 0x3a3330, { y: 1.4 });
    GK.ball(.5, 0x3a3330, { y: 2.9, sx: .9, sz: 1.2 });
    GK.cone(.25, .5, 4, 0x3a3330, { y: 2.5, z: .5, rx: 1.9 });
    [-1, 1].forEach(sd => GK.add(new THREE.TorusGeometry(.35, .08, 4, 10, Math.PI * 1.2), 0xd8cfb6, { x: .32 * sd, y: 3.4, ry: Math.PI / 2, rz: sd > 0 ? .2 : -.2 }));
    dyn(GK, goat);
    scene.add(goat);

    // -----------------------------------------------------------
    // build the merged statics
    // -----------------------------------------------------------
    const statics = kit.build(scene, mats, inkMat);

    return {
        kit, clickables, acts, inkMat, statics, goat,
        // where each clickable thing stands, so a keyboard press can slide the camera to it
        focus: { horse: CD.x + 6, witch: WT.x, shotgun: -34, magbar: MB.x, bike: AC.x + 3.8, david: DV.x, barrels: -2, palace: PL.x, flood: WTW.x, cavehill: CH.x },
        floodH: FLOOD_H,
        hills, hillMat,
        flood,
        update(dt, T, E) {
            glassMat.emissiveIntensity = E.N * 1.05 * (1 - E.X * .25);
            goldMat.emissive.setHex(0x5a3c00).multiplyScalar(1 + E.N * 1.5);
            inkMat.color.setHex(P.ink).lerp(_c.setHex(0x05060c), E.N);
            updaters.forEach(fn => fn(dt, T, E));
        },
    };
}
