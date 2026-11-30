# Replication: Metcalf & Stock (2023), "The Macroeconomic Impact of Europe's Carbon Taxes"

*American Economic Journal: Macroeconomics* 15(3), 265–286.
Replication in R of the authors' Stata package, by Felicia Krönig, David Preda,
Sylvia Sanders and Katharina Wenzl (Empirical Methods, University of Zurich,
HS 2026, Problem Sets 3 and 4).

## Original replication package
This project builds on the authors' replication package (Stata code and raw data):
Metcalf, Gilbert E., and James H. Stock (2023). Replication data for: The Macroeconomic Impact of Europe's Carbon Taxes. Nashville, TN: American Economic Association; Ann Arbor, MI: Inter-university Consortium for Political and Social Research. https://doi.org/10.3886/E164521V1
All raw data in data/raw/ come from this package, and our R code translates the authors' Stata do-files (see "Mapping from the authors' Stata code" below).

## How to run

1. Open `empi.Rproj` in RStudio (so that `here()` finds the project root).
2. Install the packages once:
   ```r
   install.packages(c("dplyr", "tidyr", "readxl", "here", "ggplot2", "haven"))
   ```
3. Source `code/00_run_all.R`. It runs every script in order, from the raw data
   to all figures and tables in the report. The full run takes a few minutes
   (mostly the bootstrap in the extension).

Run order (as in `00_run_all.R`):

| Step | Script | Produces |
|---|---|---|
| 1 | `01_clean/01_clean_data.R` | `data/clean/ctax_AEJM.rds` |
| 2 | `02_main_results/01_tax_rates_and_event_study.R` | Fig 1, Fig 2, Fig A1–A3 |
| 3 | `02_main_results/02_local_projections.R` | Fig 3, 5, 6, 7, 10; `lp_results.csv`, `table2_LP_full_sample.csv` |
| 4 | `02_main_results/03_svar.R` | Fig 4b; `table2_svar_table3.csv` |
| 5 | `02_main_results/04_report_tables.R` | `table1_replication.tex` (report Table 1) |
| 6 | `03_extension/01_staggered_did.R` | `ext_*.pdf`, `ext_did_results.csv` |
| 7 | `03_extension/02_report_table.R` | `table2_extension.tex` (report Table 2) |
| 8 | `03_extension/03_robustness.R` | `table3_robustness.tex` (report Table 3), `Fig_R1_robustness.pdf` |
| 9 | end of `00_run_all.R` | `output/session_info.txt` (R and package versions) |

## Folder structure

```
empi/
├── code/
│   ├── 00_run_all.R                       master script: runs everything in order
│   ├── 01_clean/
│   │   └── 01_clean_data.R                raw data -> data/clean/ctax_AEJM.rds
│   ├── 02_main_results/
│   │   ├── 00_lp_functions.R              local-projection estimator, IRFs, plots
│   │   ├── 01_tax_rates_and_event_study.R Fig 1, Fig 2, Fig A1-A3
│   │   ├── 02_local_projections.R         Fig 3, 5, 6, 7, 10 and Table 2 (LP)
│   │   ├── 03_svar.R                      Fig 4b, Table 2 (SVAR), Table 3
│   │   └── 04_report_tables.R             report Table 1 (LaTeX)
│   └── 03_extension/
│       ├── 01_staggered_did.R             staggered DiD: TWFE, TWFE + trends, Callaway-Sant'Anna
│       ├── 02_report_table.R              report Table 2 (LaTeX)
│       └── 03_robustness.R                robustness (section 5.2): clustered SEs,
│                                          leave-one-out, placebo leads; report Table 3
├── docs/                                  [describe: e.g. report PDF, paper, assignment]
├── data/
│   ├── raw/                               original data from the replication package
│   └── clean/                             created by 01_clean_data.R
└── output/
    ├── figures/                           Fig_*.pdf
    ├── tables/                            lp_results.csv, table2_LP_full_sample.csv,
    │                                      table2_svar_table3.csv, svar_gdp_D.csv,
    │                                      ext_did_results.csv, ext_event_study.csv,
    │                                      table1_replication.tex, table2_extension.tex,
    │                                      table3_robustness.tex (used in the report)
    └── session_info.txt                   R and package versions of the last run
```

## Raw data (`data/raw/`)

All files come from the authors' replication package; keep the original file names.

| File | Content | Source |
|---|---|---|
| `WB_CarbonTaxData.xlsx` | carbon tax rates, coverage shares, revenue use | World Bank Carbon Pricing Dashboard |
| `ECP_tax_2013.csv` | emissions-weighted carbon price | Dolphin et al. (personal communication) |
| `OECD_GDP.xlsx` | real GDP, GDP deflator (World Bank), PPP, nominal GDP (OECD), US deflator (FRED) | World Bank, OECD, FRED |
| `Total employment domestic_Thousand persons.xls` | total and manufacturing employment | Eurostat `nama_10_a10_e` |
| `env_air_gge_with2018data.xls` | CO2 emissions by sector | Eurostat / EEA |
| `Irish Modified GNI.xlsx` | modified GNI and CPI for Ireland | Central Statistics Office Ireland |
| `Norway_mainland_gdp.xlsx` | mainland GDP for Norway | Statistics Norway, table 09189 |
| `names_2digit_corrected.xlsx` | country names and 2-/3-letter codes | authors |
| `ctax_AEJM_original.dta` | authors' final data set (only used to verify our data) | authors |

