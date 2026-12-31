import {alternative} from './mission-engine.js'

export const money=n=>'$'+n+'M'
export const value=(metric,n)=>metric.unit==='$M'?money(n):n+(metric.unit==='%'?'%':' pts')
export const delta=(metric,n)=>(n>0?'+':n<0?'−':'')+(metric.unit==='$M'?money(Math.abs(n)):Math.abs(n)+(metric.unit==='%'?' pp':Math.abs(n)===1?' pt':' pts'))
export const average=runs=>Math.round(runs.reduce((sum,r)=>sum+r.score,0)/runs.length)
export function comparison(run){
 const x=alternative(run)
 if(!x)return ''
 const {turn,pick,team,test}=x,m=run.mission,option=m.stages[turn].choices[pick]
 const change=test.score-run.score
 const head=change>0?'One way to improve':change<0?'The closest alternative':'A similar result'
 const changed=m.metrics.map((metric,i)=>[metric,test.values[i]-run.values[i]]).filter(([,n])=>n)
 return `<div class="review-note"><h3>${head}</h3><p>Replay decision ${turn+1} with <strong>${option.name}</strong> and <strong>${m.units[team]}</strong>. Keeping the other decisions fixed gives <strong>${test.score}/100</strong> and ${money(test.bank)} left.</p><p>${changed.map(([metric,n])=>metric.short+' '+delta(metric,n)).join(' · ')||'All three indicators stay the same.'}</p></div>`
}

export function missionMemo(runs){
 const joined=runs.length>1
 const title=joined?'Strategy journey':runs[0].mission.name
 const pages=runs.map((r,i)=>{
  const m=r.mission
  return `<article>
  <header><span>Northern Ledger &nbsp; / &nbsp; Canadian G-SIB</span><span>${joined?'Chapter '+(i+1)+' of '+runs.length:'Strategy mission'}</span></header>
  <h1>${m.name}</h1>
  <p class="lead">${m.brief}</p>
  <h2>${r.win?'Mandate met':'Mandate missed'} &nbsp;·&nbsp; ${r.score}/100 &nbsp;·&nbsp; ${money(m.budget-r.bank)} invested of ${money(m.budget)}</h2>
  ${r.link?`<p><strong>From ${r.link.previous}.</strong> ${r.link.note} ${m.metrics[r.link.to].name} ${delta(m.metrics[r.link.to],r.link.delta)} at opening.</p>`:''}
  <table><thead><tr><th>Indicator</th><th>Opening</th><th>Final</th><th>Goal</th><th>Result</th></tr></thead>
  <tbody>${m.metrics.map((k,j)=>`<tr><td>${k.name}</td><td>${value(k,r.outcomes[0].before[j])}</td><td>${value(k,r.values[j])}</td><td>${value(k,k.goal)}</td><td>${r.met[j]?'Met':'Missed'}</td></tr>`).join('')}</tbody></table>
  <h3>Decisions and consequences</h3>
  ${r.outcomes.map((o,j)=>`<section><strong>${j+1}. ${o.option.name} · ${m.units[o.team]} · ${money(o.option.cost)}</strong><p>${o.option.why} ${o.note}</p></section>`).join('')}
  ${comparison(r)}
  <footer>Independent fictional simulation · All amounts in CAD · pp = percentage points${joined?' · Overall '+average(runs)+'/100 · '+runs.filter(x=>x.win).length+' of 4 mandates met':''}<br>Game scores and scenarios do not represent actual bank performance, regulatory tests or advice.</footer>
  </article>`
 }).join('')
 return `<!doctype html><html lang="en-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Northern Ledger · ${title} · Board memo</title>
 <style>
 *{box-sizing:border-box}body{margin:0;background:#e8eee8;color:#163739;font:16px/1.42 system-ui,sans-serif}article{background:white;max-width:840px;margin:2em auto;padding:3em}header,footer{color:#35615e;font-size:.82em}header{display:flex;justify-content:space-between;border-bottom:2px solid #ac7d2c;padding-bottom:1em;letter-spacing:.06em;text-transform:uppercase;font-weight:bold}h1{font:600 2.5em/1 Georgia,serif;letter-spacing:-.04em;margin:.6em 0 .2em}p{margin:.45em 0;color:#385353}.lead{font:1.15em/1.4 Georgia,serif}h2{color:#006754}h2,h3{font-size:1.1em;margin:1em 0 .45em}table{border-collapse:collapse;width:100%;text-align:right;margin:1em 0}th,td{border-bottom:1px solid #cfd9d1;padding:.4em}th{background:#eff6f0}th:first-child,td:first-child{text-align:left}section{margin:.7em 0}section p{margin:.16em 0}.review-note{padding:.86em 1em;background:#f5f1e4;border-left:3px solid #a27327}.review-note h3{margin:0}.review-note p:last-child{margin-bottom:0;color:#265955}footer{margin-top:1.35em;border-top:1px solid #cfd9d1;padding-top:.85em}
 @media screen and (max-width:640px){article{padding:1em;margin:.65em auto}table{font-size:.78em}header{gap:1em}}
 @page{size:letter;margin:15mm 16mm}@media print{body{background:white;font-size:10.2pt;print-color-adjust:exact}article{padding:0;margin:0;max-width:none;break-after:page}article:last-child{break-after:auto}section,.review-note{break-inside:avoid}}
 </style></head><body>${pages}</body></html>`
}
export function downloadReview(runs){
 const data=new Blob([missionMemo(runs)],{type:'text/html;charset=utf-8'})
 const a=document.createElement('a')
 a.href=URL.createObjectURL(data)
 a.download='Northern-Ledger-'+(runs.length>1?'journey':runs[0].mission.id)+'-memo.html'
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
