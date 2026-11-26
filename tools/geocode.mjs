// Finds map coordinates for entries that don't have any yet and saves them
// into each entry's file in data/entries/ ("coords": [lat, lng]).
//
//   node tools/geocode.mjs                       # every list with a map view
//   node tools/geocode.mjs dining-directory      # one list (its slug)
//   node tools/geocode.mjs --limit 20 --dry      # try 20, print, don't save
//
// Run it on your own computer (it needs the open internet). It asks
// OpenStreetMap's Nominatim one place at a time, a little over a second apart,
// as their usage policy requires, so ~230 places take about 5 minutes.
// Anything it can't place is listed at the end: add "coords" by hand, or
// "coords": null if there's no single spot to pin. Then run node tools/build.mjs.
import fs from 'fs';
import { loadSource, entryJson, ROOT } from './lib/wiki.mjs';

const { lists, entries } = loadSource();
const NO_MAP = new Set(['louisville-history-timeline', 'notable-annual-events', 'louisville-media', 'neighborhoods', 'eats-and-lingo', 'lost-louisville', 'day-trips', 'moving-to-louisville']);

const args = process.argv.slice(2);
const dry = args.includes('--dry');
const limit = +(args[args.indexOf('--limit') + 1] || 0) || Infinity;
const only = args.find(a => lists[a]);

// Louisville metro plus the Southern Indiana riverfront
const VIEWBOX = '-86.05,38.45,-85.35,37.95';
const UA = 'LouisvilleWiki-geocoder/1.0 (https://github.com/FartmasterFlex/LouisvilleWiki)';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const todo = Object.entries(entries).filter(([, e]) => e.coords === undefined && e.area !== 'Multiple Locations' && !e.closed
    && e.tags.some(t => lists[t] && !NO_MAP.has(t) && (!only || t === only)));
console.log(`${todo.length} without coordinates${only ? ` in ${only}` : ''}. Looking up ${Math.min(todo.length, limit)}…`);

async function lookup(q) {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=us&viewbox=${VIEWBOX}&bounded=1&q=${encodeURIComponent(q)}`;
    const res = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'en' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const [hit] = await res.json();
    return hit ? { lat: +(+hit.lat).toFixed(5), lng: +(+hit.lon).toFixed(5), label: hit.display_name } : null;
}

let found = 0;
const missed = [];
for (const [id, e] of todo.slice(0, limit)) {
    const hint = e.area || e.location || '';
    let hit = null;
    // the address if there is one; the name alone (most specific); then with the neighborhood
    for (const q of [e.address && `${e.address}, Louisville, KY`, `${e.name}, Louisville, KY`, hint && !/Southern Indiana/.test(hint) ? `${e.name}, ${hint}, Louisville` : null, /Southern Indiana/.test(hint) ? `${e.name}, Indiana` : null].filter(Boolean)) {
        try { hit = await lookup(q); } catch (err) { console.warn(`  ! ${e.name}: ${err.message}`); }
        await sleep(1100);
        if (hit) break;
    }
    if (!hit) { missed.push(id); console.log(`  · ${e.name}: no match`); continue; }
    found++;
    console.log(`  ✓ ${e.name} → ${hit.lat}, ${hit.lng}`);
    if (!dry) {
        e.coords = [hit.lat, hit.lng];
        e.coordsSource = `OSM, geocoded ${new Date().toISOString().slice(0, 10)}: ${hit.label.slice(0, 90)} (spot-check on the map)`;
        fs.writeFileSync(new URL(`data/entries/${id}.json`, ROOT), entryJson(e));
    }
}
console.log(`\n${found} found${dry ? ' (dry run, nothing saved)' : ' and saved to data/entries/ (run node tools/build.mjs)'}, ${missed.length} not found.`);
if (missed.length) console.log('Not found (add "coords" by hand, or "coords": null for "no single spot"):\n' + missed.map(m => `  data/entries/${m}.json`).join('\n'));
