# =============================================================================
# 03_extension/01_robustness.R
# Robustness checks for section 5.2. Each check tests one threat from section 4.1.
# Uses the cleaned data and the LP functions of 02_main_results/.
#
#   Panel A: GDP level and emissions level after 6 years (restricted LP, $40 x 30%)
#     1 baseline (= paper)                   5 drop 1990-1994 (Nordic crisis)
#     2 Czechia + Slovakia restored (csv     6 drop 2008-2013 (financial crisis, austerity)
#       only, already reported in 3.1)
#     3 standard errors clustered by country
#     4 drop ESP, GBR, LVA (tax does not cover the measured sectors)
#   Panel C: placebo, do FUTURE tax changes "predict" growth today?
#   Panel B and Fig R1: leave one taxed country / one 6-year window out
#
# Input : data/clean/ctax_AEJM.rds, data/raw/Total employment ... .xls
# Output: output/tables/table3_robustness.tex (report table), robustness.csv, placebo_leads.csv,
#         robustness_loo_windows.csv, output/figures/Fig_R1_robustness.pdf
# =============================================================================

library(dplyr)
library(tidyr)
library(readxl)
library(ggplot2)
library(here)
source(here("code", "02_main_results", "00_lp_functions.R"))

# -----------------------------------------------------------------------------
# Data: same preparation as 02_local_projections.R
# -----------------------------------------------------------------------------
d <- readRDS(here("data", "clean", "ctax_AEJM.rds")) |>
  filter(year >= 1985, year <= 2018) |>
  mutate(rater_LCU_USD18sw   = coalesce(rater_LCU_USD18 * share19, 0),
         emission_ctsectors  = ifelse(year < 1990, NA, emission_ctsectors),
         lemission_ctsectors = ifelse(year < 1990, NA, lemission_ctsectors)) |>
  group_by(ID) |>
  mutate(pindex = 100 * pgdp / pgdp[year == 2018][1],
         dlpgdp = 100 * log(pindex / shift_panel(pindex, ID, year, 1))) |>
  ungroup()
d_eu <- d |> filter(EU2 == 1, ID != "LIE")

ctrl_gdp  <- c("dlemptot", "dlpgdp", "dlempman")
ctrl_emis <- c("dlemptot", "dlpgdp", "dlempman", "dlrgdp")

# -----------------------------------------------------------------------------
# lp_estimate_ext(): lp_estimate() from 00_lp_functions.R with two options added
#   drop_years: years t left out of the estimation (their values still serve as lags)
#   cluster   : standard errors clustered by country instead of robust
# With the defaults it gives exactly the same results as lp_estimate().
# -----------------------------------------------------------------------------
lp_estimate_ext <- function(d, y, x, spec = "D", controls = character(0),
                            p = 8, lplags = 4, drop_years = NULL, cluster = FALSE) {
  d  <- arrange(d, ID, year)
  id <- d$ID; yr <- d$year
  sh <- function(v, k) shift_panel(v, id, yr, k)
  dy <- d[[paste0("d", y)]]
  xs <- d[[x]]
  if (spec == "D") xs <- xs - sh(xs, 1)

  rhs <- data.frame(X0 = xs)
  for (l in 1:lplags) rhs[[paste0("X", l)]] <- sh(xs, l)
  for (l in 1:lplags) rhs[[paste0("Y", l)]] <- sh(dy, l)
  for (cv in controls) for (l in 1:lplags) rhs[[paste0(cv, "_L", l)]] <- sh(d[[cv]], l)
  rhs$fe_id <- factor(id); rhs$fe_year <- factor(yr)
  xvars  <- setdiff(names(rhs), c("fe_id", "fe_year"))
  f_full <- reformulate(c(xvars, "fe_year + fe_id"), response = "lhs")
  f_tax  <- reformulate(c(setdiff(xvars, "X0"), "fe_year + fe_id"), response = "X0")
  keep   <- !(yr %in% drop_years)                       # NEW: drop years t

  n <- nrow(d); pp1 <- p + 1
  theta21 <- numeric(pp1); theta11 <- c(1, numeric(p))
  zz <- matrix(NA_real_, n, pp1)
  for (h in 0:p) {
    dat <- rhs; dat$lhs <- ifelse(keep, sh(dy, -h), NA)
    m1 <- lm(f_full, data = dat, na.action = na.exclude)
    theta21[h + 1] <- coef(m1)[["X0"]]
    k <- m1$rank - 1; e <- residuals(m1); smpl <- !is.na(e)
    etax <- rep(NA_real_, n); etax[smpl] <- residuals(lm(f_tax, data = dat[smpl, ]))
    N <- sum(smpl); V <- var(etax[smpl])
    zz[, h + 1] <- (N / (N - 1)) * (e * etax / V) / sqrt(N - k)
    if (h == 0) { n0 <- N; c0 <- n_distinct(id[smpl]) }
    if (h > 0) {
      dat$lhs <- ifelse(keep, sh(xs, -h), NA)
      theta11[h + 1] <- coef(lm(f_full, data = dat, na.action = na.exclude))[["X0"]]
    }
  }
  if (cluster) {                                         # NEW: cluster by country
    Z <- rowsum(ifelse(is.na(zz), 0, zz), id); G <- nrow(Z)
    vtheta21 <- crossprod(Z) / (sum(!is.na(zz[, 1])) - 1) * G / (G - 1)
  } else {                                               # as in 00_lp_functions.R
    vtheta21 <- matrix(0, pp1, pp1)
    for (i in 1:pp1) for (j in i:pp1)
      vtheta21[i, j] <- vtheta21[j, i] <- cov(zz[, i], zz[, j], use = "complete.obs")
  }
  list(theta21 = theta21, theta11 = theta11, vtheta21 = vtheta21,
       spec = spec, p = p, n_obs = n0, n_countries = c0)
}

