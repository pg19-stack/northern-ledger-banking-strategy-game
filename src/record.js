// Northern Ledger's fictional balance sheet. These records are game inputs.
// CAD millions except EPS, percentages and basis points. See docs/MODEL.md.
export const snapshot='30 Dec 2026'
const financial=(label,revenue,net,eps,roe,capital,loss,pcl,loans,deposits)=>({label,revenue,net,eps,roe,capital,loss,pcl,loans,deposits})
export const annual=[
 financial('FY24',58000,16900,11.5,14.8,13.1,36,3400,950000,1390000),
 financial('FY25',65000,19800,13.8,16.0,13.6,44,4450,1010000,1500000),
 financial('FY26',71200,22600,15.6,17.1,13.4,38,4200,1100000,1630000)
]
export const baseline={...annual.at(-1),equity:133000,commonIncome:22040,cet1:104520,rwa:780000,assets:2500000,earning:2240000,nii:34500,nonInterest:36700,overhead:38200,tax:6200,pclLoans:4040}
export const quarterly=[
 financial('Q1',17300,5440,3.76,16.9,13.5,42,1130,1030000,1530000),
 financial('Q2',17450,5280,3.65,16.2,13.7,39,1080,1050000,1560000),
 financial('Q3',18450,6090,4.20,18.4,13.6,37,1030,1080000,1610000),
 financial('Q4',18000,5790,3.99,16.9,13.4,34,960,1100000,1630000)
]
export const segments=[
 ['Personal Banking',6700,7400],['Business Banking',3100,3700],
 ['Wealth Management',4100,4900],['Insurance',1000,1100],
 ['Capital Markets',5200,5700],['Corporate Support',-300,-200]
]
export const domestic=800000
export const exposure={
  bc:{label:'B.C. and territories',loans:143000,prior:137000,impaired:1280,mortgages:84000,uninsured:78},
  ab:{label:'Alberta',loans:92000,prior:85000,impaired:620,mortgages:45000,uninsured:65},
  mb:{label:'Manitoba and Saskatchewan',loans:46000,prior:42000,impaired:210,mortgages:24000,uninsured:64},
  on:{label:'Ontario',loans:380000,prior:361000,impaired:3250,mortgages:224000,uninsured:83},
  qc:{label:'Québec',loans:96000,prior:89000,impaired:650,mortgages:49000,uninsured:76},
  at:{label:'Atlantic Canada',loans:43000,prior:39000,impaired:150,mortgages:24000,uninsured:61}
}
// Illustrative cohorts. Amounts in CAD billions, monthly increases in CAD.
export const renewals=[
 {year:2027,total:96,fixed:64,variable:32,monthly:80,over500:9},
 {year:2028,total:72,fixed:63,variable:9,monthly:95,over500:5},
 {year:2029,total:108,fixed:96,variable:12,monthly:120,over500:6},
 {year:2030,total:84,fixed:36,variable:48,monthly:28,over500:3}
]
