// Reads the wiki's source data and turns it into the files the site loads.
//
//   data/lists/<slug>.json     one file per list: title, emoji, ink colors, description,
//                              how to sort it, and the order of its sections
//   data/entries/<slug>.json   one file per place, event, word or date. Its `tags` say
//                              which lists it is on (a list's slug) and what it's like
//                              (free, late, patio, dogs, kids, cash, accessible...).
//
// A list is everything tagged with its slug. Nothing else decides membership, so a
// place on three lists is one file, and renaming a list never orphans an entry.
import fs from 'fs';
export { DISH_CATEGORIES } from '../../js/dishes.js';

export const ROOT = new URL('../../', import.meta.url);
const LISTS_DIR = new URL('data/lists/', ROOT);
const ENTRIES_DIR = new URL('data/entries/', ROOT);

// Tags that describe an entry rather than put it on a list. The first six become the
// practical badges (and Dining "Extras" filters); the rest feed the gathered lists.
export const ATTRIBUTE_TAGS = {
    free: 'Free to get in', patio: 'Patio', dogs: 'Dog friendly', kids: 'Kid friendly', cash: 'Cash only', late: 'Open late',
    accessible: 'Wheelchair accessible', 'accessible-partial': 'Partly wheelchair accessible',
    indoor: 'Indoors (good on a rainy day)', sober: 'Fun without drinking', 'cheap-date': 'Cheap date', 'open-mondays': 'Open on Mondays',
    bourbon: 'Bourbon', guests: 'Take out-of-town guests', derby: 'Derby season', spooky: 'Spooky', winter: 'Winter', lent: 'Lenten fish fry', picnics: 'Parish picnic',
};
const BOOL_ATTRS = ['free', 'patio', 'dogs', 'kids', 'cash', 'late'];
// Fields that only matter to the source files, not to the page
const SOURCE_ONLY = new Set(['tags', 'sections', 'aka', 'notes', 'order', 'coords', 'coordsSource', 'area']);

export const readJson = (u) => JSON.parse(fs.readFileSync(u, 'utf8'));

export function loadSource() {
    const lists = {};
    for (const f of fs.readdirSync(LISTS_DIR).filter(f => f.endsWith('.json')).sort()) lists[f.slice(0, -5)] = readJson(new URL(f, LISTS_DIR));
    const entries = {};
    for (const f of fs.readdirSync(ENTRIES_DIR).filter(f => f.endsWith('.json')).sort()) entries[f.slice(0, -5)] = readJson(new URL(f, ENTRIES_DIR));
    return { lists, entries };
}

