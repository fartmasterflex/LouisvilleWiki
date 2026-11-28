// --- js/submit.js ---
// One form for everything people send in: new places, corrections, "is it
// still open?", insider tips, badges, memories and billboard notices.
// No server: it posts to a Google Form (js/config.js → SUBMIT.googleForm).
// Until that's set up it opens a pre-filled email, or copies the text and
// opens GitHub Discussions.
import { SUBMIT } from './config.js';
import { openModal, closeModal, toast, escapeHtml as esc, store } from './utils.js';
import { KINDS as NOTICE_KINDS, LIMITS, drawNotice } from './notices.js';

export const KINDS = {
    new: { label: 'Add a place or thing', emoji: '➕', ask: 'What is it, where is it, and why should it be on the wiki?', needsEntry: false },
    fix: { label: 'Fix something wrong', emoji: '✏️', ask: 'What is wrong, and what should it say?', needsEntry: true },
    open: { label: 'It closed / moved / is still open', emoji: '🚪', ask: 'Closed for good, moved, new hours? When did you last see it?', needsEntry: true },
    tip: { label: 'Insider tip', emoji: '💡', ask: 'The thing only regulars know. Where to park, what to order, when to go.', needsEntry: true },
    badge: { label: 'Patio, dogs, kids, cash only…', emoji: '🏷️', ask: 'Which apply? Patio, dog friendly, kid friendly, cash only, open late, step-free access.', needsEntry: true },
    memory: { label: 'A memory of a place', emoji: '🕰️', ask: 'What do you remember? Years help. Short is fine.', needsEntry: true },
    notice: { label: 'Billboard submission', emoji: '📣', ask: 'Anything else we should know? (Approval takes a few days.)', needsEntry: false },
    other: { label: 'Something else', emoji: '💬', ask: 'Go ahead.', needsEntry: false },
};

let ctx = { kind: 'new', entry: '', list: '' };
const wikiView = () => document.documentElement.dataset.skin === 'wiki';

const today = () => new Date().toISOString().slice(0, 10);
const plusDays = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

// Billboard images: 1024 x 512 (2:1). Same numbers as ads/README.txt and js/ads.js.
export const BILLBOARD = { w: 1024, h: 512 };
let photo = null; // { file, img, w, h }

function noticeFields() {
    const kinds = Object.entries(NOTICE_KINDS).filter(([k]) => k !== 'ad')
        .map(([k, v]) => `<option value="${k}">${esc(v.label.toLowerCase())}</option>`).join('');
    return `
        <fieldset class="sub-notice">
            <legend>Your billboard</legend>
            <div class="bb-size">
                <b>Size: ${BILLBOARD.w} × ${BILLBOARD.h} pixels</b> (2:1, twice as wide as it is tall). Bigger at the same shape, like 2048 × 1024, is fine.
                PNG, JPG or WEBP. The billboard is only about 300 pixels wide on a laptop, so use big, bold text you could read from a moving car.
            </div>
            <label class="field">Photo or artwork
                <input type="file" name="photo" accept="image/png,image/jpeg,image/webp,image/gif"></label>
            <p class="bb-check" id="bbCheck" aria-live="polite"></p>
            <canvas id="noticePreview" class="notice-preview" width="${BILLBOARD.w}" height="${BILLBOARD.h}" aria-label="Preview of your billboard"></canvas>
            <details class="bb-text">
                <summary>No artwork? Type a notice and we'll print it for you</summary>
                <div class="bb-text-fields">
                    <label class="field">Kind <select name="nkind">${kinds}</select></label>
                    <label class="field">Headline <span class="count" data-for="headline"></span>
                        <input name="headline" maxlength="${LIMITS.headline}" placeholder="LOST: ORANGE CAT"></label>
                    <label class="field">Second line <span class="count" data-for="sub"></span>
                        <input name="sub" maxlength="${LIMITS.sub}" placeholder="Answers to Biscuit · Schnitzelburg"></label>
                    <label class="field">Signed <span class="count" data-for="by"></span>
                        <input name="by" maxlength="${LIMITS.by}" placeholder="The Eagan family"></label>
                </div>
            </details>
            <div class="field-row">
                <label class="field">From <input type="date" name="from" value="${today()}"></label>
                <label class="field">Until <input type="date" name="until" value="${plusDays(14)}"></label>
            </div>
            <label class="field">Link, optional <input name="link" type="url" placeholder="https://"></label>
            <p class="fine">No ads for chains, nothing political, nothing mean. Billboards run for up to 30 days.</p>
            <p class="fine"><b>About the photo:</b> email can't pick up a file by itself, so when your email opens, attach the image before you hit send.</p>
        </fieldset>`;
}

