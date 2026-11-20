# =============================================================================
# 01_clean_data.R
# Builds the analysis data set ctax_AEJM from the raw files.
# R translation of: names.do, ctax.do, emisson_2018.do, employment.do,
#                   gdp.do, merge_and_calculate_2018.do
# (Metcalf & Stock, "The Macroeconomic Impact of Europe's Carbon Taxes")
#
# Input : empi/data/raw/   (raw files with their ORIGINAL names, see below)
# Output: empi/data/clean/ctax_AEJM.rds  (+ .csv)
#
# Optional check: if empi/data/raw/ctax_AEJM_original.dta (the authors' file)
# exists, the script compares every variable with it at the end.
# =============================================================================

library(dplyr)
library(tidyr)
library(readxl)
library(here)   # paths relative to the empi project root (open empi.Rproj)

raw   <- function(f) here("data", "raw", f)
clean <- function(f) here("data", "clean", f)

# Set TRUE to fix the name mismatch that drops CZE and SVK employment in the
# original code (see section 4). FALSE = replicate the authors exactly.
FIX_EMPLOYMENT_NAMES <- FALSE

# -----------------------------------------------------------------------------
# Helpers
# -----------------------------------------------------------------------------

# Stata-style merge: full outer join; for variables present in both data sets,
# the master value is kept, except for rows that only exist in `using`.
stata_merge <- function(master, using, by) {
  common <- setdiff(intersect(names(master), names(using)), by)
  out <- full_join(mutate(master, .in_master = TRUE), using,
                   by = by, suffix = c("", ".using"))
  only_using <- is.na(out$.in_master)
  for (v in common) {
    u <- paste0(v, ".using")
    out[[v]][only_using] <- out[[u]][only_using]
    out[[u]] <- NULL
  }
  select(out, -.in_master)
}

# Gap-aware lag within a panel (like Stata's L. after xtset):
# value of x in year t-1, NA if that year is not in the data.
lag_year <- function(x, year) x[match(year - 1, year)]

# max/min that return NA (not -Inf/Inf with a warning) when everything is missing
max_na <- function(x) if (all(is.na(x))) NA_real_ else max(x, na.rm = TRUE)
min_na <- function(x) if (all(is.na(x))) NA_real_ else min(x, na.rm = TRUE)

# Eurostat files code missing values as ":"
to_num <- function(x) suppressWarnings(as.numeric(ifelse(x == ":", NA, x)))

# =============================================================================
# 1. names.do: country-code crosswalk
# =============================================================================
names_tbl <- read_excel(raw("names_2digit_corrected.xlsx"))   # country, name, country2

names_tbl <- names_tbl |>
  mutate(
    country = case_when(country2 == "ME" ~ "MNE",
                        country2 == "MK" ~ "MKD",
                        TRUE ~ country)
  ) |>
  filter(!(country2 %in% c("EU28", "EA19", "EA12", "EU15", "EU27_2019", "EA")),
         country != "EURO")

# standardize country names (same recodes as names.do)
name_fix <- c(
  "Azerbaidjan" = "Azerbaijan",
  "Bosnia-Herzegovina" = "Bosnia and Herzegovina",
  "Congo, Dem. Rep. Of" = "Congo_the Democratic Republic of the",
  "Côte d'Ivoire" = "Cote d'Ivoire",
  "Falkland Islands" = "Falkland Islands (Malvinas)",
  "Iran" = "Iran, Islamic Republic of",
  "North Korea" = "Korea, Democratic People's Republic of",
  "South Korea" = "Korea, Republic of",
  "Kirghizistan" = "Kyrgyzstan",
  "Laos" = "Lao People's Democratic Republic",
  "Libya" = "Libyan Arab Jamahiriya",
  "Macau" = "Macao",
  "Macedonia" = "Macedonia, the former Yugoslav Republic of",
  "Micronesia, Federated states of" = "Micronesia, Federated States of",
  "Moldova" = "Moldova, Republic of",
  "Pacific Islands (Palau)" = "Palau",
  "Russia" = "Russian Federation",
  "Syria" = "Syrian Arab Republic",
  "Chinese Taipei" = "Taiwan_Province of China",
  "Tadjikistan" = "Tajikistan",
  "United Republic of Tanzania" = "Tanzania_United Republic of",
  "Turkménistan" = "Turkmenistan",
  "Vietnam" = "Viet Nam",
  "United States Virgin Islands" = "Virgin Islands_USA",
  "Slovak Republic" = "Slovakia",
  "Czech Republic" = "Czech Rep"
)

