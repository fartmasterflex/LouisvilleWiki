// --- js/entries.js ---
// One entry, everywhere it shows up. A row says three things (name, the local
// take, the neighborhood); tap it for everything else.
import { wikiData, slugOf, emojiOf, hoodOf, practical, featuresOf, alsoIn, linkKind, LINK_LABEL, nextRuleDate, shortDate, prettyDate, areaOf, AREAS } from './data.js';
import { isBeen } from './state.js';
import { escapeHtml as esc, gSearch, slugify } from './utils.js';
import { href } from './router.js';
import { dishEmoji } from './dishes.js';

// ---------------------------------------------------------------
// Distances
// ---------------------------------------------------------------
export function miles(a, b) {
    const R = 3958.8, rad = Math.PI / 180;
    const dLat = (b[0] - a[0]) * rad, dLng = (b[1] - a[1]) * rad;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
}
export const fmtMiles = (m) => m < .1 ? 'next door' : m < 10 ? `${m.toFixed(1)} mi` : `${Math.round(m)} mi`;

// Every place with a pin, once (its first list): [{ cat, item }]
let _places = null;
const NOT_PLACES = new Set(["Louisville History Timeline", "Eats & Lingo", "Neighborhoods", "Louisville Media", "Notable Annual Events", "Lost Louisville", "Day Trips"]);
export function allPlaces() {
    if (_places) return _places;
    const seen = new Set();
    _places = [];
    for (const [cat, L] of Object.entries(wikiData)) {
        if (NOT_PLACES.has(cat)) continue;
        for (const item of L.items) {
            if (!item.name || item.header || !item.ll || item.closed || seen.has(item.id)) continue;
            seen.add(item.id);
            _places.push({ cat, item });
        }
    }
    return _places;
}
export function nearest(ll, n = 5, skipId = null, within = 2.5) {
    return allPlaces().filter(p => p.item.id !== skipId).map(p => ({ ...p, d: miles(ll, p.item.ll) }))
        .filter(p => p.d <= within).sort((a, b) => a.d - b.d).slice(0, n);
}

// ---------------------------------------------------------------
// The three things
// ---------------------------------------------------------------
// First sentence only
export const firstSentence = (t) => (String(t || '').match(/^.*?(?<!\b(?:St|Ave|Dr|Mt|Rd|Jr|Sr|Co|vs|No|Ft|U\.S|e\.g|i\.e))[.!?](?=\s|$)/) || [t])[0].trim();

export function takeOf(cat, item) {
    if (cat === 'Dining Directory') return item.dish ? `Get the ${item.dish.replace(/^(the|a)\s+/i, '')}` : '';
    if (wikiData[cat]?.type === 'events') {
        const d = item.rule && nextRuleDate(item.rule);
        return [d && `Next: ${shortDate(d)}`, item.when].filter(Boolean).join(' · ');
    }
    if (cat === 'Louisville History Timeline') return item.note || '';
    return firstSentence(withoutPlace(item) || (item.dish ? `Known for ${item.dish}` : ''));
}

