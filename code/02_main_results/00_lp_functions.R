# =============================================================================
# 00_lp_functions.R
# Helper functions for the local-projection (LP) estimates.
# R translation of the LP block in EUctax_figures_2.do and of
# EUctax_IRF_CIRF_lin_fig.do. Sourced by 02_local_projections.R.
# =============================================================================

library(dplyr)
library(ggplot2)

# -----------------------------------------------------------------------------
# Panel lag/lead that respects the year (like Stata's L. and F. after xtset)
# k > 0: lag (value in year t-k);  k < 0: lead (value in year t+|k|)
# -----------------------------------------------------------------------------
shift_panel <- function(x, id, year, k) {
  x[match(paste(id, year - k), paste(id, year))]
}

# -----------------------------------------------------------------------------
# lp_estimate(): runs the LP regressions for horizons h = 0..p
#
# For each h (Stata: reg F`h'.d`y' L(0/4).`DS'`x' L(1/4).d`y' controls i.year cdum*):
#     dy_{i,t+h} = theta21_h * x_{i,t} + 4 lags of x + 4 lags of dy
#                  + 4 lags of control variables + year FE + country FE + error
#   theta21_h = effect of a one-unit change in x today on growth h years ahead
#
# Also estimates theta11_h, the response of x itself (the tax path) to its own
# change. This is needed because a tax increase today predicts further tax
# changes later; theta11 is used to build a specific tax path (see lp_irf()).
#
# spec = "L": x enters in levels         (the paper's "unrestricted" version)
# spec = "D": x enters in first differences (the paper's "restricted" version)
#
# Standard errors follow the authors: heteroskedasticity-robust, with the
# covariance ACROSS horizons computed from each observation's score
# (residual x residualized tax). Needed for the cumulative responses.
# -----------------------------------------------------------------------------
lp_estimate <- function(d, y, x, spec = "D", controls = character(0),
                        year_fe = TRUE, p = 8, lplags = 4) {
  d  <- arrange(d, ID, year)
  id <- d$ID; yr <- d$year
  sh <- function(v, k) shift_panel(v, id, yr, k)

  dy <- d[[paste0("d", y)]]                     # growth rate, e.g. dlrgdp
  xs <- d[[x]]
  if (spec == "D") xs <- xs - sh(xs, 1)         # first difference of the tax

  # right-hand-side variables (same in every horizon)
  rhs <- data.frame(X0 = xs)
  for (l in 1:lplags) rhs[[paste0("X", l)]] <- sh(xs, l)
  for (l in 1:lplags) rhs[[paste0("Y", l)]] <- sh(dy, l)
  for (cv in controls) for (l in 1:lplags)
    rhs[[paste0(cv, "_L", l)]] <- sh(d[[cv]], l)
  rhs$fe_id   <- factor(id)
  rhs$fe_year <- factor(yr)

  xvars  <- names(rhs)[!names(rhs) %in% c("fe_id", "fe_year")]
  fe     <- if (year_fe) "fe_year + fe_id" else "fe_id"
  f_full <- reformulate(c(xvars, fe), response = "lhs")
  f_tax  <- reformulate(c(setdiff(xvars, "X0"), fe), response = "X0")

  n <- nrow(d); pp1 <- p + 1
  theta21 <- numeric(pp1); theta11 <- c(1, numeric(p))
  zz <- matrix(NA_real_, n, pp1); zu <- matrix(NA_real_, n, pp1)

  for (h in 0:p) {
    # (1) outcome regression at horizon h
    dat <- rhs; dat$lhs <- sh(dy, -h)
    m1 <- lm(f_full, data = dat, na.action = na.exclude)
    theta21[h + 1] <- coef(m1)[["X0"]]
    k    <- m1$rank - 1                       # Stata e(df_m)
    e    <- residuals(m1)
    smpl <- !is.na(e)

    # (2) residualized tax: tax on all other regressors, same sample
    m3 <- lm(f_tax, data = dat[smpl, ])
    etax <- rep(NA_real_, n); etax[smpl] <- residuals(m3)
    N <- sum(smpl); V <- var(etax[smpl])

    # score for the outcome coefficient
    zz[, h + 1] <- (N / (N - 1)) * (e * etax / V) / sqrt(N - k)

    # (3) response of the tax itself at horizon h (own sample, as in Stata)
    if (h > 0) {
      dat$lhs <- sh(xs, -h)
      m4 <- lm(f_full, data = dat, na.action = na.exclude)
      theta11[h + 1] <- coef(m4)[["X0"]]
      zu[, h + 1] <- (N / (N - 1)) * (residuals(m4) * etax / V) / sqrt(N - k)
    }
  }

  # covariance across horizons (pairwise overlapping samples, like Stata corr)
  vcov_scores <- function(z, start) {
    v <- matrix(0, pp1, pp1)
    for (i in start:pp1) {
      v[i, i] <- var(z[, i], na.rm = TRUE)
      if (i < pp1) for (j in (i + 1):pp1) {
        v[i, j] <- v[j, i] <- cov(z[, i], z[, j], use = "complete.obs")
      }
    }
    v
  }
  vtheta21 <- vcov_scores(zz, 1)
  vtheta11 <- vcov_scores(zu, 2)

  list(theta21 = theta21, theta11 = theta11, vtheta21 = vtheta21,
       vtheta11 = vtheta11, spec = spec, y = y, x = x, p = p,
       n_obs = sum(!is.na(zz[, 1])), n_countries = n_distinct(id))
}

