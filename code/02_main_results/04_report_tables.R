# =============================================================================
# 04_report_tables.R
# Writes the replication table for the report (section 3.1) as LaTeX,
# built from the output of 02_local_projections.R.
# Output: output/tables/table1_replication.tex
# =============================================================================

library(dplyr)
library(here)

lp <- read.csv(here("output", "tables", "lp_results.csv"))
t2 <- read.csv(here("output", "tables", "table2_LP_full_sample.csv"))

stars <- function(p) ifelse(p < 0.01, "^{***}", ifelse(p < 0.05, "^{**}", ifelse(p < 0.1, "^{*}", "")))
fmt   <- function(x, d = 2) formatC(x, format = "f", digits = d)

# Panel A: cumulative effect after 6 years (CIRF, h = 6)
cell <- function(outcome, spec) {
  r <- filter(lp, outcome == !!outcome, spec == !!spec, h == 6)
  p <- 2 * pnorm(-abs(r$cirf / r$se_cirf))
  c(est = paste0("$", fmt(r$cirf), stars(p), "$"), se = paste0("(", fmt(r$se_cirf), ")"))
}
outs <- c("lrgdp", "lemptot", "lemission_ctsectors")
rowA <- function(spec) sapply(outs, function(o) cell(o, spec))
A_D <- rowA("D"); A_L <- rowA("L")
nobs <- sapply(outs, function(o) filter(lp, outcome == o, spec == "D", h == 0)$n_obs_h0)

# Panel B: Table 2 of the paper (LP, full sample), ours vs. paper
paper_t2 <- c(0.02, 0.07, -0.22, -2.54, -0.75)

tex <- c(
"\\begin{table}[H]",
"  \\centering",
"  \\caption{Replication of the main results: effects of a \\$40/ton carbon tax covering 30\\% of emissions}",
"  \\label{tab:main}",
"  \\small",
"\\begin{tabular}{lccc}",
"\\toprule",
" & GDP & Total employment & Emissions (taxed sectors) \\\\",
"\\midrule",
"\\multicolumn{4}{l}{\\textit{Panel A: Cumulative effect after 6 years (percent)}} \\\\[2pt]",
paste0("Restricted (D) & ", paste(A_D["est", ], collapse = " & "), " \\\\"),
paste0(" & ", paste(A_D["se", ], collapse = " & "), " \\\\"),
paste0("Unrestricted (L) & ", paste(A_L["est", ], collapse = " & "), " \\\\"),
paste0(" & ", paste(A_L["se", ], collapse = " & "), " \\\\"),
"Paper (D / L) & negligible / $\\approx 2$ & $\\approx 0$ / $\\approx 0$ & $-3.9$ / $-6.4$ \\\\",
"\\midrule",
"\\end{tabular}",
"\\vspace{2pt}",
"\\begin{tabular}{lccccc}",
"\\multicolumn{6}{l}{\\textit{Panel B: Test of no long-run effect on growth (paper's Table 2, LP)}} \\\\[2pt]",
" & GDP & GDP p.c. & Total emp. & Manuf. emp. & Emissions \\\\",
"\\midrule",
paste0("$t$-statistic, replication & ", paste(paste0("$", fmt(t2$t_stat), "$"), collapse = " & "), " \\\\"),
paste0("$p$-value, replication & ", paste(fmt(t2$p_value), collapse = " & "), " \\\\"),
paste0("$t$-statistic, paper & ", paste(paste0("$", fmt(paper_t2), "$"), collapse = " & "), " \\\\"),
"\\bottomrule",
"\\end{tabular}",
"",
paste0("  \\tablenotes{Panel~A: cumulative effect after 6 years of a permanent \\$40/ton ",
       "tax covering 30\\% of emissions, from panel local projections with four lags and ",
       "country and year fixed effects; 29 countries, ", nobs[1], " (GDP, employment) and ",
       nobs[3], " (emissions) observations. Robust standard errors in parentheses. Panel~B: ",
       "$t$-statistics for no long-run effect on growth (horizon 8, unrestricted model). ",
       "$^{***}p<0.01$, $^{**}p<0.05$, $^{*}p<0.1$.}"),
"\\end{table}"
)
writeLines(tex, here("output", "tables", "table1_replication.tex"))
cat(tex, sep = "\n")