// "1850s" → 1850, "c. 1790" → 1790
const yearNum = (y) => { const m = String(y || '').match(/\d{3,4}/); return m ? +m[0] : 99999; };
const sortName = (n) => String(n).toLowerCase().replace(/^the\s+/, '').replace(/^["'“]+/, '');

// One list's entries, grouped into its sections in order: [{ section, items: [{ id, e }] }]
export function listGroups(lists, entries, slug) {
    const L = lists[slug];
    const members = Object.entries(entries).filter(([, e]) => e.tags?.includes(slug)).map(([id, e]) => ({ id, e }));
    const sections = [...(L.sections || [])];
    const groups = new Map([['', []], ...sections.map(s => [s, []])]);
    for (const m of members) {
        // a place can sit in two sections of one list (a bike shop that's also a trailhead)
        for (const s of [].concat(m.e.sections?.[slug] || '')) {
            if (!groups.has(s)) groups.set(s, []);
            groups.get(s).push(m);
        }
    }
    const nameOf = (m) => m.e.aka?.[slug] || m.e.name;
    const cmp = L.sort === 'year' ? (a, b) => yearNum(a.e.year) - yearNum(b.e.year) || sortName(nameOf(a)).localeCompare(sortName(nameOf(b)))
        : L.sort === 'order' ? (a, b) => (a.e.order?.[slug] ?? 1e9) - (b.e.order?.[slug] ?? 1e9) || nameOf(a).localeCompare(nameOf(b))
        : (a, b) => sortName(nameOf(a)).localeCompare(sortName(nameOf(b)));
    return [...groups].map(([section, items]) => ({ section, items: items.sort(cmp) })).filter(g => g.items.length);
}

// An entry as one list shows it (the shape library_data.js has always had)
export function itemFor(slug, id, e, hood) {
    const item = { name: e.aka?.[slug] || e.name, id };
    if (Array.isArray(e.coords)) item.ll = e.coords;
    if (hood) item.hood = hood;
    for (const [k, v] of Object.entries(e)) if (!SOURCE_ONLY.has(k) && k !== 'name') item[k] = v;
    // Dining's location is always a neighborhood; other lists may say more ("Fern Creek, at the club")
    if (slug === 'dining-directory' ? e.area : e.location === undefined && e.area) item.location = e.area;
    else if (e.location !== undefined) item.location = e.location;
    const note = e.notes?.[slug] ?? e.note;
    if (note !== undefined) item.note = note; else delete item.note;
    for (const t of e.tags || []) {
        if (BOOL_ATTRS.includes(t)) item[t] = true;
        if (t === 'accessible') item.accessible = true;
        if (t === 'accessible-partial') item.accessible = 'partial';
    }
    const extra = (e.tags || []).filter(t => ATTRIBUTE_TAGS[t] && !BOOL_ATTRS.includes(t) && !t.startsWith('accessible'));
    if (extra.length) item.tags = extra;
    return item;
}

// The neighborhood an entry without one is probably in: whatever most of the nearest
// restaurants (which all name theirs) say, if they're close enough to count.
const milesBetween = (a, b) => {
    const R = 3958.8, rad = Math.PI / 180, dLat = (b[0] - a[0]) * rad, dLng = (b[1] - a[1]) * rad;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
};
export function guessHoods(entries) {
    const ref = Object.values(entries).filter(e => e.area && e.area !== 'Multiple Locations' && Array.isArray(e.coords));
    const out = {};
    for (const [id, e] of Object.entries(entries)) {
        if (e.area || !Array.isArray(e.coords)) continue;
        const near = ref.map(r => ({ a: r.area, d: milesBetween(e.coords, r.coords) })).sort((x, y) => x.d - y.d).slice(0, 7).filter(x => x.d < 1.6);
        if (near.length < 2) continue;
        const votes = {};
        near.forEach(x => { votes[x.a] = (votes[x.a] || 0) + 1 / (x.d + .15); });
        out[id] = Object.entries(votes).sort((a, b) => b[1] - a[1])[0][0];
    }
    return out;
}

// { "List Title": { description, type, updated, items: [{ header } | item], honorableMentions? } }
export function compile({ lists, entries }) {
    const hoods = guessHoods(entries);
    const wikiData = {};
    const meta = {};
    const gathered = {};
    for (const [slug, L] of Object.entries(lists)) {
        // gathered lists (Free Louisville, Rainy Day…) are everything with their tag, from every list
        if (L.type === 'gathered') { gathered[slug] = { title: L.title, emoji: L.emoji, colors: L.colors, description: L.description, tag: L.tag, ...(L.season ? { season: L.season } : {}), ...(L.grid ? { grid: true } : {}) }; continue; }
        const items = [], hm = [];
        for (const g of listGroups(lists, entries, slug)) {
            if (g.section === 'Honorable Mentions') { g.items.forEach(({ id, e }) => hm.push(itemFor(slug, id, e, hoods[id]))); continue; }
            if (g.section) items.push({ header: g.section });
            g.items.forEach(({ id, e }) => items.push(itemFor(slug, id, e, hoods[id])));
        }
        wikiData[L.title] = { description: L.description, type: L.type, updated: L.updated, items };
        if (hm.length) wikiData[L.title].honorableMentions = hm;
        meta[L.title] = { slug, emoji: L.emoji, colors: L.colors, ...(L.parent ? { parent: L.parent } : {}), ...(L.intro ? { intro: L.intro } : {}), ...(L.hidden ? { hidden: true } : {}) };
    }
    // keep the order the lists have always had: pinned four, then A to Z
    return { wikiData, meta, gathered };
}

// { "Display Name": [lat, lng] | null } for every name an entry goes by
export function coordinates(entries) {
    const out = [];
    for (const e of Object.values(entries)) {
        if (e.coords === undefined) continue;
        const names = [...new Set([e.name, ...Object.values(e.aka || {})])];
        for (const n of names) out.push([n, e.coords, e.coordsSource || '']);
    }
    return out.sort((a, b) => a[0].localeCompare(b[0]));
}

const js = (v) => JSON.stringify(v);

export function writeGenerated(src = loadSource()) {
    const { wikiData, meta, gathered } = compile(src);
    const order = ["Dining Directory", "Oldest Restaurants", "Oldest Landmarks", "Louisville History Timeline"];
    const keys = [...order.filter(k => wikiData[k]), ...Object.keys(wikiData).filter(k => !order.includes(k)).sort((a, b) => a.localeCompare(b))];
    let out = `// GENERATED by tools/build.mjs from data/lists/*.json and data/entries/*.json. Don't edit this file:
// change the JSON files and run \`node tools/build.mjs\` (GitHub does it on every push).
export const wikiData = {\n`;
    for (const k of keys) {
        const L = wikiData[k];
        out += `    ${js(k)}: {\n        description: ${js(L.description)},\n        type: ${js(L.type)},\n        updated: ${js(L.updated)},\n        items: [\n`;
        for (const item of L.items) out += `            ${js(item)},\n`;
        out += `        ],\n`;
        if (L.honorableMentions) out += `        honorableMentions: [\n${L.honorableMentions.map(i => `            ${js(i)},\n`).join('')}        ],\n`;
        out += `    },\n`;
    }
    out += `};\n\n// Per-list look: slug, emoji, the two riso inks, and where a list lives\nexport const listMeta = ${JSON.stringify(Object.fromEntries(keys.map(k => [k, meta[k]])), null, 1).replace(/\n\s*/g, ' ')};\n`;
    out += `\n// Gathered lists: every entry with the tag, whatever list it's on. season = when the home page offers it\nexport const gatheredLists = ${JSON.stringify(gathered, null, 1).replace(/\n\s*/g, ' ')};\n`;
    fs.writeFileSync(new URL('library_data.js', ROOT), out);

    const coords = coordinates(src.entries);
    let c = `// GENERATED by tools/build.mjs from the "coords" in data/entries/*.json. Don't edit this file.
// Format: "Item Name": [latitude, longitude]   or   null = no single location (no pin, no lookup).
export const manualCoords = {\n`;
    for (const [n, v, s] of coords) c += `    ${js(n)}: ${v ? `[${v[0]}, ${v[1]}]` : 'null'},${s ? ` // ${s}` : ''}\n`;
    c += '};\n';
    fs.writeFileSync(new URL('js/coordinates.js', ROOT), c);
    return { wikiData, meta, coords };
}

// Pretty JSON for an entry file: short arrays (tags, coordinates) stay on one line
export function entryJson(e) {
    return JSON.stringify(e, null, 2).replace(/\[\s*\n\s*([^\[\]{}]*?)\s*\n\s*\]/g, (m, inner) => {
        const one = '[' + inner.split(/,\s*\n\s*/).join(', ') + ']';
        return one.length < 110 ? one : m;
    }) + '\n';
}
