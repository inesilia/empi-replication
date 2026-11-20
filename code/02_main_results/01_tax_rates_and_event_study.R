# =============================================================================
# 01_tax_rates_and_event_study.R
# R translation of EUctax_figures_1.do
#   Fig 1a-1c : real carbon tax rates over time (2018 USD)
#   Fig 2     : event study, real GDP growth around the introduction of the tax
#   Fig A1-A3 : same event study for total employment, manufacturing
#               employment, and (log) emissions
# Input : data/clean/ctax_AEJM.rds
# Output: output/figures/Fig_1a.pdf ... Fig_A3.pdf
# =============================================================================

library(dplyr)
library(tidyr)
library(ggplot2)
library(here)

dir.create(here("output", "figures"), recursive = TRUE, showWarnings = FALSE)

d <- readRDS(here("data", "clean", "ctax_AEJM.rds")) |>
  filter(year >= 1985, year <= 2018, EU2 == 1, ID != "LIE") |>
  mutate(lemission_ctsectors = ifelse(year < 1990, NA, lemission_ctsectors))

# -----------------------------------------------------------------------------
# Figure 1: real carbon tax rates (rate = 0 shown as missing, as in the paper)
# -----------------------------------------------------------------------------
fig1_groups <- list(
  "1a" = c("DNK", "FIN", "ISL", "NOR", "SWE"),   # Nordic countries
  "1b" = c("EST", "FIN", "LVA", "POL"),          # Baltics and Poland (+FIN)
  "1c" = c("CHE", "ESP", "FRA", "GBR", "PRT")    # Western Europe
)
for (g in names(fig1_groups)) {
  p <- d |>
    filter(ID %in% fig1_groups[[g]], year >= 1990) |>
    mutate(rrate = ifelse(rater_LCU_USD18 == 0, NA, rater_LCU_USD18)) |>
    ggplot(aes(year, rrate, colour = ID, linetype = ID)) +
    geom_line(linewidth = 0.8, na.rm = TRUE) +
    scale_x_continuous(breaks = seq(1990, 2020, 5), limits = c(1990, 2020)) +
    labs(title = "Real carbon tax rates", x = NULL, y = NULL,
         colour = NULL, linetype = NULL,
         caption = "Real rate in local currency, normalized to 2018 USD") +
    theme_bw() + theme(legend.position = "bottom")
  ggsave(here("output", "figures", paste0("Fig_", g, ".pdf")), p,
         width = 6, height = 4)
}

# -----------------------------------------------------------------------------
# Event study: outcome around the first year of the carbon tax
#   - only countries that ever had a tax (15 countries)
#   - event time = year - first tax year, from -6 to +6
#   - each country's series is demeaned by its own pre-tax mean (event -5..-1)
#   - per event year: mean across countries and 90% confidence interval
#   - horizontal lines: average before (-5..-1) and after (+1..+5)
# Note: EUctax_figures_1.do only uses data from 1985, so countries with an
# early tax (FIN 1990, POL 1990) have no observations at early event times.
# -----------------------------------------------------------------------------
event_study <- function(d, y, title, fig) {
  ev <- d |>
    filter(ctaxever == 1) |>
    mutate(event = year - ctaxyear, value = .data[[y]]) |>
    filter(event >= -6, event <= 6) |>
    group_by(ID) |>
    mutate(value = value - mean(value[event >= -5 & event <= -1], na.rm = TRUE)) |>
    ungroup() |>
    filter(!is.na(value))

  stats <- ev |>
    group_by(event) |>
    summarise(n = n(), mean = mean(value),
              # population variance, as in the do-file (ssd/nd - mnd^2)
              se = sqrt((mean(value^2) - mean(value)^2) / n), .groups = "drop") |>
    mutate(ci_lo = mean - 1.645 * se, ci_hi = mean + 1.645 * se)

  # pre/post means, weighted by number of countries per event year
  pre  <- with(filter(stats, event %in% -5:-1), sum(mean * n) / sum(n))
  post <- with(filter(stats, event %in%  1:5),  sum(mean * n) / sum(n))

  p <- ggplot() +
    geom_line(data = filter(ev, event >= -5, event <= 5),
              aes(event, value, group = ID), colour = "grey70") +
    geom_segment(aes(x = -5, xend = 0, y = pre,  yend = pre),  linewidth = 1) +
    geom_segment(aes(x =  0, xend = 5, y = post, yend = post), linewidth = 1) +
    geom_errorbar(data = filter(stats, event >= -5, event <= 5),
                  aes(event, ymin = ci_lo, ymax = ci_hi),
                  colour = "darkred", width = 0.2) +
    geom_point(data = filter(stats, event >= -5, event <= 5),
               aes(event, mean), colour = "darkred", size = 2) +
    geom_vline(xintercept = 0, linetype = "dashed") +
    scale_x_continuous(breaks = -5:5) +
    labs(title = title, subtitle = "Before and after imposition of carbon tax",
         x = "Year from first imposition of carbon tax", y = NULL,
         caption = paste("Deviated from country's pre-tax mean. Horizontal lines are pre/post means.",
                         "Dots and bars denote mean and 90% confidence interval by year.",
                         sep = "\n")) +
    theme_bw()
  ggsave(here("output", "figures", paste0("Fig_", fig, ".pdf")), p,
         width = 6, height = 4.5)

  cat(fig, ": pre-tax mean =", round(pre, 3), "| post-tax mean =", round(post, 3), "\n")
  invisible(stats)
}

event_study(d, "dlrgdp",   "Real GDP, growth (annual %)", "2")
event_study(d, "dlemptot", "Total employment, growth (annual %)", "A1")
event_study(d, "dlempman", "Employment in manufacturing, growth (annual %)", "A2")
# NOTE: the authors use log emissions in LEVELS here (lemission_ctsectors),
# although the figure label in the do-file says "growth".
event_study(d, "lemission_ctsectors",
            "CO2 emissions from road transport, household, and commercial sectors (log)",
            "A3")
