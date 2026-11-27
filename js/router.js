// --- js/router.js ---
// Real page addresses instead of #/ links:
//   ./                     home
//   list/<slug>/           a list, a gathered list (free, rainy-day…) or the Dining database
//   list/<slug>/#<entry>   …scrolled to one entry
//   hood/<slug>/           a neighborhood
//   lists/  decide/  near/  play/
// Every one of these is a real file (tools/build.mjs writes them, each with
// <base href> pointing at the site root), so links work in texts, search
// engines and with JavaScript off. Inside the app, clicks are handled here
// without a page load.

// The site root, from <base href> (which the build sets per page)
export const ROOT = new URL(document.querySelector('base')?.href || './', location.href).href;

export const href = {
    home: () => '',
    list: (slug, entry) => `list/${slug}/` + (entry ? `#${entry}` : ''),
    hood: (slug) => `hood/${slug}/`,
    page: (name) => `${name}/`,
};

// What page is this? { name: 'home'|'list'|'hood'|'lists'|'decide'|'near'|'play', slug?, entry? }
export function parse(url = location.href) {
    const u = new URL(url, ROOT);
    let rest = u.href.startsWith(ROOT) ? u.href.slice(ROOT.length) : u.pathname.replace(/^\//, '');
    rest = rest.split('#')[0].split('?')[0].replace(/index\.html$/, '');
    const parts = rest.split('/').filter(Boolean).map(decodeURIComponent);
    const entry = u.hash.length > 1 && !u.hash.startsWith('#/') ? decodeURIComponent(u.hash.slice(1)) : null;
    if (!parts.length) return { name: 'home', legacy: u.hash.startsWith('#/') ? u.hash : null };
    if (parts[0] === 'list' && parts[1]) return { name: 'list', slug: parts[1], entry };
    if (parts[0] === 'list') return { name: 'lists' };
    if (parts[0] === 'hood' && parts[1]) return { name: 'hood', slug: parts[1], entry };
    if (['lists', 'decide', 'near', 'play'].includes(parts[0])) return { name: parts[0] };
    return { name: 'missing', path: rest };
}

let onRoute = () => { };
export function setRouteHandler(fn) { onRoute = fn; }

// Go somewhere inside the site without a page load
export function go(path, { replace = false } = {}) {
    const url = new URL(path, ROOT).href;
    if (replace) history.replaceState(null, '', url);
    else if (url !== location.href) history.pushState(null, '', url);
    onRoute({ pushed: !replace });
}

// Same-site links: route them here. New tabs, downloads, other sites and #jumps behave normally.
document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download') || a.dataset.native !== undefined) return;
    const raw = a.getAttribute('href');
    if (raw.startsWith('#')) {
        // with <base href>, "#x" would mean the home page; treat it as a jump on this page
        e.preventDefault();
        const id = decodeURIComponent(raw.slice(1));
        if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
    }
    const url = new URL(a.href);
    if (url.origin !== location.origin || !url.href.startsWith(ROOT)) return;
    if (/\.(png|jpe?g|json|xml|txt|md|pdf|zip)$/i.test(url.pathname)) return;
    e.preventDefault();
    const samePage = url.href.split('#')[0] === location.href.split('#')[0];
    if (samePage && url.hash) {
        history.replaceState(null, '', url.href);
        onRoute({ hashOnly: true });
        return;
    }
    go(url.href);
});
window.addEventListener('popstate', () => onRoute({ pop: true }));