names_tbl <- names_tbl |>
  mutate(
    name = case_when(country == "UGA" ~ "Uganda",
                     country == "UNK" ~ "Kosovo",
                     name %in% names(name_fix) ~ unname(name_fix[name]),
                     TRUE ~ name),
    country = recode(country,
                     "FYUG-HRV" = "HRV", "USSR-EST" = "EST", "USSR-LVA" = "LVA",
                     "USSR-LTU" = "LTU", "USSR-RUS" = "RUS")
  ) |>
  rename(ID = country, country = name, ID_2digit = country2)

if (anyDuplicated(names_tbl$ID)) warning("names: ID not unique")

# =============================================================================
# 2. ctax.do: carbon tax data (World Bank + Dolphin et al.)
# =============================================================================
EUctax <- c("CHE","DNK","ESP","EST","FIN","FRA","GBR","IRL","ISL","LVA",
            "NOR","POL","PRT","SVN","SWE","LIE")
wb <- raw("WB_CarbonTaxData.xlsx")

# share of revenue initially earmarked for tax reduction
IntRevRec <- read_excel(wb, sheet = "CTaxDetails", range = "A2:U19") |>
  transmute(country = ifelse(Country == "UK", "United Kingdom", Country),
            IntRevRec = as.numeric(`Revenue Recycling Variable`)) |>
  inner_join(select(names_tbl, ID, country), by = "country")

# share of GHG emissions covered by the tax (only 2019 in the sheet)
share <- read_excel(wb, sheet = "share") |>
  pivot_longer(all_of(EUctax), names_to = "ID", values_to = "share") |>
  mutate(year = as.numeric(year))

# nominal carbon tax rate in local currency
rate <- read_excel(wb, sheet = "rate_LCU", range = "A2:Q32") |>
  mutate(across(everything(), as.numeric)) |>
  pivot_longer(all_of(EUctax), names_to = "ID", values_to = "rate_CTI_LCU")

# Dolphin's emissions-weighted carbon price (2015 USD)
ctax <- read.csv(raw("ECP_tax_2013.csv"), stringsAsFactors = FALSE) |>
  rename_with(tolower) |>
  select(-ecp_co2_tax_usd_2015) |>
  mutate(country = ifelse(country == "Yemen, Rep.", "Yemen", country)) |>
  inner_join(select(names_tbl, ID, country), by = "country")  # Dolphin has no LIE

ctax <- ctax |>
  stata_merge(share, by = c("ID", "year")) |>
  stata_merge(rate,  by = c("ID", "year")) |>
  stata_merge(IntRevRec, by = "ID") |>
  group_by(ID) |>
  mutate(share19 = coalesce(max_na(share), 0)) |>
  ungroup()

# =============================================================================
# 3. emisson_2018.do: CO2 from fuel combustion (Eurostat)
#    Data2 = total, Data6, Data21 = road transport,
#    Data31 = commercial/institutional, Data32 = households
#    Note: range A11:AK44 stops at 2017, so 2018 emissions are missing
#    (same as in the original).
# =============================================================================
read_emission <- function(k) {
  read_excel(raw("env_air_gge_with2018data.xls"), sheet = paste0("Data", k),
             range = "A11:AK44", col_types = "text") |>
    rename(year = `TIME/GEO`) |>
    pivot_longer(-year, names_to = "ID_2digit", values_to = paste0("emission", k)) |>
    mutate(year = as.numeric(year), across(starts_with("emission"), to_num))
}

