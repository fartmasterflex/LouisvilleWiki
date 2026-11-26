# The Louisville Wiki

The locals' guide to Louisville, KY: about 1,000 entries across 25 lists (restaurants, bars, parks, history, oddities, events, neighborhoods), a Dining database you can filter by featured dish and compare side by side, gathered lists (Free, Rainy Day, Cheap Date…), a page per neighborhood, "Decide for me", "Near me", and a toybox (brackets, bingo, the Vault, the community notice board on the 3D billboard). It works offline after the first visit, has no server, and has no trackers.

Live site: https://fartmasterflex.github.io/LouisvilleWiki/

## Run it locally

From the repo root:

    python -m http.server 5502

Then open http://localhost:5502. It has to be served over http, not opened as a file, because the app uses ES modules.

## Where the data lives

- `data/lists/<slug>.json`: one file per list (title, emoji, its two riso ink colors, description, sections). Gathered lists (`"type": "gathered"`) collect every entry with their `tag`.
- `data/entries/<slug>.json`: one file per place or thing. Its `tags` say which lists it's on (and badges like `patio`, `dogs`, `cash`, `late`); `sections` says where it sits on each list.
- `data/notices.json`: the community notice board.

`library_data.js` and `js/coordinates.js` are compiled from `data/` by `node tools/build.mjs`. Don't edit them by hand. The field reference and a description of every script are in [`tools/README.md`](tools/README.md).

Entry fields you might add by hand: `note` (the one-line take), `tips` (insider tips, a list), `say` (how to pronounce it), `checked` (the date someone confirmed it's still open), `then`/`now` (photos: `{ "src", "year", "credit" }`, public-domain or licensed only), `audio` (an oral history: `{ "src", "credit" }`), `memories` (`[{ "text", "by" }]`, for Lost Louisville).

## Before you commit

    node tools/validate.mjs        # must finish with 0 errors
    node tools/stamp-updated.mjs   # records which lists changed

    node tools/build.mjs           # compiles data/ and rebuilds every page

On push, GitHub Actions also runs the build and commits the generated files: `library_data.js`, the pages in `list/`, `hood/`, `lists/`, `decide/`, `near/`, `play/`, `404.html`, `sitemap.xml` and `reddit/`. Don't hand-edit those; change the data, `index.html` (the template every page is made from) or `tools/build.mjs` instead.

## Addresses

Every page is a real address (`list/parks/`, `hood/nulu/`, `list/parks/#cherokee-park`), and every link inside the site is relative, so the site works on any domain. When you move to your own domain, change `SITE` in `js/config.js` (share links, canonical URLs and the sitemap use it) and rebuild. Old `#/c/...` and `#/p/...` links still work: they redirect.

## Add a place

1. Add `data/entries/<slug>.json` with its `name`, `tags` and `sections` (copy a neighbor on the same list).
2. Run `node tools/validate.mjs`.
3. Run `node tools/geocode.mjs` to give it a map pin.
4. Run the pre-commit steps above.

## Submissions (tips, fixes, "it closed", billboard notices)

There's no server. Every "Suggest", "Add a tip", "Closed? Tell us" and "Put up a notice" button opens one form that sends to a Google Form you own. Setup takes about ten minutes: see [`SUBMISSIONS.md`](SUBMISSIONS.md). Until it's set up, the form copies the message and opens GitHub Discussions.

## Is it still open?

`node tools/stale.mjs` lists entries nobody has checked in 270 days. A GitHub Action runs it on the 1st of every month (see the run's summary page). When you confirm a place, set `"checked": "YYYY-MM-DD"` in its entry; the site shows "Checked Nov 26, 2026" under it.

## Offline support

`sw.js` is the service worker. Pages and scripts are fetched network-first (so a new deploy shows up right away) and the last copy is kept for offline use. Bump `VERSION` in `sw.js` and the `?v=` stamps in `index.html` when you ship a change you want everyone to pick up.

## Credits

Bundled in `vendor/` (each has its license file next to it):

- three.js, MIT License
- Leaflet, BSD 2-Clause License
- html2canvas, MIT License
- Archivo Black and Space Mono, SIL Open Font License
- Permanent Marker, Apache License 2.0

Map data (c) OpenStreetMap contributors.
