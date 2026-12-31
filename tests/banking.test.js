import test from 'node:test'
import assert from 'node:assert/strict'
import {annual,baseline,quarterly,exposure,domestic,segments,renewals} from '../src/record.js'
import {publicSources} from '../src/sources.js'
process.env.LEDGER_EDITION='bank'
const {events,markets,quarters}=await import('../src/campaign.js')
const {sum,simulate,advance,opening,demand,targets,ended,benchmark,policy,employment,national,verdict}=await import('../src/economy.js')
const {commit,createSession,key,restore,persist}=await import('../src/state.js')
const {resilienceTable,bestRevision,stressComparison}=await import('../src/replay.js')
const {memoFile,boardReport}=await import('../src/report.js')
const {viewFor}=await import('../src/sheets.js')
const close=(x,y)=>assert.ok(Math.abs(x-y)<.00001,x+' differs from '+y)
const mix=[[3,1],[1,1],[4,1],[0,1],[2,1],[5,1],[3,2],[1,1]]
const repeat=[[3,2],[3,2],[3,2],[3,2]]
test('Simulated annual, quarterly and segment totals reconcile to baseline amounts',()=>{
 assert.equal(quarters[0],'Q1 FY27')
 assert.equal(quarters[7],'Q4 FY28')
 assert.deepEqual(annual.map(r=>r.net),[16900,19800,22600])
 assert.deepEqual(quarterly.map(r=>r.net),[5440,5280,6090,5790])
 for(const k of ['net','revenue','pcl'])assert.equal(sum(quarterly.map(r=>r[k])),baseline[k])
 for(const k of ['loans','deposits','capital'])assert.equal(quarterly[3][k],baseline[k])
 for(const y of [1,2])assert.equal(sum(segments.map(r=>r[y])),annual[y].net)
 assert.equal(baseline.nii+baseline.nonInterest-baseline.overhead-baseline.pcl-baseline.tax,baseline.net)
 assert.equal(baseline.pclLoans,4040)
 assert.equal(baseline.pcl,4200)
 assert.equal(baseline.commonIncome,22040)
 assert.equal(Math.round(1000*baseline.cet1/baseline.rwa)/10,baseline.capital)
})
test('Domestic exposure reconciles to the fictional global loan book',()=>{
 const regional=Object.values(exposure)
 assert.equal(sum(regional.map(m=>m.loans)),800000)
 assert.equal(sum(regional.map(m=>m.prior)),753000)
 assert.equal(sum(regional.map(m=>m.mortgages)),450000)
 assert.equal(sum(regional.map(m=>m.impaired)),6160)
 assert.equal(domestic+300000,baseline.loans)
 const bank=opening()
 assert.equal(bank.loans,1100000)
 assert.equal(bank.cet1,104520)
 assert.equal(bank.rwa,780000)
 assert.equal(bank.equity,133000)
 assert.equal(bank.deposits,1630000)
 assert.equal(bank.trust,76)
 assert.equal(bank.avgRoe,17.1)
 assert.equal(bank.loss,38)
 close(sum(markets.map((_,i)=>demand(bank,i).exposure)),100)
})
test('November employment, policy and official links reflect the frozen edition',()=>{
 assert.equal(policy[0].date,'2026-12-29')
 assert.equal(policy[0].rate,2.75)
 assert.ok(policy.slice(1).every(r=>r.modelled))
 assert.equal(annual.length,3)
 assert.equal(quarterly.length,4)
 assert.deepEqual(employment.on.all,[8255500,8272300])
 // The ten provinces are rounded separately to the nearest 100 jobs.
 assert.equal(national.all[1],21123000)
 assert.equal(national.all[1]-21122900,100)
 for(const e of events){
  assert.ok(e.sources.length>=2)
  for(const name of e.sources)assert.ok(publicSources[name],name)
 }
 for(const [, [, ,url]] of Object.entries(publicSources)){
   const u=new URL(url)
   assert.equal(u.protocol,'https:')
   assert.ok(['www.osfi-bsif.gc.ca','www.bankofcanada.ca','www.pm.gc.ca','www150.statcan.gc.ca'].includes(u.host))
   if(u.host==='www.osfi-bsif.gc.ca')assert.ok(u.pathname.startsWith('/en/'))
 }
})
test('Every decision posts a sound income and capital bridge',()=>{
 for(const climate of ['classic','downturn']){
  const rows=simulate(mix,climate)
  for(const {bank:b} of rows.slice(0,-1))for(let i=0;i<6;i++)for(let j=0;j<3;j++){
   const {bank:n,statement:s,focus}=advance(b,i,j)
   close(s.net,s.interest+s.fees-s.overhead-s.provisions-s.tax)
   close(n.equity,b.equity+s.common-s.dividend-s.buyback)
   close(n.cet1,b.cet1+s.retained-s.deduction)
   close(n.roe,400*s.common/((b.equity+n.equity)/2))
   close(n.capital,n.cet1/n.rwa*100)
   close(n.profits,b.profits+s.net)
   close(sum(n.books),sum(b.books)*(1+s.organic)+s.volume+focus.volume)
   close(n.loans,b.loans*(1+s.organic)+s.volume+focus.volume)
   assert.ok(n.loans>sum(n.books))
   assert.ok(Number.isFinite(s.rate)&&n.books.every(q=>q>0))
  }
 }
})
test('A 50 bp rate shock prices the comparison without leaking into play',()=>{
 const b=opening()
 const cases=[-50,0,50].map(shift=>advance(b,3,1,'base',shift))
 close(cases[2].statement.nim-cases[0].statement.nim,4)
 assert.ok(cases[2].bank.net>cases[1].bank.net)
 assert.equal(advance(b,3,1).statement.rate,2.75)
 assert.throws(()=>advance(b,2,1,'actual',50))
 assert.throws(()=>advance(b,2,1,'base',Infinity))
 assert.ok(advance(b,3,1,'stress').bank.net<cases[0].bank.net)
})
test('Mortgage, supplier, AI and trust decisions carry forward',()=>{
 const play=(i,x)=>simulate(mix.map((v,j)=>i===j?[v[0],x]:v))
 assert.ok(play(2,0)[5].shock.loss>play(2,1)[5].shock.loss)
 assert.ok(play(0,1)[5].shock.loss<play(0,0)[5].shock.loss)
 assert.equal(play(3,0)[6].shock.cost,285)
 assert.equal(play(3,1)[6].shock.cost,37)
 assert.equal(play(3,2)[6].shock.cost,164)
 const b=play(2,1)[6].bank
 assert.ok(advance({...b,trust:80},2,1).shock.fees>advance({...b,trust:79},2,1).shock.fees)
})
test('The case supports full wins, missing the capital target and an early trust exit',()=>{
 const b=simulate(mix).at(-1).bank
 assert.deepEqual([verdict(b).win,verdict(b).passed,verdict(b).score],[true,5,902])
 assert.equal(verdict(simulate(mix,'downturn').at(-1).bank).win,true)
 assert.equal(verdict(simulate(mix.map(([i])=>[i,0])).at(-1).bank).win,false)
 assert.equal(simulate(repeat).at(-1).bank.stopped,'trust')
 assert.equal(verdict({...b,capital:12.4999}).win,false)
 assert.equal(verdict({...b,capital:12.5}).win,true)
 assert.equal(advance({...opening(),cet1:86000},1,0).bank.stopped,'capital')
 assert.throws(()=>advance(b,0,2))
 assert.equal(benchmark().length,9)
})
test('Board report, in-year checkpoint, comparison and briefing work throughout the run',()=>{
 for(let i=0;i<=8;i++){
  const s=createSession('classic',mix.slice(0,i))
  for(const id of ['help','model','about','rates','goals','menu','new','annual','quarterly','story','canada','sources','marketDetail','markets','metric','industry','history',...(i<8?['forecast','stress']:[]),...(i?['final','result','review']:[])]){
   const panel=viewFor(id,id==='industry'?'finance':id==='metric'?3:Math.max(0,i-1),s)
   assert.ok(panel.title,id)
   assert.doesNotMatch(panel.body,/undefined|NaN|Infinity|Q[1234] 202[45]|\\bClassic\\b/,id)
   if(id==='result'&&i===4)assert.match(panel.body,/FY2027 review/)
  }
  if(i){
   assert.ok(!memoFile(s).includes('<script'))
   assert.match(memoFile(s),/Canadian G-SIB · Simulated/)
   assert.match(boardReport(s),/Fictional Canadian G-SIB/)
  }
 }
 const s=createSession('classic',mix)
 assert.ok(bestRevision(s.bank).score>verdict(s.bank).score)
 assert.equal(stressComparison(s.rows).stress.profits,simulate(mix,'downturn').at(-1).bank.profits)
 assert.match(resilienceTable(s.rows),/Downturn/)
})
test('Separate storage, no corrupted moves and no duplicate close after restore',()=>{
 const db=new Map([['northern-ledger.game.v1','original']])
 const mem={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
 const s=createSession('downturn',mix.slice(0,7))
 s.action=1;s.area=1
 assert.ok(commit(s,mem));assert.equal(restore(mem).bank.t,8)
 assert.equal(commit(restore(mem),mem),false)
 assert.equal(db.get('northern-ledger.game.v1'),'original')
 assert.ok(restore(mem).lastBest>0)
 db.set(key,'{"plays":[[2,99]],"mode":"classic"}')
 assert.equal(restore(mem).bank.t,0)
 persist(s,undefined);assert.equal(s.persisted,false)
})
const {comparePlans,examplePlan}=await import('../src/experiment.js')
test('The public strategy note reproduces from the interactive case with no state changes',()=>{
 const frozen=JSON.stringify(examplePlan)
 const base=comparePlans(examplePlan,'classic',0,0),down=comparePlans(examplePlan,'downturn',0,0)
 assert.equal(Math.round(base.difference),972)
 assert.equal(Math.round(down.difference),974)
 assert.equal(verdict(down.a).passed,5)
 assert.equal(verdict(down.b).passed,3)
 for(const mode of ['classic','downturn'])for(const plan of [examplePlan,repeat])for(const t of plan.keys()){
  for(const choice of [0,1,2]){
   const r=comparePlans(plan,mode,t,choice)
   assert.equal(r.a.t,r.b.t)
   assert.equal(r.a.t,r.n)
   assert.notEqual(r.pick,r.other)
   close(r.bridge.reduce((v,row)=>v+row[1],0),r.difference)
   close(r.difference,r.a.profits-r.b.profits)
  }
 }
 assert.equal(JSON.stringify(examplePlan),frozen)
})
test('Renewal balances reconcile across rates and support the distribution example',()=>{
 for(const r of renewals)close(r.fixed+r.variable,r.total)
 assert.equal(renewals[0].over500,1.5*renewals[2].over500)
 close(renewals[0].total*renewals[0].over500/100,8.64)
 assert.equal(Math.max(...renewals.map(r=>r.monthly)),120)
})
