import { chromium } from '@playwright/test'
import { binary,loadDocument } from '../tests/browser.mjs'
import { mkdir } from 'node:fs/promises'
const dir=process.env.CAPTURE_PATH||'test-results/screens'
await mkdir(dir,{recursive:true})
const browser=await chromium.launch({executablePath:binary})
const extras=process.env.PANELS?.split(',')||[]
for(const arg of process.argv.slice(2)){
  const [width,height]=arg.split('x').map(Number)
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<1000,isMobile:width<650,offline:true,deviceScaleFactor:1,reducedMotion:'reduce'})
  const page=await ctx.newPage()
  page.on('pageerror',e=>console.error('JS',e.message))
  page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,260))})
  await loadDocument(page)
  await page.evaluate(()=>document.fonts.ready)
  async function capture(n){
    await page.screenshot({path:dir+'/'+arg+'-'+n+'.png',fullPage:true,animations:'disabled'})
    console.log(arg,n,await page.evaluate(()=>Object.fromEntries(['body','#atlas','#desk','.quarter-actions','.focus-dock','.sheet-body'].map(selector=>{
      const el=document.querySelector(selector)
      if(!el)return [selector,null]
      const rect=el.getBoundingClientRect()
      return [selector,[rect.width,rect.height,el.scrollHeight-el.clientHeight,el.scrollWidth-el.clientWidth].map(Math.round)]
    }))))
  }
  await capture('start')
  for(const p of extras){
    await page.locator('button[data-act='+p+']').first().click()
    await capture(p)
    if(await page.locator('dialog[open]').count())await page.keyboard.press('Escape')
  }
  await ctx.close()
}
await browser.close()
