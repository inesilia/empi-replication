/* =====================================================================
   content/site-text.js: the visitor prose of the website, in one place.

   Each entry is one passage, found on the page by its id (the element
   carries data-text-id="<id>"). Fields:
     page    the chapter (start, answer, map, emissions, trust, test,
             verdict, sources)
     where   where the passage sits on the page
     vars    {variables} the component fills from the verified data layer
             (data/ps4-data.js). Keep them in the text; never type numbers.
     words   recommended length, in words
     text    the passage as shown on the site
     outline only for passages still being written: two to six points
             on what the paragraph will cover, shown under the label
             "To be finalised by Feli & Kathi" while "text" is empty
     inOutline  this passage is covered by the outline of another id;
             it shows nothing until its own "text" is written

   To publish a passage, write it into "text" (the outline is then
   ignored and can be deleted; plain text, curly quotes
   ’ “ ” are fine, a straight " must be written as \"). Nothing else on
   the site needs to change. Headlines, buttons, labels, legends, units,
   confidence intervals, significance notes and source notes live in the
   components and stay as they are.

   The second part, window.PS4_CONTENT.quiz, holds the three exam-style
   questions with their answers and explanations. Numbers in it are
   {placeholders} filled from the data layer through its "bind" blocks.
   ===================================================================== */
