import { chromium } from '@playwright/test'
import { binary,loadDocument } from '../tests/browser.mjs'
import {mkdir} from 'node:fs/promises'
const target=process.env.CAPTURE_PATH||'test-results/screens'
await mkdir(target,{recursive:true})
const browser=await chromium.launch({executablePath:binary})
const page=await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1440,height:900}})
await loadDocument(page)
await page.evaluate(()=>document.fonts.ready)
await page.screenshot({path:target+'/Northern-Ledger.png',animations:'disabled'})
await page.setViewportSize({width:1366,height:768})
await page.screenshot({path:target+'/preview.jpg',quality:89,animations:'disabled'})
await page.setViewportSize({width:390,height:844})
await page.screenshot({path:target+'/Northern-Ledger-Mobile.png',fullPage:true,animations:'disabled'})
await browser.close()
