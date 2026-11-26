// --- js/main.js ---
// Boot: routes, the page-wide click actions, and the 3D skyline header.
import { initTheme, toggleTheme, currentTheme, renderHome, renderIndex, renderList, renderPreset, onBeenClick, reshuffle, focusEntry, content, crumbs, risoHead } from './ui.js';
import { wikiData, keyOfSlug, slugOf, emojiOf, colorsOf, PRESETS, presetSections } from './data.js';
import { parse, go, href, setRouteHandler, ROOT } from './router.js';
import { toggleRow, takeOf, placeOf, findById } from './entries.js';
import { toggleMapPanel } from './listmap.js';
import { bindSearch } from './search.js';
import { openBracketSetup, initBracket } from './bracket.js';
import { openMonthly } from './monthly.js';
import { openBingo, initBingo } from './bingo.js';
import { initEasterEggs, setHero, onHeroEgg } from './easter_eggs.js';
import { updateBadge, openStickerBook, resetSecrets } from './secrets.js';
import { setSound } from './audio.js';
import { state } from './state.js';
import { SITE } from './config.js';
import { openModal, closeModal, topModal, prefersReducedMotion, store, toast, escapeHtml as esc } from './utils.js';

let hero = null;
let lastPage = null;
let homeScroll = 0;

// ---------------------------------------------------------------
// ROUTES
// ---------------------------------------------------------------
// Old links (#/c/<slug>/<index>, #/p/<id>) still work: they're turned into real addresses
function legacy(hash) {
    const m = hash.match(/^#\/c\/([^/]+)(?:\/([^/]+))?/);
    if (m) {
        const slug = decodeURIComponent(m[1]);
        const key = keyOfSlug(slug);
        let entry = m[2] ? decodeURIComponent(m[2]) : null;
        if (key && entry && /^\d+$/.test(entry)) entry = wikiData[key].items[+entry]?.id || null;
        return href.list(slug, entry);
    }
    const p = hash.match(/^#\/p\/([^/]+)/);
    if (p) {
        const id = decodeURIComponent(p[1]);
        return PRESETS[id]?.hood ? href.hood(id.replace(/^hood-/, '')) : href.list(id);
    }
    return '';
}

const TITLE = 'The Louisville Wiki';
let leaving = null;

async function route({ hashOnly = false, pop = false } = {}) {
    const r = parse();
    if (r.name === 'home' && r.legacy) { const to = legacy(r.legacy); go(to, { replace: true }); return; }
    // list/hood-nulu/ was a gathered list before neighborhoods got their own pages
    if (r.name === 'list' && /^hood-/.test(r.slug) && PRESETS[r.slug]) { go(href.hood(r.slug.slice(5)) + (r.entry ? '#' + r.entry : ''), { replace: true }); return; }

    const page = `${r.name}/${r.slug || ''}`;
    if (hashOnly && page === lastPage) { if (r.entry) focusEntry(r.entry); return; }
    if (lastPage === 'home/') homeScroll = scrollY;
    leaving?.(); leaving = null;

    const home = r.name === 'home';
    if (lastPage === null) {
        // first paint: no hero animation
        document.body.classList.add('no-hero-anim');
        requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove('no-hero-anim')));
    }
    document.body.classList.toggle('is-compact', !home);
    document.body.dataset.page = r.name;
    hero?.setCompact(!home);

    let title = TITLE;
    if (home) {
        renderHome();
        bindSearch();
    } else if (r.name === 'list') {
        const key = keyOfSlug(r.slug);
        if (key === 'Dining Directory') {
            const { renderDining } = await import('./dining.js');
            renderDining(r.entry);
            title = `Dining database · ${TITLE}`;
        } else if (key) {
            renderList(key, r.entry);
            title = `${key} · ${TITLE}`;
        } else if (PRESETS[r.slug]) {
            renderPreset(r.slug, r.entry);
            title = `${PRESETS[r.slug].title} · ${TITLE}`;
        } else missing();
    } else if (r.name === 'hood') {
        const { renderHood, areaOfSlug } = await import('./hood.js');
        if (areaOfSlug(r.slug)) { renderHood(r.slug, r.entry); title = `${areaOfSlug(r.slug)} · ${TITLE}`; } else missing();
    } else if (r.name === 'lists') {
        renderIndex(); title = `Every list · ${TITLE}`;
    } else if (r.name === 'decide') {
        const { renderDecide, leaveDecide } = await import('./decide.js');
        renderDecide(); leaving = leaveDecide; title = `Decide for me · ${TITLE}`;
    } else if (r.name === 'near') {
        const { renderNear } = await import('./near.js');
        renderNear(); title = `Near me · ${TITLE}`;
    } else if (r.name === 'play') {
        const { renderPlay } = await import('./play.js');
        renderPlay(); title = `Play · ${TITLE}`;
    } else missing();

    document.title = title;
    paintTabs(r.name === 'list' && keyOfSlug(r.slug) === 'Dining Directory' ? 'dining' : r.name);
    if (home && pop && lastPage && lastPage !== 'home/') requestAnimationFrame(() => scrollTo({ top: homeScroll, behavior: 'instant' }));
    else if (!r.entry && !pop) scrollTo({ top: 0, behavior: 'instant' });
    if (lastPage !== null && !r.entry) content().focus({ preventScroll: true });
    lastPage = page;
    window.dispatchEvent(new Event('wiki:rendered'));
}

