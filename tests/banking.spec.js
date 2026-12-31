import {test,expect} from '@playwright/test'
import {readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {loadDocument,gameDocument} from './browser.mjs'
import {caseEvents} from '../src/decisions.js'
import {publicSources} from '../src/sources.js'
import {orders} from '../src/board.js'
const path=[[3,1],[1,1],[4,1],[0,1],[2,1],[5,1],[3,2],[1,1]]
const earnings={classic:[5781,5941,6285,6140,6348,6419,6585,6734],downturn:[5735,5848,6144,5949,5962,6075,6384,6628]}
const errors=new WeakMap()
const evidence=process.env.EVIDENCE
const snap=async(p,n)=>{if(evidence)await p.screenshot({path:join(evidence,'bank-'+n+'.png'),animations:'disabled'})}
const ctl=(p,action)=>p.locator(`#sheet [data-act=${action}]`).first()
const hit=(p,action)=>ctl(p,action).click()
test.beforeEach(async({page:p})=>{
 const issues=[];errors.set(p,issues)
 p.on('pageerror',err=>issues.push(err.message))
 p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,180))})
 p.on('requestfailed',r=>{if(r.url().startsWith('http'))issues.push(r.url().slice(0,85))})
 await loadDocument(p)
 await p.evaluate(()=>document.fonts.ready)
 await expect(p.locator('.clock strong')).toHaveText('Q1 FY27')
 await expect(p.locator('.meter-capital strong')).toHaveText('13.4%')
})
test.afterEach(async({page})=>expect(errors.get(page)).toEqual([]))
async function play(p,mode,touch=false){
 const activate=el=>touch?el.tap():el.click()
 for(const [i,[market,pick]] of path.entries()){
   await expect(p.locator('#headline')).toHaveText(caseEvents[i].title)
   await expect(p.locator('.clock strong')).toHaveText(`Q${i%4+1} FY${27+Math.floor(i/4)}`)
   await expect(p.locator('.dispatch')).toHaveAttribute('data-i',String(i))
   const pin=p.locator(`.city[data-i="${market}"]`)
   if(await pin.getAttribute('aria-pressed')!=='true')await activate(pin)
   if(touch)await activate(p.locator(`.option[data-i="${pick}"]`))
   else await p.keyboard.press(String(orders[i].indexOf(pick)+1))
   await expect(p.locator('.option[aria-pressed=true] strong')).toHaveText(caseEvents[i].options[pick].name)
   if(!touch)await snap(p,'choice-'+(i+1))
   await activate(p.locator('#desk [data-act=commit]'))
   await expect(p.locator('#sheet-title')).toHaveText('Quarter closed')
   await expect(p.locator('.quarter-result strong').first()).toHaveText('$'+earnings[mode][i].toLocaleString('en-CA')+'M')
   await expect(p.locator('.sheet-body')).not.toContainText(/undefined|NaN|Infinity/)
   if(i===0){
      await activate(p.locator('#sheet summary').first())
      await expect(p.locator('details[open] tbody tr')).toHaveCount(3)
      await activate(ctl(p,'story'))
      await expect(p.locator('.article-title')).toHaveText(caseEvents[0].headline)
      await activate(ctl(p,'back'))
      await expect(p.locator('#sheet-title')).toHaveText('Quarter closed')
   }
   if(i===3){
     await expect(p.locator('.year-check')).toContainText('fictional FY2026 baseline')
     await p.locator('.year-check').scrollIntoViewIfNeeded()
     if(!touch)await snap(p,'checkpoint')
     await activate(p.locator('.year-check [data-act=annual]'))
     await expect(p.locator('.history-bar')).toHaveCount(3)
     await activate(ctl(p,'back'))
     await expect(p.locator('.year-check')).toBeVisible()
   }
   await activate(ctl(p,'next'))
 }
 await expect(p.locator('.grade b')).toHaveText(touch?'849':'902')
 await expect(p.locator('.goal-row.met')).toHaveCount(5)
 await expect(p.locator('.memo .record')).toHaveCount(8)
 await expect(p.locator('.memo')).not.toContainText(/NaN|undefined|Infinity/)
}
test('G-SIB full mandate, first-year review, memo, PDF and replay',async({page:p},info)=>{
 await play(p,'classic')
 await snap(p,'report')
 await hit(p,'testDecision')
 await expect(p.locator('#sheet-title')).toHaveText('Test one change')
 await expect(p.locator('.lab-summary b')).toHaveText('+$972M')
 await hit(p,'back')
 await expect(p.locator('.grade b')).toHaveText('902')
 const ready=p.waitForEvent('download')
 await hit(p,'download')
 const file=await ready
 expect(file.suggestedFilename()).toBe('Northern-Ledger-Board-Memo-Canadian-GSIB-classic.html')
 const raw=await readFile(await file.path(),'utf8')
 expect(raw).toContain('All five targets met')
 expect(raw).toContain('All financial figures and outcomes are simulated')
 expect(raw).toContain('Fictional Canadian G-SIB')
 expect(raw).not.toMatch(/<script/i)
 if(evidence)await writeFile(join(evidence,'bank-sample-memo.html'),raw)
 const pdf=await p.pdf({path:evidence?join(evidence,'bank-board.pdf'):info.outputPath('bank.pdf'),format:'Letter',printBackground:true})
 expect(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(2)
 await p.locator('.record').first().click()
 await expect(p.locator('#sheet-title')).toHaveText('Quarter in review')
 await hit(p,'retry')
 await expect(p.locator('#sheet-title')).toContainText('Q1 FY27')
 await hit(p,'back')
 await expect(p.locator('#sheet-title')).toHaveText('Quarter in review')
})
test('eight linked decision briefs, two result periods, nine charts and all public citations',async({page:p})=>{
 await p.keyboard.press('b')
 await snap(p,'briefing')
 await expect(p.locator('.renewal-chart tbody tr')).toHaveCount(4)
 await expect(p.locator('.renewal-chart tbody tr').first()).toContainText('9%')
 await p.locator('.renewal-chart').scrollIntoViewIfNeeded()
 await snap(p,'renewals')
 for(const [i,e] of caseEvents.entries()){
    await expect(p.locator('.article-title')).toHaveText(e.headline)
    await expect(p.locator('article .ref')).toHaveCount(e.sources.length)
    if(i<7)await p.locator('.story-nav .page-btn:not(.prev)').click()
 }
 await expect(p.locator('.story-nav .page-btn:not(.prev)')).toBeDisabled()
 await hit(p,'annual')
 await expect(p.locator('.history-bar strong').last()).toHaveText('$22,600M')
 await expect(p.locator('.segments tbody tr')).toHaveCount(7)
 await snap(p,'annual')
 for (const count of [3,4]){
   if(count===4){
     await p.locator('.period-switch [data-act=quarterly]').click()
     await expect(p.locator('.history-bar strong').last()).toHaveText('$5,790M')
     await snap(p,'quarterly')
   }
   await expect(p.locator('.history-bar')).toHaveCount(count)
   for(const i of [1,2,3,4,5,6,7,8,0]){
     await p.locator('.metric-picker button').nth(i).click()
     await expect(p.locator('.metric-picker [aria-pressed=true]')).toHaveAttribute('data-i',String(i))
     await expect(p.locator('figcaption')).toContainText(await p.locator('.metric-picker button').nth(i).innerText())
     await expect(p.locator('.metric-comment')).not.toContainText(/undefined|NaN/)
     await expect(p.locator('.metric-comment')).not.toBeEmpty()
   }
   await p.locator('.results-story summary').click()
   await expect(p.locator('.period-table tbody tr')).toHaveCount(9)
 }
 await hit(p,'canada')
 await expect(p.locator('.story')).toContainText('2.75%')
 await expect(p.locator('blockquote')).toContainText('Mark Carney')
 await snap(p,'canada')
 await hit(p,'sources')
 const urls=await p.locator('.library .ref').evaluateAll(nodes=>nodes.map(n=>n.href).sort())
 expect(urls).toEqual(Object.values(publicSources).map(x=>x[2]).sort())
 await hit(p,'back')
 await expect(p.locator('#sheet')).not.toBeVisible()
})
test('a rate what-if and credit stress change forecasts without changing the campaign rate',async({page:p})=>{
 await p.keyboard.press('2')
 await p.keyboard.press('f')
 const amount=p.locator('.outlook b').first()
 const opening=await amount.textContent()
 await p.locator('[data-act=rateShift][data-i="50"]').click()
 await expect(amount).not.toHaveText(opening)
 await expect(ctl(p,'commit')).toHaveText('End at 2.75%')
 const adjusted=await amount.textContent()
 await hit(p,'stress')
 await expect(amount).not.toHaveText(adjusted)
 await snap(p,'stress')
 await hit(p,'base')
 await expect(amount).toHaveText(adjusted)
 await p.locator('[data-act=rateShift][data-i="-50"]').click()
 await expect(amount).not.toHaveText(adjusted)
 await hit(p,'commit')
 await expect(p.locator('.quarter-result strong').first()).toHaveText('$5,781M')
 await hit(p,'next')
 await p.locator('[data-act=rates]').click()
 await expect(p.locator('.rate-strip .active')).toContainText('3.00%')
})
test('Canadian credit book, jobs, early intervention, reset and local save recovery',async({page:p})=>{
 await p.locator('[data-act=marketDetail]').first().click()
 await expect(p.locator('.market-anchor')).toContainText('47.5%')
 await expect(p.locator('.market-anchor')).toContainText('$380,000M')
 await p.keyboard.press('Escape')
 await p.locator('[data-act=sectors]').first().click()
 await expect(p.locator('.tree .block')).toHaveCount(9)
 await snap(p,'sectors')
 await p.locator('.block.hot').first().click()
 await expect(p.locator('.sheet-body')).toContainText('November 2026')
 await p.keyboard.press('Escape')
 await p.locator('[data-act=map]').first().click()
 for(let i=0;i<4;i++){
   await p.keyboard.press(String(orders[i].indexOf(2)+1))
   await p.locator('#desk [data-act=commit]').click()
   await hit(p,'next')
 }
 await expect(p.locator('.memo')).toContainText('Early exit')
 await hit(p,'new');await hit(p,'classic')
 await expect(p.locator('.clock strong')).toHaveText('Q1 FY27')
 await p.evaluate(()=>{
   const data={},store={setItem:(k,v)=>data[k]=v,getItem:k=>data[k]??null}
   Object.defineProperty(window,'localStorage',{value:store,configurable:true})
 })
 await p.setContent(gameDocument)
 await p.keyboard.press('2');await p.locator('#desk [data-act=commit]').click()
 await expect(p.locator('#sheet-title')).toHaveText('Quarter closed')
 await p.setContent(gameDocument)
 await expect(p.locator('#sheet-title')).toHaveText('Quarter closed')
 await hit(p,'next')
 await expect(p.locator('.clock strong')).toHaveText('Q2 FY27')
 await p.setContent(gameDocument.replace('<html lang=','<html data-edition="original" lang='))
 await expect(p.locator('.clock strong')).toHaveText('Q1 2024')
 await p.setContent(gameDocument)
 await expect(p.locator('.clock strong')).toHaveText('Q2 FY27')
})
test.describe('G-SIB phone',()=>{
 test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 test('win the downturn with touch only, then rotate and restart',async({page:p})=>{
   await p.locator('[data-act=menu]').tap()
   await ctl(p,'new').tap()
   await ctl(p,'downturn').tap()
   await play(p,'downturn',true)
   await p.setViewportSize({width:844,height:390})
   await expect(ctl(p,'new')).toBeInViewport()
   await ctl(p,'new').tap()
   await ctl(p,'classic').tap()
   await expect(p.locator('.clock strong')).toHaveText('Q1 FY27')
 })
 test('narrow devices preserve full-precision values and article navigation',async({page:p})=>{
   await p.locator('.dispatch').tap()
   await snap(p,'phone-brief')
   for(const width of [390,320,360,412,540,680]){
     await p.setViewportSize({width,height:width===320?568:844})
     for (const section of ['annual','quarterly','canada','sources','story']){
       if(section==='annual')await p.locator('.brief-nav [data-act=annual],.brief-nav [data-act=quarterly]').tap()
       if(section==='annual'||section==='quarterly'){
         await p.locator(`.period-switch [data-act=${section}]`).tap()
         await p.locator('summary').first().tap()
         await p.locator('tbody tr:last-child').first().scrollIntoViewIfNeeded()
         if(width===390&&section==='quarterly')await snap(p,'phone-table')
       }else await p.locator(`.brief-nav [data-act=${section}]`).tap()
       const clipped=await p.evaluate(()=>Array.from(document.querySelectorAll('.sheet-body,.brief-nav,.fact-table td,.ref,.period-switch,.history-bar,.sheet-footer'))
          .filter(el=>el.clientWidth>0&&el.scrollWidth>el.clientWidth+2).map(el=>[el.className,el.innerText.slice(0,30),el.scrollWidth-el.clientWidth]))
       expect.soft(clipped,`${width} ${section}`).toEqual([])
     }
   }
 })
})
test('portfolio links, sample plan and all eight income comparisons preserve the player’s game',async({page:p})=>{
 await p.keyboard.press('2')
 for(const [fragment,title] of [['results','Bank briefing'],['canada','Bank briefing'],['case-study','Worked example']]){
  await p.evaluate(hash=>{location.hash=hash},fragment)
  await expect(p.locator('#sheet-title')).toHaveText(title)
  if(fragment!=='case-study')await hit(p,'back')
 }
 await expect(p.locator('.lab-summary b')).toHaveText('+$972M')
 await snap(p,'example')
 await p.locator('.lab [data-act=labMode][data-i="1"]').click()
 await expect(p.locator('.lab-summary b')).toHaveText('+$974M')
 await expect(p.locator('.experiment-paths tbody tr:last-child td').last()).toHaveText('Miss · 3/5')
 await p.locator('.lab summary').first().click()
 await expect(p.locator('.lab details[open] .detail-line')).toHaveCount(6)
 await p.locator('.lab details[open] .detail-line:last-child').scrollIntoViewIfNeeded()
 await snap(p,'bridge')
 for(const width of [390,320]){
  await p.setViewportSize({width,height:width===320?568:844})
  for(let i=0;i<8;i++){
    await p.locator(`[data-act=labTurn][data-i="${i}"]`).click()
    await expect(p.locator('.lab .byline')).toContainText(caseEvents[i].category)
    await p.locator('.lab-options [aria-pressed=false]').click()
    await expect(p.locator('.lab .story')).not.toContainText(/NaN|undefined|Infinity/)
    const overflow=await p.evaluate(()=>Array.from(document.querySelectorAll('.lab .sheet-body,.lab .sheet-head,.lab .sheet-footer,.lab .lab-turns,.lab-options,.experiment-paths td,.experiment-paths th')).filter(el=>el.clientWidth>0&&el.scrollWidth>el.clientWidth+2).map(el=>el.innerText.slice(0,45)))
    expect.soft(overflow,`${i} at ${width}px`).toEqual([])
  }
 }
 await hit(p,'back')
 await expect(p.locator('.clock strong')).toHaveText('Q1 FY27')
 await expect(p.locator('.option[aria-pressed=true] strong')).toHaveText('Target payment relief')
})
