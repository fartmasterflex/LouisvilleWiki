// --- js/dining.js ---
// The Dining Directory as a database: the map up top, then pick a featured dish,
// narrow by price, neighborhood, cuisine and extras, and sort any column.
// Click a name for its details. Filters live in the address (?dish=Pizza&price=$)
// so a filtered view can be shared.
import { wikiData, slugOf, emojiOf, areaOf, AREAS, FEATURES, featuresOf, practical, alsoIn, linkKind, LINK_LABEL, countOf, prettyDate } from './data.js';
import { state } from './state.js';
import { escapeHtml as esc, store, slugify, gSearch, prefersReducedMotion } from './utils.js';
import { href } from './router.js';
import { setDiningPool } from './ui.js';
import { mountListMap } from './listmap.js';
import { DISH_CATEGORIES, dishEmoji } from './dishes.js';

const KEY = 'Dining Directory';
const FACETS = ['dish', 'price', 'area', 'cuisine', 'feature'];
const COLS = [
    ['name', 'Name'], ['dish', 'Featured dish'], ['dishCategory', 'Category'], ['cuisine', 'Cuisine'], ['price', 'Price'], ['area', 'Neighborhood'],
];

let f = null;               // filters
let sort = store.get('lwDbSort', { col: 'name', asc: true });
let group = store.get('lwDbGroup', false);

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
        const hay = [item.name, item.dish, item.dishCategory, item.cuisine, item.location, item.address].join(' ').toLowerCase();
        if (!f.q.toLowerCase().split(/\s+/).every(w => hay.includes(w))) return false;
    }
    return true;
}
export const diningFiltered = () => (f ? items().filter(i => passes(i)) : items());
setDiningPool(diningFiltered);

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

// The place's own site (menu, Facebook, Instagram) when it has one, else a Google search for it in Louisville
const siteLink = (i) => i.url
    ? `<a href="${esc(i.url)}" target="_blank" rel="noopener">${esc(LINK_LABEL[linkKind(i.url)])} ↗</a>`
    : `<a href="${gSearch(i.name)}" target="_blank" rel="noopener" title="Search Google for ${esc(i.name)} Louisville">Google ↗</a>`;
