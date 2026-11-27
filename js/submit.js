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
    notice: { label: 'Put up a billboard notice', emoji: '📣', ask: 'Anything else we should know? (Approval takes a few days.)', needsEntry: false },
    other: { label: 'Something else', emoji: '💬', ask: 'Go ahead.', needsEntry: false },
};

let ctx = { kind: 'new', entry: '', list: '' };

const today = () => new Date().toISOString().slice(0, 10);
const plusDays = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

function noticeFields() {
    const kinds = Object.entries(NOTICE_KINDS).filter(([k]) => k !== 'ad')
        .map(([k, v]) => `<option value="${k}">${esc(v.label.toLowerCase())}</option>`).join('');
    return `
        <fieldset class="sub-notice">
            <legend>Your notice</legend>
            <canvas id="noticePreview" class="notice-preview" width="1024" height="512" aria-label="Preview of your notice on the billboard"></canvas>
            <label class="field">Kind <select name="nkind">${kinds}</select></label>
            <label class="field">Headline <span class="count" data-for="headline"></span>
                <input name="headline" maxlength="${LIMITS.headline}" required placeholder="LOST: ORANGE CAT"></label>
            <label class="field">Second line <span class="count" data-for="sub"></span>
                <input name="sub" maxlength="${LIMITS.sub}" placeholder="Answers to Biscuit · Schnitzelburg"></label>
            <label class="field">Signed <span class="count" data-for="by"></span>
                <input name="by" maxlength="${LIMITS.by}" placeholder="The Eagan family"></label>
            <div class="field-row">
                <label class="field">From <input type="date" name="from" value="${today()}"></label>
                <label class="field">Until <input type="date" name="until" value="${plusDays(14)}"></label>
            </div>
            <label class="field">Link, optional <input name="link" type="url" placeholder="https://"></label>
            <p class="fine">No ads for chains, nothing political, nothing mean. Notices run for up to 30 days and show on the skyline billboard and the Play page.</p>
        </fieldset>`;
}

function formHTML() {
    const k = KINDS[ctx.kind] || KINDS.other;
    const saved = store.get('wikiSubmitter', {});
    const kindOpts = Object.entries(KINDS).map(([id, v]) => `<option value="${id}" ${id === ctx.kind ? 'selected' : ''}>${v.emoji} ${esc(v.label)}</option>`).join('');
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
    setTimeout(() => document.querySelector('#submitForm [name=entry], #submitForm [name=headline], #submitForm textarea')?.focus(), 60);
}

function paint() {
    const k = KINDS[ctx.kind];
    document.getElementById('submitTitle').textContent = `${k.emoji} ${k.label}`;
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
    drawNotice({ ...noticeOf(v), headline: v.headline || 'YOUR HEADLINE', sub: v.sub || 'and a second line' }, c);
}

// The text a person reads in the Sheet / email / discussion
function compose(v) {
    const k = KINDS[ctx.kind];
    const lines = [`[${k.label}]`];
    if (ctx.kind === 'notice') {
        const n = noticeOf(v);
        if (n.until && n.from && (new Date(n.until) - new Date(n.from)) / 864e5 > 30) n.until = new Date(new Date(n.from).getTime() + 30 * 864e5).toISOString().slice(0, 10);
        lines.push(`Headline: ${v.headline}`);
        if (v.sub) lines.push(`Second line: ${v.sub}`);
        if (v.by) lines.push(`Signed: ${v.by}`);
        lines.push(`Runs: ${n.from} to ${n.until}`);
        if (v.link) lines.push(`Link: ${v.link}`);
        if (v.message) lines.push('', v.message);
        lines.push('', 'To approve, paste this into data/notices.json:', JSON.stringify(n));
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
    const subject = `Louisville Wiki: ${KINDS[ctx.kind].label}${v.entry ? ` · ${v.entry}` : v.headline ? ` · ${v.headline}` : ''}`;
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
    } else if (ctx.kind === 'notice') preview();
});
document.addEventListener('input', (e) => { if (ctx.kind === 'notice' && e.target.closest('#submitForm')) preview(); });

document.addEventListener('submit', async (e) => {
    const f = e.target.closest('#submitForm');
    if (!f) return;
    e.preventDefault();
    const v = values(f);
    const missing = [...f.querySelectorAll('[required]')].find(el => !el.value.trim());
    if (missing) { missing.focus(); missing.reportValidity?.(); return; }
    store.set('wikiSubmitter', { name: v.name, contact: v.contact });
    const btn = f.querySelector('[type=submit]');
    btn.disabled = true;
    try {
        const how = await send(v);
        closeModal('submitModal');
        toast(how === 'sent' ? 'Got it. A real person reads every one.'
            : how === 'email' ? 'Your email app should be opening with everything filled in.'
                : 'Copied. Paste it into a new post on the discussion board that just opened.', { kicker: '📬 THANK YOU' });
    } catch (err) {
        btn.disabled = false;
        toast('That didn’t go through. Check your connection and try again.', { kicker: '⚠️ HMM' });
    }
});
