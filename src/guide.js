import {disclosure,refs,ratePath} from './brief.js'
import {snapshot} from './record.js'
import {quarters} from './campaign.js'
import {icon,actionButton as btn,link} from './presentation.js'

const entry=(glyph,title,body)=>`<div class="how"><span>${icon(glyph,22)}</span><div><strong>${title}</strong><p>${body}</p></div></div>`
const back=btn('back','Back','','btn primary')
export const caseGuide=(id,t)=>{
 if(id==='rates')return {title:'Policy rate',kicker:'Assumption · '+quarters[t],body:ratePath(t),footer:btn('canada','Canada briefing','news','btn soft')+back}
 if(id==='help')return {title:'How to play',kicker:'Canadian G-SIB · FY2027–28',footer:btn('goals','View goals','trophy','btn soft')+btn('close','Return to game','','btn primary'),body:`
 <p>You lead a fictional Canadian global systemically important bank (G-SIB) through <b>eight fiscal quarters</b>. Meet four of five goals, including a closing CET1 ratio of at least 12.5%.</p>
 ${entry('news','Read the evidence','The news strip opens the briefing. Check the numbers, compare the bank’s simulated earnings and read the Bank of Canada and Prime Minister’s public comments.')}
 ${entry('aim','Choose where to grow','Pick a city for your $100M regional budget. Sectors shows local employment and industry fit. Too many recent visits reduce new business.')}
 ${entry('forecast','Choose how to compete','Pick one of three responses. Use Forecast to compare income, credit costs and capital. Try a rate shock before you commit.')}
 ${entry('calendar','End the quarter','An event tests this decision and past choices. The board intervenes if CET1 falls below 11.5% or trust falls below 50. Review the first year after four quarters and download your memo after eight.')}
 <p class="fine">The first simulated quarter covers November 2026 through January 2027. The case uses public information through ${snapshot}. Client trust starts at an assumed 76/100. Every decision and outcome is hypothetical.</p>
 <p>Switch games with the tabs above the scorecard. Each mission saves separately. Play all four in order to carry outcomes into the next team’s work.</p>
 <p class="fine">Use keys 1–3 for responses, B for the briefing, F for forecast, M for markets, G for goals and ? for help. Escape closes a panel. Progress stays on this device when storage is available.</p>`}
 if(id==='about')return {title:'Northern Ledger',kicker:'Canadian G-SIB · '+snapshot,body:`
 <p>What does it cost to keep a customer? Lead a Canadian G-SIB for eight quarters, or work through four missions on digital insurance, AI, people and technology.</p>
 <p>${disclosure} This game provides no financial advice. No personal or banking information is required.</p>
 <h3>Where the public record ends</h3>
 <p>The opening financial measures describe an invented FY2026 balance sheet. Client trust, regional budgets, scoring targets, projected rates and all later bank results are game inputs or outputs.</p>
 ${refs('system','buffer','decision','sing')}
 <button class="link" data-act="sources">All original sources ${icon('more',16)}</button>
 <p class="fine">Employment is adapted from the Statistics Canada Labour Force Survey. Original ImageGen illustrations use ${link('https://www.naturalearthdata.com/','Natural Earth')} geography as a guide. Locations are approximate. The sector view takes inspiration from ${link('https://karpathy.ai/jobs/','Andrej Karpathy’s US Job Market Visualizer')}. Typography by DM Sans and Newsreader. Lucide icons and D3 treemaps.</p>`,
 footer:btn('model','Financial model','receipt','btn soft')+back}
 if(id==='model')return {title:'Inside the model',kicker:'Canadian G-SIB · Game assumptions',footer:btn('sources','Data sources','book','btn soft')+back,body:`
 <p>All amounts are Canadian dollars. One basis point (bp) is 0.01 percentage points. Each turn simulates a full fiscal quarter.</p>
 ${entry('landmark','Two views of the bank','You start with $1.1T of global net loans and $800B of Canadian loans and acceptances before allowances. Regional lending enters each view once. The six map balances are never added to the worldwide total.')}
 ${entry('aim','Regional competition','The $100M quarterly campaign uses the November 2026 employment mix and change from November 2025. Sector fit and trust lift demand. Each visit in the prior three quarters takes 20.5% off the original opportunity.')}
 ${entry('cash','Interest and funding','The opening margin uses fictional FY2026 net interest income and average earning assets. A one-point policy increase adds 4 bps to margin. A rise in loans relative to deposits adds funding pressure. Fees and costs build on quarterly averages from FY2026.')}
 ${entry('activity','Provisions and profitability','Provisions use average net loans and the annualized simulated credit cost. Downturn adds up to 8 bps. The model taxes positive income at 22% and deducts $140M per quarter from earnings available to common shareholders.')}
 ${entry('shieldCheck','Capital and distributions','The model pays 43% of positive common income as dividends and usually spends 27.5% on buybacks. Retained earnings increase common equity and CET1 capital. A purchase premium reduces CET1 alone. Risk-weighted assets grow with lending and risk mix.')}
 <details><summary>What the game leaves out</summary><p>The simulation simplifies liquidity, asset duration, capital deductions, accounting stages, foreign exchange and tax. FY2027–28 scenarios use invented pricing and business effects. The trust measure and intervention floors are game rules.</p></details>
 <details><summary>How all five goals are scored</summary><p>At the hurdle a goal earns 150 points. Add 50 for each favourable step of 4 percentage points of growth, 1.5 of ROE, 0.65 of CET1, 8 bps lower losses or 12 trust points. Each result rounds to 0–200. A forced exit scales the total by completed quarters divided by 16 and rounds down.</p></details>`}
}
