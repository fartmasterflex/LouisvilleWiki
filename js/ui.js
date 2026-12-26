// --- js/ui.js ---
// Home + category rendering, dining table, been-there stamps, surprise picks.
import { wikiData, orderedKeys, PINNED, ANNUAL_EVENTS, COMPANIONS, HIDDEN_LISTS, NO_MAP, MONTHS, slugOf, emojiOf, realItems, countOf, totalCount, areaOf, eventsInMonth, randomEntry, categoryKeys } from './data.js';
import { eventMonth, AREAS, FEATURES, featuresOf, practical, alsoIn, linkKind, LINK_LABEL, prettyDate, nextRuleDate, shortDate, activeSeasons, hoodPresets, LOST } from './data.js';
// Namespace import: if GitHub Pages serves a cached data.js from before quick lists, this degrades instead of blanking the page
import * as dataNs from './data.js';
const PRESETS = dataNs.PRESETS || {};
const presetSections = (id) => dataNs.presetSections?.(id) || [];
const presetCount = (id) => dataNs.presetCount?.(id) || 0;
// Lists shown inside a parent list's page (a cached older data.js stores a single name, not an array)
const companionsOf = (key) => [].concat(COMPANIONS[key] || []).filter(k => wikiData[k]);
import { state } from './state.js';
import { gSearch, escapeHtml as esc, openModal, prefersReducedMotion, rand, store, $, slugify } from './utils.js';
import { foundCount, SECRETS } from './secrets.js';
import { sfx } from './audio.js';
import { href } from './router.js';
import { mountListMap } from './listmap.js';

const content = () => document.getElementById('content-area');

// The visitor list gets its own banner at the top of the home page
const VISITOR = 'Here for a Day or a Weekend';
const HOME_GROUPS = [
    { id: 'eat', title: 'Eat & Drink', short: 'Eat', lists: ['Dining Directory', 'Bars', 'Coffee', 'Breweries & Distilleries', 'Late Night Eats', 'Oldest Restaurants', 'Groceries & Markets', 'Church Picnics & Fish Fries'] },
    { id: 'do', title: 'Go & Do', short: 'Do', lists: ['Attractions & Outings', 'Museums & Galleries', 'Parks', 'Active Louisville', 'Music, Stage & Screen', 'Sports, Clubs & Activities', 'Day Trips', 'Free Louisville'] },
    { id: 'local', title: 'Shop & Local', short: 'Shop', lists: ['Shops & Digging', 'Made in Louisville', 'Books, Libraries & Schools', 'Louisville Media'] },
    { id: 'story', title: 'History & Oddities', short: 'History', lists: ['Louisville History Timeline', 'Oldest Landmarks', 'Neighborhoods', 'Lost Louisville', 'Weird & Wonderful'] },
];
// Real page addresses: list/<slug>/, list/<slug>/#<entry id>, hood/<slug>/
const catHref = (key, x) => href.list(slugOf(key), typeof x === 'number' ? wikiData[key]?.items[x]?.id : x);
export const presetHref = (id) => PRESETS[id]?.hood ? href.hood(slugify(PRESETS[id].hood)) : href.list(id);

// ---------------------------------------------------------------
// THEME
// ---------------------------------------------------------------
export function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

export function setTheme(theme, persist = true) {
    document.documentElement.setAttribute('data-theme', theme);
    if (persist) localStorageRaw('wikiTheme', theme);
    const icon = document.getElementById('themeToggleBtn');
    if (icon) icon.textContent = theme === 'light' ? '🌙' : '☀️';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#11110f' : '#141414';
    window.dispatchEvent(new CustomEvent('wiki:theme', { detail: theme }));
}

// The pre-paint script in index.html reads the raw string, not JSON
function localStorageRaw(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }

export function toggleTheme() {
    setTheme(currentTheme() === 'light' ? 'dark' : 'light');
}

export function initTheme() {
    setTheme(currentTheme(), false);
}

