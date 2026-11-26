// Generates the files the site serves but nobody should hand-edit:
//
//   library_data.js, js/coordinates.js   compiled from data/lists/*.json and data/entries/*.json
//   list/<slug>/index.html               every list and gathered list
//   hood/<slug>/index.html               every neighborhood
//   lists/ decide/ near/ play/           the other pages
//   404.html                             "nothing here", for any other address
//   sitemap.xml, robots.txt, ads/index.json, reddit/*.md
//
// Every page is index.html with its own <base href>, title, link-preview tags
// and a plain, readable copy of its content (for search engines, link previews
// and anybody with JavaScript off). The app takes over from there.
//
//   node tools/build.mjs
//
// The GitHub Action in .github/workflows/check.yml runs this on every push.
import fs from 'fs';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const ROOT = new URL('..', import.meta.url);
const { writeGenerated } = await import(new URL('tools/lib/wiki.mjs', ROOT));
writeGenerated();
const { SITE } = await import(new URL('js/config.js', ROOT));
const D = await import(new URL('js/data.js', ROOT));
const { wikiData, orderedKeys, slugOf, emojiOf, countOf, realItems, PRESETS, presetSections, presetCount, prettyDate, AREAS, hoodOf, nextRuleDate, shortDate, totalCount } = D;
const { DISH_CATEGORIES } = await import(new URL('js/dishes.js', ROOT));

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const read = (rel) => fs.readFileSync(new URL(rel, ROOT), 'utf8');
const write = (rel, text) => { const u = new URL(rel, ROOT); fs.mkdirSync(new URL('.', u), { recursive: true }); fs.writeFileSync(u, text); };
const { slugify } = await import(new URL('js/utils.js', ROOT));
const today = new Date().toISOString().slice(0, 10);

// ---------------------------------------------------------------
// ads/index.json
// ---------------------------------------------------------------
const adFiles = fs.readdirSync(new URL('ads/', ROOT)).filter(f => /^\d+\.(png|jpe?g|webp|gif)$/i.test(f)).sort((a, b) => parseInt(a) - parseInt(b));
write('ads/index.json', JSON.stringify({ ads: adFiles }, null, 2) + '\n');

// ---------------------------------------------------------------
// The template
// ---------------------------------------------------------------
// The home page is the template. Keep its canonical/preview URLs in step with SITE.
let TEMPLATE = read('index.html')
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${SITE}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${SITE}$2`)
    .replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${SITE}og-image.png$2`);
write('index.html', TEMPLATE);

function page(path, { title, desc, body = '', ld = null, base = null, noindex = false }) {
    const depth = path.split('/').filter(Boolean).length;
    const url = SITE + path;
    const full = title ? `${title} · The Louisville Wiki` : 'The Louisville Wiki';
    let html = TEMPLATE
        .replace('<base href="./">', `<base href="${base || (depth ? '../'.repeat(depth) : './')}">`)
        .replace(/<title>[^<]*<\/title>/, `<title>${esc(full)}</title>`)
        .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(desc)}$2`)
        .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
        .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(full)}$2`)
        .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(desc)}$2`)
        .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
        .replace('<main id="content-area" tabindex="-1"></main>', `<main id="content-area" tabindex="-1">${body}</main>`);
    if (noindex) html = html.replace('</title>', '</title>\n    <meta name="robots" content="noindex">');
    if (ld) html = html.replace('</head>', `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n</head>`);
    if (!html.includes(`<title>${esc(full)}</title>`)) throw new Error('index.html is missing a <title> to replace');
    write(path + (path.endsWith('.html') ? '' : 'index.html'), html);
    return url;
}

// ---------------------------------------------------------------
// The readable copy of each page
// ---------------------------------------------------------------
const where = (i) => i.location || hoodOf(i) || '';
function take(cat, i) {
    if (cat === 'Dining Directory' && i.dish) return `Get the ${i.dish}`;
    if (i.rule) { const d = nextRuleDate(i.rule); if (d) return `Next: ${shortDate(d)}${i.when ? ' · ' + i.when : ''}`; }
    return i.when || (i.note ? String(i.note).split(/(?<=[.!?])\s/)[0] : '');
}
const line = (cat, i, link = `list/${slugOf(cat)}/#${i.id}`) =>
    `<li><a href="${link}"><b>${esc(i.name)}</b></a>${take(cat, i) ? ` · ${esc(take(cat, i))}` : ''}${where(i) ? ` <small>${esc(where(i))}</small>` : ''}${i.closed ? ' <small>(closed)</small>' : ''}</li>`;