# Effect on the LEVEL after 6 years (CIRF at h = 6), with its standard error
level6 <- function(...) {
  est <- lp_estimate_ext(..., x = "rater_LCU_USD18sw")
  r <- lp_irf(est)[7, ]
  c(est = r$cirf, se = r$se_cirf, n = est$n_obs, countries = est$n_countries)
}

# -----------------------------------------------------------------------------
# Check 2 data: Czechia and Slovakia employment (lost in the authors' name merge)
# -----------------------------------------------------------------------------
emp_raw <- function(sheet) {
  read_excel(here("data", "raw", "Total employment domestic_Thousand persons.xls"),
             sheet = sheet, range = "A11:AP55", col_types = "text") |>
    transmute(year = as.numeric(`TIME/GEO`),
              CZE = suppressWarnings(as.numeric(Czechia)),
              SVK = suppressWarnings(as.numeric(Slovakia))) |>
    pivot_longer(c(CZE, SVK), names_to = "ID")
}
cz_sk <- inner_join(rename(emp_raw("Data1"), tot = value),
                    rename(emp_raw("Data4"), man = value), by = c("year", "ID")) |>
  group_by(ID) |>
  mutate(g_tot = 100 * log(tot / shift_panel(tot, ID, year, 1)),
         g_man = 100 * log(man / shift_panel(man, ID, year, 1))) |>
  ungroup()
d_fix <- d_eu |>
  left_join(select(cz_sk, ID, year, g_tot, g_man), by = c("ID", "year")) |>
  mutate(dlemptot = ifelse(ID %in% c("CZE", "SVK"), g_tot, dlemptot),
         dlempman = ifelse(ID %in% c("CZE", "SVK"), g_man, dlempman)) |>
  select(-g_tot, -g_man)

# -----------------------------------------------------------------------------
# Table R1
# -----------------------------------------------------------------------------
checks <- list(
  "Baseline (paper)"                         = list(d = d_eu),
  "Czechia + Slovakia restored"              = list(d = d_fix),
  "SEs clustered by country"                 = list(d = d_eu, cluster = TRUE),
  "Drop ESP, GBR, LVA (tax misses sectors)"  = list(d = filter(d_eu, !ID %in% c("ESP", "GBR", "LVA"))),
  "Drop 1990-1994 (Nordic crisis)"           = list(d = d_eu, drop_years = 1990:1994),
  "Drop 2008-2013 (crisis, austerity)"       = list(d = d_eu, drop_years = 2008:2013)
)
tab <- bind_rows(lapply(names(checks), function(nm) {
  a <- checks[[nm]]
  g <- do.call(level6, c(a, y = "lrgdp", controls = list(ctrl_gdp)))
  e <- do.call(level6, c(a, y = "lemission_ctsectors", controls = list(ctrl_emis)))
  data.frame(check = nm,
             gdp = g[["est"]], gdp_se = g[["se"]],
             emissions = e[["est"]], emissions_se = e[["se"]],
             n_gdp = g[["n"]], countries = g[["countries"]], n_emissions = e[["n"]])
}))
print(mutate(tab, across(where(is.numeric), ~ round(.x, 2))), row.names = FALSE)
write.csv(tab, here("output", "tables", "robustness.csv"), row.names = FALSE)

