// --- js/wikimode.js ---
// "Wiki" mode: the whole site as plain text, like a subreddit's wiki.
// No 3D, no maps, no emoji, no cards. Lists become bulleted lists, the
// Dining Directory becomes one sortable table. The choice is remembered.
import { wikiData, PRESETS, presetSections, presetCount, orderedKeys, realItems, slugOf, keyOfSlug,
    ANNUAL_EVENTS, COMPANIONS, HIDDEN_LISTS, PINNED, MONTHS, eventsInMonth, hoodPresets, prettyDate, featuresOf } from './data.js';
import { escapeHtml, slugify, store } from './utils.js';
import { href } from './router.js';

const KEY = 'wikiSkin';
export const isWikiMode = () => document.documentElement.dataset.skin === 'wiki';
export function initWikiMode() { if (store.get(KEY, false)) document.documentElement.dataset.skin = 'wiki'; }
export function setWikiMode(on) {
    if (on) document.documentElement.dataset.skin = 'wiki'; else delete document.documentElement.dataset.skin;
    store.set(KEY, !!on);
}

// emoji and pictographs out, then tidy the spaces they leave
const EMOJI = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}\u{20E3}]/gu;
const plain = (s) => String(s ?? '').replace(EMOJI, '').replace(/\s{2,}/g, ' ').trim();
const esc = (s) => escapeHtml(plain(s));
const g = (name) => `https://www.google.com/search?q=${encodeURIComponent(plain(name) + ' Louisville')}`;
const content = () => document.getElementById('content-area');
const companionsOf = (key) => [].concat(COMPANIONS[key] || []).filter(k => wikiData[k]);
const hoodHref = (id) => href.hood(slugify(PRESETS[id].hood));

function crumbs(trail) {
    return `<nav class="wk-crumbs" aria-label="Breadcrumb"><a href="${href.home()}">Main page</a>${trail.map(([t, h]) => ` &rsaquo; ${h ? `<a href="${h}">${esc(t)}</a>` : esc(t)}`).join('')}</nav>`;
}

// One line per entry: Name (year) - note. Area, price. [site]
function itemLI(item, { cat = '', showCat = false, hideArea = false } = {}) {
    const bits = [];
    if (item.location && !hideArea) bits.push(esc(item.location));
    if (item.price) bits.push(esc(item.price));
    if (item.cuisine && cat === 'Dining Directory') bits.push(esc(item.cuisine));
    const feats = featuresOf(item).map(f => esc(f.label || f)).filter(Boolean);
    const when = [item.year, item.month].filter(Boolean).map(esc).join(', ');
    const note = item.note || (item.dish ? `Get the ${item.dish}.` : '');
    return `<li id="${escapeHtml(item.id || '')}"><a class="wk-name" href="${g(item.name)}" target="_blank" rel="noopener">${esc(item.name)}</a>${when ? ` (${when})` : ''}${item.closed ? ' <i>(closed)</i>' : ''}${note ? ` &ndash; ${esc(note)}` : ''}${bits.length || feats.length ? ` <span class="wk-meta">${[...bits, ...feats].join(' &middot; ')}</span>` : ''}${item.url ? ` <a class="wk-ext" href="${escapeHtml(item.url)}" target="_blank" rel="noopener">[site]</a>` : ''}${showCat && cat ? ` <span class="wk-meta">(<a href="${href.list(slugOf(cat), item.id)}">${esc(cat)}</a>)</span>` : ''}</li>`;
}

function itemsBlock(key, items) {
    let html = '', open = false;
    const close = () => { if (open) { html += '</ul>'; open = false; } };
    items.forEach(item => {
        if (item.header) { close(); html += `<h3>${esc(item.header)}</h3>`; return; }
        if (!item.name) return;
        if (!open) { html += '<ul class="wk-list">'; open = true; }
        html += itemLI(item, { cat: key });
    });
    close();
    return html;
}

function toc(heads) {
    if (heads.length < 3) return '';
    return `<div class="wk-toc"><b>Contents</b><ol>${heads.map(([id, t]) => `<li><a href="#${id}" data-wk-jump="${id}">${esc(t)}</a></li>`).join('')}</ol></div>`;
}

