# The Louisville Wiki

A wiki, directory and toybox for Louisville, KY: about 1,000 entries across 24 lists (restaurants, bars, parks, history, oddities, events, neighborhoods), plus generators for when you can't decide (bracket maker, bar crawl, history walk, night-out slot machine, bingo, a monthly community bracket). It works offline after the first visit, has no build step for the app itself, and has no trackers.

Live site: https://fartmasterflex.github.io/LouisvilleWiki/

## Run it locally

From the repo root:

    python -m http.server 5502

Then open http://localhost:5502. It has to be served over http, not opened as a file, because the app uses ES modules.

## Where the data lives

Everything on the lists is in `library_data.js`. The field reference and a description of every script are in [`tools/README.md`](tools/README.md).

## Before you commit

    node tools/validate.mjs        # must finish with 0 errors
    node tools/stamp-updated.mjs   # records which lists changed

On push, GitHub Actions rebuilds the generated files: the static pages in `list/`, `sitemap.xml` and `reddit/`. Don't hand-edit those; change the data or `tools/build.mjs` instead.

## Add a place

1. Add the entry to the right list in `library_data.js`.
2. Run `node tools/validate.mjs`.
3. Run `node tools/geocode.mjs` to give it a map pin.
4. Run the pre-commit steps above.

## Report a wrong or closed listing

Open a thread in GitHub Discussions on this repo, or use the "Discuss" button on any list in the site.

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
