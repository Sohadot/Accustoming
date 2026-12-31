# Accustoming

The digital exhibition at [accustoming.com](https://accustoming.com/).

**Where Intelligences Keep Accustoming Themselves to One Another.**

## The idea

Two edges keep meeting. One is made only of curves, the other only of straight lines. At each meeting each gives up a small part of what does not fit, and its earlier shape stays behind it as a line. The space between them narrows and never closes, and neither turns into the other.

The visitor is part of it. The page counts browsing sessions, up to sixty, in the visitor's own browser, and the first screen shows a line for each earlier one. Reloading in the same tab does not add a meeting. If the browser blocks or clears storage, the count starts over. The visitor can erase it from the page.

## What is here

- `site/` is the complete site: HTML, CSS and JavaScript with no build step, no dependencies and no external requests.
  - `assets/seam.js` is the rule behind every drawing. It is fixed and seeded, so a given meeting always looks the same. It draws an idea and does not model any AI system.
  - `assets/captions.js` words the outcome of each way of meeting.
  - `assets/visits.js` counts the visitor's meetings and words the message about them.
  - `assets/exhibition.js` puts the drawings on the page and runs the visitor's controls.
  - `framework/`, `manifesto/`, `ontology/` and `methodology/` are the reading pages, styled by `assets/reading.css`. They need no JavaScript. The text stands between the two edges, each page at a later meeting than the one before.
- `tools/` makes the generated files: `stills.mjs` the drawings shown without JavaScript, the edges beside the reading pages and the mark, `wordmark.py` the outlines of the wordmark. `ready.mjs` stops publishing while a reading page is unfinished.
- `tests/` checks that what the page says about its drawings is true of them.

## Look at it

```
python3 -m http.server -d site 8000
node --test tests/*.test.mjs
```

## Identity

| | | |
|---|---|---|
| Curve | `#c4bdd0` | The curved body, a lilac grey |
| Facet | `#2b2a18` | The angular body, an olive black, and text on light grounds |
| Open | `#f7f4f1` | The space between them, a pearl white, and text on Facet |

Violet and yellow are opposites, so the two bodies share no hue. Each is drawn on with the other's colour, and where the lines gather the two read as a shared grey. The colours are defined once, in `exhibition.css`; run `node tools/stills.mjs` after changing them.

The wordmark crosses the seam between *Accustom* and *ing*. *Accustom* is solid; each letter of *ing* is lighter and more flared than the one before. The typeface is [Commissioner](https://github.com/kosbarts/Commissioner), subset and self-hosted under the SIL Open Font License.

## The reading pages

Each page carries the complete text of version 1.0. Do not reword a page on its own: change the text first, then the page. Wrap each table in `<div class="table" role="region" aria-label="…" tabindex="0">`. `node tools/ready.mjs` checks that no page is unfinished, hidden from search engines or missing from `sitemap.xml`, and that each links to the published paper.

The paper is a separate work: Sohadot, *Accustoming: The Relational Becoming of Distinct Intelligences*, version 1.0, 2026, [10.5281/zenodo.25842222](https://doi.org/10.5281/zenodo.25842222). The link names that version. If a new version is published, change it in the pages, `tools/ready.mjs` and the test.

## Publishing

Merging does not publish. The `Publish site` workflow is started by hand and needs the Pages source set to GitHub Actions. The custom domain is set in the repository's Pages settings.
