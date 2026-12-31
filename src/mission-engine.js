import {missions} from './missions.js'

// A play is [investment index, team index]. No prose or score is trusted on load.
export const journalKey='northern-ledger.missions.v2'
const valid=i=>Number.isInteger(i)&&i>=0&&i<3
const cap=(n,m)=>Math.max(0,Math.min(m.unit==='$M'?Infinity:100,n))
const effect=(delta,note)=>({delta,note})
const neutral=effect([0,0,0],'')
const weights=[0,1,2]

function consequence(id,turn,plays,choice){
 const [first,second,third]=plays.map(p=>p[0])
 if(turn===0)return neutral
 switch(id){
  case 'insurance':
   if(turn===1){
    if(choice===2)return effect([1,2,0],'A receipt test confirms that a saved claim reopens with every attachment.')
    if(first===0)return effect([0,-4,-2],'Short intake left no proof checklist for the callback team. More files need a second pass.')
    return first===1?effect([1,2,0],'The shared record helps the adjuster recover an incomplete file.'):effect([0,0,2],'Claimants recognize the recovery instructions they helped write.')
   }
   if(turn===2){
    if(second===2)return effect([3,2,1],'A second storm puts the retry feature to work. Interrupted claims arrive intact.')
    if(choice===0)return effect([-3,-5,-4],'National demand overwhelms the manual work queue. Incomplete uploads turn into repeat calls.')
    return effect([0,-3,-1],'The staged audience limits the surge, but interrupted uploads still need a call.')
   }
   if(choice===0&&second!==2)return effect([-1,-5,-2],'Routing magnifies the missing-photo problem. Adjusters return incomplete files.')
   if(first===1&&choice===0)return effect([2,2,1],'A shared case record lets the routing engine deliver evidence with the file.')
   return third===2?effect([1,0,2],'Assisted clients describe fewer handoffs at the final review.'):neutral
  case 'ai':
   if(turn===1){
    if(first===0&&choice===0)return effect([4,0,0],'A comparable claims queue gives Finance a clear measure of additional completed work.')
    if(first===1&&choice===2)return effect([-4,0,1],'Drafts are popular, but saved minutes are scattered across too many tasks to redeploy.')
    return neutral
   }
   if(turn===2){
    if(first===2||second===1)return effect([1,4,2],'Traceable evidence lets the reviewers isolate the outdated rule without disturbing other work.')
    if(choice===2)return effect([-4,-5,-3],'Testing finds copied text from the old rule in draft letters too. The control gap persists.')
    return effect([-2,0,-2],'Review time grows while the team checks which tasks used the old rule.')
   }
   if(second===2)return effect([-6,0,1],'Finance removes benefits backed by usage alone. The second team did not free equivalent capacity.')
   if(third===0&&choice===1)return effect([2,1,4],'Local coaches can demonstrate how the retested workflow handles the policy change.')
   return second===0?effect([3,0,0],'Completed work, measured against the comparison team, supports the value estimate.'):neutral
  case 'people':
   if(turn===1){
    if(first===0)return effect([2,2,0],'The shift-level skills map identifies a backup who can release a colleague for practice.')
    if(first===2&&choice!==0)return effect([0,-4,-2],'Volunteer coaches and learners leave the same shift. The remaining staff absorb the gap.')
    return first===1?effect([1,0,1],'Temporary staff provide enough cover for the first learning session.'):neutral
   }
   if(turn===2){
    if(first===1&&choice!==0)return effect([0,-5,-1],'A temporary assignment ends. A single supervisor is covering both teams again.')
    if(second===2)return effect([-4,0,-2],'Postponed learning has left fewer trained supervisors available to relieve the roster.')
    return choice===1?effect([2,0,2],'Learners put their new skills to use by removing an unnecessary approval.'):neutral
   }
   if(second===0)return effect([3,1,2],'Practice with backfill pays off when a supervisor is absent during the assessment.')
   if(third===2&&choice===0)return effect([-1,-4,-2],'Staff spoke up, but the roster is unchanged. A supervisor still has to step in.')
   return choice===1?effect([-2,0,-1],'One ready successor fills a vacancy and leaves a new coverage gap.'):neutral
  case 'technology':
   if(turn===1){
    if(first===0)return effect([1,3,0],'The service owner identifies a dependency before the first production transfer.')
    if(choice===1)return effect([0,-5,-2],'A shared identity service was missing from the cutover plan. Testing uncovers an extra failure path.')
    return neutral
   }
   if(turn===2){
    if(choice===0&&first===0)return effect([1,4,2],'Named owners and the supplier restore the full service in a coordinated test.')
    if(second===2)return effect([0,3,1],'The parallel system provides a tested route for reconciling delayed payments.')
    if(choice===1)return effect([-2,-2,0],'Both routes share an identity service. The second path cannot resolve that failure alone.')
    return neutral
   }
   if(third===0)return effect([2,2,2],'The supplier joins the final exercise. Staff recognize the failure and restore service in time.')
   if(third===2&&choice!==1)return effect([0,-5,-2],'Peak payroll volume exceeds manual capacity. More clients have to wait for service.')
   if(second===1&&first!==0)return effect([-3,-2,0],'Incomplete reconciliation forces several old jobs back online.')
   return neutral
 }
}

