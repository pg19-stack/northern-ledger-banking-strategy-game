import {test,expect} from '@playwright/test'
import {loadDocument} from './browser.mjs'

const sizes=[[320,568],[360,760],[375,812],[390,844],[430,932],[540,720],[667,375],[768,1024],[844,390],[965,768],[971,660],[1024,768],[1280,720],[1366,768],[1440,900],[1680,720],[1920,1080]]
test('responsive layout keeps cities separate, sectors readable and panels operable',async({page})=>{
 test.setTimeout(145000)
 await loadDocument(page)
 await page.evaluate(()=>document.fonts.ready)
 const issues=[]
 for(const [width,height] of sizes){
  await page.setViewportSize({width,height})
  const panelIssues=await page.evaluate(async()=>{
   const q=s=>document.querySelector(s), list=s=>Array.from(document.querySelectorAll(s))
   const act=k=>q('button[data-act="'+k+'"]').click()
   const wait=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
   const found=[], dims=el=>el.getBoundingClientRect()
   function clips(selector,tolerance=2){
     for(const el of list(selector)){
       if(el.clientWidth&&el.clientHeight&&(el.scrollWidth-el.clientWidth>tolerance||el.scrollHeight-el.clientHeight>tolerance)){
         found.push([el.className?.baseVal||el.className,el.innerText?.slice(0,32),el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight])
       }
     }
   }
   const collides=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1
   await wait()
   if(document.documentElement.scrollWidth>window.innerWidth+1)found.push('Landscape overflow')
   const labels=list('.nameplate')
   const overlay=list('.zoom-pad,.map-head .tabset,.map-head .policy,.focus-dock')
   for(const [i,el] of labels.entries()){
     const pos=dims(el),map=dims(q('.atlas'))
     if(pos.left<map.left-2||pos.right>map.right+2)found.push(el.innerText+' edge')
     for(const other of [...labels.slice(i+1),...overlay]){
       if(collides(pos,dims(other)))found.push([el.innerText,other.className+' overlap',other.innerText?.slice(0,15)])
     }
   }
   clips('.mainbar,.identity,.clock,.tools,.option,.intro,.quarter-actions,.btn,.meter,.active-market,.d-item')
   if(innerWidth>970)clips('#desk',4)
   act('sectors'); await wait()
   for(const m of [3,1,4,0,5,2]){
     act('markets')
     q('.market-row[data-i="'+m+'"]').click()
     clips('.tree .block',3)
   }
   act('map')
   for(const key of ['forecast','help','menu','about','goals','rates','markets','marketDetail']){
     act(key)
     const body=q('.sheet-body')
     if(!body||body.scrollWidth>body.clientWidth+2)found.push(key+' panel horizontal overflow')
     clips('.sheet-footer,.sheet-head,.sheet-footer .btn,.sheet-head .square,.market-row,.menu-item')
     if(dims(q('.sheet-in')).bottom>innerHeight+1)found.push(key+' viewport')
     act('dismiss')
   }
   act('markets');q('.market-row[data-i="3"]').click()
   return found
  })
  if(panelIssues.length)issues.push([width,height,panelIssues.slice(0,9)])
 }
 if(issues.length)console.log('Viewport exceptions',JSON.stringify(issues))
 expect(issues).toEqual([])
})
