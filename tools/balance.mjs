process.env.LEDGER_EDITION??='bank'
const {opening,advance,verdict,ended,benchmark,demand}=await import('../src/economy.js')
console.log('Edition',process.env.LEDGER_EDITION)
const cases=Number(process.argv[2]||25000)
let seed=18791
const rand=n=>Math.floor(n*((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296))
function values(bank){
 return [...verdict(bank).goals.map(g=>g.actual.toFixed(2)),verdict(bank).score,verdict(bank).passed].join(' / ')
}
for(const mode of ['classic','downturn']){
 const dist=[0,0,0,0,0,0], stats=[0,0,0,0,0], spread=[], gsum=[0,0,0,0,0]
 let wins=0,losses=0,best=0,plan
 for(let n=0;n<cases;n++){
  let bank=opening(mode)
  while(!ended(bank))bank=advance(bank,rand(6),rand(3)).bank
  const v=verdict(bank)
  if(v.win)wins++
  if(bank.stopped)losses++
  if(v.win&&v.score>best){best=v.score;plan=bank.plays}
  dist[v.passed]++; spread.push(v.score)
  for(let j=0;j<5;j++){
    gsum[j]+=v.goals[j].actual
    if(v.goals[j].ok)stats[j]++
  }
 }
 const pct=n=>(100*n/cases).toFixed(1)
 console.log(mode,'wins %',pct(wins),'fail early %',pct(losses),'met 0..5',dist.map(pct),'goal rates',stats.map(pct),'means',gsum.map(n=>(n/cases).toFixed(2)))
 console.log('best',best,JSON.stringify(plan))
 console.log('benchmark',values(benchmark(mode).at(-1).bank))
 for(const strategy of [0,1,2]){
   let b=opening(mode)
   while(!ended(b)){
     let i=[3,1,4,0,2,5].map(i=>[i,demand(b,i).volume]).sort((a,b)=>b[1]-a[1])[0][0]
     b=advance(b,i,strategy).bank
   }
   console.log(['growth','balanced','defend'][strategy],values(b), b.stopped)
 }
}
