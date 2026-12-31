# Northern Ledger development

## Stack

Use Node.js 22.12 or later, npm with the committed lockfile, native HTML, CSS and JavaScript modules, esbuild, D3 hierarchy, Lucide and Web Audio. Use the bundled DM Sans and Newsreader fonts. Keep the web build static and the downloadable HTML self-contained.

## Implementation

- Keep original fictional material separate from dated, cited public policy and labour data. Use only public sources for real facts. Never publish private information or imply an institutional endorsement.
- Keep financial and mission models pure. Bank flows and mission budgets are in millions of Canadian dollars. Percentage changes in the mission engine are percentage points. Bank credit costs are annualized basis points.
- Preserve the original campaign, G-SIB case, mission links and journey as independent experiences. Recalculate outcomes from validated decisions. Storage failures must leave a playable session.
- Make every decision available by keyboard and touch. Keep a visible focus indicator, explicit labels, reduced motion and readable contrast. Show programmatic feedback for controls and outcomes.
- Load no remote scripts or game data at play time. Keep attribution and licence files with the builds. Do not add analytics, credentials, personal information or an external game service.
- Keep temporary files, downloaded source datasets, generated build directories and browser profiles out of version control. Regenerate dated data with tools/prepare-data.py only after reviewing the official release.

## Verification

Use npm ci for a new checkout. Run npm test, npm run build and npm run test:play before publishing. Install a Playwright Chromium binary if no compatible system Chromium is available. The browser suite exercises the built offline game with network access disabled.

Run npm run balance after changing the banking model and npm run balance:missions after changing mission rules. Verify financial identities, goal thresholds, repeatability, feasible budgets, chapter handoffs, comparison fairness and both blocked and available storage. Check touch, keyboard, phone rotation, accessibility, reload, replay, links, article navigation and exported memos. Review the rendered PDFs and replace any outdated preview, screenshot or case study before publishing.