emission <- lapply(c(2, 6, 21, 31, 32), read_emission) |>
  Reduce(f = function(a, b) full_join(a, b, by = c("ID_2digit", "year"))) |>
  inner_join(filter(names_tbl, !is.na(ID_2digit)), by = "ID_2digit") |>   # LIE has no emissions
  mutate(emission_ctsectors = emission21 + emission31 + emission32) |>
  select(ID, ID_2digit, country, year, emission_ctsectors)

# =============================================================================
# 4. employment.do: total and manufacturing employment (Eurostat)
#    NOTE (authors' bug): employment.do renames Czechia -> "Czech Republic" and
#    Slovakia -> "Slovak Republic", but names.do had renamed these to
#    "Czech Rep" and "Slovakia". So CZE and SVK get NO employment data.
#    Kept by default; set FIX_EMPLOYMENT_NAMES <- TRUE to fix.
# =============================================================================
read_employment <- function(sheet, value) {
  d <- read_excel(raw("Total employment domestic_Thousand persons.xls"),
                  sheet = sheet, range = "A11:AP55", col_types = "text")
  # Stata turns column headers into variable names by dropping spaces/punctuation
  names(d)[-1] <- gsub("[^A-Za-z0-9]", "", names(d)[-1])
  d |>
    rename(year = `TIME/GEO`) |>
    pivot_longer(-year, names_to = "country", values_to = value) |>
    mutate(year = as.numeric(year), across(all_of(value), to_num))
}

employment <- full_join(read_employment("Data4", "empman"),
                        read_employment("Data1", "emptot"),
                        by = c("country", "year")) |>
  mutate(country = case_when(
    country == "Czechia"  ~ if (FIX_EMPLOYMENT_NAMES) "Czech Rep" else "Czech Republic",
    startsWith(country, "Germanyuntil1990") ~ "Germany",
    country == "UnitedKingdom" ~ "United Kingdom",
    country == "Slovakia" ~ if (FIX_EMPLOYMENT_NAMES) "Slovakia" else "Slovak Republic",
    TRUE ~ country)) |>
  inner_join(select(names_tbl, ID, country), by = "country")

# =============================================================================
# 5. gdp.do: GDP, deflators, PPP (World Bank / OECD), Ireland and Norway fixes
# =============================================================================
oecd <- raw("OECD_GDP.xlsx")

igdp <- read_excel(oecd, sheet = "US gdp deflator (FRED)") |>
  rename_with(tolower) |>
  transmute(year, igdp16 = index2016, igdp15 = index2015)

# OECD long-format sheets: LOCATION, TIME, Value
read_oecd_long <- function(sheet, value) {
  read_excel(oecd, sheet = sheet) |>
    rename_with(tolower) |>
    transmute(ID = location, year = time, !!value := value)
}

# World Bank wide sheets (_1960 ... _2018)
read_wb_wide <- function(sheet, value) {
  read_excel(oecd, sheet = sheet, range = "A4:BK268") |>
    select(ID = `Country Code`, starts_with("_")) |>
    pivot_longer(-ID, names_to = "year", values_to = value) |>
    mutate(year = as.numeric(sub("_", "", year)))
}

# Liechtenstein: authors replace its PPP and GDP deflator with Sweden's
copy_swe_to_lie <- function(d) {
  bind_rows(filter(d, ID != "LIE"), mutate(filter(d, ID == "SWE"), ID = "LIE"))
}

ppp        <- read_oecd_long("OECD ppp", "ppp") |> copy_swe_to_lie()
rgdp       <- read_wb_wide("GDP constant LCU", "rgdp")
pgdp       <- read_wb_wide("GDP deflator", "pgdp") |> copy_swe_to_lie()
ngdp_usd   <- read_oecd_long("OECD nominal gdp in USD (OECD)", "ngdp_usd")
ngdppc_usd <- read_oecd_long("OECD nominal gdppc in USD(OECD)", "ngdppc_usd")

