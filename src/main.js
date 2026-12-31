import {initStudio,navigation} from './studio.js'
import {isCase,campaignName} from './edition.js'
import {dispatch,briefPages,current} from './brief.js'
import { markets,events,quarters } from './campaign.js'
import { ended, verdict, clamp, demand } from './economy.js'
import { header,meterBar,mapContent,strategy,orders } from './board.js'
import { viewFor } from './sheets.js'
import { createSession, readBest, commit, restore, persist } from './state.js'
import { playSound } from './sound.js'
import { downloadMemo } from './report.js'
import { iconButton, money } from './presentation.js'

const by=id=>document.getElementById(id)
const hud=by('hud'),atlas=by('atlas'),desk=by('desk'),sheet=by('sheet'),toast=by('toast')
let store
try{store=localStorage}catch{}
document.body.classList.toggle('system-case',isCase)
let s=restore(store), stack=[],lastFocus=null,notice,drag=null,cancelClick=false
let locked=false
const page=()=>stack.at(-1)?.id
const persistNow=()=>persist(s,store)
const sound=key=>{if(s.sound)playSound(key)}
function tell(message,visual=true){
 toast.textContent=message
 toast.classList.toggle('show',visual)
 clearTimeout(notice)
 notice=setTimeout(()=>toast.classList.remove('show'),2500)
}
function addHeader(){
 hud.innerHTML=header(s)+(isCase?navigation('bank'):'')+meterBar(s)+(isCase?dispatch(s):'')
}
function drawMap(){
 atlas.className='atlas '+s.view+(s.zoom>1&&s.view==='map'?' zoomed':'')
 atlas.innerHTML=mapContent(s)
}
function paint(){
 addHeader()
 drawMap()
 desk.innerHTML=strategy(s)
 desk.scrollTop=0
 document.title='Northern Ledger · '+(isCase?'Canadian G-SIB · ':'')+(ended(s.bank)?'Board report':quarters[s.bank.t])
}
function resetMap(){
 s.mx=s.my=0
 s.zoom=1
}
function commitCurrent(){
 if(locked||ended(s.bank))return
 locked=true
 if(!commit(s,store)){locked=false;return}
 resetMap();s.view='map';paint()
 stack=[]
 show('result')
 sound(ended(s.bank)?(verdict(s.bank).win?'success':'miss'):'close')
 by('sheet-title').focus({preventScroll:true})
 setTimeout(()=>{locked=false},350)
}
function closePanel(focus=true){
 stack=[]
 if(sheet.open)sheet.close()
 sheet.innerHTML=''
 document.body.classList.remove('locked')
 if(focus&&lastFocus?.isConnected)lastFocus.focus({preventScroll:true})
 lastFocus=null
}
function show(id,i,replace=false){
 const inBrief=briefPages.includes(id)&&briefPages.includes(page())
 const chartChanged=inBrief&&['annual','quarterly'].includes(page())&&['annual','quarterly'].includes(id)
 if(inBrief)replace=true
 if(briefPages.includes(id)&&!inBrief){
   s.storyIndex=Number.isInteger(i)&&id==='story'?i:current(s)
   s.chartIndex=0;s.quarterlyView=false
 }
 if(id==='story'&&events[i])s.storyIndex=i
 if(id==='annual'||id==='quarterly'){
   s.quarterlyView=id==='quarterly'
   if(Number.isInteger(i))s.chartIndex=i
 }
 if(id==='forecast'&&!['forecast','stress'].includes(page()))s.rateShift=0
 const previousFocus=document.activeElement?.dataset.act
 const wasOpen=sheet.open, oldScroll=sheet.querySelector('.sheet-body')?.scrollTop||0
 if(!wasOpen)lastFocus=document.activeElement
 if(replace)stack.pop()
 stack.push({id,i})
 if(briefPages.includes(id))s.nestedBrief=stack.length>1
 if(id==='experiment')s.nestedExperiment=stack.length>1
 const v=viewFor(id,i,s)
 sheet.className=v.cls||''
 const dialogTitle=v.title
 sheet.innerHTML=`<div class="sheet-in">
    <div class="sheet-head"><div>${v.kicker?`<span class="eyebrow">${v.kicker}</span>`:''}<h2 id="sheet-title" tabindex="-1">${dialogTitle}</h2></div>${iconButton('dismiss','Close panel','close')}</div>
    ${v.top||''}
    <div class="sheet-body" tabindex="0">${v.body}</div>
    ${v.footer?`<footer class="sheet-footer">${v.footer}</footer>`:''}
  </div>`
 if(!wasOpen){document.body.classList.add('locked');sheet.showModal()}
 by('sheet-title').focus({preventScroll:true})
 if(replace&&(!inBrief||chartChanged)&&previousFocus!=='labTurn')sheet.querySelector('.sheet-body').scrollTop=oldScroll
 if(replace&&id==='experiment'&&['labMode','labPick','labTurn'].includes(previousFocus)){
    sheet.querySelector('[data-act="'+previousFocus+'"][aria-pressed=true]')?.focus({preventScroll:true})
 }
 if(inBrief||replace&&['forecast','stress'].includes(id)){
    const focus=inBrief?(chartChanged?(previousFocus===id?'.metric-picker [aria-pressed=true]':'.period-switch [aria-pressed=true]'):'.brief-nav [aria-pressed=true]'):
       previousFocus==='rateShift'?'.rate-pick [aria-pressed=true]':previousFocus==='forecastPick'?'[data-act=forecastPick][aria-pressed=true]':'.segmented [aria-pressed=true]'
    sheet.querySelector(focus)?.focus({preventScroll:true})
 }
}
function back(){
 if(page()==='result')return finishQuarter()
 if(stack.length>1){
  stack.pop()
  const previous=stack.pop()
  show(previous.id,previous.i)
 }else closePanel()
}
function finishQuarter(){
 const next=ended(s.bank)
 s.result=false;persistNow();closePanel(false)
 if(next){show('final');return}
 window.scrollTo({top:0,behavior:'instant'})
 by('headline').focus({preventScroll:true})
}
function startNew(mode){
 const previous=s.sound
 s=createSession(mode)
 s.sound=previous;s.lastBest=readBest(store,mode)
 persistNow();closePanel(false);paint()
 window.scrollTo({top:0,behavior:'instant'})
 tell(campaignName(mode)+' campaign started')
}
function setAction(i) {
 if(!events[s.bank.t]?.options[i]||ended(s.bank))return
 s.action=i
 desk.querySelectorAll('.option').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.i===i)))
 persistNow()
 if(page()==='stress'||page()==='forecast')show(page(),null,true)
}
function focusMarket(i,fromKeyboard=false){
 if(ended(s.bank)){show('final');return}
 const same=i===s.area
 if(same&&!sheet.open){show('marketDetail');return}
 s.area=i
 if(sheet.open)closePanel()
 if(s.zoom>1)resetMap()
 drawMap();persistNow()
 if(fromKeyboard)atlas.querySelector('.city[aria-pressed=true]')?.focus({preventScroll:true})
 const gain=demand(s.bank,i)
 tell(markets[i].city+' selected · '+money(gain.volume)+' in new loans',false)
}
function panBounds(){
 s.mx=clamp(s.mx,-atlas.clientWidth*(s.zoom-1)/2,atlas.clientWidth*(s.zoom-1)/2)
 s.my=clamp(s.my,-atlas.clientHeight*(s.zoom-1)/2,atlas.clientHeight*(s.zoom-1)/2)
}
function reposition(){
 panBounds()
 const map=by('mapCanvas');if(!map)return
 map.style.setProperty('--mx',s.mx+'px');map.style.setProperty('--my',s.my+'px')
}
function zoom(amount){
 const z=s.zoom
 s.zoom=Math.round(clamp(z+amount,1,2.2)*10)/10
 if(z===1){
    s.mx=atlas.clientWidth*(.5-markets[s.area].x/100)*(s.zoom-1)
    s.my=atlas.clientHeight*(.5-markets[s.area].y/100)*(s.zoom-1)
 }
 if(s.zoom===1)resetMap()
 panBounds();drawMap()
}
function handle(action,index,sector,keyed){
 if(!action)return
 if(!['sound','commit','print','download'].includes(action))sound(action==='chooseMarket'||action==='chooseOption'?'pick':'open')
 switch(action){
  case 'example':case 'testDecision':{
    const sample=action==='example'
    if(!isCase||!sample&&!s.bank.t)return
    show('experiment',{sample,turn:Number.isInteger(index)?index:0,mode:sample?'classic':s.bank.mode})
    return
  }
  case 'labMode':case 'labTurn':case 'labPick':{
    if(page()!=='experiment')return
    const p={...stack.at(-1).i}
    if(action==='labMode')p.mode=index===0?'classic':'downturn'
    if(action==='labTurn'){p.turn=index;p.choice=undefined}
    if(action==='labPick')p.choice=index
    show('experiment',p,true)
    return
  }
  case 'edition':
    location.hash=isCase?'original':'bank'
    return
  case 'rateShift':
    if(![-50,0,50].includes(index)||!['forecast','stress'].includes(page()))return
    s.rateShift=index;show(page(),null,true);return
  case 'dismiss':case 'back':back();return
  case 'close':closePanel();return
  case 'chooseMarket':focusMarket(index,keyed);return
  case 'map':case 'sectors':s.view=action;resetMap();drawMap()
    if(keyed)atlas.querySelector('.map-tab[aria-pressed=true]')?.focus({preventScroll:true})
    return
  case 'chooseOption':case 'forecastPick':setAction(index);return
  case 'zoomIn':zoom(.4);return
  case 'zoomOut':zoom(-.4);return
  case 'fit':resetMap();drawMap();return
  case 'industry':show('industry',sector);return
  case 'commit':commitCurrent();return
  case 'next':finishQuarter();return
  case 'base':show('forecast',null,true);return
  case 'stress':show('stress',null,true);return
  case 'sound':{
    s.sound=!s.sound
    if(sheet.open)closePanel()
    persistNow();addHeader();sound('open');tell('Sound '+(s.sound?'on':'off'))
    if(keyed)hud.querySelector('[data-act=sound]').focus()
    return
  }
  case 'final':
    stack=[];show('final');return
  case 'resumeFrom':{
    if(!(index>=0&&index<s.bank.t))return
    const [area,action]=s.bank.plays[index]
    const restored=createSession(s.bank.mode,s.bank.plays.slice(0,index))
    s={...restored,area,action,sound:s.sound,lastBest:s.lastBest}
    persistNow();closePanel(false);paint()
    window.scrollTo({top:0,behavior:'instant'})
    tell('Returned to '+quarters[index])
    return
  }
  case 'classic':case 'downturn':
    if(!ended(s.bank)&&s.bank.t){show(action==='classic'?'restartClassic':'restartDownturn');return}
    startNew(action);return
  case 'startClassic':case 'startDownturn':startNew(action==='startClassic'?'classic':'downturn');return
  case 'download':downloadMemo(s);return
  case 'print':window.print();return
  default:show(action,index)
 }
}
document.addEventListener('click',e=>{
 if(by('game').hidden)return
 if(cancelClick&&e.detail>0){cancelClick=false;return}
 if(e.target===sheet){
  const r=sheet.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)back()
  return
 }
 const el=e.target.closest('button[data-act]')
 if(!el||el.disabled||sheet.open&&!sheet.contains(el))return
 handle(el.dataset.act,Number(el.dataset.i),el.dataset.sector,e.detail===0)
})
sheet.addEventListener('cancel',e=>{e.preventDefault();back()})
document.addEventListener('keydown',e=>{
 if(by('game').hidden)return
 if(e.key==='Escape'&&sheet.open){
    e.preventDefault()
    if(!e.repeat)back()
    return
 }
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||sheet.open)return
 const k=e.key.toLowerCase()
 if('123'.includes(k)&&k.length===1&&!ended(s.bank)){
   handle('chooseOption',orders[s.bank.t][Number(k)-1])
   desk.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
 }else if(k==='?'||k==='h')show('help')
 else if(k==='m'&&!ended(s.bank))show('markets')
 else if(k==='f'&&!ended(s.bank))show('forecast')
 else if(k==='g')show('goals')
 else if(k==='b'&&isCase)show('story',current(s))
 else if(k==='escape'&&s.zoom>1){resetMap();drawMap()}
 else if(k==='arrowleft'||k==='arrowright'){
    if(!e.target.closest('.city,.option'))return
    e.preventDefault()
    if(e.target.closest('.city')){
      const i=(Number(e.target.dataset.i)+(k==='arrowright'?1:5))%6
      atlas.querySelector('.city[data-i="'+i+'"]')?.focus({preventScroll:true})
    }else{
      const options=[...desk.querySelectorAll('.option')]
      options[(options.indexOf(e.target)+(k==='arrowright'?1:2))%3]?.focus()
    }
 }
})
atlas.addEventListener('pointerdown',e=>{
 if(!e.target.closest('.terrain')||s.zoom<=1||e.button!==0)return
 drag={x:e.clientX,y:e.clientY,mx:s.mx,my:s.my,id:e.pointerId,moved:false}
})
atlas.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!drag.moved&&Math.hypot(dx,dy)<5)return
 if(!drag.moved){
   atlas.setPointerCapture(e.pointerId)
   atlas.classList.add('dragging');drag.moved=true
 }
 s.mx=drag.mx+dx;s.my=drag.my+dy;reposition()
})
function endDrag(e){
 if(drag&&e.pointerId===drag.id){
   if(drag.moved){cancelClick=true;setTimeout(()=>{cancelClick=false},80)}
   drag=null;atlas.classList.remove('dragging')
 }
}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])atlas.addEventListener(ev,endDrag)
const links=new Map([['#briefing','story'],['#results','annual'],['#quarterly','quarterly'],['#canada','canada'],['#sources','sources'],['#case-study','experiment']])
function openLink(){
 const id=links.get(location.hash)
 if(!isCase||!id)return
 if(id==='experiment')show(id,{sample:true,mode:'classic',turn:0})
 else show(id,id==='story'?0:undefined)
}
const missions=initStudio({storage:store,sound,volume:()=>s.sound,toggle:()=>handle('sound'),tell})
function route(initial=false){
 if(!initial&&isCase===(location.hash==='#original')){location.reload();return}
 if(isCase&&missions.matches(location.hash)){
  if(sheet.open)closePanel(false)
  by('game').hidden=true
  missions.show(location.hash)
  return
 }
 if(by('game').hidden){
  missions.hide();by('game').hidden=false
  window.scrollTo({top:0,behavior:'instant'})
  document.title='Northern Ledger · Canadian G-SIB · '+(ended(s.bank)?'Board report':quarters[s.bank.t])
  by('headline')?.focus({preventScroll:true})
  initial=true
 }
 if(initial){
  if(s.result)show('result')
  else if(ended(s.bank))show('final')
 }
 if(isCase&&links.has(location.hash))openLink()
 else if(briefPages.includes(page())||page()==='experiment')back()
}
window.addEventListener('hashchange',()=>route())
window.addEventListener('resize',()=>{if(s.zoom!==1)reposition()})
paint()
persistNow()
route(true)
