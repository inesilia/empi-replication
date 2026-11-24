# =============================================================================
# 01_staggered_did.R
# Extension: staggered difference-in-differences
#
# Question: do the paper's results hold if we treat "the country introduced a
# carbon tax" as a yes/no event and compare taxing with never-taxing countries?
#
# Estimators
#   (1) TWFE static     : y_it = beta * D_it + country FE + year FE
#   (2) TWFE event study: same, with dummies for each year relative to adoption
#   (2b) TWFE with country-specific linear trends (deals with pre-trends)
#   (3) Callaway & Sant'Anna (2021): compares each adoption cohort only with
#       never-treated countries -> robust to staggered adoption with
#       heterogeneous effects (TWFE is not: it also uses already-treated
#       countries as controls, see Goodman-Bacon 2021).
#   Inference: standard errors clustered by country (TWFE) and a country-level
#   bootstrap stratified by adoption cohort (Callaway-Sant'Anna).
#
# The Callaway-Sant'Anna estimator is coded by hand below (no covariates,
# never-treated controls, universal base period g-1). Section 7 compares it
# with the `did` package if that package is installed.
#
# Outcomes (x100, so effects are in percent):
#   emissions in taxed sectors (main), real GDP, total employment
# Input : data/clean/ctax_AEJM.rds
# Output: output/figures/ext_*.pdf, output/tables/ext_*.csv
# =============================================================================

library(dplyr)
library(tidyr)
library(ggplot2)
library(here)

dir.create(here("output", "figures"), recursive = TRUE, showWarnings = FALSE)
dir.create(here("output", "tables"),  recursive = TRUE, showWarnings = FALSE)

E_MIN <- -5; E_MAX <- 6      # event-time window shown in the figures
N_BOOT <- 999
set.seed(20261124)

# -----------------------------------------------------------------------------
# 1. Data
# -----------------------------------------------------------------------------
d <- readRDS(here("data", "clean", "ctax_AEJM.rds")) |>
  filter(EU2 == 1, ID != "LIE", year >= 1985, year <= 2018) |>
  mutate(
    g = ifelse(is.na(ctaxyear), 0, ctaxyear),       # adoption year, 0 = never
    D = as.numeric(g > 0 & year >= g),               # tax in force
    rate_sw = coalesce(rater_LCU_USD18 * share19, 0),# share-weighted real rate
    # outcomes in log points x 100 (~ percent)
    emissions  = 100 * ifelse(year < 1990, NA, lemission_ctsectors),
    gdp        = 100 * lrgdp,
    employment = 100 * lemptot
  )

# "Meaningful" taxes: share-weighted rate reached at least $5/ton.
# Excludes ESP, EST, LVA, POL, PRT (tiny taxes: neither clearly treated nor
# valid controls), used as a robustness check.
small_tax <- d |> group_by(ID) |>
  summarise(maxsw = max(rate_sw), g = first(g)) |>
  filter(g > 0, maxsw < 5) |> pull(ID)

outcomes <- c(emissions  = "Emissions, taxed sectors",
              gdp        = "Real GDP",
              employment = "Total employment")

# -----------------------------------------------------------------------------
# 2. Figure: who adopted when (treatment rollout)
# -----------------------------------------------------------------------------
roll <- d |>
  mutate(status = case_when(g == 0 ~ "Never taxed",
                            D == 0 ~ "Before tax",
                            TRUE ~ "Tax in force"),
         ID = reorder(ID, ifelse(g == 0, 3000, g)))
p_roll <- ggplot(roll, aes(year, ID, fill = status)) +
  geom_tile(colour = "white") +
  scale_fill_manual(values = c("Never taxed" = "grey85",
                               "Before tax" = "#9ecae1",
                               "Tax in force" = "#08519c")) +
  labs(title = "Staggered adoption of carbon taxes, EU+ countries",
       x = NULL, y = NULL, fill = NULL) +
  theme_minimal() + theme(legend.position = "bottom")
ggsave(here("output", "figures", "ext_rollout.pdf"), p_roll, width = 7, height = 6)

