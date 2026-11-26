// --- js/ui.js ---
// The pages: home, a list, a gathered list, the index of every list.
// (Dining, neighborhoods, Decide, Near me and Play have their own modules.)
import { LOST, wikiData, orderedKeys, ANNUAL_EVENTS, NO_MAP, MONTHS, slugOf, keyOfSlug, emojiOf, colorsOf, realItems, countOf, totalCount, hoodOf, prettyDate, nextRuleDate, shortDate, activeSeasons, hoodPresets, eventMonth, PRESETS, presetSections, presetCount, AREAS, categoryKeys, FEATURES, practical } from './data.js';
import { state, isBeen, toggleBeen, beenCount } from './state.js';
import { escapeHtml as esc, prefersReducedMotion, slugify } from './utils.js';
import { foundCount, SECRETS } from './secrets.js';
import { sfx } from './audio.js';
import { href } from './router.js';
import { rowHTML, toggleRow, takeOf, placeOf, entryHref, findById } from './entries.js';
import { mountListMap } from './listmap.js';
import { DISH_CATEGORIES } from './dishes.js';

export const content = () => document.getElementById('content-area');

// ---------------------------------------------------------------
// THEME (day / night). Night is also nightlife mode: the home page leads with what's open late.
// ---------------------------------------------------------------
export function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}
export function setTheme(theme, persist = true) {
    document.documentElement.setAttribute('data-theme', theme);
    if (persist) { try { localStorage.setItem('wikiTheme', theme); } catch (e) { /* private mode */ } }
    const icon = document.getElementById('themeToggleBtn');
    if (icon) icon.textContent = theme === 'light' ? '🌙' : '☀️';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#080b16' : '#141414';
    window.dispatchEvent(new CustomEvent('wiki:theme', { detail: theme }));
}
export function toggleTheme() { setTheme(currentTheme() === 'light' ? 'dark' : 'light'); }
export function initTheme() { setTheme(currentTheme(), false); }

// ---------------------------------------------------------------
// SHARED BITS
// ---------------------------------------------------------------
// Breadcrumbs: [[label, href], …, [current]]
export function crumbs(trail) {
    return `<nav class="crumbs" aria-label="Breadcrumb"><ol>${[['Home', href.home()], ...trail].map(([label, h], i, a) =>
        i === a.length - 1 ? `<li aria-current="page">${esc(label)}</li>` : `<li><a href="${h}">${esc(label)}</a></li>`).join('')}</ol></nav>`;
}

// The riso-printed page header: two inks, a little off register, halftone behind
export function risoHead({ emoji, title, kicker = '', desc = '', colors = ['#e5484d', '#0078bf'], actions = '' }) {
    return `
    <header class="riso" style="--ink1:${colors[0]};--ink2:${colors[1]}">
        <div class="riso-art" aria-hidden="true"><span class="riso-e e1">${emoji}</span><span class="riso-e e2">${emoji}</span><i class="riso-dots"></i></div>
        <div class="riso-text">
            ${kicker ? `<p class="kicker">${kicker}</p>` : ''}
            <h1 class="riso-title" data-text="${esc(title)}">${esc(title)}</h1>
            ${desc ? `<p class="riso-desc">${esc(desc)}</p>` : ''}
            ${actions ? `<div class="page-actions">${actions}</div>` : ''}
        </div>
    </header>`;
}

const listActions = (slug, { map = false, kind = 'list' } = {}) => `
    <a class="chip" href="${href.page('decide')}?from=${encodeURIComponent(slug)}">🎲 Pick one for me</a>
    ${map ? `<button type="button" class="chip only-narrow" data-action="toggle-map">🗺️ Map</button>` : ''}
    <button type="button" class="chip" data-action="poster" data-kind="${kind}" data-slug="${esc(slug)}">🖨️ Poster</button>
    <button type="button" class="chip" data-action="share">🔗 Share</button>
    <button type="button" class="chip" data-action="submit" data-kind="new" data-list="${esc(slug)}">＋ Suggest a place</button>`;

