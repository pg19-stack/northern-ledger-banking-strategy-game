import {missions} from './missions.js'
import {preview,replay,advance,sequence,readJournal,writeJournal,alternative} from './mission-engine.js'
import {money,value,delta,average,comparison,downloadReview} from './mission-report.js'
import {exercises,worksheet,results} from './exercises.js'
import {publicSources} from './sources.js'
import {icon,leaf} from './presentation.js'

const modes=[{id:'bank',name:'Run the bank',short:'Bank',icon:'landmark'},...missions,{id:'journey',name:'Strategy journey',short:'Journey',icon:'route'}]
export function navigation(id){
 return `<nav class="mode-tabs" aria-label="Game modes">${modes.map(m=>`<a href="#${m.id}" ${id===m.id?'aria-current="page"':''}>${icon(m.icon,17)}<span class="mode-long">${m.name}</span><span class="mode-short">${m.short}</span></a>`).join('')}</nav>`
}
const action=(id,label,glyph,cls='btn soft',extra='')=>`<button class="${cls}" data-run="${id}" ${extra}>${glyph?icon(glyph,18):''}${label}</button>`
const link=(hash,label,glyph='more',cls='btn primary')=>`<a class="${cls}" href="#${hash}">${label}${icon(glyph,18)}</a>`
const art=m=>`<div class="scene art-${m.id}" role="img" aria-label="${m.art}"></div>`
const progress=plays=>Array.from({length:4},(_,k)=>`<i class="${k<plays?'filled':k===plays?'live':''}"></i>`).join('')
const outcomeLabel=r=>r.win?'Mandate met':'Mandate missed'
const metCount=r=>r.met.filter(Boolean).length
const detail=(id,label,glyph)=>action(id,'',glyph,'utility',`title="${label}" aria-label="${label}"`)
function mast(id,run,volume,joined){
 const active=run&&!run.done
 return `<header class="mainbar">
  <a class="identity" href="#bank">${leaf}<span>Northern Ledger<small>Canadian G-SIB simulation</small></span></a>
  <div class="mission-clock">${active?`<strong>${joined?'Chapter '+(missions.indexOf(run.mission)+1)+' · ':''}Decision ${run.plays.length+1} of 4</strong><span class="ticks" aria-hidden="true">${progress(run.plays.length)}</span>`:`${icon(joined?'route':'compass')}<strong>${run?'Board review':'Strategy journey'}</strong>`}</div>
  <nav class="tools" aria-label="Mission controls">${run?action('history','Decisions','history','goals-btn','aria-label="Decisions and replay"'):''}
   ${detail('guide','How to play','help')}${detail('sound',volume?'Mute sound':'Turn sound on',volume?'sound':'mute')}${run?detail('reset','Restart '+(joined?'journey':'mission'),'restart'):''}
  </nav>
 </header>${navigation(id)}`
}
function hub(journal,available){
 const n=journal.journey.length,complete=n===16
 return `<div class="mission-wrap hub">
  <section class="hub-head">
   <div><div class="eyebrow">Four roles · One fictional Canadian bank</div>
    <h1 tabindex="-1">Strategy journey</h1>
    <p>Follow a claim from a storm-damaged home to the people and technology behind the bank. Each chapter changes the next one.</p></div>
   <div class="join-play">${link('journey/play',complete?'Read journey results':n?'Resume journey':'Play all four','route')}
    <small>${n?`${n} of 16 decisions made`:'16 linked decisions · About 12 minutes'}</small></div>
  </section>
  <div class="hub-sub"><h2>Or play a single mission</h2><span>4 decisions each · Separate saves</span></div>
  <div class="chapter-grid">${missions.map((m,i)=>{
   const r=replay(m,journal.single[i])
   return `<a class="chapter-card" href="#${m.id}">
    <div class="chapter-photo">${art(m)}<span>0${i+1}</span></div>
    <div class="chapter-copy">
     <div class="eyebrow">${icon(m.icon,18)}${m.role}</div>
     <h3>${m.name}</h3><p>${m.brief}</p>
     <div class="chapter-next">${r.done?'Review · '+r.score+'/100':r.plays.length?'Resume · '+r.plays.length+'/4':'Play mission'}${icon('more',18)}</div>
    </div>
   </a>`
  }).join('')}</div>
  <footer class="mission-foot"><span>${icon('info',16)}${available?'Progress stays in this browser.':'Storage unavailable. Progress lasts until you leave this page.'} The eight-quarter bank game has its own save.</span>${link('bank','Run the bank','landmark','journey-back')}</footer>
 </div>`
}
function indicatorStrip(run,plan){
 const m=run.mission
 return `<section class="mission-meters" aria-label="Results and goals">
 ${m.metrics.map((k,j)=>{
  const current=run.values[j],projected=plan?.step[j]??current
  const max=k.unit==='$M'?Math.max(75,projected,current):100
  return `<button data-run="guide" data-k="${missions.indexOf(m)}" class="mission-meter" title="${k.description}">
   <span class="meter-title"><span class="mode-long">${k.name}</span><span class="mode-short">${k.short}</span>${current>=k.goal?icon('good',16):''}</span>
   <span class="meter-values"><strong>${value(k,current)}</strong><span>Goal ${value(k,k.goal)}</span></span>
   <span class="target-line" aria-hidden="true"><i style="width:${current/max*100}%"></i><b style="left:${Math.min(current,projected)/max*100}%;width:${Math.abs(projected-current)/max*100}%" class="${projected<current?'decline':''}"></b><em style="left:${k.goal/max*100}%"></em></span>
  </button>`
 }).join('')}</section>`
}
function handoffText(run){
 const l=run.link
 if(!l)return ''
 const k=run.mission.metrics[l.to]
 return `<div class="carry"><strong>${icon('route',18)} From ${l.previous} · ${k.short} ${delta(k,l.delta)}</strong><p>${l.note}</p></div>`
}
function forecast(run,plan){
 const m=run.mission
 return `<div class="mission-forecast" aria-live="polite" aria-atomic="true">
 <div class="forecast-label">Projected results ${action('forecast','How it works','info','text-action')}</div>
 <div class="estimated">${m.metrics.map((k,j)=>{
  const n=plan.step[j]-run.values[j]
  return `<div><span>${k.short}</span><strong>${value(k,plan.step[j])}</strong><em class="${n<0?'negative':'positive'}">${delta(k,n)}</em></div>`
 }).join('')}</div>
 </div>`
}
function play(run,pick,team,joined,available){
 const m=run.mission,t=run.plays.length,stage=m.stages[t],plan=preview(run,pick,team)
 return `<div class="mission-wrap mission-play">
  <div class="mission-top"><div>
   <div class="eyebrow">${icon(m.icon,17)}${joined?`Chapter ${missions.indexOf(m)+1} · `:''}${m.name} · ${m.role}</div>
   <h1 tabindex="-1">${stage.title}</h1>
  </div><div class="mission-budget">${icon('wallet',24)}<div><span>Budget left</span><strong>${money(run.bank)}<small> / ${money(m.budget)}</small></strong></div></div></div>
  ${indicatorStrip(run,plan)}
  <div class="decision-grid">
   <section class="scenario" aria-label="Situation">
    <div class="play-photo">${art(m)}<span class="phase">${t+1} / 4 &nbsp; · &nbsp; ${stage.phase}</span></div>
    <div class="scene-story"><p>${stage.brief}</p>
     ${!t&&run.link?handoffText(run):''}
     <div class="decision-links">${action('clue','Read the brief','read','text-action')}${action('exercise',exercises[m.id].link,exercises[m.id].icon,'text-action')}</div>
    </div>
   </section>
   <section class="invest" aria-label="Make a decision">
    <div class="invest-heading"><h2>1. Choose an investment</h2><div class="reserve">${plan.reserve?'Keep '+money(plan.reserve)+' for later':'Final decision'}</div></div>
    <div class="spend-options" role="group" aria-label="Investment choices">${stage.choices.map((c,i)=>{
     const enough=preview(run,i,team).affordable
     return `<button class="spend-option" data-run="option" data-k="${i}" aria-pressed="${pick===i}" ${enough?'':'disabled'}>
      <span class="key-cap">${i+1}</span><span><strong>${c.name}</strong><span>${enough?c.detail:'Exceeds available funds'+(plan.reserve?' after the reserve':'')+'.'}</span></span>
      <b>${enough?'':icon('lock',14)}${money(c.cost)}</b>
     </button>`
    }).join('')}</div>
    <div class="invest-heading"><h2>2. Assign your team</h2>${action('guide','Goals','target','text-action')}</div>
    <div class="team-options" role="group" aria-label="Assign your team">${m.units.map((u,i)=>`<button data-run="team" data-k="${i}" aria-pressed="${team===i}"><strong>${u}</strong><span>${delta(m.metrics[i],m.focus[i])} ${m.metrics[i].short.toLowerCase()}</span></button>`).join('')}</div>
    ${forecast(run,plan)}
    <div class="decision-footer"><span>${money(plan.after)} left after spend</span>${action('commit',t===3?'Finish mission':'Commit decision','check','btn primary')}</div>
    ${available?'':'<p class="save-note">Storage unavailable. Keep this page open to retain progress.</p>'}
   </section>
  </div>
 </div>`
}
function timeline(r,start=0){
 return `<div class="play-timeline">${r.outcomes.map((o,i)=>`<div class="play-record">
  <div><strong>${i+1}. ${o.option.name}</strong><span>${r.mission.units[o.team]} · ${money(o.option.cost)}</span></div>
  ${action('rewind','Replay','restart','text-action',`data-k="${start+i}" aria-label="Replay ${r.mission.name} decision ${i+1}"`)}
  <p>${o.option.why}${o.note?' '+o.note:''}</p>
 </div>`).join('')||'<p>Commit the first decision to begin your record.</p>'}</div>`
}
function review(runs,joined){
 const r=runs.at(-1),m=r.mission,win=runs.every(x=>x.win)
 const count=runs.filter(x=>x.win).length
 const next=missions[missions.indexOf(m)+1]
 return `<div class="mission-wrap mission-end">
  <div class="eyebrow">${icon('report',18)} Board review · ${joined?'Strategy journey':m.name}</div>
  <div class="final-heading"><div><h1 tabindex="-1">${joined?(win?'All four mandates met':`${count} of 4 mandates met`):outcomeLabel(r)}</h1>
  <p>${joined?'Your score is the average across all four chapters.':`${metCount(r)} of 3 goals met · ${money(m.budget-r.bank)} invested of ${money(m.budget)}`}</p></div>
  <div class="score-seal">${icon(win?'trophy':'target',28)}<strong>${average(runs)}</strong><small>/100</small></div></div>
  <div class="review-actions">${action('download','Download board memo','download','btn primary')}${action('reset',joined?'Play again':'Restart mission','restart')}
  ${!joined&&next?link(next.id,'Next · '+next.name,'more','btn soft'):link('journey','Mission menu','route','btn soft')}</div>
  ${joined?`<div class="journey-scores">${runs.map((x,i)=>`<a href="#journey/play" data-run="jump" data-k="${i}">${icon(x.mission.icon,20)}${x.mission.name}<strong>${x.score}</strong><small>${metCount(x)} / 3 goals</small></a>`).join('')}</div>`:''}
  ${runs.map((x,i)=>`<section class="chapter-result" data-review="${i}">
   <div class="chapter-result-head">
    <div class="result-picture">${art(x.mission)}</div><div><div class="eyebrow">${joined?`Chapter ${i+1} · `:''}${outcomeLabel(x)} · ${x.score}/100</div><h2 tabindex="-1">${x.mission.name}</h2><p>${x.mission.brief}</p></div>
   </div>
   ${handoffText(x)}
   ${indicatorStrip(x)}
   <div class="review-detail">${comparison(x)}${action('rewind','Try from decision '+(alternative(x).turn+1),'restart','btn soft',`data-k="${i*4+alternative(x).turn}"`)}</div>
   <details><summary>Review all four decisions · ${money(x.bank)} remaining</summary>${timeline(x,i*4)}</details>
  </section>`).join('')}
  <footer class="mission-foot"><span>Fictional results in Canadian dollars. pp = percentage points.</span>${link('journey','Strategy journey','route','journey-back')}</footer>
 </div>`
}
function sources(m){
 return `<h3>Policy background</h3><ul class="sources">${m.refs.map(ref=>{
  const [title,author,url]=publicSources[ref]
  return `<li><a target="_blank" rel="noopener noreferrer" href="${url}">${title} ${icon('link',14)}</a> · ${author}</li>`
 }).join('')}</ul><p class="fine">Scenario, budgets and score targets are fictional. Public sources provide context only.</p>`
}
function explanation(run){
 return `<p>Choose an investment and give your delivery team one focus. The forecast combines both effects. A later event can change the result, depending on the work already done.</p>
 <p>All spending is in millions of Canadian dollars. The reserve covers the least expensive choice in each remaining decision. Your team is already funded.</p>
 ${run?`<h3>Meet all three goals</h3>${run.mission.metrics.map(k=>`<p><strong>${k.name} · ${value(k,k.goal)}</strong><br>${k.description}</p>`).join('')}`:''}
 <p>Use the exercise next to Read the brief to work through a smaller example with two adjustable inputs. These practice figures stay separate from the mission score.</p>
 <h3>How scoring works</h3><p>Each indicator is worth up to 30 points for moving from the standard opening level to its goal. Meet all three to earn 90, plus up to 10 for unspent budget. A miss scores at most 89. Percentage changes are shown in percentage points (pp).</p>
 <h3>Play a connected journey</h3>
 <p>In the 16-decision journey, file quality affects AI review coverage, active AI use affects staffing coverage and ready successors affect recovery tests. Meeting the relevant goal gives the next team +6 pp. Missing it gives −4 pp. All chapters stay playable. Standalone missions and the bank campaign save separately.</p>
 <p><strong>Keyboard</strong> &nbsp; 1–3 for investments, Q / W / E for team focus, H for help. Use Tab and Enter to commit. Escape closes this panel.</p>
 ${run?sources(run.mission):'<p class="fine">Every mission is an independent fictional exercise about a Canadian global systemically important bank (G-SIB). No institution sponsors this game.</p>'}`
}
function outcome(run,joined,next){
 const m=run.mission,o=run.outcomes.at(-1)
 return `<p><strong>${o.option.name} · ${money(o.option.cost)}</strong><br>${o.option.why}</p>
  ${o.note?`<div class="carry"><strong>${icon('activity',18)} What changed</strong><p>${o.note}</p></div>`:''}
  <div class="outcome-rows">${m.metrics.map((k,i)=>`<div>
    <span>${k.name}</span><strong>${value(k,o.before[i])} → ${value(k,o.values[i])}</strong>
    <em class="${o.values[i]>=o.before[i]?'positive':'negative'}">${delta(k,o.values[i]-o.before[i])}</em>
  </div>`).join('')}</div>
  <p class="fine">${m.units[o.team]} contributed ${delta(m.metrics[o.team],o.focus)} before any events or limits. ${money(o.after)} of ${money(m.budget)} remains.</p>
  ${run.done?`<h3>${metCount(run)} of 3 goals · ${run.score}/100</h3>${joined&&next?handoffText(next):''}`:''}`
}

