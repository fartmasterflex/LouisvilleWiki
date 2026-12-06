// --- js/easter_eggs.js ---
// Every secret on the site lives here. See secrets.js for the vault.
import { unlock, isFound, foundCount, SECRETS, onSecretsChange } from './secrets.js';
import { sfx } from './audio.js';
import { toast, openModal, closeModal, onModalClose, escapeHtml, rand, isTouch, prefersReducedMotion } from './utils.js';
import { registerSearchEgg } from './search.js';
import { state } from './state.js';

let hero = null;
export function setHero(h) { hero = h; if (hero && state.neonOn) hero.setNeon(true); }

// Lazy 3D effects with graceful fallbacks
let fxMod = null;
async function fx() {
    if (fxMod) return fxMod;
    try { fxMod = await import('./three/fx.js'); } catch (e) { fxMod = null; }
    return fxMod;
}

function overlay(cls = '') {
    const o = document.createElement('div');
    o.className = 'egg-overlay ' + cls;
    document.body.appendChild(o);
    return o;
}

// Shake the page content (never <body>: a transform left on body turns it into the
// containing block for every position:fixed element, and modals/toasts land off screen)
function shakePage() {
    const el = document.getElementById('app');
    if (!el) return;
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
    el.addEventListener('animationend', () => el.classList.remove('shake'), { once: true });
}

function banner(parent, html, ms = 4200) {
    const b = document.createElement('div');
    b.className = 'egg-banner';
    b.innerHTML = html;
    parent.appendChild(b);
    requestAnimationFrame(() => requestAnimationFrame(() => b.classList.add('in')));
    setTimeout(() => b.classList.remove('in'), ms);
    return b;
}

// DOM confetti fallback (no WebGL)
function domConfetti(colors = ['#eaff00', '#d7263d', '#ffffff', '#111111', '#00bbff'], n = 90) {
    const o = overlay();
    for (let i = 0; i < n; i++) {
        const c = document.createElement('div');
        const s = 6 + Math.random() * 10;
        c.style.cssText = `position:absolute;width:${s}px;height:${s * .6}px;background:${rand(colors)};left:${Math.random() * 100}%;top:-20px;`;
        o.appendChild(c);
        c.animate([{ transform: 'translateY(0) rotate(0)', opacity: 1 }, { transform: `translateY(${innerHeight + 40}px) rotate(${Math.random() * 720}deg)`, opacity: .2 }],
            { duration: 1800 + Math.random() * 1800, delay: Math.random() * 500, easing: 'ease-in', fill: 'forwards' });
    }
    setTimeout(() => o.remove(), 4200);
}

export async function celebrate(opts = {}) {
    const m = await fx();
    if (m) m.confetti(opts); else domConfetti();
}

// -----------------------------------------------
// FLEUR STORM (click the 3D fleur, or type "fleur")
// -----------------------------------------------
let fleurBusy = false;
export async function fleurRain() {
    if (fleurBusy) return;
    fleurBusy = true;
    unlock('fleur');
    sfx.whoosh();
    hero?.spinFleur();
    const m = await fx();
    if (m) await m.fleurStorm();
    else await flatFleurRain();
    fleurBusy = false;
}

function flatFleurRain() {
    return new Promise(res => {
        const canvas = document.createElement('canvas');
        canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9700;';
        document.body.appendChild(canvas);
        const ctx = canvas.getContext('2d');
        canvas.width = innerWidth; canvas.height = innerHeight;
        const colors = ['#eaff00', '#ffffff', '#c8a400', '#fffbe6', '#111111'];
        const F = Array.from({ length: 150 }, () => ({ x: Math.random() * canvas.width, y: -40 - Math.random() * canvas.height * 1.5, s: 14 + Math.random() * 38, v: 1.2 + Math.random() * 4, w: Math.random() * 6, r: Math.random() * 6, rs: (Math.random() - .5) * .06 }));
        let frame = 0;
        (function draw() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            F.forEach((f, i) => {
                f.y += f.v; f.w += .03; f.r += f.rs; f.x += Math.sin(f.w);
                ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.r);
                ctx.font = `${f.s}px serif`; ctx.fillStyle = colors[i % colors.length]; ctx.textAlign = 'center';
                ctx.fillText('⚜', 0, 0); ctx.restore();
                if (f.y > canvas.height + 40) { f.y = -40; f.x = Math.random() * canvas.width; }
            });
            if (++frame < 540) requestAnimationFrame(draw);
            else { canvas.remove(); res(); }
        })();
    });
}

