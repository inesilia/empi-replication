# =============================================================================
# 03_svar.R
# Panel structural VAR (SVAR): the paper's second estimation method.
# R translation of the SVAR block in EUctax_figures_2.do (program varirf).
#
#   Fig 4b  : effect on GDP growth, bivariate SVAR, restricted ("D")
#   Table 2 : SVAR row, test of no long-run effect on the growth rate
#   Table 3 : test of strict exogeneity (Granger causality: does past
#             growth predict the tax?)
#
# Model: two equations, 4 lags, country and year fixed effects
#   tax_t    = lags of (tax, growth)                + FE + e1   (tax eq.)
#   growth_t = b0 * tax_t + lags of (tax, growth)   + FE + e2   (growth eq.)
# Identification (Cholesky): the tax can affect growth in the same year,
# but growth affects the tax only with a lag of one year.
# Estimated jointly by SUR (Stata: sureg). Standard errors of the IRF by a
# parametric bootstrap with 1000 draws.
# NOTE: R's random numbers differ from Stata's even with the same seed, so
# bootstrap standard errors differ slightly from the paper; point estimates
# and the Table 3 test do not use the bootstrap and should match exactly.
# =============================================================================

library(dplyr)
library(ggplot2)
library(here)
source(here("code", "02_main_results", "00_lp_functions.R"))

dir.create(here("output", "figures"), recursive = TRUE, showWarnings = FALSE)
dir.create(here("output", "tables"),  recursive = TRUE, showWarnings = FALSE)

# -----------------------------------------------------------------------------
# Data (same preparation as 02_local_projections.R)
# -----------------------------------------------------------------------------
d <- readRDS(here("data", "clean", "ctax_AEJM.rds")) |>
  filter(year >= 1985, year <= 2018) |>
  mutate(rater_LCU_USD18sw = coalesce(rater_LCU_USD18 * share19, 0),
         emission_ctsectors  = ifelse(year < 1990, NA, emission_ctsectors),
         lemission_ctsectors = ifelse(year < 1990, NA, lemission_ctsectors))
d_eu <- d |> filter(EU2 == 1, ID != "LIE")

# -----------------------------------------------------------------------------
# SUR estimation (Stata sureg, two-step FGLS)
# -----------------------------------------------------------------------------
sur2 <- function(y1, X1, y2, X2) {
  b1 <- qr.coef(qr(X1), y1); b2 <- qr.coef(qr(X2), y2)
  E  <- cbind(y1 - X1 %*% b1, y2 - X2 %*% b2)
  S  <- crossprod(E) / nrow(E)            # Sigma = E'E / N (no df correction)
  Si <- solve(S)
  XtX <- rbind(cbind(Si[1, 1] * crossprod(X1),     Si[1, 2] * crossprod(X1, X2)),
               cbind(Si[2, 1] * crossprod(X2, X1), Si[2, 2] * crossprod(X2)))
  Xty <- c(Si[1, 1] * crossprod(X1, y1) + Si[1, 2] * crossprod(X1, y2),
           Si[2, 1] * crossprod(X2, y1) + Si[2, 2] * crossprod(X2, y2))
  V <- solve(XtX)
  list(b = as.vector(V %*% Xty), V = V, k1 = ncol(X1))
}

# -----------------------------------------------------------------------------
# varirf: IRF of (tax, growth) to a unit tax shock, from the VAR coefficients
#   b = (tax eq: L1 tax, L1 growth, ..., L4 tax, L4 growth,
#        growth eq: tax_t, L1 tax, L1 growth, ..., L4 tax, L4 growth)
# -----------------------------------------------------------------------------
varirf <- function(b, svlags, p) {
  k0 <- 2 * svlags
  A0inv <- solve(matrix(c(1, -b[k0 + 1], 0, 1), 2, 2))
  B <- vector("list", svlags); BLR <- A0inv
  for (i in 1:svlags) {
    ki <- 2 * i - 1
    Ai <- rbind(b[ki:(ki + 1)], b[(k0 + ki + 1):(k0 + ki + 2)])
    B[[i]] <- A0inv %*% Ai
    BLR <- BLR - B[[i]]
  }
  theta21lr <- solve(BLR)[2, 1]            # long-run effect on growth
  path <- cbind(matrix(0, 2, svlags), A0inv %*% c(1, 0))
  for (j in 2:(p + 1)) {
    xj <- c(0, 0)
    for (i in 1:svlags) xj <- xj + B[[i]] %*% path[, ncol(path) - i + 1]
    path <- cbind(path, xj)
  }
  irf <- t(path[, (svlags + 1):ncol(path)])  # (p+1) x 2: tax, growth
  list(theta11 = irf[, 1], theta21 = irf[, 2], theta21lr = theta21lr)
}