# -----------------------------------------------------------------------------
# Table R2: placebo with leads. Regress growth in year t on the tax change in
# t+1 and t+2 (plus everything in the h = 0 regression). Under no anticipation
# and no reverse causality, both lead coefficients should be zero.
# Reported per 12-unit tax change (= the $40 x 30% experiment).
# -----------------------------------------------------------------------------
placebo <- function(d, y, controls) {
  d <- arrange(d, ID, year)
  sh <- function(v, k) shift_panel(v, d$ID, d$year, k)
  xs <- d$rater_LCU_USD18sw; xs <- xs - sh(xs, 1)
  dat <- data.frame(lhs = d[[paste0("d", y)]], X0 = xs, F1 = sh(xs, -1), F2 = sh(xs, -2),
                    fe_id = factor(d$ID), fe_year = factor(d$year))
  for (l in 1:4) { dat[[paste0("X", l)]] <- sh(xs, l); dat[[paste0("Y", l)]] <- sh(dat$lhs, l) }
  for (cv in controls) for (l in 1:4) dat[[paste0(cv, "_L", l)]] <- sh(d[[cv]], l)
  m <- lm(lhs ~ ., data = dat)
  b <- coef(m)[c("F1", "F2")]
  # heteroskedasticity-robust (HC1) covariance, computed by hand (no extra package)
  X  <- model.matrix(m)[, !is.na(coef(m)), drop = FALSE]; u <- residuals(m)
  XX <- solve(crossprod(X))
  V  <- (nobs(m) / (nobs(m) - ncol(X)) * XX %*% crossprod(X * u) %*% XX)[c("F1", "F2"), c("F1", "F2")]
  data.frame(outcome = y, n = nobs(m),
             lead1 = 12 * b[[1]], lead1_se = 12 * sqrt(V[1, 1]),
             lead2 = 12 * b[[2]], lead2_se = 12 * sqrt(V[2, 2]),
             p_joint = pchisq(drop(t(b) %*% solve(V) %*% b), 2, lower.tail = FALSE))
}
pl <- bind_rows(placebo(d_eu, "lrgdp", ctrl_gdp),
                placebo(d_eu, "lemission_ctsectors", ctrl_emis))
print(mutate(pl, across(where(is.numeric), ~ round(.x, 3))), row.names = FALSE)
write.csv(pl, here("output", "tables", "placebo_leads.csv"), row.names = FALSE)

# -----------------------------------------------------------------------------
# Fig R1: how much does the result depend on single countries or single periods?
#   Panel A: leave one taxed country out
#   Panel B: leave one 6-year window of years t out (rolling, 1996-2001 ... 2012-2017)
# Both for the effect on the level after 6 years. GDP results are saved as well.
# -----------------------------------------------------------------------------
taxed <- sort(unique(d_eu$ID[d_eu$ctaxever == 1]))
loo <- bind_rows(lapply(taxed, function(cc) {
  dd <- filter(d_eu, ID != cc)
  g <- level6(d = dd, y = "lrgdp", controls = ctrl_gdp)
  e <- level6(d = dd, y = "lemission_ctsectors", controls = ctrl_emis)
  data.frame(panel = "A. One taxed country left out", label = cc,
             outcome = c("GDP", "Emissions"),
             est = c(g[["est"]], e[["est"]]), se = c(g[["se"]], e[["se"]]))
}))
win <- bind_rows(lapply(1996:2012, function(s) {
  w <- s:(s + 5)
  g <- level6(d = d_eu, y = "lrgdp", controls = ctrl_gdp, drop_years = w)
  e <- level6(d = d_eu, y = "lemission_ctsectors", controls = ctrl_emis, drop_years = w)
  data.frame(panel = "B. One 6-year window left out", label = paste0(s, "-", s + 5),
             outcome = c("GDP", "Emissions"),
             est = c(g[["est"]], e[["est"]]), se = c(g[["se"]], e[["se"]]))
}))
sens <- bind_rows(loo, win)
write.csv(sens, here("output", "tables", "robustness_loo_windows.csv"), row.names = FALSE)
print(sens |> group_by(panel, outcome) |>
        summarise(min = round(min(est), 2), max = round(max(est), 2),
                  significant_5pct = sum(abs(est / se) > 1.96), n = n(), .groups = "drop"))