function gcd(a, b) { return b ? gcd(b, a % b) : a; }
function checkPhoto() {
    const el = document.getElementById('bbCheck');
    if (!el) return;
    if (!photo) { el.textContent = ''; el.className = 'bb-check'; return; }
    const { w, h } = photo;
    const ratio = w / h;
    const g = gcd(w, h);
    let msg, ok = false;
    if (Math.abs(ratio - 2) < 0.02) {
        ok = w >= BILLBOARD.w;
        msg = ok ? `${w} × ${h}. Right shape and size.` : `${w} × ${h}. Right shape, but small: it may look blurry. ${BILLBOARD.w} × ${BILLBOARD.h} or bigger is best.`;
    } else {
        msg = `${w} × ${h} is ${w / g}:${h / g}, not 2:1, so it will show with black bars. Crop it to ${BILLBOARD.w} × ${BILLBOARD.h} for the best fit.`;
    }
    el.textContent = msg;
    el.className = 'bb-check ' + (ok ? 'ok' : 'warn');
}

function formHTML() {
    const k = KINDS[ctx.kind] || KINDS.other;
    const saved = store.get('wikiSubmitter', {});
    const kindOpts = Object.entries(KINDS).map(([id, v]) => `<option value="${id}" ${id === ctx.kind ? 'selected' : ''}>${wikiView() ? '' : v.emoji + ' '}${esc(v.label)}</option>`).join('');
    return `
        <form id="submitForm" class="submit-form" novalidate>
            <label class="field">What are you sending? <select name="kind">${kindOpts}</select></label>
            ${ctx.kind === 'notice' ? noticeFields() : `
            <label class="field">${k.needsEntry ? 'Which place or thing?' : 'Name, if it has one'}
                <input name="entry" value="${esc(ctx.entry)}" ${k.needsEntry ? 'required' : ''} placeholder="${ctx.kind === 'new' ? 'e.g. a taco truck on Preston' : ''}"></label>`}
            <label class="field">${esc(k.ask)}
                <textarea name="message" rows="${ctx.kind === 'notice' ? 2 : 5}" ${ctx.kind === 'notice' ? '' : 'required'}></textarea></label>
            <div class="field-row">
                <label class="field">Your name, optional <input name="name" value="${esc(saved.name || '')}" autocomplete="name"></label>
                <label class="field">Email or handle, optional <input name="contact" value="${esc(saved.contact || '')}" autocomplete="email"></label>
            </div>
            <p class="fine">Everything is read by a person before it goes on the site. Your name and contact are only used to ask a follow-up, never published.</p>
            <div class="modal-actions">
                <button type="submit" class="btn-tool">${sendLabel()}</button>
            </div>
        </form>`;
}

function sendLabel() {
    if (SUBMIT.googleForm.action) return 'Send it';
    if (SUBMIT.email) return 'Open an email to send';
    return 'Copy it and open the discussion board';
}

export function openSubmit({ kind = 'new', entry = '', list = '' } = {}) {
    ctx = { kind: KINDS[kind] ? kind : 'other', entry, list };
    paint();
    openModal('submitModal');
    setTimeout(() => document.querySelector('#submitForm [name=entry], #submitForm [name=photo], #submitForm textarea')?.focus(), 60);
}

function paint() {
    const k = KINDS[ctx.kind];
    photo = null;
    document.getElementById('submitTitle').textContent = wikiView() ? k.label : `${k.emoji} ${k.label}`;
    document.getElementById('submitSub').textContent = ctx.entry && ctx.kind !== 'new' ? `About ${ctx.entry}${ctx.list ? ` · ${ctx.list}` : ''}` : 'Locals keep this thing right. Thank you.';
    document.getElementById('submitBody').innerHTML = formHTML();
    if (ctx.kind === 'notice') preview();
}

function values(form) {
    const v = Object.fromEntries(new FormData(form).entries());
    Object.keys(v).forEach(k => v[k] = String(v[k]).trim());
    return v;
}

function noticeOf(v) {
    const n = { headline: v.headline, sub: v.sub || undefined, by: v.by || undefined, kind: v.nkind, from: v.from, until: v.until, link: v.link || undefined };
    return JSON.parse(JSON.stringify(n));
}

