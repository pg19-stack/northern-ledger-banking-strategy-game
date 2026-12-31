import {isCase} from './edition.js'
import {exposure} from './record.js'
import {caseEvents} from './decisions.js'
// All business situations, costs and response effects are fictional. Dollar inputs are CAD millions.
const originalMarkets = [
  {id:'bc', city:'Vancouver', name:'British Columbia', short:'B.C.', x:10.8, y:45.0, loans:12400, risk:34, weight:.44, attraction:825,
    note:'West Coast trade and high home prices make mortgage renewals and port activity important here.'},
  {id:'ab', city:'Calgary', name:'Alberta', short:'Alberta', x:25.1, y:47.2, loans:10400, risk:49, weight:.60, attraction:920,
    note:'Fast employment growth brings customers. A resource-heavy loan mix also ties defaults to the business cycle.'},
  {id:'mb', city:'Winnipeg', name:'Manitoba & Saskatchewan', short:'Central Prairies', x:42.2, y:55.7, loans:6400, risk:30, weight:.54, attraction:690,
    note:'A smaller customer base limits volume, but the bank can diversify through agriculture, manufacturing and logistics.'},
  {id:'on', city:'Toronto', name:'Ontario', short:'Ontario', x:63.2, y:69.0, loans:29200, risk:38, weight:.46, attraction:955,
    note:'The bank’s largest book offers scale in housing and business services. More lending here adds concentration risk.'},
  {id:'qc', city:'Montréal', name:'Québec', short:'Québec', x:74.4, y:54.5, loans:16400, risk:28, weight:.45, attraction:800,
    note:'A diverse economy supports lower credit costs. Export manufacturers are sensitive to trade disruption.'},
  {id:'at', city:'Halifax', name:'Atlantic Canada', short:'Atlantic', x:87.8, y:59.2, loans:5200, risk:24, weight:.51, attraction:610,
    note:'Smaller coastal markets offer steady service-sector deposits. The pool of new borrowers is more limited.'},
]
export const markets=isCase?originalMarkets.map((m,i)=>({
 ...m,name:exposure[m.id].label,loans:exposure[m.id].loans,
 short:i===0?'B.C. + North':m.short,
 risk:[38,43,29,40,32,26][i],attraction:[5860,6230,4120,6950,5860,3960][i],
 note:[
  'This balance includes B.C. and the three territories. The employment sample covers B.C. only.',
  'Energy prices can affect the same firm’s operating balances and its need for a credit line.',
  'The Winnipeg marker covers Manitoba and Saskatchewan. Farm inputs and freight costs affect seasonal borrowing.',
  'Ontario starts with close to half of Canadian exposure. Scale brings volume and a concentration trade-off.',
  'Local manufacturing and service firms respond differently to shifts in overseas demand.',
  'This market groups all four Atlantic provinces. Port traffic and food exports can tie up working capital.'
 ][i]
})):originalMarkets
export const industries = {
  resources:['Resources','Agriculture, utilities and natural resources'],
  building:['Construction','Construction'],
  industry:['Manufacturing','Manufacturing'],
  trade:['Trade','Wholesale and retail trade'],
  transport:['Transport','Transportation and warehousing'],
  finance:['Finance & property','Finance, insurance, real estate and leasing'],
  business:['Business services','Professional, technical and administrative services'],
  services:['Public services','Health, education and public administration'],
  consumer:['Consumer services','Hospitality, culture, recreation and other services']
}
const choice = (name, detail, icon, effect, result)=>({ name, detail, icon, effect, result })
const originalEvents = [
  {
    title:'The renewal wave', category:'Mortgages', sectors:['building','finance'], hot:'Housing & finance',
    text:'Thousands of homeowners face higher payments at renewal. A rival is offering a discount. How will you respond?',
    scene:'Brick houses and the Toronto skyline among autumn maples',
    after:'More households than expected asked for help with payments.',
    options:[
      choice('Match rival rates','Keep more loans at a lower margin','badgePercent',
        {volume:1050,nim:-13,tailNim:-4,trust:2,loss:3,tailLoss:1.6},
        'The discount kept more mortgages on the books. Lower interest income per dollar lent will persist as those mortgages roll over.'),
      choice('Offer payment relief','Build trust at a cost of $22M','handHeart',
        {volume:70,cost:22,trust:4,loss:-5,tailLoss:-1.6},
        'Restructuring cost money up front. Fewer missed payments reduced provisions and left borrowers better prepared for a slowdown.'),
      choice('Hold posted rates','Protect margin and risk losing clients','shield',
        {volume:-1000,nim:12,tailNim:3,trust:-5,loss:-1,deposits:-650},
        'Fewer borrowers renewed. The higher spread boosted earnings on the loans that stayed, but some departing clients took deposits too.')
    ]
  },
  {
    title:'The first rate cut', category:'Deposits', sectors:['finance','services'], hot:'Finance & public services',
    text:'The policy rate has fallen. Savers are shopping around, but paying too much for deposits will squeeze profit.',
    scene:'A stone bank with a copper roof in a busy financial district',
    after:'A competitor launched a short-term savings promotion.',
    options:[
      choice('Lock in term deposits','Add $3.4B of funding at a premium','vault',
        {volume:520,deposits:3400,nim:-13,tailNim:-1.5,trust:3},
        'The deposit campaign built a funding cushion. It cost more today, but the bank needs less wholesale borrowing to support growth.'),
      choice('Bundle everyday banking','Spend $26M to deepen relationships','wallet',
        {volume:40,deposits:1050,cost:26,trust:1,fees:4,tailFees:2},
        'Bundled accounts attracted deposits and recurring fees. Benefits will accumulate over the remaining quarters.'),
      choice('Cut savings rates','Lift margin at the risk of outflows','trendingDown',
        {volume:-220,deposits:-2300,nim:16,tailNim:3,trust:-4},
        'Deposit costs fell immediately. The cash that left must be replaced by more expensive funding if the bank keeps lending.')
    ]
  },
  {
    title:'Main Street calls', category:'Business lending', sectors:['trade','consumer','business'], hot:'Shops & services',
    text:'Small firms want credit to hire and restock. The sales team sees a chance to grow. Risk officers see thinner cash buffers.',
    scene:'Canadian neighbourhood shops with bright awnings and bicycles',
    after:'Several new borrowers drew their full credit lines.',
    options:[
      choice('Expand credit lines','Grow quickly with higher credit risk','store',
        {volume:1880,nim:7,tailNim:3,loss:8,tailLoss:5,rwa:1250,trust:3},
        'Larger limits helped business clients. They also tied up more capital and left the bank exposed if exporters stop paying on time.'),
      choice('Target profitable firms','Fund a smaller, screened portfolio','scan',
        {volume:240,cost:14,loss:-1,tailLoss:-.8,fees:4,tailFees:1,trust:0,rwa:230},
        'Extra screening slowed approvals, but the selected clients generated fee revenue with fewer credit problems.'),
      choice('Tighten approvals','Free capital and turn away demand','shieldCheck',
        {volume:-760,nim:4,loss:-9,tailLoss:-3,rwa:-540,trust:-4},
        'Tighter limits freed capital and reduced expected losses. Some healthy businesses moved their full relationship to competitors.')
    ]
  },
  {
    title:'A digital challenger', category:'Distribution', sectors:['business','finance'], hot:'Business & finance',
    text:'A mobile bank promises instant sign-up. Customers want the same speed. Where will you invest before year-end?',
    scene:'A mobile financial app against the lights of Ottawa in winter',
    after:'Holiday demand put the bank’s onboarding process under pressure.',
    options:[
      choice('Launch instant accounts','Add clients before controls catch up','phone',
        {volume:1050,nim:-3,cost:32,trust:4,deposits:1850,tailFees:5,rwa:380},
        'Fast onboarding won new deposits, but identity checks now run after signup. An increase in scams could expose that gap.'),
      choice('Build secure onboarding','Invest $55M in identity checks','fingerprint',
        {volume:-130,cost:55,trust:1,loss:-2,tailFees:1,tailLoss:-.5},
        'The platform is slower to launch. Stronger identity checks will lower losses and reimbursements if scams rise.'),
      choice('Consolidate branches','Save $34M and reduce local access','landmark',
        {volume:-720,cost:-34,overhead:-14,deposits:-1100,trust:-7},
        'Closing overlapping branches lowered operating costs. Reduced access hurt trust and led to deposit withdrawals.')
    ]
  },
  {
    title:'Trade under strain', category:'Commercial credit', sectors:['industry','transport','resources'], hot:'Manufacturing & exports',
    text:'Tariff uncertainty is delaying orders. Exporters face a cash squeeze just as suppliers ask for earlier payment.',
    scene:'A container ship and cranes at a Canadian port',
    after:'Exporters in manufacturing and transport reported late payments.',
    options:[
      choice('Provide bridge loans','Back clients and absorb more risk','truck',
        {volume:1440,fees:12,nim:6,trust:5,loss:10,tailLoss:6,rwa:920},
        'Bridge loans protected jobs and relationships. Financing companies through the disruption also increased the bank’s expected credit losses.'),
      choice('Share risk with partners','Pay $28M for partial guarantees','handshake',
        {volume:130,cost:28,trust:1,loss:-5,tailLoss:-1.5,rwa:-380},
        'Guarantees moved a share of potential losses off the bank’s books. The fee reduced earnings, but less capital was tied up.'),
      choice('Reduce export exposure','Sell loans and release capital','scale',
        {volume:-1200,fees:-16,trust:-5,loss:-12,tailLoss:-3,rwa:-650},
        'Selling at a discount cost fee income and strained relationships. The remaining book is less sensitive to trade disruption.')
    ]
  },
  {
    title:'A wave of scams', category:'Customer protection', sectors:['finance','trade','consumer'], hot:'Retail & finance',
    text:'More clients are reporting fraudulent transfers. Your team must choose a reimbursement policy and a response.',
    scene:'A payment card and a laptop showing a secure lock',
    after:'A second wave of claims tested the controls chosen last winter.',
    options:[
      choice('Refund every victim','Restore trust at a cost of $68M','heart',
        {volume:420,cost:68,trust:9,deposits:1000},
        'Broad refunds helped rebuild confidence quickly. The full cost hit operating expenses this quarter.'),
      choice('Investigate and refund','Review claims and invest $35M','searchCheck',
        {volume:-120,cost:35,trust:1,deposits:250,tailLoss:-1},
        'A review team resolved most claims and improved future screening. Some customers had to wait.'),
      choice('Enforce existing terms','Limit refunds and risk departures','fileCheck',
        {volume:-390,cost:8,trust:-7,deposits:-950,fees:4},
        'The low refund bill helped near-term earnings. Unresolved claims hurt the bank’s reputation and encouraged withdrawals.')
    ]
  },
  {
    title:'The wealth race', category:'Wealth management', sectors:['finance','business','services'], hot:'Advice & services',
    text:'As deposit yields fall, households are moving savings into investments. How will the bank keep those relationships?',
    scene:'A waterfront meeting between a financial adviser and a client',
    after:'Savers moved part of their cash out of term deposits.',
    options:[
      choice('Buy an advisory team','Win new clients and use capital','users',
        {volume:1020,fees:48,tailFees:33,cost:54,rwa:620,deduction:85,trust:1},
        'The acquired team brought new relationships and fees. The acquisition premium reduced eligible common equity.'),
      choice('Train branch advisers','Build trust with a $32M investment','graduation',
        {volume:100,fees:8,tailFees:15,cost:32,trust:4,deposits:400},
        'Training helped advisers retain clients and grow recurring fee income without buying a competitor.'),
      choice('Sell partner funds','Earn fees but give up client control','coins',
        {volume:-130,fees:32,tailFees:8,trust:-3,deposits:-740},
        'Distribution commissions supported returns. The partner now holds part of the customer relationship and some deposits have left.')
    ]
  },
  {
    title:'The closing bid', category:'Capital allocation', sectors:['building','industry','trade'], hot:'Property & industry',
    text:'A competitor is selling a loan portfolio. Your board meets after this quarter. Will you expand or strengthen the balance sheet?',
    scene:'Canadian financial towers at blue hour',
    after:'Final diligence found more commercial exposure in the portfolio than expected.',
    options:[
      choice('Acquire the full book','Add $2.6B of loans and stretch capital','building',
        {volume:2600,fees:31,cost:28,loss:8,trust:2,rwa:1340,deduction:38},
        'The purchase added scale. Higher risk weights, a capital deduction and new provisions reduced the cushion available to the board.'),
      choice('Buy prime loans only','Add $850M of lower-risk loans','listChecks',
        {volume:850,cost:18,loss:-1,rwa:110,trust:1},
        'You bought seasoned loans. A smaller gain in volume demanded less additional capital than the full purchase.'),
      choice('Retain more earnings','Skip the deal and suspend dividends','piggy',
        {volume:-200,loss:-4,trust:0,rwa:-320,retain:true},
        'You passed on the deal and kept all quarterly earnings. That protected common equity at the expense of current shareholder payouts.')
    ]
  }
]
export const events=isCase?caseEvents:originalEvents
export const quarters=Array.from({length:8},(_,t)=>'Q'+(t%4+1)+(isCase?' FY'+(27+Math.floor(t/4)):' '+(2024+Math.floor(t/4))))
export const shareURL = 'https://northern-ledger.gargpulkit19.chatgpt.site/'+(isCase?'':'#original')
export const sources = {
  jobs: 'https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410002301',
  policy: 'https://www.bankofcanada.ca/valet/observations/V39079/json?start_date=2023-12-15&end_date=2025-12-31',
  map: 'https://www.naturalearthdata.com/',
}
