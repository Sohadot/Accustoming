# Accustoming

The digital exhibition at [accustoming.com](https://accustoming.com/).

**Where Intelligences Keep Accustoming Themselves to One Another.**

## The idea

Two edges keep meeting. One is made only of curves, the other only of straight lines. At each meeting each gives up a small part of what does not fit, and its earlier shape stays behind it as a line. The space between them narrows and never closes, and neither turns into the other.

The visitor is part of it. The page counts visits in the visitor's own browser, and the first screen keeps one line for each earlier visit. The visitor can erase the count.

## What is here

- `site/` is the complete site: HTML, CSS and JavaScript with no build step, no dependencies and no external requests.
  - `assets/seam.js` is the rule behind every drawing. It is fixed and seeded, so a given meeting always looks the same. It draws an idea and does not model any AI system.
  - `assets/exhibition.js` puts the drawings on the page and runs the visitor's controls.
- `tools/` makes the generated files: `stills.mjs` the drawings shown without JavaScript and the mark, `wordmark.py` the outlines of the wordmark.
- `tests/` checks that what the page says about its drawings is true of them.

## Look at it

```
python3 -m http.server -d site 8000
node --test tests/*.test.mjs
```

## Identity

| | | |
|---|---|---|
| Rose | `#f2a99b` | The curved body |
| Deep | `#0b3a42` | The angular body, and text on light grounds |
| Light | `#fff3b8` | The space between them, and text on Deep |

The wordmark crosses the seam between *Accustom* and *ing*. *Accustom* is solid; each letter of *ing* is lighter and more flared than the one before. The typeface is [Commissioner](https://github.com/kosbarts/Commissioner), subset and self-hosted under the SIL Open Font License.

## Publishing

Merging does not publish. The `Publish site` workflow is started by hand and needs the Pages source set to GitHub Actions. The custom domain is set in the repository's Pages settings.