function missing() {
    content().innerHTML = `<div class="view">${crumbs([['Not here']])}${risoHead({ emoji: '🕳️', title: 'Nothing here', desc: 'That page moved, closed, or never existed. Like the Louisville Zoo’s monorail.', colors: ['#141414', '#e5484d'], actions: `<a class="chip" href="${href.home()}">Go home</a><a class="chip" href="${href.page('lists')}">Every list</a>` })}</div>`;
}

function paintTabs(name) {
    const which = { dining: 'dining', home: 'home', lists: 'lists', list: 'lists', hood: 'lists', decide: 'decide', near: 'near', play: 'play' }[name];
    document.querySelectorAll('[data-tab]').forEach(t => {
        const on = t.dataset.tab === which || (which === 'dining' && t.dataset.tab === 'lists' && !!t.closest('.tabbar'));
        if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
    });
}

// ---------------------------------------------------------------
// ACTIONS
// ---------------------------------------------------------------
const TOOLS = { bracket: openBracketSetup, monthly: openMonthly, bingo: openBingo, stickers: openStickerBook };

async function share(url = location.href.split('#')[0]) {
    const title = document.title;
    try {
        if (navigator.share) { await navigator.share({ title, url }); return; }
        await navigator.clipboard.writeText(url);
        toast('Link copied.', { kicker: '🔗 SHARE' });
    } catch (e) { /* share sheet dismissed */ }
}

// The entries a poster prints, for the page you're on
async function posterFor(kind, slug) {
    const { downloadPoster } = await import('./poster.js');
    const short = (cat, item) => [takeOf(cat, item), placeOf(item)].filter(Boolean)[0] || '';
    let opts;
    if (kind === 'list') {
        const key = keyOfSlug(slug);
        let items = wikiData[key].items.filter(i => i.name && !i.header && !i.closed);
        if (key === 'Dining Directory') {
            const { diningFiltered } = await import('./dining.js');
            items = diningFiltered();
        }
        opts = { title: key === 'Dining Directory' ? 'Where to eat' : key, emoji: emojiOf(key), colors: colorsOf(key), entries: items.map(i => ({ name: i.name, sub: short(key, i) })) };
    } else {
        const id = kind === 'hood' ? 'hood-' + slug : slug;
        const p = PRESETS[id];
        opts = { title: p.hood || p.title, emoji: p.emoji, colors: p.colors, entries: presetSections(id).flatMap(s => s.entries).map(e => ({ name: e.item.name, sub: short(e.cat, e.item) })) };
    }
    // only print what's showing when a filter is on
    const visible = new Set([...document.querySelectorAll('.split-list .row:not([hidden])')].map(r => r.dataset.name));
    if (kind !== 'list' || keyOfSlug(slug) !== 'Dining Directory') {
        const all = document.querySelectorAll('.split-list .row').length;
        if (visible.size && visible.size < all) opts.entries = opts.entries.filter(e => visible.has(e.name));
    }
    await downloadPoster(opts);
}

