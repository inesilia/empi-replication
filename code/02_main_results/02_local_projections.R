# =============================================================================
# 02_local_projections.R
# Main results: effect of a carbon tax on GDP, employment and emissions,
# estimated by local projections (LP) with country and year fixed effects.
# R translation of the LP part of EUctax_figures_2.do
#
#   Fig 3a/3b : GDP growth, IRF        (a = levels "L", b = differences "D")
#   Fig 5a/5b : GDP level, CIRF
#   Fig 6a/6b : total employment growth, IRF
#   Fig 7a/7b : total employment level, CIRF
#   Fig 10a/10b: emissions level, CIRF
#   + Table with IRF/CIRF by horizon for every specification
#
# Policy simulated (as in the paper): $40/ton tax covering 30% of emissions.
# Input : data/clean/ctax_AEJM.rds
# Output: output/figures/Fig_*.pdf, output/tables/lp_results.csv
# =============================================================================

library(dplyr)
library(ggplot2)
library(here)
source(here("code", "02_main_results", "00_lp_functions.R"))

dir.create(here("output", "figures"), recursive = TRUE, showWarnings = FALSE)
dir.create(here("output", "tables"),  recursive = TRUE, showWarnings = FALSE)

# -----------------------------------------------------------------------------
# Data preparation (top of EUctax_figures_2.do)
# -----------------------------------------------------------------------------
d <- readRDS(here("data", "clean", "ctax_AEJM.rds")) |>
  filter(year >= 1985, year <= 2018) |>          # keep if tin(1985,2018)
  mutate(
    # share-weighted real tax rate (2018 USD x share of emissions covered)
    rater_LCU_USD18sw = coalesce(rater_LCU_USD18 * share19, 0),
    # Dolphin et al. emissions-weighted carbon price (robustness, App. A13-A15)
    ecp2018sw = ecp_ghg_tax_usd_2018,
    # emissions before 1990: set to missing (few eastern European countries).
    # NOTE: the authors only blank the LEVELS; the growth rate
    # dlemission_ctsectors (which is what the LP uses) is left unchanged.
    emission_ctsectors  = ifelse(year < 1990, NA, emission_ctsectors),
    lemission_ctsectors = ifelse(year < 1990, NA, lemission_ctsectors)
  ) |>
  group_by(ID) |>
  mutate(
    # GDP inflation (control variable): 100 x log change of GDP deflator
    pindex = 100 * pgdp / pgdp[year == 2018][1],
    dlpgdp = 100 * log(pindex / shift_panel(pindex, ID, year, 1))
  ) |>
  ungroup()

# main sample "EU+": EU ETS countries + Switzerland, without Liechtenstein
d_eu <- d |> filter(EU2 == 1, ID != "LIE")

# -----------------------------------------------------------------------------
# Specifications (one row = one figure panel)
#   controls = lagged growth of the other macro variables (4 lags each)
# -----------------------------------------------------------------------------
ctrl_gdp  <- c("dlemptot", "dlpgdp", "dlempman")
ctrl_emp  <- c("dlrgdp",   "dlpgdp", "dlempman")
ctrl_emis <- c("dlemptot", "dlpgdp", "dlempman", "dlrgdp")

specs <- tribble(
  ~fig,  ~y,                    ~spec, ~type,  ~controls,  ~label,
  "3a",  "lrgdp",               "L",   "IRF",  ctrl_gdp,   "Real GDP growth",
  "3b",  "lrgdp",               "D",   "IRF",  ctrl_gdp,   "Real GDP growth",
  "5a",  "lrgdp",               "L",   "CIRF", ctrl_gdp,   "Real GDP (cumulative)",
  "5b",  "lrgdp",               "D",   "CIRF", ctrl_gdp,   "Real GDP (cumulative)",
  "6a",  "lemptot",             "L",   "IRF",  ctrl_emp,   "Total employment growth",
  "6b",  "lemptot",             "D",   "IRF",  ctrl_emp,   "Total employment growth",
  "7a",  "lemptot",             "L",   "CIRF", ctrl_emp,   "Total employment (cumulative)",
  "7b",  "lemptot",             "D",   "CIRF", ctrl_emp,   "Total employment (cumulative)",
  "10a", "lemission_ctsectors", "L",   "CIRF", ctrl_emis,  "Emissions, covered sectors (cumulative)",
  "10b", "lemission_ctsectors", "D",   "CIRF", ctrl_emis,  "Emissions, covered sectors (cumulative)"
)

