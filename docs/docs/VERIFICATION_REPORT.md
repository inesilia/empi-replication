# Verification report: GitHub-ready website

State of 11 December 2026. All checks were run on this exact package, with three longer paragraphs still shown as outlines. The tools are in `tools/`; how to run them is in `README.md`.

## Data

- `data/ps4-data.js` is the verified data layer, version 1.1.0, byte-identical to the one checked in earlier rounds (SHA-256 `9aa9e900…14372d0`). It was not edited for this package.
- No R script, raw data, cleaned data or regression output of the replication was changed. The package only adds `website/` and one workflow file.
- Every number on the site comes from the data layer, which was generated from this repository's `output/tables/`, our PS3 report and Metcalf and Stock (2023).

| Check | Result |
|---|---|
| Record-level association (`assoc.mjs`): each displayed value matched to its source record for value, sign, outcome, country, year, model, horizon, standard error, confidence interval, significance and source | 2,376 assertions, 0 failed |
| Fault injection (`assoc_mutants.mjs`): nine planted errors, e.g. a flipped sign, a swapped model, a wrong year | 9 of 9 caught |
| Every decimal on every page state exists in the data layer (`numcheck.mjs`) | 6,434 decimals, 0 not found |
| Map, every country-year card (`components/map/tests.mjs`): year-specific rates, coverage, missing shown as missing, not as zero | 41 of 41 |
| Comparison table (`components/table/tests.mjs`) | 44 of 44 |
| Same checks with the texts filled in (to confirm the text system inserts the right numbers and the right variant) | 0 failed |

## Texts

- All short visitor texts are on the site: explanations, captions, short interpretations, confidence-interval and method notes, table notes, the perfect-test explanations and comparison table, and the verdict's interpretations. 63 passages in `content/site-text.js`.
- Final texts (11 December): the start page summary ("In short") and the paper in brief (three paragraphs). Every number in them is filled from the data layer and was checked against it: 31 countries, 15 with a tax, 1985–2018, emissions −3.9% (95% CI −7.5 to −0.3), GDP −0.4%, jobs −0.02%, neither significant. "Fifteen" is typed as a word and matches the 15 taxing countries, all of which introduced their tax between 1990 and 2015.
- Three longer paragraphs are being written. In their place the site shows a short outline under "To be finalised by Feli & Kathi": the interpretation under the results chart, the introduction to our extension, and the verdict's closing statement.
- The earlier drafts of the outlined paragraphs are not in the package: not in HTML, JavaScript, JSON, CSS, comments or documentation. A scan for every six-word phrase of these drafts finds only short standard phrases that also occur in visible method notes and the quiz (for example "other countries in the same year"), and no sentence of the drafts.
- Headings, buttons, axis labels, legends, units, confidence intervals, significance notes, chart sources, the bibliography and short instructions are unchanged and visible. The AI-use statement is shown and marked provisional.
- No forbidden terms in visitor text (`text.mjs`). No student numbers, e-mail addresses or private notes in any file. First names appear only in the agreed label "To be finalised by Feli & Kathi", also used in the README and the integration guide.

## Function and layout

| Check | Result |
|---|---|
| All nine pages at 1280 px and 390 px: console errors, horizontal overflow (`pages.mjs`) | none |
| Guess-first chart (`predict.mjs`): starts empty, sketch or reveal, no scoring, other outcomes open directly after the first reveal, "Sketch another guess" | 24 of 24 |
| Quiz (`quizsmoke.mjs`): all three questions answerable, feedback shown | pass |
| Accessibility scan, axe-core (`a11y.mjs`), 1280 and 390 px | 0 violations |
| Keyboard (`keys.mjs`): every control reachable, focus ring visible | pass |
| Served over http (`served.mjs`): every page and direct link, fonts load, no missing file, no request outside the site, map, chart, table, lottery, verdict, sources, quiz, no overflow | 36 of 36, in four set-ups: repository subfolder (`/website/`) and simulated Pages output, each at 1280 and 390 px |
| Each component's standalone preview over http | all 9 load without errors |
| Opened straight from the file system (`file://`) | works |

The simulated Pages output was produced by running the workflow's copy step on a local copy of the repository and serving the result at the site root, which is how GitHub Pages serves a project site.

## Not tested

- Safari, Firefox and Edge. All tests used Chrome (headless) only.
- Real phones and tablets. Phone layout was tested at a 390 px viewport only.
- Screen readers (the automated scan is not a substitute).
- The real GitHub Pages deployment and the expected address <https://inesilia.github.io/empi-replication/>. Pages is not switched on, and the address could not be opened from the test environment.
- The workflow itself on GitHub's servers. Its copy step was tested locally; the three Pages actions are GitHub's standard ones.
