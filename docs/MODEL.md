# How Northern Ledger works

The playable bank is a fictional Canadian global systemically important bank (G-SIB). Figures are designed for an educational simulation. They do not describe the results, practices or plans of any financial institution. [Sources and dates](SOURCES.md) explains which data come from public agencies.

## Eight-quarter bank campaign

The game starts at the end of FY2026 and runs to Q4 FY2028. Q1 FY2027 spans November through January. The player selects a regional focus and a strategic response each quarter. Decisions, market mix and difficulty determine the outcome. Replaying the same choices reproduces the same results.

### Opening position

All dollar amounts are Canadian. The engine uses millions internally.

| FY2026 measure | Fictional value |
|---|---:|
| Net loans worldwide | $1,100B |
| Canadian loans and acceptances before allowances | $800B |
| Deposits | $1,630B |
| Average earning assets | $2,240B |
| Common equity | $133B |
| Common equity Tier 1 capital | $104.52B |
| Risk-weighted assets | $780B |
| CET1 ratio | 13.4% |
| Net interest income and other revenue | $34.5B + $36.7B |
| Operating costs, provisions and tax | $38.2B + $4.2B + $6.2B |
| Net income | $22.6B |
| Common income | $22.04B |
| Return on equity | 17.1% |
| Provision rate on loans | 38 bps |
| Game trust index | 76 / 100 |

The map is a view of the Canadian book. Its six markets are already represented in global lending. Each new regional loan enters the two views once. Differences in geography, products and allowances mean the gap between the opening totals is not an estimate of foreign lending. The annual and quarterly income, revenue and provision totals reconcile. End balances use the last quarter. The historical return on equity and loan provision ratios are assigned separately because average balances differ from closing balances.

### Decision logic

1. **Demand.** A $100M market campaign uses the sector mix, employment change, regional capacity, client trust and the decision theme. Revisiting a region reduces the opportunity. The map reports each region’s credit risk, share of the Canadian book and incremental demand.
2. **Income.** Annual net interest margin starts from the fictional net interest income divided by average earning assets. The model changes it for funding, rates, strategy and scenario. It multiplies the margin in basis points by average earning assets and divides by 40,000 for quarterly interest income. A one-percentage-point rate shift changes margin by four basis points. Non-interest income begins at one quarter of the annual figure multiplied by 1.033 plus 0.013 for each elapsed quarter, before other effects.
3. **Credit.** The opening 38 bps normalizes down by two for the simulation. Local risk, origination mix, concentration, cycle and past decisions influence the annualized loss rate. Mean loans times this rate divided by 40,000 gives the quarterly provision.
4. **Capital.** A 22% tax applies to positive pre-tax profit. Deduct $140M per quarter from net income to reach common income. The bank pays 43% of positive common income as dividends. Ordinary buybacks consume another 27.5% unless an explicit choice changes them. Retained earnings increase common equity and CET1, subject to case-specific deductions. CET1 divided by risk-weighted assets gives the capital ratio. Annualized ROE equals four times common income divided by average common equity.
5. **Consequences.** Mortgage relief affects later arrears, supplier lending changes the impact of a shipment delay and earlier controls affect the cost of fraud. Trust influences deposits and fees. The in-game forecast shows assumptions before the deterministic closing event. A one-quarter credit stress and a temporary ±50 bp rate test leave the save unchanged.

The eight quarterly policy rates of 2.75%, 3.00%, 3.00%, 2.75%, 2.75%, 2.50%, 2.50% and 2.75% are game assumptions. The downturn adds 1, 2, 3, 4, 8, 7, 4 and 2 bps of credit pressure and also weakens growth, margin and fees.

### Board decision

Complete eight quarters and meet four of five goals, including the closing capital goal. The board intervenes immediately below 11.5% CET1 or 50 trust. These are game rules. The policy briefing explains the separate supervisory context.

