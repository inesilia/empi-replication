# =============================================================================
# 00_run_all.R
# Runs the whole replication from raw data to figures and tables.
# Open empi.Rproj first, then source this file.
# =============================================================================
library(here)

# 1. Data: raw files -> data/clean/ctax_AEJM.rds
source(here("code", "01_clean", "01_clean.R"))

# 2. Main results -> output/figures/ and output/tables/
source(here("code", "02_main_results", "01_tax_rates_and_event_study.R"))
source(here("code", "02_main_results", "02_local_projections.R"))
source(here("code", "02_main_results", "03_svar.R"))

# 3. Extension: staggered difference-in-differences (about 1 minute, bootstrap)
source(here("code", "03_extension", "01_staggered_did.R"))

# 4. Robustness of the main result (section 5.2): leave-one-out, placebo leads, clustered SEs
source(here("code", "03_extension", "01_robustness.R"))