const mapsLink = (i) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(i.address ? `${i.address}, Louisville KY` : `${i.name} Louisville KY`)}`;

function featureBadges(item) {
    const feats = featuresOf(practical(KEY, item)).map(ft => `<span class="feat" title="${esc(ft.label)}${ft.partial ? ' (partial)' : ''}"><span aria-hidden="true">${ft.icon}</span><span class="sr-only">${esc(ft.label)}</span></span>`).join('');
    return feats ? `<span class="feats">${feats}</span>` : '';
}

// ---------------------------------------------------------------
export function renderDining(entryId = null, { afterHero = false } = {}) {
    state.currentCategory = KEY;
    f = readQuery();
    const data = wikiData[KEY];
    const n = countOf(KEY);
    document.getElementById('content-area').innerHTML = `
    <div class="view cat-page dining">
        <nav class="crumbs" aria-label="Breadcrumb">
            <a class="back-btn" href="${href.home()}">← INDEX</a>
            <span class="crumb-trail">/ ${esc(KEY)}</span>
            <span class="crumb-actions">
                <button type="button" class="btn-map" data-action="pick-cat">🎲 Pick One</button>
                <button type="button" class="btn-map" data-action="giscus" title="Tips, corrections and arguments about this list">💬 Discuss</button>
                <button type="button" class="btn-map" data-action="share" title="Share this view, filters and all">🔗 Share</button>
                <button type="button" class="btn-map" data-action="submit" data-kind="new" data-list="dining-directory">＋ Suggest</button>
            </span>
        </nav>

        <header class="cat-hero">
            <div class="ch-emoji" aria-hidden="true">${emojiOf(KEY)}</div>
            <h2 class="cat-title">${esc(KEY)}</h2>
            <div class="cat-sub">
                <span class="stamp ink">${n} entries</span>
                <span class="stamp">${DISH_CATEGORIES.length} dish categories</span>
                ${data.updated ? `<span class="stamp updated" title="Last time this list changed">updated ${esc(prettyDate(data.updated))}</span>` : ''}
            </div>
        </header>
        <p class="cat-desc">${esc(data.description || '')}</p>

        <div class="db">
            <div class="db-map"><div id="listMap" class="map-frame"></div><p class="map-status" id="mapStatus"></p></div>
            <div class="db-dishes" id="dbDishes" role="group" aria-label="Featured dish"></div>
            <div class="db-bar">
                <input type="search" id="dbText" class="text-input" placeholder="filter by name, dish, street…" aria-label="Search restaurants" value="${esc(f.q)}" autocomplete="off">
                <label class="db-sort"><span>Sort</span>
                    <select id="dbSort" class="db-select">${COLS.map(([c, l]) => `<option value="${c}" ${sort.col === c ? 'selected' : ''}>${l}</option>`).join('')}</select>
                </label>
                <button type="button" class="btn-map" id="dbDir" aria-label="Sort direction">${sort.asc ? 'A→Z' : 'Z→A'}</button>
                <button type="button" class="btn-map" id="dbGroup" aria-pressed="${group}">Group by dish</button>
                <button type="button" class="btn-map" id="dbMore" aria-expanded="false" aria-controls="dbFilters">More filters <b id="dbActive"></b></button>
                <span class="filter-count" id="dbCount" aria-live="polite"></span>
            </div>
            <div class="db-filters" id="dbFilters" hidden></div>
            <div class="db-applied" id="dbApplied"></div>
            <div id="dbResults"></div>
        </div>

        <nav class="pager" aria-label="More">
            <a class="home chip-btn" href="${href.home()}">⌂ index</a>
        </nav>
    </div>`;

    document.getElementById('dbText').addEventListener('input', (e) => { f.q = e.target.value; update(); });
    document.getElementById('dbSort').addEventListener('change', (e) => { sort.col = e.target.value; saveSort(); renderTable(); });
    document.getElementById('dbDir').addEventListener('click', (e) => { sort.asc = !sort.asc; e.target.textContent = sort.asc ? 'A→Z' : 'Z→A'; saveSort(); renderTable(); });
    document.getElementById('dbGroup').addEventListener('click', (e) => { group = !group; store.set('lwDbGroup', group); e.currentTarget.setAttribute('aria-pressed', group); renderTable(); });
    document.getElementById('dbMore').addEventListener('click', (e) => {
        const box = document.getElementById('dbFilters');
        box.hidden = !box.hidden;
        e.currentTarget.setAttribute('aria-expanded', !box.hidden);
    });
    mountListMap(document.getElementById('listMap'), items().filter(i => Array.isArray(i.ll)).map(item => ({ cat: KEY, item })), { always: true });
    update(false);
    if (entryId) {
        // a link to one restaurant: clear filters that would hide it
        if (!diningFiltered().some(i => i.id === entryId)) { FACETS.forEach(k => { f[k] = []; }); f.q = ''; document.getElementById('dbText').value = ''; update(); }
        setTimeout(() => openDetail(entryId, true), afterHero && !prefersReducedMotion() ? 850 : 40);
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
    const grp = (facet, label, values, show = v => esc(v)) => {
        const t = tally(facet);
        const vals = values.filter(v => t[v] || f[facet].includes(v));
        if (!vals.length) return '';
        return `<div class="filter-group"><span class="filter-label">${label}</span>${vals.map(v => {
            const on = f[facet].includes(v);
            return `<button type="button" class="filter-chip ${on ? 'active' : ''}" data-db="${facet}" data-v="${esc(v)}" aria-pressed="${on}">${show(v)} <small>${t[v] || 0}</small></button>`;
        }).join('')}</div>`;
    };
    const cuisines = [...new Set(items().map(i => i.cuisine))].sort();
    document.getElementById('dbFilters').innerHTML = [
        grp('price', 'Price', ['$', '$$', '$$$', '$$$$']),
        grp('area', 'Area', AREAS),
        grp('cuisine', 'Cuisine', cuisines),
        grp('feature', 'Extras', FEATURES.map(x => x.key), k => { const ft = FEATURES.find(x => x.key === k); return `<span aria-hidden="true">${ft.icon}</span> ${esc(ft.label)}`; }),
    ].join('');
    const active = ['price', 'area', 'cuisine', 'feature'].reduce((n, k) => n + f[k].length, 0);
    document.getElementById('dbActive').textContent = active ? `(${active})` : '';
    const chips = FACETS.flatMap(k => f[k].map(v => [k, v]));
    document.getElementById('dbApplied').innerHTML = chips.length || f.q
        ? `${chips.map(([k, v]) => `<button type="button" class="filter-chip active" data-db="${k}" data-v="${esc(v)}" aria-label="Remove ${esc(v)}">${k === 'dish' ? dishEmoji(v) + ' ' : ''}${esc(k === 'feature' ? FEATURES.find(x => x.key === v)?.label : v)} ✕</button>`).join('')}<button type="button" class="filter-clear" data-db="clear">clear filters</button>`
        : '';
}

function sorted(rows) {
    const { col, asc } = sort;
    const v = (i) => col === 'price' ? (i.price || '').length : col === 'area' ? areaOf(i.location) : col === 'dishCategory' ? DISH_CATEGORIES.findIndex(d => d.name === i.dishCategory) : String(i[col] || '').toLowerCase().replace(/^the\s+/, '');
    return rows.sort((a, b) => { const A = v(a), B = v(b); return (A < B ? -1 : A > B ? 1 : 0) * (asc ? 1 : -1) || a.name.localeCompare(b.name); });
}

function rowHTML(i) {
    const id = i.id;
    const area = areaOf(i.location);
    return `
    <tr class="db-row" id="${esc(id)}" data-id="${esc(id)}">
        <td class="td-name"><button type="button" class="db-name" data-action="db-open" aria-expanded="false">${esc(i.name)}</button><span class="td-links">${siteLink(i)}</span>${featureBadges(i)}</td>
        <td class="c-dish" data-label="Dish">${esc(i.dish || '')}</td>
        <td class="c-cat" data-label="Category"><span class="cat-cell"><span aria-hidden="true">${dishEmoji(i.dishCategory)}</span> <span>${esc(i.dishCategory || '')}</span></span></td>
        <td class="c-cuisine" data-label="Cuisine"><span class="cuisine-tag">${esc(i.cuisine || '')}</span></td>
        <td class="c-price" data-label="Price"><span class="price-tag">${esc(i.price || '')}</span></td>
        <td class="c-area" data-label="Where">${area && area !== 'Multiple Locations' ? `<a class="area-link" href="${href.hood(slugify(area))}">${esc(i.location)}</a>` : esc(i.location || '')}</td>
    </tr>`;
}

function renderTable() {
    const rows = sorted(diningFiltered());
    document.getElementById('dbCount').textContent = `${rows.length} of ${items().length}`;
    const th = ([c, l]) => `<th scope="col" class="c-${c === 'dishCategory' ? 'cat' : c}" aria-sort="${sort.col === c ? (sort.asc ? 'ascending' : 'descending') : 'none'}"><button type="button" data-db="sort" data-v="${c}">${l} <span class="arrow">${sort.col === c ? (sort.asc ? '↓' : '↑') : ''}</span></button></th>`;
    const head = `<thead><tr>${COLS.map(th).join('')}</tr></thead>`;
    let body;
    if (group) {
        const by = new Map(DISH_CATEGORIES.map(d => [d.name, []]));
        rows.forEach(r => by.get(r.dishCategory)?.push(r));
        body = [...by].filter(([, rs]) => rs.length).map(([name, rs]) => `<tbody><tr class="db-group"><th colspan="6" scope="rowgroup"><span aria-hidden="true">${dishEmoji(name)}</span> ${esc(name)} <small>${rs.length}</small></th></tr>${rs.map(rowHTML).join('')}</tbody>`).join('');
    } else body = `<tbody>${rows.map(rowHTML).join('')}</tbody>`;
    document.getElementById('dbResults').innerHTML = rows.length
        ? `<div class="zine-table-container"><table class="zine-table db-table">${head}${body}</table></div>`
        : `<div class="empty-note">nothing matches. loosen up a little. ¯\\_(ツ)_/¯</div>`;
    window.dispatchEvent(new CustomEvent('wiki:visible', { detail: new Set(rows.map(r => r.id)) }));
}

// What opens under a restaurant's row
function detailsHTML(item) {
    const others = alsoIn(KEY, item.name);
    const facts = [
        item.dishCategory && `<span class="fact"><span aria-hidden="true">${dishEmoji(item.dishCategory)}</span> ${esc(item.dishCategory)}</span>`,
        item.cuisine && `<span class="fact">${esc(item.cuisine)}</span>`,
        item.price && `<span class="fact">${esc(item.price)}</span>`,
        item.location && `<span class="fact">📍 ${esc(item.location)}</span>`,
        item.address && `<span class="fact">${esc(item.address)}</span>`,
    ].filter(Boolean).join('');
    const feats = featuresOf(practical(KEY, item)).map(ft => `<span class="fact">${ft.icon} ${esc(ft.label)}${ft.partial ? ' (partly)' : ''}</span>`).join('');
    return `
        ${item.dish ? `<p class="more-note">Get the <b>${esc(item.dish.replace(/^(the|a)\s+/i, ''))}</b>.</p>` : ''}
        ${item.note ? `<p class="more-note">${esc(item.note)}</p>` : ''}
        <div class="facts">${facts}${feats}</div>
        <div class="more-links">
            ${item.url ? `<a class="btn-map" href="${esc(item.url)}" target="_blank" rel="noopener">${esc(LINK_LABEL[linkKind(item.url)])} ↗</a>` : ''}
            <a class="btn-map" href="${gSearch(item.name)}" target="_blank" rel="noopener">Google ↗</a>
            <a class="btn-map" href="${mapsLink(item)}" target="_blank" rel="noopener">Directions ↗</a>
        </div>
        ${others.length ? `<p class="more-also">Also on ${others.map(o => `<a href="${href.list(slugOf(o.cat), wikiData[o.cat].items[o.idx]?.id)}">${emojiOf(o.cat)} ${esc(o.cat)}</a>`).join(' ')}</p>` : ''}`;
}

function openDetail(id, scroll = false, open = null) {
    const tr = document.getElementById(id);
    if (!tr || !tr.classList.contains('db-row')) return;
    const btn = tr.querySelector('.db-name');
    const next = tr.nextElementSibling;
    const isOpen = next?.classList.contains('db-more');
    if (isOpen && open !== true) { next.remove(); btn.setAttribute('aria-expanded', 'false'); tr.classList.remove('open'); return; }
    if (!isOpen) {
        const item = items().find(i => i.id === id);
        const more = document.createElement('tr');
        more.className = 'db-more';
        more.innerHTML = `<td colspan="6"><div class="row-more">${detailsHTML(item)}</div></td>`;
        tr.after(more);
        tr.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
    }
    if (scroll) {
        tr.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
        tr.classList.remove('flash'); void tr.offsetWidth; tr.classList.add('flash');
    }
}

// A pin on the map: open that restaurant's row
window.addEventListener('wiki:pin', (e) => {
    if (!document.querySelector('.dining')) return;
    e.preventDefault();
    openDetail(e.detail, true, true);
});

// ---------------------------------------------------------------
document.addEventListener('click', (e) => {
    if (!document.querySelector('.dining')) return;
    const open = e.target.closest('[data-action="db-open"]');
    if (open) { openDetail(open.closest('tr').dataset.id); return; }
    const b = e.target.closest('[data-db]');
    if (!b) return;
    const k = b.dataset.db, v = b.dataset.v;
    if (k === 'sort') { if (sort.col === v) sort.asc = !sort.asc; else { sort.col = v; sort.asc = true; } saveSort(); document.getElementById('dbSort').value = sort.col; document.getElementById('dbDir').textContent = sort.asc ? 'A→Z' : 'Z→A'; renderTable(); return; }
    if (k === 'clear') { FACETS.forEach(x => { f[x] = []; }); f.q = ''; document.getElementById('dbText').value = ''; update(); return; }
    if (FACETS.includes(k)) {
        if (k === 'dish' && !v) f.dish = [];
        else if (k === 'dish' && !e.target.closest('.db-applied') && !(e.metaKey || e.ctrlKey || e.shiftKey)) f.dish = f.dish.includes(v) && f.dish.length === 1 ? [] : [v];   // one dish at a time; shift-click adds
        else f[k] = f[k].includes(v) ? f[k].filter(x => x !== v) : [...f[k], v];
        update();
    }
});
