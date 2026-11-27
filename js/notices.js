// --- js/notices.js ---
// The community notice board: short notices people send in through the site's
// form, approved by hand into data/notices.json. Each one is printed, riso style,
// onto the 3D billboard and shown on the Play page.
import { ADS } from './ads.js';

export const KINDS = {
    event: { label: 'EVENT', ink: '#ff48b0', paper: '#ffe800' },
    'lost-pet': { label: 'LOST PET', ink: '#e5484d', paper: '#f2eee3' },
    shoutout: { label: 'SHOUT-OUT', ink: '#0078bf', paper: '#82d8d5' },
    news: { label: 'NEIGHBORHOOD NEWS', ink: '#00a95c', paper: '#f2eee3' },
    sale: { label: 'YARD SALE', ink: '#ff6c2f', paper: '#ffe800' },
    ad: { label: 'COMMUNITY NOTICE', ink: '#141414', paper: '#eaff00' },
};
export const LIMITS = { headline: 26, sub: 48, by: 30 };

let cache = null;
export function loadNotices() {
    if (!cache) cache = fetch('data/notices.json', { cache: 'no-cache' })
        .then(r => r.ok ? r.json() : { notices: [] })
        .then(j => (j.notices || []).filter(n => active(n)))
        .catch(() => []);
    return cache;
}
const day = (s) => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
export function active(n, now = new Date()) {
    if (!n?.headline) return false;
    const t = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return (!n.from || day(n.from) <= t) && (!n.until || day(n.until) >= t);
}

const DISPLAY = '"Archivo Black", "Arial Black", Impact, sans-serif';
const MONO = '"Space Mono", "Courier New", monospace';

// Wrap text into at most `max` lines that fit `width`
function wrap(x, text, width, max) {
    const words = String(text).split(/\s+/);
    const lines = [];
    let line = '';
    for (const w of words) {
        const t = line ? line + ' ' + w : w;
        if (x.measureText(t).width > width && line) { lines.push(line); line = w; } else line = t;
    }
    if (line) lines.push(line);
    return lines.slice(0, max);
}

// A notice as a 1024×512 billboard (or into a canvas you pass, for the live preview)
export function drawNotice(n, c = document.createElement('canvas')) {
    const W = ADS.width, H = ADS.height;
    c.width = W; c.height = H;
    const x = c.getContext('2d');
    const k = KINDS[n.kind] || KINDS.ad;
    x.fillStyle = k.paper; x.fillRect(0, 0, W, H);
    // halftone
    x.fillStyle = k.ink; x.globalAlpha = .12;
    for (let yy = 0; yy < H; yy += 14) for (let xx = (yy / 14 % 2) * 7; xx < W; xx += 14) { x.beginPath(); x.arc(xx, yy, 2 + 2 * (yy / H), 0, 7); x.fill(); }
    x.globalAlpha = 1;
    x.strokeStyle = '#141414'; x.lineWidth = 18; x.strokeRect(9, 9, W - 18, H - 18);
    // kind tab
    x.font = `700 26px ${MONO}`;
    const tab = `⚜ ${k.label}`;
    x.fillStyle = '#141414'; x.fillRect(44, 44, x.measureText(tab).width + 36, 46);
    x.fillStyle = k.paper; x.textBaseline = 'middle'; x.fillText(tab, 62, 68);
    // headline: two inks, a little off register
    let size = 118;
    x.font = `${size}px ${DISPLAY}`;
    let lines = wrap(x, String(n.headline).toUpperCase(), W - 110, 2);
    while (lines.some(l => x.measureText(l).width > W - 110) && size > 60) { size -= 6; x.font = `${size}px ${DISPLAY}`; lines = wrap(x, String(n.headline).toUpperCase(), W - 110, 2); }
    x.textBaseline = 'alphabetic';
    const top = 120 + size;
    lines.forEach((l, i) => {
        x.globalCompositeOperation = 'multiply';
        x.fillStyle = k.ink; x.fillText(l, 58, top + i * size * .95);
        x.fillStyle = '#141414'; x.globalAlpha = .9; x.fillText(l, 52, top - 4 + i * size * .95);
        x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    });
    // sub + byline
    x.fillStyle = '#141414';
    x.font = `700 30px ${MONO}`;
    wrap(x, n.sub || '', W - 110, 2).forEach((l, i) => x.fillText(l, 54, H - 104 + i * 36));
    if (n.by) { x.font = `700 22px ${MONO}`; x.fillStyle = k.ink; x.fillText(`— ${String(n.by).slice(0, LIMITS.by)}`, 54, H - 34); }
    return c;
}
