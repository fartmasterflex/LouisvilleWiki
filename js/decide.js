// --- js/decide.js ---
// Decide for me: the one generator. Three dials (what, where, how long) and a lever.
// It replaces Surprise Me, the Night Out Slot, the Bar Crawl and the History Walk:
//   one stop          → a single pick
//   a night out       → something to do, dinner, a late one (on the 3D reels when the device can)
//   a walk            → 3 or 4 stops you can walk between (a bar crawl, a history walk…)
import { wikiData, slugOf, keyOfSlug, emojiOf, colorsOf, PRESETS, presetSections, hoodOf, AREAS, hoodPresets } from './data.js';
import { state } from './state.js';
import { escapeHtml as esc, store, slugify } from './utils.js';
import { href } from './router.js';
import { crumbs, risoHead, content } from './ui.js';
import { takeOf, placeOf, entryHref, miles, fmtMiles } from './entries.js';
import { routeMap } from './map.js';
import { sfx } from './audio.js';

const WHAT = [
    ['eat', '🍽️', 'Eat', ['Dining Directory', 'Oldest Restaurants']],
    ['drink', '🍺', 'Drink', ['Bars & Late Night', 'Breweries & Distilleries']],
    ['coffee', '☕', 'Coffee', ['Coffee']],
    ['do', '🎟️', 'Do', ['Attractions & Outings', 'Parks', 'Active Louisville', 'Music, Stage & Screen', 'Museums & Galleries', 'Weird & Wonderful', 'Shops & Digging']],
    ['history', '🏛️', 'History', ['Oldest Landmarks', 'Weird & Wonderful']],
    ['any', '🎲', 'Anything', null],
];
const HOW = [['one', 'One stop'], ['night', 'A night out'], ['walk', 'A walk']];
// Never on the reels: chains, and nobody gets sent to the trestle
const NEVER = new Set(["Topgolf", "Waffle House", "Insomnia Cookies", "Pope Lick Trestle", "Bud's Tavern", "Stooges"]);
const SKIP_SECTIONS = /golf|bike shop|disc golf|snow day|sledding|24\/7|late-night food|diners/i;
const RECENT_KEY = 'lwDecideRecent';
const STREET = 1.25;   // straight line → walking

let dial = { what: 'any', where: '', how: 'one' };
let from = null;       // { kind: 'list'|'preset'|'hood', key, title }
let here = null;       // [lat, lng] when "near me"
let slot = null, loadingSlot = null;

// [{ cat, item }] for a set of lists, skipping some sections
function entriesOf(cats) {
    const out = [];
    for (const cat of cats || Object.keys(wikiData)) {
        if (['Louisville History Timeline', 'Eats & Lingo', 'Neighborhoods', 'Louisville Media', 'Lost Louisville', 'Day Trips', 'Notable Annual Events', 'Books, Libraries & Schools', 'Groceries & Markets', 'Church Picnics & Fish Fries', 'Sports, Clubs & Activities'].includes(cat) && !(from?.key === cat)) continue;
        let sec = '';
        for (const item of wikiData[cat]?.items || []) {
            if (item.header) { sec = item.header; continue; }
            if (!item.name || item.closed || NEVER.has(item.name) || (SKIP_SECTIONS.test(sec) && from?.key !== cat)) continue;
            out.push({ cat, item });
        }
    }
    return out;
}

function fromPool() {
    if (!from) return null;
    if (from.kind === 'list') return entriesOf([from.key]);
    return presetSections(from.key).flatMap(s => s.entries.map(e => ({ cat: e.cat, item: e.item }))).filter(e => !e.item.closed && !NEVER.has(e.item.name));
}

