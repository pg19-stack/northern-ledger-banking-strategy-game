# Research notes

## What is real

Research cut-off of 30 December 2026. This edition packages public Canadian policy and labour data locally for offline use. Links open the underlying publications. The bank, historical financial statements, business segments, mortgage cohorts, staff, exercise figures, choices, scores and future scenarios are fictional. No institution sponsors this project.

### Systemic importance and capital

The Office of the Superintendent of Financial Institutions (OSFI) describes how the disruption of a systemically important bank can affect the broader financial system. Its December 17 decision maintained a 3% Domestic Stability Buffer. The general 11% CET1 supervisory expectation for domestic systemically important banks already includes the buffer. The game sets its own 12.5% closing goal and 11.5% intervention floor.

- [Systemically important banks](https://www.osfi-bsif.gc.ca/en/supervision/financial-institutions/banks/systemically-important-banks) · OSFI · What makes a bank systemic
- [Domestic Stability Buffer](https://www.osfi-bsif.gc.ca/en/news/osfi-maintains-domestic-stability-buffer-30) · OSFI · 17 Dec 2026
- [Capital buffer decision](https://www.osfi-bsif.gc.ca/en/supervision/financial-institutions/banks/domestic-stability-buffer/domestic-stability-buffer-decision-summary-note-december-2026) · OSFI · December 2026 assessment

### Technology and risk

B-13 informs the supplier recovery discussion. E-21 concerns the resilience of critical operations. Its implementation letter sets 1 September 2027 for completing scenario testing of all critical operations. Revised E-23 takes effect 1 May 2027. The AI case explores review, adoption and measurement without mapping the fictional score to a regulatory assessment.

- [Technology and cyber risk](https://www.osfi-bsif.gc.ca/en/guidance/guidance-library/technology-cyber-risk-management) · OSFI · Guideline B-13
- [Operational risk and resilience](https://www.osfi-bsif.gc.ca/en/guidance/guidance-library/operational-risk-management-resilience-guideline) · OSFI · Guideline E-21
- [Resilience testing deadlines](https://www.osfi-bsif.gc.ca/en/guidance/guidance-library/operational-risk-management-resilience-letter) · OSFI · E-21 implementation letter
- [Model risk management](https://www.osfi-bsif.gc.ca/en/guidance/guidance-library/guideline-e-23-model-risk-management-2027) · OSFI · E-23 effective 1 May 2027

### Canadian economy

On December 9 the Bank of Canada raised the overnight target by 25 basis points to 2.75%. The subsequent deliberations inform the discussion of funding risk. The last observation in the data extract is December 29. All eight future quarterly rates are hypothetical.

- [Policy rate decision](https://www.bankofcanada.ca/2026/12/fad-press-release-2026-12-09/) · Bank of Canada · 9 Dec 2026
- [Governing Council deliberations](https://www.bankofcanada.ca/2026/12/summary-of-governing-council-deliberations-fixed-announcement-date-of-december-9-2026/) · Bank of Canada · 23 Dec 2026
- [Financial stability in the age of AI](https://www.bankofcanada.ca/2026/12/financial-stability-in-the-age-of-ai/) · Tiff Macklem · 15 Dec 2026
- [Five charts that sum up 2026](https://www.bankofcanada.ca/2026/12/sparks-at-bank-article-2026-29/) · Bank of Canada · December 2026
- [Overnight rate data](https://www.bankofcanada.ca/valet/observations/V39079/json?start_date=2025-10-31&end_date=2026-12-30) · V39079 · through 29 Dec 2026
- [Employment by industry](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410002201) · Statistics Canada · 14-10-0022-01

### Trade and industrial policy

Public statements on trade, supply chains and industrial financing frame the supplier cases. No fictional borrower has an implied government guarantee.

- [Canada–Singapore framework](https://www.pm.gc.ca/en/news/news-releases/2026/12/17/prime-minister-carney-launches-economic-partnership-framework) · Prime Minister of Canada · 17 Dec 2026
- [Joint statement on supply chains](https://www.pm.gc.ca/en/news/statements/2026/12/16/joint-statement-prime-minister-carney-and-prime-minister-wong) · Prime Ministers Carney and Wong · 16 Dec 2026
- [Industrial financing legislation](https://www.pm.gc.ca/en/news/news-releases/2026/12/18/prime-minister-carney-welcomes-royal-assent-strengthening-canadas) · Prime Minister of Canada · 18 Dec 2026

## Reproduce the historical inputs

Download the [Statistics Canada monthly CSV archive](https://www150.statcan.gc.ca/n1/tbl/csv/14100022-eng.zip) and the [Bank of Canada Valet response](https://www.bankofcanada.ca/valet/observations/V39079/json?start_date=2025-10-31&end_date=2026-12-30). Keep both outside the working tree. With matching vintages, run the following command in a clean checkout.

```sh
python3 tools/prepare-data.py /path/to/14100022-eng.zip /path/to/valet.json --case
```

The script regenerates [observations.json](../src/observations.json). The [source registry](../src/sources.js) contains the in-game labels, dates and URLs. Official datasets can be revised. Review differences and reconcile the national and regional totals before replacing the snapshot.

- Employment uses Labour Force Survey table 14-10-0022-01, people aged 15 and over, total gender, unadjusted for seasonality. Compare November 2026 with November 2025. Convert thousands to people.
- Aggregate the ten provinces into six regions. The map groups Manitoba with Saskatchewan and the four Atlantic provinces together. The employment series for the westernmost market covers British Columbia alone. The fictional credit portfolio also includes territories there.
- The nine industry groupings use mutually exclusive top-level categories. Rounded provincial figures sum to 21,123,000 in November 2026. The published national observation is 21,122,900. National sector comparisons use the same provincial aggregation as the map.
- V39079 records the Bank of Canada target for the overnight rate. The brief retains the first observation, subsequent changes and the last available observation within the extract.
- The [original 2024–25 campaign](ORIGINAL.md) uses separate historical inputs and a separate save.

## Art and software

The game uses original ImageGen illustrations. The map takes geographic guidance from [Natural Earth](https://www.naturalearthdata.com/). Market symbols are schematic. The employment treemap was inspired by [Andrej Karpathy’s US Job Market Visualizer](https://karpathy.ai/jobs/). The interface uses DM Sans, Newsreader, Lucide and D3 hierarchy. Their licence notices are in [public/licenses](../public/licenses/). Sound effects use Web Audio. No private or customer data is needed.
