import test from 'node:test'
import assert from 'node:assert/strict'
import {missions} from '../src/missions.js'
import {opening,preview,advance,minimumSpend,replay,sequence,alternative,readJournal,writeJournal,journalKey} from '../src/mission-engine.js'
import {missionMemo,average} from '../src/mission-report.js'
import {publicSources} from '../src/sources.js'

const routes=[
 [[2,0],[1,0],[1,1],[1,1]],
 [[1,0],[1,0],[2,0],[2,1]],
 [[0,0],[2,0],[2,0],[2,0]],
 [[0,0],[1,1],[2,1],[2,1]]
]
test('Each chapter offers three choices and a funded specialist in every round',()=>{
 for(const m of missions){
  assert.equal(m.stages.length,4)
  assert.equal(m.units.length,3)
  assert.ok(m.refs.every(ref=>publicSources[ref]))
  for(const s of m.stages){
   assert.equal(s.choices.length,3)
   assert.ok(s.choices.every(c=>c.delta.length===3&&c.cost>0))
  }
  const r=opening(m)
  const plan=preview(r,0,0)
  const outcome=advance(r,[0,0])
  assert.deepEqual(outcome.values,plan.step)
  assert.deepEqual(r.plays,[])
  assert.equal(outcome.bank,m.budget-plan.option.cost)
  assert.equal(r.values[0]+plan.option.delta[0]+m.focus[0],outcome.values[0])
 }
})
test('Exhaust every affordable strategy and check each budget, score, branch and goal',()=>{
 const expected=[[5751,1097],[5832,1319],[5751,1847],[6075,1780]]
 for(const [i,m] of missions.entries()){
  let legal=0,wins=0,blocked=0
  const winningMoves=new Set()
  function visit(r){
   assert.ok(r.bank>=minimumSpend(m,r.plays.length))
   assert.equal(r.bank+r.outcomes.reduce((sum,o)=>sum+o.option.cost,0),m.budget)
   if(r.done){
    assert.ok(r.score>=0&&r.score<=100)
    assert.deepEqual(r.met,m.metrics.map((k,i)=>r.values[i]>=k.goal))
    assert.equal(r.win,r.score>=90)
    assert.equal(r.win,r.met.every(Boolean))
    assert.equal(r.plays.length,4)
    legal++
    if(r.win){wins++;winningMoves.add(r.plays[0][0])}
    return
   }
   let options=0
   for(let pick=0;pick<3;pick++)for(let team=0;team<3;team++){
    const n=advance(r,[pick,team])
    if(!n){blocked++;continue}
    options++
    assert.ok(n.values.every((v,j)=>v>=0&&(m.metrics[j].unit==='$M'||v<=100)))
    visit(n)
   }
   assert.ok(options>=3)
  }
  visit(opening(m))
  assert.ok(blocked>0)
  assert.deepEqual([legal,wins],expected[i])
  assert.equal(winningMoves.size,3)
  const r=replay(m,routes[i])
  assert.ok(r.win)
  assert.equal(advance(r,[0,1]),null)
  assert.equal(preview(r,0,0),null)
  const trial=alternative(r)
  assert.equal(trial.test.plays.filter(([p,t],j)=>p!==r.plays[j][0]||t!==r.plays[j][1]).length,1)
  assert.equal(r.score,[98,100,99,99][i])
 }
})
test('A choice in a prior release changes the effect of a national launch',()=>{
 const a=replay(missions[0],[[0,1],[0,0],[0,1]])
 const b=replay(missions[0],[[0,1],[2,0],[0,1]])
 assert.match(a.outcomes[2].note,/queue/)
 assert.match(b.outcomes[2].note,/retry/)
 assert.equal(a.outcomes[2].step[1]-a.values[1],5)
 assert.equal(b.outcomes[2].step[1]-b.values[1],-2)
 const c=replay(missions[0],[[1,0],[2,0]])
 assert.equal(preview(c,0,0).affordable,false)
 assert.equal(advance(c,[0,0]),null)
})
test('The connected journey carries both good outcomes and shortfalls and can be replayed',()=>{
 const path=routes.flat(),r=sequence(path)
 assert.equal(r.length,4)
 assert.ok(r.every(x=>x.done&&x.win))
 assert.equal(average(r),99)
 for(let i=1;i<4;i++){
  const next=sequence(path.slice(0,i*4)).at(-1)
  assert.equal(next.mission,missions[i])
  assert.equal(next.values[1],missions[i].metrics[1].start+6)
  assert.equal(next.link.previous,missions[i-1].name)
 }
 const failed=sequence(Array.from({length:4},()=>[0,0]))
 assert.equal(failed[0].win,false)
 assert.equal(failed[1].values[1],46)
 assert.equal(failed[1].link.delta,-4)
 assert.equal(replay(missions[1]).values[1],50)
 const saved=JSON.stringify(r)
 const memo=missionMemo(r)
 assert.equal(JSON.stringify(r),saved)
 assert.equal(memo.match(/<article>/g).length,4)
 assert.match(memo,/Overall 99\/100/)
 assert.doesNotMatch(memo,/undefined|NaN|Infinity|<script|https?:\/\//)
})
test('Keep valid logs, reject tampered or over-budget input, and work without storage',()=>{
 const db=new Map(),storage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
 const blank=readJournal()
 for(const item of [null,5,'hi',{},[[0,1,2]],[[0.5,0]],[['2',1]],[[3,0]],[[0,-1]],[[0]],[[1,0],[2,0],[0,0]],routes.flat().concat([[0,1]])]){
  assert.equal(sequence(item),null)
 }
 assert.equal(writeJournal(null,blank),false)
 db.set(journalKey,'{"bad json')
 assert.deepEqual(readJournal(storage),blank)
 const journal={single:[routes[0],[[0,1]],[],[[1,1]]],journey:routes.flat()}
 assert.ok(writeJournal(storage,journal))
 assert.deepEqual(readJournal(storage),journal)
 const forged={...journal,score:5000,journey:'<script>',single:[[[1,0],[2,1],[0,1]],null,routes[2],[[0,1,'bad']]]}
 writeJournal(storage,forged)
 assert.deepEqual(readJournal(storage),{...blank,single:[[],[],routes[2],[]]})
})

import {exercises,worksheet,results} from '../src/exercises.js'
test('All four practice problems have feasible solutions and expose competing constraints',()=>{
 const solutions={insurance:[80,48],ai:[80,25],people:[40,32],technology:[2,3]}
 for(const [id,ex] of Object.entries(exercises)){
  const initial=ex.inputs.map(s=>s.start)
  assert.doesNotMatch(worksheet(ex,initial),/All three conditions met/)
  assert.match(results(ex,solutions[id]),/All three conditions met/)
  const [x,y]=ex.inputs
  let successes=0,misses=0
  for(let a=0;a<=x.max;a+=x.step)for(let b=0;b<=y.max;b+=y.step){
   const r=ex.calculate(a,b)
   assert.doesNotMatch(JSON.stringify(r),/undefined|NaN|Infinity/)
   if(r.every(k=>k.ok))successes++
   else misses++
  }
  assert.ok(successes>=2&&misses>successes)
 }
 assert.deepEqual(exercises.ai.calculate(80,25).map(r=>r.reading),['$45.6M','25%','20%'])
 assert.deepEqual(exercises.technology.calculate(2,3).map(r=>r.reading),['119 min',3,'$13M'])
})