// -----------------------------------------------
// BUSTED SIGN (title x3): the letters fall off the sign, bounce, then snap back
// -----------------------------------------------
let signBusy = false;
function bustedSign() {
    const title = document.getElementById('wikiTitle');
    const hero = document.getElementById('hero');
    if (signBusy || !title || !hero) return;
    const letters = [...title.querySelectorAll('.t-lou .ch'), title.querySelector('.t-wiki')].filter(Boolean);
    if (!letters.length) return;
    signBusy = true;
    unlock('sign');
    if (prefersReducedMotion()) {
        title.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(2deg)' }, { transform: 'rotate(0)' }], { duration: 500 });
    } else {
        const floor = hero.getBoundingClientRect().bottom - 8;
        letters.forEach((el, i) => {
            const r = el.getBoundingClientRect();
            const dy = Math.max(40, floor - r.bottom);
            const dx = (Math.random() - .5) * 120;
            const spin = (Math.random() - .5) * 140;
            // keep each letter's own resting transform (WIKI sits at a tilt)
            const rest = getComputedStyle(el).transform;
            const base = rest === 'none' ? '' : ' ' + rest;
            el.animate([
                { transform: rest, easing: 'cubic-bezier(.5, 0, 1, .5)' },               // falls (gravity)
                { transform: `translate(${dx}px, ${dy}px) rotate(${spin}deg)${base}`, offset: .3, easing: 'ease-out' },
                { transform: `translate(${dx * 1.15}px, ${dy - 36}px) rotate(${spin * 1.15}deg)${base}`, offset: .38, easing: 'ease-in' },   // bounce
                { transform: `translate(${dx * 1.25}px, ${dy}px) rotate(${spin * 1.25}deg)${base}`, offset: .46 },
                { transform: `translate(${dx * 1.25}px, ${dy}px) rotate(${spin * 1.25}deg)${base}`, offset: .78, easing: 'cubic-bezier(.3, 1.5, .5, 1)' },
                { transform: rest },                                                      // the sign guy fixes it
            ], { duration: 3400, delay: i * 45 });
        });
        setTimeout(() => sfx.punch(), 1000);
    }
    setTimeout(() => toast('Somebody call the sign guy.', { kicker: 'CLATTER', emoji: '🪧', duration: 2600 }), 1200);
    setTimeout(() => { signBusy = false; }, 3900);
}

// -----------------------------------------------
// CHURCHILL DOWNS (click the horse, or type "derby")
// -----------------------------------------------
export async function churchill() {
    if (document.getElementById('churchillOverlay')) return;
    unlock('derby');
    sfx.bugle();
    const o = overlay();
    o.id = 'churchillOverlay';
    const flash = document.createElement('div');
    flash.style.cssText = 'position:absolute;inset:0;background:linear-gradient(135deg,#c8102e 0%,#fff 50%,#f5c518 100%);opacity:0;transition:opacity .25s;';
    o.appendChild(flash);
    requestAnimationFrame(() => { flash.style.opacity = '.28'; setTimeout(() => { flash.style.opacity = '0'; }, 380); });
    banner(o, 'And they’re off! 🏇<small>THE MOST EXCITING TWO MINUTES IN SPORTS</small>', 4600);

    // the field
    for (let i = 0; i < 9; i++) {
        const h = document.createElement('div');
        h.textContent = '🏇';
        const size = 26 + i * 4;
        h.style.cssText = `position:absolute;left:0;top:${46 + i * 5.5}%;font-size:${size}px;transform:scaleX(-1);`;
        o.appendChild(h);
        const dur = 2300 + Math.random() * 900;
        h.animate([{ transform: `translateX(-90px) scaleX(-1)` }, { transform: `translateX(${innerWidth + 120}px) scaleX(-1)` }], { duration: dur, delay: 150 + i * 70, easing: 'linear', fill: 'forwards' });
        h.animate([{ translate: '0 0' }, { translate: '0 -8px' }, { translate: '0 0' }], { duration: 260, iterations: Infinity });
        // dust
        for (let d = 0; d < 3; d++) setTimeout(() => {
            const p = document.createElement('div');
            p.textContent = '💨';
            p.style.cssText = `position:absolute;top:${48 + i * 5.5}%;left:${(d + 1) * 22}%;font-size:${size * .6}px;opacity:.6;`;
            o.appendChild(p);
            p.animate([{ opacity: .7, transform: 'scale(.6)' }, { opacity: 0, transform: 'scale(1.6) translateX(-30px)' }], { duration: 900, fill: 'forwards' });
        }, 400 + d * 500 + i * 60);
    }
    const m = await fx();
    if (m) m.rosePetals();
    else domConfetti(['#c8102e', '#a00d24', '#ffffff', '#f5c518']);
    setTimeout(() => o.remove(), 5200);
}

// -----------------------------------------------
// THUNDER OVER LOUISVILLE (type "thunder")
// -----------------------------------------------
let thunderOn = false;
export async function thunder() {
    if (thunderOn) return;
    thunderOn = true;
    unlock('thunder');
    const o = overlay();
    o.style.zIndex = 9750;
    const sky = document.createElement('div');
    sky.className = 'hero-fallback';
    sky.style.cssText = 'position:absolute;inset:auto 0 0 0;height:28vh;background:none;z-index:1;opacity:.95;--ink:#05050b;';
    o.appendChild(sky);
    banner(o, '🎆 Thunder Over Louisville 🎆<small>THE BIGGEST FIREWORKS SHOW ON THE CONTINENT</small>', 5000);
    const skip = document.createElement('button');
    skip.className = 'chip-btn';
    skip.textContent = 'skip ✕';
    skip.style.cssText = 'position:absolute;right:16px;top:16px;pointer-events:auto;background:#111;color:#fff;border-color:#fff;z-index:2;';
    o.appendChild(skip);
    const m = await fx();
    let stop;
    const done = () => { o.remove(); thunderOn = false; };
    skip.onclick = () => { m?.stopAll(); done(); };
    if (m) {
        sfx.boom(0, .4);
        await m.fireworks({
            onBurst: () => {
                const d = .15 + Math.random() * .3;
                sfx.boom(d, .25 + Math.random() * .3);
                if (Math.random() < .5) sfx.crackle(d + .4);
            }
        });
        done();
    } else {
        for (let i = 0; i < 6; i++) setTimeout(() => domConfetti(['#ff4455', '#ffd700', '#44ccff', '#eaff00', '#ffffff'], 40), i * 700);
        stop = setTimeout(done, 5000);
    }
}

