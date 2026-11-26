// --- js/play.js ---
// The one door to the toybox: games, the community notice board, and the
// skyline's tricks. Everything fun lives here so the rest of the site can be quiet.
import { escapeHtml as esc } from './utils.js';
import { href } from './router.js';
import { crumbs, risoHead, content } from './ui.js';
import { foundCount, SECRETS } from './secrets.js';
import { state } from './state.js';

const TOYS = [
    { tool: 'monthly', emoji: '🏆', title: 'Bracket of the Month', text: 'Everybody gets the same 16. Pick winners, post your vote code, the city decides.', colors: ['#ffe800', '#e5484d'] },
    { tool: 'bracket', emoji: '🗂️', title: 'Bracket Maker', text: 'Any list, your Sweet 16, one champion. Saves as an image for the group chat.', colors: ['#ff48b0', '#0078bf'] },
    { tool: 'bingo', emoji: '🃏', title: 'Weird Louisville Bingo', text: 'Pope Lick sightings, “what high school,” a bat downtown. Add your own squares.', colors: ['#00a95c', '#ff6c2f'] },
    { tool: 'stickers', emoji: '🗝️', title: 'The Vault', text: () => `${foundCount()} of ${SECRETS.length} secrets found. The skyline, the search box and the footer all hide things.`, colors: ['#141414', '#ffe800'] },
];

export async function renderPlay() {
    state.currentCategory = '';
    content().innerHTML = `
    <div class="view play-page">
        ${crumbs([['Play']])}
        ${risoHead({ emoji: '🎡', title: 'Play', kicker: 'The toybox', desc: 'Games, the community notice board, and the skyline up top (click things in it).', colors: ['#ff48b0', '#ffe800'] })}

        <section class="band" aria-labelledby="toysH">
            <h2 id="toysH" class="band-title">Games</h2>
            <div class="toys">
                ${TOYS.map(t => `
                <button type="button" class="toy" data-action="tool" data-tool="${t.tool}" style="--ink1:${t.colors[0]};--ink2:${t.colors[1]}">
                    <span class="toy-e" aria-hidden="true">${t.emoji}</span>
                    <b>${esc(t.title)}</b>
                    <span>${esc(typeof t.text === 'function' ? t.text() : t.text)}</span>
                </button>`).join('')}
                <a class="toy" href="${href.page('decide')}" style="--ink1:#0078bf;--ink2:#82d8d5">
                    <span class="toy-e" aria-hidden="true">🎰</span>
                    <b>Decide for me</b>
                    <span>Pull the lever: dinner, a night out or a walk, anywhere in town.</span>
                </a>
            </div>
        </section>

        <section class="band" aria-labelledby="boardH">
            <div class="band-head">
                <h2 id="boardH" class="band-title">The notice board</h2>
                <button type="button" class="chip" data-action="submit" data-kind="notice">📣 Put up a notice</button>
            </div>
            <p class="muted">Lost pets, yard sales, shout-outs, neighborhood news. Free. Every notice is approved by hand and runs on the skyline billboard for up to 30 days.</p>
            <div class="notices" id="noticeBoard"><p class="muted">Loading the board…</p></div>
        </section>

        <section class="band" aria-labelledby="skyH">
            <h2 id="skyH" class="band-title">The skyline</h2>
            <p class="muted">Everything up top is clickable. Or use these:</p>
            <div class="sky-keys">
                <button type="button" class="chip" data-hero="bridge">🌉 Bridge lights</button>
                <button type="button" class="chip" data-hero="belle">🚢 Toot the Belle</button>
                <button type="button" class="chip" data-hero="billboard">🪧 Next billboard</button>
                <button type="button" class="chip" data-hero="bat">⚾ Swing the bat</button>
                <button type="button" class="chip" data-hero="horse">🐎 The horse</button>
                <button type="button" class="chip" data-hero="fleur">⚜️ Spin the fleur-de-lis</button>
                <button type="button" class="chip" data-hero="island">🏝️ The island</button>
                <button type="button" class="chip" data-hero="night">🌙 Sun / moon</button>
            </div>
        </section>
    </div>`;

    const board = document.getElementById('noticeBoard');
    try {
        const { loadNotices, drawNotice, KINDS } = await import('./notices.js');
        await document.fonts?.ready;
        const list = await loadNotices();
        if (!document.body.contains(board)) return;
        board.innerHTML = list.length ? '' : '<p class="muted">Nothing up right now. Be the first.</p>';
        list.forEach(n => {
            const fig = document.createElement('figure');
            fig.className = 'notice';
            const c = drawNotice(n);
            c.setAttribute('role', 'img');
            c.setAttribute('aria-label', `${KINDS[n.kind]?.label || 'Notice'}: ${n.headline}${n.sub ? '. ' + n.sub : ''}`);
            fig.appendChild(c);
            const cap = document.createElement('figcaption');
            cap.innerHTML = `${n.by ? esc(n.by) + ' · ' : ''}up until ${esc(n.until || 'whenever')}${n.link ? ` · <a href="${esc(n.link)}" target="_blank" rel="noopener nofollow">link</a>` : ''}`;
            fig.appendChild(cap);
            board.appendChild(fig);
        });
    } catch (e) {
        board.innerHTML = '<p class="muted">The board is taking a nap. Try again in a bit.</p>';
    }
}
