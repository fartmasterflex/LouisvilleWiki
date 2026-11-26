// --- js/poster.js ---
// "Print this list": a riso-style poster PNG (1080×1350, the size Instagram
// and phones like) of any list, gathered list or neighborhood.

const DISPLAY = '"Archivo Black", "Arial Black", Impact, sans-serif';
const MONO = '"Space Mono", "Courier New", monospace';
const PAPER = '#f2eee3';

function fit(x, text, font, size, width) {
    let s = size;
    do { x.font = `${s}px ${font}`; s -= 2; } while (x.measureText(text).width > width && s > 18);
    return s + 2;
}

function clip(x, text, width) {
    if (x.measureText(text).width <= width) return text;
    while (text.length > 1 && x.measureText(text + '…').width > width) text = text.slice(0, -1);
    return text + '…';
}

function halftone(x, W, H, ink, step = 14) {
    x.save();
    x.globalAlpha = .18;
    x.fillStyle = ink;
    for (let y = 0; y < H; y += step) for (let i = 0; i < W; i += step) {
        const r = 1.2 + 3.2 * (y / H);
        x.beginPath(); x.arc(i + (y / step % 2) * step / 2, y, r, 0, 7); x.fill();
    }
    x.restore();
}

// { title, emoji, kicker, colors: [a, b], entries: [{ name, sub }] }
export async function drawPoster({ title, emoji = '⚜️', kicker = 'THE LOUISVILLE WIKI', colors = ['#e5484d', '#0078bf'], entries = [] }) {
    await document.fonts?.ready;
    const W = 1080, H = 1350, M = 72;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d');
    const [a, b] = colors;
    x.fillStyle = PAPER; x.fillRect(0, 0, W, H);

    // big two-ink header block
    x.save();
    x.globalCompositeOperation = 'multiply';
    x.fillStyle = b; x.fillRect(M + 10, M + 12, W - 2 * M, 330);
    halftone(x, W, 420, a);
    x.fillStyle = a; x.globalAlpha = .92; x.fillRect(M, M, W - 2 * M, 330);
    x.restore();

    x.fillStyle = PAPER;
    x.font = `26px ${MONO}`;
    x.fillText(kicker.toUpperCase(), M + 40, M + 62);
    x.font = `120px serif`;
    x.fillText(emoji, W - M - 170, M + 150);
    const size = fit(x, title.toUpperCase(), DISPLAY, 110, W - 2 * M - 80);
    // title, printed twice slightly off register
    x.save();
    x.globalCompositeOperation = 'multiply';
    x.fillStyle = b;
    x.fillText(title.toUpperCase(), M + 44, M + 280);
    x.restore();
    x.fillStyle = PAPER;
    x.font = `${size}px ${DISPLAY}`;
    x.fillText(title.toUpperCase(), M + 40, M + 276);

    // the list
    const top = M + 400, rowH = 58;
    const max = Math.floor((H - top - 120) / rowH);
    const shown = entries.slice(0, max);
    shown.forEach((e, i) => {
        const y = top + i * rowH;
        x.fillStyle = i % 2 ? b : a;
        x.font = `30px ${DISPLAY}`;
        x.fillText(String(i + 1).padStart(2, '0'), M, y + 34);
        x.fillStyle = '#141414';
        x.font = `32px ${DISPLAY}`;
        const nameW = W - 2 * M - 90;
        const name = clip(x, e.name, nameW * (e.sub ? .58 : 1));
        x.fillText(name, M + 80, y + 34);
        if (e.sub) {
            const nw = x.measureText(name).width;
            x.font = `22px ${MONO}`;
            x.fillStyle = '#5b5750';
            x.fillText(clip(x, e.sub, nameW - nw - 24), M + 80 + nw + 24, y + 33);
        }
        x.strokeStyle = 'rgba(20,20,20,.15)';
        x.beginPath(); x.moveTo(M, y + rowH - 8); x.lineTo(W - M, y + rowH - 8); x.stroke();
    });
    if (entries.length > shown.length) {
        x.fillStyle = '#5b5750'; x.font = `24px ${MONO}`;
        x.fillText(`…and ${entries.length - shown.length} more on the wiki`, M + 80, top + shown.length * rowH + 30);
    }

    // footer
    x.fillStyle = '#141414';
    x.fillRect(0, H - 86, W, 86);
    x.fillStyle = PAPER;
    x.font = `24px ${MONO}`;
    x.fillText('⚜ LOUISVILLE WIKI', M, H - 34);
    const when = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }).toUpperCase();
    x.fillText(when, W - M - x.measureText(when).width, H - 34);
    return c;
}

export async function downloadPoster(opts) {
    const c = await drawPoster(opts);
    const a = document.createElement('a');
    a.download = `louisville-wiki-${String(opts.title).toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    a.href = c.toDataURL('image/png');
    a.dataset.native = '';
    document.body.appendChild(a);
    a.click();
    a.remove();
}
