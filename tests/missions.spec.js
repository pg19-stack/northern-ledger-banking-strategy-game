import {test,expect} from '@playwright/test'
import {readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {loadDocument} from './browser.mjs'
import {missions} from '../src/missions.js'
import {exercises} from '../src/exercises.js'
import {journalKey} from '../src/mission-engine.js'

const evidence=process.env.EVIDENCE
const shots=async(page,id,fullPage=false)=>{
 if(evidence)await page.screenshot({path:join(evidence,`mission-${id}.png`),animations:'disabled',fullPage})
}
const routes=[
 [[2,0],[1,0],[1,1],[1,1]],[[1,0],[1,0],[2,0],[2,1]],
 [[0,0],[2,0],[2,0],[2,0]],[[0,0],[1,1],[2,1],[2,1]]
]
const solutions=[[80,48],[80,25],[40,32],[2,3]]
const go=async(p,id)=>{
 await p.locator(`.mode-tabs:visible a[href="#${id}"]`).click()
 // A hash link changes the URL before the browser dispatches hashchange.
 await expect(p.locator(`.mode-tabs:visible a[href="#${id}"]`)).toHaveAttribute('aria-current','page')
}
const button=(p,act)=>p.locator(`[data-run="${act}"]:visible`).first()
const dismiss=p=>p.locator('#missionSheet footer [data-run="close"]')
const problems=new WeakMap()
test.beforeEach(async({page:p})=>{
 const issues=[]
 problems.set(p,issues)
 p.on('pageerror',err=>issues.push(err.message))
 p.on('request',req=>{if(req.url().startsWith('http'))issues.push(req.url())})
 await p.evaluate(()=>{
   const db=new Map()
   Object.defineProperty(window,'localStorage',{configurable:true,value:{setItem:(k,v)=>db.set(k,v),getItem:k=>db.get(k)??null}})
 })
 await loadDocument(p)
 await p.evaluate(()=>document.fonts.ready)
})
test.afterEach(async({page:p})=>expect(problems.get(p)).toEqual([]))
async function choose(p,i,j,touch=false){
 const option=p.locator(`.spend-option[data-k="${i}"]`)
 const team=p.locator(`.team-options button[data-k="${j}"]`)
 if(touch){await option.tap();await team.tap()}
 else{await p.keyboard.press(String(i+1));await p.keyboard.press('qwe'[j])}
 await expect(option).toHaveAttribute('aria-pressed','true')
 await expect(team).toHaveAttribute('aria-pressed','true')
 const commit=button(p,'commit')
 if(touch)await commit.tap()
 else{await commit.focus();await p.keyboard.press('Enter')}
 await expect(p.locator('#missionSheet')).toBeVisible()
 await expect(p.locator('.outcome-rows>div')).toHaveCount(3)
 await expect(p.locator('#missionSheet')).not.toContainText(/undefined|NaN|Infinity/)
}
async function exercise(p,i){
 const before=await p.locator('.mission-meters').innerText()
 await button(p,'exercise').click()
 await expect(p.locator('#mission-title')).toHaveText(exercises[missions[i].id].title)
 await expect(p.locator('.work-feedback')).not.toHaveClass(/complete/)
 for(const [k,value] of solutions[i].entries()){
   await p.locator(`[data-slider="${k}"]`).fill(String(value))
 }
 await expect(p.locator('.work-feedback.complete')).toBeVisible()
 await expect(p.locator('.work-indicators .achieved')).toHaveCount(3)
 await shots(p,missions[i].id+'-exercise')
 await button(p,'clearExercise').click()
 await expect(p.locator('.work-feedback')).not.toHaveClass(/complete/)
 await p.keyboard.press('Escape')
 await expect(p.locator('.mission-meters')).toHaveText(before.replaceAll('\n',' '),{useInnerText:true})
}
test('Four independent mandates with keyboard control, practical exercises, feedback and downloaded memos',async({page:p})=>{
 test.setTimeout(125000)
 await go(p,'journey')
 await expect(p.locator('.chapter-card')).toHaveCount(4)
 await shots(p,'hub',true)
 for(const [i,m] of missions.entries()){
  await go(p,m.id)
  await expect(p.locator('#studio h1')).toHaveText(m.stages[0].title)
  await shots(p,m.id,true)
  await exercise(p,i)
  await button(p,'clue').click()
  await expect(p.locator('#missionSheet a')).toHaveCount(m.refs.length)
  await p.keyboard.press('Escape')
  await button(p,'forecast').click()
  await expect(p.locator('#mission-title')).toContainText('estimate')
  await dismiss(p).click()
  for(const [turn,[pick,team]] of routes[i].entries()){
   await expect(p.locator('#studio h1')).toHaveText(m.stages[turn].title)
   await choose(p,pick,team)
   await dismiss(p).click()
  }
  await expect(p.locator('.final-heading h1')).toHaveText('Mandate met')
  await expect(p.locator('.score-seal strong')).toHaveText(String([98,100,99,99][i]))
  const ready=p.waitForEvent('download')
  await button(p,'download').click()
  const file=await ready
  expect(file.suggestedFilename()).toBe('Northern-Ledger-'+m.id+'-memo.html')
  const text=await readFile(await file.path(),'utf8')
  expect(text).toContain(m.stages[0].choices[routes[i][0][0]].name)
  expect(text).not.toMatch(/<script|NaN|undefined/)
 }
 await go(p,'journey')
 await expect(p.locator('.chapter-next')).toHaveText(['Review · 98/100','Review · 100/100','Review · 99/100','Review · 99/100'])
 await expect(p.locator('.join-play')).toContainText('Play all four')
})
test('Complete a linked journey, persist all chapters, print the board packet and replay a prior handoff',async({page:p},info)=>{
 test.setTimeout(110000)
 await go(p,'journey')
 await p.locator('.join-play a').click()
 for(const [i,route] of routes.entries()){
  await expect(p.locator('#studio h1')).toHaveText(missions[i].stages[0].title)
  if(i)await expect(p.locator('.scenario .carry')).toContainText('+6 pp')
  for(const [t,tuple] of route.entries()){
   await choose(p,...tuple)
   if(t===3&&i<3)await expect(p.locator('#missionSheet .carry').last()).toContainText('From '+missions[i].name)
   if(i===0&&t===3)await shots(p,'handoff')
   await dismiss(p).click()
  }
  if(i===1){
   await go(p,'bank')
   await expect(p.locator('.clock strong')).toHaveText('Q1 FY27')
   await go(p,'journey')
   await expect(p.locator('.join-play small')).toContainText('8 of 16')
   await p.locator('.join-play a').click()
   await loadDocument(p)
  }
 }
 await expect(p.locator('.final-heading h1')).toHaveText('All four mandates met')
 await expect(p.locator('.score-seal strong')).toHaveText('99')
 await expect(p.locator('.chapter-result')).toHaveCount(4)
 await shots(p,'report',true)
 const ready=p.waitForEvent('download')
 await button(p,'download').click()
 const memo=await readFile(await (await ready).path(),'utf8')
 expect(memo).toContain('Overall 99/100')
 expect(memo).not.toMatch(/undefined|NaN|Infinity|<script/)
 if(evidence)await writeFile(join(evidence,'journey-sample-memo.html'),memo)
 const report=await p.context().newPage()
 await report.setContent(memo)
 const pdf=await report.pdf({path:evidence?join(evidence,'journey-board.pdf'):info.outputPath('journey.pdf'),format:'Letter',printBackground:true,preferCSSPageSize:true})
 expect(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(4)
 await report.close()
 await p.locator('.journey-scores a').nth(2).click()
 await expect(p.locator('[data-review="2"] h2')).toBeFocused()
 await p.locator('[data-review="1"] summary').click()
 await p.locator('[data-review="1"] .play-record').nth(1).locator('button').click()
 await button(p,'resetTo').click()
 await expect(p.locator('#studio h1')).toHaveText(missions[1].stages[1].title)
 expect(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).journey.length,journalKey)).toBe(5)
 await button(p,'reset').click()
 await dismiss(p).click()
 await expect(p.locator('#studio h1')).toHaveText(missions[1].stages[1].title)
 await button(p,'reset').click()
 await button(p,'resetTo').click()
 await expect(p.locator('#studio h1')).toHaveText(missions[0].stages[0].title)
})
test('A miss and a blocked purchase explain the consequences and leave the bank save intact',async({page:p})=>{
 await p.keyboard.press('2')
 await p.locator('#desk [data-act=commit]').click()
 await p.locator('#sheet [data-act=next]').click()
 await go(p,'insurance')
 await p.keyboard.press('2')
 await expect(p.locator('.decision-footer span')).toContainText('$25M')
 await expect(p.locator('.estimated').first()).toContainText('53%')
 await choose(p,1,0);await dismiss(p).click()
 await choose(p,2,1);await dismiss(p).click()
 await expect(p.locator('.spend-option').first()).toBeDisabled()
 await expect(p.locator('.spend-option').first()).toContainText('reserve')
 await go(p,'bank')
 await expect(p.locator('.clock strong')).toHaveText('Q2 FY27')
 await go(p,'journey')
 await p.locator('.join-play a').click()
 for(let j=0;j<4;j++){
  await choose(p,0,0)
  if(j===3)await expect(p.locator('#missionSheet .carry').last()).toContainText('−4 pp')
  await dismiss(p).click()
 }
 await expect(p.locator('.mission-meter').nth(1)).toContainText('46%')
 await go(p,'insurance')
 await expect(p.locator('#studio h1')).toHaveText(missions[0].stages[2].title)
 await button(p,'reset').click()
 await button(p,'resetTo').click()
 for(let j=0;j<4;j++){await choose(p,0,0);await dismiss(p).click()}
 await expect(p.locator('.final-heading h1')).toHaveText('Mandate missed')
 await expect(p.locator('.review-note')).toContainText('One way to improve')
 await go(p,'bank')
 await expect(p.locator('.clock strong')).toHaveText('Q2 FY27')
})

