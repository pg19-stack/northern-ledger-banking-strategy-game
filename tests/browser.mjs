import { existsSync,readFileSync } from 'node:fs'
import {resolve} from 'node:path'
export const binary=process.env.CHROMIUM_PATH||(existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)
export const gameDocument=readFileSync(resolve('output/Northern-Ledger.html'),'utf8')
export const loadDocument=async page=>page.setContent(gameDocument,{waitUntil:'load'})
export const loadOriginal=async page=>page.setContent(gameDocument.replace('<html lang=', '<html data-edition="original" lang='),{waitUntil:'load'})