// ---------------------------------------------------------------
// HOME
// ---------------------------------------------------------------
// Phones show one group at a time; remember which, so Back lands where you were
let homeGroup = 'eat';
const openGroup = (groups) => groups.some(g => g.id === homeGroup) ? homeGroup : groups[0].id;
export function showHomeGroup(id) {
    homeGroup = id;
    document.querySelectorAll('.group-tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.group === id));
    document.querySelectorAll('.list-group').forEach(s => s.classList.toggle('is-open', s.dataset.group === id));
}

export function renderHome() {
    state.currentCategory = '';
    const month = new Date().getMonth() + 1;
    const months = [month, month % 12 + 1].map(m => ({ m, events: eventsInMonth(m) }));
    const evHref = (e) => catHref(ANNUAL_EVENTS, wikiData[ANNUAL_EVENTS].items.indexOf(e));

    // One compact tile per list, grouped by what you're in the mood for
    const tile = (href, emoji, name, n) => `
        <a class="tile" href="${href}">
            <span class="tile-emoji" aria-hidden="true">${emoji}</span>
            <span class="tile-name">${esc(name)}</span>
            <span class="tile-count">${n}<span class="sr-only"> entries</span></span>
        </a>`;

    // companions (Neighborhoods, Lost Louisville) also show on their parent's page
    const names = [
        ...orderedKeys.filter(k => k !== ANNUAL_EVENTS && k !== VISITOR && !HIDDEN_LISTS.has(k)),
        ...Object.keys(PRESETS).filter(id => PRESETS[id].grid).map(id => PRESETS[id].title),
    ];
    const tileFor = (name) => {
        if (wikiData[name]) return tile(catHref(name), emojiOf(name), name, countOf(name));
        const id = Object.keys(PRESETS).find(k => PRESETS[k].title === name);
        return tile(presetHref(id), PRESETS[id].emoji, name, presetCount(id));
    };
    const placed = new Set(HOME_GROUPS.flatMap(g => g.lists));
    const groups = [
        ...HOME_GROUPS.map(g => ({ ...g, lists: g.lists.filter(n => names.includes(n)) })),
        { id: 'more', title: 'More', lists: names.filter(n => !placed.has(n)) },
    ].filter(g => g.lists.length);
    const visitor = wikiData[VISITOR];

    content().innerHTML = `
    <div class="view home">
        <section class="search-zone" id="searchZone">
            <div class="search-row">
                <label class="searchbar">
                    <span class="glass" aria-hidden="true">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square"><circle cx="10" cy="10" r="7"/><path d="M15.5 15.5 22 22"/></svg>
                    </span>
                    <input id="globalSearch" type="search" placeholder="Search ${totalCount}+ spots, bars, parks, dates…" autocomplete="off" spellcheck="false"
                        role="combobox" aria-expanded="false" aria-controls="searchResults" aria-label="Search the wiki">
                    <span class="kbd" aria-hidden="true">press /</span>
                </label>
                <button type="button" class="surprise-btn" data-action="surprise"><span class="die">🎲</span> Surprise Me</button>
            </div>
            <div id="searchResults" class="search-results" role="listbox" hidden></div>
        </section>

        ${visitor ? `
        <a class="visitor-banner" href="${catHref(VISITOR)}">
            <span class="vb-emoji" aria-hidden="true">${emojiOf(VISITOR)}</span>
            <span class="vb-text"><b>Here for a day or a weekend?</b><small>The must-sees, in an order that makes sense →</small></span>
        </a>` : ''}

        <nav class="group-tabs" aria-label="List groups">
            ${groups.map(g => `<button type="button" data-action="home-tab" data-group="${g.id}" aria-pressed="${g.id === openGroup(groups)}">${esc(g.short || g.title)}</button>`).join('')}
        </nav>

        <div class="group-board">
            ${groups.map(g => `
            <section class="list-group ${g.id === openGroup(groups) ? 'is-open' : ''}" data-group="${g.id}">
                <h2 class="group-title">${esc(g.title)}</h2>
                <div class="tile-grid">${g.lists.map(tileFor).join('')}</div>
            </section>`).join('')}
        </div>

        ${wikiData[ANNUAL_EVENTS] ? `
        <section class="month-strip" aria-label="Happening this month and next">
            <div class="month-rows">
                ${months.map(({ m, events }) => `
                <div class="month-row">
                    <div class="month-label"><small>HAPPENING IN</small><strong>${MONTHS[m]}</strong></div>
                    <div class="month-items">
                        ${events.length ? events.map(e => { const d = e.rule && nextRuleDate(e.rule); const soon = d && d - Date.now() < 70 * 864e5; return `<a href="${e.link ? esc(e.link) : evHref(e)}"${e.link ? ' target="_blank" rel="noopener" class="ext"' : ''}>${esc(e.name)}${e.link ? ' ↗' : ''}${soon ? `<small class="md">${esc(shortDate(d))}</small>` : ''}</a>`; }).join('') : '<span class="month-none">Nothing on the calendar yet.</span>'}
                    </div>
                </div>`).join('')}
            </div>
            <a class="annual-btn" href="${catHref(ANNUAL_EVENTS)}">
                <span class="ab-emoji" aria-hidden="true">${emojiOf(ANNUAL_EVENTS)}</span>
                <span class="ab-name">Annual Events</span>
                <span class="ab-desc">The whole year, month by month →</span>
            </a>
        </section>` : ''}

        <div class="divider"></div>

        <div class="section-head">
            <h2 class="section-title">Generators <span class="hl">&amp; Tools</span></h2>
            <span class="scrawl">for when you can't decide</span>
        </div>
        <div class="tool-grid">
            <button type="button" class="tool-card" data-action="tool" data-tool="bracket" style="--i:0">
                <span class="tc-badge">SWEET 16</span>
                <span class="tc-emoji">🏆</span>
                <span class="tc-name">Bracket Maker</span>
                <span class="tc-desc">Pick 16 favorites from any list. Fight to the death. Save the carnage as an image.</span>
                <span class="tc-cta">START A BRACKET →</span>
            </button>
            <button type="button" class="tool-card" data-action="tool" data-tool="crawl" style="--i:1">
                <span class="tc-badge">MAPPED</span>
                <span class="tc-emoji">🍻</span>
                <span class="tc-name">Bar Crawl</span>
                <span class="tc-desc">Three bars, all within a 2-mile walk, plotted on a map. Actually walkable.</span>
                <span class="tc-cta">PLOT A ROUTE →</span>
            </button>
            <button type="button" class="tool-card" data-action="tool" data-tool="slot" style="--i:2">
                <span class="tc-badge">3D</span>
                <span class="tc-emoji">🎰</span>
                <span class="tc-name">Night Out Slot</span>
                <span class="tc-desc">Activity, dinner, late-night. Pull the lever and let the reels decide.</span>
                <span class="tc-cta">PULL THE LEVER →</span>
            </button>
            <button type="button" class="tool-card" data-action="tool" data-tool="bingo" style="--i:3">
                <span class="tc-badge">SAVES</span>
                <span class="tc-emoji">🃏</span>
                <span class="tc-name">Louisville Bingo</span>
                <span class="tc-desc">Only-in-Louisville moments. Your card remembers you. Five in a row wins.</span>
                <span class="tc-cta">GET A CARD →</span>
            </button>
            <button type="button" class="tool-card" data-action="tool" data-tool="walk" style="--i:4">
                <span class="tc-badge">ON FOOT</span>
                <span class="tc-emoji">🏛️</span>
                <span class="tc-name">History Walk</span>
                <span class="tc-desc">Four old landmarks and local oddities, one stroll under 2 miles, with the stories on the way.</span>
                <span class="tc-cta">TAKE A WALK →</span>
            </button>
        </div>

    </div>`;

}

// ---------------------------------------------------------------
// CATEGORY
// ---------------------------------------------------------------
export function renderCategory(key, focusIdx = null, { afterHero = false } = {}) {
    const data = wikiData[key];
    if (!data) return renderHome();
    if (state.currentCategory !== key) {
        state.filters = emptyFilters();
    }
    state.currentCategory = key;

    const n = countOf(key);
    const navKeys = orderedKeys.filter(k => !HIDDEN_LISTS.has(k) || k === key);
    const i = navKeys.indexOf(key);
    const prev = navKeys[(i - 1 + navKeys.length) % navKeys.length];
    const next = navKeys[(i + 1) % navKeys.length];

    let body = '';
    if (data.type === 'ranked') body = renderRanked(key, data);
    else if (data.type === 'alpha') body = renderAlpha(key, data);
    else if (data.type === 'events') body = renderEvents(key, data);
    else if (key === 'Louisville History Timeline') body = renderTimeline(key, data);
    else if (key === LOST) body = renderSplit(key, data);
    else body = renderSections(key, data, key === 'Neighborhoods' ? 'hood-grid' : '');
    if (data.callout) body = calloutHTML(data.callout) + body;
    if (key === 'Neighborhoods') body = hoodChips() + body;
    const subs = companionsOf(key);
    const parent = Object.keys(COMPANIONS).find(k => companionsOf(k).includes(key));
    const banner = (href, emoji, title, line) => `<a class="companion-banner" href="${href}"><span class="cb-emoji" aria-hidden="true">${emoji}</span><span><b>${esc(title)}</b><small>${esc(line)}</small></span></a>`;
    if (subs.length) body = `<div class="companion-row">${subs.map(s => banner(catHref(s), emojiOf(s), s, (dataNs.COMPANION_NOTES?.[s] || (n => `${n} entries →`))(countOf(s)))).join('')}</div>` + body;
    if (parent && wikiData[parent]) body = `<div class="companion-row">${banner(catHref(parent), emojiOf(parent), `Part of ${parent}`, `← Back to ${parent}`)}</div>` + body;

    content().innerHTML = `
    <div class="view cat-page">
        <nav class="crumbs" aria-label="Breadcrumb">
            <a class="back-btn" href="${href.home()}">← INDEX</a>
            <span class="crumb-trail">/ ${esc(key)}</span>
            <span class="crumb-actions">
                <button type="button" class="btn-map" data-action="pick-cat">🎲 Pick One</button>
                <button type="button" class="btn-map" data-action="share" title="Share a link to this list">🔗 Share</button>
                <button type="button" class="btn-map" data-action="submit" data-kind="new" data-list="${slugOf(key)}">＋ Suggest</button>
            </span>
        </nav>

        <header class="cat-hero">
            <div class="ch-emoji" aria-hidden="true">${emojiOf(key)}</div>
            <h2 class="cat-title">${esc(key)}</h2>
            <div class="cat-sub">
                <span class="stamp ink">${n} entries</span>
                <span class="stamp">${esc(typeLabel(data.type, key))}</span>
            </div>
        </header>
        <p class="cat-desc">${esc(data.description || '')}</p>

        ${withMap(key, body)}

        <nav class="pager" aria-label="More categories">
            <a class="prev" href="${catHref(prev)}"><small>← PREVIOUS</small><strong>${emojiOf(prev)} ${esc(prev)}</strong></a>
            <a class="home chip-btn" href="${href.home()}">⌂ index</a>
            <a class="next" href="${catHref(next)}"><small>NEXT →</small><strong>${esc(next)} ${emojiOf(next)}</strong></a>
        </nav>
    </div>`;

    mountMap(mapEntries(key));
    if (key === 'Louisville History Timeline') mountTimeline();
    if (focusIdx !== null) focusEntry(focusIdx, afterHero);
}

// Scroll to one entry and flash it. When arriving from home the hero is still shrinking; wait so we land in the right spot
export function focusEntry(id, afterHero = false) {
    setTimeout(() => {
        const el = id && document.getElementById(id);
        if (!el) return;
        el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
        el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
    }, afterHero && !prefersReducedMotion() ? 850 : 40);
}

// ---------------------------------------------------------------
// LIST + MAP: the map is a banner across the top that stays put while the list scrolls under it
// ---------------------------------------------------------------
const pinned = (item) => Array.isArray(item.ll) && !item.closed;
export function mapEntries(key) {
    if (NO_MAP.has(key) || !wikiData[key]) return [];
    return realItems(key).filter(pinned).map(item => ({ cat: key, item }));
}
export const mapBanner = () => {
    const hidden = store.get('lwMapHidden', matchMedia('(max-width: 700px)').matches);
    return `<aside class="map-banner ${hidden ? 'is-hidden' : ''}" aria-label="Map"><div id="listMap" class="map-frame"></div><div class="map-bar"><p class="map-status" id="mapStatus"></p><button type="button" class="map-hide" data-action="toggle-map" aria-expanded="${!hidden}">${hidden ? '🗺️ show map' : '▴ hide map'}</button></div></aside>`;
};
export function withMap(key, body, entries = mapEntries(key)) {
    if (!entries.length) return `<div class="cat-body">${body}</div>`;
    return `<div class="split has-map">${mapBanner()}<div class="cat-body split-list">${body}</div></div>`;
}
export function mountMap(entries) {
    const el = document.getElementById('listMap');
    if (el) mountListMap(el, entries);
}

// "Everything in Germantown" links: one gathered list per neighborhood
export function hoodChips(title = 'Everything in one neighborhood', skip = null) {
    const ids = hoodPresets(3).filter(id => id !== skip);
    if (!ids.length) return '';
    return `<nav class="hood-chips" aria-label="${esc(title)}"><span class="filter-label">${esc(title)}</span>${ids.map(id =>
        `<a class="filter-chip" href="${presetHref(id)}">${esc(PRESETS[id].hood)} <small>${presetCount(id)}</small></a>`).join('')}</nav>`;
}

function typeLabel(type, key) {
    if (key === 'Louisville History Timeline') return 'timeline';
    return { table: 'sortable table', ranked: 'ranked by age', alpha: 'a → z', events: 'calendar', custom: 'curated list' }[type] || 'list';
}

const freeTag = (item) => item.free ? '<span class="free-tag" title="Free to get in">FREE</span>' : '';

// Practical badges (patio, cash only, 24/7…), pooled from every list the place is on
function featureBadges(cat, item) {
    const p = practical(cat, item);
    const feats = featuresOf(p).map(f => `<span class="feat" title="${esc(f.label)}${f.partial ? ' (partial)' : ''}"><span aria-hidden="true">${f.icon}</span><span class="sr-only">${esc(f.label)}</span></span>`).join('');
    const hours = p.hours ? `<span class="hours-tag">${esc(p.hours)}</span>` : '';
    return feats || hours ? `<span class="feats">${hours}${feats}</span>` : '';
}

// "Also on: 🍺 Bars" links to the same place on other lists
function alsoChips(cat, item) {
    const others = alsoIn(cat, item.name);
    if (!others.length) return '';
    return `<span class="also">also on ${others.map(o => `<a href="${catHref(o.cat, o.idx)}">${emojiOf(o.cat)} ${esc(o.cat)}</a>`).join('')}</span>`;
}

// A then/now photo pair with a drag handle (Lost Louisville). Fields: then: { src, year, credit }, now: { src, credit }
function beforeAfter(item) {
    if (!item.then?.src || !item.now?.src) return '';
    const t = item.then, n = item.now;
    return `
    <figure class="ba" style="--pos:50%">
        <div class="ba-frame">
            <img class="ba-now" src="${esc(n.src)}" alt="${esc(item.name)} today" loading="lazy">
            <div class="ba-then"><img src="${esc(t.src)}" alt="${esc(item.name)}${t.year ? ' in ' + esc(t.year) : ''}" loading="lazy"></div>
            <span class="ba-label then">${esc(t.year || 'then')}</span><span class="ba-label now">now</span>
            <input type="range" class="ba-range" min="0" max="100" value="50" aria-label="Slide between then and now for ${esc(item.name)}">
        </div>
        <figcaption>${[t.credit && 'Then: ' + esc(t.credit), n.credit && 'Now: ' + esc(n.credit)].filter(Boolean).join(' · ')}</figcaption>
    </figure>`;
}

// The ▾ button that opens a row's details (only when there's something to open)
const moreBtn = (item, has) => has
    ? `<button type="button" class="more-btn" data-action="entry-more" aria-expanded="false" aria-label="Details for ${esc(item.name)}"><span aria-hidden="true">▾</span></button>`
    : '<span class="more-btn is-empty" aria-hidden="true"></span>';

// One list row: the name (a Google search for "<name> Louisville"), a few small tags, and a
// ▾ that drops down the note, then/now photos and "also on" links
export function entryHTML(cat, item, idx, { rank = null, extraClass = '', i = 0, lead = '', tail = '' } = {}) {
    const meta = [item.year ? `(${esc(item.year)})` : '', item.month ? `(${esc(item.month)})` : ''].join('');
    const details = [
        item.note ? `<p class="entry-note">${esc(item.note)}</p>` : '',
        item.address ? `<p class="entry-addr"><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.name + ', ' + item.address)}" target="_blank" rel="noopener">📍 ${esc(item.address)}</a></p>` : '',
        item.from && wikiData[item.from] ? `<p class="entry-note"><a href="${catHref(item.from)}">${emojiOf(item.from)} ${esc(item.from)} →</a></p>` : '',
        beforeAfter(item),
        tail,
        typeof idx === 'number' ? alsoChips(cat, item) : '',
    ].join('').trim();
    return `
    <li class="entry ${item.pinned ? 'is-pinned' : ''} ${extraClass}" id="${esc(item.id || '')}" data-id="${esc(item.id || '')}" data-cat="${esc(cat)}" data-name="${esc(item.name)}" style="--i:${Math.min(i, 40)}">
        <div class="entry-line">
            ${lead}
            <div class="entry-main">
                ${rank !== null ? `<span class="rank">#${rank}</span>` : ''}
                ${item.pinned ? '<span class="pin-tag" aria-hidden="true">📌</span>' : ''}<a class="entry-name" href="${item.pinned && item.url ? esc(item.url) : gSearch(item.name)}" target="_blank" rel="noopener" title="${item.pinned && item.url ? 'Open ' + esc(item.name) : `Search Google for ${esc(item.name)} Louisville`}">${esc(item.name)}${item.pinned && item.url ? ' ↗' : ''}</a>
                ${meta ? `<span class="entry-meta">${meta}</span>` : ''}${freeTag(item)}${featureBadges(cat, item)}
            </div>
            <div class="entry-actions">${moreBtn(item, !!details)}</div>
        </div>
        ${details ? `<div class="entry-more" hidden>${details}</div>` : ''}
    </li>`;
}

// Open or close a row's drop-down
export function toggleEntry(li, open = null) {
    const more = li?.querySelector(':scope > .entry-more');
    const btn = li?.querySelector(':scope > .entry-line .more-btn');
    if (!more || !btn) return;
    const on = open ?? more.hidden;
    more.hidden = !on;
    li.classList.toggle('open', on);
    btn.setAttribute('aria-expanded', on);
}

function renderSections(key, data, extraGridClass) {
    let html = `<ul class="entries ${extraGridClass}">`;
    let i = 0;
    data.items.forEach((item, idx) => {
        if (item.header) { html += `<li class="entry-header"><h3>${esc(item.header)}</h3></li>`; return; }
        if (!item.name) return;
        html += entryHTML(key, item, idx, { i: i++ });
    });
    return html + '</ul>';
}

// Two lists side by side, one per section (Lost Louisville: the greats | the recent losses)
function renderSplit(key, data) {
    const groups = [];
    data.items.forEach((item, idx) => {
        if (item.header) { groups.push({ header: item.header, rows: [] }); return; }
        if (!item.name) return;
        if (!groups.length) groups.push({ header: '', rows: [] });
        groups[groups.length - 1].rows.push({ item, idx });
    });
    let i = 0;
    return `<div class="split-lists">${groups.filter(g => g.rows.length).map(g => `
        <section class="split-col">
            ${g.header ? `<h3 class="split-title">${esc(g.header)} <small>${g.rows.length}</small></h3>` : ''}
            <ul class="entries">${g.rows.map(r => entryHTML(key, r.item, r.idx, { i: i++ })).join('')}</ul>
        </section>`).join('')}</div>`;
}

// A big link at the top of a list (the Fish Frynder on Church Picnics & Fish Fries)
function calloutHTML(c) {
    return `<a class="list-callout" href="${esc(c.url)}" target="_blank" rel="noopener">
        <span class="lc-emoji" aria-hidden="true">${esc(c.emoji || '👉')}</span>
        <span class="lc-text"><b>${esc(c.title)}</b><small>${esc(c.text || '')}</small></span>
        <span class="lc-go">${esc(c.label || 'Open')} ↗</span>
    </a>`;
}

function renderAlpha(key, data) {
    const items = data.items.map((item, idx) => ({ item, idx })).filter(x => x.item.name && !x.item.header)
        .sort((a, b) => a.item.name.localeCompare(b.item.name));
    const letterOf = (name) => { const c = name.replace(/^the\s+/i, '').charAt(0).toUpperCase(); return /[A-Z]/.test(c) ? c : '#'; };
    const groups = {};
    items.forEach(x => { (groups[letterOf(x.item.name)] ||= []).push(x); });
    const letters = Object.keys(groups).sort();
    const useBar = items.length > 14;

    let html = '';
    if (useBar) {
        html += `<nav class="alpha-bar" aria-label="Jump to letter">${'#ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(L =>
            groups[L] ? `<a href="#" data-action="jump" data-target="L-${L}">${L}</a>` : `<span>${L}</span>`).join('')}</nav>`;
    }
    // long lists get letter headers; short ones stay a tight grid with a letter tab on the first entry
    const useHeads = items.length > 40;
    html += '<ul class="entries">';
    let i = 0;
    letters.forEach(L => {
        if (useHeads) html += `<li class="letter-head" id="L-${L}">${L}</li>`;
        groups[L].forEach((x, j) => {
            let h = entryHTML(key, x.item, x.idx, { i: i++ });
            if (!useHeads && useBar && j === 0) h = h.replace('<li class="entry', `<li data-letter="${L}" class="entry`).replace('<div class="entry-main">', `<span class="letter-badge" id="L-${L}">${L}</span><div class="entry-main">`);
            html += h;
        });
    });
    return html + '</ul>';
}