| Goal | Hurdle | Improvement worth 50 points |
|---|---:|---:|
| Cumulative loan growth | ≥14% | 4 pp |
| Average annualized ROE | ≥17% | 1.5 pp |
| Closing CET1 | ≥12.5% | 0.65 pp |
| Average loan provisions | ≤38 bps | 8 bps lower |
| Closing client trust | ≥80 | 12 points |

Each goal earns 150 at its hurdle and moves linearly with performance. Scores are rounded and limited to 0–200 per goal. A forced exit scales the sum by completed quarters divided by 16, rounded down. ROE and loss goals use simple averages of the simulated quarters. Precision is retained for pass or fail.

### Reproduce the mortgage example

Open [the worked example](https://northern-ledger.gargpulkit19.chatgpt.site/#case-study) and switch the first decision from targeted relief to matching rival rates. Both paths hold the later seven responses and all markets fixed. In the fictional 2027 renewal cohort, $96B × 9% = $8.64B with monthly increases above $500. The portfolio-wide increase averages $80.

Targeted relief produces $50,233M of cumulative income versus $49,261M. The $972M difference combines $584M more net interest income, $210M more other income and $597M lower provisions, offset by $145M of costs and $274M of tax. The comparison replays each path and stops both at the earlier intervention if needed. The income advantage is conditional on this model’s assumptions. A real pilot would need a comparable control group, tested retention and loss estimates and the cost of serving each customer.

## Four strategy missions

A mission consists of four rounds. Select one of three investments and assign one already-funded specialist team. The team adds the displayed effect to its indicator. The budget automatically reserves the minimum affordable cost of all later rounds. The projection combines the selected effects, then an event can alter the realized outcome. Percentages and trust indices stay within 0–100. Dollar benefits are nonnegative.

| Mission | Budget | Three closing goals |
|---|---:|---|
| Digital insurance | $34M | 76% digital completion, 86% complete files, 81 trust |
| AI strategy | $72M | $50M annual net benefit, 80% review coverage, 61% active use |
| People & HR | $42M | 74% ready successors, 91% shift coverage, 81 employee trust |
| Technology | $100M | 69% legacy work retired, 84% recovery tests passed, 86 service confidence |

The AI benefit is an annual flow net of recurring costs. Its one-time delivery budget is a separate investment. A full return-on-investment analysis would need the time to adoption, depreciation, risk, cash timing and a discount rate.

**Scoring.** Each indicator earns up to 30 points for progress from the standard opening value to its goal. All three goals must be met for a win. A miss is capped at 89. A win earns 90 plus up to 10 based on the unused share of discretionary funds. Discretionary funds equal the original budget minus the cheapest complete path. The review tests feasible changes to one round while holding the other decisions fixed, including later consequences.

**Journey.** The four chapters share consequences and retain their individual budgets. Complete files affect opening AI review coverage. Active use influences the staffing roster. Ready successors affect recovery testing. Meeting the relevant goal contributes +6 percentage points to the next chapter. A miss contributes −4. The journey shows the rounded mean score and the number of mandates achieved. Replaying a decision removes downstream choices in that run. The standalone games remain independent.

**Practice.** The optional worksheets are separate sensitivity tests with illustrative numbers. Retry coverage trades off against callback capacity. The value calculator deducts platform and sampling costs from productive saved time. The roster balances learning shifts, replacement costs and service. The recovery drill counts detection, restoration and reconciliation. None alters a mission score or assumes the exercise targets are regulatory requirements.

## Audit trail and limits

- [Game inputs](../src/record.js), [quarterly rules](../src/bank-model.js), [decisions](../src/decisions.js), [economy and scoring](../src/economy.js), [worked example](../src/experiment.js).
- [Role cases](../src/missions.js), [mission engine](../src/mission-engine.js), [practice calculations](../src/exercises.js), [memo generator](../src/mission-report.js).
- [Original campaign](ORIGINAL.md) documents the separate historical game at #original.

This deterministic exercise simplifies funding, foreign exchange, liquidity, credit staging, capital deductions, taxes and human behaviour. It provides no financial or regulatory advice. It stores validated game choices locally and does not request customer or employee information.
