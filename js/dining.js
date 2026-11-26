// --- js/dining.js ---
// The Dining Directory as a database: pick a featured dish, narrow by price,
// neighborhood, cuisine and extras, sort any column, tick up to four places and
// compare them side by side. Filters live in the address (?dish=Pizza&price=$)
// so a filtered view can be shared.
import { wikiData, slugOf, emojiOf, colorsOf, areaOf, AREAS, FEATURES, practical, prettyDate } from './data.js';
import { state, isBeen } from './state.js';
import { escapeHtml as esc, store, slugify } from './utils.js';
import { href } from './router.js';
import { crumbs, risoHead, content, focusEntry } from './ui.js';
import { badges, links, detailsHTML } from './entries.js';
import { mountListMap } from './listmap.js';
import { DISH_CATEGORIES, dishEmoji } from './dishes.js';

const KEY = 'Dining Directory';
const FACETS = ['dish', 'price', 'area', 'cuisine', 'feature'];
const COLS = [
    ['name', 'Name'], ['dish', 'Featured dish'], ['dishCategory', 'Category'], ['cuisine', 'Cuisine'], ['price', 'Price'], ['area', 'Neighborhood'],
];
const MAX_COMPARE = 4;

let f = null;               // filters
let sort = store.get('lwDbSort', { col: 'name', asc: true });
let group = store.get('lwDbGroup', false);
let compare = [];           // ids
let comparing = false;

const items = () => wikiData[KEY].items.filter(i => i.name && !i.header);
const val = (item, facet) => facet === 'dish' ? item.dishCategory : facet === 'area' ? areaOf(item.location) : facet === 'feature' ? null : item[facet];

function readQuery() {
    const q = new URLSearchParams(location.search);
    const out = { q: q.get('q') || '' };
    FACETS.forEach(k => { out[k] = q.getAll(k); });
    return out;
}
function writeQuery() {
    const q = new URLSearchParams();
    if (f.q) q.set('q', f.q);
    FACETS.forEach(k => f[k].forEach(v => q.append(k, v)));
    const s = q.toString();
    history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash);
}

function passes(item, skip = null) {
    const p = practical(KEY, item);
    if (skip !== 'dish' && f.dish.length && !f.dish.includes(item.dishCategory)) return false;
    if (skip !== 'price' && f.price.length && !f.price.includes(item.price)) return false;
    if (skip !== 'area' && f.area.length && !f.area.includes(areaOf(item.location))) return false;
    if (skip !== 'cuisine' && f.cuisine.length && !f.cuisine.includes(item.cuisine)) return false;
    if (skip !== 'feature' && f.feature.length && !f.feature.every(k => p[k])) return false;
    if (f.q) {
        const hay = [item.name, item.dish, item.dishCategory, item.cuisine, item.location, item.note, item.address].join(' ').toLowerCase();
        if (!f.q.toLowerCase().split(/\s+/).every(w => hay.includes(w))) return false;
    }
    return true;
}
export const diningFiltered = () => items().filter(i => passes(i));

// counts for one facet, as if that facet weren't set (so you can see what you'd get)
function tally(facet) {
    const out = {};
    for (const i of items()) {
        if (!passes(i, facet)) continue;
        if (facet === 'feature') { const p = practical(KEY, i); FEATURES.forEach(ft => { if (p[ft.key]) out[ft.key] = (out[ft.key] || 0) + 1; }); }
        else { const v = val(i, facet); if (v) out[v] = (out[v] || 0) + 1; }
    }
    return out;
}

