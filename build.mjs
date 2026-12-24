import {readFileSync as read,writeFileSync as write,copyFileSync} from 'node:fs'
import {build} from 'esbuild'
const base='node_modules/@fontsource/great-vibes/'
const str=f=>read(f,'utf8')
const style=str('web/style.css').replace('FONTFILE','data:font/woff2;base64,'+read(base+'files/great-vibes-latin-400-normal.woff2').toString('base64'))
const js=(await build({bundle:true,minify:true,target:'es2019',write:false,stdin:{contents:"import QR from 'qrcode';\n"+str('web/world.js')+'\n'+str('web/share.js'),resolveDir:process.cwd()}})).outputFiles[0].text
const html=str('web/card.html').replace('/*STYLE*/',()=>style).replace('/*SCRIPT*/',()=>js.replace(/<\/script/gi,'<\\/script'))
write('index.html',html)

write('THIRD_PARTY.txt',str(base+'LICENSE')+'\n'+str('node_modules/qrcode/license').trimEnd()+'\n')
if(process.argv.includes('--offline'))write('../星夜来信-本地制作.html',html.replace('src="noel.mp3"','src="data:audio/mpeg;base64,'+read('noel.mp3').toString('base64')+'"'))
