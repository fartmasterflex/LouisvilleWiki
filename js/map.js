// --- js/map.js ---
// Leaflet helpers: loading it, tiles, pins, and route maps (Decide for me).
// Every pin comes from the entry's own "coords" in data/entries (no live lookups).
import { loadScript, loadCss, escapeHtml as esc } from './utils.js';

export const LOU = [38.2527, -85.7585];
// Self-hosted (vendor/leaflet) so the map works when unpkg is slow or blocked
export function loadLeaflet() {
    loadCss('vendor/leaflet/leaflet.css');
    return loadScript('vendor/leaflet/leaflet.js');
}

export const isDark = () => document.documentElement.getAttribute('data-theme') === 'dark';
// OpenStreetMap's own tiles (no API key). The riso look and night mode are CSS filters on the tile layer.
export const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
export const TILE_OPTS = { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors', maxZoom: 19 };

export function pinIcon(label, { active = false, emoji = false } = {}) {
    return L.divIcon({
        className: '',
        html: `<div class="pin ${active ? 'active' : ''} ${emoji ? 'emoji' : ''}">${label}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -14],
    });
}

export function newMap(el, opts = {}) {
    const map = L.map(el, { zoomControl: true, scrollWheelZoom: false, ...opts }).setView(LOU, 12);
    L.tileLayer(TILE_URL, TILE_OPTS).addTo(map);
    // scroll-zoom only after a click, so the page still scrolls past the map
    map.on('click focus', () => map.scrollWheelZoom.enable());
    map.on('mouseout', () => map.scrollWheelZoom.disable());
    return map;
}

// ---------------------------------------------------------------
// ROUTE MAPS: numbered stops joined by a dashed line
// stops: [{ name, ll }]
// ---------------------------------------------------------------
const routeMaps = new WeakMap();
export async function routeMap(el, stops) {
    if (!el) return;
    try { await loadLeaflet(); } catch (e) { el.textContent = 'Map unavailable offline.'; return; }
    routeMaps.get(el)?.remove();
    const map = newMap(el, { zoomControl: false });
    routeMaps.set(el, map);
    setTimeout(() => map.invalidateSize(), 200);
    const pts = stops.filter(s => s.ll).map(s => s.ll);
    stops.forEach((s, i) => {
        if (!s.ll) return;
        L.marker(s.ll, { icon: pinIcon(i + 1) })
            .bindTooltip(esc(s.name), { permanent: true, direction: 'top', offset: [0, -14], className: 'route-tip' })
            .addTo(map);
    });
    if (pts.length > 1) L.polyline(pts, { color: getComputedStyle(el).getPropertyValue('--ink1').trim() || '#e5484d', weight: 4, dashArray: '2, 9', lineCap: 'round' }).addTo(map);
    if (pts.length) map.fitBounds(pts, { padding: [50, 50], maxZoom: 16 });
}