// Many notes open with where the place is ("Germantown. Drink wheel, jukebox…").
// The row already says where, so the take starts after it.
function withoutPlace(item) {
    let t = String(item.note || '').trim();
    const places = [hoodOf(item), item.location, areaOf(item.location)].filter(Boolean).map(p => p.toLowerCase());
    for (let n = 0; n < 2; n++) {
        const first = firstSentence(t);
        const bare = first.replace(/[.!?]$/, '').trim().toLowerCase();
        const placey = bare.length > 2 && (places.some(p => p === bare || p.includes(bare)) || AREAS.some(a => a.toLowerCase() === bare) || /^[a-z .'-]+,? (ky|in|indiana)$/.test(bare));
        if (!placey || first.length === t.length) break;
        t = t.slice(first.length).trim();
    }
    return t;
}

export function placeOf(item) {
    const h = hoodOf(item);
    if (h && h !== 'Multiple Locations') return h;
    if (h === 'Multiple Locations') return 'all over town';
    return item.location && !areaOf(item.location) && item.location.length < 28 ? item.location : '';
}

export const entryHref = (cat, item) => href.list(slugOf(cat), item.id);

// ---------------------------------------------------------------
// Badges and links
// ---------------------------------------------------------------
export function badges(cat, item, { text = false } = {}) {
    const p = practical(cat, item);
    const out = featuresOf(p).map(f => `<span class="badge" title="${esc(f.label)}${f.partial ? ' (partly)' : ''}"><span aria-hidden="true">${f.icon}</span>${text ? ` ${esc(f.label)}${f.partial ? ' (partly)' : ''}` : `<span class="sr-only">${esc(f.label)}</span>`}</span>`);
    if (item.free) out.unshift(`<span class="badge free" title="Free to get in">FREE</span>`);
    if (p.hours) out.unshift(`<span class="badge hours">${esc(p.hours)}</span>`);
    return out.join('');
}

const mapsLink = (item) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.address ? `${item.address}, Louisville KY` : item.ll ? item.ll.join(',') : `${item.name} Louisville KY`)}`;

export function links(item) {
    const out = [];
    if (item.url) out.push(`<a class="lnk" href="${esc(item.url)}" target="_blank" rel="noopener">${esc(LINK_LABEL[linkKind(item.url)])} ↗</a>`);
    out.push(`<a class="lnk" href="${gSearch(item.name)}" target="_blank" rel="noopener">Google ↗</a>`);
    if (item.ll || item.address) out.push(`<a class="lnk" href="${mapsLink(item)}" target="_blank" rel="noopener">Directions ↗</a>`);
    return out.join('');
}

// A then/now photo pair with a drag handle. then: { src, year, credit }, now: { src, credit }
export function beforeAfter(item) {
    const t = item.then, n = item.now;
    if (t?.src && !n?.src) return `<figure class="then-only"><img src="${esc(t.src)}" alt="${esc(item.name)}${t.year ? ' in ' + esc(t.year) : ''}" loading="lazy"><figcaption>${esc(t.year || '')}${t.credit ? ` · ${esc(t.credit)}` : ''}</figcaption></figure>`;
    if (!t?.src || !n?.src) return '';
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

// ---------------------------------------------------------------
// A row
// ---------------------------------------------------------------
export function rowHTML(cat, item, { rank = null, i = 0, showList = false, dist = null } = {}) {
    const been = isBeen(cat, item.name);
    const take = takeOf(cat, item);
    const where = placeOf(item);
    const id = item.id || slugify(item.name);
    const year = wikiData[cat]?.type === 'ranked' || cat === 'Lost Louisville' ? item.year : '';
    return `
    <li class="row ${been ? 'is-been' : ''} ${item.closed ? 'is-closed' : ''}" id="${esc(id)}" data-cat="${esc(cat)}" data-name="${esc(item.name)}" data-id="${esc(id)}" style="--i:${Math.min(i, 30)}">
        <button type="button" class="row-main" data-action="expand" aria-expanded="false" aria-controls="more-${esc(id)}">
            ${rank !== null ? `<span class="row-rank">${rank}</span>` : ''}
            ${year ? `<span class="row-year">${esc(year)}</span>` : ''}
            <span class="row-name">${esc(item.name)}</span>
            ${take ? `<span class="row-take">${esc(take)}</span>` : ''}
            <span class="row-where">${showList ? `<span aria-hidden="true">${emojiOf(cat)}</span> ` : ''}${esc(where)}${dist !== null ? ` · ${fmtMiles(dist)}` : ''}</span>
        </button>
        <button type="button" class="been-btn" data-action="been" aria-pressed="${been}" title="Been there" aria-label="Been to ${esc(item.name)}">✓</button>
        <div class="row-more" id="more-${esc(id)}" hidden></div>
    </li>`;
}

// What opens under a row
export function detailsHTML(cat, item) {
    const others = alsoIn(cat, item.name);
    const near = item.ll ? nearest(item.ll, 5, item.id, 1.5) : [];
    const listUpdated = wikiData[cat]?.updated;
    const facts = [
        item.dishCategory && `<span class="fact"><span aria-hidden="true">${dishEmoji(item.dishCategory)}</span> ${esc(item.dishCategory)}</span>`,
        item.cuisine && `<span class="fact">${esc(item.cuisine)}</span>`,
        item.price && `<span class="fact price">${esc(item.price)}</span>`,
        item.year && `<span class="fact">since ${esc(item.year)}</span>`,
        item.month && `<span class="fact">${esc(item.month)}</span>`,
        item.address && `<span class="fact">${esc(item.address)}</span>`,
    ].filter(Boolean).join('');
    const checked = item.checked ? `Checked ${esc(prettyDate(item.checked))}` : listUpdated ? `List updated ${esc(prettyDate(listUpdated))}` : '';
    const stale = !item.closed && (item.checked || listUpdated) && (Date.now() - new Date(item.checked || listUpdated)) > 270 * 864e5;
    return `
        ${item.note && takeOf(cat, item) !== item.note ? `<p class="more-note">${esc(item.note)}</p>` : ''}
        ${cat === 'Dining Directory' && item.note ? '' : ''}
        ${item.say ? `<p class="say">Say it: <b>${esc(item.say)}</b></p>` : ''}
        ${facts ? `<div class="facts">${facts}</div>` : ''}
        ${badges(cat, item, { text: true }) ? `<div class="badges">${badges(cat, item, { text: true })}</div>` : ''}
        ${item.tips?.length ? `<div class="tips"><b>Insider</b><ul>${item.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
        ${beforeAfter(item)}
        ${item.audio?.src ? `<figure class="audio"><audio controls preload="none" src="${esc(item.audio.src)}"></audio><figcaption>${esc(item.audio.credit || 'Oral history')}</figcaption></figure>` : ''}
        ${item.memories?.length ? `<div class="memories"><b>Remembered</b>${item.memories.map(m => `<blockquote>${esc(m.text)}${m.by ? `<cite>${esc(m.by)}</cite>` : ''}</blockquote>`).join('')}</div>` : ''}
        ${item.from && wikiData[item.from] ? `<p class="more-also">It was on <a href="${href.list(slugOf(item.from))}">${emojiOf(item.from)} ${esc(item.from)}</a></p>` : ''}
        <div class="more-links">${links(item)}</div>
        ${others.length ? `<p class="more-also">Also on ${others.map(o => `<a href="${href.list(slugOf(o.cat), wikiData[o.cat].items[o.idx]?.id)}">${emojiOf(o.cat)} ${esc(o.cat)}</a>`).join('')}</p>` : ''}
        ${near.length ? `<div class="nearby"><b>Nearby</b>${near.map(n => `<a href="${entryHref(n.cat, n.item)}"><span aria-hidden="true">${emojiOf(n.cat)}</span> ${esc(n.item.name)} <small>${fmtMiles(n.d)}</small></a>`).join('')}</div>` : ''}
        <div class="more-foot">
            <span class="checked ${stale ? 'stale' : ''}">${checked}</span>
            ${item.closed ? '' : `<button type="button" class="chip" data-action="submit" data-kind="open" data-entry="${esc(item.name)}">${stale ? 'Still open? Tell us' : 'Closed? Tell us'}</button>`}
            <button type="button" class="chip" data-action="submit" data-kind="${cat === 'Lost Louisville' ? 'memory' : 'tip'}" data-entry="${esc(item.name)}">${cat === 'Lost Louisville' ? 'Share a memory' : 'Add a tip'}</button>
            <button type="button" class="chip" data-action="submit" data-kind="fix" data-entry="${esc(item.name)}">Fix something</button>
            <button type="button" class="chip" data-action="copy-link" data-href="${esc(entryHref(cat, item))}">Copy link</button>
        </div>`;
}

export function toggleRow(row, open = null) {
    const btn = row.querySelector('.row-main');
    const more = row.querySelector('.row-more');
    const willOpen = open ?? btn.getAttribute('aria-expanded') !== 'true';
    if (willOpen && !more.dataset.built) {
        const cat = row.dataset.cat;
        const item = findItem(cat, row.dataset.id, row.dataset.name);
        if (item) more.innerHTML = detailsHTML(cat, item);
        more.dataset.built = '1';
    }
    btn.setAttribute('aria-expanded', willOpen);
    more.hidden = !willOpen;
    row.classList.toggle('open', willOpen);
}

export function findItem(cat, id, name) {
    const L = wikiData[cat];
    if (!L) return null;
    return [...L.items, ...(L.honorableMentions || [])].find(i => (id && i.id === id) || (!id && i.name === name)) || null;
}

// Every entry with this id on any list: [{ cat, item }]
export function findById(id) {
    const out = [];
    for (const [cat, L] of Object.entries(wikiData)) for (const i of [...L.items, ...(L.honorableMentions || [])]) if (i.id === id) out.push({ cat, item: i });
    return out;
}

export { AREAS };