// ---------------------------------------------------------------
export function renderDining(entryId = null) {
    state.currentCategory = KEY;
    f = readQuery();
    comparing = false;
    const data = wikiData[KEY];
    content().innerHTML = `
    <div class="view list-page dining" style="--ink1:${colorsOf(KEY)[0]};--ink2:${colorsOf(KEY)[1]}">
        ${crumbs([['Lists', href.page('lists')], [KEY]])}
        ${risoHead({
            emoji: emojiOf(KEY), title: 'Dining Directory', colors: colorsOf(KEY),
            kicker: `The database · ${items().length} restaurants · ${DISH_CATEGORIES.length} featured-dish categories · updated ${esc(prettyDate(data.updated))}`,
            desc: 'Pick what you\'re hungry for, narrow it down, then tick a few and compare them side by side.',
            actions: `<a class="chip" href="${href.page('decide')}?from=dining-directory">🎲 Pick one for me</a>
                <button type="button" class="chip only-narrow" data-action="toggle-map">🗺️ Map</button>
                <button type="button" class="chip" data-action="poster" data-kind="list" data-slug="dining-directory">🖨️ Poster</button>
                <button type="button" class="chip" data-action="share">🔗 Share this view</button>
                <button type="button" class="chip" data-action="submit" data-kind="new" data-list="dining-directory">＋ Suggest a restaurant</button>`,
        })}
        <div class="db">
            <div class="db-dishes" id="dbDishes" role="group" aria-label="Featured dish"></div>
            <div class="db-bar">
                <input type="search" id="dbText" class="text-input" placeholder="Search names, dishes, streets…" aria-label="Search restaurants" value="${esc(f.q)}" autocomplete="off">
                <label class="db-sort"><span>Sort</span>
                    <select id="dbSort" class="select">${COLS.map(([c, l]) => `<option value="${c}" ${sort.col === c ? 'selected' : ''}>${l}</option>`).join('')}</select>
                </label>
                <button type="button" class="chip" id="dbDir" aria-label="Sort direction">${sort.asc ? 'A→Z' : 'Z→A'}</button>
                <button type="button" class="chip toggle" id="dbGroup" aria-pressed="${group}">Group by dish</button>
                <button type="button" class="chip" id="dbMore" aria-expanded="false" aria-controls="dbFilters">More filters <b id="dbActive"></b></button>
                <span class="db-count" id="dbCount" aria-live="polite"></span>
            </div>
            <div class="db-filters" id="dbFilters" hidden></div>
            <div class="db-applied" id="dbApplied"></div>
            <section class="compare" id="compareView" hidden aria-label="Comparison"></section>
            <div class="split has-map">
                <div class="split-list" id="dbResults"></div>
                <aside class="split-map" aria-label="Map"><div id="listMap" class="map-frame"></div><p class="map-status" id="mapStatus"></p></aside>
            </div>
        </div>
        <div class="compare-tray" id="compareTray" hidden></div>
    </div>`;

    document.getElementById('dbText').addEventListener('input', (e) => { f.q = e.target.value; update(); });
    document.getElementById('dbSort').addEventListener('change', (e) => { sort.col = e.target.value; saveSort(); renderTable(); });
    document.getElementById('dbDir').addEventListener('click', (e) => { sort.asc = !sort.asc; e.target.textContent = sort.asc ? 'A→Z' : 'Z→A'; saveSort(); renderTable(); });
    document.getElementById('dbGroup').addEventListener('click', (e) => { group = !group; store.set('lwDbGroup', group); e.target.setAttribute('aria-pressed', group); renderTable(); });
    document.getElementById('dbMore').addEventListener('click', (e) => {
        const box = document.getElementById('dbFilters');
        box.hidden = !box.hidden;
        e.currentTarget.setAttribute('aria-expanded', !box.hidden);
    });
    mountListMap(document.getElementById('listMap'), items().map(item => ({ cat: KEY, item })));
    update(false);
    if (entryId) {
        // a link to one restaurant: clear filters that would hide it
        if (!diningFiltered().some(i => i.id === entryId)) { FACETS.forEach(k => { f[k] = []; }); f.q = ''; update(); }
        setTimeout(() => openDetail(entryId, true), 30);
    }
}

const saveSort = () => store.set('lwDbSort', sort);

function update(write = true) {
    if (write) writeQuery();
    renderDishes();
    renderFilters();
    renderTable();
}