function poolFor(what) {
    const base = fromPool();
    const cats = WHAT.find(w => w[0] === what)[3];
    let p = base ? (what === 'any' ? base : base.filter(e => cats.includes(e.cat))) : entriesOf(cats);
    if (base && !p.length) p = base;
    if (dial.where) p = p.filter(e => hoodOf(e.item) === dial.where);
    if (here) p = p.filter(e => e.item.ll && miles(here, e.item.ll) < 2);
    // one entry per place
    const seen = new Set();
    return p.filter(e => !seen.has(e.item.id) && seen.add(e.item.id));
}

function weighted(list, w) {
    const sum = list.reduce((s, x) => s + w(x), 0);
    let r = Math.random() * sum;
    for (const x of list) { r -= w(x); if (r <= 0) return x; }
    return list[list.length - 1];
}
const recent = () => new Set(store.get(RECENT_KEY, []) || []);
const remember = (names) => store.set(RECENT_KEY, [...names, ...[...recent()].filter(n => !names.includes(n))].slice(0, 24));
const wRecent = (r) => (e) => r.has(e.item.name) ? .12 : 1;

// A walk: n stops, each a short hop from the last, the whole thing under maxMiles
function walk(pool, n, maxMiles = 2) {
    const pts = pool.filter(e => e.item.ll);
    if (pts.length < n) return null;
    const r = recent();
    for (let tries = 0; tries < 250; tries++) {
        const route = [weighted(pts, wRecent(r))];
        let total = 0;
        while (route.length < n) {
            const at = route[route.length - 1].item.ll;
            const next = pts.filter(p => !route.includes(p) && !route.some(q => miles(q.item.ll, p.item.ll) < .04))
                .map(p => ({ p, d: miles(at, p.item.ll) * STREET })).sort((a, b) => a.d - b.d).slice(0, 3);
            if (!next.length) break;
            const step = weighted(next, x => wRecent(r)(x.p) / (x.d + .05));
            total += step.d;
            route.push(step.p);
        }
        if (route.length === n && total <= maxMiles) return { stops: route, total };
    }
    return null;
}

// A night: something to do, then dinner, then a late one, kept close together when we can
function night() {
    const r = recent();
    const doP = poolFor(from ? 'any' : 'do').filter(e => !['Parks', 'Active Louisville'].includes(e.cat) || /bridge|overlook|sunset|loop/i.test(e.item.name));
    const eatP = poolFor('eat'), lateP = poolFor('drink');
    if (!doP.length || !eatP.length || !lateP.length) return null;
    for (let t = 0; t < 60; t++) {
        const a = weighted(doP, wRecent(r));
        const near = (p) => a.item.ll ? p.filter(e => e.item.ll && miles(a.item.ll, e.item.ll) < 3) : p;
        const b = weighted(near(eatP).length ? near(eatP) : eatP, wRecent(r));
        const c = weighted(near(lateP).length ? near(lateP) : lateP, wRecent(r));
        if (new Set([a.item.id, b.item.id, c.item.id]).size === 3) return { stops: [a, b, c], labels: ['The activity', 'The dinner', 'The late one'] };
    }
    return null;
}