# -----------------------------------------------------------------------------
# svar_estimate(): estimate the panel SVAR, bootstrap, and tests
# -----------------------------------------------------------------------------
svar_estimate <- function(d, y, x, spec = "D", svlags = 4, p = 8,
                          year_fe = TRUE, nbs = 1000, seed = 3122020) {
  d  <- arrange(d, ID, year)
  id <- d$ID; yr <- d$year
  sh <- function(v, k) shift_panel(v, id, yr, k)
  dy <- d[[paste0("d", y)]]
  xs <- d[[x]]
  if (spec == "D") xs <- xs - sh(xs, 1)

  lags <- do.call(cbind, lapply(1:svlags, function(i)
    cbind(sh(xs, i), sh(dy, i))))
  colnames(lags) <- paste0(rep(c("x_L", "y_L"), svlags), rep(1:svlags, each = 2))

  ok <- complete.cases(xs, dy, lags)       # sureg: one common sample
  fe <- if (year_fe) model.matrix(~ factor(id[ok]) + factor(yr[ok]))
        else model.matrix(~ factor(id[ok]))
  X1 <- cbind(lags[ok, ], fe)
  X2 <- cbind(x_L0 = xs[ok], lags[ok, ], fe)

  fit <- sur2(xs[ok], X1, dy[ok], X2)
  k0 <- 2 * svlags; k1 <- fit$k1
  idx  <- c(1:k0, (k1 + 1):(k1 + 1 + k0))  # VAR coefficients only
  bhat <- fit$b[idx]; vhat <- fit$V[idx, idx]

  est <- varirf(bhat, svlags, p)

  # parametric bootstrap: draw coefficients from N(bhat, vhat)
  set.seed(seed)
  L <- t(chol(vhat))
  draws <- replicate(nbs, {
    r <- varirf(bhat + as.vector(L %*% rnorm(length(bhat))), svlags, p)
    c(r$theta21, r$theta21lr)
  })
  vtheta21 <- cov(t(draws[1:(p + 1), ]))
  vlr      <- var(draws[p + 2, ])

  # Table 2 (SVAR): t-stat of the long-run effect, levels specification only
  t_lr <- if (spec == "L") est$theta21lr / sqrt(vlr) else NA

  # Table 3: Granger test, lags of growth in the tax equation are all zero
  g <- seq(2, k0, by = 2)
  wald <- as.numeric(t(bhat[g]) %*% solve(vhat[g, g]) %*% bhat[g])

  list(theta11 = est$theta11, theta21 = est$theta21, vtheta21 = vtheta21,
       spec = spec, y = y, x = x, p = p,
       t_lr = t_lr, p_lr = 2 * pnorm(-abs(t_lr)),
       granger_F = wald / svlags,
       granger_p = pchisq(wald, svlags, lower.tail = FALSE))
}

x <- "rater_LCU_USD18sw"

# -----------------------------------------------------------------------------
# Figure 4b: GDP growth, bivariate SVAR, restricted
# -----------------------------------------------------------------------------
cat("Estimating Fig 4b ...\n")
sv_gdp_D <- svar_estimate(d_eu, "lrgdp", x, spec = "D")
res_4b <- lp_irf(sv_gdp_D)     # same $40 x 30% policy as the LP figures
g <- plot_irf(res_4b, "IRF", title = "Fig 4b: Real GDP growth (SVAR, restricted)")
ggsave(here("output", "figures", "Fig_4b.pdf"), g, width = 6, height = 4)
write.csv(round(res_4b, 3), here("output", "tables", "svar_gdp_D.csv"), row.names = FALSE)

# -----------------------------------------------------------------------------
# Tables 2 (SVAR row) and 3, full sample
# Paper, Table 2 SVAR: GDP -0.01, GDP pc -0.05, total emp. -0.75,
#                      manuf. emp. -0.30, emissions 1.07
# Paper, Table 3 F:    GDP 2.21, GDP pc 2.54, total emp. 1.04,
#                      manuf. emp. 0.82, emissions 0.56
# -----------------------------------------------------------------------------
outcomes <- c("GDP" = "lrgdp", "GDP per capita" = "lrgdppc",
              "Total employment" = "lemptot",
              "Manufacturing employment" = "lempman",
              "Emissions" = "lemission_ctsectors")
tab <- bind_rows(lapply(names(outcomes), function(nm) {
  cat("Estimating", nm, "...\n")
  sL <- svar_estimate(d_eu, outcomes[[nm]], x, spec = "L")
  sD <- svar_estimate(d_eu, outcomes[[nm]], x, spec = "D", nbs = 1)
  data.frame(outcome = nm,
             table2_svar_t = round(sL$t_lr, 2), table2_svar_p = round(sL$p_lr, 2),
             table3_F = round(sD$granger_F, 2), table3_p = round(sD$granger_p, 3))
}))
write.csv(tab, here("output", "tables", "table2_svar_table3.csv"), row.names = FALSE)
print(tab, row.names = FALSE)