# -----------------------------------------------------------------------------
# lp_irf(): turns the LP coefficients into the effect of a specific tax policy
# (EUctax_IRF_CIRF_lin_fig.do)
#
# Policy: a carbon tax of $40/ton covering 30% of emissions (swfac = 0.3),
#   spec "L": tax stays at 40 forever    (xpath = 40, 40, 40, ...)
#   spec "D": tax rises by 40 once       (change path = 40, 0, 0, ...)
# Step (i): find the sequence of tax "shocks" that produces exactly this path,
#           using theta11 (how the tax responds to its own shocks).
# Step (ii): IRF = sum of theta21 responses to those shocks.
# CIRF = cumulative sum of the IRF = effect on the LEVEL (e.g. of log GDP x100).
# -----------------------------------------------------------------------------
lp_irf <- function(est, rateinit = 40, swfac = 0.3) {
  p <- est$p; pp1 <- p + 1
  xpath0 <- if (est$spec == "L") rep(1, pp1) else c(1, rep(0, p))
  xpath  <- rateinit * xpath0

  B <- diag(pp1)
  for (h in 1:p) for (i in 1:h) B[h + 1, i] <- est$theta11[h - i + 2]
  epsx <- solve(B, xpath * swfac)

  shockmat <- diag(pp1)
  for (i in 1:pp1) for (j in i:pp1) shockmat[i, j] <- epsx[j - i + 1]

  irf  <- as.vector(t(shockmat) %*% est$theta21)
  virf <- t(shockmat) %*% est$vtheta21 %*% shockmat
  mcum <- upper.tri(diag(pp1), diag = TRUE) * 1
  cirf  <- as.vector(t(mcum) %*% irf)
  vcirf <- t(mcum) %*% virf %*% mcum

  data.frame(h = 0:p,
             irf = irf,  se_irf  = sqrt(diag(virf)),
             cirf = cirf, se_cirf = sqrt(diag(vcirf)))
}

# -----------------------------------------------------------------------------
# plot_irf(): figure in the style of the paper (67% and 95% bands)
# -----------------------------------------------------------------------------
plot_irf <- function(res, type = c("IRF", "CIRF"), emissions = FALSE,
                     pplot = 6, title = NULL, nlags = 4) {
  type <- match.arg(type)
  b  <- if (type == "IRF") res$irf else res$cirf
  se <- if (type == "IRF") res$se_irf else res$se_cirf
  rng  <- if (emissions) 10 else 4
  step <- if (emissions) 2.5 else 1
  if (type == "CIRF") { rng <- 2 * rng; step <- 2 * step }

  df <- data.frame(h = res$h, b = b, se = se) |> filter(h <= pplot)
  ggplot(df, aes(h, b)) +
    geom_ribbon(aes(ymin = b - 1.96 * se, ymax = b + 1.96 * se),
                fill = "red", alpha = 0.3) +
    geom_ribbon(aes(ymin = b - se, ymax = b + se), fill = "red", alpha = 0.6) +
    geom_hline(yintercept = 0) +
    geom_line(colour = "darkred", linewidth = 0.8) +
    scale_x_continuous(breaks = 0:pplot) +
    scale_y_continuous(breaks = seq(-rng, rng, step)) +
    coord_cartesian(ylim = c(-rng, rng)) +
    labs(x = "Years after implementation", y = "Percentage points",
         title = title,
         caption = paste0("67% and 95% confidence bands. Includes ", nlags,
                          " lags of all regressors.")) +
    theme_bw()
}