// Day-seeded randomness: the same picks all day, new ones tomorrow
function seeded(seedStr) {
    let h = 2166136261;
    for (const c of seedStr) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    let a = h >>> 0;
    return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
let shuffleN = 0;

// Entries from some lists (optionally some sections), open ones only: [{ cat, item }]
function pool(cats, okSection = () => true) {
    const out = [];
    for (const cat of cats) {
        let sec = '';
        for (const item of wikiData[cat]?.items || []) {
            if (item.header) { sec = item.header; continue; }
            if (item.name && !item.closed && okSection(sec, item)) out.push({ cat, item });
        }
    }
    return out;
}
const pickFrom = (arr, rnd, n = 1) => { const a = [...arr], out = []; while (a.length && out.length < n) out.push(a.splice(Math.floor(rnd() * a.length), 1)[0]); return out; };

function pickCard(label, p) {
    if (!p) return '';
    const { cat, item } = p;
    return `
    <a class="pick" href="${entryHref(cat, item)}" style="--ink1:${colorsOf(cat)[0]};--ink2:${colorsOf(cat)[1]}">
        <span class="pick-label">${esc(label)}</span>
        <span class="pick-emoji" aria-hidden="true">${emojiOf(cat)}</span>
        <span class="pick-name">${esc(item.name)}</span>
        <span class="pick-take">${esc(takeOf(cat, item))}</span>
        <span class="pick-where">${esc(placeOf(item))}</span>
    </a>`;
}

// ---------------------------------------------------------------
// HOME — one box, today, three picks; then this week, this season, the directory
// ---------------------------------------------------------------
export function renderHome() {
    state.currentCategory = '';
    const night = currentTheme() === 'dark';
    const now = new Date();
    const hour = now.getHours();
    const rnd = seeded(today() + ':' + (night ? 'n' : 'd') + ':' + shuffleN);

    // three picks
    const eat = pickFrom(pool(['Dining Directory']), rnd)[0];
    const doIt = pickFrom(pool(night
        ? ['Music, Stage & Screen', 'Weird & Wonderful']
        : ['Attractions & Outings', 'Parks', 'Weird & Wonderful', 'Museums & Galleries', 'Active Louisville'], (s, i) => !/golf|bike shop/i.test(s) && i.name !== 'Pope Lick Trestle'), rnd)[0];
    const drink = pickFrom(hour < 11 && !night ? pool(['Coffee']) : pool(['Bars & Late Night', 'Breweries & Distilleries'], (s) => !/24\/7|food|diner/i.test(s)), rnd)[0];
    const late = night ? pickFrom(pool(categoryKeys).filter(p => p.item.late || p.item.hours === '24/7'), rnd, 6) : [];

    // this week and next: events with a computed date in the next 14 days
    const soon = realItems(ANNUAL_EVENTS).map(e => ({ e, d: e.rule && nextRuleDate(e.rule) })).filter(x => x.d && x.d - now < 14 * 864e5).sort((a, b) => a.d - b.d);
    const thisMonth = realItems(ANNUAL_EVENTS).filter(e => !e.rule && eventMonth(e) === now.getMonth() + 1);
    const seasons = activeSeasons();
    const dateLine = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    const evIdx = (e) => href.list(slugOf(ANNUAL_EVENTS), e.id);

    const todayBits = [
        soon[0] && `<a href="${evIdx(soon[0].e)}">${esc(soon[0].e.name)}</a> ${sameDay(soon[0].d, now) ? 'is today' : `is ${esc(shortDate(soon[0].d))}`}`,
        seasons[0] && `it's <a href="${href.list(seasons[0])}">${esc(PRESETS[seasons[0]].title)}</a> season`,
    ].filter(Boolean);

    const lists = orderedKeys.filter(k => !PRESETS[k]);
    const gathered = Object.keys(PRESETS).filter(id => PRESETS[id].grid);
    const hoods = hoodPresets(3);
    const dishTop = DISH_CATEGORIES.map(d => ({ ...d, n: realItems('Dining Directory').filter(i => i.dishCategory === d.name).length })).filter(d => d.n).sort((a, b) => b.n - a.n).slice(0, 10);

    const lateSection = late.length ? `
        <section class="band late-band" aria-labelledby="lateH">
            <h2 id="lateH" class="band-title">Open late tonight</h2>
            <ul class="rows compact">${late.map((p, i) => rowHTML(p.cat, p.item, { i, showList: true })).join('')}</ul>
            <a class="more" href="${href.list(slugOf('Bars & Late Night'))}">Everything open late →</a>
        </section>` : '';

    content().innerHTML = `
    <div class="view home">
        <section class="ask" id="searchZone" aria-label="Search the wiki">
            <label class="searchbar">
                <span class="glass" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square"><circle cx="10" cy="10" r="7"/><path d="M15.5 15.5 22 22"/></svg></span>
                <input id="globalSearch" type="search" placeholder="Search ${Math.floor(totalCount / 100) * 100}+ places: hot chicken, patio, free, Germantown…" autocomplete="off" spellcheck="false"
                    role="combobox" aria-expanded="false" aria-controls="searchResults" aria-label="Search the wiki">
                <span class="kbd" aria-hidden="true">/</span>
            </label>
            <div id="searchResults" class="search-results" role="listbox" hidden></div>
            <p class="today"><span class="today-date">${esc(dateLine)}</span>${todayBits.length ? ` · ${todayBits.join(' · ')}` : ''}</p>
        </section>

        ${night ? lateSection : ''}

        <section class="band" aria-labelledby="picksH">
            <div class="band-head"><h2 id="picksH" class="band-title">${night ? 'Tonight' : 'Today'}, three ideas</h2><button type="button" class="chip" data-action="reshuffle">↻ others</button></div>
            <div class="picks">
                ${pickCard('Eat', eat)}
                ${pickCard(night ? 'Go out' : 'Do', doIt)}
                ${pickCard(hour < 11 && !night ? 'Coffee' : 'Drink', drink)}
            </div>
            <a class="more" href="${href.page('decide')}">Can't decide? Let the lever pick →</a>
        </section>

        <section class="band" aria-labelledby="soonH">
            <h2 id="soonH" class="band-title">Coming up</h2>
            ${soon.length || thisMonth.length ? `<ul class="soon">
                ${soon.map(({ e, d }) => `<li><a href="${evIdx(e)}"><time>${esc(shortDate(d))}</time><b>${esc(e.name)}</b>${e.free ? ' <span class="badge free">FREE</span>' : ''}</a></li>`).join('')}
                ${thisMonth.map(e => `<li><a href="${evIdx(e)}"><time>${esc(MONTHS[now.getMonth() + 1])}</time><b>${esc(e.name)}</b>${e.free ? ' <span class="badge free">FREE</span>' : ''}</a></li>`).join('')}
            </ul>` : `<p class="muted">Quiet couple of weeks. <a href="${href.list(slugOf(ANNUAL_EVENTS))}">See the whole year →</a></p>`}
            ${seasons.length ? `<div class="seasons">${seasons.map(id => `<a class="season" href="${href.list(id)}" style="--ink1:${PRESETS[id].colors[0]};--ink2:${PRESETS[id].colors[1]}"><span aria-hidden="true">${PRESETS[id].emoji}</span><span><small>IN SEASON</small><b>${esc(PRESETS[id].title)}</b><small>${presetCount(id)} spots →</small></span></a>`).join('')}</div>` : ''}
            <a class="more" href="${href.list(slugOf(ANNUAL_EVENTS))}">The whole year, month by month →</a>
        </section>

        ${night ? '' : lateSection}

        <section class="band" aria-labelledby="dirH">
            <h2 id="dirH" class="band-title">The directory</h2>
            <a class="db-banner" href="${href.list(slugOf('Dining Directory'))}" style="--ink1:${colorsOf('Dining Directory')[0]};--ink2:${colorsOf('Dining Directory')[1]}">
                <span class="db-kicker">THE DINING DATABASE · ${countOf('Dining Directory')} RESTAURANTS</span>
                <span class="db-title">What are you hungry for?</span>
                <span class="db-dishes">${dishTop.map(d => `<span><span aria-hidden="true">${d.emoji}</span> ${esc(d.name)}</span>`).join('')}</span>
                <span class="db-cta">Filter, sort and compare →</span>
            </a>
            ${indexHTML(lists, gathered, hoods)}
        </section>
    </div>`;
}

const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export function reshuffle() { shuffleN++; renderHome(); window.dispatchEvent(new Event('wiki:rendered')); }

// The A–Z index, like the back of a book
function indexHTML(lists, gathered, hoods) {
    const letterOf = (t) => t.replace(/^the\s+/i, '').charAt(0).toUpperCase();
    const all = [
        ...lists.map(k => ({ t: k, h: href.list(slugOf(k)), n: countOf(k), e: emojiOf(k), c: colorsOf(k)[0] })),
        ...gathered.map(id => ({ t: PRESETS[id].title, h: href.list(id), n: presetCount(id), e: PRESETS[id].emoji, c: PRESETS[id].colors[0], g: true })),
    ].sort((a, b) => a.t.replace(/^the\s+/i, '').localeCompare(b.t.replace(/^the\s+/i, '')));
    let last = '';
    return `
    <div class="index">
        <ol class="index-list">
            ${all.map(x => { const L = letterOf(x.t); const head = L !== last ? (last = L, `<li class="index-letter" aria-hidden="true">${L}</li>`) : ''; return `${head}<li><a href="${x.h}" style="--ink1:${x.c}"><span class="ix-e" aria-hidden="true">${x.e}</span><span class="ix-t">${esc(x.t)}</span><span class="ix-dots" aria-hidden="true"></span><span class="ix-n">${x.n}</span></a></li>`; }).join('')}
        </ol>
        <div class="index-hoods">
            <h3>By neighborhood</h3>
            <p>${hoods.map(id => `<a href="${href.hood(slugify(PRESETS[id].hood))}">${esc(PRESETS[id].hood)} <small>${presetCount(id)}</small></a>`).join('')}</p>
        </div>
    </div>`;
}

export function renderIndex() {
    state.currentCategory = '';
    const lists = orderedKeys.filter(k => !PRESETS[k]);
    const gathered = Object.keys(PRESETS).filter(id => PRESETS[id].grid || PRESETS[id].season);
    content().innerHTML = `
    <div class="view index-page">
        ${crumbs([['Every list']])}
        ${risoHead({ emoji: '⚜️', title: 'Every list', kicker: `${totalCount} entries · ${lists.length} lists · ${gathered.length} gathered lists`, desc: 'Everything on the wiki, A to Z. Gathered lists pull from every list by tag; neighborhoods pull by where things are.', colors: ['#141414', '#e5484d'] })}
        ${indexHTML(lists, gathered, hoodPresets(1))}
    </div>`;
}

// ---------------------------------------------------------------
// A LIST
// ---------------------------------------------------------------
export function renderList(key, entryId = null) {
    const data = wikiData[key];
    state.currentCategory = key;
    const slug = slugOf(key);
    const n = countOf(key);
    const been = beenCount(key, data.items);
    const isEvents = data.type === 'events';
    const isTimeline = key === 'Louisville History Timeline';
    const mappable = !NO_MAP.has(key) && key !== 'Day Trips' || key === 'Lost Louisville';

    // rows, grouped
    let i = 0, rank = 0, body = '';
    if (isEvents) {
        const byMonth = {};
        data.items.forEach(item => { if (item.name) (byMonth[eventMonth(item)] ||= []).push(item); });
        const nowM = new Date().getMonth() + 1;
        const months = Object.keys(byMonth).map(Number).sort((a, b) => ((a - nowM + 13) % 13) - ((b - nowM + 13) % 13));
        body = months.map(m => `<section class="group" data-group><h2 class="group-title" id="m-${m}">${MONTHS[m] || 'Sometime'}${m === nowM ? ' <small>this month</small>' : ''}</h2><ul class="rows">${byMonth[m].map(item => rowHTML(key, item, { i: i++ })).join('')}</ul></section>`).join('');
    } else {
        const groups = [];
        let cur = { title: '', items: [] };
        data.items.forEach(item => {
            if (item.header) { if (cur.items.length || cur.title) groups.push(cur); cur = { title: item.header, items: [] }; return; }
            if (item.name) cur.items.push(item);
        });
        groups.push(cur);
        if (data.honorableMentions?.length) groups.push({ title: 'Honorable Mentions', items: data.honorableMentions, hm: true });
        body = groups.filter(g => g.items.length).map(g => `
            <section class="group" data-group>
                ${g.title ? `<h2 class="group-title" id="s-${slugify(g.title)}">${esc(g.title)}</h2>` : ''}
                <ul class="rows ${isTimeline ? 'timeline' : ''} ${key === LOST ? 'museum' : ''}">${g.items.map(item => rowHTML(key, item, { i: i++, rank: data.type === 'ranked' && !g.hm ? ++rank : null })).join('')}</ul>
            </section>`).join('');
    }
    const sections = data.items.filter(x => x.header).map(x => x.header);
    const hoodsHere = [...new Set(realItems(key).map(hoodOf).filter(h => h && h !== 'Multiple Locations'))].sort((a, b) => AREAS.indexOf(a) - AREAS.indexOf(b));
    const tagsHere = FEATURES.filter(f => realItems(key).some(it => practical(key, it)[f.key]));
    const hasFree = realItems(key).some(it => it.free);

    content().innerHTML = `
    <div class="view list-page" style="--ink1:${colorsOf(key)[0]};--ink2:${colorsOf(key)[1]}">
        ${crumbs([['Lists', href.page('lists')], [key]])}
        ${risoHead({
            emoji: emojiOf(key), title: key, colors: colorsOf(key), desc: data.description,
            kicker: `${n} ${isEvents ? 'events' : 'entries'}${data.updated ? ` · updated ${esc(prettyDate(data.updated))}` : ''}${!isEvents && !isTimeline ? ` · <span id="beenLine">been to ${been}</span>` : ''}`,
            actions: listActions(slug, { map: mappable }) + (key === LOST ? `<button type="button" class="chip" data-action="submit" data-kind="memory">🕰️ Share a memory</button>` : ''),
        })}
        ${key === LOST ? `<p class="museum-sign">Admission free · Nothing here is open · Tap a placard for the story, and add yours</p>` : ''}
        ${key === 'Neighborhoods' ? hoodChips() : ''}
        <div class="list-tools" role="search">
            <input type="search" class="text-input" id="listFilter" placeholder="Filter ${esc(key)}…" aria-label="Filter this list" autocomplete="off">
            ${hoodsHere.length > 2 ? `<select id="hoodFilter" class="select" aria-label="Neighborhood"><option value="">Anywhere</option>${hoodsHere.map(h => `<option>${esc(h)}</option>`).join('')}</select>` : ''}
            ${hasFree ? `<button type="button" class="chip toggle" data-action="tagfilter" data-tag="free" aria-pressed="false">FREE</button>` : ''}
            ${tagsHere.map(f => `<button type="button" class="chip toggle" data-action="tagfilter" data-tag="${f.key}" aria-pressed="false"><span aria-hidden="true">${f.icon}</span> ${esc(f.label)}</button>`).join('')}
            ${sections.length > 2 ? `<nav class="jumps" aria-label="Sections">${sections.map(s => `<a href="#s-${slugify(s)}">${esc(s)}</a>`).join('')}</nav>` : ''}
        </div>
        <div class="split ${mappable ? 'has-map' : ''}">
            <div class="split-list">${body}<p class="empty-note" id="emptyNote" hidden>Nothing matches. Loosen up a little.</p></div>
            ${mappable ? `<aside class="split-map" aria-label="Map"><div id="listMap" class="map-frame"></div><p class="map-status" id="mapStatus"></p></aside>` : ''}
        </div>
        ${pager(key)}
    </div>`;

    if (mappable) mountListMap(document.getElementById('listMap'), realItems(key).map(item => ({ cat: key, item })));
    bindListFilter(key);
    if (entryId) focusEntry(entryId);
}

function pager(key) {
    const keys = orderedKeys;
    const i = keys.indexOf(key);
    const prev = keys[(i - 1 + keys.length) % keys.length], next = keys[(i + 1) % keys.length];
    return `<nav class="pager" aria-label="More lists">
        <a class="prev" href="${href.list(slugOf(prev))}"><small>← previous</small><b>${emojiOf(prev)} ${esc(prev)}</b></a>
        <a class="next" href="${href.list(slugOf(next))}"><small>next →</small><b>${esc(next)} ${emojiOf(next)}</b></a>
    </nav>`;
}

export function hoodChips(title = 'Everything in one neighborhood') {
    const ids = hoodPresets(3);
    return `<nav class="hood-chips" aria-label="${esc(title)}"><span class="label">${esc(title)}</span>${ids.map(id =>
        `<a class="chip" href="${href.hood(slugify(PRESETS[id].hood))}">${esc(PRESETS[id].hood)} <small>${presetCount(id)}</small></a>`).join('')}</nav>`;
}

// Text, neighborhood and tag filters on a list page: hide rows, empty groups and map pins
function bindListFilter(key) {
    const text = document.getElementById('listFilter');
    const hood = document.getElementById('hoodFilter');
    const apply = () => {
        const q = (text?.value || '').trim().toLowerCase();
        const h = hood?.value || '';
        const tags = [...document.querySelectorAll('[data-action="tagfilter"][aria-pressed="true"]')].map(b => b.dataset.tag);
        const shown = new Set();
        document.querySelectorAll('.split-list .row').forEach(row => {
            const item = findById(row.dataset.id).find(x => x.cat === row.dataset.cat)?.item || null;
            if (!item) return;
            const hay = [item.name, item.note, item.dish, item.cuisine, item.location, hoodOf(item), item.when, item.year].join(' ').toLowerCase();
            const p = practical(key, item);
            const ok = (!q || hay.includes(q)) && (!h || hoodOf(item) === h) && tags.every(t => t === 'free' ? item.free : p[t]);
            row.hidden = !ok;
            if (ok) shown.add(item.id);
        });
        document.querySelectorAll('.split-list [data-group]').forEach(g => { g.hidden = !g.querySelector('.row:not([hidden])'); });
        document.getElementById('emptyNote').hidden = shown.size > 0;
        window.dispatchEvent(new CustomEvent('wiki:visible', { detail: shown }));
    };
    text?.addEventListener('input', apply);
    hood?.addEventListener('change', apply);
    document.querySelectorAll('[data-action="tagfilter"]').forEach(b => b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); apply(); }));
}

