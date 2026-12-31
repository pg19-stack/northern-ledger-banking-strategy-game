import {baseline as fy,domestic} from './record.js'
import {markets} from './campaign.js'
import {spend} from './edition.js'
import observations from './observations.json' with {type:'json'}

// The first rate was observed. All later rates are case assumptions.
export const caseRates=[observations.latest,...[2.75,3,3,2.75,2.75,2.5,2.5,2.75].map(rate=>({rate,modelled:true}))]
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const limit=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
export function caseOpening(mode){
 return {mode,t:0,plays:[],books:markets.map(m=>m.loans),loans:fy.loans,deposits:fy.deposits,
   equity:fy.equity,cet1:fy.cet1,rwa:fy.rwa,capital:fy.capital,roe:fy.roe,loss:fy.loss,trust:76,net:0,
   avgRoe:fy.roe,avgLoss:fy.loss,lowCapital:fy.capital,profits:0,dividends:0,buybacks:0,expansion:0,
   carry:{fees:0,nim:0,loss:0,overhead:0},stopped:false}
}
export function development(b,o,cluster){
 const p=b.plays
 switch(b.t){
  case 0:return [
   {loss:2.6,trust:-1,note:'Most borrowers took the offer. Higher arrears still added 2.6 bps to the loan provision rate.'},
   {loss:-1.6,trust:1,note:'Early outreach reached more strained borrowers. Arrears fell, cutting another 1.6 bps from provisions.'},
   {deposits:-5800,trust:-1,note:'Switching borrowers withdrew another $5.8B in deposits. Fewer missed payments on the remaining book cushioned losses.',loss:-.7}
  ][o]
  case 1:return [
   {deposits:4900,note:'Clients moved another $4.9B into term accounts before the offer expired.'},
   {deposits:5200,fees:17,trust:1,note:'The employer added supplier payments. That brought in another $5.2B in balances and $17M of fees.'},
   {deposits:-8100,note:'A competitor picked up a second group of savers. Another $8.1B left the bank.'}
  ][o]
  case 2:return o===0?
   {volume:5200,rwa:3400,loss:2.4,note:'Suppliers drew more of their facilities than expected. The extra $5.2B of credit will still be exposed if an order slips.'}:
   o===1?{volume:1300,rwa:400,note:'Verified orders supported $1.3B of additional advances. Other applications remain on hold.'}:
   {trust:-1,fees:-25,note:'A key supplier took its payments elsewhere, costing another trust point and $25M in fees.'}
  case 3:return o===2?
   {trust:-2,deposits:-2600,note:'Longer queues at nearby branches cost two more trust points and $2.6B of deposits.'}:
   o===1?{deposits:2900,trust:1,note:'A review desk cleared a backlog without dropping identity checks. Deposits rose another $2.9B.'}:
   {deposits:7100,trust:1,note:'Instant decisions attracted $7.1B more operating balances. The first wave of accounts is still awaiting spot checks.'}
  case 4:{
   const spill=Math.round(([10,3,0][p[2][1]]+3)*cluster.exportIndex*[1,.5,.25][o]*10)/10
   const relief=p[0][1]===1?1.4:0
   return {loss:spill-relief,note:`Shipment delays and your supplier limits added ${spill.toFixed(1)} bps to the loan provision rate.`+(relief?' Earlier mortgage relief offset 1.4 bps.':'')}
  }
  case 5:return [
    {cost:285,trust:-5,note:'The automated queue missed unusual accounts. The new wave cost $285M and five more trust points.'},
    {cost:37,trust:2,note:'Human reviewers had kept a verification trail. Extra claims cost $37M, and trust rose two points.'},
    {cost:164,trust:-3,note:'Fewer branches slowed difficult cases. Additional claims cost $164M and another three trust points.'}
  ][p[3][1]]
  case 6:return b.trust>=80?
   {fees:107,deposits:-3000,note:'Trust of 80 or better kept clients in-house as savings moved into investments. That shift added $107M in fees.'}:
   {fees:-58,deposits:-10400,note:'With trust below 80, departing investors took $10.4B in deposits and $58M in fees elsewhere.'}
  default:return [
   {loss:3.2,rwa:4800,note:'Borrowers drew riskier lines first. The mix added $4.8B in risk-weighted assets and 3.2 bps in provisions.'},
   {rwa:1900,note:'Existing clients drew on commitments. Risk-weighted assets grew another $1.9B as the bank completed the buyback.'},
   {volume:-1800,loss:-1,note:'A final credit review removed $1.8B of marginal exposure and reduced provisions by one basis point.'}
  ][o]
 }
}
const basemix=sum(markets.map(m=>m.loans*m.risk))/domestic
// Scenario layer on the baseline anchor. All flows are CAD millions per quarter.
export function caseAdvance(bank,area,action,kind,focus,cluster,e,rateShift=0){
 const {t,carry:prior}=bank
 const shock=kind==='actual'?development(bank,action,cluster):{}
 const downside=kind==='stress'
 const recessionBps=bank.mode==='downturn'?[1,2,3,4,8,7,4,2][t]:0
 const organic=[.009,.010,.008,.012,.006,.009,.010,.011][t]+(bank.trust-76)*.00018-recessionBps*.00035
 const volume=(e.volume||0)+(shock.volume||0)-(downside?6200:0)
 // The six regions are a separate Canadian loans-and-acceptances book. Group net loans
 // grow at the same organic rate. New Canadian originations affect both totals once.
 const current=sum(bank.books)
 const books=bank.books.map((v,i)=>v*(1+organic+volume/current)+(i===area?focus.volume:0))
 const loans=bank.loans*(1+organic)+volume+focus.volume
 const meanLoans=(bank.loans+loans)/2
 const deposits=bank.deposits*1.013+focus.volume*.53+(e.deposits||0)+(shock.deposits||0)+(bank.trust-76)*340-(downside?21500:0)
 const fundingDrag=limit((loans/deposits-fy.loans/fy.deposits)*72,-4.5,15)
 const rate=caseRates[t+1].rate+rateShift/100
 const compression=(caseRates[0].rate-rate)*4
 const nim=10000*fy.nii/fy.earning+1.7-compression+prior.nim+(e.nim||0)-fundingDrag-(downside?6:0)-recessionBps*.30
 const averageAssets=fy.earning+(meanLoans-fy.loans)+fy.earning*(.033+.004*t)
 const interest=averageAssets*nim/40000
 const fees=fy.nonInterest/4*(1.033+.013*t)+prior.fees+(e.fees||0)+(shock.fees||0)+(bank.trust-76)*7.5-recessionBps*14
 const overhead=fy.overhead/4*(1.039+.010*t)+prior.overhead+(e.cost||0)+(shock.cost||0)+spend
 const total=sum(books),localLoss=sum(books.map((v,i)=>v*markets[i].risk))/total
 const concentration=sum(books.map((v,i)=>Math.max(0,(v/total-markets[i].loans/domestic)*100-.85)*3.3))
 const origination=(focus.risk-35)*focus.volume/22500
 const loss=Math.max(8,fy.loss-2+localLoss-basemix+origination+concentration+prior.loss+(e.loss||0)+[0,-1,-1,-2,1,0,-1,-2][t]+(shock.loss||0)+(downside?18:0)+recessionBps)
 const provisions=meanLoans*loss/40000
 const preTax=interest+fees-overhead-provisions
 const tax=Math.max(0,preTax*.22),net=preTax-tax
 const nonCommon=(fy.net-fy.commonIncome)/4,common=net-nonCommon
 const dividend=Math.max(0,common*.43)
 const buyback=e.buyback??Math.max(0,common*.275)
 const deduction=e.deduction||0
 const retained=common-dividend-buyback
 const equity=bank.equity+retained,cet1=bank.cet1+retained-deduction
 const carry={fees:prior.fees+(e.tailFees||0),nim:prior.nim*.78+(e.tailNim||0),loss:prior.loss*.75+(e.tailLoss||0),overhead:prior.overhead+(e.overhead||0)}
 const rwa=bank.rwa+(loans-bank.loans-focus.volume)*.53+focus.volume*focus.weight+3850+(e.rwa||0)+(shock.rwa||0)
 const roe=400*common/((bank.equity+equity)/2),capital=100*cet1/rwa
 const trust=limit(bank.trust+(e.trust||0)+(shock.trust||0)-(focus.visits>=2?2:0)-(downside?2:0),0,100)
 const stopped=capital<11.5?'capital':trust<50?'trust':false
 const next={mode:bank.mode,t:t+1,plays:[...bank.plays,[area,action]],books,loans,deposits,equity,cet1,rwa,capital,roe,loss,net,trust,carry,stopped,
   avgRoe:(bank.avgRoe*t+roe)/(t+1),avgLoss:(bank.avgLoss*t+loss)/(t+1),
   lowCapital:Math.min(capital,bank.lowCapital),expansion:100*(loans/fy.loans-1),
   profits:bank.profits+net,dividends:bank.dividends+dividend,buybacks:bank.buybacks+buyback}
 return {bank:next,focus,shock,statement:{meanLoans,averageAssets,interest,fees,overhead,provisions,preTax,tax,net,nonCommon,common,dividend,buyback,deduction,retained,nim,fundingDrag,rate,localLoss,origination,concentration,organic,volume,recessionBps,compression}}
}
