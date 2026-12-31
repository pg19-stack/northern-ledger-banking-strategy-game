import {isCase,campaignName,spend} from './edition.js'
import {briefing,briefPages,anchor,refs} from './brief.js'
import {experiment} from './experiment.js'
import {caseGuide} from './guide.js'
import {publicSources} from './sources.js'
import {events, markets, quarters, industries, sources} from './campaign.js'
import {demand, growth, employment, policy, verdict, targets, ended, clusters, share, national} from './economy.js'
import {actionButton as btn,iconButton as ib,icon,leaf,metrics,signed,goalLabel,goalValue,amount,cityArt,billions,money,jobs,pct,chip,link,pretty} from './presentation.js'
import {goalRows,timeline,boardReport} from './report.js'
import {detailLine,forecast,afterQuarter} from './finance.js'
import {orders} from './board.js'

const note=(glyph,title,copy)=>'<div class="how"><span>'+icon(glyph,22)+'</span><div><strong>'+title+'</strong><p>'+copy+'</p></div></div>'
const menuItem=(id,label,glyph,desc)=>`<button class="menu-item" data-act="${id}">${icon(glyph,22)}<span>${label}<small>${desc}</small></span>${icon('more',18)}</button>`
const box=(title,body,extra={})=>({title,body,...extra})
const back=btn('back','Back','','btn soft')
const close=btn('close','Return to game','','btn primary')
const frag=s=>campaignName(s.bank.mode)
const titles=['Loan book','Return on equity','CET1 capital ratio','Credit losses','Client trust']
function drawTrend(values,labels,label,format,highlight=-1){
 const max=Math.max(...values),min=Math.min(...values)
 const xy=values.map((v,i)=>[26+i*(486/Math.max(1,values.length-1)),max===min?63:94-64*(v-min)/(max-min)])
 return `<div class="trend"><svg viewBox="0 0 538 130" role="img" aria-label="${label}. ${values.map((v,i)=>labels[i]+' '+format(v)).join(', ')}"><path d="M25 30 H513 M25 62 H513 M25 94 H513" fill="none" stroke="#dde7df" stroke-dasharray="4 5"/>
 ${xy.length>1?`<path d="M${xy[0][0]} 101 L${xy.map(point=>point.join(' ')).join(' L')} V101Z" fill="#d3ece1" opacity=".75"/><polyline fill="none" stroke="#08755f" stroke-width="2.8" stroke-linejoin="round" points="${xy.map(p=>p.join(',')).join(' ')}"/>`:''}
 ${xy.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i===highlight?6:4}" fill="${i===highlight?'#a86015':'#076552'}" stroke="white" stroke-width="1.5"/><text x="${x}" y="${y-12}" font-size="13" text-anchor="middle" fill="#073e39" font-weight="700">${format(values[i])}</text><text x="${x}" y="121" font-size="13" text-anchor="middle" fill="#435c5d">${labels[i]}</text>`).join('')}</svg></div>`
}
export function viewFor(id,param,s){
 const b=s.bank,done=ended(b), t=done?b.t-1:b.t,m=markets[s.area]
 if(isCase){
   if(id==='experiment')return experiment(param,s,s.nestedExperiment)
   if(briefPages.includes(id))return briefing(id,param,s)
   const guide=caseGuide(id,t)
   if(guide)return guide
 }
 switch(id) {
  case 'help':return box('How to play',`
    <p>Lead a fictional Canadian bank from Q1 2024 to Q4 2025. Meet at least <b>four of five board targets</b>, including a <b>12.5% closing capital ratio</b>.</p>
    ${note('aim','Pick a market','Tap a city to invest this quarter’s $25M growth budget. Compare the new loans it brings with local risk. Repeated visits bring fewer new clients.')}
    ${note('tiles','Read the market','Switch to Sectors to see which industries employ people locally. A strong match with the quarter’s theme lifts new lending.')}
    ${note('forecast','Choose a bank-wide response','Pick one of three options. Forecast earnings or try a stress test without committing. The map selection and response both matter.')}
    ${note('calendar','End the quarter','See the results and adjust your strategy. Below 10.5% CET1 or 50 trust, the board intervenes early. At the end, download your board memo.')}
    <p class="fine">Use keys 1–3 to choose a response, F for the forecast, M for markets and ? for help. Escape closes a panel. Progress saves on this device when storage is available.</p>`,
    {kicker:'Northern Ledger',footer:btn('goals','View goals','trophy','btn soft')+close})
  case 'goals':return box('Board goals',`<p>Finish eight quarters with <b>at least four targets</b>, including closing CET1. ${b.t===0?'The scorecard shows your starting point.':'The scorecard shows your current position.'}</p>${goalRows(b)}
   <div class="insight">${icon('shieldCheck',21)}<span>Keep CET1 at or above ${isCase?11.5:10.5}% and trust at or above 50 every quarter to avoid an early exit.</span></div>
   ${isCase?'<p class="fine">These are game targets. The opening ROE and PCL measures cover FY2026. Trust starts at an assumed 76/100.</p>':''}
   <details><summary>How scoring works</summary><p>Each goal earns 150 points at its target. Better performance adds up to 50 more. A shortfall reduces the score. The five scores add to a maximum of 1,000. Capital is compulsory, even if the other four targets pass.</p><p>Loan growth is cumulative. ROE and losses are averages of quarterly annualized rates. CET1 and trust use closing values. Targets use unrounded numbers. An early exit scales points by quarters played divided by 16.</p></details>`,
   {kicker:frag(s)+' · '+(b.t===0?'Opening position':b.t+' of 8 quarters complete'),footer:btn('model','Model notes','book','btn soft')+btn('back','Done','','btn primary')})
  case 'menu':return box('Game menu',`<div class="menu-list">
    ${isCase?menuItem('annual','Bank briefing','news','Financial results, Canada and public sources'):''}
    ${isCase?menuItem('example','Worked example','bars','Test one change across eight quarters'):''}
    ${menuItem('help','How to play','book','Decisions, controls and the mandate')}
    ${menuItem('history','Quarter history','history',b.t+' quarters closed')}
    ${menuItem('goals','Board goals','trophy',b.t?verdict(b).passed+' of 5 targets currently met':'Your mandate and scoring rules')}
    ${menuItem('model','Financial model','receipt','Income, risk and capital assumptions')}
    ${menuItem('about','About & data sources','info','Canadian economic data and credits')}
    ${menuItem('sound',s.sound?'Turn sound off':'Turn sound on',s.sound?'sound':'mute','Audio cues for choices and results')}
    ${menuItem('new',done?'Play again':'New campaign','restart',campaignName('classic')+' or Downturn')}
    ${menuItem('edition',isCase?'Play the original game':'Play the G-SIB game','layers',isCase?'Fictional bank · 2024–25 · Separate save':'Bank strategy · FY2027–28 · Separate save')}
   </div><p class="fine">${s.persisted?'Progress saves in this browser.':'Storage unavailable. Keep this tab open to continue.'} ${s.lastBest?'Best in '+frag(s)+' mode · '+s.lastBest+' / 1,000.':''}</p>`,{kicker:'Northern Ledger · '+frag(s)})
  case 'history':return box('Quarter history',b.t?`<p>Review any closed quarter to see the decision, the alternatives and the financial statements.</p>${timeline(s.rows)}`:`<p>Your first quarter is open. As you make decisions, your results and alternatives will appear here.</p>`,{kicker:frag(s)+' · '+b.t+' of 8 complete',footer:done?btn('final','Board report','report','btn primary'):close})
  case 'new':return box('Choose a campaign',`<p>${!done&&b.t?'Starting over replaces your current run. ':''}Each scenario lasts eight quarters. ${isCase?'The two paths share a hypothetical rate scenario.':'Both use the historical policy rate.'}</p>
   <div class="menu-list">${menuItem('classic',campaignName('classic'),'map',isCase?'Start at a fictional Canadian bank’s FY2026 close and make eight strategic decisions.':'Navigate the 2024–25 rate cycle with standard credit conditions.')}${menuItem('downturn','Downturn','activity','A hypothetical recession adds credit losses, slows lending and compresses margins.')}</div>`,{kicker:'New game',footer:back})
  case 'retry':return box('Replay from '+quarters[param]+'?',`<p>Return to the start of that quarter with your earlier decisions intact. This replaces the decisions from ${quarters[param]} onward. Your best score stays saved.</p>`,{kicker:'Revisit a decision',footer:back+btn('resumeFrom','Replay quarter','restart','btn primary','data-i="'+param+'"')})
  case 'restartClassic':
  case 'restartDownturn':return box('Start a new run?',`<p>Your current game will be replaced. The new campaign begins in ${quarters[0]} in ${campaignName(id==='restartClassic'?'classic':'downturn')} mode. Your saved best scores remain.</p>`,{footer:back+btn(id==='restartClassic'?'startClassic':'startDownturn','Start new game','restart','btn primary')})
  case 'metric':{
    const j=Number(param),g=targets(b)[j],d=metrics[j],v=b[d.key]
    return box(isCase?d.title:titles[j],`<div class="metric-lead">${icon(d.icon,28)}<b>${d.fmt(v)}</b>${b.t?chip('Q'+((b.t-1)%4+1)+' close'):chip('Opening')}</div><p>${d.explain}</p>
    ${isCase&&j<4?'<button class="link" data-act="annual" data-i="'+[7,3,4,5][j]+'">Compare baseline periods '+icon('more',16)+'</button>':''}
      ${b.t?drawTrend(s.rows.map(r=>r.bank[d.key]),['Start',...quarters.map(q=>q.slice(0,2))],d.title,x=>d.key==='loans'?billions(x,1):d.key==='trust'?x:d.key==='loss'?Math.round(x):pct(x,1),b.t):''}
      <div class="ledger">${detailLine(g.name,goalValue(g),true)}${detailLine('Board target',goalLabel(g))}</div>
      ${j===2?'<p class="fine">The closing ratio is a mandatory goal. These thresholds are fictional game rules, not regulatory requirements.</p>':''}
      ${j===1||j===3?'<p class="fine">The top bar shows the most recent quarter. The board uses a simple average across all quarters played.</p>':''}`,
      {kicker:'Bank performance',footer:btn('model','Model notes','receipt','btn soft')+close})
  }
  case 'rates':{
    const values=policy.slice(1,t+2).map(q=>q.rate),now=values.at(-1)
    const shift=Math.round((now-policy[t].rate)*100)
    return box('Bank of Canada rate',`<div class="metric-lead">${icon('landmark',28)}<b>${pct(now,2)}</b>${chip(shift===0?'Unchanged':signed(shift,0)+' bps','amber')}</div>
      <p>The overnight rate sets the backdrop for loans and deposits. In this model, asset yields fall faster than funding costs as the policy rate declines.</p>
      ${drawTrend([policy[0].rate,...values],['Start',...quarters.map(q=>q.slice(0,2))],'Historical policy rate',v=>pct(v,2),t+1)}
      <div class="ledger">${detailLine('Last observation',policy[t+1].date)}${detailLine('Change since 2023',signed((now-5)*100,0)+' bps')}${detailLine('Modelled margin pressure',((5-now)*4.4).toFixed(1)+' bps',true)}</div>
      <p class="fine">Each scenario reveals the rate at quarter end so you can plan. ${link(sources.policy,'Bank of Canada series V39079')}.</p>`,{kicker:'Historical input · '+quarters[t]})
  }
  case 'markets':{
    if(done)return viewFor('final',null,s)
    return box('Choose a focus market',`<p>Direct your $${spend}M regional budget. A local campaign adds new loans this quarter. The national response applies to the entire bank.</p>
       <div class="market-table">${markets.map((r,i)=>{
         const d=demand(b,i)
         return `<button class="market-row" data-act="chooseMarket" data-i="${i}" aria-pressed="${i===s.area}">${cityArt(i)}
         <span class="market-title"><b>${r.city}</b><small>${r.short}</small></span>
         <span><b>${money(d.volume)}</b><small>New loans</small></span><span><b>${d.risk} bps</b><small>Local risk</small></span>
         <span class="pick-check">${icon(i===s.area?'good':'dot',18)}</span></button>`
        }).join('')}</div><p class="fine">Loan estimates reflect industry fit, employment growth, client trust and recent campaigns. Select a city to change your focus.</p>`,{kicker:quarters[t]+' · Regional investment',footer:btn('marketDetail','Selected market details','map','btn soft')+btn('close','Done','','btn primary')})
  }
  case 'marketDetail':{
    if(done)return viewFor('final',null,s)
    const z=demand(b,s.area), ev=events[t]
    return box(m.name,`<div class="market-profile">${cityArt(s.area)}<p>${m.note}</p></div>
      <div class="ledger">
        ${detailLine('Existing loans',billions(b.books[s.area],2)+' · '+pct(z.exposure))}
        ${detailLine('Base annual credit risk',z.risk+' bps')}
        ${detailLine('Risk weight on new loans',pct(z.weight*100,0))}
        ${detailLine(isCase?'Jobs · Nov 2026 vs Nov 2025':'2023 employment growth',signed(z.jobs)+'%')}
        ${detailLine('Industry fit vs. Canada',z.fit.toFixed(2)+'×')}
        ${detailLine('Recent focus visits',z.visits+' of 3')}
        ${detailLine('New lending from $'+spend+'M campaign',money(z.volume),true)}
      </div>
      <p><b>${ev.hot}</b> represent ${pct(z.focus*100)} of jobs here. The local mix ${z.fit>=1?'lifts':'reduces'} demand relative to the national baseline.</p>
      <p class="fine">Each visit in the prior three quarters cuts campaign volume by 20.5% of the original estimate. Two or more prior visits also cost two trust points this quarter.</p>${isCase?anchor(s.area):''}`,
      {kicker:m.city+' · Regional investment',footer:btn('markets','Switch market','location','btn soft')+close})
  }
  case 'industry':{
   const key=param, emp=employment[m.id][key], fit=events[t].sectors.includes(key)
   return box(industries[key][1],`<div class="metric-lead"><b>${jobs(emp[1])} jobs</b>${chip(signed(growth(emp))+'% vs '+(isCase?'Nov 2025':'2022'),growth(emp)>=0?'green':'red')}</div>
     <p>${fit?'This industry contributes to your market fit this quarter.':'This industry does not drive campaign demand this quarter.'} Compare regional shares below.</p>
     <div class="ledger">${markets.map(r=>detailLine(r.short,pct(100*share(employment[r.id],[key])),r.id===m.id)).join('')}${detailLine('All ten provinces',pct(100*share(national,[key])))}</div>
     <p class="fine"> ${isCase?'November 2026 employment, ages 15 and over, unadjusted for seasonality. The B.C. sample excludes the territories. '+link(publicSources.jobs[2],'Statistics Canada · 14-10-0022-01'):'2023 annual employment, ages 15 and up. '+link(sources.jobs,'Statistics Canada table 14-10-0023-01')}.</p>`,{kicker:m.short+' · Industry detail',footer:btn('markets','Switch market','location','btn soft')+btn('close','Done','','btn primary')})
  }
  case 'model':return box('Inside the model',`<p>All bank figures are invented for this game. The simplified model uses Canadian dollars. A basis point (bp) is 0.01 percentage points.</p>
    ${note('aim','Markets and growth','Each quarter, $25M goes to one market. New lending depends on employment growth, local industries, trust and repeat visits. Your response adds to or reduces lending across all six markets.')}
    ${note('cash','Funding and earnings','Net interest income is average loans × annual margin ÷ 4. Each one-point fall in the policy rate takes 4.4 bps off the model’s margin. Deposits below 86.5% of loans add funding pressure.')}
    ${note('activity','Credit risk','Provisions equal average loans × annualized loss rate ÷ 4. Market mix, concentration, past choices and closing developments affect the rate. A Downturn campaign adds up to 10 bps.')}
    ${note('shield','Capital','Fees add to interest income. Costs, provisions and 26% tax on positive pre-tax income reduce it. The bank normally pays out 62% of positive net income. Remaining earnings build common equity, less capital deductions.')}
    <details><summary>Exact scoring formula</summary><p>For each goal, take 150 plus 50 times the favourable distance from its target divided by a scale. Clamp to 0–200 and round. Scales are 4 percentage points for growth, 1.5 for ROE, 0.65 for CET1, 8 bps for losses and 12 for trust. Lower losses are favourable.</p><p>The win condition is separate from the points score. Meeting CET1 and three other targets is mandatory. An early intervention multiplies total points by the number of closed quarters divided by 16.</p></details>
    <p class="fine">This is a teaching model. It omits full asset-liability management, liquidity rules and regulatory adjustments. Its thresholds are fictional.</p>`,{footer:btn('about','Data sources','book','btn soft')+btn('back','Done','','btn primary')})
  case 'about':return box('Northern Ledger',`<p>A Canadian banking strategy game. Decide where to grow, how to fund it and when to protect clients or capital.</p>
    <p class="fine">An independent project. The bank, figures, scenarios and board targets are fictional. This is not advice or a forecast. No financial institution sponsored this game.</p>
    <h3>Historical inputs</h3><ul class="sources">
     <li>${link(sources.policy,'Bank of Canada · V39079')}<br>Last business-day overnight rate, December 2023 through December 2025.</li>
     <li>${link(sources.jobs,'Statistics Canada · 14-10-0023-01')}<br>Labour Force Survey, 2022–23 annual employment, total gender, ages 15 and over. Adapted into nine industries and six markets across ten provinces. Rounding affects totals. Territories are outside this dataset.</li>
     <li>${link(sources.map,'Natural Earth')}<br>Public domain geography guided the illustrated map. City and border positions are approximate.</li>
    </ul>
    <p class="fine">Original art created with ImageGen. Sector view inspired by ${link('https://karpathy.ai/jobs/','Andrej Karpathy’s US Job Market Visualizer')}. Typography by DM Sans and Newsreader. Icons by Lucide. Treemap layout by D3.</p>
    <p class="fine">Game progress and sound preferences stay in this browser. No personal or banking information is needed.</p>`,{kicker:'About this game',footer:btn('model','Financial model','receipt','btn soft')+close})
  case 'forecast':return forecast(s,false)
  case 'stress':return forecast(s,true)
  case 'result':return afterQuarter(s,b.t-1)
  case 'review':return afterQuarter(s,Number(param),true)
  case 'final':return box('Board report',boardReport(s),{cls:'roomy final-report',kicker:isCase?'G-SIB · Simulated results':'Northern Ledger · End of campaign',footer:btn('history','Review decisions','history','btn soft')+btn('new','Play again','restart','btn primary')})
  default:throw Error('Unknown panel '+id)
 }
}