export function wikiHome() {
    const m = new Date().getMonth() + 1;
    const lists = orderedKeys.filter(k => !Object.values(COMPANIONS).flat().includes(k) && !HIDDEN_LISTS.has(k));
    const gathered = Object.keys(PRESETS).filter(id => PRESETS[id].grid);
    const hoods = hoodPresets(3);
    const months = [m, m % 12 + 1].map(n => ({ n, ev: eventsInMonth(n) }));
    const total = orderedKeys.reduce((n, k) => n + realItems(k).length, 0);
    content().innerHTML = `
    <article class="wk-page">
        <h1>Louisville Wiki</h1>
        <p class="wk-lede">A plain-text guide to Louisville, KY: ${total} places, events and bits of history across ${orderedKeys.length} lists.</p>
        <div class="wk-search">
            <input id="globalSearch" type="search" placeholder="Search the wiki" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="searchResults" aria-label="Search the wiki">
            <div id="searchResults" class="search-results" role="listbox" hidden></div>
        </div>
        ${toc([['lists', 'Lists'], ['neighborhoods', 'Neighborhoods'], ['calendar', 'This month and next']])}
        <h2 id="lists">Lists</h2>
        <ul class="wk-cols">
            ${lists.map(k => `<li><a href="${href.list(slugOf(k))}">${esc(k)}</a> <span class="wk-meta">(${realItems(k).length})</span>${companionsOf(k).map(c => `; <a href="${href.list(slugOf(c))}">${esc(c)}</a> <span class="wk-meta">(${realItems(c).length})</span>`).join('')}</li>`).join('')}
            ${gathered.map(id => `<li><a href="${href.list(id)}">${esc(PRESETS[id].title)}</a> <span class="wk-meta">(${presetCount(id)})</span></li>`).join('')}
        </ul>
        <h2 id="neighborhoods">Neighborhoods</h2>
        <ul class="wk-cols">${hoods.map(id => `<li><a href="${hoodHref(id)}">${esc(PRESETS[id].hood)}</a> <span class="wk-meta">(${presetCount(id)})</span></li>`).join('')}</ul>
        <h2 id="calendar">This month and next</h2>
        ${months.map(({ n, ev }) => `<h3>${MONTHS[n]}</h3>${ev.length ? `<ul class="wk-list">${ev.map(e => `<li><a href="${e.link ? esc(e.link) : href.list(slugOf(ANNUAL_EVENTS), e.id)}"${e.link ? ' target="_blank" rel="noopener"' : ''}>${esc(e.name)}</a>${e.note ? ` &ndash; ${esc(e.note)}` : ''}</li>`).join('')}</ul>` : '<p>Nothing on the calendar.</p>'}`).join('')}
        <p class="wk-more"><a href="${href.list(slugOf(ANNUAL_EVENTS))}">Full year of annual events</a></p>
    </article>`;
}

export function wikiList(key, entryId) {
    const data = wikiData[key];
    const heads = data.items.filter(i => i.header).map(i => [`h-${slugify(i.header)}`, i.header]);
    let body;
    if (key === 'Dining Directory') body = diningTable();
    else {
        body = itemsBlock(key, data.items).replace(/<h3>(.*?)<\/h3>/g, (m, t) => `<h3 id="h-${slugify(t.replace(/&[^;]+;/g, ''))}">${t}</h3>`);
    }
    const comps = companionsOf(key);
    content().innerHTML = `
    <article class="wk-page">
        ${crumbs([[key]])}
        <h1>${esc(key)}</h1>
        <p class="wk-lede">${key === 'Dining Directory' ? 'Every restaurant on the wiki. Click a column heading to sort. Names go to a Google search; [site] goes to their own page.' : esc(data.description || '')}</p>
        <p class="wk-meta">${realItems(key).length} entries${data.updated ? ` &middot; updated ${esc(prettyDate(data.updated))}` : ''}</p>
        ${data.callout ? `<p class="wk-lede"><b><a href="${esc(data.callout.url)}" target="_blank" rel="noopener">${esc(data.callout.title)}</a></b> &ndash; ${esc(data.callout.text || '')}</p>` : ''}
        ${toc(heads)}
        ${body}
        ${comps.map(c => `<h2>${esc(c)}</h2><p class="wk-lede">${esc(wikiData[c].description || '')}</p>${itemsBlock(c, wikiData[c].items)}`).join('')}
    </article>`;
    focus(entryId);
}

