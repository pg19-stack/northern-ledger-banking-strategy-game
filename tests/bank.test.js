import test from 'node:test'
import assert from 'node:assert/strict'
import {events, markets, industries} from '../src/campaign.js'
import {opening,advance,simulate,ended,verdict,demand,policy,national,sum,employment,benchmark,targets} from '../src/economy.js'
import {key,createSession,commit,restore,persist,readBest} from '../src/state.js'
import {memoFile} from '../src/report.js'
import {viewFor} from '../src/sheets.js'
import {orders} from '../src/board.js'

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,'expected '+a+' = '+b)
const mix=[[3,1],[1,0],[4,1],[0,1],[2,1],[5,1],[3,2],[1,1]]
const grow=[[0,0],[1,0],[3,0],[2,0],[3,0],[4,0],[4,0],[5,0]]
const hard=[[4,1],[5,0],[5,1],[4,0],[0,1],[3,0],[2,0],[2,2]]
test('quarterly rate snapshots and six markets cover all ten provinces',()=>{
 assert.deepEqual(policy.map(p=>p.rate),[5,5,4.75,4.25,3.25,2.75,2.75,2.50,2.25])
 assert.equal(policy[8].date,'2025-12-31')
 assert.equal(markets.length,6)
 assert.equal(Object.keys(industries).length,9)
 assert.ok(Math.abs(national.all[1]-20334800)<1000)
 for(const m of markets)for(const year of [0,1]){
   const d=employment[m.id]
   assert.ok(Math.abs(sum(Object.keys(industries).map(k=>d[k][year]))-d.all[year])<1001)
 }
})
test('starting balance sheet and reachable responses',()=>{
 const b=opening()
 assert.equal(sum(b.books),80000)
 close(b.equity/b.rwa*100,b.capital)
 assert.equal(events.length,8)
 for(const [i,e] of events.entries()){
   assert.equal(e.options.length,3)
   assert.deepEqual([...orders[i]].sort(),[0,1,2])
 }
})
test('forecasts are reproducible, adverse and never mutate a campaign',()=>{
 const b=simulate(mix.slice(0,4)).at(-1).bank
 const snapshot=structuredClone(b)
 const base=advance(b,3,1,'base'),stress=advance(b,3,1,'stress')
 assert.ok(base.bank.loans>stress.bank.loans)
 assert.ok(base.bank.net>stress.bank.net)
 assert.ok(base.bank.loss<stress.bank.loss)
 assert.ok(stress.bank.trust<base.bank.trust)
 assert.deepEqual(b,snapshot)
 assert.deepEqual(advance(b,3,1,'base'),base)
 const normal=advance(b,3,1)
 assert.deepEqual(normal,simulate(mix.slice(0,4).concat([[3,1]])).at(-1))
})
test('loan, provision, tax, dividend, ROE and capital identities hold across thousands of decisions',()=>{
 let seed=335
 const get=n=>Math.floor((seed=(seed*16807)%2147483647)*n/2147483647)
 for(let i=0;i<1000;i++){
   let b=opening(i%2?'classic':'downturn')
   while(!ended(b)){
     const before=b,{bank,statement:p}=advance(b,get(6),get(3))
     b=bank
     close(sum(b.books),b.loans)
     close(p.provisions,b.loss*(before.loans+b.loans)/80000)
     close(p.interest,p.nim*(before.loans+b.loans)/80000)
     close(p.preTax,p.interest+p.fees-p.overhead-p.provisions)
     close(p.tax,Math.max(0,p.preTax*.26))
     close(b.net,p.preTax-p.tax)
     close(b.profits,before.profits+b.net)
     close(b.equity,before.equity+b.net-p.dividend-p.deduction)
     close(b.roe,b.net*800/(before.equity+b.equity))
     close(b.capital,100*b.equity/b.rwa)
     close(b.avgRoe,(before.avgRoe*before.t+b.roe)/b.t)
     close(b.avgLoss,(before.avgLoss*before.t+b.loss)/b.t)
     assert.ok(b.trust>=0&&b.trust<=100)
     assert.ok(verdict(b).score>=0 && verdict(b).score<=1000)
   }
 }
})
test('changing the focus market alters allocation and risk, repeated visits reduce demand',()=>{
 const b=opening()
 const a=advance(b,3,0),c=advance(b,5,0)
 assert.ok(a.bank.books[3]>c.bank.books[3])
 assert.notEqual(a.bank.loss,c.bank.loss)
 const repeated=simulate([[3,1],[3,1],[3,1]]).at(-1).bank
 assert.equal(demand(repeated,3).visits,3)
 assert.ok(demand(repeated,3).volume<demand(b,3).volume*.5)
 const next=advance(repeated,3,0)
 const alternate=advance(repeated,4,0)
 assert.equal(alternate.bank.trust-next.bank.trust,2)
 assert.ok(next.statement.concentration>0)
})
test('earlier lending and fraud investments change later events',()=>{
 const last=(p)=>simulate(p).at(-1)
 const trade=mix.slice(0,5)
 const safe=last(trade)
 const exposed=last(trade.map(([m,x],i)=>[m,i===2?0:x]))
 assert.ok(exposed.shock.loss>safe.shock.loss)
 const fraud=mix.slice(0,6)
 const secure=last(fraud), instant=last(fraud.map(([m,x],i)=>[m,i===3?0:x]))
 assert.equal(secure.shock.cost,4)
 assert.equal(instant.shock.cost,42)
 assert.ok(secure.shock.trust>instant.shock.trust)
})
test('several distinct winning paths and plausible misses',()=>{
 const last=(p,m)=>simulate(p,m).at(-1).bank
 const complete=last(mix),risky=last(grow)
 assert.ok(verdict(complete).win)
 assert.equal(verdict(complete).passed,5)
 assert.equal(verdict(complete).score,918)
 assert.ok(!verdict(risky).win)
 assert.ok(risky.expansion>complete.expansion)
 assert.ok(!targets(risky)[2].ok)
 assert.ok(verdict(last(hard,'downturn')).win)
 assert.ok(!verdict(last(mix,'downturn')).win||verdict(last(mix,'downturn')).score<918)
})
test('mandatory capital goal, exact thresholds, early intervention, and finality',()=>{
 const perfect={...opening(),t:8,expansion:14,avgRoe:13.25,avgLoss:39,capital:12.5,trust:80}
 assert.equal(verdict(perfect).score,750);assert.ok(verdict(perfect).win)
 assert.equal(verdict({...perfect,capital:12.49}).passed,4)
 assert.ok(!verdict({...perfect,capital:12.49}).win)
 assert.ok(verdict({...perfect,avgRoe:10}).win)
 const weak=advance({...opening(),trust:52},0,2).bank
 assert.equal(weak.stopped,'trust')
 const capital=advance({...opening(),equity:4700},1,0).bank
 assert.equal(capital.stopped,'capital')
 assert.throws(()=>advance(weak,0,1))
 assert.throws(()=>advance(perfect,0,1))
})
test('no hindsight in saved history; corrupted, out-of-range or hostile moves cannot affect markup',()=>{
 for(const invalid of [null,[null],[['0',1]],[[6,0]],[[1,3]],[[1,-1]],[[NaN,0]],[[0,1,2]],Array(9).fill([0,0])])assert.throws(()=>simulate(invalid))
 assert.throws(()=>simulate([],'unsupported'))
 const x=restore({getItem:()=>'<script>bad</script>'})
 assert.equal(x.bank.t,0)
})
test('game restoration rebuilds financial history, preferences, pending results and best scores',()=>{
 const data=new Map()
 const store={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
 let s=createSession()
 s.sound=true
 for(const [i,p] of mix.entries()){
   ;[s.area,s.action]=p
   commit(s,store)
   const restored=restore(store)
   assert.equal(restored.result,true)
   assert.equal(restored.bank.t,i+1)
   assert.deepEqual(restored.rows,s.rows)
   s=restored
 }
 assert.equal(s.sound,true);assert.equal(readBest(store,'classic'),918);assert.equal(readBest(store,'downturn'),0)
 assert.equal(commit(s,store),false)
 assert.equal(JSON.parse(data.get(key)).equity,undefined)
 const blank=createSession()
 persist(blank,null);assert.ok(!blank.persisted)
 assert.ok(commit(blank,undefined))
})
test('scorecards, comparison and memo include exactly the completed quarters and no missing values',()=>{
 for(const [mode,plays] of [['classic',mix],['downturn',hard],['classic',Array.from({length:4},()=>[3,2])]]){
  const s=createSession(mode,plays)
  const memo=memoFile(s)
  assert.equal((memo.match(/class="record"/g)||[]).length,s.bank.t)
  assert.ok(!/NaN|undefined|Infinity/.test(memo))
  assert.match(memo,/Board memo/)
  assert.equal(benchmark(mode).length,9)
  for(const panel of ['goals','menu','rates','help','history','about','model','result','final']){
    const p=viewFor(panel,0,s)
    assert.ok(!/NaN|undefined/.test(p.body))
  }
 }
})
test('strategy replay measures resilience and identifies a single decision with an actual payoff',async()=>{
 const {bestRevision,rerun,stressComparison}=await import('../src/replay.js')
 const rows=simulate(mix)
 const {base,stress,decline,loss}=stressComparison(rows)
 close(decline,base.profits-stress.profits)
 assert.ok(decline>90 && decline<92)
 assert.ok(loss>4 && loss<4.3)
 assert.deepEqual(stress,rerun(mix,'downturn'))
 const rev=bestRevision(base)
 assert.equal(rev.i,5)
 assert.equal(rev.score,936)
 assert.ok(rev.win&&rev.score>verdict(base).score)
 const alternate=mix.map(([m,a],i)=>[m,rev.i===i?rev.o:a])
 assert.deepEqual(simulate(alternate).at(-1).bank,rev.alt)
 const early=rerun(Array(8).fill([3,2]),'classic')
 assert.equal(early.t,4)
 assert.equal(early.stopped,'trust')
 assert.ok(bestRevision(early))
})