gnim_irl <- read_excel(raw("Irish Modified GNI.xlsx"), sheet = "data") |>
  rename_with(tolower) |>
  select(ID = id, year, cpi_irl, gnim_irl)

gdpm_nor <- read_excel(raw("Norway_mainland_gdp.xlsx"), sheet = "tostata") |>
  rename_with(tolower) |>
  transmute(ID = id, year, rgdp_nor, pgdp_nor = 100 * ngdp_nor / rgdp_nor)

gdpdata <- igdp |>
  full_join(ppp, by = "year") |>
  full_join(rgdp,       by = c("ID", "year")) |>
  full_join(pgdp,       by = c("ID", "year")) |>
  full_join(ngdp_usd,   by = c("ID", "year")) |>
  full_join(ngdppc_usd, by = c("ID", "year")) |>
  full_join(gnim_irl,   by = c("ID", "year")) |>
  full_join(gdpm_nor,   by = c("ID", "year")) |>
  left_join(select(names_tbl, ID, country), by = "ID") |>
  mutate(pop = ngdp_usd / ngdppc_usd)   # millions

# Ireland: splice real GDP (up to 1995) with real modified GNI (from 1995),
# and use CPI instead of the GDP deflator (removes the IP-investment boom)
gdpdata <- gdpdata |> mutate(rgnim_irl = gnim_irl / cpi_irl)
irl95 <- filter(gdpdata, ID == "IRL", year == 1995)
gdpdata <- gdpdata |>
  mutate(
    rgdp = ifelse(ID == "IRL" & year >= 1995,
                  irl95$rgdp / irl95$rgnim_irl * rgnim_irl, rgdp),
    pgdp = ifelse(ID == "IRL", cpi_irl, pgdp),
    # Norway: mainland GDP instead of total GDP (removes oil sector)
    rgdp = ifelse(ID == "NOR", rgdp_nor, rgdp),
    pgdp = ifelse(ID == "NOR", pgdp_nor, pgdp),
    rgdppc = rgdp / (pop * 1e6)
  ) |>
  select(-rgnim_irl, -gnim_irl, -cpi_irl, -rgdp_nor, -pgdp_nor)
# (gdp.do also builds OECD-wide GDP and dpgdp; they are never used later, so skipped)

# =============================================================================
# 6. merge_and_calculate_2018.do
# =============================================================================
df <- gdpdata |>
  stata_merge(select(ctax, -any_of("ID_2digit")), by = c("ID", "year")) |>
  stata_merge(emission,   by = c("ID", "year")) |>
  stata_merge(employment, by = c("ID", "year")) |>
  filter(!(ID %in% c("DEW", "EA19", "EU28", "OECDE", "OEU")),
         !is.na(country), country != "") |>
  select(-any_of("ID_2digit")) |>
  arrange(ID, year)

df <- df |>
  group_by(ID) |>
  mutate(
    # share of emissions covered (2019 value) applied to all years
    share19 = coalesce(max_na(share19), 0),
    
    # logs and growth rates (100 x log difference, gap-aware like Stata D.)
    across(c(rgdp, rgdppc, empman, emptot, emission_ctsectors),
           list(l = log), .names = "l{.col}"),
    across(c(lrgdp, lrgdppc, lempman, lemptot, lemission_ctsectors),
           ~ 100 * (.x - lag_year(.x, year)), .names = "d{.col}"),
    
    # carbon tax indicators
    rate_CTI_LCU = ifelse(is.na(rate_CTI_LCU), 0, rate_CTI_LCU),
    ctax = as.numeric(rate_CTI_LCU > 0),
    ctaxever = max(ctax),
    
    # price index: GDP deflator normalized to 2018 = 100
    pindex = 100 * pgdp / max_na(pgdp[year == 2018])
  ) |>
  ungroup()

# Euro-entry adjustment: rates before Euro adoption are in the old currency,
# so convert them with the official conversion rate (through the price index)
euro <- tribble(~ID,   ~fx,      ~until,
                "EST", 15.6466,  2011,
                "FIN", 5.94573,  2000,
                "LVA", 0.702804, 2014,
                "SVN", 239.64,   2007)
