// --- js/listmap.js ---
// The live map beside a list (desktop) or above it (phones, behind the Map button).
// It follows the list's filters, lights up the pin for the row you're on, and a pin
// click opens its row.
import { loadLeaflet, newMap, listPin } from './map.js';
import { emojiOf } from './data.js';
import { escapeHtml as esc } from './utils.js';


let map = null, layer = null, markers = new Map(), token = 0;

const wide = () => window.matchMedia('(min-width: 900px)').matches;

// entries: [{ cat, item }]
export async function mountListMap(el, entries, { always = false } = {}) {
    const my = ++token;
    if (map) { map.remove(); map = null; }
    markers = new Map();
    lastVisible = null;
    if (!el) return;
    const pinned = entries.filter(e => e.item.ll && !e.item.closed);
    const status = document.getElementById('mapStatus');
    if (status) status.textContent = `${pinned.length} of ${entries.length} on the map`;
    if (!pinned.length) { el.closest('.split')?.classList.remove('has-map'); return; }
    // phones: wait until someone asks for the map
    if (!always && !wide() && !el.closest('.split')?.classList.contains('map-open')) {
        el.dataset.pending = '1';
        el._entries = entries;
        return;
    }
    try { await loadLeaflet(); } catch (e) { if (status) status.textContent = 'Map unavailable offline.'; return; }
    if (my !== token || !el.isConnected) return;
    map = newMap(el);
    layer = L.layerGroup().addTo(map);
    // One pin per spot: places in the same building (or the same place on two lists)
    // share a pin that lists them all, instead of stacking pins on top of each other.
    const spots = new Map();
    const seen = new Set();
    pinned.forEach(({ cat, item }) => {
        if (seen.has(item.id)) return;
        seen.add(item.id);
        const key = item.ll.map(x => (+x).toFixed(4)).join();
        if (!spots.has(key)) spots.set(key, { ll: item.ll, items: [] });
        spots.get(key).items.push({ cat, item });
    });
    spots.forEach((spot) => {
        const first = spot.items[0];
        const many = spot.items.length > 1;
        const popup = spot.items.map(({ cat, item }) => `<a href="#${esc(item.id)}" data-pin="${esc(item.id)}"><b>${esc(item.name)}</b></a><br><small>${esc(lineOf(cat, item))}</small>`).join('<hr>');
        const m = L.marker(spot.ll, { icon: spotIcon(spot, false), title: spot.items.map(x => x.item.name).join(' · '), riseOnHover: true })
            .bindPopup(many ? `<small class="pin-count">${spot.items.length} here</small><br>${popup}` : popup)
            .on('click', () => { if (!many) openRow(first.item.id); })
            .addTo(layer);
        spot.m = m;
        spot.items.forEach(({ item }) => markers.set(item.id, spot));
    });
    fit();
    setTimeout(() => { if (!map) return; map.invalidateSize(); fit(lastVisible); }, 150);
}

const spotIcon = (spot, active) => listPin(emojiOf(spot.items[0].cat) + (spot.items.length > 1 ? `<i class="pin-n">${spot.items.length}</i>` : ''), { active });
// A pin was picked: the page decides what "open" means (Dining opens the row's details); by default, scroll to the card and flash it
function openRow(id) {
    const ev = new CustomEvent('wiki:pin', { detail: id, cancelable: true });
    if (!window.dispatchEvent(ev)) return;
    const row = document.getElementById(id);
    if (!row) return;
    row.scrollIntoView({ behavior: 'smooth', block: 'center' });
    row.classList.remove('flash'); void row.offsetWidth; row.classList.add('flash');
}
// One line under a name in a pin's popup
function lineOf(cat, item) {
    if (cat === 'Dining Directory' && item.dish) return item.dish;
    const n = String(item.note || '');
    return (n.match(/^.*?[.!?](?=\s|$)/) || [n])[0].slice(0, 120);
}
document.addEventListener('click', (e) => {
    const a = e.target.closest?.('[data-pin]');
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    map?.closePopup();
    openRow(a.dataset.pin);
}, true);

function fit(ids = null) {
    if (!map) return;
    const pts = [...new Set([...markers].filter(([id]) => !ids || ids.has(id)).map(([, spot]) => spot))].map(spot => spot.m.getLatLng());
    if (pts.length) map.fitBounds(pts, { padding: [30, 30], maxZoom: 15 });
}

// Filters changed: show only these ids
let lastVisible = null;
window.addEventListener('wiki:visible', (e) => {
    lastVisible = e.detail;
    if (!map) return;
    const ids = e.detail;
    const on = new Set([...ids].map(id => markers.get(id)).filter(Boolean));
    new Set(markers.values()).forEach(spot => { if (on.has(spot)) spot.m.addTo(layer); else layer.removeLayer(spot.m); });
    fit(ids);
});

// Hover or focus a row: its pin pops
let lit = null;
function light(id) {
    if (!map || lit === id) return;
    if (lit && markers.get(lit)) { const spot = markers.get(lit); spot.m.setIcon(spotIcon(spot, false)); spot.m.setZIndexOffset(0); }
    lit = id;
    if (id && markers.get(id)) { const spot = markers.get(id); spot.m.setIcon(spotIcon(spot, true)); spot.m.setZIndexOffset(1000); }
}
document.addEventListener('pointerover', (e) => { const r = e.target.closest?.('.split-list [data-id]'); if (r) light(r.dataset.id); });
document.addEventListener('focusin', (e) => { const r = e.target.closest?.('.split-list [data-id]'); if (r) light(r.dataset.id); });

// Phones: the Map button opens the map above the list
export function toggleMapPanel() {
    const split = document.querySelector('.split');
    if (!split) return;
    split.classList.toggle('map-open');
    const el = document.getElementById('listMap');
    if (el?.dataset.pending) { delete el.dataset.pending; mountListMap(el, el._entries); }
    else setTimeout(() => map?.invalidateSize(), 150);
    if (split.classList.contains('map-open')) el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
