# Original game · 2024–25

Northern Ledger models the decisions of a fictional Canadian lender. It is an educational scenario, not a forecast, a representation of an actual bank or a regulatory compliance tool. All dollar amounts in the engine are CAD millions.

## What is historical

The overnight rate is the last business-day observation of each quarter from [Bank of Canada series V39079](https://www.bankofcanada.ca/valet/observations/V39079/json?start_date=2023-12-15&end_date=2025-12-31). Each brief reveals that quarter’s rate up front. The previous December sets the baseline.

| Year | Q1 | Q2 | Q3 | Q4 |
| --- | ---: | ---: | ---: | ---: |
| 2023 | — | — | — | 5.00% |
| 2024 | 5.00% | 4.75% | 4.25% | 3.25% |
| 2025 | 2.75% | 2.75% | 2.50% | 2.25% |

The industry view adapts [Statistics Canada table 14-10-0023-01, Labour force characteristics by industry, annual](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410002301). It uses 2022 and 2023 employment for total gender, ages 15 and over. Figures are rounded estimates. Displayed values use persons, converted from thousands. The nine groupings use non-overlapping industry lines, avoiding suppressed subindustries. Industry subtotals can differ slightly from the published total because of rounding.

| City marker | Area used for employment data | Opening loans | Model credit cost | Risk weight |
| --- | --- | ---: | ---: | ---: |
| Vancouver | British Columbia | $12.4B | 34 bps | 44% |
| Calgary | Alberta | $10.4B | 49 bps | 60% |
| Winnipeg | Manitoba and Saskatchewan | $6.4B | 30 bps | 54% |
| Toronto | Ontario | $29.2B | 38 bps | 46% |
| Montréal | Québec | $16.4B | 28 bps | 45% |
| Halifax | New Brunswick, Nova Scotia, Prince Edward Island, Newfoundland and Labrador | $5.2B | 24 bps | 51% |

Cities designate markets. Values do not describe the cities themselves. The comparison baseline aggregates all ten provinces, excluding the territories, consistent with the source coverage. Illustrated terrain was guided by [Natural Earth 1:50m](https://www.naturalearthdata.com/) public-domain province outlines and lakes. Artwork, boundaries and markers are approximate.

## What is simulated

The opening balance sheet has $80B in loans, $70.4B in deposits, $6.164B in eligible equity and $46B in risk-weighted assets. Opening quarterly ratios belong to the fictional bank. They are not included in the eight-quarter averages.

Each city has a base potential in the game. Growth in regional employment and the share of jobs in industries relevant to the current brief modify that potential. Relative industry fit is the regional share divided by the ten-province share, bounded to 0.55–1.70. Demand scales with trust. Every visit to the same region in the preceding three quarters removes 20.5% of the original campaign volume. Two or more visits also cost two points of trust. Each quarterly campaign costs $25M. The regional loan gain is a balance-sheet amount, not immediate profit.

All six portfolios also grow organically. The nationwide response and closing development add or remove loans in proportion to opening balances. The six balances sum to the loan book. Concentration costs apply once a market’s balance share grows by more than 1.5 percentage points from its initial weight. Annual provisions rise by 2.8 bps per additional percentage point of excess concentration.

| Measure | Calculation |
| --- | --- |
| Net interest income | Average loans × annualized margin in basis points ÷ 40,000 |
| Net interest margin | A starting 245 bps, less 4.4 bps per percentage point of policy easing, plus pricing, funding and scenario effects |
| Funding pressure | A deposit-to-loan ratio below 86.5% increases the penalty. The adjustment is bounded between a 5 bp benefit and a 32 bp cost. |
| Credit costs | Regional loss mix plus concentration, origination, cycle, current and prior choices, and any closing development |
| Provision charge | Average loans × annualized credit cost in basis points ÷ 40,000 |
| Net income | Net interest income plus fees, less overhead, provisions and 26% tax on positive pre-tax earnings |
| Retained capital | Net income less dividends and acquisition deductions. Dividends normally equal 62% of positive earnings. |
| ROE | Four times quarterly profit divided by average eligible equity, expressed as a percentage |
| CET1 | Eligible common equity divided by risk-weighted assets, expressed as a percentage |
| Risk-weighted assets | Sum of each book times its risk weight, plus a fixed non-loan component and transaction adjustments |

Some fees and cost changes persist. Prior margin adjustments carry forward at 79% and previous credit effects at 81% each quarter. The simplified model omits detailed term structures, liquidity rules, accounting stage classification and the complete regulatory balance sheet.

## How to interpret the comparisons

- **Forecast** uses the current economic background and the selected strategy before the closing development. The one-quarter stress test adds 20 bps of credit costs, a 6 bp direct margin reduction, $1.2B of deposit runoff, $450M less lending and two points of lost trust.
- **Actual quarter** adds a deterministic development. Its effect can depend on past choices. There is no random reroll when a market changes.
- **Downturn** uses the same historical policy rates with a fictional credit shock of 0, 1, 2, 4, 10, 8, 5 and 3 bps over the eight quarters. It also lowers demand and margin. The final memo replays the same decisions in both climates and compares equal periods.
- **Reference bank** alternates between Ontario and Québec and always chooses the moderate response. It pays the same regional budget under the same economic conditions.
- **Replay suggestion** tests every single-response change while holding the market and subsequent decisions constant. It prefers completing the mandate, then the highest score among those alternatives. It does not claim to find a globally optimal policy.

## Board mandate

| Measure | Goal | Scale for 50 points |
| --- | ---: | ---: |
| Cumulative loan growth | At least 14% | 4 percentage points |
| Average quarterly annualized ROE | At least 13.25% | 1.5 percentage points |
| Closing CET1, mandatory | At least 12.5% | 0.65 percentage points |
| Average annualized credit losses | At most 39 bps | 8 bps |
| Closing client trust | At least 80 out of 100 | 12 points |

A threshold result earns 150 points. Add 50 times the favourable distance from the threshold divided by the scale, clamp each measure to 0–200 and round. Targets use unrounded values. Meeting at least four, including CET1, wins after eight quarters. CET1 below 10.5% or trust below 50 ends play. For an intervention, multiply total points by the number of completed quarters divided by 16 and round down. These thresholds apply only to the game.

## Reproducibility

The shipped snapshot lives in `src/history.json`. To rebuild it, download the [Statistics Canada CSV package](https://www150.statcan.gc.ca/n1/tbl/csv/14100023-eng.zip) and the Bank of Canada JSON linked above. Run `python3 tools/prepare-data.py /path/to/14100023.zip /path/to/boc.json`. Data providers can revise history, so review changes before replacing the checked-in series. Scenario coefficients and the complete equations are in `src/campaign.js` and `src/economy.js`.
