import { build } from 'esbuild'
import { cp, mkdir, readFile,writeFile } from 'node:fs/promises'
const ENC='utf8'
const files=['art/chapters.webp','art/canada.webp','art/cities.webp','art/year1.webp','art/year2.webp','fonts/dm.woff2','fonts/news.woff2','leaf.svg']
await mkdir('output',{recursive:true})
await cp('public','dist',{recursive:true})
const compiled=await build({entryPoints:['src/main.js'],format:'iife',bundle:true,target:'es2021',minify:true,legalComments:'none',write:false})
const script=compiled.outputFiles[0].text
const css=(await build({entryPoints:['src/game.css'],bundle:true,external:['./art/*','./fonts/*'],minify:true,write:false})).outputFiles[0].text
const html=await readFile('index.html',ENC)
await Promise.all([writeFile('dist/game.css',css),writeFile('dist/game.js',script),writeFile('dist/index.html',html)])
let inline=html.replace('<link rel="stylesheet" href="./game.css">',()=>'<style>'+css+'</style>').replace('<script src="./game.js" defer></script>',()=>'<script>'+script.replaceAll('</script','<\\/script')+'</script>')
for(const asset of files){
  const data=await readFile('public/'+asset)
  const type=asset.endsWith('svg')?'image/svg+xml':asset.endsWith('woff2')?'font/woff2':'image/webp'
  if(!inline.includes('./'+asset))throw Error('Unreferenced asset '+asset)
  inline=inline.replaceAll('./'+asset,()=> 'data:'+type+';base64,'+data.toString('base64'))
}
const license=(await Promise.all(['lucide','d3-hierarchy','dm-sans','newsreader'].map(async n=>n+'\n'+await readFile('public/licenses/'+n+'.txt',ENC)))).join('\n\n')
inline=inline.replace('</body>',()=>'<template id="license-notices"><pre>'+license.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</pre></template></body>')
await writeFile('output/Northern-Ledger.html',inline)
console.log('Static Site built. Offline version '+Math.round(Buffer.byteLength(inline)/1024)+' KiB.')