# -----------------------------------------------------------------------------
# 3. TWFE with country-clustered standard errors
# -----------------------------------------------------------------------------
# CR1 cluster-robust variance (same small-sample correction as Stata)
vcov_cluster <- function(m, cluster) {
  X <- model.matrix(m)[, !is.na(coef(m)), drop = FALSE]
  e <- residuals(m)
  cl <- cluster[as.integer(rownames(X))]
  N <- nrow(X); K <- ncol(X); G <- length(unique(cl))
  bread <- solve(crossprod(X))
  S <- rowsum(X * e, cl)
  meat <- crossprod(S)
  (G / (G - 1)) * ((N - 1) / (N - K)) * bread %*% meat %*% bread
}

twfe_static <- function(dd, y) {
  dd <- dd[!is.na(dd[[y]]), ]
  rownames(dd) <- NULL
  m <- lm(reformulate(c("D", "factor(ID)", "factor(year)"), y), data = dd)
  V <- vcov_cluster(m, dd$ID)
  c(est = unname(coef(m)["D"]), se = sqrt(V["D", "D"]))
}

# same, plus a separate linear time trend for every country: allows taxing
# countries to be on a different emissions path, as long as it is linear
twfe_trend <- function(dd, y) {
  dd <- dd[!is.na(dd[[y]]), ]
  rownames(dd) <- NULL
  dd$trend <- dd$year - 2000
  m <- lm(reformulate(c("D", "factor(ID)", "factor(year)", "factor(ID):trend"), y), data = dd)
  V <- vcov_cluster(m, dd$ID)
  c(est = unname(coef(m)["D"]), se = sqrt(V["D", "D"]))
}

twfe_event <- function(dd, y) {
  dd <- dd[!is.na(dd[[y]]), ]
  rownames(dd) <- NULL
  # event time, binned at the ends; never-treated get no dummy
  dd$rel <- ifelse(dd$g > 0, pmin(pmax(dd$year - dd$g, E_MIN - 1), E_MAX + 1), NA)
  ev <- setdiff((E_MIN - 1):(E_MAX + 1), -1)     # reference period: e = -1
  for (e in ev) dd[[paste0("ev_", e + 100)]] <- as.numeric(!is.na(dd$rel) & dd$rel == e)
  evars <- paste0("ev_", ev + 100)
  m <- lm(reformulate(c(evars, "factor(ID)", "factor(year)"), y), data = dd)
  V <- vcov_cluster(m, dd$ID)
  keep <- evars[!is.na(coef(m)[evars])]
  data.frame(e = as.numeric(sub("ev_", "", keep)) - 100,
             est = unname(coef(m)[keep]), se = sqrt(diag(V)[keep])) |>
    bind_rows(data.frame(e = -1, est = 0, se = 0)) |>
    filter(e >= E_MIN, e <= E_MAX) |>
    arrange(e)
}

# -----------------------------------------------------------------------------
# 4. Callaway & Sant'Anna (2021), by hand
#    ATT(g,t) = [mean change from g-1 to t, cohort g]
#             - [mean change from g-1 to t, never-treated countries]
#    using only countries observed in both years.
# -----------------------------------------------------------------------------
to_wide <- function(dd, y) {
  w <- dd |> select(ID, year, g, value = all_of(y)) |>
    pivot_wider(names_from = year, values_from = value)
  list(Y = as.matrix(w[, -(1:2)]), g = w$g, ID = w$ID,
       years = as.numeric(colnames(w)[-(1:2)]))
}

cs_attgt <- function(Y, g, years) {
  never <- g == 0
  out <- list()
  for (gg in sort(unique(g[g > 0]))) {
    b <- match(gg - 1, years)                 # base period g-1
    if (is.na(b)) next                        # no pre-period: cohort dropped
    for (ti in seq_along(years)) {
      if (ti == b) next
      dif <- Y[, ti] - Y[, b]
      tr <- g == gg & !is.na(dif); co <- never & !is.na(dif)
      if (sum(tr) == 0 || sum(co) == 0) next
      out[[length(out) + 1]] <- c(g = gg, t = years[ti], e = years[ti] - gg,
                                  att = mean(dif[tr]) - mean(dif[co]),
                                  n = sum(tr))
    }
  }
  as.data.frame(do.call(rbind, out))
}

