# Northern Ledger · Canadian Banking Strategy Game

[**Play in your browser**](https://northern-ledger.gargpulkit19.chatgpt.site/) · [Try the worked example](https://northern-ledger.gargpulkit19.chatgpt.site/#case-study) · [Read the one-page case](docs/mortgage-renewal-case.pdf) · [View a sample board memo](docs/sample-board-memo.pdf)

Run a Canadian bank for eight quarters. Choose where to invest, decide which risks to take and defend your results to the board. Can you grow the loan book while preserving capital and client trust?

[![Northern Ledger opening screen with six Canadian markets, five financial indicators and three mortgage renewal strategies](public/preview.jpg)](https://northern-ledger.gargpulkit19.chatgpt.site/)

The game uses fictional FY2026 bank figures and public Canadian economic data. The trust score, decisions and every quarter of FY2027–28 are simulated.

## The first decision

In this fictional portfolio, C$96 billion of mortgages renew in 2027. Payments rise **C$80** a month on average. On 9% of the balance, or C$8.64 billion, payments rise by more than **C$500**.

Do you match a competitor’s rates for everyone, offer targeted relief or hold your pricing? The option that retains the most loans can also give up margin on customers who would have stayed anyway.

<details>
<summary><strong>See what happens when you change only the first decision</strong></summary>

The [worked example](https://northern-ledger.gargpulkit19.chatgpt.site/#case-study) holds all eight regional allocations and the next seven decisions fixed. Select **Downturn** to see how the same choices perform in a weaker economy.

| Simulated outcome | Targeted relief | Match rival rates |
| --- | ---: | ---: |
| Two-year net income, base case | C$50,233M | C$49,261M |
| Loan growth | 15.96% | 16.24% |
| Average return on equity | 17.54% | 17.21% |
| Average loan provision rate | 33.9 bps | 36.3 bps |
| Closing common equity Tier 1 ratio | 12.94% | 12.88% |
| Closing client trust | 92 / 100 | 88 / 100 |
| Board targets met, base case | 5 of 5 | 5 of 5 |
| Board targets met, downturn | 5 of 5 | 3 of 5 |

In this example, targeted relief gives up some growth and earns C$972M more over two years. That difference depends on the model’s assumptions about pricing, arrears and retention. [See the earnings calculation](docs/MODEL.md#reproduce-the-mortgage-example) or [review the comparison code](src/experiment.js).

</details>

## How to play

1. **Read the briefing.** Each decision starts with a fictional case or public policy development. Later quarters cover deposits, supplier credit, AI controls, trade, fraud, wealth management and capital returns.
2. **Pick a market.** Allocate C$100M to one of six regions. Switch to Sectors to compare local employment and industry mix. Repeated visits reduce new lending.
3. **Compare three responses.** Use Forecast to test a 50 basis point rate shift or a one-quarter stress before committing.
4. **Close the quarter.** Review the income statement and capital calculation. Earlier choices affect later events. At the fourth close, compare your first year with FY2026.
5. **Defend the result.** Meet four of five targets, including closing CET1 of at least 12.5%. The board intervenes early below 11.5% CET1 or 50 trust. Print the board memo or use **Test one change** to replay a decision.

| Explore Canadian markets | Test funding and credit risk |
| --- | --- |
| [![Regional employment by industry](docs/images/sectors.png)](docs/images/sectors.png) | [![Forecast showing a higher policy rate and credit stress](docs/images/stress.png)](docs/images/stress.png) |

Play with a mouse, keyboard or [touchscreen](docs/images/game-mobile.png). Use **1–3** to select a response, **B** for the briefing, **F** for the forecast, **M** for markets, **G** for goals, **H** or **?** for help and **Escape** to return.

The menu includes a harder Downturn scenario and the [original 2024–25 fictional bank](https://northern-ledger.gargpulkit19.chatgpt.site/#original). The two editions have separate browser saves. The worked example leaves both untouched.

## Public data and assumptions

The December 30, 2026 edition uses a fixed research snapshot. The opening balance sheet is dated October 31, 2026. Policy changes and estimates are dated separately in the briefing.

| Explore | What you can check |
| --- | --- |
| [Simulated results](https://northern-ledger.gargpulkit19.chatgpt.site/#results) | Nine simulated measures across FY2024–26 and four FY2026 quarters, with a breakdown of the earnings increase by business |
| [Canada briefing](https://northern-ledger.gargpulkit19.chatgpt.site/#canada) | The Bank of Canada’s December decision, its deliberations and public statements from the Prime Minister’s Office on trade and industrial financing |
| [Source register](docs/SOURCES.md) | All 16 references, definitions, dates, reconciliations and Statistics Canada employment data |
| [Financial model](docs/MODEL.md) | Lending, margins, provisions, capital, stress scenarios and scoring |
| [Original campaign](docs/ORIGINAL.md) | Historical inputs and assumptions for the 2024–25 game |

<details>
<summary>Preview the earnings explorer and interactive case</summary>

[![Simulated annual net income by fiscal year and the financial metric selector](docs/images/annual.png)](https://northern-ledger.gargpulkit19.chatgpt.site/#results)

[![Interactive comparison of two simulated mortgage strategies](docs/images/example.png)](https://northern-ledger.gargpulkit19.chatgpt.site/#case-study)

</details>

## Build and test

The game uses HTML, CSS, JavaScript modules, D3 Hierarchy and esbuild. It runs entirely in the browser. Progress and high scores stay in local storage when available. No account or personal banking information is required.

Use Node.js 22.12 or newer, npm and Chromium.

```sh
npm ci
npm run build
npm test
npm run test:play
npm run balance -- 50000
```

Open `output/Northern-Ledger.html` directly for offline play, or serve `dist/` with a static host. The offline build includes the art, fonts, financial data and simulation. Original source links require internet access.

Playwright uses `CHROMIUM_PATH`, `/usr/bin/chromium` or its own installed browser. If needed, run `npx playwright install chromium` before `npm run test:play`. The suite covers keyboard and emulated touch controls, save recovery, scoring, comparisons, replay, printing, accessibility and responsive layout. The balance run samples 50,000 strategies per mode using a fixed seed.

The browser and balance runner default to the G-SIB case. Set `LEDGER_EDITION=bank` before directly importing the new engine in Node. Use `LEDGER_EDITION=original npm run balance -- 50000` for the original campaign.

[Implementation milestones](PLAN.md) · [Development guide](AGENTS.md) · [Tests](tests)

## Credits

The sector view draws inspiration from [Andrej Karpathy’s US Job Market Visualizer](https://github.com/karpathy/jobs). Original map, city and scenario art was generated with ImageGen using [Natural Earth](https://www.naturalearthdata.com/) geography for orientation. City markers represent regional markets. [Licence notices](public/licenses) cover Newsreader, DM Sans, Lucide and D3 Hierarchy.