// -----------------------------------------------
// BAT COUNTRY (type "gonzo")
// -----------------------------------------------
export async function gonzo() {
    if (document.body.classList.contains('gonzo')) return;
    unlock('gonzo');
    sfx.whoosh();
    document.body.classList.add('gonzo');
    const o = overlay();
    banner(o, '🦇 Welcome to Bat Country 🦇<small>HUNTER S. THOMPSON · LOUISVILLE-BORN · SLUGGER EDITION</small>', 5200);
    const m = await fx();
    if (m) await m.batCountry();
    else await new Promise(r => setTimeout(r, 5000));
    document.body.classList.remove('gonzo');
    o.remove();
}

// -----------------------------------------------
// THE GREATEST (type "ali")
// -----------------------------------------------
export function ali() {
    if (document.getElementById('aliOverlay')) return;
    const o = overlay();
    o.id = 'aliOverlay';
    const b = banner(o, 'Float like a butterfly… 🦋<small>CATCH ONE</small>', 7000);
    let caught = false;
    const flyers = [];
    for (let i = 0; i < 9; i++) {
        const f = document.createElement('div');
        f.className = 'flyer';
        f.textContent = '🦋';
        f.style.fontSize = `${30 + Math.random() * 24}px`;
        o.appendChild(f);
        const st = { x: -60 - Math.random() * 300, y: innerHeight * (.2 + Math.random() * .6), ph: Math.random() * 6, sp: 70 + Math.random() * 70, el: f, dead: false };
        flyers.push(st);
        const hit = () => {
            if (st.dead) return;
            st.dead = true;
            f.textContent = '🐝';
            sfx.punch();
            shakePage();
            f.animate([{ transform: `translate(${st.x}px,${st.y}px) scale(1)` }, { transform: `translate(${st.x + 400}px,${st.y - 500}px) scale(2.4) rotate(40deg)`, opacity: 0 }], { duration: 900, fill: 'forwards' });
            if (!caught) {
                caught = true;
                b.innerHTML = '…sting like a bee! 🐝<small>MUHAMMAD ALI · LOUISVILLE’S OWN · THE GREATEST</small>';
                unlock('ali');
            }
        };
        f.addEventListener('pointerdown', hit);
    }
    let last = performance.now();
    const t0 = last;
    (function tick(now) {
        const dt = (now - last) / 1000; last = now;
        flyers.forEach(s => {
            if (s.dead) return;
            s.ph += dt * 3;
            s.x += s.sp * dt;
            const y = s.y + Math.sin(s.ph) * 40;
            s.el.style.transform = `translate(${s.x}px,${y}px) rotate(${Math.sin(s.ph * 2) * 18}deg) scaleX(${Math.sin(s.ph * 6) > 0 ? 1 : .7})`;
        });
        if (now - t0 < 11000 && flyers.some(s => !s.dead && s.x < innerWidth + 60)) requestAnimationFrame(tick);
        else setTimeout(() => o.remove(), 600);
    })(last);
}

// -----------------------------------------------
// BOURBON (type "bourbon")
// -----------------------------------------------
let bourbonTimer = null;
export function bourbon() {
    unlock('bourbon');
    sfx.clink();
    document.body.classList.add('bourbon');
    toast('One neat pour of Kentucky’s finest. Things may get a little… wavy.', { kicker: 'BOURBON MODE', emoji: '🥃' });
    clearTimeout(bourbonTimer);
    bourbonTimer = setTimeout(() => {
        document.body.classList.remove('bourbon');
        toast('Drink some water, friend.', { kicker: 'SOBERING UP', emoji: '💧' });
    }, 11000);
}

// -----------------------------------------------
// TWO DEGREES (click the city in the 3D header): asks the only question that
// matters here. Answer it and you get called a dork. A hint-free joke, not a vault secret.
// -----------------------------------------------
const SCHOOLS = [
    "Assumption", "Atherton", "Ballard", "Brown School", "Butler", "Central", "Christian Academy", "DeSales", "Doss",
    "duPont Manual", "Eastern", "Fairdale", "Fern Creek", "Holy Cross", "Iroquois", "Jeffersontown", "Kentucky Country Day",
    "Louisville Collegiate", "Louisville Male", "Mercy Academy", "Moore", "Pleasure Ridge Park", "Presentation Academy",
    "Sacred Heart Academy", "Seneca", "Shawnee", "Southern", "St. Francis", "St. Xavier", "Trinity", "Valley", "Waggener", "Western",
    "Across the river (Indiana)", "I'm not from here",
];

export function whatHighSchool() {
    const sel = document.getElementById('hsSelect');
    if (!sel) return;
    if (!sel.options.length) {
        sel.innerHTML = `<option value="">Pick one…</option>` + SCHOOLS.map(s => `<option>${escapeHtml(s)}</option>`).join('');
        sel.addEventListener('change', () => {
            if (!sel.value) return;
            closeModal('hsModal');
            setTimeout(() => {
                openModal('dorkModal');
                sfx.error();
            }, 380);
        });
    }
    sel.value = '';
    openModal('hsModal');
}

