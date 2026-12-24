import subsetFont from 'subset-font'
import {readFileSync as read,writeFileSync as write,copyFileSync} from 'node:fs'
import {build} from 'esbuild'
import {createHash} from 'node:crypto'
const base='node_modules/@fontsource/great-vibes/',mp='node_modules/@mediapipe/tasks-vision/'
const str=f=>read(f,'utf8')
const titleFont=await subsetFont(read(base+'files/great-vibes-latin-400-normal.woff2'),'Merry Christmas',{targetFormat:'woff2'})
const style=str('web/style.css').replace('FONTFILE','data:font/woff2;base64,'+titleFont.toString('base64'))
const files=['vision_bundle.mjs',...['vision_wasm_internal','vision_wasm_nosimd_internal'].flatMap(file=>['.wasm','.js'].map(ext=>'wasm/'+file+ext))]
for(const file of files)copyFileSync(mp+file,'vision/'+file.split('/').pop())
const hashes=Object.fromEntries([...files.map(f=>f.split('/').pop()),'hand.task'].map(name=>[name,createHash('sha256').update(read('vision/'+name)).digest('hex')]))
const source=['world','quick','camera','media','share'].map(n=>str('web/'+n+'.js')).join('\n')
const js=(await build({bundle:true,minify:true,target:'es2019',write:false,stdin:{contents:'const digests='+JSON.stringify(hashes)+';\n'+source,resolveDir:process.cwd()}})).outputFiles[0].text
const html=str('web/card.html').replace('/*STYLE*/',()=>style).replace('/*SCRIPT*/',()=>js.replace(/<\/script/gi,'<\\/script'))
write('index.html',html)
write('THIRD_PARTY.txt',str(base+'LICENSE').trimEnd()+'\n\nMediaPipe Tasks Vision 0.10.22-rc.20250304, Google LLC, Apache License 2.0 (vision/LICENSE).\nHand Landmarker float16 model: https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task\n')
