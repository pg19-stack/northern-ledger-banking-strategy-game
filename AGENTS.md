# Northern Ledger development

Use Node 22.12 or later, ES modules, CSS, browser APIs and esbuild. Use npm ci with the lockfile. Keep the public build static and the downloadable file self-contained. Local storage may be unavailable. Use no client credentials, analytics or external game services.

Keep the simulation pure. Store money in CAD millions, percentages in percentage points and credit costs in annualized basis points. Describe all fictional assumptions. Keep historical data packaged locally with source dates, units and links. Use only published public data. Never incorporate non-public employer data or suggest sponsorship. Distinguish dates, reported figures, management expectations and simulated outcomes. Preserve both campaigns and their separate save keys. Rebuild data only from reviewed official releases using tools/prepare-data.py.

Verify financial identities, reproducibility, scenario dependencies, comparison fairness, score thresholds and forecasts with npm test. Run npm run balance after model changes. Use npm run build to produce dist/ and the offline HTML. Check touchscreen and keyboard interaction, mobile and desktop layouts, scoring, replay, save recovery and memo downloads before shipping. Do not commit generated build directories, local storage, credentials or temporary files.