function renderDishes() {
    const t = tally('dish');
    const total = items().filter(i => passes(i, 'dish')).length;
    document.getElementById('dbDishes').innerHTML = `
        <button type="button" class="dish ${f.dish.length ? '' : 'on'}" data-db="dish" data-v="" aria-pressed="${!f.dish.length}"><span class="dish-e" aria-hidden="true">🍽️</span><span class="dish-n">Everything</span><small>${total}</small></button>
        ${DISH_CATEGORIES.map(d => {
            const on = f.dish.includes(d.name), n = t[d.name] || 0;
            return `<button type="button" class="dish ${on ? 'on' : ''}" data-db="dish" data-v="${esc(d.name)}" aria-pressed="${on}" ${!n && !on ? 'disabled' : ''}><span class="dish-e" aria-hidden="true">${d.emoji}</span><span class="dish-n">${esc(d.name)}</span><small>${n}</small></button>`;
        }).join('')}`;
}

function renderFilters() {
    const group = (facet, label, values, show = v => v) => {
        const t = tally(facet);
        const vals = values.filter(v => t[v] || f[facet].includes(v));
        if (!vals.length) return '';
        return `<fieldset class="facet"><legend>${label}</legend>${vals.map(v => {
            const on = f[facet].includes(v);
            return `<button type="button" class="chip toggle" data-db="${facet}" data-v="${esc(v)}" aria-pressed="${on}">${show(v)} <small>${t[v] || 0}</small></button>`;
        }).join('')}</fieldset>`;
    };
    const cuisines = [...new Set(items().map(i => i.cuisine))].sort();
    document.getElementById('dbFilters').innerHTML = [
        group('price', 'Price', ['$', '$$', '$$$', '$$$$']),
        group('area', 'Neighborhood', AREAS),
        group('cuisine', 'Cuisine', cuisines),
        group('feature', 'Extras', FEATURES.map(x => x.key), k => { const ft = FEATURES.find(x => x.key === k); return `<span aria-hidden="true">${ft.icon}</span> ${esc(ft.label)}`; }),
    ].join('');
    const active = ['price', 'area', 'cuisine', 'feature'].reduce((n, k) => n + f[k].length, 0);
    document.getElementById('dbActive').textContent = active ? `(${active})` : '';
    const chips = FACETS.flatMap(k => f[k].map(v => [k, v]));
    document.getElementById('dbApplied').innerHTML = chips.length || f.q
        ? `${chips.map(([k, v]) => `<button type="button" class="chip on" data-db="${k}" data-v="${esc(v)}" aria-label="Remove ${esc(v)}">${k === 'dish' ? dishEmoji(v) + ' ' : ''}${esc(k === 'feature' ? FEATURES.find(x => x.key === v)?.label : v)} ✕</button>`).join('')}<button type="button" class="chip" data-db="clear">clear all</button>`
        : '';
}

function sorted(rows) {
    const { col, asc } = sort;
    const v = (i) => col === 'price' ? (i.price || '').length : col === 'area' ? areaOf(i.location) : col === 'dishCategory' ? DISH_CATEGORIES.findIndex(d => d.name === i.dishCategory) : String(i[col] || '').toLowerCase().replace(/^the\s+/, '');
    return rows.sort((a, b) => { const A = v(a), B = v(b); return (A < B ? -1 : A > B ? 1 : 0) * (asc ? 1 : -1) || a.name.localeCompare(b.name); });
}

function rowHTML(i) {
    const id = i.id;
    const been = isBeen(KEY, i.name);
    const inCmp = compare.includes(id);
    return `
    <tr class="db-row ${been ? 'is-been' : ''}" id="${esc(id)}" data-id="${esc(id)}" data-cat="${esc(KEY)}" data-name="${esc(i.name)}">
        <td class="c-pick"><input type="checkbox" class="cmp" data-id="${esc(id)}" ${inCmp ? 'checked' : ''} ${!inCmp && compare.length >= MAX_COMPARE ? 'disabled' : ''} aria-label="Compare ${esc(i.name)}"></td>
        <td class="c-name"><button type="button" class="db-name" data-action="db-open" aria-expanded="false">${esc(i.name)}</button>${badges(KEY, i)}</td>
        <td class="c-dish" data-label="Get">${esc(i.dish || '')}</td>
        <td class="c-cat" data-label="Category"><span aria-hidden="true">${dishEmoji(i.dishCategory)}</span> ${esc(i.dishCategory || '')}</td>
        <td class="c-cuisine" data-label="Cuisine">${esc(i.cuisine || '')}</td>
        <td class="c-price" data-label="Price"><span class="price">${esc(i.price || '')}</span></td>
        <td class="c-area" data-label="Where">${areaOf(i.location) && i.location !== 'Multiple Locations' ? `<a href="${href.hood(slugify(areaOf(i.location)))}">${esc(i.location)}</a>` : esc(i.location || '')}</td>
    </tr>`;
}

