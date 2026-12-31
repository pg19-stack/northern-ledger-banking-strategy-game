import {isCase,campaignName,spend} from './edition.js'
import {domestic} from './record.js'
import {publicSources} from './sources.js'
import { bestRevision, resilienceTable } from './replay.js'
import { markets, quarters, events, shareURL } from './campaign.js'
import { benchmark, verdict, advance } from './economy.js'
import { icon, leaf, pct, signed, amount, money, goalLabel, goalValue, actionButton as btn } from './presentation.js'

export function goalRows(b){
 return `<div class="goal-list">${verdict(b).goals.map(g=>`<div class="goal-row ${g.ok?'met':''}">
    <span class="grade-icon">${icon(g.ok?'good':'dot',18)}</span>
    <span><strong>${g.name}</strong><small>Goal ${goalLabel(g)}${g.key==='capital'?' · Required':''}</small></span>
    <span class="actual">${goalValue(g)}</span><span class="points">${g.score}<small> / 200</small></span>
  </div>`).join('')}</div>`
}
export function diagnose(bank){
 const {goals:g}=verdict(bank)
 if(bank.stopped==='capital')return 'The board stepped in when CET1 fell below the game’s '+(isCase?11.5:10.5)+'% emergency floor. Slow asset growth or retain more profit to rebuild capital.'
 if(bank.stopped==='trust')return 'The board intervened when client trust fell below 50. A narrow focus or abrupt service cuts can outweigh short-term savings.'
 if(!g[2].ok)return 'Capital was the binding constraint. A smaller loan purchase, retained earnings or guarantees could have protected the closing CET1 ratio.'
 if(!g[3].ok)return 'Expected credit losses outpaced the mandate. Try screening new borrowers before trade conditions deteriorate.'
 if(!g[1].ok)return 'Average ROE missed the hurdle. Compare fee income with implementation costs and watch how a funding shortfall compresses interest margins.'
 if(!g[4].ok)return 'Clients felt the cost of the strategy. Earlier payment support, wider regional coverage or stronger fraud controls could have kept more deposits.'
 if(!g[0].ok)return 'The balance sheet was resilient but grew too slowly. Rotating into markets with a strong industry fit could have attracted more loans.'
 const narrow=[...g].sort((a,b)=>a.score-b.score)[0]
 return 'The narrowest cushion was in '+({loans:'loan growth',roe:'average ROE',capital:'closing CET1',loss:'credit losses',trust:'client trust'})[narrow.key]+'. Watch that measure if the economy weakens.'
}
export function timeline(rows,interactive=true){
 return `<div class="timeline">${rows.slice(1).map(({bank},i)=>{
   const [a,o]=bank.plays[i]
   const tag=interactive?'button':'div'
   return `<${tag} class="record"${interactive?' data-act="review" data-i="'+i+'"':''}>
      <span class="when">${quarters[i]}</span>
      <span class="what"><strong>${events[i].options[o].name}</strong><small>${markets[a].city} · ${events[i].category}</small></span>
      <span class="earned"><b>${amount(bank.net)}</b><small>${pct(bank.capital,2)} CET1</small></span>
      ${interactive?icon('more',17):''}</${tag}>`
  }).join('')}</div>`
}
export function comparison(rows){
  const bank=rows.at(-1).bank,ref=benchmark(bank.mode)[bank.t].bank
  return `<p class="fine">The reference bank alternates Ontario and Québec, using a moderate response each quarter under the same economic conditions.</p>
    <div class="comparison"><div><small>Net income</small><strong>${bank.profits>ref.profits?'+':''}${amount(bank.profits-ref.profits)}</strong></div><div><small>Growth</small><strong>${signed(bank.expansion-ref.expansion)} pp</strong></div><div><small>CET1</small><strong>${signed(bank.capital-ref.capital,2)} pp</strong></div><div><small>Trust</small><strong>${signed(bank.trust-ref.trust,0)} pts</strong></div></div>`
}
export function pivotal(rows){
  const records=rows.slice(1).map(({bank},i)=>{
    const before=rows[i].bank
    const [m,c]=bank.plays[i]
    const alts=[0,1,2].filter(j=>j!==c).map(j=>({j,b:advance(before,m,j).bank}))
    const best=alts.sort((a,b)=>b.b.net-a.b.net)[0]
    return {i,bank,played:c,comparison:best,net:bank.net-best.b.net,capital:bank.capital-best.b.capital,trust:bank.trust-best.b.trust}
  })
  records.sort((a,b)=>Math.abs(b.net)-Math.abs(a.net))
  const p=records[0]
  if(!p)return ''
  const q=events[p.i]
  const delta=(x,unit)=>Math.abs(x)<.005?'no change in '+unit:Math.abs(x).toFixed(unit==='trust points'?0:2)+(x>0?' more ':' fewer ')+unit
  return `In ${quarters[p.i]}, “${q.options[p.played].name}” earned ${amount(Math.abs(p.net))} ${p.net>0?'more':'less'} than “${q.options[p.comparison.j].name}” in that quarter. With the same market and starting book, that choice meant ${delta(p.trust,'trust points')} and a ${Math.abs(p.capital).toFixed(2)} percentage point ${p.capital>0?'higher':'lower'} CET1 ratio.`
}
export function allocation(bank){
 const counts=markets.map((m,i)=>bank.plays.filter(p=>p[0]===i).length)
 const heavy=counts.indexOf(Math.max(...counts))
 const used=counts.filter(Boolean).length
 if(isCase){
  const total=bank.books.reduce((x,y)=>x+y,0)
  return 'Of '+amount(bank.t*spend)+' spent in '+used+' market'+(used===1?'':'s')+', '+amount(counts[heavy]*spend)+' went to '+markets[heavy].name+'. Its share of Canadian loans and acceptances moved from '+pct(100*markets[heavy].loans/domestic)+' to '+pct(100*bank.books[heavy]/total)+'.'
 }
 return `The bank spent ${amount(bank.t*25)} on regional campaigns across ${used} market${used===1?'':'s'}. ${markets[heavy].name} ${counts.filter(c=>c===counts[heavy]).length>1?'was a joint leader with':'received'} ${amount(counts[heavy]*25)}. Its share of loans went from ${pct(100*markets[heavy].loans/80000)} to ${pct(100*bank.books[heavy]/bank.loans)}.`
}
export function boardReport(s,interactive=true){
 const b=s.bank,v=verdict(b),revision=bestRevision(b),period=(isCase?'Canadian G-SIB · Simulated · ':'')+quarters[0]+' – '+quarters[b.t-1]
 return `<section class="memo">
  <div class="result-hero ${v.win?'won':''}">
    <div><span class="eyebrow">${period} · ${campaignName(b.mode)}</span><h2>${v.title}</h2><p>${v.passed===5?'Eight quarters complete':v.passed+' of 5 targets met'}${b.stopped?' · Early exit':''}</p></div>
    <div class="grade"><b>${v.score}</b><span> / 1,000</span></div>
  </div>
  <p class="conclusion">${diagnose(b)}</p>
  <div class="memo-values"><div><small>Net income</small><b>${money(b.profits)}</b></div><div><small>Dividends</small><b>${money(b.dividends)}</b></div><div><small>Lowest CET1</small><b>${pct(b.lowCapital,2)}</b></div></div>
  <h3>Board scorecard</h3>
  ${goalRows(b)}
  <p class="fine">The mandate requires four targets, including closing CET1. Each goal is worth up to 200 points. All amounts are in CAD.${isCase&&b.t>=4?' Your first-year net income was '+money(s.rows[4].bank.profits)+' versus the fictional FY26 baseline of $22.60B.':''}</p>
  <h3>Where the bank invested</h3><p>${allocation(b)}</p>
  <h3>The biggest quarterly earnings trade-off</h3><p>${pivotal(s.rows)}</p>
  ${resilienceTable(s.rows)}
  <div class="reference-card"><h3>Against the reference bank</h3>${comparison(s.rows)}</div>
  ${revision?`<section class="revision"><h3>One decision to revisit</h3><p>${revision.summary}</p>${interactive?btn('retry','Replay from '+quarters[revision.i],'restart','btn soft','data-i="'+revision.i+'"'):''}</section>`:''}
  <h3>Decision record</h3>${timeline(s.rows,interactive)}
  ${interactive?`<div class="memo-buttons">${isCase?btn('testDecision','Test one change','bars','btn soft'):''} ${btn('download','Download board memo','download','btn soft')} ${btn('print','Print / PDF','print','btn soft')}</div>`:''}
  <p class="fine attribution">${isCase?'Fictional Canadian G-SIB. All financial figures and outcomes are simulated. <a href="'+publicSources.buffer[2]+'">Canadian policy context</a> through 30 Dec 2026.':'Northern Ledger is an independent strategy simulation. Bank results are fictional. Historical inputs are from the Bank of Canada and Statistics Canada.'} ${interactive?'':`<a href="${shareURL}">Play the game</a>`}</p>
 </section>`
}
export function memoFile(s){
  return `<!DOCTYPE html><html lang="en-CA"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Northern Ledger · Board memo</title>
<style>.paths{width:100%;border-collapse:collapse;font-size:.94rem}.paths td,.paths th{padding:.5rem 0;border-bottom:1px solid #c7d6ca;text-align:right}.paths td:first-child,.paths th:first-child{text-align:left}.reference-card,.stress-card,.revision{break-inside:avoid}*{box-sizing:border-box}body{max-width:830px;padding:4vw;margin:auto;font:16px/1.5 system-ui,sans-serif;color:#12343a}h1,h2,h3{font-family:Georgia,serif;font-weight:500;line-height:1.12}h2{font-size:2rem;margin:8px 0}h3{font-size:1.35rem;margin:30px 0 8px}a{color:#066451}p{margin:.75em 0}.fine,small,.points,.eyebrow{display:block;color:#526766;font-size:.85rem}.leaf{width:32px;color:#a77828}.icon{width:18px;height:18px;color:#937a5e}.met .icon{color:#00705c}.grade{font:2.4rem Georgia;color:#0b6658}.grade span{font-size:1rem}b,strong{font-weight:600}header,.record,.goal-row,.result-hero,.memo-values,.comparison{display:flex;align-items:center;gap:14px;break-inside:avoid}header{border-bottom:3px solid #15433e}header h1{font-size:1.7rem}.result-hero,.memo-values,.comparison{justify-content:space-between;padding:18px 0;border-bottom:1px solid #abc2be;flex-wrap:wrap}.memo-values b,.comparison strong{font-size:1.2rem}.record,.goal-row{padding:9px 0;border-bottom:1px solid #d8e0de}.actual,.earned{margin-left:auto;white-space:nowrap;text-align:right}.points{min-width:60px;text-align:right}.points small{display:inline}.grade-icon{display:flex}.when{flex:none;font-size:.88rem}.goal-row .actual{font-weight:600}.what{min-width:0}.what small{font-size:.8rem}.attribution{margin-top:2rem}@media(max-width:540px){.points{display:none}.grade{font-size:2rem}.record,.goal-row{gap:8px;font-size:.91rem}.when{width:42px}.grade-icon{width:18px}}@media print{body{padding:0;font-size:10.5pt}h3,h2{break-after:avoid}a{text-decoration:none}h3{margin-top:18px}.attribution{font-size:9pt}}</style>
<header>${leaf}<h1>Northern Ledger · Board memo</h1></header>${boardReport(s,false)}</html>`
}
export function downloadMemo(s){
 const url=URL.createObjectURL(new Blob([memoFile(s)],{type:'text/html;charset=utf-8'}))
 const a=document.createElement('a')
 a.href=url
 a.download='Northern-Ledger-Board-Memo-'+(isCase?'Canadian-GSIB-':'')+s.bank.mode+'.html'
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),60000)
}