export function initStudio({storage,sound,volume,toggle,tell}){
 const studio=document.getElementById('studio'),sheet=document.getElementById('missionSheet')
 const journal=readJournal(storage)
 const practice=Object.fromEntries(missions.map(m=>[m.id,exercises[m.id].inputs.map(s=>s.start)]))
 let id='',joined=false,idx=-1,runs=[],run=null,pick=0,team=0,available=!!storage,priorFocus=null
 const log=()=>joined?journal.journey:journal.single[idx]
 const selectStage=()=>{
  if(joined)runs=sequence(journal.journey)
  else runs=idx>=0?[replay(missions[idx],log())]:[]
  run=runs.at(-1)
  team=0
  pick=run&&!run.done?run.mission.stages[run.plays.length].choices.findIndex((_,i)=>preview(run,i,0).affordable):0
 }
 const save=()=>{
  available=writeJournal(storage,journal)
  if(!available)tell('Storage unavailable. Keep this page open to retain progress.')
 }
 function paint(focus=true){
  const body=!run?hub(journal,available):run.done?review(runs,joined):play(run,pick,team,joined,available)
  studio.innerHTML=mast(id,run,volume(),joined)+body
  document.title='Northern Ledger · '+(!run?'Strategy journey':run.done?'Board review':run.mission.name)
  if(focus){
   window.scrollTo({top:0,behavior:'instant'})
   studio.querySelector('h1').focus({preventScroll:true})
  }
 }
 function close(refocus=true){
  if(!sheet.open)return
  sheet.close()
  sheet.innerHTML=''
  document.body.classList.remove('locked')
  if(refocus&&priorFocus?.isConnected)priorFocus.focus({preventScroll:true})
  else if(refocus)studio.querySelector('h1')?.focus({preventScroll:true})
  priorFocus=null
 }
 function open(title,body,footer='',kicker='Strategy journey'){
  const active=sheet.open
  if(!active)priorFocus=document.activeElement
  sheet.innerHTML=`<div class="sheet-in">
   <div class="sheet-head"><div><span class="eyebrow">${kicker}</span><h2 id="mission-title" tabindex="-1">${title}</h2></div>${action('close','','close','square','aria-label="Close panel"')}</div>
   <div class="sheet-body" tabindex="0">${body}</div>
   <footer class="sheet-footer">${footer||action('close','Back to game','more','btn primary')}</footer>
  </div>`
  if(!active){document.body.classList.add('locked');sheet.showModal()}
  document.getElementById('mission-title').focus({preventScroll:true})
 }
 function choose(type,i,keyboard){
  if(!run||run.done)return
  if(type==='option'&&!preview(run,i,team)?.affordable)return
  if(type==='option')pick=i
  else team=i
  const plan=preview(run,pick,team)
  studio.querySelectorAll('[data-run="'+type+'"]').forEach(e=>e.setAttribute('aria-pressed',String(+e.dataset.k===i)))
  studio.querySelector('.mission-forecast').outerHTML=forecast(run,plan)
  studio.querySelector('.mission-meters').outerHTML=indicatorStrip(run,plan)
  studio.querySelector('.decision-footer span').textContent=money(plan.after)+' left after spend'
  if(keyboard)studio.querySelector(`[data-run="${type}"][data-k="${i}"]`).focus()
  sound('pick')
 }
 function commit(){
  if(!run||run.done||sheet.open)return
  const previous=advance(run,[pick,team])
  if(!previous)return
  log().push([pick,team])
  save();selectStage();paint()
  const next=previous.done&&!run.done?run:null
  const title=previous.done?outcomeLabel(previous):'Decision '+previous.plays.length+' in review'
  const label=next?'Start '+next.mission.name:run.done?'Read board review':'Next decision'
  open(title,outcome(previous,joined,next),action('close',label,'more','btn primary'),previous.mission.name+' · '+previous.mission.stages[previous.plays.length-1].phase)
  sound(previous.done?(previous.win?'success':'miss'):'close')
 }
 function handle(type,k,keyed){
  if(type==='option'||type==='team')return choose(type,k,keyed)
  if(type==='commit')return commit()
  if(type==='download')return downloadReview(runs)
  if(type==='close')return close()
  if(type==='sound'){
   toggle()
   studio.querySelector('[data-run="sound"]').outerHTML=detail('sound',volume()?'Mute sound':'Turn sound on',volume()?'sound':'mute')
   if(keyed)studio.querySelector('[data-run="sound"]').focus()
   return
  }
  sound('open')
  if(type==='guide')return open('How to play',explanation(runs.find(x=>x.mission===missions[k])??run))
  if(type==='jump'){
   const h=studio.querySelector(`[data-review="${k}"] h2`)
   h?.scrollIntoView({block:'center'});h?.focus({preventScroll:true});return
  }
  if(type==='exercise'||type==='clearExercise'){
   const m=run.mission,ex=exercises[m.id]
   if(type==='clearExercise')practice[m.id]=ex.inputs.map(s=>s.start)
   return open(ex.title,worksheet(ex,practice[m.id]),action('clearExercise','Reset inputs','restart')+action('close','Back to mission','more','btn primary'),m.name+' · Practice')
  }
  if(type==='clue'){
   const m=run.mission,stage=m.stages[run.plays.length]
   return open(stage.phase,`<p><strong>${m.brief}</strong></p><div class="carry"><strong>${icon('idea',18)} Watch for</strong><p>${stage.signal}</p></div><p>${m.hint}</p>${handoffText(run)}${sources(m)}`,'',m.name+' · Briefing')
  }
  if(type==='forecast'){
   const m=run.mission,plan=preview(run,pick,team)
   return open('What drives the estimate?',`<p>The estimate includes your investment and the team’s focus. Unforeseen effects from earlier decisions appear when you commit.</p>
    ${m.metrics.map((k,i)=>`<p><strong>${k.name} · ${value(k,plan.step[i])}</strong><br>Starting at ${value(k,run.values[i])}, the investment adds ${delta(k,plan.option.delta[i])}${team===i?' and the team adds '+delta(k,plan.focus):''}.</p>`).join('')}
    <p class="fine">Percentages and indices stay between 0 and 100. pp means percentage points. Dollar figures are in millions of CAD.</p>`,'',m.name)
  }
  if(type==='history')return open('Decisions & replay',runs.map((r,i)=>`<h3>${r.mission.name}${r.done?' · '+r.score+'/100':''}</h3>${handoffText(r)}${timeline(r,i*4)}`).join(''))
  if(type==='reset'||type==='rewind'){
   const n=type==='reset'?0:k
   const title=type==='reset'?'Restart '+(joined?'the journey':'this mission')+'?':'Replay decision '+(n%4+1)+'?'
   return open(title,`<p>${type==='reset'?'This clears the current '+(joined?'16-decision journey':'standalone mission')+'.':'This removes that decision and all later decisions in this '+(joined?'journey':'mission')+'. You can then change your investment and team.'} Your other saves stay intact.</p>`,
    action('close','Cancel')+action('resetTo',type==='reset'?'Restart':'Replay','restart','btn danger',`data-k="${n}" data-rewind="${type==='rewind'}"`))
  }
 }
 function click(e){
  const button=e.target.closest('[data-run]')
  if(!button||button.disabled||sheet.open&&!sheet.contains(button))return
  e.preventDefault()
  const k=Number(button.dataset.k)
  if(button.dataset.run==='resetTo'){
   const previous=button.dataset.rewind==='true'?log()[k]:null
   log().splice(k);save();close(false);selectStage()
   if(previous)[pick,team]=previous
   paint();return
  }
  handle(button.dataset.run,k,e.detail===0)
 }
 for(const el of [studio,sheet])el.addEventListener('click',click)
 sheet.addEventListener('input',e=>{
  const k=Number(e.target.dataset.slider)
  if(![0,1].includes(k)||!run)return
  const id=run.mission.id,ex=exercises[id],values=practice[id]
  values[k]=e.target.valueAsNumber
  const label=values[k]+ex.inputs[k].suffix
  e.target.setAttribute('aria-valuetext',label)
  sheet.querySelector('[data-reading="'+k+'"]').textContent=label
  sheet.querySelector('.work-result').outerHTML=results(ex,values)
 })
 sheet.addEventListener('cancel',e=>{e.preventDefault();close()})
 document.addEventListener('keydown',e=>{
  if(studio.hidden||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
  if(sheet.open){
   if(e.key==='Escape'){e.preventDefault();close()}
   return
  }
  const key=e.key.toLowerCase()
  if(key==='?'||key==='h')return handle('guide')
  if(!run||run.done||key.length!==1)return
  if('123'.includes(key))choose('option',Number(key)-1,true)
  else if('qwe'.includes(key))choose('team','qwe'.indexOf(key),true)
 })
 return {
  matches:hash=>hash==='#journey'||hash==='#journey/play'||missions.some(m=>hash==='#'+m.id),
  show(hash){
   close(false)
   joined=hash==='#journey/play'
   id=joined?'journey':hash.slice(1)
   idx=missions.findIndex(m=>m.id===id)
   studio.hidden=false;selectStage();paint()
  },
  hide(){
   close(false)
   studio.hidden=true
   studio.innerHTML=''
  }
 }
}