df <- df |>
  left_join(euro, by = "ID") |>
  mutate(pindex = ifelse(!is.na(fx) & year < until, pindex * fx, pindex)) |>
  select(-fx, -until)

df <- df |>
  group_by(ID) |>
  mutate(
    ppp18     = max_na(ppp[year == 2018]),
    igdp18_15 = max_na(igdp15[year == 2018]),
    # real carbon tax rate, 2018 local currency, converted to USD at 2018 PPP
    rater_LCU       = rate_CTI_LCU / (pindex / 100),
    rater_LCU_USD18 = rater_LCU / ppp18,
    # Dolphin's rate: 2015 USD -> 2018 USD
    ecp_ghg_tax_usd_2015 = ifelse(is.na(ecp_ghg_tax_usd_2015), 0, ecp_ghg_tax_usd_2015),
    ecp_ghg_tax_usd_2018 = ecp_ghg_tax_usd_2015 * igdp18_15 / 100,
    # first year with a carbon tax
    ctaxyear = min_na(year[ctax == 1])
  ) |>
  ungroup()

# country groups
EU_ETS <- c("AUT","BEL","BGR","CYP","CZE","DEU","DNK","ESP","EST","FIN","FRA",
            "GBR","GRC","HRV","HUN","IRL","ISL","ITA","LTU","LUX","LVA","MLT",
            "NLD","NOR","POL","PRT","ROU","SVK","SVN","SWE","LIE")
df <- df |>
  mutate(EU2 = as.numeric(ID %in% c(EU_ETS, "CHE")),   # EU ETS + Switzerland
         SCA = as.numeric(ID %in% c("NOR", "SWE", "DNK", "FIN"))) |>
  filter(EU2 == 1)

ctax_AEJM <- df |>
  select(country, ID, year, IntRevRec, share19, emission_ctsectors,
         ecp_ghg_tax_usd_2018, lrgdp, dlrgdp, lrgdppc, dlrgdppc,
         lempman, dlempman, lemptot, dlemptot, lemission_ctsectors,
         dlemission_ctsectors, ctaxever, rater_LCU_USD18, EU2, SCA,
         ctaxyear, pgdp) |>
  arrange(ID, year)

saveRDS(ctax_AEJM, clean("ctax_AEJM.rds"))
write.csv(ctax_AEJM, clean("ctax_AEJM.csv"), row.names = FALSE)
cat("Saved ctax_AEJM:", nrow(ctax_AEJM), "rows,",
    n_distinct(ctax_AEJM$ID), "countries,",
    min(ctax_AEJM$year), "-", max(ctax_AEJM$year), "\n")

# =============================================================================
# 7. Optional: compare with the authors' ctax_AEJM.dta
# =============================================================================
orig_file <- raw("ctax_AEJM_original.dta")
if (file.exists(orig_file) && requireNamespace("haven", quietly = TRUE)) {
  orig <- haven::read_dta(orig_file) |> haven::zap_labels() |> haven::zap_formats()
  cmp <- inner_join(ctax_AEJM, orig, by = c("ID", "year"), suffix = c("", ".orig"))
  cat("\nRows: R =", nrow(ctax_AEJM), "| original =", nrow(orig),
      "| matched =", nrow(cmp), "\n")
  vars <- setdiff(names(ctax_AEJM), c("ID", "year", "country"))
  check <- lapply(vars, function(v) {
    a <- as.numeric(cmp[[v]]); b <- as.numeric(cmp[[paste0(v, ".orig")]])
    data.frame(variable = v,
               missing_mismatch = sum(is.na(a) != is.na(b)),
               max_rel_diff = suppressWarnings(
                 max(abs(a - b) / pmax(abs(b), 1), na.rm = TRUE)))
  }) |> bind_rows()
  print(check, row.names = FALSE)
  cat("(differences around 1e-7 come from Stata storing variables as float)\n")
}