function renderTable() {
    const rows = sorted(diningFiltered());
    document.getElementById('dbCount').textContent = `${rows.length} of ${items().length}`;
    const th = ([c, l]) => `<th scope="col" class="c-${c === 'dishCategory' ? 'cat' : c === 'area' ? 'area' : c}" aria-sort="${sort.col === c ? (sort.asc ? 'ascending' : 'descending') : 'none'}"><button type="button" data-db="sort" data-v="${c}">${l}${sort.col === c ? (sort.asc ? ' ↓' : ' ↑') : ''}</button></th>`;
    const head = `<thead><tr><th scope="col" class="c-pick"><span class="sr-only">Compare</span>⇆</th>${COLS.map(th).join('')}</tr></thead>`;
    let body;
    if (group) {
        const by = new Map(DISH_CATEGORIES.map(d => [d.name, []]));
        rows.forEach(r => by.get(r.dishCategory)?.push(r));
        body = [...by].filter(([, rs]) => rs.length).map(([name, rs]) => `<tbody><tr class="db-group"><th colspan="7" scope="rowgroup"><span aria-hidden="true">${dishEmoji(name)}</span> ${esc(name)} <small>${rs.length}</small></th></tr>${rs.map(rowHTML).join('')}</tbody>`).join('');
    } else body = `<tbody>${rows.map(rowHTML).join('')}</tbody>`;
    document.getElementById('dbResults').innerHTML = rows.length
        ? `<div class="db-table-wrap"><table class="db-table">${head}${body}</table></div>`
        : `<p class="empty-note">Nothing matches. Loosen up a little.</p>`;
    window.dispatchEvent(new CustomEvent('wiki:visible', { detail: new Set(rows.map(r => r.id)) }));
    renderTray();
}

// A restaurant's details open in a row under it
function openDetail(id, scroll = false) {
    const tr = document.getElementById(id);
    if (!tr) return;
    const btn = tr.querySelector('.db-name');
    const next = tr.nextElementSibling;
    if (next?.classList.contains('db-more')) { next.remove(); btn.setAttribute('aria-expanded', 'false'); tr.classList.remove('open'); return; }
    const item = items().find(i => i.id === id);
    const more = document.createElement('tr');
    more.className = 'db-more';
    more.innerHTML = `<td colspan="7"><div class="row-more">${detailsHTML(KEY, item)}</div></td>`;
    tr.after(more);
    tr.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
    if (scroll) { tr.scrollIntoView({ behavior: 'smooth', block: 'center' }); tr.classList.add('flash'); setTimeout(() => tr.classList.remove('flash'), 1600); }
}

// ---------------------------------------------------------------
// COMPARE
// ---------------------------------------------------------------
function renderTray() {
    const tray = document.getElementById('compareTray');
    if (!tray) return;
    tray.hidden = !compare.length;
    if (!compare.length) return;
    const picked = compare.map(id => items().find(i => i.id === id)).filter(Boolean);
    tray.innerHTML = `
        <span class="tray-label">Compare</span>
        ${picked.map(i => `<button type="button" class="chip on" data-db="uncompare" data-v="${esc(i.id)}" aria-label="Remove ${esc(i.name)}">${esc(i.name)} ✕</button>`).join('')}
        ${picked.length < 2 ? `<span class="tray-hint">tick ${2 - picked.length} more</span>` : `<button type="button" class="btn-ink" data-db="compare">Compare ${picked.length} →</button>`}
        <button type="button" class="chip" data-db="uncompare-all">clear</button>`;
}