// Open one entry and bring it into view
export function focusEntry(id) {
    const row = document.getElementById(id);
    if (!row || !row.classList.contains('row')) return;
    toggleRow(row, true);
    setTimeout(() => {
        row.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
        row.classList.add('flash');
        setTimeout(() => row.classList.remove('flash'), 1600);
    }, 60);
}

// ---------------------------------------------------------------
// A GATHERED LIST (Free Louisville, Rainy Day, Derby Season…)
// ---------------------------------------------------------------
export function renderPreset(id, entryId = null) {
    const p = PRESETS[id];
    state.currentCategory = '';
    const sections = presetSections(id);
    const n = sections.reduce((s, x) => s + x.entries.length, 0);
    let i = 0;
    const body = sections.map(s => `
        <section class="group" data-group>
            <h2 class="group-title"><a href="${href.list(slugOf(s.cat))}">${emojiOf(s.cat)} ${esc(s.header)}</a></h2>
            <ul class="rows">${s.entries.map(e => rowHTML(e.cat, e.item, { i: i++ })).join('')}</ul>
        </section>`).join('');
    const inSeason = p.season?.(new Date());
    content().innerHTML = `
    <div class="view list-page" style="--ink1:${p.colors[0]};--ink2:${p.colors[1]}">
        ${crumbs([['Lists', href.page('lists')], [p.title]])}
        ${risoHead({ emoji: p.emoji, title: p.title, colors: p.colors, desc: p.desc, kicker: `${n} entries from ${sections.length} lists${p.season ? ` · ${inSeason ? 'in season now' : 'seasonal'}` : ''}`, actions: listActions(id, { map: true, kind: 'gathered' }) })}
        <div class="list-tools" role="search">
            <input type="search" class="text-input" id="listFilter" placeholder="Filter ${esc(p.title)}…" aria-label="Filter this list" autocomplete="off">
        </div>
        <div class="split has-map">
            <div class="split-list">${body || '<p class="muted">Nothing here yet. Know a place? Suggest it.</p>'}<p class="empty-note" id="emptyNote" hidden>Nothing matches.</p></div>
            <aside class="split-map" aria-label="Map"><div id="listMap" class="map-frame"></div><p class="map-status" id="mapStatus"></p></aside>
        </div>
    </div>`;
    mountListMap(document.getElementById('listMap'), sections.flatMap(s => s.entries.map(e => ({ cat: e.cat, item: e.item }))));
    bindListFilter('');
    if (entryId) focusEntry(entryId);
}

// ---------------------------------------------------------------
// BEEN THERE
// ---------------------------------------------------------------
export function onBeenClick(btn) {
    const row = btn.closest('.row');
    if (!row) return;
    const { cat, name } = row.dataset;
    const on = toggleBeen(cat, name);
    document.querySelectorAll(`.row[data-cat="${CSS.escape(cat)}"][data-name="${CSS.escape(name)}"]`).forEach(r => {
        r.classList.toggle('is-been', on);
        r.querySelector('.been-btn')?.setAttribute('aria-pressed', on);
    });
    if (on) { row.classList.remove('just-stamped'); void row.offsetWidth; row.classList.add('just-stamped'); sfx.stamp(); }
    const line = document.getElementById('beenLine');
    if (line && wikiData[cat]) line.textContent = `been to ${beenCount(cat, wikiData[cat].items)}`;
}

export { keyOfSlug, foundCount, SECRETS };