document.addEventListener('click', async (e) => {
    const a = e.target.closest('[data-action]');
    if (!a) return;
    const act = a.dataset.action;
    switch (act) {
        case 'expand': toggleRow(a.closest('.row')); break;
        case 'been': onBeenClick(a); break;
        case 'reshuffle': reshuffle(); break;
        case 'toggle-map': toggleMapPanel(); break;
        case 'tool': TOOLS[a.dataset.tool]?.(); break;
        case 'stickers': openStickerBook(); break;
        case 'share': share(); break;
        case 'poster': posterFor(a.dataset.kind, a.dataset.slug); break;
        case 'copy-link': {
            const url = new URL(a.dataset.href, ROOT).href;
            try { await navigator.clipboard.writeText(url); toast('Link copied.', { kicker: '🔗' }); } catch (err) { prompt('Copy this link:', url); }
            break;
        }
        case 'submit': {
            const { openSubmit } = await import('./submit.js');
            const list = a.dataset.list ? (keyOfSlug(a.dataset.list) || PRESETS[a.dataset.list]?.title || '') : (a.closest('.row')?.dataset.cat || state.currentCategory || '');
            openSubmit({ kind: a.dataset.kind, entry: a.dataset.entry || '', list });
            break;
        }
    }
});

// Bracket of the Month posts votes in its own GitHub Discussions thread
window.addEventListener('wiki:board', (e) => openGiscus(e.detail));
let giscusTerm = null;
function openGiscus({ term, title }) {
    openModal('giscusModal');
    document.getElementById('giscusTitle').textContent = `💬 ${title}`;
    if (giscusTerm === term) return;
    giscusTerm = term;
    const s = document.createElement('script');
    s.src = 'https://giscus.app/client.js';
    Object.entries({
        'data-repo': 'FartmasterFlex/LouisvilleWiki',
        'data-repo-id': 'R_kgDORVhqTg',
        'data-category': 'Announcements',
        'data-category-id': 'DIC_kwDORVhqTs4C4Lr2',
        'data-mapping': 'specific', 'data-term': term,
        'data-strict': '0', 'data-reactions-enabled': '1', 'data-emit-metadata': '0',
        'data-input-position': 'top',
        'data-theme': currentTheme() === 'dark' ? 'dark' : 'light',
        'data-lang': 'en',
    }).forEach(([k, v]) => s.setAttribute(k, v));
    s.crossOrigin = 'anonymous';
    s.async = true;
    const mount = document.getElementById('giscusMount');
    mount.innerHTML = '';
    mount.appendChild(s);
}

document.addEventListener('input', (e) => {
    // then/now photo slider
    if (e.target.classList.contains('ba-range')) e.target.closest('.ba')?.style.setProperty('--pos', e.target.value + '%');
});

document.addEventListener('keydown', (e) => {
    const typing = e.target && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
    if (e.key === 'Escape' && topModal()) { closeModal(topModal()); return; }
    if (typing || topModal()) return;
    if (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        const focus = () => {
            const s = document.getElementById('globalSearch');
            if (!s) return;
            s.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
            s.focus({ preventScroll: true });
        };
        if (document.getElementById('globalSearch')) focus();
        else { go(href.home()); setTimeout(focus, 80); }
    }
});

// The search tab: on home it focuses the box, elsewhere it goes home first
document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab="home"][data-search]');
    if (!t || parse().name !== 'home') return;
    e.preventDefault();
    const s = document.getElementById('globalSearch');
    s?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
    s?.focus({ preventScroll: true });
}, true);