let sortCol = 'name', sortDir = 1;
const COLS = [['name', 'Name'], ['dish', 'Get the'], ['dishCategory', 'Category'], ['cuisine', 'Cuisine'], ['price', 'Price'], ['location', 'Area']];
function diningTable() {
    const rows = realItems('Dining Directory').filter(i => !i.closed).sort((a, b) =>
        sortDir * String(a[sortCol] || '~').localeCompare(String(b[sortCol] || '~'), 'en', { sensitivity: 'base' }));
    return `
    <table class="wk-table" id="wkDining">
        <thead><tr>${COLS.map(([k, t]) => `<th><button type="button" data-wk-sort="${k}">${t}${sortCol === k ? (sortDir > 0 ? ' &#9650;' : ' &#9660;') : ''}</button></th>`).join('')}</tr></thead>
        <tbody>${rows.map(i => `<tr id="${escapeHtml(i.id)}">
            <td><a href="${g(i.name)}" target="_blank" rel="noopener">${esc(i.name)}</a>${i.url ? ` <a class="wk-ext" href="${escapeHtml(i.url)}" target="_blank" rel="noopener">[site]</a>` : ''}</td>
            <td>${esc(i.dish || '')}</td><td>${esc(i.dishCategory || '')}</td><td>${esc(i.cuisine || '')}</td><td>${esc(i.price || '')}</td>
            <td>${i.location ? esc(i.location) : ''}</td></tr>`).join('')}</tbody>
    </table>`;
}

export function wikiPreset(id, entryId) {
    const p = PRESETS[id];
    const secs = presetSections(id);
    content().innerHTML = `
    <article class="wk-page">
        ${crumbs([[p.title]])}
        <h1>${esc(p.title)}</h1>
        <p class="wk-lede">${esc(p.desc || '')}</p>
        ${toc(secs.map(s => [`h-${slugify(s.header)}`, s.header]))}
        ${secs.map(s => `<h2 id="h-${slugify(s.header)}">${esc(s.header)}</h2><ul class="wk-list">${s.entries.map(e => itemLI(e.item, { cat: e.cat })).join('')}</ul>`).join('')}
    </article>`;
    focus(entryId);
}

const GROUPS = [
    ['Eat', ['Dining Directory', 'Oldest Restaurants', 'Coffee', 'Groceries & Markets']],
    ['Drink', ['Bars & Late Night', 'Breweries & Distilleries']],
    ['History and oddities', ['Oldest Landmarks', 'Weird & Wonderful', 'Lost Louisville', 'Church Picnics & Fish Fries', 'Louisville History Timeline']],
];
export function wikiHood(slug, area, entryId) {
    const all = presetSections('hood-' + slug).flatMap(s => s.entries);
    const groupOf = (cat) => { const i = GROUPS.findIndex(x => x[1].includes(cat)); return i < 0 ? 'Do' : GROUPS[i][0]; };
    const order = ['Eat', 'Drink', 'Do', 'History and oddities'];
    const by = Object.fromEntries(order.map(t => [t, all.filter(e => groupOf(e.cat) === t)]));
    content().innerHTML = `
    <article class="wk-page">
        ${crumbs([['Neighborhoods', href.list(slugOf('Neighborhoods'))], [area]])}
        <h1>${esc(area)}</h1>
        <p class="wk-meta">${all.length} entries</p>
        ${toc(order.filter(t => by[t].length).map(t => [`h-${slugify(t)}`, t]))}
        ${order.filter(t => by[t].length).map(t => `<h2 id="h-${slugify(t)}">${t}</h2><ul class="wk-list">${by[t].map(e => itemLI(e.item, { cat: e.cat, showCat: true, hideArea: true })).join('')}</ul>`).join('')}
    </article>`;
    focus(entryId);
}

function focus(id) {
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('wk-hit');
    requestAnimationFrame(() => el.scrollIntoView({ block: 'center' }));
}

document.addEventListener('click', (e) => {
    const s = e.target.closest('[data-wk-sort]');
    if (s) {
        const k = s.dataset.wkSort;
        sortDir = sortCol === k ? -sortDir : 1; sortCol = k;
        document.getElementById('wkDining').outerHTML = diningTable();
        return;
    }
    const j = e.target.closest('[data-wk-jump]');
    if (j) { e.preventDefault(); document.getElementById(j.dataset.wkJump)?.scrollIntoView({ block: 'start' }); }
});
