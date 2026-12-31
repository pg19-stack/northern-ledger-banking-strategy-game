import {opening,advance,ended,verdict} from './economy.js'
import {events,markets,quarters} from './campaign.js'
import {amount,pct,actionButton as btn} from './presentation.js'
import {refs,disclosure} from './brief.js'
import {snapshot} from './record.js'

// A fully specified illustration. Running the experiment never writes to player state.
export const examplePlan=[[3,1],[1,1],[4,1],[0,1],[2,1],[5,1],[3,2],[1,1]]
const questions=[
 'Which renewals deserve a discount?',
 'What is an operating account worth?',
 'How much can you lend before an order arrives?',
 'When does a human review pay for itself?',
 'Who should bear the risk of a late shipment?',
 'How fast should the bank reimburse a client?',
 'Where should a maturing GIC go?',
 'How much capital can you afford to return?'
]
const mechanics=[
 'The model charges $145M up front for targeted relief. It assumes fewer arrears and a smaller provision bill in the next year. Matching rival rates attracts more loans and reduces the margin on renewals.',
 'Payments take money to set up. The model rewards a payroll win with future fee income. High term rates attract more deposits immediately but compress margins.',
 'The model carries today’s exposure into the shipping delay in Q1 FY28. Invoice checks limit that exposure. A broader credit line raises both earning assets and capital needs.',
 'In the model, the controls chosen here determine the claims cost and loss of confidence when fraud hits in Q2 FY28. The cheapest process today can be costly later.',
 'The model combines the earlier supplier decision, the selected region’s export mix and the share of risk retained. Risk sharing reduces provisions at the cost of fees.',
 'Earlier controls determine the extra cost of this event. Reimbursement policy also affects trust. A score of 80 in the next quarter helps the bank retain investment fees.',
 'The model allows deposits to move to investments inside the same bank. This can earn more fees while increasing the cost of replacing those deposits.',
 'The model takes buybacks directly out of common equity and CET1 capital. Acquiring loans uses risk capacity, while retaining earnings leaves a larger cushion.'
]
function play(plan,mode){
 const rows=[{bank:opening(mode)}]
 for(const [area,pick] of plan){
  const prior=rows.at(-1).bank
  if(ended(prior))break
  rows.push(advance(prior,area,pick))
 }
 return rows
}
// Compare equal horizons, especially if an alternative causes an earlier intervention.
export function comparePlans(plan,mode,turn,choice){
 const original=play(plan,mode)
 const limit=original.length-1
 if(!limit)throw Error('No decisions to compare')
 const i=Number.isInteger(turn)?Math.max(0,Math.min(turn,limit-1)):0
 const [area,pick]=plan[i]
 const other=[0,1,2].includes(choice)&&choice!==pick?choice:pick===0?1:0
 const alternative=play(plan.map((p,j)=>j===i?[area,other]:p),mode)
 const n=Math.min(limit,alternative.length-1)
 const a=original[n].bank,b=alternative[n].bank
 const delta=(key,sign=1)=>original.slice(1,n+1).reduce((v,r,j)=>v+sign*(r.statement[key]-alternative[j+1].statement[key]),0)
 const bridge=[['Net interest income',delta('interest')],['Non-interest income',delta('fees')],['Operating expenses',delta('overhead',-1)],['Credit provisions',delta('provisions',-1)],['Income tax',delta('tax',-1)]]
 return {plan,limit,n,i,area,pick,other,a,b,bridge,difference:a.profits-b.profits,first:original[i+1].bank.net-alternative[i+1].bank.net}
}
function column(d){
 const v=verdict(d)
 return [amount(d.profits),pct(d.expansion,2),pct(d.avgRoe,2),pct(d.capital,2),d.avgLoss.toFixed(1)+' bps',d.trust+'/100',
 d.stopped?'Intervention':d.t===8?(v.win?'Pass':'Miss')+' · '+v.passed+'/5':'In progress']
}
const signed=x=>Math.abs(x)<.5?'$0M':(x>0?'+':'−')+amount(Math.abs(x))
function scorecard(r,left,right){
 const labels=['Net income','Loan growth','Average ROE','Closing CET1','Average PCL','Trust','Mandate']
 const a=column(r.a),b=column(r.b)
 return `<table class="paths experiment-paths"><thead><tr><th scope="col">Through<br>${quarters[r.n-1]}</th><th scope="col">${left}</th><th scope="col">${right}</th></tr></thead><tbody>
 ${a.map((v,i)=>`<tr><th scope="row">${labels[i]}</th><td>${v}</td><td>${b[i]}</td></tr>`).join('')}</tbody></table>`
}
const choiceBtn=(action,label,i,on)=>btn(action,label,'','brief-tab',`data-i="${i}" aria-pressed="${on}"`)
export function experiment(params,s,nested=false){
 const {sample,mode,turn,choice}=params
 const plan=sample?examplePlan:s.bank.plays
 const r=comparePlans(plan,mode,turn,choice)
 const e=events[r.i],left=e.options[r.pick].name,right=e.options[r.other].name
 const compare=Math.abs(r.difference)<.5?'within $1M of':amount(Math.abs(r.difference))+(r.difference>0?' more than':' less than')
 const early=r.n<8?`<p class="fine">Both paths stop at ${quarters[r.n-1]} for comparison. ${r.a.stopped?'The original plan triggered intervention.':r.b.stopped?'The alternative triggered intervention.':'That is the last decision on record.'}</p>`:''
 const lead=sample?'Follow a sample strategy over eight quarters.':'This example uses the decisions from your game.'
 const evidence=sample?`<p class="lab-public"><b>Public record.</b> ${e.evidence}</p>`:''
 return {title:sample?'Worked example':'Test one change',kicker:'Independent simulation · '+snapshot,cls:'roomy lab',
 body:`<article class="story">
 <div class="lab-turns" role="group" aria-label="Choose a decision">${plan.slice(0,r.limit).map((_,j)=>`<button data-act="labTurn" data-i="${j}" aria-label="${j+1} · ${quarters[j]} · ${events[j].category}" title="${quarters[j]} · ${events[j].category}" aria-pressed="${j===r.i}">${j+1}</button>`).join('')}</div>
 <div class="byline">${quarters[r.i]} · ${e.category} · ${markets[r.area].city}</div>
 <h3 class="article-title">${questions[r.i]}</h3>
 ${evidence}
 <div class="period-switch" role="group" aria-label="Economic scenario">
  ${choiceBtn('labMode','Base case',0,mode==='classic')}${choiceBtn('labMode','Downturn',1,mode==='downturn')}
 </div>
 <p class="fine">${lead} Keep the other decisions and markets fixed. Compare <b>${left}</b> with one alternative.</p>
 <div class="lab-options" role="group" aria-label="Alternative response">${e.options.map((o,i)=>i===r.pick?'':choiceBtn('labPick',o.name,i,i===r.other)).join('')}</div>
 <div class="lab-summary" aria-live="polite"><b>${signed(r.difference)}</b><p>Through ${quarters[r.n-1]}, “${left}” earned ${compare} “${right}” in the simulation.</p></div>
 ${early}${scorecard(r,left,right)}
 <h4>Why the numbers move</h4>
 <p>${mechanics[r.i]}</p>
 <p>The difference in ${quarters[r.i]} alone was <b>${signed(r.first)}</b>.${r.n>r.i+1?' Later quarters contributed another <b>'+signed(r.difference-r.first)+'</b>.':''}</p>
 <details><summary>Where the earnings difference came from</summary>
 <p class="fine">Original plan minus the alternative through ${quarters[r.n-1]}. Lower costs appear as gains. Figures in CAD are rounded independently.</p>
 <div class="ledger">${[...r.bridge,['Net income',r.difference]].map(([k,v],i)=>`<div class="detail-line${i===r.bridge.length?' total':''}"><span>${k}</span><b>${signed(v)}</b></div>`).join('')}</div></details>
 <details><summary>See the ${sample?'sample':'original'} decisions</summary>
 <div class="ledger">${plan.map(([area,pick],i)=>`<div class="detail-line${i===r.i?' total':''}"><span>${quarters[i]} · ${markets[area].city}</span><b>${events[i].options[pick].name}</b></div>`).join('')}</div></details>
 <h4>Read the original material</h4>${refs(...e.sources)}
 <p class="fine">${disclosure} This exercise leaves your saved game unchanged.</p>
 </article>`,footer:btn('model','Model notes','receipt','btn soft')+btn('back',nested?'Back':'Play the game',nested?'':'game','btn primary')}
}
