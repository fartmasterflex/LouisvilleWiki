// --- js/near.js ---
// Near me: everything on the wiki within walking or short-drive distance, closest first.
// Your location stays in your browser; nothing is sent anywhere.
import { emojiOf, PRESETS, hoodPresets, hoodOf } from './data.js';
import { state } from './state.js';
import { escapeHtml as esc } from './utils.js';
import { crumbs, risoHead, content } from './ui.js';
import { allPlaces, miles, rowHTML } from './entries.js';
import { mountListMap } from './listmap.js';

const KINDS = [
    ['all', 'Everything', () => true],
    ['eat', '🍽️ Eat', (c) => ['Dining Directory', 'Oldest Restaurants'].includes(c)],
    ['drink', '🍺 Drink', (c) => ['Bars & Late Night', 'Breweries & Distilleries'].includes(c)],
    ['coffee', '☕ Coffee', (c) => c === 'Coffee'],
    ['do', '🎟️ Do', (c) => ['Attractions & Outings', 'Parks', 'Active Louisville', 'Music, Stage & Screen', 'Museums & Galleries', 'Weird & Wonderful', 'Shops & Digging'].includes(c)],
    ['free', '🆓 Free', (c, i) => i.free],
    ['late', '🌙 Open late', (c, i) => i.late || i.hours === '24/7'],
];
let here = null, kind = 'all', label = '';

export function renderNear() {
    state.currentCategory = '';
    content().innerHTML = `
    <div class="view near-page" style="--ink1:#0078bf;--ink2:#ffe800">
        ${crumbs([['Near me']])}
        ${risoHead({ emoji: '📍', title: 'Near me', colors: ['#0078bf', '#ff6c2f'], kicker: 'closest first', desc: 'Everything on the wiki near where you\'re standing. Your location stays on your phone.' })}
        <div class="list-tools">
            <button type="button" class="btn-ink" id="locateBtn">📍 Use my location</button>
            <select class="select" id="nearHood" aria-label="Or start from a neighborhood"><option value="">…or start from a neighborhood</option>${hoodPresets(3).map(id => `<option>${esc(PRESETS[id].hood)}</option>`).join('')}</select>
            <span class="muted" id="nearStatus"></span>
        </div>
        <div class="list-tools kinds" role="group" aria-label="What kind">${KINDS.map(([k, l]) => `<button type="button" class="chip toggle" data-near="${k}" aria-pressed="${k === kind}">${l}</button>`).join('')}</div>
        <div class="split has-map map-open">
            <div class="split-list"><ul class="rows" id="nearRows"></ul></div>
            <aside class="split-map"><div id="listMap" class="map-frame"></div><p class="map-status" id="mapStatus"></p></aside>
        </div>
    </div>`;
    if (here) draw(); else locate();
}

function locate() {
    const status = document.getElementById('nearStatus');
    if (!navigator.geolocation) { status.textContent = 'This browser can\'t share a location. Pick a neighborhood.'; return; }
    status.textContent = 'Finding you…';
    navigator.geolocation.getCurrentPosition(
        (pos) => { here = [pos.coords.latitude, pos.coords.longitude]; label = 'you'; draw(); },
        () => { status.textContent = 'Location is off. Pick a neighborhood instead.'; },
        { enableHighAccuracy: false, timeout: 9000, maximumAge: 300000 });
}

function draw() {
    const status = document.getElementById('nearStatus');
    const test = KINDS.find(k => k[0] === kind)[2];
    const rows = allPlaces().filter(p => test(p.cat, p.item)).map(p => ({ ...p, d: miles(here, p.item.ll) })).sort((a, b) => a.d - b.d).slice(0, 40);
    if (!rows.length) { status.textContent = 'Nothing nearby on the wiki yet.'; return; }
    if (rows[0].d > 30) status.textContent = `You're ${Math.round(rows[0].d)} miles from the nearest spot. Pick a neighborhood to look around.`;
    else status.textContent = `${rows.length} closest to ${label}`;
    document.getElementById('nearRows').innerHTML = rows.map((p, i) => rowHTML(p.cat, p.item, { i, showList: true, dist: p.d })).join('');
    mountListMap(document.getElementById('listMap'), rows.map(p => ({ cat: p.cat, item: p.item })));
}

document.addEventListener('click', (e) => {
    if (!document.querySelector('.near-page')) return;
    const k = e.target.closest('[data-near]');
    if (k) { kind = k.dataset.near; document.querySelectorAll('[data-near]').forEach(b => b.setAttribute('aria-pressed', b === k)); if (here) draw(); return; }
    if (e.target.closest('#locateBtn')) locate();
});
document.addEventListener('change', (e) => {
    if (e.target.id !== 'nearHood' || !e.target.value) return;
    const a = e.target.value;
    const pts = allPlaces().filter(p => hoodOf(p.item) === a).map(p => p.item.ll);
    if (!pts.length) return;
    here = [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
    label = `the middle of ${a}`;
    draw();
});
