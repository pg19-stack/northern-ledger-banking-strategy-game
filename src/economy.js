import history from './history.json' with {type:'json'}
import {markets, industries, events} from './campaign.js'

import {isCase} from './edition.js'
import {caseRates,caseOpening,caseAdvance} from './bank-model.js'
import observations from './observations.json' with {type:'json'}

export const employment=isCase?observations.employment:history.employment
export const policy=isCase?caseRates:history.policy
export const sum = a=>a.reduce((x,y)=>x+y,0)
export const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))
export const growth=([then,now]) => 100*(now/then-1)
export const share=(obs,keys)=>sum(keys.map(k=>obs[k][1]))/obs.all[1]
export const national=Object.fromEntries(['all',...Object.keys(industries)].map(k=>[k,[0,1].map(y=>sum(markets.map(m=>employment[m.id][k][y])))]))

// Structural differences are fixed at the historical starting snapshot. No live feeds.
export const clusters=events.map(event=>markets.map(m=>{
  const data=employment[m.id]
  const focus=share(data,event.sectors)
  return {
    focus, fit:clamp(focus/share(national,event.sectors),.55,1.7),
    jobs:growth(data.all),
    exportIndex:share(data,['industry','transport','resources'])/share(national,['industry','transport','resources'])
  }
}))
export const demand = (bank,i) => {
  const {t}=bank, m=markets[i], cluster=clusters[t][i]
  const visits=bank.plays.slice(-3).filter(([area])=>area===i).length
  const fatigue=1-.205*visits
  const participation=clamp(1+(bank.trust-76)*.006,.78,1.16)
  const fitBonus=(cluster.fit-1)*.65
  const growthBonus=isCase?clamp(cluster.jobs*.08,-.22,.22):(cluster.jobs-3)*.14
  const volume=m.attraction*(1+fitBonus+growthBonus)*fatigue*participation
  return { ...cluster, visits, fatigue, fitBonus, growthBonus, participation, volume,
    exposure:100*bank.books[i]/sum(bank.books), risk:m.risk, weight:m.weight }
}
export function opening(mode='classic'){
  if(isCase)return caseOpening(mode)
  return {mode,t:0,plays:[],books:markets.map(m=>m.loans),loans:80000,deposits:70400,
    equity:6164,rwa:46000,capital:13.4,trust:76,roe:13.8,loss:35,net:213,
    avgRoe:13.8,avgLoss:35,lowCapital:13.4,profits:0,dividends:0,expansion:0,
    carry:{rwa:0,fees:0,nim:0,loss:0,overhead:0},stress:null,stopped:false}
}
const RWA_FLOOR=46000-sum(markets.map(m=>m.weight*m.loans))
const recession = [0,1,2,4,10,8,5,3]
const baseCycle=[2,0,-2,-1,5,2,-1,-3]
const volumeCycle=[.0035,.004,.005,.006,.0015,.003,.004,.0055]
export const baseBudget = isCase?100:25
export const capitalFloor=isCase?11.5:10.5

