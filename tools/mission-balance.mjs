import {missions} from '../src/missions.js'
import {opening,advance} from '../src/mission-engine.js'

export function scan(m,link){
 const result={name:m.id,routes:0,wins:0,probability:0,goals:[0,0,0],best:null}
 const walk=(run,chance)=>{
  if(run.done){
   result.routes++
   run.met.forEach((v,i)=>{if(v)result.goals[i]+=chance})
   if(run.win){
    result.wins++
    result.probability+=chance
    if(!result.best||run.score>result.best.score)result.best={plays:run.plays,values:run.values,score:run.score,unspent:run.bank}
   }
   return
  }
  const choices=Array.from({length:9},(_,i)=>advance(run,[Math.floor(i/3),i%3])).filter(Boolean)
  if(!choices.length)throw Error('No affordable option')
  for(const next of choices)walk(next,chance/choices.length)
 }
 walk(opening(m,link),1)
 return result
}
const percent=n=>(n*100).toFixed(1)+'%'
for(const [i,m] of missions.entries()){
 const trial=scan(m)
 console.log(`${m.name} · ${trial.wins}/${trial.routes} legal combinations · ${percent(trial.probability)} random play · ${trial.goals.map(percent).join(' / ')} each goal · best ${JSON.stringify(trial.best)}`)
 if(i)console.log('  With carry-over',[-4,6].map(delta=>percent(scan(m,{to:1,delta}).probability)).join(' to '))
}