function renderRanked(key, data) {
    const nowYear = new Date().getFullYear();
    const row = (item, idx, rank, i) => {
        const age = parseInt(item.year, 10) ? nowYear - parseInt(item.year, 10) : null;
        return entryHTML(key, { ...item, year: '' }, idx, {   // the year has its own column
            rank: rank || null, i,
            lead: `<div class="yr">${esc(item.year || '—')}</div>`,
            tail: age !== null ? `<span class="age">${age} years & counting</span>` : '',
        });
    };
    let html = '<ul class="entries single ranked">';
    let rank = 0;
    data.items.forEach((item, idx) => {
        if (item.header) { html += `<li class="entry-header"><h3>${esc(item.header)}</h3></li>`; return; }
        rank++;
        html += row(item, idx, rank, rank);
    });
    html += '</ul>';
    if (data.honorableMentions?.length) {
        html += `<div class="honorable"><ul class="entries single ranked">
            <li class="entry-header"><h3>Honorable Mentions</h3></li>
            ${data.honorableMentions.map((item, j) => row(item, `hm${j}`, null, j)).join('')}
        </ul></div>`;
    }
    return html;
}

function renderEvents(key, data) {
    const now = new Date().getMonth() + 1;
    const byMonth = {};
    data.items.forEach((item, idx) => {
        if (!item.name) return;
        (byMonth[eventMonth(item)] ||= []).push({ item, idx });
    });
    const months = Object.keys(byMonth).map(Number).sort((a, b) => a - b);
    return `<div class="months">${months.map(m => `
        <section class="month-card ${m === now ? 'now' : ''}">
            ${m === now ? '<span class="now-note">you are here ↓</span>' : ''}
            <h3>${MONTHS[m] || 'Sometime'} <small>${byMonth[m].length} EVENT${byMonth[m].length > 1 ? 'S' : ''}</small></h3>
            <ul>${byMonth[m].map(({ item, idx }) => `
                <li id="${esc(item.id || '')}" class="entry-lite">
                    <span class="ev-main">
                        <a href="${gSearch(item.name)}" target="_blank" rel="noopener">${esc(item.name)}</a>${freeTag(item)}
                        ${item.rule ? `<span class="ev-date" title="Next one">${esc(shortDate(nextRuleDate(item.rule)))}</span>` : ''}
                        ${item.when ? `<small class="ev-when">${esc(item.when)}</small>` : ''}
                    </span>
                </li>`).join('')}
            </ul>
        </section>`).join('')}
    </div>`;
}

