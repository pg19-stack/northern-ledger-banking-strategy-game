import {isCase,spend} from './edition.js'
import {hierarchy,treemap,treemapSquarify} from 'd3-hierarchy'
import { markets, events, quarters, industries } from './campaign.js'
import { demand, policy, employment, growth, clusters, ended, verdict } from './economy.js'
import { icon,leaf,metrics,actionButton as btn,iconButton as ib,cityArt,banner,money,pct,signed,jobs,chip } from './presentation.js'

export const orders=[[0,1,2],[1,2,0],[0,2,1],[2,1,0],[1,0,2],[2,0,1],[1,2,0],[0,2,1]]
export function header(s){
  const b=s.bank, done=ended(b), i=done?b.t-1:b.t
  return `<header class="mainbar">
    <button class="identity" data-act="about" title="About Northern Ledger">${leaf}<span>Northern Ledger${isCase?'<small>Canadian G-SIB simulation</small>':''}</span></button>
    <button class="clock" data-act="history" title="Quarter history">
      <span class="sr-only">Quarter history</span>${icon('calendar',20)}<strong>${quarters[i]}</strong>
      <span class="ticks" aria-hidden="true">${quarters.map((_,j)=>`<i class="${j<b.t?'passed':j===i&&!done?'here':''}"></i>`).join('')}</span>
      <span class="sequence">${done?'Closed':(i+1)+' / 8'}</span>${b.mode==='downturn'?chip('Downturn','amber'):''}
    </button>
    <nav class="tools" aria-label="Game controls">
      ${btn('goals','Board goals','trophy','goals-btn','aria-label="Board goals"')}
      <span class="rule"></span>
      ${ib('help','How to play','help','utility')}
      ${ib('sound',s.sound?'Mute sound':'Turn sound on',s.sound?'sound':'mute','utility',`aria-pressed="${s.sound}"`)}
      ${ib('menu','Open game menu','menu','utility')}
    </nav>
  </header>`
}
export function meterBar(s){
 const b=s.bank,prev=s.rows.at(-2)?.bank
 return `<section class="meters" aria-label="Bank performance">${metrics.map((m,i)=>{
    const val=b[m.key], diff=prev?val-prev[m.key]:0
    const direction=(m.low?-1:1)*diff>0?'positive':'negative'
    const trend=prev&&Math.abs(diff)>(m.key==='loss'?.5:.005)?`<span class="delta ${direction}">${m.delta(diff)}</span>`:''
    const value=(isCase&&!b.t&&m.key==='capital'?pct(val):m.fmt(val)).replace(/( bps|\/100|B)$/,'<small>$1</small>')
    return `<button class="meter meter-${m.key}" data-act="metric" data-i="${i}" title="${m.title} · View details">
      <span class="instrument">${icon(m.icon,24)}</span><span class="reading">
        <span class="metric-name"><span class="wide">${m.title}${isCase&&!b.t&&i<4?'<em>FY26</em>':''}</span><span class="narrow">${m.brief}</span></span>
        <span class="stat-line"><strong>${value}</strong>${trend}</span>
      </span></button>`
 }).join('')}</section>`
}
export function mapToolbar(s){
 const i=ended(s.bank)?s.bank.t:Math.min(s.bank.t+1,8)
 return `<div class="map-head">
    <div class="tabset" role="group" aria-label="Map view">
      ${btn('map','Map','map','map-tab',`aria-pressed="${s.view==='map'}"`)}
      ${btn('sectors','Sectors','tiles','map-tab',`aria-pressed="${s.view==='sectors'}"`)}
    </div>
    <button class="policy" data-act="rates" title="${isCase&&i>1?'Simulated':'Bank of Canada'} policy rate ${pct(policy[i].rate,2)}. Inspect rate path">${icon('landmark',18)}<span>${isCase?(i>1?'Sim. rate':'BoC rate'):'Policy rate'}</span> <strong>${pct(policy[i].rate,2)}</strong>${icon('info',15)}<span class="sr-only">Inspect rate path</span></button>
 </div>`
}
const routePath='M166 460 Q245 401 385 483 Q510 409 648 571 Q858 522 971 706 Q1040 565 1143 558 Q1230 532 1349 606'
export function mapLayer(s){
 return `<div class="terrain" id="terrain">
    <div class="map-canvas" id="mapCanvas" style="--zoom:${s.zoom};--mx:${s.mx}px;--my:${s.my}px">
      <svg class="routes" viewBox="0 0 1536 1024" preserveAspectRatio="none" aria-hidden="true">
       <path d="${routePath}" class="route-shadow"/><path d="${routePath}" class="route"/>
      </svg>
      ${markets.map((m,i)=>{
        const chosen=i===s.area, visits=s.bank.plays.filter(p=>p[0]===i).length
        return `<button class="city pin${i}" data-act="chooseMarket" data-i="${i}" aria-pressed="${chosen}" title="${m.name} · ${visits} prior campaigns" style="--x:${m.x}%;--y:${m.y}%">
          <span class="aura"></span>${cityArt(i)}<span class="nameplate">${chosen?icon('check',14):''}${m.city}${visits?`<sup>${visits}</sup><span class="sr-only"> prior campaigns</span>`:''}</span><span class="sr-only">Focus on ${m.name}</span>
        </button>`
      }).join('')}
      <div class="gulls" aria-hidden="true"><i></i><i></i><i></i></div>
    </div>
   </div>
   <div class="zoom-pad" role="group" aria-label="Map zoom">
      ${ib('zoomIn','Zoom in','plus','zoom',s.zoom>=2.2?'disabled':'')}
      ${ib('zoomOut','Zoom out','minus','zoom',s.zoom<=1?'disabled':'')}
      ${s.zoom>1?ib('fit','Reset map','expand','zoom'):''}
   </div>`
}
export function marketDock(s){
 const b=s.bank,m=markets[s.area]
 if(ended(b))return `<section class="focus-dock closed-dock">${icon('trophy',26)}<strong>${verdict(b).title}</strong>${btn('final','Board report','report','btn gold')}</section>`
 const data=demand(b,s.area)
 return `<section class="focus-dock" aria-label="Chosen market">
   <button class="active-market" data-act="markets" title="Choose a market for your $${spend}M budget">
     <span class="focus-glyph">${icon('aim',24)}</span>
     <span class="active-copy"><span class="dock-label">$${spend}M market focus</span><strong>${m.short} ${icon('down',17)}</strong></span>
   </button>
   <button class="d-item" data-act="marketDetail"><span class="dock-label">New lending</span><strong class="mint">+${money(data.volume)}</strong></button>
   <button class="d-item" data-act="marketDetail"><span class="dock-label">Local risk</span><strong>${m.risk} bps</strong></button>
   <button class="d-item share" data-act="marketDetail"><span class="dock-label">Book share</span><strong>${pct(data.exposure)}</strong></button>
   ${ib('marketDetail','Market details and budget impact','info','dock-info')}
  </section>`
}
export function sectorView(s){
 const m=markets[s.area], t=ended(s.bank)?s.bank.t-1:s.bank.t, active=events[t].sectors, data=employment[m.id]
 const nodes=hierarchy({children:Object.keys(industries).map(id=>({id,value:data[id][1]}))}).sum(d=>d.value||0).sort((a,b)=>b.value-a.value)
 treemap().size([960,460]).tile(treemapSquarify.ratio(1.1))(nodes)
 return `<section class="sector-view"><div class="sector-intro"><div><div class="eyebrow">${isCase?'Nov 2026':'2023'} employment</div><h2>${m.short}<span class="year-inline"> · ${isCase?'Nov ’26':'2023'} jobs</span></h2></div><button class="subtle" data-act="markets">Change market ${icon('down',16)}</button></div>
    <div class="tree" role="group" aria-label="Area shows employment. Colour shows growth from ${isCase?'November 2025':'2022'}.">
    ${nodes.leaves().map(n=>{
      const k=n.data.id, change=growth(data[k]), special=active.includes(k)
      const short={industry:'Mfg.',resources:'Resources',trade:'Trade',transport:'Transport',finance:'Finance',services:'Public',business:'Business',consumer:'Consumer',building:'Building'}
      const colour=change<0?'#984934':change<2?'#3f6771':change<4?'#116b61':'#0c5041'
      return `<button data-act="industry" data-sector="${k}" class="block ${special?'hot':''} ${(n.x1-n.x0)<155?'slender':''}" style="left:${n.x0/9.6}%;top:${n.y0/4.6}%;width:${(n.x1-n.x0)/9.6}%;height:${(n.y1-n.y0)/4.6}%;--tile:${colour};--ratio:${n.value/nodes.leaves()[0].value*100}%" title="${industries[k][1]} · ${jobs(n.value)} jobs · ${signed(change)}% vs ${isCase?'Nov 2025':'2022'}">
        <span>${special?icon('star',14):''}<span class="long-sector">${industries[k][0]}</span><span class="short-sector">${short[k]}</span></span><b>${jobs(n.value)}</b><small>${signed(change)}%</small><span class="sr-only">View ${industries[k][1]} local employment details</span></button>`
    }).join('')}</div>
    <p class="tree-key"><span class="key-area">Area shows jobs. </span> ${chip('Growth','green')} ${chip('Decline','red')} vs ${isCase?'Nov 2025':'2022'}. ${icon('star',14)} ${events[t].hot} affect demand.</p>
    <div class="source-note">Statistics Canada · Labour Force Survey <button class="link" data-act="about">Sources</button></div></section>`
}
export function mapContent(s){
 return `${mapToolbar(s)}${s.view==='map'?mapLayer(s):sectorView(s)}${marketDock(s)}`
}
export function strategy(s){
 const t=ended(s.bank)?s.bank.t-1:s.bank.t
 if(ended(s.bank)){
   const v=verdict(s.bank)
   return `<div class="artwrap">${banner(t)}</div><div class="desk-body finish-card"><span class="eyebrow">Board verdict</span><h1>${v.title}</h1><strong class="finish-score">${v.score}<small> / 1,000</small></strong><p>${v.passed} of 5 objectives met in ${s.bank.t} quarters.</p>${btn('final','View board report','report','btn primary')}${btn('new','Play again','restart','btn soft')}</div>`
 }
 const event=events[t]
 const art=banner(t).replace('aria-label=""','aria-label="'+event.scene+'"')
 return `<div class="artwrap">${art}<span class="brief-mark">${icon('news',16)} ${isCase?'Simulation · '+event.category:'Quarterly brief'}</span></div>
   <div class="desk-body">
    <div class="intro"><h1 id="headline" tabindex="-1">${event.title}</h1><p>${event.text}</p></div>
    <div class="choice-group" role="group" aria-label="Choose the bank’s response">
     ${orders[t].map((i,j)=>{
       const o=event.options[i],active=i===s.action
       return `<button type="button" class="option" data-act="chooseOption" data-i="${i}" aria-pressed="${active}" aria-keyshortcuts="${j+1}">
         <span class="opt-icon">${icon(o.icon,22)}</span><span class="opt-text"><strong>${o.name}</strong><span>${o.detail}</span></span>
         <span class="mark">${icon('check',15)}</span>
       </button>`
     }).join('')}
    </div>
    <footer class="quarter-actions">
       ${btn('forecast','Forecast','forecast','btn forecast-btn')}
       ${btn('commit','End quarter','check','btn primary confirm')}
    </footer>
   </div>`
}
