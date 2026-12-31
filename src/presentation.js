import {isCase} from './edition.js'
import {
  Landmark,ChartNoAxesCombined,ShieldCheck,TriangleAlert,Handshake,BadgePercent,HandHeart,Shield,
  Vault,Wallet,TrendingDown,Store,ScanSearch,Smartphone,Fingerprint,Truck,Scale,Heart,SearchCheck,
  FileCheck,Users,GraduationCap,Coins,Building2,ListChecks,PiggyBank,Volume2,VolumeX,BookOpen,
  Menu,Map,ChartPie,ChartLine,ChartColumn,Check,CheckCheck,ChevronDown,ChevronRight,CalendarDays,Trophy,
  CircleHelp,Settings2,Crosshair,Info,Plus,Minus,Maximize2,Newspaper,PanelsTopLeft,ChartSpline,
  X,RotateCcw,History,Download,Printer,MapPin,Target,BookMarked,ReceiptText,ShieldAlert,Activity,
  ArrowUpRight,PanelTopOpen,CircleCheck,Flag,Clock3,Banknote,
  Lightbulb,TrendingUp,ChartNoAxesColumn,LockKeyhole,FileText,Gamepad2,Layers3,MapPinned,BookText,
  Route,Compass,Network,BookOpenCheck,Star,Sparkles,ChevronsUpDown,CircleDot,SlidersHorizontal
} from 'lucide'
const glyphs = {
  landmark:Landmark,return:ChartNoAxesCombined,shieldCheck:ShieldCheck,warn:TriangleAlert,handshake:Handshake,
  badgePercent:BadgePercent,handHeart:HandHeart,shield:Shield,vault:Vault,wallet:Wallet,trendingDown:TrendingDown,
  store:Store,scan:ScanSearch,phone:Smartphone,fingerprint:Fingerprint,truck:Truck,scale:Scale,heart:Heart,
  searchCheck:SearchCheck,fileCheck:FileCheck,users:Users,graduation:GraduationCap,coins:Coins,building:Building2,
  listChecks:ListChecks,piggy:PiggyBank,sound:Volume2,mute:VolumeX,book:BookOpen,menu:Menu,map:Map,
  pie:ChartPie,line:ChartLine,bar:ChartColumn,check:Check,checks:CheckCheck,down:ChevronDown,more:ChevronRight,
  calendar:CalendarDays,trophy:Trophy,help:CircleHelp,settings:Settings2,aim:Crosshair,info:Info,plus:Plus,
  minus:Minus,expand:Maximize2,news:Newspaper,tiles:PanelsTopLeft,forecast:ChartSpline,close:X,restart:RotateCcw,
  history:History,download:Download,print:Printer,location:MapPin,target:Target,journal:BookMarked,receipt:ReceiptText,
  alert:ShieldAlert,activity:Activity,link:ArrowUpRight,up:PanelTopOpen,good:CircleCheck,flag:Flag,time:Clock3,
  cash:Banknote,idea:Lightbulb,trend:TrendingUp,bars:ChartNoAxesColumn,lock:LockKeyhole,report:FileText,game:Gamepad2,
  layers:Layers3,markets:MapPinned,notes:BookText,route:Route,compass:Compass,network:Network,read:BookOpenCheck,
  star:Star,sparkles:Sparkles,select:ChevronsUpDown,dot:CircleDot,tune:SlidersHorizontal
}
export function icon(name,size=20) {
  const glyph=glyphs[name]
  if(!glyph) throw Error('Unknown icon '+name)
  return '<svg class="icon" width="'+size+'" height="'+size+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+
    glyph.map(([tag,props])=>'<'+tag+' '+Object.entries(props).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>'
}
export const leaf=`<svg class="leaf" viewBox="0 0 44 46" aria-hidden="true"><path fill="currentColor" d="M22 1 18 10 13.5 7.4 15.9 21 8.6 13.4 7.6 17.5 1 16 3.4 24.2.7 25.3 12.9 34 11.3 38 20.9 36.2 20.4 44.4 23.6 44.4 23.1 36.2 32.7 38 31.1 34 43.3 25.3 40.6 24.2 43 16 36.4 17.5 35.4 13.4 28.1 21 30.5 7.4 26 10Z"/><path stroke="#75531b" stroke-opacity=".46" fill="none" stroke-width="1.2" d="M22 11V36M8 22 22 32 36 22M16 16 22 25 28 16"/></svg>`
export const pct=(x,n=1)=>x.toFixed(n)+'%'
export const sign=(v)=>v>0?'+':v<0?'−':''
export const signed=(v,n=1)=>sign(Number(v.toFixed(n)))+Math.abs(v).toFixed(n)
export const pretty=(v,n=0)=>Number(v).toLocaleString('en-CA',{maximumFractionDigits:n,minimumFractionDigits:n})
export const amount=(m,n=0)=>(m<0?'−':'')+'$'+pretty(Math.abs(m),n)+'M'
export const billions=(m,n=1)=>(m<0?'−':'')+'$'+(Math.abs(m)/1000).toFixed(n)+'B'
export const money=m=>Math.abs(m)>=1000?billions(m,2):amount(m)
export const jobs=n=>n>=1e6?(n/1e6).toFixed(2)+'M':(n/1e3).toFixed(n<100000?1:0)+'K'
export const goalLabel=g=>(g.low?'≤ ':'≥ ')+g.goal+g.unit
export const goalValue=g=>g.actual.toFixed(g.precision)+g.unit
export const metrics=[
  {key:'loans',title:'Loan book',brief:'Loans',icon:'landmark',fmt:v=>billions(v),delta:v=>signed(v/1000,2)+'B',explain:'The outstanding balance of loans. Each quarter you add organic growth, the chosen regional campaign and any lending from your national decision.'},
  {key:'roe',title:'Return on equity',brief:'ROE',icon:'trend',fmt:v=>pct(v),delta:v=>signed(v)+' pp',explain:'Annualized net income divided by average common equity. Pricing, funding, fees and credit losses all affect this measure of profitability.'},
  {key:'capital',title:'CET1 ratio',brief:'CET1',icon:'shieldCheck',fmt:v=>pct(v,2),delta:v=>signed(v,2)+' pp',explain:'Common Equity Tier 1 capital divided by risk-weighted assets. Retained earnings increase the cushion. Rapid growth, riskier lending and acquisition deductions can dilute it.'},
  {key:'loss',title:'Credit losses',brief:'Losses',icon:'activity',fmt:v=>Math.round(v)+' bps',delta:v=>signed(v,0)+' bps',low:true,explain:'Annualized provisions for expected credit losses divided by average loans. One basis point (bp) is 0.01 percentage points. Lower is better.'},
  {key:'trust',title:'Client trust',brief:'Trust',icon:'handshake',fmt:v=>v+'/100',delta:v=>signed(v,0),explain:'A fictional score out of 100. Better service improves referrals, deposits and fees. Repeated spending in one region can leave other customers underserved.'}
]
export const groupMoney=(m)=>Math.abs(m)>=1e6?'$'+(m/1e6).toFixed(3)+'T':billions(m,1)
if(isCase){
 Object.assign(metrics[0],{title:'Net loans',fmt:groupMoney,explain:'The fictional bank starts with $1.1T in net loans worldwide at October 31, 2026. The map covers Canadian loans and acceptances. The model applies your regional lending to both books once.'})
 metrics[1].explain='Annualized earnings available to common shareholders divided by average common equity. The opening figure is the bank’s fictional FY2026 ROE. Later figures reflect simulated quarters.'
 metrics[2].explain='Common Equity Tier 1 capital divided by risk-weighted assets. This case starts at 13.4%. Buybacks reduce capital and higher-risk lending generally increases the denominator.'
 Object.assign(metrics[3],{title:'PCL on loans',brief:'PCL',explain:'A provision for credit losses (PCL) is an expense for expected losses. The simulated bank starts at 38 bps. Your simulated rate is annualized against average net loans. One basis point equals 0.01 percentage points.'})
 Object.assign(metrics[4],{title:'Trust · game',explain:'This score starts at 76 out of 100 in the game. It is an invented measure. Service quality affects referrals, new lending and deposits.'})
}
export const formatStat=(key,value)=>metrics.find(m=>m.key===key).fmt(value)
export const actionButton=(action,label,glyph='',cls='btn',opts='')=>`<button type="button" class="${cls}" data-act="${action}" ${opts}>${glyph?icon(glyph,19):''}<span>${label}</span></button>`
export const iconButton=(action,label,glyph,cls='square',extra='')=>`<button type="button" class="${cls}" data-act="${action}" aria-label="${label}" title="${label}" ${extra}>${icon(glyph,21)}</button>`
export const cityArt=i=>`<span aria-hidden="true" class="city-art art${i}"></span>`
export const banner=t=>`<div class="banner year${t<4?1:2} quarter${t%4}" role="img" aria-label=""></div>`
export const chip=(text,kind='')=>`<span class="pill ${kind}">${text}</span>`
export const smallHeading=title=>`<h3 class="mini-head">${title}</h3>`
export const link=(url,title)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title}</a>`