window.FG_TEXT = {
  "start.tagline": {
    "page": "start",
    "where": "Start page, the line under the title \"Protect the planet or protect your wallet?\"",
    "vars": {},
    "words": 10,
    "text": "Everyone wants both. Many fear we can only have one."
  },
  "start.inShort": {
    "page": "start",
    "where": "Start page, after the small label \"In short\", above the button \"Can we have both?\"",
    "vars": {
      "total": "countries in the study (31)",
      "n": "taxing countries (15)",
      "eEst": "size of the emissions fall after six years, without sign (3.9)",
      "gEst": "GDP estimate after six years (−0.4)",
      "jEst": "total employment estimate after six years (−0.02)"
    },
    "words": 122,
    "text": "Many people assume we have to choose: protect the climate, or protect growth and jobs. Metcalf and Stock (2023) put this assumption to an empirical test. Using three decades of data from {total} European countries, {n} of which tax carbon, they ask what happened to emissions, GDP and employment once a carbon tax was introduced. In the main model, a tax of $40 per tonne on 30% of emissions is followed six years later by an estimated fall in emissions in the taxed sectors of about {eEst}%. For GDP ({gEst}%) and jobs ({jEst}%), the estimates are small and not statistically significant. That does not prove there is no economic cost, but the data show no sign of the large losses many fear."
  },
  "start.whyLevel": {
    "page": "start",
    "where": "Start page, under the heading \"Why does the scale stay level?\", below the scale",
    "vars": {},
    "words": 37,
    "text": "A percent of CO₂ and a percent of GDP are different things. Weighing one against the other would need a price for climate damage, and this study does not estimate one. The tags are estimates, not weights."
  },
  "answer.summary1": {
    "page": "answer",
    "where": "The short answer, box \"The paper in brief\", paragraph 1",
    "vars": {
      "total": "countries in the study (31)",
      "p0": "first panel year (1985)",
      "p1": "last panel year (2018)"
    },
    "words": 51,
    "text": "Do carbon taxes force a choice between the climate and the economy? Metcalf and Stock (2023) answer this question with evidence from Europe, where several countries have taxed carbon for decades. Their data cover {total} European countries from {p0} to {p1}. Fifteen of them introduced a carbon tax in that period."
  },
  "answer.summary2": {
    "page": "answer",
    "where": "The short answer, box \"The paper in brief\", paragraph 2",
    "vars": {},
    "words": 45,
    "text": "The authors follow each country over the years after its tax rate changes and compare it with its own past and with other European countries in the same year. This way, Europe-wide shocks such as recessions do not get mistaken for effects of the tax."
  },
  "answer.summary3": {
    "page": "answer",
    "where": "The short answer, box \"The paper in brief\", paragraph 3",
    "vars": {
      "eEst": "size of the emissions fall after six years, without sign (3.9)",
      "eLo": "lower end of the emissions 95% CI (−7.5)",
      "eHi": "upper end of the emissions 95% CI (−0.3)"
    },
    "words": 79,
    "text": "For a tax of $40 per tonne covering 30% of emissions, emissions in the taxed sectors are estimated to be about {eEst}% lower six years later. The 95% interval ranges from {eLo}% to {eHi}%: the size is uncertain, but the reduction is clearly below zero. For GDP and employment, the paper finds no statistically significant effect. This does not prove the tax costs nothing. It means the data show no sign of the large economic losses that many expect."
  },
  "answer.ciExplained": {
    "page": "answer",
    "where": "The short answer, right column, under \"How to read the bars\"",
    "vars": {},
    "words": 61,
    "text": "The dot is the best estimate. The bar around it is the 95% confidence interval: the range of effects that fit the data. When a bar crosses the zero line, “no change” fits the data too, so the estimate is not statistically significant. That does not show the effect is zero, only that the data cannot tell it apart from zero."
  },
  "map.lead": {
    "page": "map",
    "where": "Who taxes carbon?, under the title",
    "vars": {
      "n": "taxing countries (15)",
      "total": "countries in the study (31)"
    },
    "words": 33,
    "text": "By 2018, {n} of these {total} European countries had a carbon tax, the earliest since 1990. They started in different years and at very different rates, and the study uses exactly these differences."
  },
  "map.more1": {
    "page": "map",
    "where": "Who taxes carbon?, \"For the curious: the full table\", text under the table, paragraph 1",
    "vars": {},
    "words": 32,
    "text": "The rate is the real tax rate in US dollars at 2018 prices. A high rate on a narrow base is still a weak tax, so the model uses the weighted rate."
  },
  "map.more2": {
    "page": "map",
    "where": "Who taxes carbon?, \"For the curious: the full table\", paragraph 2",
    "vars": {},
    "words": 17,
    "text": "Spain, the United Kingdom and Latvia tax mainly sectors outside the ones in which emissions are measured."
  },
  "emissions.intro": {
    "page": "emissions",
    "where": "Did emissions fall?, first paragraph beside the strip drawing of the $40 tax",
    "vars": {},
    "words": 32,
    "text": "Taxes differ from country to country. To compare them, every result from here on is for the same example tax: $40 per tonne of CO₂, charged on 30% of a country’s emissions."
  },
  "emissions.result": {
    "page": "emissions",
    "where": "Did emissions fall?, the paragraph under the chart once the estimates are shown (first sentence)",
    "vars": {
      "what": "outcome in words (\"emissions in the taxed sectors\", \"GDP\", \"total employment (jobs)\")",
      "are": "\"are\" for emissions, \"is\" otherwise",
      "abs": "size of the estimate, without sign",
      "dir": "\"lower\" or \"higher\"",
      "lo": "lower end of the 95% CI",
      "hi": "upper end of the 95% CI"
    },
    "words": 23,
    "text": "Six years after the tax, {what} {are} an estimated {abs}% {dir} than without it. The 95% confidence interval runs from {lo}% to {hi}%."
  },
  "emissions.result.sigDown": {
    "page": "emissions",
    "where": "Did emissions fall?, second sentence of the result paragraph, when the CI is entirely below zero (emissions)",
    "vars": {},
    "words": 14,
    "text": "It stays below zero, so the fall is statistically significant at the 5% level."
  },
  "emissions.result.sigUp": {
    "page": "emissions",
    "where": "Second sentence of the result paragraph, when the CI is entirely above zero (does not occur with our data)",
    "vars": {},
    "words": 14,
    "text": "It stays above zero, so the rise is statistically significant at the 5% level."
  },
  "emissions.result.notSig": {
    "page": "emissions",
    "where": "Second sentence of the result paragraph, when the CI includes zero (GDP, jobs)",
    "vars": {},
    "words": 35,
    "text": "It includes zero, so the change is not statistically significant: the data fit a small fall, a small rise or no change at all. Under the model’s assumptions, the interval does rule out larger effects."
  },
  "emissions.discussion": {
    "page": "emissions",
    "where": "Did emissions fall?, after the result paragraph under the chart (shown once the estimates are revealed)",
    "vars": {},
    "words": 60,
      "text": "Emissions fall in the six years after the tax, but the estimate is imprecise: the fall is significant in some years and not in others. GDP and jobs barely move. The tax hits transport and buildings, while growth depends on broader forces, and losses in one sector can be offset elsewhere. The intervals rule out large economic losses, not small ones.",
    "outline": [
      "How the estimated effects develop over the six years after a tax change",
      "Why emissions, GDP and employment respond differently",
      "Statistical uncertainty: how wide the intervals are for each outcome",
      "What the main findings do and do not tell us about the cost of a carbon tax"
    ]
  },
  "emissions.method": {
    "page": "emissions",
    "where": "Did emissions fall?, the paragraph \"How the estimate works\", under the result",
    "vars": {},
    "words": 51,
    "text": "How the estimate works: each point compares a country’s path after a tax change with what its own past and other countries’ changes in the same year would predict. It is a causal effect only if, given this information, the timing and size of tax changes are unrelated to other shocks."
  },
  "emissions.model.main": {
    "page": "emissions",
    "where": "Did emissions fall?, \"For the curious: a more flexible model\", text when \"No: restricted model\" is chosen",
    "vars": {},
    "words": 28,
    "text": "Restricted model: a tax can shift the level of emissions, GDP or jobs, but not their growth rate forever. This is the paper’s preferred version and our baseline."
  },
  "emissions.model.flexible": {
    "page": "emissions",
    "where": "Same place, text when \"Yes: unrestricted model\" is chosen",
    "vars": {},
    "words": 30,
    "text": "Unrestricted model: a lasting tax may also change the long-run growth rate, so effects can keep building. It needs fewer assumptions but is less precise, so the band is wider."
  },
  "emissions.modelTest": {
    "page": "emissions",
    "where": "Same place, the paragraph under the model text",
    "vars": {
      "gdp": "t-statistic GDP (0.02)",
      "jobs": "t-statistic total employment (−0.22)",
      "em": "t-statistic emissions (−0.75)",
      "man": "t-statistic manufacturing jobs (−2.54)",
      "manP": "p-value manufacturing jobs (0.01)"
    },
    "words": 66,
    "text": "Is the restriction supported? The paper tests whether the tax changes long-run growth (unrestricted model, eight years). It cannot reject “no change” for GDP (t = {gdp}), total employment (t = {jobs}) or emissions (t = {em}). The exception is manufacturing jobs (t = {man}, p = {manP}), whose growth rate may shift, although their year-by-year effects are not significant. Our report, Table 1, Panel B."
  },
  "trust.lead": {
    "page": "trust",
    "where": "Can we trust it?, under the title",
    "vars": {},
    "words": 18,
    "text": "We re-ran the study from the authors’ raw data, fixed a data error and tried a second method."
  },
  "trust.ext.intro": {
    "page": "trust",
    "where": "Can we trust it?, part 2 \"Our extension: a second method\", first paragraph",
    "vars": {
      "never": "never-taxing countries (16)"
    },
    "words": 52,
    "text": "The paper’s method tracks tax changes within each country. As a check, we compared countries before and after their first carbon tax with the {never} that never had one. This measures introducing a tax, averaged over the first years, not later tax changes. GDP and jobs again show no loss; emissions show no fall.",
    "outline": [
      "Why we apply a second empirical method",
      "The comparison: countries before and after their first carbon tax, against countries that never taxed carbon",
      "How local projections and difference-in-differences differ: tax changes versus tax introduction, year six versus the average of years 0 to 6",
      "How the estimated results differ, above all for emissions",
      "Identification: the parallel-paths assumption and what the years before the tax show",
      "What this implies for how much weight the emissions result can bear"
    ]
  },
  "trust.ext.chartNote": {
    "page": "trust",
    "where": "Can we trust it?, the note directly under the event-study chart (also read out by screen readers)",
    "vars": {
      "p": "p-value of the pre-trend test (0.10)"
    },
    "words": 33,
    "text": "Emissions in adopting countries seem to have been rising before the tax, and the trend continues afterwards. With p = {p} this is a concern about parallel trends, not proof that they fail."
  },
  "trust.ext.howToRead": {
    "page": "trust",
    "where": "Can we trust it?, left box under the chart, after \"How to read the chart\"",
    "vars": {},
    "words": 47,
    "text": "Left of the flag are the years before the tax. If taxing and never-taxing countries had moved alike, these points would sit near zero. The scale differs from the table: this chart shows the effect of introducing a tax of any size, not of a $40 tax."
  },
  "trust.ext.compare.econAgree": {
    "page": "trust",
    "where": "Can we trust it?, right box under the chart, first sentence (when both methods find no significant GDP or jobs loss)",
    "vars": {},
    "words": 14,
    "text": "For GDP and jobs the two methods agree: neither finds a statistically significant loss."
  },
  "trust.ext.compare.econDisagree": {
    "page": "trust",
    "where": "Same box, first sentence, if the methods disagree on significance (does not occur with our data)",
    "vars": {},
    "words": 15,
    "text": "For GDP and jobs the two methods do not give the same verdict on significance."
  },
  "trust.ext.compare.emOpposite": {
    "page": "trust",
    "where": "Same box, second sentence (when the emissions estimates have opposite signs and the extension is not significant)",
    "vars": {
      "ext": "our extension, rescaled (+4.1)",
      "lp": "our replication (−3.9)"
    },
    "words": 63,
    "text": "For emissions they disagree. Our extension finds no statistically significant fall; its estimate even points upward ({ext}% against {lp}% in our replication). But emissions in the taxing countries already seem to have been rising before their taxes began, which casts doubt on the parallel-paths assumption, and the two methods do not measure exactly the same thing. We cannot say which reading is right."
  },
  "trust.ext.compare.emSame": {
    "page": "trust",
    "where": "Same box, second sentence, if both point the same way (does not occur with our data)",
    "vars": {
      "ext": "our extension",
      "lp": "our replication"
    },
    "words": 15,
    "text": "For emissions the two methods point the same way ({ext}% against {lp}% in our replication)."
  },
  "trust.ext.more1": {
    "page": "trust",
    "where": "Can we trust it?, \"For the curious: how our extension works\", paragraph 1",
    "vars": {
      "rate": "adopters' average share-weighted rate (10.25)"
    },
    "words": 36,
    "text": "The average effect of introducing any tax over years 0 to 6, rescaled to $40 × 30% by $12 ÷ ${rate} (the adopters’ average share-weighted rate). This assumes the effect grows in proportion to the tax."
  },
  "trust.ext.more2": {
    "page": "trust",
    "where": "Same layer, paragraph 2",
    "vars": {},
    "words": 47,
    "text": "The rescaling divides the average effect of adopting a tax by the adopters’ average share-weighted tax rate and multiplies by $12, the share-weighted rate of a $40 tax covering 30% of emissions. It assumes the effect grows in proportion to the tax, which the data cannot check."
  },
  "trust.ext.more3": {
    "page": "trust",
    "where": "Same layer, paragraph 3",
    "vars": {},
    "words": 51,
    "text": "Two-way fixed effects compare adopters with all other country-years and can be biased when adoption is staggered and effects change over time. Callaway and Sant’Anna compare each adoption cohort only with never-taxing countries, which avoids that problem but needs years before the tax: Finland and Poland (1990) have none for emissions."
  },
  "test.lead": {
    "page": "test",
    "where": "The perfect test, under the title",
    "vars": {},
    "words": 28,
    "text": "In real life, governments choose when and how much to tax carbon, often when the economy is already changing. In a perfect test, a lottery would decide instead."
  },
  "test.balanceWhy": {
    "page": "test",
    "where": "The perfect test, beside the balance check that appears after \"Draw the lots\"",
    "vars": {},
    "words": 30,
    "text": "Chance, not politics, spreads towns, farmland and forest over both groups. With only twelve regions one draw can still be lopsided; with many regions the groups become alike on average."
  },
  "test.weakSpot": {
    "page": "test",
    "where": "The perfect test, note on the map after \"Show the weak spot\" (when a taxed region borders an untaxed one)",
    "vars": {},
    "words": 28,
    "text": "Drivers near a border fill up next door, where fuel is untaxed. Sales fall at home and rise next door, so the tax looks better than it is."
  },
  "test.how.chance": {
    "page": "test",
    "where": "The perfect test, \"How the perfect test would work\", under \"Chance decides\"",
    "vars": {},
    "words": 28,
    "text": "A lottery picks which regions are taxed. Chance makes taxed and untaxed regions alike on average, so a later difference in emissions could be credited to the tax."
  },
  "test.how.realDecisions": {
    "page": "test",
    "where": "Same section, under \"Why real tax decisions are a problem\"",
    "vars": {},
    "words": 43,
    "text": "Governments choose when and how much to tax. Regions whose economy is already slowing may be more likely to get the tax, as in Ireland in 2010, or a tax may be delayed in bad times. Either way, tax and economy get tangled."
  },
  "test.how.groups": {
    "page": "test",
    "where": "Same section, under \"Taxed and untaxed regions\"",
    "vars": {},
    "words": 31,
    "text": "The untaxed regions show what would have happened without the tax. Comparing both groups before and after the start takes out what they share, such as a recession that hits everywhere."
  },
  "test.how.levels": {
    "page": "test",
    "where": "Same section, under \"Three tax levels\"",
    "vars": {},
    "words": 25,
    "text": "Rates of $20, $40 and $80 are drawn at random, so we can check whether doubling the tax doubles the effect, which the paper assumes."
  },
  "test.how.data": {
    "page": "test",
    "where": "Same section, under \"Data we would need\"",
    "vars": {},
    "words": 31,
    "text": "Yearly data for every region on emissions, output and jobs, and the date each tax is announced. Starting the tax on the day it is announced means nobody can react early."
  },
  "test.how.estimate": {
    "page": "test",
    "where": "Same section, under \"How we would estimate it\"",
    "vars": {},
    "words": 28,
    "text": "Compare taxed and untaxed regions before and after, with region and year fixed effects and standard errors clustered by region, and let the effect differ by tax level."
  },
  "test.weak.borders": {
    "page": "test",
    "where": "Same section, \"Where even this design falls short\", after \"Fuel crosses borders.\"",
    "vars": {},
    "words": 28,
    "text": "People near an untaxed region would fill up across the border, so the tax would look better than it is. Press “Show the weak spot” on the map."
  },
  "test.weak.region": {
    "page": "test",
    "where": "Same place, after \"A region is not a country.\"",
    "vars": {},
    "words": 15,
    "text": "A regional test cannot show what a nationwide tax does to exchange or interest rates."
  },
  "test.compare.who.paper": {
    "page": "test",
    "where": "The perfect test, table \"The paper’s test and the perfect test\", row \"Who picks when and how much?\", column \"What the paper does\"",
    "vars": {},
    "words": 17,
    "text": "Governments. The paper assumes that tax changes the past economy cannot predict are as good as random."
  },
  "test.compare.who.lottery": {
    "page": "test",
    "where": "Same table, row \"Who picks when and how much?\", column \"Tax lottery (proposed)\"",
    "vars": {},
    "words": 4,
    "text": "Chance. Random by design."
  },
  "test.compare.shocks.paper": {
    "page": "test",
    "where": "The perfect test, table \"The paper’s test and the perfect test\", row \"Recessions and other policies\", column \"What the paper does\"",
    "vars": {},
    "words": 13,
    "text": "Can arrive together with the tax (Ireland 2010) and take or give credit."
  },
  "test.compare.shocks.lottery": {
    "page": "test",
    "where": "Same table, row \"Recessions and other policies\", column \"Tax lottery (proposed)\"",
    "vars": {},
    "words": 8,
    "text": "Hit taxed and untaxed regions alike, on average."
  },
  "test.compare.levels.paper": {
    "page": "test",
    "where": "The perfect test, table \"The paper’s test and the perfect test\", row \"Different tax levels\", column \"What the paper does\"",
    "vars": {},
    "words": 8,
    "text": "Assumes that doubling the tax doubles the effect."
  },
  "test.compare.levels.lottery": {
    "page": "test",
    "where": "Same table, row \"Different tax levels\", column \"Tax lottery (proposed)\"",
    "vars": {},
    "words": 14,
    "text": "Rates of $20, $40 and $80 are drawn at random, so we can check."
  },
  "test.compare.risks.paper": {
    "page": "test",
    "where": "The perfect test, table \"The paper’s test and the perfect test\", row \"What can still go wrong\", column \"What the paper does\"",
    "vars": {},
    "words": 6,
    "text": "Timing, other policies, people reacting early."
  },
  "test.compare.risks.lottery": {
    "page": "test",
    "where": "Same table, row \"What can still go wrong\", column \"Tax lottery (proposed)\"",
    "vars": {},
    "words": 13,
    "text": "Border spillovers and the step from regions to a whole country (see above)."
  },
  "verdict.lead": {
    "page": "verdict",
    "where": "Our verdict, under the title",
    "vars": {},
    "words": 18,
    "text": "Back to the question we started with: can we have both, a cleaner planet and a full wallet?"
  },
  "verdict.crisis.shrinks": {
    "page": "verdict",
    "where": "Our verdict, left page \"The planet\", under the ruler (first sentence)",
    "vars": {
      "c": "estimate without 2008–2013 (−1.76)",
      "lo": "its lower 95% bound (−5.45)",
      "hi": "its upper 95% bound (+1.93)"
    },
    "words": 17,
    "text": "Leave out the crisis years 2008–2013 and the estimate shrinks to {c}% (95% CI {lo} to {hi})."
  },
  "verdict.crisis.grows": {
    "page": "verdict",
    "where": "Same place, if leaving out 2008–2013 made the estimate larger (does not occur with our data)",
    "vars": {
      "c": "",
      "lo": "",
      "hi": ""
    },
    "words": 16,
    "text": "Leave out the crisis years 2008–2013 and the estimate becomes {c}% (95% CI {lo} to {hi})."
  },
  "verdict.crisis.tailIn": {
    "page": "verdict",
    "where": "Same place, second sentence when the crisis-check interval includes zero",
    "vars": {},
    "words": 15,
    "text": "That interval includes zero: the emissions result depends on which years are in the sample."
  },
  "verdict.crisis.tailOut": {
    "page": "verdict",
    "where": "Same place, second sentence if the interval still excluded zero (does not occur with our data)",
    "vars": {},
    "words": 5,
    "text": "That interval still excludes zero."
  },
  "verdict.economy.allInclude": {
    "page": "verdict",
    "where": "Our verdict, right page \"Your wallet\", under the ruler (when both GDP and jobs intervals include zero)",
    "vars": {},
    "words": 23,
    "text": "Both intervals include zero. That does not show the effect is zero, but under the model’s assumptions the data rule out large losses."
  },
  "verdict.economy.some": {
    "page": "verdict",
    "where": "Same place, if an interval excluded zero (does not occur with our data)",
    "vars": {},
    "words": 12,
    "text": "Read each interval: where it excludes zero, the change is statistically significant."
  },
  "verdict.closing1": {
    "page": "verdict",
    "where": "Our verdict, the large closing statement, first line",
    "vars": {},
    "words": 9,
    "text": "No evidence that carbon taxes cost growth or jobs.",
    "outline": [
      "Evidence of emissions reductions in the main model",
      "How sensitive the emissions result is to other samples and specifications",
      "No statistically significant GDP or employment effect in the main model",
      "Why an insignificant effect is not proof of no effect",
      "What this means for the apparent trade-off between the planet and the wallet"
    ]
  },
  "verdict.closing2": {
    "page": "verdict",
    "where": "Our verdict, the large closing statement, second line",
    "vars": {},
    "words": 10,
    "text": "Whether, and how much, they cut emissions remains uncertain.",
    "inOutline": "verdict.closing1"
  },
  "verdict.closingNote.noLoss": {
    "page": "verdict",
    "where": "Our verdict, the line under the closing statement (first sentence, when no check finds a significant GDP or jobs loss)",
    "vars": {},
    "words": 13,
    "text": "None of our checks finds a statistically significant loss of GDP or jobs."
  },
  "verdict.closingNote.someLoss": {
    "page": "verdict",
    "where": "Same line, if a check found a significant loss (does not occur with our data)",
    "vars": {},
    "words": 13,
    "text": "Some of our checks find a statistically significant loss of GDP or jobs."
  },
  "verdict.closingNote.emFragile": {
    "page": "verdict",
    "where": "Same line, second sentence (emissions: significant in the main model, not without 2008–2013)",
    "vars": {},
    "words": 20,
    "text": "The fall in emissions is statistically significant in the main model, but not once the crisis years are left out."
  },
  "verdict.closingNote.emSolid": {
    "page": "verdict",
    "where": "Same line, second sentence if the fall stayed significant (does not occur with our data)",
    "vars": {},
    "words": 14,
    "text": "The fall in emissions stays statistically significant when the crisis years are left out."
  },
  "verdict.more.sectors": {
    "page": "verdict",
    "where": "Our verdict, \"For the curious: what these statements rest on\", item 1",
    "vars": {},
    "words": 41,
    "text": "Emissions are those of the taxed sectors (road transport, buildings and households), not total emissions. All values are the effect of a $40 tax covering 30% of emissions, six years later, in the paper’s main model as reproduced in our replication."
  },
  "verdict.more.significance": {
    "page": "verdict",
    "where": "Same list, item 2",
    "vars": {},
    "words": 37,
    "text": "“Statistically significant” here means that the 95% confidence interval excludes zero. It measures precision under the model’s assumptions, not proof of a causal effect; an interval that includes zero does not show that the effect is zero."
  },
  "verdict.more.crisis": {
    "page": "verdict",
    "where": "Same list, item 3",
    "vars": {},
    "words": 51,
    "text": "The crisis check keeps the authors’ estimator and drops only the years 2008–2013. It shows where the estimate is sensitive, not why: tax changes in those years may have been timed with the downturn, or the tax may simply have worked better then, and fewer years also make the estimate noisier."
  },
  "verdict.more.placebo": {
    "page": "verdict",
    "where": "Same list, item 4",
    "vars": {
      "p": "placebo lead estimate (2.88)",
      "se": "its standard error (1.27)",
      "pj": "joint test p-value (0.07)"
    },
    "words": 63,
    "text": "Our placebo test asks whether next year’s tax change predicts this year’s emissions. It should not if tax changes are as good as random. Emissions grew {p} percentage points faster in the year before a tax rise of this size (standard error {se}; joint test p = {pj}): a hint, not proof, that the timing of tax changes is not unrelated to emissions."
  },
  "verdict.more.secondMethod": {
    "page": "verdict",
    "where": "Same list, item 5",
    "vars": {
      "didTxt": "the phrase from verdict.more.secondMethod.noFall or .fall",
      "ext": "our extension, rescaled (+4.11)"
    },
    "words": 35,
    "text": "Our second method, comparing countries that introduced a tax with countries that never did, finds {didTxt} ({ext}%). Its assumption of parallel paths before the tax is doubtful, so it does not settle the question either."
  },
  "verdict.more.secondMethod.noFall": {
    "page": "verdict",
    "where": "Phrase inserted as {didTxt} in item 5 (our data: no significant fall)",
    "vars": {},
    "words": 6,
    "text": "no statistically significant fall in emissions"
  },
  "verdict.more.secondMethod.fall": {
    "page": "verdict",
    "where": "Phrase inserted as {didTxt} in item 5, if the extension found a significant fall (does not occur)",
    "vars": {},
    "words": 6,
    "text": "a statistically significant fall in emissions"
  },
  "about.replication": {
    "page": "sources",
    "where": "Sources page, \"About this site\", paragraph 2",
    "vars": {},
    "words": 39,
    "text": "Our replication rebuilds the authors’ data from their raw files. The main local-projection results match the paper exactly; our version of the authors’ structural VAR comes close but is not identical. Our extension and checks are labelled as ours."
  }
};