# aggregations (weights = number of treated countries in each cell)
cs_aggregate <- function(a) {
  dyn <- a |> filter(e >= E_MIN, e <= E_MAX) |>
    group_by(e) |> summarise(att = weighted.mean(att, n), .groups = "drop")
  dyn_vec <- setNames(rep(NA_real_, E_MAX - E_MIN + 1), paste0("e", E_MIN:E_MAX))
  dyn_vec[paste0("e", dyn$e)] <- dyn$att
  dyn_vec["e-1"] <- 0                                            # base period
  c(simple  = with(filter(a, e >= 0), weighted.mean(att, n)),   # all post cells
    avg_0_6 = mean(dyn$att[dyn$e >= 0 & dyn$e <= 6]),           # avg of event-time effects
    dyn_vec)
}

cs_estimate <- function(dd, y, nboot = N_BOOT) {
  w <- to_wide(dd, y)
  a <- cs_attgt(w$Y, w$g, w$years)
  point <- cs_aggregate(a)
  # bootstrap: resample whole countries with replacement (cluster bootstrap).
  # (Resampling within cohorts would understate uncertainty: most cohorts
  #  contain only 1-2 countries.)
  n_units <- length(w$g)
  boot <- replicate(nboot, {
    idx <- sample.int(n_units, replace = TRUE)
    ab <- cs_attgt(w$Y[idx, , drop = FALSE], w$g[idx], w$years)
    if (is.null(ab) || nrow(ab) == 0) return(rep(NA, length(point)))
    cs_aggregate(ab)[names(point)]
  })
  se <- apply(boot, 1, sd, na.rm = TRUE)
  se[is.na(point)] <- NA
  # pre-trend test: event-time effects e = -5..-2 jointly zero (Wald, bootstrap VCV)
  pre <- intersect(paste0("e", E_MIN:-2), names(point))
  Vp <- cov(t(boot[pre, , drop = FALSE]), use = "pairwise.complete.obs")
  wald <- as.numeric(t(point[pre]) %*% solve(Vp) %*% point[pre])
  # cohorts actually used (have a pre-period)
  used <- unique(a$g)
  list(point = point, se = se, attgt = a,
       pretrend_p = pchisq(wald, length(pre), lower.tail = FALSE),
       n_treated = sum(w$g %in% used), n_never = sum(w$g == 0),
       dropped = w$ID[w$g > 0 & !(w$g %in% used)])
}

# -----------------------------------------------------------------------------
# 5. Run everything
# -----------------------------------------------------------------------------
samples <- list("All taxes" = d,
                "Meaningful taxes only (>= $5 share-weighted)" = filter(d, !ID %in% small_tax))

results <- list(); es_all <- list()
for (s in names(samples)) for (y in names(outcomes)) {
  cat("Estimating:", s, "|", outcomes[[y]], "\n")
  dd <- samples[[s]]
  tw <- twfe_static(dd, y)
  tt <- twfe_trend(dd, y)
  cs <- cs_estimate(dd, y)

  # rough translation into the paper's policy ($40 tax covering 30% = $12
  # share-weighted): scale by the average share-weighted rate of treated
  # countries in the first 7 years after adoption
  mean_rate <- dd |> filter(g > 0, g %in% cs$attgt$g, year - g >= 0, year - g <= 6) |>
    summarise(m = mean(rate_sw)) |> pull(m)

  results[[length(results) + 1]] <- data.frame(
    sample = s, outcome = outcomes[[y]],
    twfe_att = tw["est"], twfe_se = tw["se"],
    twfe_trend_att = tt["est"], twfe_trend_se = tt["se"],
    cs_att = cs$point["simple"], cs_se = cs$se["simple"],
    cs_avg_e0_6 = cs$point["avg_0_6"], cs_avg_e0_6_se = cs$se["avg_0_6"],
    pretrend_p = cs$pretrend_p,
    n_treated = cs$n_treated, n_never = cs$n_never,
    dropped_no_preperiod = paste(cs$dropped, collapse = " "),
    mean_rate_sw_treated = mean_rate,
    cs_implied_40usd_30pct = cs$point["avg_0_6"] / mean_rate * 12)

  if (s == "All taxes") {
    ev_cs <- data.frame(e = E_MIN:E_MAX) |>
      mutate(est = cs$point[paste0("e", e)], se = cs$se[paste0("e", e)],
             method = "Callaway-Sant'Anna")
    ev_cs$se[ev_cs$e == -1] <- 0
    ev_tw <- twfe_event(dd, y) |> mutate(method = "TWFE event study")
    es_all[[y]] <- bind_rows(ev_cs, ev_tw) |> mutate(outcome = outcomes[[y]])
  }
}

