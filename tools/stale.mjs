// The still-open sweep: which entries haven't been checked in a while?
//
//   node tools/stale.mjs            entries not checked in 270+ days (default)
//   node tools/stale.mjs 180        …or pick your own number of days
//
// An entry counts as checked on its own "checked" date ("checked": "2026-11-26"),
// or else on its list's "updated" date. When you confirm a place is still open,
// set "checked" to today in its data/entries/<slug>.json.
// The monthly GitHub Action (.github/workflows/freshness.yml) prints this report.
import fs from 'fs';
import { loadSource } from './lib/wiki.mjs';

const days = +(process.argv[2] || 270);
const { lists, entries } = loadSource();
const now = Date.now();
const age = (d) => Math.floor((now - new Date(d)) / 864e5);
const rows = [];
for (const [slug, e] of Object.entries(entries)) {
    if (e.closed) continue;
    const homes = (e.tags || []).filter(t => lists[t] && lists[t].type !== 'gathered');
    if (!homes.length) continue;
    const listDates = homes.map(t => lists[t].updated).filter(Boolean).sort();
    const when = e.checked || listDates.at(-1);
    if (!when || age(when) >= days) rows.push({ slug, name: e.name, list: lists[homes[0]].title, when: when || 'never', age: when ? age(when) : Infinity });
}
rows.sort((a, b) => b.age - a.age || a.list.localeCompare(b.list));
const out = [`# Still open? ${rows.length} entries not checked in ${days}+ days`, '',
    rows.length ? '| Entry | List | Last checked |\n|---|---|---|\n' + rows.map(r => `| ${r.name} | ${r.list} | ${r.when} |`).join('\n') : 'Everything is fresh.', ''].join('\n');
console.log(out);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, out + '\n');
