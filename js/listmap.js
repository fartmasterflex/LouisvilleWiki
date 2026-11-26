// --- js/listmap.js ---
// The live map beside a list (desktop) or above it (phones, behind the Map button).
// It follows the list's filters, lights up the pin for the row you're on, and a pin
// click opens its row.
import { loadLeaflet, newMap, pinIcon } from './map.js';
import { emojiOf } from './data.js';
import { escapeHtml as esc } from './utils.js';
import { toggleRow, takeOf } from './entries.js';

let map = null, layer = null, markers = new Map(), token = 0;

const wide = () => window.matchMedia('(min-width: 1100px)').matches;

// entries: [{ cat, item }]
export async function mountListMap(el, entries) {
    const my = ++token;
    if (map) { map.remove(); map = null; }
    markers = new Map();
    if (!el) return;
    const pinned = entries.filter(e => e.item.ll && !e.item.closed);
    const status = document.getElementById('mapStatus');
    if (status) status.textContent = `${pinned.length} of ${entries.length} on the map`;
    if (!pinned.length) { el.closest('.split')?.classList.remove('has-map'); return; }
    // phones: wait until someone asks for the map
    if (!wide() && !el.closest('.split')?.classList.contains('map-open')) {
        el.dataset.pending = '1';
        el._entries = entries;
        return;
    }
    try { await loadLeaflet(); } catch (e) { if (status) status.textContent = 'Map unavailable offline.'; return; }
    if (my !== token || !el.isConnected) return;
    map = newMap(el);
    layer = L.layerGroup().addTo(map);
    const seen = new Set();
    pinned.forEach(({ cat, item }, i) => {
        if (seen.has(item.id)) return;
        seen.add(item.id);
        const m = L.marker(item.ll, { icon: pinIcon(emojiOf(cat), { emoji: true }), title: item.name, riseOnHover: true })
            .bindPopup(`<b>${esc(item.name)}</b><br><small>${esc(takeOf(cat, item))}</small>`)
            .on('click', () => {
                const row = document.getElementById(item.id);
                if (row) { toggleRow(row, true); row.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
            })
            .addTo(layer);
        markers.set(item.id, { m, cat });
    });
    fit();
    setTimeout(() => map?.invalidateSize(), 150);
}

function fit(ids = null) {
    if (!map) return;
    const pts = [...markers].filter(([id]) => !ids || ids.has(id)).map(([, { m }]) => m.getLatLng());
    if (pts.length) map.fitBounds(pts, { padding: [30, 30], maxZoom: 15 });
}

// Filters changed: show only these ids
window.addEventListener('wiki:visible', (e) => {
    if (!map) return;
    const ids = e.detail;
    markers.forEach(({ m }, id) => { if (ids.has(id)) m.addTo(layer); else layer.removeLayer(m); });
    fit(ids);
});

// Hover or focus a row: its pin pops
let lit = null;
function light(id) {
    if (!map || lit === id) return;
    if (lit && markers.get(lit)) { const { m, cat } = markers.get(lit); m.setIcon(pinIcon(emojiOf(cat), { emoji: true })); m.setZIndexOffset(0); }
    lit = id;
    if (id && markers.get(id)) { const { m, cat } = markers.get(id); m.setIcon(pinIcon(emojiOf(cat), { emoji: true, active: true })); m.setZIndexOffset(1000); }
}
document.addEventListener('pointerover', (e) => { const r = e.target.closest?.('.split-list .row'); if (r) light(r.dataset.id); });
document.addEventListener('focusin', (e) => { const r = e.target.closest?.('.split-list .row'); if (r) light(r.dataset.id); });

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