function renderCompare() {
    const box = document.getElementById('compareView');
    const picked = compare.map(id => items().find(i => i.id === id)).filter(Boolean);
    if (!comparing || picked.length < 2) { box.hidden = true; return; }
    const prices = picked.map(i => (i.price || '').length);
    const row = (label, fn) => `<tr><th scope="row">${label}</th>${picked.map(i => `<td>${fn(i) || '<span class="muted">—</span>'}</td>`).join('')}</tr>`;
    box.hidden = false;
    box.innerHTML = `
        <div class="compare-head"><h2>Side by side</h2><button type="button" class="chip" data-db="close-compare">Close ✕</button></div>
        <div class="compare-scroll"><table class="compare-table">
            <thead><tr><td></td>${picked.map(i => `<th scope="col"><a href="${href.list(slugOf(KEY), i.id)}" data-db="jump" data-v="${esc(i.id)}">${esc(i.name)}</a></th>`).join('')}</tr></thead>
            <tbody>
                ${row('Get the', i => esc(i.dish))}
                ${row('Category', i => `${dishEmoji(i.dishCategory)} ${esc(i.dishCategory)}`)}
                ${row('Cuisine', i => esc(i.cuisine))}
                ${row('Price', i => `<span class="price ${(i.price || '').length === Math.min(...prices) ? 'best' : ''}">${esc(i.price)}</span>`)}
                ${row('Neighborhood', i => esc(i.location))}
                ${row('Extras', i => badges(KEY, i, { text: true }))}
                ${row('Since', i => esc(i.year || ''))}
                ${row('The take', i => esc(i.note || ''))}
                ${row('Address', i => esc(i.address || ''))}
                ${row('Been', i => isBeen(KEY, i.name) ? '✓ been there' : '')}
                ${row('Links', i => `<span class="more-links">${links(i)}</span>`)}
            </tbody>
        </table></div>`;
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---------------------------------------------------------------
document.addEventListener('click', (e) => {
    if (!document.querySelector('.dining')) return;
    const b = e.target.closest('[data-db]');
    const open = e.target.closest('[data-action="db-open"]');
    if (open) { openDetail(open.closest('tr').dataset.id); return; }
    if (!b) return;
    const k = b.dataset.db, v = b.dataset.v;
    if (k === 'sort') { if (sort.col === v) sort.asc = !sort.asc; else { sort.col = v; sort.asc = true; } saveSort(); document.getElementById('dbSort').value = sort.col; document.getElementById('dbDir').textContent = sort.asc ? 'A→Z' : 'Z→A'; renderTable(); return; }
    if (k === 'clear') { FACETS.forEach(x => { f[x] = []; }); f.q = ''; document.getElementById('dbText').value = ''; update(); return; }
    if (k === 'compare') { comparing = true; renderCompare(); return; }
    if (k === 'close-compare') { comparing = false; renderCompare(); return; }
    if (k === 'uncompare') { compare = compare.filter(x => x !== v); renderTable(); renderCompare(); return; }
    if (k === 'uncompare-all') { compare = []; comparing = false; renderTable(); renderCompare(); return; }
    if (k === 'jump') { e.preventDefault(); if (!document.getElementById(v)) { FACETS.forEach(x => { f[x] = []; }); f.q = ''; update(); } openDetail(v, true); return; }
    if (FACETS.includes(k)) {
        if (k === 'dish' && !v) f.dish = [];
        else if (k === 'dish' && !e.target.closest('.db-applied') && !(e.metaKey || e.ctrlKey || e.shiftKey)) f.dish = f.dish.includes(v) && f.dish.length === 1 ? [] : [v];   // one dish at a time; shift-click adds
        else f[k] = f[k].includes(v) ? f[k].filter(x => x !== v) : [...f[k], v];
        update();
    }
});
document.addEventListener('change', (e) => {
    if (!e.target.classList.contains('cmp')) return;
    const id = e.target.dataset.id;
    compare = e.target.checked ? [...new Set([...compare, id])].slice(0, MAX_COMPARE) : compare.filter(x => x !== id);
    document.querySelectorAll('.cmp').forEach(c => { c.disabled = !c.checked && compare.length >= MAX_COMPARE; });
    renderTray();
    if (comparing) renderCompare();
});

export { focusEntry };