test.describe('Mobile missions',()=>{
 test.use({isMobile:true,hasTouch:true,viewport:{width:390,height:844}})
 test('Play a mandate by touch, rotate, follow the menu and check the reset guard',async({page:p})=>{
  await p.locator('#game [href="#journey"]').tap()
  await expect(p.locator('.hub h1')).toHaveText('Strategy journey')
  await shots(p,'phone-menu',true)
  await p.locator('.chapter-card[href="#technology"]').tap()
  await shots(p,'phone-tech',true)
  await button(p,'exercise').tap()
  await expect(p.locator('.work-controls')).toBeVisible()
  await dismiss(p).tap()
  for(const [j,tuple] of routes[3].entries()){
   await choose(p,...tuple,true)
   if(j===1)await p.setViewportSize({width:844,height:390})
   if(j===2)await p.setViewportSize({width:390,height:844})
   await expect(dismiss(p)).toBeInViewport()
   await dismiss(p).tap()
  }
  await expect(p.locator('.score-seal strong')).toHaveText('99')
  await button(p,'reset').tap()
  await dismiss(p).tap()
  await expect(p.locator('.score-seal strong')).toHaveText('99')
  await p.locator('#studio .mode-tabs [href="#bank"]').tap()
  await expect(p.locator('#game')).toBeVisible()
 })
 test('Four cases, four worksheets and all navigation stay inside phone and desktop viewports',async({page:p})=>{
  test.setTimeout(125000)
  const issues=[]
  const layouts=[[320,568],[360,780],[390,844],[540,720],[768,1024],[844,390],[970,700],[1024,768],[1366,768],[1920,1080]]
  for(const [width,height] of layouts){
   await p.setViewportSize({width,height})
   for(const id of ['journey',...missions.map(m=>m.id)]){
    await go(p,id)
    await expect(p.locator(`#studio .mode-tabs a[href="#${id}"]`)).toHaveAttribute('aria-current','page')
    const clipped=await p.evaluate(()=>{
      const problems=[],els=document.querySelectorAll('#studio .mainbar,#studio .mode-tabs,#studio .chapter-copy,.spend-option,.team-options button,.mission-meter,.decision-footer,.decision-links,.invest,.join-play,.estimated,.mission-wrap')
      for(const e of els)if(e.clientWidth&&e.scrollWidth>e.clientWidth+2)problems.push([e.className,e.scrollWidth-e.clientWidth])
      if(document.documentElement.scrollWidth>innerWidth+1)problems.push('whole page')
      return problems
    })
    if(clipped.length)issues.push([id,width,clipped])
    if(id==='journey')continue
    await button(p,'exercise').tap()
    const bad=await p.evaluate(()=>Array.from(document.querySelectorAll('#missionSheet .sheet-body,#missionSheet .sheet-head,#missionSheet .sheet-footer,.work-controls,.work-indicators,.work-indicators>div')).filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.className))
    if(bad.length)issues.push([id,width,'exercise',bad])
    await expect(dismiss(p)).toBeInViewport()
    await dismiss(p).tap()
   }
  }
  expect(issues,JSON.stringify(issues)).toEqual([])
 })
})
test('Blocked browser storage keeps the current game playable in memory',async({page:p})=>{
 await p.evaluate(()=>Object.defineProperty(window,'localStorage',{configurable:true,get(){throw Error('Unavailable')}}))
 await loadDocument(p)
 await go(p,'people')
 await expect(p.locator('.save-note')).toBeVisible()
 await choose(p,0,0)
 await dismiss(p).click()
 await go(p,'bank')
 await go(p,'people')
 await expect(p.locator('#studio h1')).toHaveText(missions[2].stages[1].title)
})