tab <- bind_rows(results)
rownames(tab) <- NULL
write.csv(tab |> mutate(across(where(is.numeric), ~ round(.x, 3))),
          here("output", "tables", "ext_did_results.csv"), row.names = FALSE)
es <- bind_rows(es_all)
write.csv(es |> mutate(across(where(is.numeric), ~ round(.x, 3))),
          here("output", "tables", "ext_event_study.csv"), row.names = FALSE)

# -----------------------------------------------------------------------------
# 6. Figures: event studies
# -----------------------------------------------------------------------------
plot_es <- function(dat, title) {
  ggplot(dat, aes(e, est, colour = method, shape = method)) +
    geom_hline(yintercept = 0) +
    geom_vline(xintercept = -0.5, linetype = "dashed") +
    geom_pointrange(aes(ymin = est - 1.96 * se, ymax = est + 1.96 * se),
                    position = position_dodge(width = 0.4)) +
    scale_x_continuous(breaks = E_MIN:E_MAX) +
    scale_colour_manual(values = c("Callaway-Sant'Anna" = "darkred",
                                   "TWFE event study" = "grey40")) +
    labs(title = title, x = "Years relative to carbon tax adoption",
         y = "Effect (percent, relative to year -1)", colour = NULL, shape = NULL,
         caption = "95% confidence intervals. Never-taxed countries as controls (C-S); clustered by country.") +
    theme_bw() + theme(legend.position = "bottom")
}
for (y in names(outcomes)) {
  g <- plot_es(filter(es, outcome == outcomes[[y]]), outcomes[[y]])
  ggsave(here("output", "figures", paste0("ext_event_study_", y, ".pdf")),
         g, width = 7, height = 4.5)
}

# compact console summary
print(tab |> select(sample, outcome, twfe_att, twfe_se, twfe_trend_att, twfe_trend_se, cs_att, cs_se,
                    cs_avg_e0_6, cs_avg_e0_6_se, pretrend_p, n_treated,
                    cs_implied_40usd_30pct) |>
        mutate(across(where(is.numeric), ~ round(.x, 2))), row.names = FALSE)

# -----------------------------------------------------------------------------
# 7. Optional cross-check with the `did` package (install.packages("did"))
#    Emissions are a balanced panel (1990-2017), so the package should give
#    the same point estimates as the hand-coded version above.
# -----------------------------------------------------------------------------
if (requireNamespace("did", quietly = TRUE)) {
  de <- d |> filter(!is.na(emissions)) |>
    mutate(id_num = as.numeric(factor(ID)))
  att <- did::att_gt(yname = "emissions", tname = "year", idname = "id_num",
                     gname = "g", data = de, control_group = "nevertreated",
                     base_period = "universal")
  dyn <- did::aggte(att, type = "dynamic", min_e = E_MIN, max_e = E_MAX, na.rm = TRUE)
  cat("\n`did` package, emissions, event-time effects:\n")
  print(data.frame(e = dyn$egt, did_package = round(dyn$att.egt, 3),
                   hand_coded = round(filter(es, outcome == outcomes[["emissions"]],
                                             method == "Callaway-Sant'Anna")$est, 3)))
  cat("`did` package, simple ATT:",
      round(did::aggte(att, type = "simple", na.rm = TRUE)$overall.att, 3), "\n")
}
