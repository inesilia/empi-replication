# Weighing the Carbon Tax: the PS4 website

An interactive, illustrated website on Metcalf and Stock (2023), *The Macroeconomic Impact of Europe's Carbon Taxes*, built on our replication in this repository (Empirical Methods, University of Zurich, HS 2026, Problem Set 4).

It is a static site: plain HTML, CSS and JavaScript, no build step, no server code, no external requests. Visitors need nothing but a browser.

**Status: review version.** Three longer paragraphs are still being written. Until then the site shows, in their place, a short outline of what each will cover, under the label "To be finalised by Feli & Kathi". Everything else (graphics, data, navigation, quiz) is complete and tested.

## Open it

- **Locally:** download or clone the repository and open `website/index.html` in a browser. It works straight from the file system.
- **Through a local web server** (closest to GitHub Pages): from the repository root run `python3 -m http.server 8000` and open <http://localhost:8000/website/>.
- **Online:** once GitHub Pages is switched on (see `docs/INTEGRATION_GUIDE.md`), the expected address is <https://inesilia.github.io/empi-replication/>. It is not live until someone has checked it.

Direct chapter links work in every case, for example `index.html#map` or `index.html#verdict`.

## How the site is organised

```
website/
├── index.html              the whole site: nine pages, one shown at a time (#start … #sources)
├── content/site-text.js    ALL longer visitor texts + the quiz (the only file to edit for wording)
├── data/ps4-data.js        verified data layer, generated from our R outputs (never edit by hand)
├── shared/                 design tokens, base styles, fonts, drawings, page shell, core helpers
├── components/             one folder per interactive part (see below), each with a standalone preview
├── illustrations/          the original SVG drawings + a contact sheet (illustrations/index.html)
├── licenses/ LICENSES.md   third-party licences and credits
├── tools/                  checks (Node + Playwright) and the text-apply script
└── docs/                   integration guide and verification report
```

Chapters and the components behind them:

| Page (address) | What it shows | Component folder |
|---|---|---|
| `#start` | the dilemma; the scale with the three estimates as price tags | `components/landing` |
| `#answer` | the paper in brief; the three six-year estimates with 95% intervals | `components/landing` (answer) |
| `#map` | full-width map of Europe's carbon taxes, year slider, country cards, optional table | `components/map` |
| `#emissions` | the $40 × 30% example, then the guess-first results chart (emissions, GDP, jobs; two models) | `components/scenario`, `components/results-chart` |
| `#trust` | four-column comparison table; our extension with its event study | `components/table`, `components/extension` |
| `#test` | the tax lottery in an imaginary country (thought experiment, not data) | `components/lottery` |
| `#verdict` | the illustrated two-page verdict | `components/verdict` |
| `#quiz` | three exam-style questions | `components/quiz` |
| `#sources` | bibliography, notes on every chart, about the site | in `index.html` and `shared/site-shell.js` |

`shared/site-shell.js` handles the click-through navigation (the top bar appears after "Can we have both?") and mounts each component the first time its page opens. Every component is mounted with `FG.mount('<name>', element, options)` and can be opened alone through `components/<name>/index.html`.

## Where things live

- **Empirical numbers:** only in `data/ps4-data.js` (data version 1.1.0), generated from this repository's R outputs (`output/tables/`), our PS3 report and the paper. Components read it through the read-only adapter `FG.data` in `shared/fg-core.js`; no component types, rounds or changes a number (rounding happens only when a number is displayed). Each row carries its provenance (`provenance`, `ps3_reference`).
- **Texts:** `content/site-text.js`. Each passage has an id; on the page the element carries `data-text-id="<id>"`, so the browser's inspector shows which entry a paragraph comes from. An entry still being written has an empty `"text"` and an `"outline"`: the site shows the outline under the label "To be finalised by Feli & Kathi". Short functional text (headings, buttons, axis labels, legends, units, confidence intervals, significance notes, source notes) lives in the components and is final.
- **Design system:** `shared/fg-tokens.css` (palette, type scale, spacing; everything scoped under the class `.fg`), `shared/fg-base.css`, fonts in `shared/fonts/` (Spectral and Hanken Grotesk, self-hosted, SIL OFL).

## Updating the website

- **Texts (Feli and Kathi):** write the passage into its `"text"` field in `content/site-text.js`, or fill in the private text workbook and run `python3 tools/apply_texts.py <workbook.md>` from `website/`. Keep `{variables}`: the site fills them from the data layer.
- **Graphics or layout:** edit the component in `components/<name>/` and check it in its standalone preview, then in `index.html`.
- **Data:** never by hand. If the R outputs change, the data layer has to be regenerated and every check below re-run.
- **Before publication:** remove the review strip (the `cc-strip` line near the top of `index.html`) and the `noindex` line in its `<head>`, and make sure no outline is left (`grep -c '"outline"' content/site-text.js` should print 0).

## Checks

The checks drive the real page in headless Chrome. They need Node 18+ and Playwright: run `npm install --no-save playwright axe-core` inside `website/` (its `.gitignore` keeps `node_modules/` out of git) and `npx playwright install chromium`. To use an installed Chrome instead, set `CHROME_PATH=/path/to/chrome`. Run them from `website/`:

| Command | What it checks |
|---|---|
| `node tools/assoc.mjs` | record-level check: every displayed number is matched to its exact source record (value, sign, outcome, country, year, model, horizon, standard error, CI, significance, source); writes `tools/out/ASSOCIATION_CHECK.csv` |
| `node tools/assoc_mutants.mjs` | plants nine known faults in a copy and confirms the check above catches each one |
| `node tools/numcheck.mjs` | every decimal on every page state exists in the data layer |
| `node components/map/tests.mjs`, `node components/table/tests.mjs` | map (every country-year card) and comparison table |
| `node tools/predict.mjs` | guess-first chart: starts empty, no scoring, switching outcomes after a reveal |
| `node tools/quizsmoke.mjs` | each quiz question can be answered and gives feedback |
| `node tools/a11y.mjs`, `node tools/keys.mjs` | axe-core accessibility scan at 1280 and 390 px; visible keyboard focus |
| `node tools/pages.mjs <dir> [width]` | opens every page, reports console errors and horizontal overflow, saves screenshots |
| `node tools/text.mjs` | all visitor text with every layer open; flags forbidden words |
| `node tools/served.mjs <url>` | the site as served over http (local server or the live GitHub Pages address): every page and direct link, fonts, missing files, external requests, map, chart, table, lottery, verdict, quiz |

Results of the last run are in `docs/VERIFICATION_REPORT.md`.

## Deploying

`.github/workflows/deploy-website.yml` publishes only the website files (no tools, docs or R code) to GitHub Pages. How to switch it on, and what to check afterwards, is in `docs/INTEGRATION_GUIDE.md`.

## Still open

- The three longer paragraphs still shown as outlines and the final approval of the quiz wording.
- Final site name ("Weighing the Carbon Tax" is a working name), the names on the site, and the AI-use statement (marked provisional on the Sources page).
- Testing in Safari, Firefox, on real phones and with screen readers. So far everything was tested in Chrome only (desktop and a 390 px phone viewport).
- The licence of the authors' replication package on openICPSR (see `LICENSES.md`).