fig <- sens |>
  filter(outcome == "Emissions") |>
  mutate(label = factor(label, levels = rev(unique(label)))) |>
  ggplot(aes(est, label)) +
  geom_vline(xintercept = 0, colour = "grey70") +
  geom_vline(xintercept = tab$emissions[1], linetype = 2) +
  geom_errorbarh(aes(xmin = est - 1.96 * se, xmax = est + 1.96 * se),
                 height = 0, colour = "grey60") +
  geom_point(size = 2) +
  facet_wrap(~ panel, scales = "free_y") +
  labs(x = "Effect on emissions after 6 years (percent), 95% CI. Dashed line: full sample",
       y = NULL) +
  theme_bw()
ggsave(here("output", "figures", "Fig_R1_robustness.pdf"), fig, width = 8, height = 4.5)

# -----------------------------------------------------------------------------
# Report table for section 5.2 (same layout as table1_replication.tex)
#   Panel A: single checks   Panel B: ranges over 15 + 17 runs   Panel C: placebo
# -----------------------------------------------------------------------------
fmt   <- function(x, d = 2) formatC(x, format = "f", digits = d)
stars <- function(b, se) { p <- 2 * pnorm(-abs(b / se))
  ifelse(p < 0.01, "^{***}", ifelse(p < 0.05, "^{**}", ifelse(p < 0.1, "^{*}", ""))) }
est   <- function(b, se) paste0("$", fmt(b), stars(b, se), "$")
sei   <- function(se) paste0("(", fmt(se), ")")
rowA  <- function(lab, i) c(
  paste0(lab, " & ", est(tab$gdp[i], tab$gdp_se[i]), " & ", est(tab$emissions[i], tab$emissions_se[i]),
         " & ", tab$n_gdp[i], " / ", tab$n_emissions[i], " \\\\"),
  paste0(" & ", sei(tab$gdp_se[i]), " & ", sei(tab$emissions_se[i]), " & \\\\[2pt]"))
rng <- function(pn, out) { x <- filter(sens, panel == pn, outcome == out)
  paste0("$[", fmt(min(x$est)), ",\\ ", fmt(max(x$est)), "]$ (", sum(abs(x$est / x$se) > 1.96), "/", nrow(x), ")") }
pA <- "A. One taxed country left out"; pB <- "B. One 6-year window left out"
g <- pl[pl$outcome == "lrgdp", ]; e <- pl[pl$outcome == "lemission_ctsectors", ]

rob_tex <- c(
"\\begin{table}[htbp]",
"\\centering",
"\\caption{[Title]}",
"\\label{tab:robustness}",
"\\begin{tabular}{lccc}",
"\\toprule",
" & GDP & Emissions (taxed sectors) & Obs. (GDP / emissions) \\\\",
"\\midrule",
"\\multicolumn{4}{l}{\\textit{Panel A: Cumulative effect after 6 years, restricted model (percent)}} \\\\[2pt]",
rowA("Baseline (Table 1)", 1),
rowA("Standard errors clustered by country", 3),
rowA("Without ESP, GBR, LVA", 4),
rowA("Without 1990--1994", 5),
rowA("Without 2008--2013", 6),
"\\midrule",
"\\multicolumn{4}{l}{\\textit{Panel B: Range of the effect after 6 years (significant at 5\\% / runs)}} \\\\[2pt]",
paste0("One taxed country left out & ", rng(pA, "GDP"), " & ", rng(pA, "Emissions"), " & \\\\"),
paste0("One 6-year window left out & ", rng(pB, "GDP"), " & ", rng(pB, "Emissions"), " & \\\\[2pt]"),
"\\midrule",
"\\multicolumn{4}{l}{\\textit{Panel C: Placebo, growth in $t$ on future tax changes (per \\$12 share-weighted)}} \\\\[2pt]",
paste0("Tax change in $t+1$ & ", est(g$lead1, g$lead1_se), " & ", est(e$lead1, e$lead1_se), " & ", g$n, " / ", e$n, " \\\\"),
paste0(" & ", sei(g$lead1_se), " & ", sei(e$lead1_se), " & \\\\"),
paste0("Tax change in $t+2$ & ", est(g$lead2, g$lead2_se), " & ", est(e$lead2, e$lead2_se), " & \\\\"),
paste0(" & ", sei(g$lead2_se), " & ", sei(e$lead2_se), " & \\\\"),
paste0("$p$-value, joint test & ", fmt(g$p_joint), " & ", fmt(e$p_joint), " & \\\\"),
"\\bottomrule",
"\\end{tabular}",
"",
"\\vspace{4pt}",
"\\begin{minipage}{0.95\\textwidth}",
"\\footnotesize \\textit{Notes:} [Your notes here.]",
"\\end{minipage}",
"\\end{table}")
writeLines(rob_tex, here("output", "tables", "table3_robustness.tex"))
cat(rob_tex, sep = "\n")