function bindStatic() {
    document.getElementById('themeToggleBtn')?.addEventListener('click', toggleTheme);
    document.getElementById('stickerBookBtn')?.addEventListener('click', openStickerBook);
    document.getElementById('resetSecretsBtn')?.addEventListener('click', () => {
        if (confirm('Forget every secret you’ve found?')) resetSecrets();
    });
    const soundBtn = document.getElementById('soundBtn');
    const paintSound = () => {
        soundBtn.textContent = state.soundOn ? '🔊 sound on' : '🔇 sound off';
        soundBtn.setAttribute('aria-pressed', state.soundOn);
    };
    soundBtn?.addEventListener('click', () => { setSound(!state.soundOn); paintSound(); });
    if (soundBtn) paintSound();
    // letter spans for the title wiggle
    const lou = document.querySelector('.t-lou');
    if (lou) lou.innerHTML = [...lou.textContent.trim()].map(c => `<span class="ch">${c}</span>`).join('');
}

// Nightlife mode: the dark theme also reorders home ("open late" first), so repaint it
window.addEventListener('wiki:theme', (e) => {
    hero?.setNight(e.detail === 'dark');
    if (parse().name === 'home' && lastPage) { renderHome(); bindSearch(); }
});

// ---------------------------------------------------------------
// 3D HERO
// ---------------------------------------------------------------
// Lite 3D: 1x pixels, no bloom, 30 fps. On by itself for Save-Data, slow
// connections, small devices and low battery; the footer chip overrides.
async function wantsLite() {
    const saved = store.get('wikiLite', null);
    if (saved !== null) return saved;
    const c = navigator.connection;
    if (c && (c.saveData || /(^|-)2g|3g/.test(c.effectiveType || ''))) return true;
    if ((navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2)) return true;
    try {
        const b = await navigator.getBattery?.();
        if (b && !b.charging && b.level < 0.2) return true;
    } catch (e) { /* no battery API */ }
    return false;
}
let liteOn = false;
function paintLite() {
    const b = document.getElementById('liteBtn');
    if (!b) return;
    b.textContent = liteOn ? '⚡ lite 3D: on' : '⚡ lite 3D: off';
    b.setAttribute('aria-pressed', liteOn);
}

async function initHero() {
    const heroEl = document.getElementById('hero');
    const canvas = document.getElementById('heroCanvas');
    liteOn = await wantsLite();
    paintLite();
    try {
        const { hasWebGL, loadThree } = await import('./three/core.js');
        if (!hasWebGL()) return;
        await loadThree();
        const { createHero } = await import('./three/hero.js');
        hero = createHero({
            canvas,
            container: heroEl,
            night: currentTheme() === 'dark',
            neon: state.neonOn,
            compact: document.body.classList.contains('is-compact'),
            reducedMotion: prefersReducedMotion(),
            lite: liteOn,
            on: {
                egg: onHeroEgg,
                toggleTheme,
                interacted: () => heroEl.classList.add('hint-done'),
            },
        });
        setHero(hero);
        requestAnimationFrame(() => heroEl.classList.add('gl-ready'));
    } catch (e) {
        console.warn('3D hero unavailable — showing the flat skyline.', e);
    }
}

// Buttons for the skyline's clickable things (keyboard, screen readers, the Play page)
document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-hero]');
    if (!b) return;
    if (b.dataset.hero === 'night') toggleTheme();
    else {
        if (!document.body.classList.contains('is-compact')) document.getElementById('hero')?.scrollIntoView({ behavior: 'smooth' });
        hero?.act?.(b.dataset.hero);
    }
});

document.getElementById('liteBtn')?.addEventListener('click', () => {
    liteOn = !liteOn;
    store.set('wikiLite', liteOn);
    paintLite();
    if (hero) { hero.dispose(); hero = null; initHero(); }
});

// Offline support (network-first, so new data shows up right away)
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => navigator.serviceWorker.register(new URL('sw.js', ROOT)).catch(() => { }));
}

initTheme();
bindStatic();
initBracket();
initBingo();
initEasterEggs();
updateBadge();
setRouteHandler(route);
route();
const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 200));
if (document.readyState === 'complete') idle(initHero, { timeout: 2500 });
else window.addEventListener('load', () => idle(initHero, { timeout: 2500 }), { once: true });

Object.assign(window, { toggleTheme, openModal, closeModal, SITE });