// -----------------------------------------------
// AD NAUSEAM (click the billboard through every ad). Auto-rotation doesn't count.
// -----------------------------------------------
const adsSeen = new Set();
let adsTotal = 0;
function readAd({ idx, total }) {
    if (total !== adsTotal) { adsTotal = total; adsSeen.clear(); }
    adsSeen.add(idx);
    if (adsSeen.size >= total && unlock('ads')) {
        setTimeout(() => toast('You read every billboard in town. Mornay Mutual would like a word.', { kicker: 'AD NAUSEAM', emoji: '🪧' }), 1400);
    }
}

// -----------------------------------------------
// 502 BAD GATEWAY (type "502")
// -----------------------------------------------
export function badGateway() {
    if (document.querySelector('.fake-error')) return;
    unlock('502');
    const o = document.createElement('div');
    o.className = 'fake-error';
    o.innerHTML = `<h1>502 Bad Gateway</h1><hr><p>nginx/1.502.0 (Kentucky)</p><div class="fe-stamp">JK — 502 is our area code.<br>Welcome home.</div>`;
    document.body.appendChild(o);
    sfx.error();
    setTimeout(() => { o.querySelector('.fe-stamp').classList.add('in'); sfx.stamp(); }, 1300);
    const kill = () => { o.remove(); };
    o.addEventListener('click', kill);
    setTimeout(kill, 6500);
}

// -----------------------------------------------
// POPE LICK MONSTER (click the eyes under the trestle at night, or type "popelick")
// -----------------------------------------------
export function popeLick() {
    if (document.querySelector('.popelick')) return;
    unlock('pope');
    sfx.horn();
    const o = document.createElement('div');
    o.className = 'popelick';
    o.innerHTML = `<div class="goat">🐐</div><div class="eyes"><i></i><i></i></div><div class="warn">STAY OFF THE TRESTLE.<small>THE POPE LICK MONSTER IS WATCHING · CLICK TO FLEE</small></div>`;
    document.body.appendChild(o);
    const kill = () => { o.remove(); };
    o.addEventListener('click', kill);
    setTimeout(kill, 6000);
}

// -----------------------------------------------
// WEIRD MODE (footer button)
// -----------------------------------------------
let weirdMode = false;
export function toggleWeird() {
    weirdMode = !weirdMode;
    document.body.classList.toggle('weird', weirdMode);
    const btn = document.getElementById('weirdBtn');
    if (btn) btn.textContent = weirdMode ? 'ok that’s weird enough' : 'Keep Louisville Weird';
    if (weirdMode) { sfx.kazoo(); unlock('weird'); }
}

// -----------------------------------------------
// NEON SIGN
// -----------------------------------------------
export function toggleNeon() {
    const title = document.getElementById('wikiTitle');
    const sw = document.getElementById('neon-switch');
    if (!title || !sw) return;
    state.neonOn = !state.neonOn;
    const on = state.neonOn;
    sw.classList.toggle('on', on);
    sw.setAttribute('aria-pressed', on);
    sfx.click();
    title.classList.remove('neon-on', 'neon-flicker', 'neon-shutoff');
    void title.offsetWidth;
    if (on) {
        unlock('neon');
        title.classList.add('neon-flicker');
        title.addEventListener('animationend', () => { title.classList.remove('neon-flicker'); if (state.neonOn) title.classList.add('neon-on'); }, { once: true });
        // flicker the city on with the sign
        setTimeout(() => hero?.setNeon(true), 120);
        setTimeout(() => hero?.setNeon(false), 260);
        setTimeout(() => hero?.setNeon(state.neonOn), 420);
    } else {
        title.classList.add('neon-shutoff');
        title.addEventListener('animationend', () => title.classList.remove('neon-shutoff'), { once: true });
        hero?.setNeon(false);
    }
}

