# Bandariya Investigation Bureau

A private, mobile-first roast experience for Anamika. The static site stores only temporary progress in the current browser session.

## Requirements

- Node.js 22.12 or newer

## Run locally

Run `npm.cmd install`, then `npm.cmd run dev`, and open the URL printed by Vite.

## Verify

Run `npm.cmd run check`.

## Build

Run `npm.cmd run build`. The deployable output is in `dist/`.

## Where the jokes live

Every line of copy is in [`src/content/case-copy.js`](src/content/case-copy.js). Edit it and the whole site updates — nothing else invents text. That file also documents the hard content boundaries, which are enforced by a test in `tests/unit/shell.test.js`.

The progressively revealed beats (forensic readout, deliberation log, ending) also exist as plain markup in `index.html` so the page reads as a complete case file with JavaScript off. A unit test asserts the two stay in sync.

## Privacy boundary

The page uses `noindex`, has no analytics, and sends no interaction data. An unlisted URL is not authentication. Configure host-level password protection if strict access control is required.

One gap: the three typefaces load from Google Fonts, so opening the page tells Google the visitor's IP and user agent. Self-hosting the fonts would close that and remove the only third-party request.