function renderTimeline(key, data) {
    let html = '<ol class="timeline" data-reveal>';
    let side = 0;
    let i = 0;
    data.items.forEach((item, idx) => {
        if (item.header) { html += `<li class="tl-era"><span>${esc(item.header)}</span></li>`; side = 0; return; }
        const ph = item.photo;
        html += `
        <li class="tl-item ${side++ % 2 ? 'right' : 'left'}${ph?.src ? ' has-photo' : ''}" id="${esc(item.id || '')}" style="--i:${Math.min(i++, 40)}">
            <div class="tl-card">
                <div class="tl-year">${esc(item.name)}</div>
                ${ph?.src ? `<figure class="tl-photo">
                    <a href="${esc(ph.source || ph.src)}" target="_blank" rel="noopener" title="See the original and its license"><img src="${esc(ph.src)}" alt="${esc(ph.alt || '')}" loading="lazy" decoding="async"></a>
                    <figcaption>${esc(ph.alt || '')}${ph.credit ? ` · ${esc(ph.credit)}` : ''}${ph.license ? ` · ${esc(ph.license)}` : ''} · <a href="${esc(ph.source || ph.src)}" target="_blank" rel="noopener">source ↗</a></figcaption>
                </figure>` : ''}
                ${item.note ? `<p>${esc(item.note)}</p>` : ''}
            </div>
        </li>`;
    });
    return html + '</ol>';
}