// -----------------------------------------------
// HIDDEN GEMS + BOAT RACE
// -----------------------------------------------
// The prize for beating Cincinnati: spots most locals have never been to. `q` is the map search.
const hiddenGems = [
    { emoji: "🏮", name: "Belgravia Court", area: "Old Louisville", q: "Belgravia Court Louisville KY",
      note: "Louisville's first walking court (early 1890s): Victorian houses facing a shared green, gas lamps, and no street at all.",
      tip: "Walk in from St. James Court at dusk, when the gas lamps come on." },
    { emoji: "🏺", name: "Portland Wharf Park", area: "Portland", q: "Portland Wharf Park Louisville KY",
      note: "55 acres on the river where the 1811 river town of Portland lies buried. Archaeologists still dig here.",
      tip: "Bike the Riverwalk out past the floodwall and read the interpretive signs." },
    { emoji: "🏰", name: "Crescent Hill Reservoir", area: "Crescent Hill", q: "Crescent Hill Reservoir Louisville KY",
      note: "A nearly one-mile loop around the 1879 reservoir, with a Gothic gatehouse modeled on a castle on the Rhine.",
      tip: "Open dawn to dusk. The gatehouse itself opens on select summer Wednesdays." },
    { emoji: "🐚", name: "The Fossil Beds at Low Water", area: "Falls of the Ohio", q: "Falls of the Ohio State Park",
      note: "When the river drops, you can walk out onto a 390-million-year-old coral reef.",
      tip: "Go August to October, when the river is lowest. Look, photograph, and leave the fossils be." },
    { emoji: "🧶", name: "The Little Loomhouse", area: "Kenwood Hill", q: "Little Loomhouse Louisville KY",
      note: "Three 1800s board-and-batten cabins where weaving is still taught, up the hill where the 'Happy Birthday' Hill sisters lived.",
      tip: "Check tour hours first. It's an uphill walk on gravel." },
    { emoji: "🛶", name: "Six Mile Island", area: "The Ohio River", q: "Six Mile Island State Nature Preserve",
      note: "An island nature preserve you can only reach by boat. Herons, egrets, and the Steamboat Race's turnaround.",
      tip: "Paddle about 1.5 miles upstream from the Cox Park ramp and give the barges plenty of room." },
    { emoji: "🐢", name: "Caperton Swamp", area: "River Road", q: "Caperton Swamp Louisville KY",
      note: "A one-mile loop through a real wetland off River Road. Herons, turtles, and zero crowds.",
      tip: "Bring bug spray from May on." },
    { emoji: "💧", name: "Fairmount Falls", area: "Jefferson Memorial Forest", q: "Fairmount Falls Louisville KY",
      note: "A seasonal waterfall tucked into the woods in the southern end of the county.",
      tip: "Only worth the trip after a good rain." },
    { emoji: "🥊", name: "Columbia Gym", area: "S 4th St", q: "Columbia Gym Spalding University Louisville",
      note: "Where a 12-year-old Cassius Clay reported his stolen bike to a cop who ran a boxing gym in the basement.",
      tip: "It's Spalding University's gym now, so pay your respects from the sidewalk." },
    { emoji: "🐐", name: "Hogan's Fountain", area: "Cherokee Park", q: "Hogan's Fountain Cherokee Park Louisville",
      note: "Enid Yandell's bronze Pan (1905) on a fountain at the top of the park, next to the teepee-shaped pavilion.",
      tip: "Bring a dog. Half of Louisville does." },
];

const mapLink = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

export function openHiddenGems() {
    const list = document.getElementById('hiddenGemsList');
    if (list) {
        list.innerHTML = hiddenGems.map((g, i) => `
            <li class="gem" style="animation-delay:${i * 60}ms">
                <span class="gem-num">${String(i + 1).padStart(2, '0')}</span>
                <div class="gem-head">
                    <span class="gem-emoji" aria-hidden="true">${g.emoji}</span>
                    <div><div class="gem-name">${escapeHtml(g.name)}</div><div class="gem-area">${escapeHtml(g.area)}</div></div>
                </div>
                <p class="gem-note">${escapeHtml(g.note)}</p>
                <p class="gem-tip"><b>Tip:</b> ${escapeHtml(g.tip)}</p>
                <a class="gem-map" href="${mapLink(g.q)}" target="_blank" rel="noopener">Map ↗</a>
            </li>`).join('');
    }
    openModal('hiddenGemsModal');
}
// Found it before? The Hidden Gems sticker in the vault reopens the list
document.addEventListener('click', (e) => { if (e.target.closest('[data-open-gems]')) openHiddenGems(); });

let raceCtl = null;
export async function startBoatRace() {
    unlock('boat');
    const touch = isTouch();
    document.getElementById('raceInstructions').textContent = touch ? 'TAP THE BUTTON (OR THE RIVER) TO ROW!' : 'MASH SPACE (OR THE BUTTON) TO BEAT CINCINNATI!';
    const status = document.getElementById('raceStatus');
    status.className = 'race-status';
    status.textContent = 'READY… SET…';
    const stage = document.getElementById('raceStage');
    stage.innerHTML = '';
    openModal('raceModal');

    const callbacks = {
        status: (txt, cls = '') => { status.textContent = txt; status.className = 'race-status ' + cls; },
        win: () => {
            sfx.whistle(1.8);
            celebrate();
            unlock('gems');
            setTimeout(() => { closeModal('raceModal'); openHiddenGems(); }, 1800);
        },
        lose: () => sfx.lose(),
        go: () => sfx.bugle(),
        bind: (row) => bindRowing(row, stage),
    };

    raceCtl?.dispose();
    raceCtl = null;
    try {
        const { hasWebGL } = await import('./three/core.js');
        if (!hasWebGL()) throw new Error('no webgl');
        const mod = await import('./three/boatrace.js');
        raceCtl = mod.createBoatRace(stage, callbacks);
    } catch (e) {
        raceCtl = domRace(stage, callbacks);
    }
}

onModalClose('raceModal', () => { raceCtl?.dispose(); raceCtl = null; });

// Row input shared by 3D + DOM races
function bindRowing(row, stage) {
    const onKey = (e) => { if (e.code === 'Space') { e.preventDefault(); row(); } };
    const onBtn = (e) => { e.preventDefault(); row(); };
    const btn = document.getElementById('rowButton');
    window.addEventListener('keydown', onKey);
    btn.addEventListener('pointerdown', onBtn);
    stage.addEventListener('pointerdown', onBtn);
    return () => {
        window.removeEventListener('keydown', onKey);
        btn.removeEventListener('pointerdown', onBtn);
        stage.removeEventListener('pointerdown', onBtn);
    };
}

