import { defineConfig } from '@playwright/test'
import { binary } from './tests/browser.mjs'
export default defineConfig({
 testDir:'tests', testMatch:'*.spec.js',
 timeout:65000, expect:{timeout:4500}, workers:2, retries:0,
 outputDir:'test-results/play', reporter:'list',
 use:{browserName:'chromium',acceptDownloads:true,offline:true,reducedMotion:'reduce',
    launchOptions:{executablePath:binary},viewport:{width:1366,height:768},screenshot:'only-on-failure'}
})