// The timeline comes alive as you scroll: cards slide in from their side, photos develop,
// and the spine fills in behind you. Without IntersectionObserver (or with reduced motion) it's all just there.
let tlObserver = null;
let tlScroll = null;
function mountTimeline() {
    tlObserver?.disconnect();
    if (tlScroll) { window.removeEventListener('scroll', tlScroll); tlScroll = null; }
    const tl = document.querySelector('.timeline[data-reveal]');
    if (!tl || prefersReducedMotion() || !('IntersectionObserver' in window)) return;
    tl.classList.add('reveal-on');
    tlObserver = new IntersectionObserver((hits) => hits.forEach(h => {
        if (!h.isIntersecting) return;
        h.target.classList.add('in');
        tlObserver.unobserve(h.target);
    }), { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
    tl.querySelectorAll('.tl-item, .tl-era').forEach(el => tlObserver.observe(el));
    let ticking = false;
    tlScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            ticking = false;
            if (!tl.isConnected) { window.removeEventListener('scroll', tlScroll); tlScroll = null; return; }
            const r = tl.getBoundingClientRect();
            const p = Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / r.height));
            tl.style.setProperty('--tl-progress', p.toFixed(4));
            // A fast scroll or a jump can skip past items without the observer firing.
            tl.querySelectorAll('.tl-item:not(.in), .tl-era:not(.in)').forEach(el => {
                if (el.getBoundingClientRect().top < 0) { el.classList.add('in'); tlObserver.unobserve(el); }
            });
        });
    };
    window.addEventListener('scroll', tlScroll, { passive: true });
    tlScroll();
}