function domRace(stage, cb) {
    stage.innerHTML = `<div class="race-lane" id="playerBoat" style="top:20%">🚢</div><div class="race-lane" id="rivalBoat" style="top:58%;opacity:.75">🚤</div><div class="race-finish"></div>`;
    const W = () => stage.clientWidth - 70;
    let p = 0, r = 0, racing = false, done = false;
    const pb = stage.querySelector('#playerBoat'), rb = stage.querySelector('#rivalBoat');
    const go = setTimeout(() => { racing = true; cb.status('GO GO GO!'); cb.go(); }, 1500);
    const rival = setInterval(() => {
        if (!racing) return;
        r += Math.random() * 14 * (W() / 380);
        rb.style.left = r + 'px';
        if (r > W()) { racing = false; done = true; cb.status('CINCINNATI WON. DISGRACEFUL.', 'lose'); cb.lose(); clearInterval(rival); }
    }, 100);
    const row = () => {
        if (!racing) return;
        p += 12 * (W() / 380);
        pb.style.left = p + 'px';
        if (p > W()) { racing = false; done = true; cb.status('THE BELLE WINS! CHAMPION OF THE OHIO!', 'win'); clearInterval(rival); cb.win(); }
    };
    const unbind = bindRowing(row, stage);
    return { dispose() { clearTimeout(go); clearInterval(rival); unbind(); } };
}

// -----------------------------------------------
// EATS & LINGO, behind the cardinal
// -----------------------------------------------
async function openLingo() {
    const { wikiData } = await import('./data.js');
    const data = wikiData['Eats & Lingo'];
    const box = document.getElementById('lingoBody');
    if (!data || !box) return;
    let html = '', open = false;
    for (const item of data.items) {
        if (item.header) { if (open) html += '</ul>'; html += `<h3 class="lingo-head">${escapeHtml(item.header)}</h3><ul class="gems-list">`; open = true; continue; }
        if (!item.name) continue;
        if (!open) { html += '<ul class="gems-list">'; open = true; }
        html += `<li class="gem"><div class="gem-head"><div><div class="gem-name">${escapeHtml(item.name)}</div></div></div><p class="gem-note">${escapeHtml(item.note || '')}</p></li>`;
    }
    box.innerHTML = html + (open ? '</ul>' : '');
    openModal('lingoModal');
}

