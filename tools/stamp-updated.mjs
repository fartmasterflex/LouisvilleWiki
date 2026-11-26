// Stamps each list in data/lists/*.json with `updated: "YYYY-MM-DD"`.
//
//   node tools/stamp-updated.mjs
//
// A list gets today's date when its own file, or any entry tagged with it, differs
// from the last commit. Every other list gets the date of the last commit that
// touched its file or one of its entries. Run it before you commit a content change.
import fs from 'fs';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { loadSource, ROOT } from './lib/wiki.mjs';

const CWD = fileURLToPath(ROOT); // .pathname breaks on Windows and on folders with spaces
const git = (...args) => { try { return execFileSync('git', args, { cwd: CWD, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return ''; } };
const today = new Date().toISOString().slice(0, 10);

const { lists, entries } = loadSource();
// files changed since the last commit (staged, unstaged and new)
const dirty = new Set([...git('diff', '--name-only', 'HEAD', '--', 'data').split('\n'), ...git('ls-files', '--others', '--exclude-standard', '--', 'data').split('\n')].filter(Boolean));

// entries that used to be on a list but aren't any more count as a change to that list
const headTags = {};
for (const f of dirty) {
    const m = f.match(/^data\/entries\/(.+)\.json$/);
    if (!m) continue;
    try { headTags[m[1]] = JSON.parse(git('show', `HEAD:${f}`)).tags || []; } catch { headTags[m[1]] = []; }
}

const changed = [];
for (const [slug, L] of Object.entries(lists)) {
    const file = `data/lists/${slug}.json`;
    const mine = Object.keys(entries).filter(id => entries[id].tags?.includes(slug)).map(id => `data/entries/${id}.json`);
    const listDirty = git('diff', 'HEAD', '--', file).split('\n').some(l => /^[+-]\s/.test(l) && !/"updated"/.test(l));
    const touched = listDirty || mine.some(f => dirty.has(f)) || Object.entries(headTags).some(([id, t]) => t.includes(slug) && !entries[id]?.tags?.includes(slug));
    let date = today;
    if (!touched) date = git('log', '-1', '--format=%ad', '--date=short', '--', file, ...mine).trim() || L.updated || today;
    if (touched) changed.push(L.title);
    if (L.updated !== date) {
        L.updated = date;
        const text = fs.readFileSync(new URL(file, ROOT), 'utf8');
        const EOL = text.includes('\r\n') ? '\r\n' : '\n'; // keep the file's own line endings
        fs.writeFileSync(new URL(file, ROOT), JSON.stringify(L, null, 2).replace(/\n/g, EOL) + EOL);
    }
}
console.log(`Stamped ${Object.keys(lists).length} lists.` + (changed.length ? ` Changed today: ${changed.join(', ')}` : ''));
