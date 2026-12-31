// The briefings are dated public evidence. Every choice, consequence and in-game cost is invented.
const option=(name,detail,icon,effect,result)=>({name,detail,icon,effect,result})
export const caseEvents=[
 {
  title:"The $80 average",category:'Mortgages',sectors:['building','finance'],hot:'Housing & finance',
  text:"A $96B mortgage book comes up for renewal. Payments rise $80 a month on average, but some rise by over $500. Who gets relief?",
  scene:'Homes in Toronto beneath autumn maples',byline:"Mortgages · Risk committee",sources:["decision","minutes","buffer"],
  headline:"Who disappears inside an average?",
  evidence:"In this fictional portfolio, $96B of mortgages renew in 2027. The balance-weighted average monthly payment rises $80. But 9% of the balance faces a jump above $500 a month. That puts $8.64B in the highest payment bracket. Larger mortgages carry more weight, so the share of households could be different.",
  context:"On December 9, the Bank of Canada raised the overnight target by 25 basis points to 2.75%. That changes funding conditions. Fixed mortgage rates also reflect bond yields, funding costs and competition.",
  question:'A broad discount reaches borrowers who would have stayed anyway. Targeted relief costs money to administer. Compare the margin you give up with the provisions you may avoid.',
  options:[
   option('Match rival rates','Keep more loans at a thinner spread','badgePercent',
    {volume:10800,nim:-3.4,tailNim:-1.7,trust:2,loss:1.2,tailLoss:1.4},
    'The discount kept borrowers from switching. It also repriced loans that might have renewed at the posted rate, narrowing future margins.'),
   option('Target payment relief','Spend $145M on high-impact renewals','handHeart',
    {volume:1200,cost:145,trust:4,loss:-2.2,tailLoss:-1.6},
    'The bank paid for early outreach and longer repayment schedules. Lower monthly bills reduced arrears, although a longer term can raise borrowers’ total interest.'),
   option('Protect the spread','Hold prices and risk losing deposits','shield',
    {volume:-9200,nim:2.8,tailNim:1.2,trust:-5,deposits:-9700,loss:-1.3},
    'The bank earned more per dollar on surviving mortgages. Some borrowers moved their chequing accounts with their loans, making replacement funding more expensive.')
  ]
 },
 {
  title:"Follow the payroll",category:'Deposits',sectors:['finance','business'],hot:'Finance & business services',
  text:"A national retailer is moving its payroll. Winning its day-to-day payments could be worth more than its deposits. What gets your bid?",
  scene:'A bank on a busy Canadian street',byline:"Deposits · Treasury",sources:["decision","minutes"],
  headline:"What is a payroll account worth?",
  evidence:"A retailer in this case wants a better return on idle cash. Its finance team also spends hours reconciling payroll files with supplier payments. The treasurer can buy deposits quickly with a term offer. Building payment services takes longer but could earn fees on every pay cycle.",
  context:"In December, the Bank of Canada weighed acting immediately against waiting for more inflation data. Paying above-market interest now protects funding if rates rise. It locks in a cost if rates fall.",
  question:'Consider how much funding your mortgage decision left behind. Would you pay for deposits now or invest in a stronger relationship that might take longer to deliver?',
  options:[
   option('Pay for term deposits','Add $33B of funding at a premium','vault',
    {volume:4000,deposits:33000,nim:-4.6,tailNim:-1.8,trust:2},
    'The premium secured term funding. The bank can keep lending, but it owes that rate even if cheaper funding becomes available.'),
   option('Win the payroll account','Invest $180M in recurring payments','wallet',
    {volume:1600,deposits:12800,cost:180,trust:2,fees:38,tailFees:86},
    'Payments integration cost money up front. Payroll and collections now generate recurring fees and bring operating balances into the bank.'),
   option('Decline the price war','Keep margin and let balances go','trendingDown',
    {volume:-1000,deposits:-18300,nim:3.9,tailNim:1,trust:-4},
    'Clients moved some cash to competitors. The interest bill fell immediately. Future growth will rely more on wholesale funding.')
  ]
 },
 {
  title:"Before the order",category:'Supplier credit',sectors:['industry','business','transport'],hot:'Industry & logistics',
  text:"A supplier wants credit before a public contract is signed. Ottawa is expanding financing tools. How much can you lend today?",
  scene:'Independent Canadian businesses on a main street',byline:"Industry · Ottawa",sources:["industry","bufferNote"],
  headline:"Who has signed the order?",
  evidence:"On December 18, Prime Minister Mark Carney welcomed the passage of the Strengthening Canada’s Defence Sector Act. His office described tools for financing domestic production, including loans, guarantees and investments.",
  context:"In this simulation a supplier is buying equipment before a purchase order arrives. A public financing programme offers no automatic guarantee on this loan. Verify what has been signed, who can cancel and when cash is due.",
  question:'You can lend against expected orders, release funds only after an invoice arrives, or wait for cash flow. Your choice sets the size of your exposure when trade conditions change.',
  options:[
   option('Fund expansion now','Win volume before orders are signed','store',
    {volume:17600,nim:2.6,tailNim:1.3,loss:5,tailLoss:3,rwa:10300,trust:3},
    'The manufacturer can hire before the first order. Higher lending income comes with larger capital requirements and more exposure if customers delay.'),
   option('Lend against invoices','Verify each order before advancing','scan',
    {volume:5200,cost:82,loss:-1.4,fees:60,trust:1,rwa:2400},
    'Verified invoices limited the size of initial advances. Reviews cost time and money, but the bank can see which orders stand behind the debt.'),
   option('Wait for cash flow','Release capital and forgo business','shieldCheck',
    {volume:-8800,loss:-5,tailLoss:-2.6,rwa:-4700,trust:-6},
    'Credit quality improved as the bank let existing facilities run off. Some viable firms found a lender willing to grow alongside them.')
  ]
 },
 {
  title:"An instant yes?",category:'AI & controls',sectors:['business','finance'],hot:'Business & finance',
  text:"A new model can speed up account opening. A faster queue leaves less time to check unusual applications. What will you change?",
  scene:'A mobile banking service against a winter skyline',byline:"AI · Model risk",sources:["speech","models","technology"],
  headline:"Faster decisions change the cost of a mistake",
  evidence:"On December 15, the Governor of the Bank of Canada discussed how AI and reliance on common providers can amplify mistakes across financial institutions. OSFI’s revised E-23 guideline takes effect May 1, 2027. It addresses model inventories, independent review and monitoring.",
  context:"Our fictional team has demonstrated faster account opening in a pilot. Reviewers caught a few mismatched documents that the model missed. At national scale, even a small error rate can create an expensive claims queue.",
  question:'Decide how much of the queue can run automatically. A controls investment is visible in expenses now. Its value becomes visible when a disputed transaction arrives.',
  options:[
   option('Automate routine cases','Add accounts with fewer staff checks','phone',
    {volume:9100,nim:-.6,cost:124,trust:3,deposits:16900,tailFees:42,rwa:3900,overhead:-65},
    'Faster service attracted new accounts and cut processing costs. A smaller review team now handles unusual identity checks.'),
   option('Build in human review','Spend $245M on checks and appeals','fingerprint',
    {volume:400,cost:245,trust:2,loss:-1,tailFees:24,tailLoss:-.5,overhead:-22},
    'The bank reserved staff time for exceptions and appeals. More costly onboarding gave the fraud team a second way to verify identity.'),
   option('Consolidate branches','Cut expenses and reduce local access','landmark',
    {volume:-7300,cost:-143,overhead:-95,deposits:-12000,trust:-6},
    'Lower staffing and property costs improved earnings. Clients with complex problems now have fewer places to get help in person.')
  ]
 },
 {
  title:"A longer route",category:'Trade finance',sectors:['transport','industry','resources'],hot:'Trade & resources',
  text:"Canada and Singapore have deepened trade ties. A seafood exporter needs cash for a longer trip. How much risk will you keep?",
  scene:'Freight moving through a coastal port',byline:"Trade finance · Ottawa",sources:["sing","supply","charts"],
  headline:"A new buyer can mean a longer cash cycle",
  evidence:"On December 17, the Prime Minister described the Canada–Singapore partnership as a way to expand trade and mobilise capital. A joint statement highlighted agriculture and seafood alongside medical supplies.",
  context:"An Atlantic exporter pays staff and carriers before a distant buyer pays its invoice. A longer voyage increases the working capital tied up in each shipment. The price of sharing that risk depends partly on how much similar credit you have already extended.",
  question:'The agreement opens a conversation. It does not insure an invoice. Consider your earlier supplier limits, your chosen region’s export mix and the cost of sharing a potential loss.',
  options:[
   option('Finance the full route','Earn more and keep the credit risk','truck',
    {volume:15400,fees:168,tailFees:40,trust:3,rwa:6700,loss:2},
    'The bank financed inventory from warehouse to port. It kept all the fees and all the exposure to late payments.'),
   option('Share the exposure','Pay $135M for private guarantees','handshake',
    {volume:5500,cost:135,trust:2,loss:-2.2,tailLoss:-.8,rwa:-2900},
    'A private guarantee lowered the bank’s share of a default. Purchasing cover cost money but freed capacity for other borrowers.'),
   option('Sell part of the book','Give up fees to protect capital','scale',
    {volume:-15300,fees:-123,trust:-5,loss:-6,tailLoss:-2,rwa:-6900},
    'The sale reduced concentrations and released capital. The discount and lost relationships weighed on income.')
  ]
 },
 {
  title:"A disputed transfer",category:'Fraud response',sectors:['trade','finance','consumer'],hot:'Retail & finance',
  text:"Disputed transfers are rising. Some clients need the money today. How quickly should the bank reimburse them?",
  scene:'A payment card and laptop beside a secure lock',byline:"Fraud response · Operations",sources:["technology","resilience","speech"],
  headline:"A smaller loss can hide a longer wait",
  evidence:"A household discovers its rent money is missing on a Friday afternoon. In our scenario, the bank can reverse the transfer immediately or ask the customer to document the claim. Each route shifts the cost of waiting.",
  context:"Your earlier identity checks determine the evidence staff can retrieve. OSFI’s technology guidance addresses incident response and recovery. The reimbursement choices and costs here are fictional.",
  question:'Immediate refunds can preserve trust. A long investigation can strain households. Consider the deposits and future referrals at stake alongside this quarter’s expense.',
  options:[
   option('Credit clients at once','Restore access at a $395M cost','heart',
    {volume:3200,cost:395,trust:8,deposits:9700},
    'Households regained access immediately. The bank took the full cost this quarter and kept more deposits.'),
   option('Triage and investigate','Spend $145M on rapid case reviews','searchCheck',
    {volume:-500,cost:145,trust:1,deposits:1800,tailLoss:-.6},
    'Staff prioritised cases with the greatest hardship and improved screening. Some customers waited longer while staff reviewed their transfers.'),
   option('Require full evidence','Minimize refunds and risk departures','fileCheck',
    {volume:-3900,cost:46,trust:-9,deposits:-12900,fees:-42},
    'The bank limited immediate reimbursements. Some clients moved their accounts rather than wait for an investigation.')
  ]
 },
 {
  title:"Where savings go",category:'Wealth management',sectors:['finance','business','services'],hot:'Advice & services',
  text:"A wave of term deposits is maturing. Clients are asking about investments. Will you defend funding or shift into advice?",
  scene:'An adviser and client at a waterfront office',byline:"Wealth · Distribution",sources:["minutes","decision","bufferNote"],
  headline:"When a deposit becomes an investment",
  evidence:"A retiring couple moves a maturing guaranteed investment certificate into a managed portfolio. The bank might retain the relationship and earn an advisory fee while losing a source of funding.",
  context:"In the case, trust affects how many clients stay for advice. A bonus rate can keep deposits in place but costs money even for savers who had no intention of leaving. Compare fee income with the cost of replacement funding.",
  question:'Test the fee upside against the cost of replacing funding. Client trust now affects whether a maturing deposit turns into an investment at your bank or goes elsewhere.',
  options:[
   option('Buy an advisory team','Acquire scale with a capital charge','users',
    {volume:7400,fees:288,tailFees:218,cost:270,rwa:4900,deduction:1950,trust:1,deposits:-9600},
    'The new team brought advisory fees quickly. The premium on the purchase reduced regulatory capital, and assets moved out of deposits.'),
   option('Train branch advisers','Invest $190M and grow over time','graduation',
    {volume:1600,fees:92,tailFees:177,cost:190,trust:4,deposits:-2500},
    'Branch advisers handled more maturing savings in-house. Training took time and avoided a large acquisition premium.'),
   option('Protect GIC balances','Offer a bonus rate to keep funding','coins',
    {volume:2100,fees:-65,nim:-1.6,tailNim:-1,deposits:21000,trust:-1},
    'A bonus rate kept more funding on the balance sheet. The bank paid higher interest and lost some opportunities to earn fees.')
  ]
 },
 {
  title:"The last dollar",category:'Capital allocation',sectors:['finance','building'],hot:'Finance & construction',
  text:"The board can use its remaining capital to fund new loans, repurchase shares or prepare for a shock. Where is it worth most?",
  scene:'The financial district at sunset',byline:"Capital · Board meeting",sources:["system","buffer","bufferNote"],
  headline:"How much room is really left?",
  evidence:"On December 17, OSFI left the Domestic Stability Buffer at 3% of risk-weighted assets. The published CET1 supervisory expectation for Canadian domestic systemically important banks was at least 11%, including this buffer.",
  context:"Your fictional bank starts with a 13.4% capital ratio. The board’s 12.5% closing target is a game rule. A new loan book raises risk-weighted assets while a buyback reduces available capital. Both can consume the same cushion.",
  question:'A buyback reduces capital. More lending raises risk-weighted assets. See whether the bank can meet its growth target without weakening the cushion it needs to survive the stress case.',
  options:[
   option('Fund a new loan book','Add $25B in commercial lending','building',
    {volume:25000,nim:1.8,fees:143,loss:3.8,rwa:11600,trust:2,buyback:0},
    'The new book boosted growth. Extra risk weights and provisions absorbed part of the capital saved by pausing buybacks.'),
   option('Repurchase shares','Spend $3.8B on a final buyback','listChecks',
    {volume:2100,fees:32,trust:0,buyback:3800},
    'The bank returned capital to shareholders. Less common equity slightly lifted the return on equity but reduced the loss-absorbing cushion.'),
   option('Keep a capital buffer','Pause buybacks and slow lending','piggy',
    {volume:-6800,loss:-2,rwa:-4400,trust:-2,buyback:0},
    'The bank retained earnings after ordinary dividends. Lower risk-weighted assets protected capital at the cost of some loan growth.')
  ]
 }
]
