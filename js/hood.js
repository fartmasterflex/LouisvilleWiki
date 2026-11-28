// --- js/hood.js ---
// A neighborhood's page: everything on the wiki in one part of town, on a map,
// grouped into eat / drink / do / history.
import { wikiData, PRESETS, presetSections, presetCount, emojiOf, slugOf, AREAS, NO_MAP } from './data.js';
import { state } from './state.js';
import { escapeHtml as esc, slugify } from './utils.js';
import { href } from './router.js';
import { entryHTML, hoodChips, withMap, mountMap, focusEntry } from './ui.js';

const GROUPS = [
    ['Eat', '🍽️', ['Dining Directory', 'Oldest Restaurants', 'Coffee', 'Groceries & Markets']],
    ['Drink', '🍺', ['Bars & Late Night', 'Breweries & Distilleries']],
    ['Do', '🎟️', ['Attractions & Outings', 'Parks', 'Active Louisville', 'Music, Stage & Screen', 'Museums & Galleries', 'Shops & Digging', 'Made in Louisville', 'Sports, Clubs & Activities', 'Books, Libraries & Schools', 'Notable Annual Events', 'Day Trips']],
    ['History & oddities', '🏛️', ['Oldest Landmarks', 'Weird & Wonderful', 'Lost Louisville', 'Church Picnics & Fish Fries', 'Louisville History Timeline']],
];
const norm = (s) => String(s).toLowerCase().replace(/^the\s+/, '');

export const areaOfSlug = (slug) => AREAS.find(a => a !== 'Multiple Locations' && slugify(a) === slug && presetCount('hood-' + slug) > 0) || null;

// The Neighborhoods list's write-up for this area, if there is one
function introFor(area) {
    const first = norm(area.split(' /')[0]);
    const hoods = (wikiData['Neighborhoods']?.items || []).filter(i => i.name);
    return hoods.find(h => norm(h.name).startsWith(first)) || hoods.find(h => norm(h.name).split(/[\s/()]+/).includes(first.split(' ')[0]) && first.length > 4) || null;
}

export function renderHood(slug, entryId = null) {
    const area = areaOfSlug(slug);
    state.currentCategory = '';
    const id = 'hood-' + slug;
    const all = presetSections(id).flatMap(s => s.entries);
    const intro = introFor(area);
    const groupOf = (cat) => { const g = GROUPS.findIndex(x => x[2].includes(cat)); return g < 0 ? GROUPS.length - 1 : g; };
    let i = 0;
    const list = GROUPS.map(([title, emoji], g) => {
        const mine = all.filter(e => groupOf(e.cat) === g);
        if (!mine.length) return '';
        return `<li class="entry-header"><h3>${emoji} ${esc(title)} <small>${mine.length}</small></h3></li>${mine.map(e => entryHTML(e.cat, e.item, e.idx, { i: i++ })).join('')}`;
    }).join('');
    const pins = all.filter(e => !NO_MAP.has(e.cat) && Array.isArray(e.item.ll) && !e.item.closed).map(e => ({ cat: e.cat, item: e.item }));

    document.getElementById('content-area').innerHTML = `
    <div class="view cat-page hood-page">
        <nav class="crumbs" aria-label="Breadcrumb">
            <a class="back-btn" href="${href.home()}">← INDEX</a>
            <span class="crumb-trail">/ <a href="${href.list(slugOf('Neighborhoods'))}">Neighborhoods</a> / ${esc(area)}</span>
            <span class="crumb-actions">
                ${pins.length ? `<button type="button" class="btn-map only-narrow" data-action="toggle-map">🗺️ Map</button>` : ''}
                <button type="button" class="btn-map" data-action="share" title="Share a link to this neighborhood">🔗 Share</button>
                <button type="button" class="btn-map" data-action="submit" data-kind="new">＋ Suggest</button>
            </span>
        </nav>

        <header class="cat-hero">
            <div class="ch-emoji" aria-hidden="true">📍</div>
            <h2 class="cat-title">${esc(area)}</h2>
            <div class="cat-sub">
                <span class="stamp ink">${all.length} entries</span>
                <span class="stamp">neighborhood</span>
            </div>
        </header>
        <p class="cat-desc">${esc(intro?.note || `Every spot on the wiki in ${area}: where to eat, drink and wander.`)}</p>
        ${hoodChips('Other neighborhoods', id)}

        ${withMap(null, `<ul class="entries">${list}</ul>`, pins)}
    </div>`;
    mountMap(pins);
    if (entryId) focusEntry(entryId);
}
