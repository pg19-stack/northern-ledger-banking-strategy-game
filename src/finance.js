import {isCase} from './edition.js'
import {baseline} from './record.js'
import { markets, industries, quarters, events } from './campaign.js'
import { advance, ended, policy, targets, verdict, sum } from './economy.js'
import { metrics, icon, signed, amount, billions, money, chip, pct, goalLabel, goalValue, actionButton as btn } from './presentation.js'
import { orders } from './board.js'

export const detailLine=(name,value,highlight=false)=>`<div class="detail-line ${highlight?'total':''}"><span>${name}</span><b>${value}</b></div>`
export function statements(row) {
 const p=row.statement,b=row.bank, item=(n,v,s)=>detailLine(n,amount(v,1),s)
 return `<details><summary>Income &amp; capital bridge</summary>
  <p class="fine">CAD millions, rounded. Provisions are annualized in the scorecard, then charged here for one quarter.</p>
  <div class="ledger">
    ${item('Net interest income',p.interest)}
    ${item('Fees and other income',p.fees)}
    ${item('Operating expenses',-p.overhead)}
    ${item('Credit provisions',-p.provisions)}
    ${item('Pre-tax income',p.preTax,true)}
    ${item(isCase?'Tax at 22%':'Tax at 26%',-p.tax)}
    ${item('Net income',p.net,true)}
    ${isCase?item('Other shareholder claims',-p.nonCommon)+item('Common dividends',-p.dividend)+item('Share repurchases',-p.buyback)+item('Change in common equity',p.retained,true):item('Dividends',-p.dividend)}
    ${item('Capital deductions',-p.deduction)}
    ${isCase?item('Change in CET1 capital',p.retained-p.deduction,true):item('Change in common equity',p.net-p.dividend-p.deduction,true)}
  </div><h3>Funding &amp; risk</h3>
  <div class="ledger">
    ${detailLine('Net interest margin',pct(p.nim/100,2))}
    ${detailLine('Provisions / average loans',b.loss.toFixed(1)+' bps')}
    ${detailLine('Concentration cost in losses',p.concentration.toFixed(1)+' bps')}
    ${item('Deposits',b.deposits)}
    ${isCase?item('Common equity',b.equity)+item('CET1 capital',b.cet1):item('Eligible common equity',b.equity)}
    ${item('Risk-weighted assets',b.rwa)}
    ${detailLine('CET1 ratio',pct(b.capital,2),true)}
  </div></details>`
}
export function changeGrid(before,b){
 return `<div class="changes">${metrics.map(m=>{
   const d=b[m.key]-before[m.key]
   return `<div class="metric-change"><span>${m.brief}</span><b>${m.fmt(b[m.key])}</b><small class="${Math.abs(d)<.0001?'':d*(m.low?-1:1)>0?'positive':'negative'}">${m.delta(d)}</small></div>`
  }).join('')}</div>`
}
export function compareResponses(b,market,picked,kind,selectable=false,shift=0){
 const t=b.t
 return `<div class="compare-wrap"><table class="options-table"><thead><tr><th>Response</th><th class="loan-col">Loan Δ</th><th>Income</th><th>CET1</th><th class="loss-col">Losses</th><th>Trust</th></tr></thead><tbody>`+
  orders[t].map(o=>{
    const {bank:r}=advance(b,market,o,kind,shift),name=events[t].options[o].name
    return `<tr class="${o===picked?'highlight-row':''}"><td>${selectable?`<button class="table-btn" data-act="forecastPick" data-i="${o}" aria-pressed="${o===picked}">${name}</button>`:name}</td><td class="loan-col">${signed((r.loans-b.loans)/1000,2)}B</td><td>${amount(r.net)}</td><td>${pct(r.capital,2)}</td><td class="loss-col">${Math.round(r.loss)} bps</td><td>${r.trust}</td></tr>`
  }).join('')+'</tbody></table></div>'
}
export function forecast(s,stress=false){
 const b=s.bank, kind=stress?'stress':'base', area=s.area, t=b.t
 const shift=isCase?s.rateShift||0:0
 const row=advance(b,area,s.action,kind,shift), next=row.bank
 const v=verdict(next)
 const context=isCase?(stress?'A one-quarter stress adds 18 bps to loan PCL, takes 6 bps off margin and removes $21.5B of deposits, $6.2B of lending and two trust points.':'Simulated estimates include past decisions. An event at the close can still change results.'):stress?'The stress test adds 20 bps of credit losses, 6 bps of margin pressure, a $1.2B deposit outflow, $450M less lending and a two-point trust hit.':'Estimates include the current rate and your earlier decisions. Closing developments can still change results.'
 return {
  kicker:(isCase?'Simulation · ':'')+quarters[t]+' · '+markets[area].city,
  title:'Quarter forecast',cls:'roomy',
  body:`<div class="segmented">${btn('base','Base case','','seg',`aria-pressed="${!stress}"`)}${btn('stress','Stress test','','seg',`aria-pressed="${stress}"`)}</div>
    <p class="fine">${context}</p>
    ${isCase?rateControl(t,shift):''}<h3>${events[t].options[s.action].name}</h3>
    <div class="outlook"><div><small>Est. net income</small><b>${amount(next.net)}</b></div><div><small>New loans</small><b>${money(row.focus.volume)}</b></div><div><small>Net margin</small><b>${pct(row.statement.nim/100,2)}</b></div></div>
    ${changeGrid(b,next)}
    ${next.stopped?'<div class="risk-alert">This projection triggers a board intervention. Consider a safer response.</div>':!v.goals[2].ok?'<div class="risk-alert">Projected capital is below the closing 12.5% hurdle.</div>':''}
    <h3>Compare responses</h3>
    <p class="fine">Choose a response to update the forecast. The quarter stays open.</p>
    ${compareResponses(b,area,s.action,kind,true,shift)}
    ${statements(row)}`,
  footer:btn('close','Back','map','btn soft')+btn('commit',shift?'End at '+pct(policy[t+1].rate,2):'End quarter','check','btn primary')
 }
}
export function afterQuarter(s,index,review=false){
 const t=index,before=s.rows[t].bank,row=s.rows[t+1],b=row.bank
 const [area,choice]=b.plays[t], event=events[t], strategy=event.options[choice]
 const planned=advance(before,area,choice,'base').bank, diff=b.net-planned.net
 const variance=Math.abs(diff)<.5?'In line with forecast':amount(Math.abs(diff))+(diff>0?' above':' below')+' forecast'
 const v=verdict(b)
 let note=b.stopped?'Results triggered an early intervention. Read the board report for details.':!v.goals[2].ok?'Below the closing capital target. Consider guarantees, lighter risk weights or retained earnings.':b.trust<70?'Trust is weak. Watch fee income and deposit outflows.':row.focus.visits>=2?'Concentrating on this market cost two trust points and reduced new lending.':null
 return {
  kicker:(isCase?'Simulation · ':'')+quarters[t]+' · '+markets[area].city+' · '+strategy.name,
  title:review?'Quarter in review':'Quarter closed',
  cls:'roomy result',
  body:`<div class="quarter-result"><div><small>Net income</small><strong>${amount(b.net)}</strong><span>${variance}</span></div>
    <div><small>Loan growth to date</small><strong>${signed(b.expansion)}%</strong><span>14% end target</span></div></div>
    ${changeGrid(before,b)}
    <h3>What happened</h3><p>${strategy.result}</p><div class="insight">${icon('news',21)}<span>${row.shock.note}</span></div>
    ${note?`<p class="risk-alert">${note}</p>`:''}
    ${isCase&&t===3?checkpoint(s):''}
    ${isCase?'<button class="link" data-act="story" data-i="'+t+'">Read the evidence for this decision '+icon('more',16)+'</button>':''}
    <details><summary>What if I’d chosen differently?</summary><p class="fine">Same market, same starting position. These results include the quarter’s closing developments.</p>${compareResponses(before,area,choice,'actual')}</details>
    ${statements(row)}`,
  footer:review?btn('back','Back','','btn soft')+btn('retry','Replay from '+quarters[t],'restart','btn primary','data-i="'+t+'"'):btn('goals','Board goals','trophy','btn soft')+btn('next',ended(b)?'See board report':'Start '+quarters[t+1],ended(b)?'trophy':'calendar','btn primary')
 }
}
function rateControl(t,shift){
 const base=policy[t+1].rate
 return `<div class="sensitive"><div class="rate-pick" role="group" aria-label="Policy rate sensitivity">
 <b>Policy rate</b>${[-50,0,50].map(i=>btn('rateShift',pct(base+i/100,2),'','s-rate',`data-i="${i}" aria-pressed="${shift===i}"`)).join('')}</div>
 <p class="fine">${shift?'Illustration only. You will play at '+pct(base,2)+'.':'Select a rate to test a 50 bp shift. Your game keeps the middle rate.'}</p></div>`
}
function checkpoint(s){
 const b=s.rows[4].bank
 return `<div class="year-check"><div class="eyebrow">FY2027 review · Simulated</div>
 <h3>How did your first year compare?</h3>
 <p>You earned <b>${money(b.profits)}</b>, ${pct(Math.abs(b.profits/baseline.net-1)*100)} ${b.profits>=baseline.net?'above':'below'} the fictional FY2026 baseline. Your average quarterly ROE was <b>${pct(b.avgRoe,2)}</b>. Your loan PCL rate averaged <b>${b.avgLoss.toFixed(1)} bps</b>.</p>
 <p class="fine">The board is aiming for 17% average ROE and a loan provision rate of 38 bps or below after eight quarters. These are simulated targets.</p>
 <button class="link" data-act="annual">See baseline results ${icon('more',16)}</button></div>`
}