const head = (crumb, kicker, title, desc) =>
    `<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="./">Home</a></li>${crumb.map(([l, h]) => h ? `<li><a href="${h}">${esc(l)}</a></li>` : `<li aria-current="page">${esc(l)}</li>`).join('')}</ol></nav>
<header class="riso"><div class="riso-text"><p class="kicker">${kicker}</p><h1 class="riso-title">${esc(title)}</h1>${desc ? `<p class="riso-desc">${esc(desc)}</p>` : ''}</div></header>`;
const wrap = (inner) => `<div class="view prerender">${inner}</div>`;
const itemList = (name, desc, url, names) => ({ '@context': 'https://schema.org', '@type': 'ItemList', name: `${name} · The Louisville Wiki`, description: desc, url, numberOfItems: names.length,
    itemListElement: names.slice(0, 200).map((n, i) => ({ '@type': 'ListItem', position: i + 1, name: n })) });

const sitemap = [{ loc: SITE, lastmod: today }];

// Lists
for (const cat of orderedKeys) {
    const v = wikiData[cat];
    const slug = slugOf(cat);
    const path = `list/${slug}/`;
    let body = '<ul class="rows">', cur = null;
    for (const i of v.items) {
        if (i.header) { body += `</ul><h2 class="group-title">${esc(i.header)}</h2><ul class="rows">`; continue; }
        if (i.name) body += line(cat, i);
    }
    body += '</ul>';
    if (v.honorableMentions?.length) body += `<h2 class="group-title">Honorable Mentions</h2><ul class="rows">${v.honorableMentions.map(i => line(cat, i)).join('')}</ul>`;
    body = body.replace(/<ul class="rows"><\/ul>/g, '');
    const title = cat === 'Dining Directory' ? 'Dining database' : cat;
    const desc = cat === 'Dining Directory'
        ? `${countOf(cat)} Louisville restaurants you can filter by featured dish (${DISH_CATEGORIES.slice(0, 6).map(d => d.name).join(', ')}…), price, neighborhood and cuisine, and compare side by side.`
        : `${v.description || ''} ${countOf(cat)} entries.`.trim();
    const url = page(path, { title, desc, body: wrap(head([['Lists', 'lists/'], [title]], `${emojiOf(cat)} ${countOf(cat)} entries${v.updated ? ` · updated ${esc(prettyDate(v.updated))}` : ''}`, title, v.description) + body),
        ld: itemList(title, desc, SITE + path, realItems(cat).map(i => i.name)) });
    sitemap.push({ loc: url, lastmod: v.updated || today });
}

// Gathered lists (free, rainy day, derby season…)
for (const id of Object.keys(PRESETS).filter(id => !PRESETS[id].hood)) {
    const p = PRESETS[id];
    const sections = presetSections(id);
    const n = presetCount(id);
    const path = `list/${id}/`;
    const body = sections.map(s => `<h2 class="group-title"><a href="list/${slugOf(s.cat)}/">${esc(emojiOf(s.cat))} ${esc(s.cat)}</a></h2><ul class="rows">${s.entries.map(e => line(e.cat, e.item)).join('')}</ul>`).join('');
    const desc = `${p.desc} ${n} entries.`;
    const url = page(path, { title: p.title, desc, body: wrap(head([['Lists', 'lists/'], [p.title]], `${p.emoji} ${n} entries from ${sections.length} lists`, p.title, p.desc) + body),
        ld: itemList(p.title, desc, SITE + path, sections.flatMap(s => s.entries.map(e => e.item.name))) });
    sitemap.push({ loc: url, lastmod: today });
}

