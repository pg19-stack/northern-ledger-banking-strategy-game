import {annual,baseline,quarterly,segments,snapshot,exposure,domestic,renewals} from './record.js'
import {publicSources} from './sources.js'
import {events,quarters,markets} from './campaign.js'
import {ended,policy} from './economy.js'
import {icon,amount,pct,pretty,actionButton as btn} from './presentation.js'
import observations from './observations.json' with {type:'json'}

export const headlines=[
 ['9 Dec','Bank of Canada','Overnight rate rises to 2.75% as borrowers prepare to renew','Policy rate rises to 2.75%'],
 ['23 Dec','Bank of Canada','Governing Council weighed the cost of waiting for more data','The cost of waiting'],
 ['18 Dec','Ottawa','New financing tools could help Canadian suppliers','Financing for suppliers'],
 ['15 Dec','Bank of Canada','Faster AI decisions can also spread mistakes','AI and financial stability'],
 ['17 Dec','Ottawa','Canada and Singapore set out a framework for trade','New Singapore trade ties'],
 ['15 Dec','Bank of Canada','A shared service can become a shared vulnerability','Who handles an outage?'],
 ['23 Dec','Bank of Canada','Uncertainty over rates changes the price of locking in deposits','The price of deposits'],
 ['17 Dec','OSFI','Canada’s Domestic Stability Buffer stays at 3%','Capital buffer stays at 3%']
]
export const current=s=>ended(s.bank)?s.bank.t-1:s.bank.t
export function dispatch(s){
 const t=current(s),[date,who,copy,short]=headlines[t]
 return `<button class="dispatch" data-act="story" data-i="${t}" title="Read briefing. ${who}, ${date} 2026. ${copy}">
   <strong>${icon('news',17)}<span>${who}</span> <time>${date} 2026</time></strong>
   <span class="head-long">${copy}</span><span class="head-short">${short}</span>
   <span class="read-more"><span>Read <span>briefing</span></span>${icon('more',17)}</span></button>`
}
export const cite=key=>{const [name,detail,url]=publicSources[key];return `<a class="ref" href="${url}" rel="noopener noreferrer" target="_blank"><span><b>${name}</b><small>${detail}</small></span>${icon('link',16)}</a>`}
export const refs=(...keys)=>`<div class="ref-grid">${keys.map(cite).join('')}</div>`
const kicker=text=>`<div class="eyebrow">${text}</div>`
const note=(title,body,cls='')=>`<section class="brief-note ${cls}"><h3>${title}</h3><p>${body}</p></section>`
const tab=(id,label,active,i)=>`<button class="brief-tab" data-act="${id}" data-i="${i}" aria-pressed="${active}">${label}</button>`
export const disclosure='An independent simulation of a fictional Canadian global systemically important bank (G-SIB). All bank figures, customers, choices and outcomes are invented. Dated policy and labour information comes from public sources.'
export function narrative(t,s){
 const e=events[t]
 const prior=s.bank.plays[t]
 return `<article class="story">
    <div class="story-nav">${kicker('Decision '+(t+1)+' of 8 · '+e.category)}
     <div>${btn('story','Previous','more','page-btn prev',`data-i="${t-1}" aria-label="Previous story" ${!t?'disabled':''}`)}
     ${btn('story','Next','more','page-btn',`data-i="${t+1}" aria-label="Next story" ${t===7?'disabled':''}`)}</div>
    </div>
    <h3 class="article-title">${e.headline}</h3>
    <div class="byline">${e.byline} · December 2026</div>
    <p>${e.evidence}</p>${t===0?renewalChart():''}<p>${e.context}</p>
    ${note('Your decision · '+quarters[t]+' simulation',e.question)}
    ${prior?`<button class="link" data-act="review" data-i="${t}">Review your decision in ${markets[prior[0]].city} ${icon('more',15)}</button>`:''}
    <button class="link" data-act="example" data-i="${t}">Try a worked example ${icon('more',15)}</button>
    <h4>Policy context</h4>${refs(...e.sources)}
    <p class="fine">${disclosure}</p>
   </article>`
}
const series=[
 ['net','Net income',x=>amount(x)],['revenue','Revenue',x=>amount(x)],['eps','Diluted EPS',x=>'$'+x.toFixed(2)],
 ['roe','ROE',x=>pct(x)],['capital','CET1',x=>pct(x)],['loss','PCL on loans',x=>x+' bps'],
 ['pcl','Total PCL',x=>amount(x)],['loans','Net loans',x=>amount(x)],['deposits','Deposits',x=>amount(x)]
]
function chart(data,metric){
 const [key,label,fmt]=series[metric],max=Math.max(...data.map(r=>r[key]))
 return `<figure class="result-chart" aria-label="Simulated ${label}"><figcaption>${label}<span>${data===annual?'Fiscal years':'FY2026 quarters'}</span></figcaption>${data.map(r=>`<div class="history-bar"><b>${r.label}</b><span><i style="width:${r[key]/max*100}%"></i></span><strong>${fmt(r[key])}</strong></div>`).join('')}</figure>`
}
function results(q,metric){
 const data=q?quarterly:annual
 const dataTitle=q?'A strong year, a softer close':'Where did the extra $2.8 billion come from?'
 return `<article class="story results-story">
  <h3 class="article-title">${dataTitle}</h3>
  <p>${q?'In the fictional bank’s final quarter, earnings fell $300M from the third quarter even as loans grew by $20B. Compare return on equity with credit costs before deciding where to invest.':'The simulated bank earned $22.6B in FY2026, up from $19.8B. Wealth management added $800M of the $2.8B increase. Capital markets and lending supplied much of the rest.'}</p>
  <div class="period-switch" role="group" aria-label="Illustrative reporting period">
   ${tab('annual','Annual',!q,metric)}${tab('quarterly','Quarterly',q,metric)}
  </div>
  <div class="chart-box">${chart(data,metric)}
   <div class="metric-picker" role="group" aria-label="Chart metric">${series.map((r,i)=>tab(q?'quarterly':'annual',r[1],i===metric,i)).join('')}</div>
  </div>
  <p class="metric-comment" aria-live="polite">${(q?quarterlyNotes:annualNotes)[metric]}</p>
  <p class="fine">CAD millions except per-share figures and ratios. Loan PCL is annualized in basis points. Net loans, deposits and CET1 are closing values. ROE is annualized. All periods belong to the fictional baseline.</p>
  <details><summary>See every ${q?'quarter':'year'} side by side</summary>
    <table class="fact-table period-table" style="--periods:${data.length}"><thead><tr><th scope="col">CAD M</th>${data.map(r=>`<th scope="col">${r.label}</th>`).join('')}</tr></thead>
     <tbody>${series.map(([key,label,fmt])=>`<tr><th scope="row">${label}</th>${data.map(r=>`<td>${['roe','eps','capital','loss'].includes(key)?fmt(r[key]):pretty(r[key])}</td>`).join('')}</tr>`).join('')}</tbody></table>
  </details>
  ${q?note('The denominator matters','Total Q4 credit provisions were $960M in the simulation. The loan PCL rate of 34 bps uses only loan provisions and average net loans. The total also covers other exposures.'):segmentBridge()}
  ${note('The board’s mandate','Aim for 14% loan growth, average ROE of 17%, closing CET1 of 12.5%, loan provisions of 38 bps or less, and 80 trust points. Meet four targets including CET1. These are game rules.','warm-note')}
  <h4>Public capital guidance</h4>${refs('buffer','system')}
 </article>`
}
function segmentBridge(){
 return `<h4>Which businesses added earnings?</h4>
 <table class="fact-table segments"><thead><tr><th>CAD M</th><th>FY25</th><th>FY26</th><th>Change</th></tr></thead>
 <tbody>${[...segments,['Total',annual[1].net,baseline.net]].map(([name,a,b])=>`<tr><th>${name}</th><td>${pretty(a)}</td><td>${pretty(b)}</td><td>+${pretty(b-a)}</td></tr>`).join('')}</tbody></table>
 <p class="fine">Corporate Support includes enterprise items outside the operating segments. Its smaller loss also lifted earnings.</p>`
}
function canada(){
 return `<article class="story">
  ${kicker('Canada · Financial stability')}
  <h3 class="article-title">Why the size of the bank matters</h3>
  <p>You run a fictional Canadian global systemically important bank (G-SIB). Its customers and counterparties rely on it for payroll, trade payments and access to savings. A failure can move across borders. That is why your board asks how the bank would keep operating under stress.</p>
  <p>On December 17, OSFI maintained the Domestic Stability Buffer at 3% of risk-weighted assets. The 11% CET1 supervisory expectation for Canada’s domestic systemically important banks already includes the buffer. The 12.5% target in this game is a separate choice by the fictional board.</p>
  ${refs('system','buffer','bufferNote')}
  <hr>${kicker('Bank of Canada · December 2026')}
  <h3 class="article-title">The price of waiting</h3>
  <p>On December 9, the Bank raised its overnight target by a quarter point to <b>2.75%</b>. Revised GDP data pointed to less spare capacity. Inflation was still too high, and the Bank was concerned earlier energy costs could spread to other prices.</p>
  <div class="path-dates">${[['Oct 2025','2.25%'],['Oct 2026','2.50%'],['Dec 2026','2.75%']].map(([date,v])=>`<div>${date}<b>${v}</b></div>`).join('')}</div>
  <p>The December 23 deliberations also describe the case for waiting. Two more inflation releases would arrive before the next decision, and trade remained uncertain. That tension matters for a bank deciding how long to lock in deposits.</p>
  <p class="fine">The latest daily target in this edition is ${pct(observations.latest.rate,2)} on December 29. The next scheduled decision is January 27, 2027. Later rates in the game are hypothetical.</p>
  ${refs('decision','minutes','policy','charts')}
  <hr>${kicker('Prime Minister of Canada · 17 December 2026')}
  <h3 class="article-title">A sale abroad, a funding gap at home</h3>
  <blockquote>“Together, we are expanding our trade, mobilising capital, building more resilient supply chains, and advancing the technologies that will shape the global economy.”<cite>Mark Carney, on the Canada–Singapore framework</cite></blockquote>
  <p>Canada and Singapore identified food and energy security, investment and supply chains as areas for cooperation. The Prime Minister’s office put 2025 merchandise trade at $5B, up from $3.7B in 2024.</p>
  <p>A seafood exporter in Atlantic Canada might pay crews and freight bills weeks before an overseas invoice clears. A bank could finance the interval, convert currencies or ask a partner to share the risk. The contract in the game is fictional.</p>
  ${refs('sing','supply')}
  <hr>${kicker('Prime Minister of Canada · 18 December 2026')}
  <h3 class="article-title">Credit before a contract</h3>
  <p>Prime Minister Carney welcomed legislation enabling a new Crown corporation for defence procurement. The announcement described financing tools for suppliers. Before lending against expected orders, a credit officer still needs to know who has signed, what can be cancelled and when cash will arrive.</p>
  ${refs('industry')}
  <p class="fine">These are selected public statements relevant to the case. The examples and banking implications are independent analysis.</p>
 </article>`
}
function library(){
 const section=(title,keys)=>`<h4>${title}</h4>${refs(...keys)}`
 return `<article class="story library"><h3 class="article-title">Public record</h3>
  <p>${disclosure}</p><p class="fine">Research cut-off · ${snapshot}. This is a dated edition. Figures and articles are packaged for offline play. Links open original materials online.</p>
  ${section('Capital and systemic risk',['system','buffer','bufferNote'])}
  ${section('Technology, operational resilience and AI',['technology','resilience','milestones','models'])}
  ${section('Bank of Canada and Statistics Canada',['decision','minutes','speech','charts','policy','jobs'])}
  ${section('Prime Minister of Canada',['sing','supply','industry'])}
  <p class="fine">The region balances are fictional. Employment uses the ten provinces in the Labour Force Survey, unadjusted for seasonality. The B.C. employment figure excludes the territories.</p>
  </article>`
}
export const briefPages=['story','annual','quarterly','canada','sources']
export function briefing(id,index,s){
 const selected=['annual','quarterly'].includes(id),isStory=id==='story'
 const t=isStory&&events[index]?index:s.storyIndex??current(s)
 const pick=selected&&series[index]?index:s.chartIndex??0
 const tabs=`<div class="brief-nav" role="group" aria-label="Briefing sections">
   ${tab('story','Decision',isStory,t)}
   ${tab(s.quarterlyView?'quarterly':'annual','Bank results',selected,pick)}
   ${tab('canada','Canada',id==='canada')}${tab('sources','Sources',id==='sources')}</div>`
 return {title:'Bank briefing',kicker:'Independent case study · '+snapshot,top:tabs,
  cls:'roomy reading',body:isStory?narrative(t,s):selected?results(id==='quarterly',pick):id==='canada'?canada():library(),
  footer:btn('model','Model notes','receipt','btn soft')+btn('back',s.nestedBrief?'Back':'Back to game',s.nestedBrief?'':'game','btn primary')}
}
export function anchor(i){
 const r=exposure[markets[i].id]
 return `<section class="market-anchor"><h3>Fictional portfolio · October 31, 2026</h3>
  <p>${r.label} accounted for <b>${pct(100*r.loans/domestic)}</b> of Canadian loans and acceptances. Balances rose ${pct(100*(r.loans/r.prior-1))} from a year earlier.</p>
  <div class="ledger">${[['Loans and acceptances',amount(r.loans)],['Gross impaired loans',amount(r.impaired)],['Residential mortgages',amount(r.mortgages)],['Uninsured share of mortgages',r.uninsured+'%']].map(([name,value])=>`<div class="detail-line"><span>${name}</span><b>${value}</b></div>`).join('')}</div>
  <p class="fine">This case assigns loans by borrower residence and mortgages by property location. The two tables have different scopes. Local risk, new lending and risk weights in the game are assumptions.</p>
  ${refs('jobs')}</section>`
}
export function ratePath(t){
 return `<article class="story"><p>The last verified overnight target is <b>${pct(observations.latest.rate,2)}</b> on December 29, 2026. Q1 uses that rate. The path below is a scenario for play.</p>
 <div class="rate-strip">${policy.slice(1).map(({rate},i)=>`<div class="${i===t?'active':''}"><small>${quarters[i]}</small><b>${pct(rate,2)}</b></div>`).join('')}</div>
 <p>The game changes net interest margin by 4 basis points per percentage point of policy change. Use <b>Forecast</b> to test a different rate without changing your campaign.</p>
 <h4>How the Bank got here</h4><p>On December 9 the Bank of Canada raised its target from 2.50% to 2.75%. Its December 23 account says the Council considered waiting for more inflation and trade data before deciding to act.</p>${refs('decision','minutes','policy')}</article>`
}
function renewalChart(){
 const maxChange=Math.max(...renewals.map(r=>r.monthly)),maxShare=Math.max(...renewals.map(r=>r.over500))
 return `<figure class="renewal-chart">
 <figcaption>Which year has the most payment pressure?</figcaption>
 <p>The average increase peaks in 2029. Yet 2027 has the largest share of balances facing an increase above $500. A bank planning outreach would want to know both.</p>
 <table class="fact-table"><thead><tr><th scope="col">Year</th><th scope="col">Renewing</th><th scope="col">Monthly<br>increase</th><th scope="col">Share<br>over $500</th></tr></thead>
 <tbody>${renewals.map(r=>`<tr><th scope="row">${r.year}</th><td>$${r.total.toFixed(1)}B</td><td class="bar-cell"><span style="width:${r.monthly/maxChange*100}%"></span><b>+$${r.monthly}</b></td><td class="bar-cell"><span style="width:${r.over500/maxShare*100}%"></span><b>${r.over500}%</b></td></tr>`).join('')}</tbody></table>
 <p class="fine">Fictional Canadian mortgage portfolio. Monthly changes and shares are weighted by renewing balance. Estimates depend on rates and borrowers’ choices.</p></figure>`
}
const annualNotes=[
 'Wealth management accounts for about 29% of the increase in earnings. A market downturn would test how much of that growth is sustainable.',
 'Revenue grew 9.5% and net income grew 14.1%. Lower credit provisions helped more of each dollar reach the bottom line.',
 'A buyback reduces the share count. It also uses capital that would otherwise be available for growth or losses.',
 'The bank added 1.1 percentage points of return on equity. To keep improving, profit needs to grow faster than the capital retained.',
 'The capital ratio slipped 20 basis points despite higher earnings. Distributions and asset growth can absorb capital as fast as it is earned.',
 'The loan provision rate dropped by 6 basis points. A lower rate can coexist with a larger credit portfolio.',
 'Provisions fell $250M. The income statement records the benefit before tax.',
 'The bank added $90B of net loans worldwide. The regional map uses a different measure, Canadian loans and acceptances before allowances.',
 'Deposits rose $130B. The value of those balances depends on the interest paid to attract them.'
]
const quarterlyNotes=[
 'The last quarter generated $350M more profit than the first. The balance sheet grew too, leaving ROE unchanged between those quarters.',
 'Revenue fell by $450M in the last quarter. Fixed costs leave less room to absorb a slowdown.',
 'Earnings per share closed below the Q3 high as quarterly profit softened.',
 'Q4 ROE fell 1.5 percentage points from Q3. These are annualized returns, so the four percentages cannot be added together.',
 'The CET1 ratio fell by 30 basis points from its second-quarter peak.',
 'The annualized loan provision rate fell 8 basis points between Q1 and Q4 as lending expanded.',
 'Total credit provisions fell by $170M between Q1 and Q4. A sector downturn could reverse the trend.',
 'The book grew in every quarter. The bank added $70B from Q1 close to Q4 close.',
 'Deposits increased $20B in Q4. A payroll relationship can earn payment fees as well as bringing in operating balances.'
]
