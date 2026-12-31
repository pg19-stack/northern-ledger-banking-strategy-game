import {test,expect} from '@playwright/test'
import {loadDocument} from './browser.mjs'
import { createRequire } from 'node:module'
const require=createRequire(import.meta.url)

test('keyboard navigation and core automated accessibility rules', async({page:p})=>{
 test.setTimeout(90000)
 await loadDocument(p)
 await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
 const problems=[]
 async function scan(name){
   const v=await p.evaluate(async()=>{
     await Promise.all(document.getAnimations().filter(a=>a.effect.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{})))
     await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
     const {violations}=await window.axe.run(document,{runOnly:{type:'tag', values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})
     return violations.map(x=>[x.id,x.nodes.slice(0,4).map(n=>[n.target,n.failureSummary.slice(0,110)])])
   })
   if(v.length)problems.push([name,v])
 }
 await p.evaluate(()=>document.fonts.ready)
 await scan('board')
 await p.keyboard.press('b')
 await scan('case study')
 await p.locator('#sheet [data-act=example]').click()
 await scan('worked example')
 await p.keyboard.press('Escape')
 for(const id of ['annual','canada','sources']){
   await p.locator('.brief-nav button[data-act='+id+']').click()
   await scan('briefing '+id)
 }
 await p.keyboard.press('Escape')
 await p.keyboard.press('h')
 await expect(p.locator('#sheet-title')).toBeFocused()
 await scan('help')
 await p.keyboard.press('Escape')
 await p.keyboard.press('g')
 await scan('goals')
 await p.keyboard.press('Escape')
 await p.locator('.map-tab[data-act=sectors]').click()
 await scan('industry view')
 await p.keyboard.press('f')
 await scan('forecast')
 await p.locator('#sheet [data-act=commit]').click()
 await scan('quarterly result')
 await p.keyboard.press('Escape')
 await expect(p.locator('#headline')).toBeFocused()
 await p.setViewportSize({width:390,height:844})
 await scan('phone board')
 await p.locator('#game [href="#journey"]').click()
 await expect(p.locator('.chapter-card')).toHaveCount(4)
 await scan('strategy journey')
 await p.locator('.chapter-card[href="#ai"]').click()
 await p.setViewportSize({width:1366,height:768})
 await scan('AI strategy')
 await p.locator('[data-run=exercise]').click()
 await scan('AI practice')
 await p.keyboard.press('Escape')
 await p.locator('[data-run=commit]').click()
 await scan('Decision review')
 await p.keyboard.press('Escape')
 for(let i=1;i<=3;i++){
   await p.locator('[data-run=commit]').click()
   await p.keyboard.press('Escape')
 }
 await scan('Mission review')
 if(problems.length)console.log(JSON.stringify(problems))
 expect(problems).toEqual([])
})