// ---------------------------------------------------------------
export function renderDecide() {
    state.currentCategory = '';
    const q = new URLSearchParams(location.search);
    const f = q.get('from');
    from = null;
    if (f) {
        const key = keyOfSlug(f);
        if (key) from = { kind: 'list', key, title: key };
        else if (PRESETS[f]) from = { kind: 'preset', key: f, title: PRESETS[f].title };
    }
    here = null;
    slot?.dispose(); slot = null; loadingSlot = null;
    const hoods = hoodPresets(3).map(id => PRESETS[id].hood);
    content().innerHTML = `
    <div class="view decide-page" style="--ink1:#ff48b0;--ink2:#ffe800">
        ${crumbs([['Decide for me']])}
        ${risoHead({ emoji: '🎲', title: 'Decide for me', colors: ['#ff48b0', '#0078bf'], kicker: 'one lever, every list', desc: 'Set the dials and pull. One stop, a whole night out, or a walk with three or four stops you can actually walk between.' })}
        ${from ? `<p class="from-chip">Picking from <b>${esc(from.title)}</b> · <a href="${href.page('decide')}">use everything</a></p>` : ''}
        <div class="dials">
            <fieldset class="dial"><legend>What</legend>${WHAT.map(([k, e, l]) => `<button type="button" class="dial-btn" data-dial="what" data-v="${k}" aria-pressed="${dial.what === k}"><span aria-hidden="true">${e}</span> ${l}</button>`).join('')}</fieldset>
            <fieldset class="dial"><legend>Where</legend>
                <select class="select" id="dialWhere" aria-label="Neighborhood"><option value="">Anywhere</option>${hoods.map(h => `<option ${dial.where === h ? 'selected' : ''}>${esc(h)}</option>`).join('')}</select>
                <button type="button" class="dial-btn" id="dialNear" aria-pressed="false">📍 Near me</button>
            </fieldset>
            <fieldset class="dial"><legend>How long</legend>${HOW.map(([k, l]) => `<button type="button" class="dial-btn" data-dial="how" data-v="${k}" aria-pressed="${dial.how === k}">${l}</button>`).join('')}</fieldset>
        </div>
        <div class="lever-row">
            <button type="button" class="lever" id="leverBtn"><span class="lever-knob" aria-hidden="true"></span><span class="lever-label">Pull the lever</span></button>
            <span class="muted" id="decideHint"></span>
        </div>
        <div id="slotStage" class="slot-stage" hidden></div>
        <section class="ticket" id="ticket" hidden aria-live="polite"></section>
        <div id="decideMap" class="map-frame route-map" hidden></div>
    </div>`;
    hint();
}

function hint() {
    const el = document.getElementById('decideHint');
    if (!el) return;
    const n = dial.how === 'night' ? Math.min(poolFor('eat').length, poolFor('drink').length) : poolFor(dial.what).length;
    el.textContent = n ? `${n} possibilities${here ? ' within 2 miles' : ''}` : 'Nothing fits those dials. Loosen one.';
}