// ---------------------------------------------------------------
// GATHERED LISTS  (#/p/<id>) — entries pulled from across the wiki
// ---------------------------------------------------------------
export function renderPreset(id, focusId = null) {
    const p = PRESETS[id];
    if (!p) return renderHome();
    state.currentCategory = '';
    const sections = presetSections(id);
    const n = sections.reduce((s, x) => s + x.entries.length, 0);
    let i = 0;
    const list = sections.map(s => `
        <li class="entry-header"><h3><a href="${catHref(s.cat)}">${emojiOf(s.cat)} ${esc(s.header)} →</a></h3></li>
        ${s.entries.map(e => entryHTML(e.cat, e.item, e.idx, { i: i++ })).join('')}`).join('');

    content().innerHTML = `
    <div class="view cat-page">
        <nav class="crumbs" aria-label="Breadcrumb">
            <a class="back-btn" href="${href.home()}">← INDEX</a>
            <span class="crumb-trail">/ ${esc(p.title)}</span>
            <span class="crumb-actions">
                <button type="button" class="btn-map" data-action="share" title="Share a link to this list">🔗 Share</button>
            </span>
        </nav>

        <header class="cat-hero">
            <div class="ch-emoji" aria-hidden="true">${p.emoji}</div>
            <h2 class="cat-title">${esc(p.title)}</h2>
            <div class="cat-sub">
                <span class="stamp ink">${n} entries</span>
                <span class="stamp">from ${sections.length} lists</span>
                ${p.season ? `<span class="stamp updated">${p.season(new Date()) ? 'in season now' : 'seasonal'}</span>` : ''}
            </div>
        </header>
        <p class="cat-desc">${esc(p.desc)}</p>
        ${p.hood ? hoodChips('Other neighborhoods') : ''}

        ${withMap(null, `<ul class="entries">${list}</ul>`, presetMapEntries(sections))}
    </div>`;
    mountMap(presetMapEntries(sections));
    if (focusId) focusEntry(focusId);
}
const presetMapEntries = (sections) => sections.flatMap(s => NO_MAP.has(s.cat) ? [] : s.entries.filter(e => pinned(e.item)).map(e => ({ cat: e.cat, item: e.item })));