## Mapping from the authors' Stata code to our R code

| Stata (authors) | R (ours) |
|---|---|
| `names.do`, `ctax.do`, `emisson_2018.do`, `employment.do`, `gdp.do`, `merge_and_calculate_2018.do` | `01_clean/01_clean_data.R` (sections 1–6) |
| `EUctax_figures_1.do` | `02_main_results/01_tax_rates_and_event_study.R` |
| `EUctax_figures_2.do` (LP part), `EUctax_IRF_CIRF_lin_fig.do` | `02_main_results/00_lp_functions.R`, `02_local_projections.R` |
| `EUctax_figures_2.do` (SVAR part, program `varirf`) | `02_main_results/03_svar.R` |
| `EUctax_figures_2a.do`, `EUctax_figures_3.do` | not replicated (Fig A4, nonlinear appendix figures) |

## Verification

- **Data:** `01_clean_data.R` compares our data set with `ctax_AEJM_original.dta`.
  All 1,888 observations and all 20 variables match; the same values are missing.
  Differences are below 1e-7 (2e-4 for growth rates), due to Stata storing
  variables in single precision.
- **Results:** our estimates match the published paper, e.g.

  | | Paper | Ours |
  |---|---|---|
  | Table 2, LP, t-stat: GDP / GDP pc / total emp. / manuf. emp. / emissions | 0.02 / 0.07 / −0.22 / −2.54 / −0.75 | 0.02 / 0.07 / −0.22 / −2.54 / −0.75 |
  | Emissions after 6 years, unrestricted (Fig 10a) | −6.4, CI (−12.5, −0.4) | −6.4, CI (−12.5, −0.4) |
  | Emissions after 6 years, restricted (Fig 10b) | −3.9, CI (−7.5, −0.3) | −3.9, CI (−7.5, −0.3) |
  | GDP growth in year 2, restricted (Fig 3b) | 0.3 | 0.29 |
  | Employment growth in year 2, restricted (Fig 6b) | 0.4 | 0.39 |
  | Table 3, Granger F: GDP / GDP pc / total emp. / manuf. emp. / emissions | 2.21 / 2.54 / 1.04 / 0.82 / 0.56 | 2.21 / 2.54 / 1.04 / 0.82 / 0.56 |
  | Table 2, SVAR, t-stat (same order) | −0.01 / −0.05 / −0.75 / −0.30 / 1.07 | −0.01 / −0.05 / −0.76 / −0.30 / 1.12 |

  The SVAR standard errors come from a parametric bootstrap; R and Stata draw
  different random numbers even with the same seed, so the SVAR t-statistics
  differ slightly. Point estimates and Table 3 do not depend on the bootstrap.

## Issues found in the original code

Replicated as-is by default and documented in the code comments:

1. **Czechia and Slovakia have no employment data.** `employment.do` renames them to
   "Czech Republic"/"Slovak Republic", but `names.do` had renamed them to
   "Czech Rep"/"Slovakia", so the merge fails silently. Because lagged employment
   growth is a control, both countries drop out of almost all regressions.
   Set `FIX_EMPLOYMENT_NAMES <- TRUE` in `01_clean_data.R` to fix.
2. Liechtenstein's PPP and GDP deflator are copied from Sweden (Liechtenstein is
   excluded from all regressions).
3. Emission data end in 2017: the imported cell range stops before the 2018 row.
4. Emissions before 1990 are set to missing in levels only; the growth rate used in
   the regressions is not changed.
5. The emissions event study (Fig A3) uses log levels, although the code labels it
   as a growth rate.

## Extension: staggered difference-in-differences

`code/03_extension/01_staggered_did.R` treats carbon-tax adoption as a binary,
staggered event and estimates its effect on emissions, GDP and employment with
(1) two-way fixed effects, (2) two-way fixed effects with country-specific
linear trends, and (3) Callaway & Sant'Anna (2021) with never-taxed countries
as controls. Standard errors are clustered by country (TWFE) or from a
country-level cluster bootstrap (Callaway-Sant'Anna). The Callaway-Sant'Anna
estimator is coded by hand; if the `did` package is installed, the script
compares the two at the end.

## Robustness

`code/03_extension/03_robustness.R` changes one element of the main local
projection at a time: standard errors clustered by country, dropping countries
whose tax misses the measured sectors (ESP, GBR, LVA), dropping 1990–1994 or
2008–2013, leaving out one taxed country or one six-year window at a time, and a
placebo test with future tax changes. Results are in report Table 3.

## Software

R (4.3 or newer) with the packages dplyr, tidyr, readxl, here, ggplot2 and haven
(optional: did, for the cross-check in the extension). The exact R and package
versions used for the results are written to `output/session_info.txt` every time
`00_run_all.R` runs.

## Reproducibility

- Raw data in `data/raw/` are never modified; all cleaning happens in
  `01_clean_data.R`, which writes to `data/clean/`.
- All paths are relative to the project root via `here()`.
- Every figure and table in the report is written by a script to `output/`.
- Random seeds are fixed for the SVAR bootstrap (`03_svar.R`, seed 3122020, as in
  the authors' code) and the difference-in-differences bootstrap
  (`01_staggered_did.R`, seed 20261124). The local projections involve no
  randomness.