# -----------------------------------------------------------------------------
# Estimate: IRF and CIRF come from the same regressions, so each
# (outcome, spec) combination is estimated only once.
# -----------------------------------------------------------------------------
runs <- distinct(specs, y, spec, .keep_all = TRUE)
results <- list()
for (r in seq_len(nrow(runs))) {
  key <- paste(runs$y[r], runs$spec[r], sep = "_")
  cat("Estimating", key, "...\n")
  est <- lp_estimate(d_eu, y = runs$y[r], x = "rater_LCU_USD18sw",
                     spec = runs$spec[r], controls = runs$controls[[r]])
  results[[key]] <- cbind(outcome = runs$y[r], spec = runs$spec[r],
                          n_obs_h0 = est$n_obs, lp_irf(est))
}

# -----------------------------------------------------------------------------
# Figures
# -----------------------------------------------------------------------------
for (r in seq_len(nrow(specs))) {
  s   <- specs[r, ]
  res <- results[[paste(s$y, s$spec, sep = "_")]]
  g <- plot_irf(res, type = s$type,
                emissions = grepl("emission", s$y),
                title = paste0("Fig ", s$fig, ": ", s$label, " (",
                               s$type, ", ", s$spec, ")"))
  ggsave(here("output", "figures", paste0("Fig_", s$fig, ".pdf")),
         g, width = 6, height = 4)
}

# -----------------------------------------------------------------------------
# Table: effects by horizon for every outcome and specification
#   irf  = effect on the growth rate in year h (percentage points)
#   cirf = cumulative effect on the level up to year h (percent)
#   p_cirf = p-value, test that the cumulative effect at horizon h is zero
# -----------------------------------------------------------------------------
tab <- bind_rows(results) |>
  mutate(t_cirf = cirf / se_cirf,
         p_cirf = 2 * pnorm(-abs(t_cirf)),
         across(where(is.numeric), ~ round(.x, 3)))
write.csv(tab, here("output", "tables", "lp_results.csv"), row.names = FALSE)

# compact view: cumulative effects after 0, 2, 4, 6 years
tab |>
  filter(h %in% c(0, 2, 4, 6)) |>
  select(outcome, spec, h, cirf, se_cirf, p_cirf) |>
  print(row.names = FALSE)

# -----------------------------------------------------------------------------
# Table 2 (published AEJ:Macro version), LP row, full sample:
# test of no long-run effect on the growth rate = t-statistic of the IRF at
# horizon 8 in the levels ("L") specification.
# Paper: GDP 0.02, GDP pc 0.07, total emp. -0.22, manuf. emp. -2.54, emissions -0.75
# -----------------------------------------------------------------------------
table2_specs <- list(
  "GDP"                      = list("lrgdp",               ctrl_gdp),
  "GDP per capita"           = list("lrgdppc",             ctrl_gdp),
  "Total employment"         = list("lemptot",             ctrl_emp),
  "Manufacturing employment" = list("lempman",             c("dlemptot", "dlpgdp", "dlrgdp")),
  "Emissions"                = list("lemission_ctsectors", ctrl_emis)
)
table2 <- bind_rows(lapply(names(table2_specs), function(nm) {
  s <- table2_specs[[nm]]
  r <- lp_irf(lp_estimate(d_eu, s[[1]], "rater_LCU_USD18sw", "L", s[[2]]))
  t_stat <- r$irf[9] / r$se_irf[9]
  data.frame(outcome = nm, t_stat = round(t_stat, 2),
             p_value = round(2 * pnorm(-abs(t_stat)), 2))
}))
write.csv(table2, here("output", "tables", "table2_LP_full_sample.csv"), row.names = FALSE)
print(table2, row.names = FALSE)