const emptyFilters = () => ({ cuisine: [], price: [], area: [], feature: [], text: '' });

// The Dining database lives in dining.js; it tells us what its filters leave, for "Pick for me"
let diningPool = null;
export function setDiningPool(fn) { diningPool = fn; }


// ---------------------------------------------------------------
// SURPRISE / PICK
// ---------------------------------------------------------------
let lastPickSource = null;

export function surprisePick(cat = null) {
    lastPickSource = cat;
    let entry;
    if (cat === 'Dining Directory') {
        const pool = diningPool?.() || [];
        const item = pool.length ? rand(pool) : rand(realItems(cat));
        entry = { cat, idx: wikiData[cat].items.indexOf(item), item };
    } else if (cat) {
        const items = wikiData[cat].items.map((item, idx) => ({ item, idx })).filter(x => x.item.name && !x.item.header);
        const pick = rand(items);
        entry = { cat, idx: pick.idx, item: pick.item };
    } else {
        entry = randomEntry();
    }
    const { item } = entry;
    const sub = item.note || item.dish || [item.cuisine, item.location].filter(Boolean).join(' · ') || (item.year ? `Est. ${item.year}` : '') || (item.month ? `Every ${item.month}` : '');
    document.getElementById('pickBody').innerHTML = `
        <div class="pick-emoji">${emojiOf(entry.cat)}</div>
        <div class="pick-cat">${esc(entry.cat)}</div>
        <div class="pick-name">${esc(item.name)}</div>
        ${sub ? `<div class="pick-note">${esc(sub)}</div>` : ''}
        <div class="pick-links">
            <a class="btn-map" href="${gSearch(item.name)}" target="_blank" rel="noopener">Google it</a>
            ${entry.cat !== 'Louisville History Timeline' ? `<a class="btn-map" href="${catHref(entry.cat, entry.idx)}" data-close>Find in wiki →</a>` : ''}
        </div>`;
    sfx.pop();
    openModal('pickModal');
}

export function pickAgain() { surprisePick(lastPickSource); }


export { catHref, $ };
