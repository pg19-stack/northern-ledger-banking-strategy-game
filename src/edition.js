// A complete original campaign remains available at #original in both builds.
export const isCase=typeof document==='undefined'
  ? globalThis.process?.env?.LEDGER_EDITION==='bank'
  : location.hash!=='#original' && document.documentElement.dataset.edition!=='original'
export const campaignName=mode=>mode==='downturn'?'Downturn':isCase?'Base case':'Classic'
export const spend=isCase?100:25