const handoffs=[
 [1,1,'Complete claims files give the AI team reviewable evidence.','Incomplete claims need extra preparation before an AI reviewer can use them.'],
 [2,1,'Routine use of reviewed AI tools gives supervisors more room to release staff.','Low adoption leaves little time for supervisors to release staff for learning.'],
 [0,1,'Trained backups can take part in the payment recovery drill.','Limited backup capacity leaves a gap in the recovery roster.']
]
export function handoff(index,previous){
 if(!index||!previous?.done)return null
 const [from,to,success,miss]=handoffs[index-1],good=previous.met[from]
 return {from,to,delta:good?6:-4,note:good?success:miss,previous:previous.mission.name}
}

export function minimumSpend(mission,turn){
 return mission.stages.slice(turn).reduce((total,stage)=>total+Math.min(...stage.choices.map(c=>c.cost)),0)
}
export function opening(mission,link){
 const values=mission.metrics.map((m,i)=>cap(m.start+(link?.to===i?link.delta:0),m))
 return {mission,link,values,bank:mission.budget,plays:[],outcomes:[],done:false}
}
export function preview(run,pick,team){
 if(run.done||!valid(pick)||!valid(team))return null
 const {mission,plays,values,bank}=run,turn=plays.length
 const option=mission.stages[turn].choices[pick]
 const reserve=minimumSpend(mission,turn+1)
 const after=bank-option.cost
 const focus=mission.focus[team]
 const step=values.map((n,i)=>cap(n+option.delta[i]+(team===i?focus:0),mission.metrics[i]))
 return {option,pick,team,turn,reserve,after,affordable:after>=reserve,step,focus}
}
export function rate(mission,values,bank){
 const met=mission.metrics.map((m,i)=>values[i]>=m.goal)
 const points=mission.metrics.reduce((sum,m,i)=>sum+Math.max(0,Math.min(1,(values[i]-m.start)/(m.goal-m.start)))*30,0)
 const win=met.every(Boolean)
 // The last ten points require delivering all three goals. Reward budget discipline.
 const margin=mission.budget-minimumSpend(mission,0)
 const score=win?90+Math.round(10*bank/Math.max(1,margin)):Math.min(89,Math.round(points))
 return {met,win,score}
}
export function advance(run,play){
 if(!Array.isArray(play)||play.length!==2)return null
 const plan=preview(run,...play)
 if(!plan?.affordable)return null
 const {mission,plays,outcomes,values:before}=run
 const {delta,note}=consequence(mission.id,plan.turn,plays,plan.pick)
 const values=plan.step.map((n,i)=>cap(n+delta[i],mission.metrics[i]))
 const next={...run,plays:[...plays,play],outcomes:[...outcomes,{...plan,before,values,note}],values,bank:plan.after,done:plan.turn+1===mission.stages.length}
 return next.done?{...next,...rate(mission,values,plan.after)}:next
}
export function replay(mission,plays=[],link=null){
 if(!Array.isArray(plays)||plays.length>mission.stages.length)return null
 return plays.reduce((run,play)=>run&&advance(run,play),opening(mission,link))
}
// Return every completed mission and, when applicable, the current one.
export function sequence(plays=[]){
 if(!Array.isArray(plays)||plays.length>16)return null
 const runs=[]
 for(const [i,m] of missions.entries()){
  const run=replay(m,plays.slice(i*4,i*4+4),handoff(i,runs.at(-1)))
  if(!run)return null
  runs.push(run)
  if(!run.done)break
 }
 return runs
}
export function readJournal(storage){
 let source
 try{source=JSON.parse(storage?.getItem(journalKey))}catch{}
 return {
  single:missions.map((m,i)=>replay(m,source?.single?.[i])?.plays??[]),
  journey:sequence(source?.journey)&&Array.isArray(source?.journey)?source.journey:[]
 }
}
export function writeJournal(storage,journal){
 try{storage.setItem(journalKey,JSON.stringify(journal));return true}catch{return false}
}
// Hold other turns fixed. Try one changed decision, assignment, or pair.
export function alternative(run){
 let best=null
 for(const [turn,[p,t]] of run.plays.entries()){
  for(const pick of weights)for(const team of weights){
   if(pick===p&&team===t)continue
   const test=replay(run.mission,run.plays.map((r,i)=>i===turn?[pick,team]:r),run.link)
   if(!test)continue
   const rank=test.score*100+test.met.filter(Boolean).length*10+(pick===p||team===t?1:0)
   if(!best||rank>best.rank)best={turn,pick,team,test,rank}
  }
 }
 return best
}
