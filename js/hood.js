// --- js/hood.js ---
// A neighborhood as a magazine spread: the map up top, a "start here", then
// eat / drink / do / history in columns, and an hour's walk if you only have one.
import { wikiData, PRESETS, presetSections, presetCount, hoodPresets, emojiOf, slugOf, AREAS } from './data.js';
import { state } from './state.js';
import { escapeHtml as esc, slugify } from './utils.js';
import { href } from './router.js';
import { crumbs, risoHead, content, focusEntry } from './ui.js';
import { rowHTML, takeOf, entryHref, miles, fmtMiles } from './entries.js';
import { mountListMap } from './listmap.js';

const COLUMNS = [
    ['Eat', '🍽️', ['Dining Directory', 'Oldest Restaurants', 'Coffee', 'Groceries & Markets']],
    ['Drink', '🍺', ['Bars & Late Night', 'Breweries & Distilleries']],
    ['Do', '🎟️', ['Attractions & Outings', 'Parks', 'Active Louisville', 'Music, Stage & Screen', 'Museums & Galleries', 'Shops & Digging', 'Sports, Clubs & Activities', 'Books, Libraries & Schools']],
    ['History & oddities', '🏛️', ['Oldest Landmarks', 'Weird & Wonderful', 'Lost Louisville', 'Church Picnics & Fish Fries']],
];
const norm = (s) => String(s).toLowerCase().replace(/^the\s+/, '');

export const areaOfSlug = (slug) => AREAS.find(a => slugify(a) === slug) || null;

// The Neighborhoods list's write-up for this area, if there is one
function introFor(area) {
    const first = norm(area.split(' /')[0]);
    const hoods = (wikiData['Neighborhoods']?.items || []).filter(i => i.name);
    return hoods.find(h => norm(h.name).startsWith(first)) || hoods.find(h => norm(h.name).split(/[\s/()]+/).includes(first.split(' ')[0]) && first.length > 4) || null;
}

// Three pinned spots close together: the shortest loop among the best-known ones
function anHour(entries) {
    const cands = entries.filter(e => e.item.ll && !e.item.closed).sort((a, b) => (b.item.note ? 1 : 0) - (a.item.note ? 1 : 0)).slice(0, 40);
    let best = null;
    for (let i = 0; i < cands.length; i++) for (let j = i + 1; j < cands.length; j++) for (let k = j + 1; k < cands.length; k++) {
        const t = [cands[i], cands[j], cands[k]];
        if (new Set(t.map(x => x.col)).size < 2) continue;   // mix it up: not three bars
        const d = miles(t[0].item.ll, t[1].item.ll) + miles(t[1].item.ll, t[2].item.ll);
        if (d < .05 * 3) continue;                           // three doors in one building isn't a walk
        if (d <= 1.2 && (!best || d < best.d)) best = { t, d };
    }
    return best;
}

export function renderHood(slug, entryId = null) {
    const area = areaOfSlug(slug);
    state.currentCategory = '';
    const id = 'hood-' + slug;
    const sections = presetSections(id);
    const all = sections.flatMap(s => s.entries.map(e => ({ ...e, col: COLUMNS.findIndex(c => c[2].includes(e.cat)) })));
    const intro = introFor(area);
    const start = all.find(e => e.cat === 'Oldest Restaurants' || e.cat === 'Oldest Landmarks') || all.find(e => e.item.note) || all[0];
    const hour = anHour(all.filter(e => e.col >= 0));
    const others = hoodPresets(3).filter(x => x !== id);
    let i = 0;

    content().innerHTML = `
    <div class="view hood-page" style="--ink1:#00a95c;--ink2:#ff48b0">
        ${crumbs([['Lists', href.page('lists')], ['Neighborhoods', href.list(slugOf('Neighborhoods'))], [area]])}
        ${risoHead({ emoji: '📍', title: area, colors: ['#00a95c', '#ff48b0'], kicker: `${all.length} spots on the wiki`, desc: intro?.note || `Every spot on the wiki in ${area}: where to eat, drink and wander.`,
            actions: `<a class="chip" href="${href.page('decide')}?from=${encodeURIComponent(id)}">🎲 Pick one here</a><button type="button" class="chip" data-action="poster" data-kind="hood" data-slug="${esc(slug)}">🖨️ Poster</button><button type="button" class="chip" data-action="share">🔗 Share</button><button type="button" class="chip" data-action="submit" data-kind="new">＋ Suggest a place</button>` })}
        <div class="split hood-map map-open has-map"><aside class="split-map"><div id="listMap" class="map-frame riso-map"></div><p class="map-status" id="mapStatus"></p></aside></div>
        <div class="spread">
            ${start ? `<a class="start-here" href="${entryHref(start.cat, start.item)}"><small>START HERE</small><b>${esc(start.item.name)}</b><span>${esc(takeOf(start.cat, start.item))}</span></a>` : ''}
            ${hour ? `<div class="an-hour"><small>IF YOU ONLY HAVE AN HOUR</small><ol>${hour.t.map(e => `<li><a href="${entryHref(e.cat, e.item)}">${emojiOf(e.cat)} ${esc(e.item.name)}</a></li>`).join('')}</ol><span class="muted">about ${fmtMiles(hour.d * 1.25)} on foot</span></div>` : ''}
        </div>
        <div class="columns">
            ${COLUMNS.map(([title, emoji, cats], c) => {
                const mine = all.filter(e => e.col === c);
                if (!mine.length) return '';
                return `<section class="column" data-group><h2 class="group-title"><span aria-hidden="true">${emoji}</span> ${esc(title)} <small>${mine.length}</small></h2><ul class="rows">${mine.map(e => rowHTML(e.cat, e.item, { i: i++, showList: true })).join('')}</ul></section>`;
            }).join('')}
        </div>
        <nav class="hood-chips" aria-label="Other neighborhoods"><span class="label">Other neighborhoods</span>${others.map(x => `<a class="chip" href="${href.hood(slugify(PRESETS[x].hood))}">${esc(PRESETS[x].hood)} <small>${presetCount(x)}</small></a>`).join('')}</nav>
    </div>`;
    mountListMap(document.getElementById('listMap'), all.map(e => ({ cat: e.cat, item: e.item })));
    if (entryId) focusEntry(entryId);
}
