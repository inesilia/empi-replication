# =============================================================================
# 02_report_table.R
# Writes the extension table of the report (Table 2, section 5.1) as LaTeX,
# built from the output of 01_staggered_did.R and 02_local_projections.R.
# Output: output/tables/table2_extension.tex  (use \input{table2_extension})
# =============================================================================

library(dplyr)
library(here)

did <- read.csv(here("output", "tables", "ext_did_results.csv"))
lp  <- read.csv(here("output", "tables", "lp_results.csv"))

fmt   <- function(x, d = 2) formatC(x, format = "f", digits = d)
stars <- function(est, se) {
  p <- 2 * pnorm(-abs(est / se))
  ifelse(p < 0.01, "^{***}", ifelse(p < 0.05, "^{**}", ifelse(p < 0.1, "^{*}", "")))
}

rows <- c("Emissions, taxed sectors" = "lemission_ctsectors",
          "Real GDP" = "lrgdp", "Total employment" = "lemptot")

body <- c()
for (o in names(rows)) {
  r <- filter(did, sample == "All taxes", outcome == o)
  l <- filter(lp, outcome == rows[[o]], spec == "D", h == 6)
  scale <- 12 / r$mean_rate_sw_treated     # to a $40 tax covering 30% ($12 share-weighted)
  est <- c(r$twfe_att, r$twfe_trend_att, r$cs_avg_e0_6, r$cs_avg_e0_6 * scale, l$cirf)
  se  <- c(r$twfe_se,  r$twfe_trend_se,  r$cs_avg_e0_6_se, r$cs_avg_e0_6_se * scale, l$se_cirf)
  last <- o == names(rows)[length(rows)]
  body <- c(body,
    paste0(o, " & ", paste0("$", fmt(est), stars(est, se), "$", collapse = " & "),
           " & ", fmt(r$pretrend_p), " \\\\"),
    paste0(" & ", paste0("(", fmt(se), ")", collapse = " & "), " & \\\\",
           if (!last) "[2pt]" else ""))
}

tex <- c(
"\\begin{table}[H]",
"\\centering",
"\\caption{Staggered difference-in-differences: effect of introducing a carbon tax}",
"\\label{tab:extension}",
"\\small",
"\\begin{tabular}{lcccccc}",
"\\toprule",
" & (1) & (2) & (3) & (4) & (5) & (6) \\\\",
" & TWFE & TWFE + & C--S avg. & C--S scaled & LP (paper) & Pre-trend \\\\",
" &  & trends & years 0--6 & \\$40, 30\\% & year 6 & $p$-value \\\\",
"\\midrule",
body,
"\\bottomrule",
"\\end{tabular}",
"",
"  \\tablenotes{Effects of carbon-tax adoption in percent. (1)--(2): country and",
"  year fixed effects, (2) with country-specific linear trends; standard errors",
"  clustered by country. (3): \\citet{callaway2021}, average effect 0--6 years after",
"  adoption, cluster-bootstrap standard errors. (4): (3) rescaled to a \\$40 tax",
"  covering 30\\% of emissions, assuming proportional effects. (5): Table~\\ref{tab:main}.",
"  (6): joint test of zero effects in years $-5$ to $-2$. $^{***}p<0.01$,",
"  $^{**}p<0.05$, $^{*}p<0.1$.}",
"\\end{table}"
)
writeLines(tex, here("output", "tables", "table2_extension.tex"))
cat(tex, sep = "\n")