function preview() {
    const form = document.getElementById('submitForm');
    const c = document.getElementById('noticePreview');
    if (!form || !c) return;
    const v = values(form);
    ['headline', 'sub', 'by'].forEach(f => {
        const el = form.querySelector(`.count[data-for=${f}]`);
        if (el) el.textContent = `${(v[f] || '').length}/${LIMITS[f]}`;
    });
    if (photo) {
        // the billboard letterboxes anything that isn't 2:1 (js/ads.js), so the preview does too
        const x = c.getContext('2d');
        c.width = BILLBOARD.w; c.height = BILLBOARD.h;
        x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
        const k = Math.min(c.width / photo.w, c.height / photo.h);
        const dw = photo.w * k, dh = photo.h * k;
        x.drawImage(photo.img, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
        return;
    }
    drawNotice({ ...noticeOf(v), headline: v.headline || 'YOUR HEADLINE', sub: v.sub || 'and a second line' }, c);
}

function loadPhoto(file) {
    photo = null;
    if (!file) { checkPhoto(); preview(); return; }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { photo = { file, img, w: img.naturalWidth, h: img.naturalHeight }; checkPhoto(); preview(); };
    img.onerror = () => { const el = document.getElementById('bbCheck'); if (el) { el.textContent = "That file didn't open as an image. Try a PNG or JPG."; el.className = 'bb-check warn'; } };
    img.src = url;
}

// The text a person reads in the Sheet / email / discussion
function compose(v) {
    const k = KINDS[ctx.kind];
    const lines = [`[${k.label}]`];
    if (ctx.kind === 'notice') {
        const n = noticeOf(v);
        if (n.until && n.from && (new Date(n.until) - new Date(n.from)) / 864e5 > 30) n.until = new Date(new Date(n.from).getTime() + 30 * 864e5).toISOString().slice(0, 10);
        if (photo) lines.push(`Image: ${photo.file.name} (${photo.w} x ${photo.h}) - ATTACH THIS FILE BEFORE SENDING`);
        if (v.headline) lines.push(`Headline: ${v.headline}`);
        if (v.sub) lines.push(`Second line: ${v.sub}`);
        if (v.by) lines.push(`Signed: ${v.by}`);
        lines.push(`Runs: ${n.from} to ${n.until}`);
        if (v.link) lines.push(`Link: ${v.link}`);
        if (v.message) lines.push('', v.message);
        if (photo) lines.push('', 'To approve: save the image to ads/ as the next number (e.g. 7.png) and run node tools/build.mjs.');
        else lines.push('', 'To approve, paste this into data/notices.json:', JSON.stringify(n));
    } else {
        if (v.entry) lines.push(`About: ${v.entry}${ctx.list ? ` (${ctx.list})` : ''}`);
        lines.push('', v.message);
    }
    if (v.name || v.contact) lines.push('', `From: ${[v.name, v.contact].filter(Boolean).join(' · ')}`);
    lines.push(`Page: ${location.href}`);
    return lines.join('\n');
}

async function send(v) {
    const text = compose(v);
    const subject = `Louisville Wiki: ${KINDS[ctx.kind].label}${v.entry ? ` · ${v.entry}` : v.headline ? ` · ${v.headline}` : photo ? ` · ${photo.file.name}` : ''}`;
    const gf = SUBMIT.googleForm;
    if (gf.action) {
        const body = new URLSearchParams();
        const put = (f, val) => { if (gf.fields[f]) body.append(gf.fields[f], val || ''); };
        put('kind', KINDS[ctx.kind].label);
        put('entry', ctx.kind === 'notice' ? v.headline : v.entry);
        // if the form has no separate questions for name/contact/page, fold them into the message
        put('message', gf.fields.name ? (ctx.kind === 'notice' ? text : v.message) : text);
        put('name', v.name); put('contact', v.contact); put('page', location.href);
        // Google Forms doesn't send CORS headers: the post goes through, we just can't read the reply
        await fetch(gf.action, { method: 'POST', mode: 'no-cors', body });
        return 'sent';
    }
    if (SUBMIT.email) {
        location.href = `mailto:${SUBMIT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
        return 'email';
    }
    try { await navigator.clipboard.writeText(`${subject}\n\n${text}`); } catch (e) { /* no clipboard */ }
    window.open(SUBMIT.discussions, '_blank', 'noopener');
    return 'copied';
}

document.addEventListener('change', (e) => {
    const f = e.target.closest('#submitForm');
    if (!f) return;
    if (e.target.name === 'kind') {
        const keep = values(f);
        ctx.kind = e.target.value;
        if (keep.entry) ctx.entry = keep.entry;
        paint();
        const ta = document.querySelector('#submitForm textarea');
        if (ta && keep.message) ta.value = keep.message;
    } else if (e.target.name === 'photo') loadPhoto(e.target.files?.[0]);
    else if (ctx.kind === 'notice') preview();
});
document.addEventListener('input', (e) => { if (ctx.kind === 'notice' && e.target.closest('#submitForm')) preview(); });

document.addEventListener('submit', async (e) => {
    const f = e.target.closest('#submitForm');
    if (!f) return;
    e.preventDefault();
    const v = values(f);
    const missing = [...f.querySelectorAll('[required]')].find(el => !el.value.trim());
    if (missing) { missing.focus(); missing.reportValidity?.(); return; }
    if (ctx.kind === 'notice' && !photo && !v.headline) {
        const d = f.querySelector('.bb-text'); if (d) d.open = true;
        const el = document.getElementById('bbCheck');
        if (el) { el.textContent = 'Add a photo, or type a headline below.'; el.className = 'bb-check warn'; }
        f.querySelector('[name=photo]')?.focus();
        return;
    }
    store.set('wikiSubmitter', { name: v.name, contact: v.contact });
    const btn = f.querySelector('[type=submit]');
    btn.disabled = true;
    try {
        const how = await send(v);
        closeModal('submitModal');
        toast(how === 'sent' ? 'Got it. A real person reads every one.'
            : how === 'email' ? (photo ? `Your email app should be opening. Attach ${photo.file.name} before you send.` : 'Your email app should be opening with everything filled in.')
                : 'Copied. Paste it into a new post on the discussion board that just opened.', { kicker: '📬 THANK YOU' });
    } catch (err) {
        btn.disabled = false;
        toast('That didn’t go through. Check your connection and try again.', { kicker: '⚠️ HMM' });
    }
});