/* The quiz: questions, answer options, correct answers and model answers. */
window.PS4_CONTENT = {
 "quiz": {
  "eyebrow": "?",
  "eyebrowText": "Your turn",
  "title": "Test yourself",
  "intro": "Test what you learned from the charts above.",
  "lead": "Three exam-style questions, getting harder: read an estimate, sign a bias, compare two methods. Open a question to try it.",
  "labels": {
   "levels": {
    "easy": "Easy",
    "medium": "Medium",
    "hard": "Hard"
   },
   "question": "Question {n} of {total}",
   "part": "({letter})",
   "check": "Check",
   "pickFirst": "Pick an answer first.",
   "notANumber": "That is not a number we can read. Use digits, a minus sign and a point, for example −1.2.",
   "correct": "Correct.",
   "notQuite": "Not quite.",
   "numberClose": "Correct: {value}.",
   "numberOff": "Not quite. Rounded to one decimal, the answer is {value}.",
   "yourWords": "Your answer in two or three sentences (optional, for practice; nothing is saved or sent)",
   "yourWordsPlaceholder": "Write your reasoning here, then compare it with the model answer.",
   "showModel": "Show the model answer",
   "hideModel": "Hide the model answer",
   "modelTitle": "Model answer",
   "score": "Answered correctly on the first try: {right} of {total} parts.",
   "scoreAll": "All parts answered. First-try score: {right} of {total}.",
   "reset": "Start again",
   "dataMissing": "Provisional: the website data file is not loaded, so the numbers in this question are not shown. The question cannot be answered until the data load.",
   "notAvailable": "[not available]",
   "sourceLabel": "Numbers from",
   "open": "Open question",
   "close": "Close question",
   "showHint": "Show a hint",
   "hideHint": "Hide the hint",
   "enterNumber": "Type a number first, for example −1.2."
  },
  "questions": [
   {
    "id": "q1",
    "level": "easy",
    "title": "Reading a result that is not significant",
    "bind": {
     "gdp": {
      "table": "results_paths",
      "where": {
       "outcome_key": "gdp",
       "spec_key": "main",
       "h": 6
      },
      "est": "est",
      "se": "se"
     }
    },
    "context": "In the main model, six years after a $40 tax covering 30% of emissions, the estimated effect on the level of GDP is {gdp_est}% (compared with no tax), with a standard error of {gdp_se}.",
    "parts": [
     {
      "type": "number",
      "prompt": "Compute the lower end of the 95% confidence interval (in %, one decimal).",
      "hint": "Estimate − 1.96 × standard error.",
      "answer": "gdp_lo",
      "explanation": "{gdp_est} − 1.96 × {gdp_se} = {gdp_lo}. The upper end is {gdp_est} + 1.96 × {gdp_se} = {gdp_hi}, so the 95% interval runs from {gdp_lo}% to {gdp_hi}%.",
      "dp": 1
     },
     {
      "type": "choice",
      "prompt": "Is the effect statistically different from zero at the 5% level?",
      "options": [
       {
        "text": "Yes",
        "why": "The interval contains zero, so we cannot reject that the true effect is zero."
       },
       {
        "text": "No",
        "correct": true
       }
      ],
      "explanation": "The t-statistic is {gdp_est} / {gdp_se} = {gdp_t}, far below 1.96 in absolute value. Equivalently, zero lies inside the 95% interval."
     },
     {
      "type": "choice",
      "prompt": "Which conclusion does this evidence support?",
      "options": [
       {
        "text": "Carbon taxes have no effect on GDP.",
        "why": "\"Not significant\" is not the same as \"zero\". The data are consistent with no effect, but also with a small loss or a small gain."
       },
       {
        "text": "Carbon taxes lower GDP by about {gdp_est_abs}%.",
        "why": "That is the point estimate, but it is too imprecise to be told apart from zero."
       },
       {
        "text": "We cannot rule out zero. Given the model's assumptions, the data are not consistent with GDP losses larger than about {gdp_lo_abs}%, but smaller losses or gains remain possible.",
        "correct": true
       },
       {
        "text": "The result tells us nothing because it is not significant.",
        "why": "The interval is informative: it excludes effects outside it, given the model's assumptions."
       }
      ],
      "explanation": "The interval shows which effects the data rule out, assuming the model is right. Whether a loss of up to {gdp_lo_abs}% after six years would matter economically is a separate question. For comparison, our PS3 report notes average growth of about 3% a year, so such a loss would be smaller than one year of typical growth. Whether that is acceptable is a judgement, not a statistical result."
     }
    ],
    "model": [
     "The 95% confidence interval is {gdp_est} ± 1.96 × {gdp_se}, i.e. from {gdp_lo}% to {gdp_hi}%. Because it contains zero (t = {gdp_t}), the effect is not statistically significant at the 5% level.",
     "This does not show that the tax has no effect: failing to reject zero is not evidence of a zero effect. What the interval does show, if the model's identifying assumptions hold, is that GDP losses larger than about {gdp_lo_abs}% after six years are unlikely. Compared with average growth of about 3% a year, that bound is less than one year of growth; whether a loss of that size would be economically important is a judgement the interval cannot make for us."
    ],
    "source": "Main model (restricted local projection), cumulative % change in the GDP level after 6 years, $40/t tax covering 30% of emissions. Our exact replication of Metcalf and Stock (2023); robust standard error."
   },
   {
    "id": "q2",
    "level": "medium",
    "title": "Which way does the bias go?",
    "bind": {
     "em": {
      "table": "results_paths",
      "where": {
       "outcome_key": "emissions",
       "spec_key": "main",
       "h": 6
      },
      "est": "est",
      "se": "se"
     },
     "crisis": {
      "table": "robustness_checks",
      "where": {
       "check_key": "drop_2008_2013",
       "outcome": "emissions"
      },
      "est": "est",
      "se": "se"
     },
     "noesp": {
      "table": "robustness_checks",
      "where": {
       "check_key": "drop_esp_gbr_lva",
       "outcome": "emissions"
      },
      "est": "est",
      "se": "se"
     }
    },
    "context": "In our replication of the paper's main model, emissions in the taxed sectors are an estimated {em_est_abs}% lower six years after the tax ({em_est}%). This is causal only if tax changes are unrelated to anything else that moves emissions in the same year. Consider two problems we found in our replication.",
    "parts": [
     {
      "type": "choice",
      "prompt": "Timing. Ireland introduced its carbon tax in 2010, in a deep recession that cut emissions anyway. Suppose governments generally raise the tax in years when a downturn is already lowering emissions. What does this do to the estimated emissions effect?",
      "options": [
       {
        "text": "It biases the estimate upwards, towards zero: the reduction looks smaller than it is.",
        "why": "The recession lowers emissions in the same year as the tax rises, so the tax gets credit for a fall it did not cause: the estimate is pushed down (more negative), not up."
       },
       {
        "text": "No bias: year fixed effects remove recessions.",
        "why": "Year fixed effects remove shocks common to all countries in a year. A national recession, like Ireland's, is not common to all countries."
       },
       {
        "text": "It biases the estimate downwards (more negative). Since the true effect is a reduction, the reduction looks larger than it is.",
        "correct": true
       }
      ],
      "explanation": "Think of the downturn as an omitted variable. In this story it lowers emissions (γ < 0) and, after accounting for the controls already in the model, it moves together with tax increases (positive conditional covariance). The bias, γ · Cov(tax, downturn | controls) / Var(tax | controls), is then negative: the estimate is biased downwards. Downwards is not automatically \"away from zero\": it is only if the true effect is itself a reduction (β < 0), which is the case we assume here. If the true effect were zero, the same bias would create a reduction that does not exist; if it were positive, the bias would push the estimate towards zero or below it. The opposite story also exists: if governments postpone increases in bad times, the bias goes the other way. Which story dominates is an empirical question."
     },
     {
      "type": "choice",
      "prompt": "Measurement. The tax variable multiplies the rate by the 2019 coverage share in every year, and in Spain, the UK and Latvia the tax does not even cover the sectors whose emissions are measured. Suppose this error is classical: on average zero, and unrelated to the true tax, to the other regressors and to emission shocks. What does it do to the estimate?",
      "options": [
       {
        "text": "It biases the estimate towards zero: for a reduction, that means upwards (less negative), so the reduction looks smaller than it is.",
        "correct": true
       },
       {
        "text": "It only makes the standard error larger; the estimate stays unbiased.",
        "why": "That is true for classical error in the dependent variable. Here the error is in the regressor (the tax), which does bias the coefficient."
       },
       {
        "text": "It biases the estimate away from zero: the reduction looks larger than it is.",
        "why": "Classical error in a regressor adds noise that is unrelated to the outcome, which flattens the slope towards zero (attenuation), whatever the sign of the true effect."
       }
      ],
      "explanation": "Under these classical assumptions, the coefficient shrinks towards zero (attenuation). Unlike the timing bias, this direction does not depend on the sign of the effect: for a reduction it means an upward bias, for an increase a downward one. in the simplest case plim β̂ = β · Var(τ*) / (Var(τ*) + Var(η)). With fixed effects and many controls the same logic applies to the part of the tax not explained by the controls, so attenuation can be stronger. If the error is not classical, for example correlated with the true tax, the direction is no longer guaranteed. Dropping Spain, the UK and Latvia moves the estimate only from {em_est}% to {noesp_est}%. That small change is informative, but it does not prove the measurement error is negligible: these three taxes are small, and the fixed 2019 coverage share affects every country."
     },
     {
      "type": "choice",
      "prompt": "Putting it together: which of the two problems could make the true emissions reduction smaller than the estimated {em_est_abs}%?",
      "options": [
       {
        "text": "The timing problem.",
        "correct": true
       },
       {
        "text": "The measurement problem.",
        "why": "Under classical assumptions, attenuation pushes the estimate towards zero, so if anything the true reduction would be larger than reported."
       },
       {
        "text": "Both.",
        "why": "The two biases go in opposite directions: timing (in the crisis story) inflates the reduction, measurement error shrinks it."
       },
       {
        "text": "Neither.",
        "why": "The timing story can inflate the reduction. Our stress test suggests it matters."
       }
      ],
      "explanation": "Under the assumptions in (a) and (b), a true reduction, a downturn that moves with tax increases and classical measurement error, only the timing problem can inflate the reduction. Our stress test is consistent with this concern: without the crisis years 2008–2013, when many tax changes happened, the estimate shrinks from {em_est}% to {crisis_est}% (standard error {crisis_se}), and zero is inside the 95% interval. It does not prove a timing bias: the tax may simply have worked differently in those years, and fewer years make the estimate noisier."
     }
    ],
    "model": [
     "Timing: if taxes rise in years when a downturn is cutting emissions anyway (Ireland 2010), the omitted downturn lowers emissions and, conditional on the controls, is positively correlated with the tax. The omitted-variable bias is then negative: the estimate is biased downwards. Because the true effect is assumed to be a reduction, that overstates the reduction (bias away from zero); with a true effect of zero it would create a spurious reduction. If instead governments postpone increases in bad times, the bias has the opposite sign, so theory alone cannot sign it.",
     "Measurement: a fixed 2019 coverage share, and taxes that miss the measured sectors, add noise to the regressor. If the error is classical, it attenuates the coefficient towards zero (for a reduction, an upward bias), so the true reduction would, if anything, be larger. This is not guaranteed if the error is related to the true tax or to the outcome.",
     "Only the timing problem can make the true reduction smaller than {em_est_abs}%. Dropping 2008–2013 shrinks the estimate to {crisis_est}% ({crisis_se}). That is consistent with this concern, but not proof of it: effects can differ across periods, and fewer years also make the estimate noisier."
    ],
    "source": "Main model, emissions in road transport, buildings and households, cumulative % change after 6 years, $40/t tax covering 30% of emissions. Robustness checks from our replication report, Table 3 (restricted local projection, robust standard errors)."
   },
   {
    "id": "q3",
    "level": "hard",
    "title": "Two methods, two answers",
    "bind": {
     "em": {
      "table": "results_paths",
      "where": {
       "outcome_key": "emissions",
       "spec_key": "main",
       "h": 6
      },
      "est": "est",
      "se": "se"
     },
     "cs": {
      "table": "did",
      "where": {
       "sample": "all",
       "outcome": "emissions"
      },
      "est": "cs_scaled",
      "se": "cs_scaled_se"
     },
     "pre_p": {
      "table": "did",
      "where": {
       "sample": "all",
       "outcome": "emissions"
      },
      "field": "pretrend_p",
      "dp": 2
     },
     "plac": {
      "table": "placebo",
      "where": {
       "outcome": "emissions",
       "lead": 1
      },
      "est": "est",
      "se": "se"
     },
     "plac_p": {
      "table": "placebo",
      "where": {
       "outcome": "emissions",
       "lead": 1
      },
      "field": "p_joint",
      "dp": 2
     }
    },
    "context": "The paper's method (local projections) compares years within the same country. It assumes that a change in the tax is as good as random once we account for the information in the model: the country's past tax rates, its past growth in emissions, GDP and jobs, and shocks common to all countries in a year. In our extension we used a different design, a staggered difference-in-differences (Callaway and Sant'Anna): we compared countries that introduced a tax with countries that never did, before and after adoption. Rescaled to the same $40 × 30% tax, it finds emissions {cs_est}% higher (standard error {cs_se}), against {em_est}% in our replication of the paper's method. Before adoption, emissions in the adopting countries appear to have been rising relative to the others (joint test of no pre-trend: p = {pre_p}, a warning sign rather than a formal rejection at the 5% level).",
    "parts": [
     {
      "type": "choice",
      "prompt": "Which assumption does the difference-in-differences comparison need to identify the causal effect?",
      "options": [
       {
        "text": "Without the tax, emissions in adopting and non-adopting countries would have followed parallel paths.",
        "correct": true
       },
       {
        "text": "Tax changes cannot be predicted by the country's own past growth.",
        "why": "That is closer to the identifying assumption of the paper's local projections (tax changes as good as random given past information), not of the difference-in-differences."
       },
       {
        "text": "The tax has the same effect in every country.",
        "why": "Callaway–Sant'Anna explicitly allows effects to differ across adoption cohorts and over time."
       },
       {
        "text": "Countries with and without a tax have the same level of emissions.",
        "why": "Country fixed effects absorb differences in levels. What must be similar is the trend, not the level."
       }
      ],
      "explanation": "Difference-in-differences uses the never-taxed countries to show what would have happened to the adopters without the tax. That only works if both groups would have moved in parallel (parallel trends)."
     },
     {
      "type": "choice",
      "prompt": "Suppose emissions in the adopting countries were indeed already rising relative to the others before adoption, and this relative trend simply continued afterwards. In which direction would the difference-in-differences estimate be biased?",
      "options": [
       {
        "text": "Upwards: it is pushed towards a positive effect and could hide a real reduction.",
        "correct": true
       },
       {
        "text": "Downwards: it exaggerates the reduction.",
        "why": "A pre-existing upward trend in the treated group is added to the post-adoption difference, which pushes the estimate up, not down."
       },
       {
        "text": "No bias, because country fixed effects absorb it.",
        "why": "In this design fixed effects absorb constant differences in levels, not a difference in trends."
       }
      ],
      "explanation": "The continuing upward trend in the adopters would be read as an effect of the tax, so the estimate is biased upwards. This could help explain why it comes out positive ({cs_est}%) even if the tax lowered emissions. The pre-trend test (p = {pre_p}) raises this concern but does not establish it. The paper's local projections handle trends differently: they condition on each country's own past emissions growth, which can absorb some predictable dynamics. Lagged controls do not, however, guarantee that the remaining tax changes are exogenous."
     },
     {
      "type": "choice",
      "prompt": "Which conclusion is best supported by the two results together?",
      "options": [
       {
        "text": "The difference-in-differences shows that carbon taxes do not reduce emissions.",
        "why": "Its key assumption, parallel trends, is in doubt, and a violation of the kind suggested by the pre-period would push it towards finding no reduction. It cannot settle the question."
       },
       {
        "text": "The paper's estimate must be right, because it is statistically significant and the other one is not.",
        "why": "Significance says nothing about bias. A precisely estimated biased number is still biased."
       },
       {
        "text": "Neither design settles the emissions effect: parallel trends is doubtful for the difference-in-differences, and the paper's method needs tax changes to be as good as random given past information, which our placebo test calls into question.",
        "correct": true
       },
       {
        "text": "We can tell that the two estimates differ only because of sampling noise.",
        "why": "Noise may contribute, but the designs also differ in their assumptions, in what they estimate, in how treatment is defined and in their samples. The data cannot tell us which of these explains the gap."
       }
      ],
      "explanation": "Our placebo test asks whether next year's tax change predicts this year's emissions growth. If tax changes were as good as random, it should not. Emissions grow {plac_est} points faster in the year before an increase of this size (standard error {plac_se}; joint test p = {plac_p}). That is a hint, not proof, that tax changes are not as good as random. One reading is strategic timing: governments raised the tax after years of strong growth. Another is anticipation: if an increase is announced in advance, households and firms may buy fuel before it takes effect, so measured emissions rise in the year before. Either way, the timing of the measured tax change is not unrelated to emissions. Note also that the two designs estimate different things: one the effect of a $12 change in the coverage-weighted tax after six years, the other the effect of switching a tax on, averaged over years 0–6 and rescaled under the assumption that effects are proportional to the rate."
     }
    ],
    "model": [
     "The difference-in-differences identifies the effect only under parallel trends: without the tax, adopters and non-adopters would have moved in parallel. The pre-period suggests emissions in adopters were already rising relative to the controls (p = {pre_p}), which raises doubts about the assumption without formally rejecting it. If such a trend continued, the estimate is biased upwards, which could turn a true reduction into the positive {cs_est}% we find.",
     "The local projections rest on a different assumption: the tax change must be exogenous conditional on the information in the model (past taxes, past growth, fixed effects). Conditioning on past emissions growth can absorb some predictable trends, but being unpredictable from past observables does not make a tax change exogenous. The placebo (emissions grow {plac_est} points faster the year before an increase, joint p = {plac_p}) is a warning sign: governments may have raised taxes after good years, or people may have reacted to announced increases before they took effect (anticipation).",
     "The gap between {em_est}% and {cs_est}% may reflect different identifying assumptions, different estimands (a tax change at year 6 versus switching a tax on, averaged over years 0–6), different treatment definitions (continuous rate versus adoption), different samples and specifications, and sampling variation. We cannot establish which of these explains it, so neither design settles the size of the emissions effect."
    ],
    "source": "Our replication (paper's method): main model, emissions in taxed sectors, cumulative % change after 6 years. Our extension: Callaway–Sant'Anna average effect in years 0–6 after adoption, never-taxed countries as controls, rescaled to a $40/t tax covering 30% of emissions (assumes proportional effects; 13 adopting countries, as Finland and Poland have no pre-period). Placebo: lead of the tax change, restricted model. Our replication report, Sections 5.1–5.2."
   }
  ]
 }
};