// -----------------------------------------------
// IDLE CARDINAL (sit still 60s)
// -----------------------------------------------
let idleTimer = null;
let cardinalActive = false;
function resetIdle() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(spawnCardinal, 60 * 1000);
}
function spawnCardinal() {
    if (cardinalActive || document.hidden) return resetIdle();
    cardinalActive = true;
    const el = document.createElement('div');
    el.className = 'cardinal';
    el.textContent = '🐦';
    el.title = 'the Kentucky state bird';
    document.body.appendChild(el);
    const hop = el.animate([
        { transform: 'translate(-80px, 0) scaleX(-1)' },
        { transform: `translate(${innerWidth + 100}px, 0) scaleX(-1)` }
    ], { duration: 15000, easing: 'linear', fill: 'forwards' });
    el.animate([{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], { duration: 380, iterations: Infinity, easing: 'ease-out' });
    el.addEventListener('pointerdown', () => {
        sfx.chirp();
        if (unlock('cardinal')) toast('The northern cardinal: Kentucky’s state bird, and our favorite team color.', { kicker: 'BIRD WATCHING', emoji: '🐦' });
        openLingo();
        hop.pause();
        el.animate([{ transform: getComputedStyle(el).transform, opacity: 1 }, { transform: `translate(${innerWidth * .6}px, -${innerHeight}px) scaleX(-1) rotate(-20deg)`, opacity: 0 }], { duration: 1400, fill: 'forwards' });
        setTimeout(() => el.remove(), 1400);
    }, { once: true });
    hop.onfinish = () => el.remove();
    setTimeout(() => { cardinalActive = false; resetIdle(); }, 16000);
}

// -----------------------------------------------
// HERO (3D) CALLBACKS
// -----------------------------------------------
const LED_NAMES = { rainbow: 'rainbow chase', cards: 'Cardinal red', divided: 'house divided (Cards vs. Cats)', sparkle: 'twinkle', gold: 'fleur gold' };

const SKIP_MEH = [
    'Plunk. The Ohio keeps it.',
    'That one’s halfway to Jeffersonville. Straight down.',
    'Flatter rock. Lower arm.',
    'The catfish thank you for your donation.',
];
const SKIP_BRAG = [
    'Indiana felt that one.',
    'The Belle’s captain saluted.',
    'Your granddad would be proud.',
];
const WISHES = ['No construction on Bardstown Road.', 'A parking spot in NuLu.', 'Derby tickets. Good ones.', 'A Hot Brown that doesn’t put you to sleep.', 'The Watterson, but empty.', 'Cards AND Cats both win. (impossible)', 'Spring that lasts longer than a week.'];

// A new secret gets its "secret found" toast first; the fact follows (and shows alone after that)
function factToast(id, html, emoji) {
    const first = unlock(id);
    setTimeout(() => toast(html, { emoji, duration: 4600 }), first ? 1900 : 0);
}

export function onHeroEgg(id, payload) {
    switch (id) {
        case 'bridge':
            sfx.pop();
            if (!unlock('bridge')) toast(`Big Four light show: <b>${LED_NAMES[payload] || payload}</b>`, { duration: 1800 });
            break;
        case 'belle':
            sfx.whistle();
            if (!unlock('belle')) toast('The Belle of Louisville: 1914, still paddling. Oldest operating steamboat of her kind.', { emoji: '📯', duration: 3000 });
            break;
        case 'homerun':
            sfx.crack();
            setTimeout(() => toast('HOME RUN! That one’s landing in Indiana.', { kicker: 'CRACK!', emoji: '⚾' }), 250);
            unlock('homerun');
            break;
        case 'fleur3d':
            fleurRain();
            break;
        case 'star':
            sfx.ding();
            unlock('star');
            toast(`Wish granted: ${rand(WISHES)}`, { kicker: 'SHOOTING STAR', emoji: '🌠' });
            break;
        case 'pope':
            popeLick();
            break;
        case 'ad':
            readAd(payload);
            break;
        case 'horse':
            churchill();
            break;
        case 'city':
            whatHighSchool();
            break;
        case 'island':
            sfx.pop();
            toast('<b>Six Mile Island</b><br><small>An 81-acre state nature preserve you can only reach by boat. The Great Steamboat Race turns around here every Derby Festival.</small>', { emoji: '🏝️', duration: 4200 });
            break;
        case 'splash':
            sfx.tick();
            break;
        // ---- the caricature's landmarks (js/three/landmarks.js) ----
        case 'flood':
            sfx.flood();
            factToast('flood', '<b>The Great Flood of 1937</b><br><small>The Ohio crested at 85.4 feet. About 70% of Louisville went underwater, and 175,000 people had to leave home.</small>', '🌊');
            break;
        case 'witch': {
            const dark = document.documentElement.getAttribute('data-theme') === 'dark' || state.neonOn;
            sfx.cackle();
            if (!dark) { toast('<b>The Witches’ Tree</b><br><small>Gnarly by day. Come back after dark.</small>', { emoji: '🌳', duration: 2600 }); break; }
            factToast('witch', '<b>The Witches’ Tree</b><br><small>Legend says the city cut down the witches’ maple at 6th & Park for May Day 1889. “Beware the 11th month,” they warned. Eleven months later, on March 27, 1890, a tornado tore through town.</small>', '🧙');
            break;
        }
        case 'redbike':
            sfx.whoosh();
            factToast('redbike', '<b>October 1954</b><br><small>Someone stole 12-year-old Cassius Clay’s red Schwinn. He told a police officer, Joe Martin, that he wanted to whup the thief. Martin said to learn to fight first.</small>', '🚲');
            break;
        case 'alicenter':
            sfx.pop();
            toast('<b>Muhammad Ali Center</b><br><small>The Champ’s museum on the riverfront. He rests at Cave Hill, a few miles east.</small>', { emoji: '🥊', duration: 3200 });
            break;
        case 'magbar':
            sfx.honk();
            factToast('magbar', '<b>The Mag Bar</b><br><small>In 2013 an SUV drove straight into Old Louisville’s Magnolia Bar. Getting “MagBarred” is its own rite of passage.</small>', '🚗');
            break;
        case 'disco':
            sfx.disco();
            factToast('disco', 'Big Four dance party. Somebody hung a disco ball under the bridge.', '🪩');
            break;
        case 'swimmers':
            sfx.bubble();
            factToast('swimmers', '<b>Swimmers in the Ohio</b><br><small>A nod to Slint’s <i>Spiderland</i> (1991). Please don’t actually swim in the Ohio.</small>', '🏊');
            break;
        case 'david':
            sfx.pop();
            toast('<b>David</b><br><small>Thirty feet tall and gold, outside 21c on Main Street since 2012. He gets a little shy.</small>', { emoji: '🗿', duration: 3200 });
            break;
        case 'balloon':
            sfx.burner();
            toast('<b>Great Balloon Race</b><br><small>A Kentucky Derby Festival tradition: hot air balloons over Louisville every spring.</small>', { emoji: '🎈', duration: 3000 });
            break;
        case 'cavehill':
            sfx.ding();
            toast('<b>Cave Hill Cemetery</b><br><small>Muhammad Ali, Colonel Sanders and George Rogers Clark all rest here.</small>', { emoji: '🕊️', duration: 3200 });
            break;
        case 'palace':
            sfx.click();
            toast(`The Palace marquee: <b>${escapeHtml(payload || '')}</b>`, { emoji: '🎭', duration: 2000 });
            break;
        case 'shotgun':
            sfx.pop();
            toast('<b>Shotgun houses</b><br><small>One room wide and lined up front to back. The saying goes you could fire a shotgun through the front door and out the back. Germantown is full of them.</small>', { emoji: '🏠', duration: 3600 });
            break;
        case 'barrels':
            sfx.clink();
            toast('<b>Whiskey Row</b><br><small>These cast-iron fronts on Main Street held the bourbon trade in the 1800s. Watch your toes.</small>', { emoji: '🥃', duration: 3200 });
            break;
        case 'skip': {
            const n = payload;
            if (n >= 6 && unlock('skipper')) break;
            sfx.pop();
            toast(`<b>${n} skip${n === 1 ? '' : 's'}.</b> ${n >= 6 ? rand(SKIP_BRAG) : rand(SKIP_MEH)}`, { emoji: '🪨', duration: 2200 });
            break;
        }
    }
}

// -----------------------------------------------
// CERTIFICATE (all secrets)
// -----------------------------------------------
function certificate() {
    const c = document.createElement('div');
    c.className = 'cert';
    c.innerHTML = `<div class="cert-card">
        <div class="seal">🏅</div>
        <div class="stamp hl">OFFICIAL-ISH DOCUMENT</div>
        <h2>Honorary Louisvillian</h2>
        <p>Having located all ${SECRETS.length} secrets of The Louisville Wiki, the bearer is hereby entitled to say “LUH-vul” with total confidence, argue about Hot Browns, and complain about the Watterson forever.</p>
        <button type="button" class="btn-tool">Accept with honor ⚜</button>
    </div>`;
    document.body.appendChild(c);
    c.querySelector('button').onclick = () => c.remove();
    thunderOn = false;
    setTimeout(() => thunder(), 400);
}

// -----------------------------------------------
// CONSOLE
// -----------------------------------------------
// The back room's own effect: green code-rain made of Louisville, then the lights come back on
const RAIN_GLYPHS = ['⚜', '502'];
function backRoom() {
    if (document.querySelector('.backroom-overlay')) return;
    const o = overlay('backroom-overlay');
    if (!prefersReducedMotion()) {
        const c = document.createElement('canvas');
        o.appendChild(c);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = innerWidth, h = innerHeight, size = 18, colW = 36;   // columns wide enough for "502"
        c.width = w * dpr; c.height = h * dpr;
        const x = c.getContext('2d');
        x.scale(dpr, dpr);
        x.font = `700 ${size}px "Space Mono", monospace`;
        x.textAlign = 'center';
        x.shadowColor = '#39ff88';
        const drops = Array.from({ length: Math.ceil(w / colW) }, () => -Math.random() * 12);
        const t0 = performance.now();
        let last = 0;
        (function rain(now) {
            if (!o.isConnected) return;
            if (now - last > 45) {          // ~22 steps a second, like an old terminal
                last = now;
                x.shadowBlur = 0;
                x.fillStyle = 'rgba(2, 8, 4, .18)';
                x.fillRect(0, 0, w, h);
                x.shadowBlur = 8;
                drops.forEach((d, i) => {
                    x.fillStyle = Math.random() > .9 ? '#c8ffdc' : '#39ff88';    // a few bright heads
                    x.fillText(rand(RAIN_GLYPHS), i * colW + colW / 2, d * size);
                    drops[i] = d * size > h && Math.random() > .97 ? 0 : d + 1;
                });
            }
            if (now - t0 < 4600) requestAnimationFrame(rain);
        })(t0);
    }
    banner(o, 'You found the back room 🧑‍💻<small>STAFF ONLY. TELL NO ONE.</small>', 3800);
    setTimeout(() => o.classList.add('out'), 4400);
    setTimeout(() => o.remove(), 5100);
}

function consoleEgg() {
    const art = [
        '        ⚜        ',
        '   THE LOUISVILLE WIKI',
        '   hand-made in the 502',
    ].join('\n');
    try {
        console.log(`%c${art}`, 'font:900 14px monospace;color:#eaff00;background:#141414;padding:10px 14px;line-height:1.6');
        console.log('%cpsst — you found the back room. type:  %clouisville.secret()', 'font:12px monospace;color:#888', 'font:bold 12px monospace;color:#d7263d');
    } catch (e) { /* ignore */ }
    window.louisville = {
        secret() {
            const fresh = unlock('console');
            backRoom();
            return fresh ? '⚜ secret unlocked. check the vault.' : '⚜ you already found this one, hacker.';
        },
        eggs: () => `${foundCount()}/${SECRETS.length} found. no spoilers here.`,
    };
}

// -----------------------------------------------
// INIT
// -----------------------------------------------
export function initEasterEggs() {
    // title x3
    let titleClicks = 0, titleTimer = null;
    document.getElementById('wikiTitle')?.addEventListener('click', (e) => {
        if (!document.body.classList.contains('is-compact')) e.preventDefault();
        titleClicks++;
        clearTimeout(titleTimer);
        titleTimer = setTimeout(() => { titleClicks = 0; }, 900);
        if (titleClicks >= 3) { titleClicks = 0; bustedSign(); }
    });

    document.getElementById('neon-switch')?.addEventListener('click', toggleNeon);
    document.getElementById('weirdBtn')?.addEventListener('click', toggleWeird);
    document.getElementById('secretBoat')?.addEventListener('click', startBoatRace);

    // typed words (Two Degrees comes from clicking the city)
    const WORDS = { gonzo, ali, bourbon, thunder, '502': badGateway, derby: churchill, popelick: popeLick, fleur: fleurRain };
    Object.entries(WORDS).forEach(([w, fn]) => registerSearchEgg(w, fn));
    let buf = '';
    document.addEventListener('keydown', (e) => {
        const t = e.target;
        if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
        if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
        buf = (buf + e.key.toLowerCase()).slice(-16);
        for (const w in WORDS) if (buf.endsWith(w)) { buf = ''; WORDS[w](); break; }
    });

    ['pointermove', 'pointerdown', 'keydown', 'touchstart', 'scroll'].forEach(evt => addEventListener(evt, resetIdle, { passive: true }));
    resetIdle();

    onSecretsChange((id, n) => {
        if (id && n === SECRETS.length) setTimeout(certificate, 1600);
    });

    consoleEgg();
}

// Legacy globals
Object.assign(window, { startBoatRace, toggleWeird, toggleNeon });