async function ensureSlot() {
    if (slot) return slot;
    if (!loadingSlot) loadingSlot = (async () => {
        const { hasWebGL, loadThree } = await import('./three/core.js');
        if (!hasWebGL() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
        await loadThree();
        const mod = await import('./three/slot3d.js');
        const stage = document.getElementById('slotStage');
        stage.hidden = false;
        stage.classList.add('on');
        return mod.createSlot(stage, { onLever: () => pull() });
    })().catch(() => null);
    slot = await loadingSlot;
    return slot;
}

let busy = false;
async function pull() {
    if (busy) return;
    const ticket = document.getElementById('ticket');
    let res = null, title = '';
    if (dial.how === 'one') {
        const p = poolFor(dial.what);
        if (p.length) res = { stops: [weighted(p, wRecent(recent()))] };
        title = 'Fate has spoken';
    } else if (dial.how === 'night') {
        res = night();
        title = 'Your night';
    } else {
        const drink = dial.what === 'drink', hist = dial.what === 'history';
        res = walk(poolFor(dial.what), hist ? 4 : 3, 2);
        title = drink ? 'Bar crawl' : hist ? 'History walk' : 'A walk';
    }
    if (!res) { ticket.hidden = false; ticket.innerHTML = `<p class="muted">Couldn't make that work with these dials${dial.how === 'walk' ? ' (not enough spots close together)' : ''}. Try Anywhere, or a different what.</p>`; return; }
    remember(res.stops.map(s => s.item.name));

    busy = true;
    document.getElementById('leverBtn').classList.add('pulled');
    sfx.lever?.();
    const finish = () => {
        busy = false;
        document.getElementById('leverBtn').classList.remove('pulled');
        showTicket(res, title);
        sfx.ding?.();
    };
    if (dial.how === 'night') {
        const s = await ensureSlot();
        if (s) {
            s.resume();
            s.spin(res.stops.map(x => x.item.name), [poolFor('do'), poolFor('eat'), poolFor('drink')].map(p => p.map(e => e.item.name)), finish);
            return;
        }
    }
    // the plain lever: a quick shuffle of names on the ticket
    ticket.hidden = false;
    const p = poolFor(dial.what === 'any' ? 'any' : dial.what);
    let n = 0;
    const iv = setInterval(() => {
        ticket.innerHTML = `<p class="shuffle">${esc(p[Math.floor(Math.random() * p.length)]?.item.name || '…')}</p>`;
        sfx.tick?.();
        if (++n > 9) { clearInterval(iv); finish(); }
    }, 55);
}

function showTicket(res, title) {
    const ticket = document.getElementById('ticket');
    const stops = res.stops;
    const walkLine = res.total ? `≈ ${fmtMiles(res.total)} on foot` : stops.length > 1 && stops.every(s => s.item.ll) ? `stops about ${fmtMiles(Math.max(...stops.slice(1).map((s, i) => miles(stops[i].item.ll, s.item.ll))) * STREET)} apart at most` : '';
    ticket.hidden = false;
    ticket.innerHTML = `
        <p class="ticket-kicker">${esc(title)}${dial.where ? ` · ${esc(dial.where)}` : ''}${here ? ' · near you' : ''}</p>
        <ol class="ticket-stops">${stops.map((s, i) => `
            <li style="--ink1:${colorsOf(s.cat)[0]}">
                ${res.labels ? `<small>${esc(res.labels[i])}</small>` : ''}
                <a href="${entryHref(s.cat, s.item)}"><span aria-hidden="true">${emojiOf(s.cat)}</span> ${esc(s.item.name)}</a>
                <span class="ticket-take">${esc(takeOf(s.cat, s.item))}</span>
                <span class="ticket-where">${esc(placeOf(s.item))}${here && s.item.ll ? ` · ${fmtMiles(miles(here, s.item.ll))} away` : ''}</span>
            </li>`).join('')}
        </ol>
        <p class="ticket-foot">${walkLine ? esc(walkLine) + ' · ' : ''}<button type="button" class="chip" id="againBtn">↻ pull again</button></p>`;
    const mapEl = document.getElementById('decideMap');
    const pinned = stops.filter(s => s.item.ll);
    mapEl.hidden = pinned.length < 1;
    if (pinned.length) routeMap(mapEl, stops.map(s => ({ name: s.item.name, ll: s.item.ll })));
}

document.addEventListener('click', (e) => {
    if (!document.querySelector('.decide-page')) return;
    const d = e.target.closest('[data-dial]');
    if (d) {
        dial[d.dataset.dial] = d.dataset.v;
        document.querySelectorAll(`[data-dial="${d.dataset.dial}"]`).forEach(b => b.setAttribute('aria-pressed', b === d));
        const stage = document.getElementById('slotStage');
        if (dial.how !== 'night' && stage) { stage.hidden = true; slot?.pause(); }
        hint();
        return;
    }
    if (e.target.closest('#leverBtn') || e.target.closest('#againBtn')) { pull(); return; }
    if (e.target.closest('#dialNear')) {
        const b = e.target.closest('#dialNear');
        if (here) { here = null; b.setAttribute('aria-pressed', 'false'); hint(); return; }
        b.textContent = '📍 finding you…';
        navigator.geolocation?.getCurrentPosition(
            (pos) => { here = [pos.coords.latitude, pos.coords.longitude]; b.textContent = '📍 Near me'; b.setAttribute('aria-pressed', 'true'); hint(); },
            () => { b.textContent = '📍 Near me (location off)'; },
            { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 });
    }
});
document.addEventListener('change', (e) => {
    if (e.target.id === 'dialWhere') { dial.where = e.target.value; hint(); }
});

// The home page's "surprise" and a list's "pick one": a one-stop pull from wherever you are
export function leaveDecide() { slot?.pause(); }
