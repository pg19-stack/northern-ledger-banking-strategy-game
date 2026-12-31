import {campaignName} from './edition.js'
import { opening, advance, ended, verdict } from './economy.js'
import { events, quarters } from './campaign.js'
import { amount, pct } from './presentation.js'

// Replay only the observed actions. No extrapolation beyond an intervention.
export function rerun(plays,mode){
 let b=opening(mode)
 for(const [market,response] of plays){
   if(ended(b))break
   b=advance(b,market,response).bank
 }
 return b
}
export function stressComparison(rows){
 const bank=rows.at(-1).bank
 const other=rerun(bank.plays,bank.mode==='classic'?'downturn':'classic')
 const base=bank.mode==='classic'?rows[other.t].bank:other
 const stress=bank.mode==='downturn'?rows[other.t].bank:other
 const horizon=quarters[other.t-1], after=verdict(stress)
 const decline=base.profits-stress.profits
 const loss=stress.avgLoss-base.avgLoss
 const line=after.win?'The strategy still clears the mandate.':stress.stopped?'The board intervenes under stress.':stress.t===8?'The strategy misses the mandate under stress.':'The comparison ends at the same quarter as your run.'
 return {base,stress,horizon,decline,loss,
   summary:'Keeping the same decisions through '+horizon+', a downturn '+(decline>=0?'reduces':'increases')+' net income by '+amount(Math.abs(decline))+' and '+(loss>=0?'raises':'lowers')+' average credit costs by '+Math.abs(loss).toFixed(1)+' bps. '+line}
}
export function bestRevision(b){
 const candidates=[]
 for(const [i,[area,choice]] of b.plays.entries()){
   for(let o=0;o<3;o++){
     if(o===choice)continue
     const plan=b.plays.map((x,j)=>j===i?[area,o]:x)
     const alt=rerun(plan,b.mode)
     if(alt.t!==b.t||alt.stopped)continue
     const v=verdict(alt)
     candidates.push({i,o,alt,score:v.score,passed:v.passed,win:v.win})
   }
 }
 const best=candidates.sort((a,b)=>Number(b.win)-Number(a.win)||b.score-a.score||b.passed-a.passed)[0]
 if(!best)return null
 const current=verdict(b)
 if(current.win&&!best.win||best.win===current.win&&best.score<=current.score)return null
 const opt=events[best.i].options[best.o]
 const outcome=b.stopped?'the bank would have avoided intervention that quarter':best.win&&!current.win?'the bank would have met its mandate':'the score would have reached '+best.score+' / 1,000'
 return {...best,summary:'With “'+opt.name+'” in '+quarters[best.i]+', '+outcome+'. Keeping other decisions fixed, closing CET1 would be '+pct(best.alt.capital,2)+' and trust would be '+best.alt.trust+'/100.'}
}
export function resilienceTable(rows){
 const {summary,base,stress}=stressComparison(rows)
 const values=(a)=>[amount(a.profits),pct(a.avgRoe,2),a.avgLoss.toFixed(1)+' bps',pct(a.capital,2)]
 const b=values(base),d=values(stress)
 return '<div class="stress-card"><h3>Would the strategy hold up?</h3><p>'+summary+'</p>'+
   '<table class="paths"><thead><tr><th>Metric</th><th>'+campaignName('classic')+'</th><th>Downturn</th></tr></thead><tbody>'+
   ['Net income','Average ROE','Credit losses','Closing CET1'].map((k,i)=>'<tr><td>'+k+'</td><td>'+b[i]+'</td><td>'+d[i]+'</td></tr>').join('')+'</tbody></table></div>'
}
