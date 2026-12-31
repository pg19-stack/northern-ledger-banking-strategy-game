# Northern Ledger

**A Canadian banking strategy game.** Lead a fictional global systemically important bank (G-SIB) through eight quarters, or follow a single service across four roles in the Strategy Journey.

[**Play in your browser**](https://northern-ledger.gargpulkit19.chatgpt.site/) · [**Start the strategy journey**](https://northern-ledger.gargpulkit19.chatgpt.site/#journey) · [Try a worked case](https://northern-ledger.gargpulkit19.chatgpt.site/#case-study)

[![Northern Ledger. Choose a Canadian market and a response to the mortgage renewal decision.](public/preview.jpg)](https://northern-ledger.gargpulkit19.chatgpt.site/)

## Who gets mortgage relief?

In the first quarter, $96 billion of the bank’s mortgages come up for renewal. The average monthly increase is $80. For 9% of the balance the increase exceeds $500. Would you match rival rates, offer targeted relief or protect your margin?

Choose where to invest a $100 million market budget. Then decide how the bank should respond. In eight quarters the board will judge loan growth, profitability, capital, credit losses and client trust. You need four of five goals, including the closing capital ratio. Try the downturn to find out what breaks under pressure.

The [interactive comparison](https://northern-ledger.gargpulkit19.chatgpt.site/#case-study) lets you change any one decision while keeping the other seven fixed. See how the difference in interest income, credit provisions, costs, fees and tax reaches the bottom line.

[Mortgage case · one page](docs/mortgage-renewal-case.pdf) · [Sample bank memo](docs/sample-board-memo.pdf) · [Policy briefing](https://northern-ledger.gargpulkit19.chatgpt.site/#canada)

## Four roles, one bank

[![Strategy Journey. Four illustrated roles in digital insurance, AI strategy, people and technology.](docs/images/journey.png)](https://northern-ledger.gargpulkit19.chatgpt.site/#journey)

Choose a [linked journey](https://northern-ledger.gargpulkit19.chatgpt.site/#journey/play) or start an individual mission. Each has four decisions, a budget, three targets and a practical exercise with adjustable assumptions.

| Role | Decision | Practice |
|---|---|---|
| [Digital insurance](https://northern-ledger.gargpulkit19.chatgpt.site/#insurance) | A photo disappears during a mobile claim. Is the service ready to launch? | Balance reliable uploads and callback capacity. |
| [AI strategy](https://northern-ledger.gargpulkit19.chatgpt.site/#ai) | Staff save nine minutes per task. How much is that actually worth? | Calculate useful time after review costs and spare capacity. |
| [People & HR](https://northern-ledger.gargpulkit19.chatgpt.site/#people) | Two teams rely on the same backup. Who can lead the next shift? | Release staff for training without leaving shifts uncovered. |
| [Technology](https://northern-ledger.gargpulkit19.chatgpt.site/#technology) | A payments supplier misses its recovery window before payroll. What gets funded? | Restore service within two hours, including reconciliation. |

In the linked run, complete claims make AI review easier, adoption frees up training time and trained successors improve service recovery. Finish to download a four-chapter board memo, compare an alternative and replay any earlier decision.

[Journey guide · one page](docs/strategy-journey.pdf) · [Sample journey memo](docs/sample-journey-memo.pdf) · [AI value exercise](docs/images/ai-value.png) · [Mobile view](docs/images/journey-mobile.png)

## Controls and saves

- Use touch or a mouse, or navigate with Tab and Enter. Keys 1–3 select a response. Escape closes a panel. H opens help.
- In the bank game, B opens the briefing, M selects a market, F opens forecasts and G shows board goals. Try ±50 basis points without changing the played rate.
- In a mission, Q, W and E assign the team. Check the projected effects, then commit the decision.
- No sign-in is required. Saves stay in the current browser when local storage is available. The bank, each single mission, the journey and the [original historical campaign](https://northern-ledger.gargpulkit19.chatgpt.site/#original) have independent progress.
- Download a board memo as standalone HTML. Open it in a browser to print or save as PDF.

## Evidence and assumptions

The economic setting uses a **30 December 2026** research snapshot. It draws on the Bank of Canada, Statistics Canada, OSFI and the Prime Minister of Canada. The balance sheet, performance history, characters, budgets, scoring targets and future events are fictional. The game is independent and provides no financial or regulatory advice.

- [Model and scoring](docs/MODEL.md) · [Official sources and reproduction](docs/SOURCES.md) · [Original campaign](docs/ORIGINAL.md)
- [Annual figures](docs/images/annual.png) · [Sector map](docs/images/sectors.png) · [Stress test](docs/images/stress.png) · [Worked comparison](docs/images/example.png) · [Bank on mobile](docs/images/game-mobile.png)

## Run locally

Use Node.js 22.12 or later. The static site and single-file edition share the same HTML, CSS, JavaScript, fonts and artwork.

```sh
npm ci
npm run build
```

Open **output/Northern-Ledger.html** to play offline, or serve **dist/** with a static server. Public reference links require a connection. No application server, account, API key or remote asset host is needed.

```sh
npm test
npm run balance -- 50000
npm run balance:missions
npm run test:play
```

Playwright uses the built offline HTML. It looks for system Chromium at /usr/bin/chromium, an executable supplied via CHROMIUM_PATH, or Playwright’s installed Chromium. If needed, run npx playwright install chromium first. Set EVIDENCE to an output directory to capture screenshots and sample reports.

The model tests enumerate 23,409 legal single-mission paths. The browser suite covers input, accessibility, breakpoints, live projections, replay, local recovery, both bank difficulties, all four roles, the full journey, memo downloads and PDF pagination.

Built with browser APIs, Web Audio, D3 hierarchy, Lucide, esbuild, original ImageGen artwork, DM Sans and Newsreader. [Licence notices](public/licenses/) · [Milestones](PLAN.md) · [Development rules](AGENTS.md)