// These closing adjustments are fixed. Comparing a response never rerolls a shock.
export function closingEvent(bank,market,option){
  const {plays:p,t}=bank
  switch(t){
    case 0: return option===1 ?
      {loss:-2,trust:1,note:'Payment relief contained arrears. Credit costs fell an extra 2 bps.'} :
      {loss:4,trust:-1,note:'Arrears added 4 bps to credit costs and cost one trust point.'}
    case 1: return option===0 ?
      {deposits:450,note:'Locked rates won a further $450M of deposits.'} :
      {deposits:option===1?-400:-1000,note:option===1?'Bundled accounts limited further withdrawals to $400M.':'Another $1B of funding moved to the competing offer.'}
    case 2: return option===0 ?
      {volume:380,rwa:260,loss:3,note:'Extra drawdowns added $380M to loans and 3 bps to provisions.'} :
      {volume:120,rwa:100,note:'Controlled limits capped additional draws at $120M.'}
    case 3: return option===2 ?
      {trust:-2,deposits:-300,note:'Longer queues cost another two trust points and $300M in deposits.'} :
      {deposits:550,trust:1,note:'Faster service won another $550M in deposits and one trust point.'}
    case 4:{
      const trade = p[2][1]===0 ? 12 : p[2][1]===1 ? 4 : 0
      const stress=Math.round((trade+3)*clusters[t][market].exportIndex*(option===1?.48:option===2?.28:1))
      const help = p[0][1]===1 ? 2 : 0
      return {loss:stress-help,note:'Earlier business limits and today’s export mix added '+stress+' bps to credit costs.'+(help?' The mortgage relief program offset 2 bps.':'')}
    }
    case 5: return [
        {cost:42,trust:-5,note:'Instant signup left a verification gap. Extra claims cost $42M and five trust points.'},
        {cost:4,trust:2,note:'Secure onboarding held additional costs to $4M. Customers rewarded it with two trust points.'},
        {cost:21,trust:-3,note:'Fewer branches slowed resolution. Claims added $21M of costs and reduced trust by three points.'}
      ][p[3][1]]
    case 6: return bank.trust>=80 ?
      {fees:13,deposits:-240,note:'High trust kept investment transfers in-house, adding $13M in fees despite a $240M deposit outflow.'} :
      {deposits:-900,fees:-6,note:'Trust below 80 let $900M of deposits move elsewhere, costing $6M in fees.'}
    default:return [
      {loss:5,rwa:460,note:'The commercial mix added $460M of risk-weighted assets and 5 bps of provision costs.'},
      {rwa:70,note:'Selecting prime loans limited the extra risk-weighted assets to $70M.'},
      {note:'Passing on the acquisition kept those additional risks off your balance sheet.'}
    ][option]
  }
}
export function advance(bank,area,action,kind='actual',rateShift=0){
  const {t}=bank
  if(!Number.isInteger(t)||t<0||t>=8||bank.stopped) throw Error('This campaign has ended.')
  if(!Number.isInteger(area)||!markets[area]||!Number.isInteger(action)||!events[t].options[action]) throw Error('Invalid decision')
  if(!['actual','base','stress'].includes(kind)) throw Error('Invalid outlook')
  const proposal=events[t].options[action], focus=demand(bank,area)
  const e=proposal.effect
  if(!Number.isFinite(rateShift)||Math.abs(rateShift)>100||kind==='actual'&&rateShift!==0)throw Error('Invalid rate sensitivity')
  if(isCase)return caseAdvance(bank,area,action,kind,focus,clusters[t][area],e,rateShift)
  const shock=kind==='actual'?closingEvent(bank,area,action):{}
  const downside=kind==='stress'
  const recessionBps=bank.mode==='downturn'?recession[t]:0
  const prior=bank.carry
  const organic=volumeCycle[t]+(bank.trust-76)*.00019-recessionBps*.00030
  const volume=(e.volume||0)+(shock.volume||0)-(downside?450:0)
  const books=bank.books.map((v,i)=>v*(1+organic+volume/bank.loans)+(i===area?focus.volume:0))
  const loans=sum(books)
  const meanLoans=(bank.loans+loans)/2
  const deposits=bank.deposits*1.009+focus.volume*.49+(e.deposits||0)+(shock.deposits||0)+(bank.trust-76)*21-(downside?1200:0)
  const fundingDrag=clamp((.865-deposits/loans)*154,-5,32)
  const compression=(policy[0].rate-policy[t+1].rate)*4.4
  const nim=245-compression+prior.nim+(e.nim||0)-fundingDrag-(downside?6:0)-recessionBps*.45
  const grossYield=policy[t+1].rate+2.24
  const costOfFunds=grossYield-nim/100
  const interest=meanLoans*nim/40000
  const fees=198*(meanLoans/80000)+prior.fees+(e.fees||0)+(shock.fees||0)+(bank.trust-76)*.42
  const overhead=308*(1+.007*t)+prior.overhead+(e.cost||0)+(shock.cost||0)+baseBudget
  const localLoss=sum(books.map((v,i)=>v*markets[i].risk))/loans
  const concentration=sum(books.map((v,i)=>Math.max(0,(v/loans-markets[i].loans/80000)*100-1.5)*2.8))
  const origination=(focus.risk-35)*focus.volume/3400
  const loss=Math.max(9,localLoss+origination+concentration+prior.loss+(e.loss||0)+baseCycle[t]+(shock.loss||0)+(downside?20:0)+recessionBps)
  const provisions=meanLoans*loss/40000
  const preTax=interest+fees-overhead-provisions
  const tax=Math.max(0,preTax*.26)
  const net=preTax-tax
  const dividend=e.retain?0:Math.max(0,net*.62)
  const deduction=e.deduction||0
  const equity=bank.equity+net-dividend-deduction
  const carry={rwa:prior.rwa+(e.rwa||0)+(shock.rwa||0),fees:prior.fees+(e.tailFees||0),nim:prior.nim*.79+(e.tailNim||0),loss:prior.loss*.81+(e.tailLoss||0),overhead:prior.overhead+(e.overhead||0)}
  const rwa=RWA_FLOOR+sum(books.map((v,i)=>v*markets[i].weight))+carry.rwa
  const roe=400*net/((bank.equity+equity)/2)
  const trust=clamp(bank.trust+(e.trust||0)+(shock.trust||0)-(focus.visits>=2?2:0)-(downside?2:0),0,100)
  const capital=100*equity/rwa
  const stopped=capital<capitalFloor?'capital':trust<50?'trust':false
  const next={mode:bank.mode,t:t+1,plays:[...bank.plays,[area,action]],books,loans,deposits,equity,rwa,capital,roe,loss,net,trust,carry,stopped,
    avgRoe:(bank.avgRoe*t+roe)/(t+1),avgLoss:(bank.avgLoss*t+loss)/(t+1),
    lowCapital:Math.min(capital,bank.lowCapital),expansion:100*(loans/80000-1),
    profits:bank.profits+net,dividends:bank.dividends+dividend}
  return {bank:next,focus,shock,statement:{meanLoans,interest,fees,overhead,provisions,preTax,tax,net,dividend,deduction,
    nim,fundingDrag,grossYield,costOfFunds,localLoss,origination,concentration,organic,volume,recessionBps,compression}}
}
export const ended=b=>!!b.stopped||b.t===8
export function simulate(plays,mode='classic'){
  if(!Array.isArray(plays)||plays.length>8||!['classic','downturn'].includes(mode)) throw Error('Invalid campaign')
  const rows=[{bank:opening(mode)}]
  for(const pair of plays){
    if(!Array.isArray(pair)||pair.length!==2) throw Error('Invalid move')
    rows.push(advance(rows.at(-1).bank,pair[0],pair[1]))
  }
  return rows
}
export function targets(b){
  // Each objective earns up to 200 points. A value at the hurdle scores 150.
  return [
    {key:'loans',name:'Loan growth',actual:b.expansion,goal:14,span:4,unit:'%',precision:1},
    {key:'roe',name:'Average ROE',actual:b.avgRoe,goal:isCase?17:13.25,span:1.5,unit:'%',precision:2},
    {key:'capital',name:'Closing CET1',actual:b.capital,goal:12.5,span:.65,unit:'%',precision:2},
    {key:'loss',name:'Average credit losses',actual:b.avgLoss,goal:isCase?38:39,span:8,unit:' bps',precision:1,low:true},
    {key:'trust',name:'Client trust',actual:b.trust,goal:80,span:12,unit:'/100',precision:0}
  ].map(g=>{
    const distance=(g.actual-g.goal)*(g.low?-1:1)
    return {...g,ok:distance>=-1e-9,score:Math.round(clamp(150+50*distance/g.span,0,200))}
  })
}
export function verdict(b){
  const goals=targets(b), passed=goals.filter(x=>x.ok).length
  const win=!b.stopped && b.t===8 && passed>=4 && goals[2].ok
  const score=b.stopped ? Math.floor(sum(goals.map(g=>g.score))*b.t/16) : sum(goals.map(g=>g.score))
  const title=b.stopped?'Board intervention':b.t<8?'Mandate in progress':passed===5?'All five targets met':win?'Mandate achieved':'Mandate missed'
  return {goals,passed,win,score,title}
}
export function benchmark(mode='classic'){
  // Alternate the two largest starting books, always choosing moderate responses.
  return simulate([[3,1],[4,1],[3,1],[4,1],[3,1],[4,1],[3,1],[4,1]],mode)
}