// Neighborhoods
const hoods = AREAS.filter(a => a !== 'Multiple Locations' && presetCount('hood-' + slugify(a)) > 0);
for (const area of hoods) {
    const slug = slugify(area);
    const id = 'hood-' + slug;
    const sections = presetSections(id);
    const n = presetCount(id);
    const path = `hood/${slug}/`;
    const body = sections.map(s => `<h2 class="group-title">${esc(emojiOf(s.cat))} ${esc(s.cat)}</h2><ul class="rows">${s.entries.map(e => line(e.cat, e.item, `hood/${slug}/#${e.item.id}`)).join('')}</ul>`).join('');
    const desc = `Where to eat, drink and go in ${area}, Louisville: ${n} spots, with a map and a short walk.`;
    const url = page(path, { title: area, desc, body: wrap(head([['Lists', 'lists/'], ['Neighborhoods', 'list/neighborhoods/'], [area]], `📍 ${n} spots`, area, '') + body),
        ld: itemList(area, desc, SITE + path, sections.flatMap(s => s.entries.map(e => e.item.name))) });
    sitemap.push({ loc: url, lastmod: today });
    // the old address (list/hood-<slug>/) moves here
    write(`list/${id}/index.html`, `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(area)} · The Louisville Wiki</title><link rel="canonical" href="${url}"><meta http-equiv="refresh" content="0; url=../../hood/${slug}/"></head><body><a href="../../hood/${slug}/">${esc(area)} has moved here.</a></body></html>\n`);
}
// old neighborhood pages for areas that no longer have any entries
for (const d of fs.readdirSync(new URL('list/', ROOT))) {
    if (/^hood-/.test(d) && !hoods.some(a => 'hood-' + slugify(a) === d)) fs.rmSync(new URL(`list/${d}/`, ROOT), { recursive: true });
}

// Every list
const allLists = [
    ...orderedKeys.map(k => ({ t: k, h: `list/${slugOf(k)}/`, n: countOf(k), e: emojiOf(k) })),
    ...Object.keys(PRESETS).filter(id => !PRESETS[id].hood).map(id => ({ t: PRESETS[id].title, h: `list/${id}/`, n: presetCount(id), e: PRESETS[id].emoji })),
].sort((a, b) => a.t.replace(/^the\s+/i, '').localeCompare(b.t.replace(/^the\s+/i, '')));
const indexBody = wrap(head([['Every list']], `${totalCount} entries`, 'Every list', 'Everything on the wiki, A to Z.') +
    `<ol class="index-list">${allLists.map(x => `<li><a href="${x.h}">${x.e} ${esc(x.t)} <small>${x.n}</small></a></li>`).join('')}</ol>
<h2 class="group-title">By neighborhood</h2><ul class="rows">${hoods.map(a => `<li><a href="hood/${slugify(a)}/">${esc(a)}</a> <small>${presetCount('hood-' + slugify(a))}</small></li>`).join('')}</ul>`);
const indexDesc = 'Every list on the Louisville Wiki: restaurants, bars, parks, history, oddities, events and neighborhoods in Louisville, KY.';
sitemap.push({ loc: page('lists/', { title: 'Every list', desc: indexDesc, body: indexBody }), lastmod: today });
// the old index address
write('list/index.html', `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Every list · The Louisville Wiki</title><link rel="canonical" href="${SITE}lists/"><meta http-equiv="refresh" content="0; url=../lists/"></head><body><a href="../lists/">Every list is here.</a></body></html>\n`);

// The app pages
const APP = {
    'decide/': ['Decide for me', 'Can’t pick? Spin for dinner, a night out or a walk anywhere in Louisville.'],
    'near/': ['Near me', 'The closest restaurants, bars, parks and oddities to wherever you are in Louisville.'],
    'play/': ['Play', 'The Louisville Wiki toybox: Bracket of the Month, Bingo, the Vault and the community notice board.'],
};
for (const [path, [title, desc]] of Object.entries(APP)) {
    const url = page(path, { title, desc, body: wrap(head([[title]], '', title, desc) + '<noscript><p>This page needs JavaScript. <a href="lists/">Every list</a> works without it.</p></noscript>') });
    sitemap.push({ loc: url, lastmod: today });
}

// 404: any address. Its base is absolute, since it can show up at any depth.
page('404.html', { title: 'Nothing here', desc: 'That page moved, closed, or never existed.', base: new URL(SITE).pathname, noindex: true, body: wrap(head([['Not here']], '', 'Nothing here', 'That page moved, closed, or never existed.') + `<p><a href="./">Home</a> · <a href="lists/">Every list</a></p>`) });

// sitemap + robots
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.map(p => `  <url><loc>${p.loc}</loc><lastmod>${p.lastmod}</lastmod></url>`).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);

// ---------------------------------------------------------------
// Reddit text
// ---------------------------------------------------------------
for (const script of ['reddit/build.mjs', 'reddit/build-lite.mjs']) {
    if (fs.existsSync(new URL(script, ROOT))) execFileSync(process.execPath, [fileURLToPath(new URL(script, ROOT))], { stdio: 'inherit' });
}

console.log(`Built ${sitemap.length} pages (${orderedKeys.length} lists, ${Object.keys(PRESETS).filter(id => !PRESETS[id].hood).length} gathered, ${hoods.length} neighborhoods), sitemap, robots.txt, ads/index.json (${adFiles.length} ads).`);
