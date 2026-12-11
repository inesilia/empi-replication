# Licences and credits

## Third-party material shipped with the website

| Material | Where | Licence | Licence text |
|---|---|---|---|
| Spectral (typeface), Production Type | `shared/fonts/spectral-*.woff2` | SIL Open Font License 1.1 | `licenses/OFL-Spectral.txt` (also next to the fonts) |
| Hanken Grotesk (typeface), Alfredo Marco Pradil | `shared/fonts/hanken-grotesk-*.woff2` | SIL Open Font License 1.1 | `licenses/OFL-HankenGrotesk.txt` (also next to the fonts) |
| Tabler Icons (outline icon paths, inlined) | `components/quiz/core/icons.js` | MIT, © 2020–2025 Paweł Kuna | `licenses/LICENSE-tabler-icons.txt` |
| Country outlines: Natural Earth via the world-atlas package, pre-projected | `components/map/map-geo.js` | Natural Earth: public domain; world-atlas: ISC, © 2013–2019 Michael Bostock | `licenses/LICENSE-world-atlas.txt` |

No other third-party code is loaded, and the site makes no requests to other servers (no CDN, no web fonts from Google, no analytics).

## Our own material

The code in `shared/`, `components/`, `tools/` and `content/`, and the drawings in `illustrations/` and `shared/fg-illustrations.js`, are the group's own work for this course. The group has not chosen a licence for them.

## Data and sources (attribution)

| Source | Used for | Status |
|---|---|---|
| Metcalf, G. E., and J. H. Stock (2023), *American Economic Journal: Macroeconomics* 15(3): 265–286 | research question, the paper's printed values, Table 1 facts | cited on the Sources page |
| Metcalf and Stock (2022), replication package, openICPSR 164521-V1, doi:10.3886/E164521V1 | raw data behind every estimate and tax rate (via this repository's R code) | cited on the Sources page. **To check before public release:** the licence shown on the openICPSR project page (AEA packages are usually CC BY 4.0; not verified here) |
| World Bank carbon tax data, as included in the replication package | tax rates and coverage | covered by the package's terms; same check as above |
| Our replication and PS3 report (this repository) | all estimates on the site | the group's own work |
