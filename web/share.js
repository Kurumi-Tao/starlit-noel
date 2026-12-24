const api='https://hpilusclpgvveapfrrco.supabase.co/functions/v1/noel-gift'
const baseURL='https://kurumi-tao.github.io/starlit-noel/'
const original='<!DOCTYPE html>'+document.documentElement.outerHTML
const shortName=s=>s.trim().replace(/[^a-zA-Z0-9_\u3400-\u9fff-]/g,'').slice(0,22)
const b64=buf=>{let s='';for(let i=0;i<buf.length;i+=16384)s+=String.fromCharCode(...buf.subarray(i,i+16384));return btoa(s)}
const from64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))
const code=buf=>b64(buf).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'')
const random=n=>crypto.getRandomValues(new Uint8Array(n))
let items=[],busy=false,lastGift=null
function setCard(card){
  photos=card.photos.length?card.photos:art
  photos.forEach(p=>{if(!p.im){p.im=new Image();p.im.src=p.src}})
  $('sub').textContent=card.intro
  $('wish').textContent=card.msg
  $('overline').textContent=card.name?'✧　给 '+card.name+'　✧':'✧　 D E C　 2 5　 ✧'
  $('dear').textContent=card.name?'✧　致 '+card.name+'　✧':'✧　 FOR YOU　 ✧'
  if(card.name)document.title=card.name+'，圣诞快乐！'
  stopCam();state='gift';$('end').hidden=$('foot').hidden=true
  $('open').hidden=false;$('ui').className='';scatter=target=spin=0;particles=[]
}
function dialog(id){const d=$(id);if(!d.open){if(d.showModal)d.showModal();else d.setAttribute('open','')}d.scrollTop=0}
function create(){
  stopCam();dialog('edit')
}
$('make').onclick=create;$('resume').onclick=create
$('cancel').onclick=()=>$('edit').close()
$('edit').oncancel=e=>{if(busy)e.preventDefault()}
$('dismiss').onclick=()=>$('share').close()
$('back').onclick=()=>{$('share').close();dialog('edit')}
$('new').onclick=()=>{
 $('share').close()
 items=[];renderItems();for(let id of ['recipient','slug','intro','msg'])$(id).value=$(id).defaultValue
 $('status').textContent='';setCard(data);$('make').hidden=false;$('resume').hidden=true
 dialog('edit')
}
$('recipient').oninput=()=>{$('slug').placeholder=shortName($('recipient').value)||'如 xiaoyu'}
function renderItems(){
 $('list').replaceChildren()
 items.forEach((p,i)=>{
   const row=document.createElement('div'),im=new Image(),note=document.createElement('input'),del=document.createElement('button')
   im.src=p.src;im.alt='照片 '+(i+1);note.value=p.note;note.maxLength=88;note.placeholder='给这张照片写句话';note.oninput=()=>p.note=note.value
   del.textContent='×';del.className='cross';del.setAttribute('aria-label','移除照片 '+(i+1))
   del.onclick=()=>{if(!busy){items.splice(i,1);renderItems()}}
   row.append(im,note,del);$('list').append(row)
 })
 $('count').textContent=items.length+' / 8'
 $('fileMsg').textContent=items.length?'点 × 可移除照片。':'可以分次添加。不选照片时使用冬夜插画。'
}
function lock(value){
 busy=value
 for(let c of $('edit').querySelectorAll('input,button,textarea'))c.disabled=value
}
async function compress(file){
 if(file.size>30*1024*1024)throw Error('请选择小于 30 MB 的照片。')
 const img=new Image(),url=URL.createObjectURL(file)
 try{
  await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('这张照片无法打开，请换成 JPG 或 PNG。'));img.src=url})
  const canvas=document.createElement('canvas')
  for(let max of [1280,1050,820,630,480,360]){
   let k=Math.min(1,max/Math.max(img.width,img.height))
   canvas.width=Math.max(1,Math.round(img.width*k));canvas.height=Math.max(1,Math.round(img.height*k))
   let c=canvas.getContext('2d');c.fillStyle='#fffaed';c.fillRect(0,0,canvas.width,canvas.height);c.drawImage(img,0,0,canvas.width,canvas.height)
   let src=canvas.toDataURL('image/jpeg',.8)
   if(src.startsWith('data:image/jpeg;base64,')&&src.length<235000)return {src,note:''}
  }
  throw Error('这张图太大，换一张试试。')
 }finally{URL.revokeObjectURL(url)}
}
$('files').onchange=async e=>{
 let files=Array.from(e.target.files);e.target.value=''
 if(items.length+files.length>8){$('fileMsg').textContent='最多 8 张，还可以添加 '+(8-items.length)+' 张。';return}
 lock(true);$('status').textContent=''
 try{
  for(let file of files){$('fileMsg').textContent='正在本机处理第 '+(items.length+1)+' 张…';items.push(await compress(file))}
 }catch(err){$('status').textContent=err.message}
 finally{renderItems();lock(false)}
}
function draft(){
 return {name:$('recipient').value.trim(),intro:$('intro').value.trim()||data.intro,msg:$('msg').value.trim()||data.msg,photos:items.map(({src,note})=>({src,note}))}
}
$('preview').onclick=()=>{$('edit').close();setCard(draft());$('make').hidden=true;$('resume').hidden=false}
async function request(action,ticket,remove='',body=''){
 const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),45000)
 try{
 const headers={'x-noel-ticket':ticket,'Content-Type':'text/plain'}
 if(remove)headers['x-noel-remove']=remove
 const res=await fetch(api+'/'+action,{method:'POST',headers,body,signal:ac.signal,cache:'no-store',credentials:'omit'})
 if(!res.ok)throw Error(res.status===429?'暂时达到贺卡容量上限，请稍后再试或导出离线版。':res.status===404?'这份礼物已撤回、过期或链接不完整。':'贺卡服务暂时不可用，请稍后重试。')
 return await res.text()
 }catch(e){if(e.name==='AbortError'||e.name==='TypeError')throw Error('网络连接失败，请切换网络重试。');throw e}
 finally{clearTimeout(timer)}
}
async function aes(bytes){return crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['encrypt','decrypt'])}
$('save').onclick=async()=>{
 let slug=$('slug').value.trim()||shortName($('recipient').value)||'noel'
 if(shortName(slug)!==slug){$('status').textContent='后缀请用汉字、字母、数字、短横线或下划线。';return}
 if(!window.crypto?.subtle){$('status').textContent='当前浏览器不支持加密，请用系统浏览器打开网页版。';return}
 lock(true);$('status').textContent='正在加密并上传…'
 try{
  const card=draft(),secret=random(16),key=await aes(secret),ticket=code(random(16)),remove=code(random(16)),iv=random(12)
  const raw=new TextEncoder().encode(JSON.stringify(card))
  const encrypted=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,raw))
  const buf=new Uint8Array(encrypted.length+12);buf.set(iv);buf.set(encrypted,12)
  const url=baseURL+'#'+encodeURIComponent(slug)+'.'+ticket+'.'+code(secret)
  const qr=await QR.toDataURL(url,{margin:3,width:520,errorCorrectionLevel:'M'})
  if(await request('seal',ticket,remove,b64(buf))!=='sealed')throw Error('上传未完成，请重试。')
  lastGift={ticket,remove,url}
  $('qr').src=qr;$('url').value=url;$('linkFor').textContent='送给 '+(card.name||'你')+'　·　'+(items.length?items.length+' 张照片':'冬夜插画')+'　·　30 天有效'
  $('copied').textContent='请复制完整链接或保存二维码。关闭前请收好，完整链接包含解密钥匙。'
  $('remove').hidden=$('qr').hidden=$('visit').disabled=$('copy').disabled=false
  $('edit').close();$('status').textContent='';dialog('share')
 }catch(err){$('status').textContent=err.message+' 照片仍保留在当前页面。'}
 finally{lock(false)}
}
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(lastGift.url);$('copied').textContent='已复制，发给对方就能打开。'}
 catch{$('url').focus();$('url').select();$('url').setSelectionRange(0,$('url').value.length);$('copied').textContent='已选中完整链接，请长按复制。'}
}
$('visit').onclick=()=>window.open(lastGift.url,'_blank','noopener,noreferrer')
$('remove').onclick=async()=>{
 if(!lastGift||!confirm('撤回后，原链接将不能再打开。确定撤回吗？'))return
 try{await request('withdraw',lastGift.ticket,lastGift.remove)
 $('remove').hidden=$('qr').hidden=$('visit').disabled=$('copy').disabled=true
 $('url').value='';$('copied').textContent='已撤回，不影响对方已保存的副本。';lastGift=null}
 catch(err){$('copied').textContent=err.message}
}
$('offline').onclick=async()=>{
 lock(true)
 try{
 const gift={...draft(),offline:true}
 let html=original.replace(/(<script id="data"[^>]*>)[\s\S]*?(?=<\/script>)/,(_,p)=>p+JSON.stringify(gift).replace(/</g,'\\u003c'))
 if(!music.src.startsWith('data:')){
  const res=await fetch(music.src);if(!res.ok)throw Error()
  html=html.replace('src="noel.mp3"','src="data:audio/mpeg;base64,'+b64(new Uint8Array(await res.arrayBuffer()))+'"')
 }
 const a=document.createElement('a');a.download='星夜来信.html';a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 $('status').textContent='文件内含照片，分享时请留意。'
 }catch{$('status').textContent='离线导出失败，请检查网络。'}finally{lock(false)}
}
async function loadCard(){
 const hash=location.hash.slice(1)
 if(data.offline){$('make').hidden=true;setCard(data);return}
 if(!hash||hash==='make'){setCard(data);if(hash)dialog('edit');return}
 $('make').hidden=true;$('open').hidden=true;$('sub').textContent='正在拆开星夜来信…'
 try{
 const [label,ticket,secret,...extra]=hash.split('.')
 if(!ticket&&!secret&&label&&!hash.includes('.')){setCard({...data,name:decodeURIComponent(label).slice(0,14)});return}
 if(extra.length||!ticket||!secret||!/^[\w-]{22}$/.test(ticket)||!/^[\w-]{22}$/.test(secret))throw Error('链接不完整，请让对方重新复制。')
 const buf=from64(await request('open',ticket))
 const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},await aes(from64(secret)),buf.slice(12))
 const c=JSON.parse(new TextDecoder().decode(plain))
 if(!Array.isArray(c.photos)||c.photos.length>8||c.photos.some(p=>!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.src)||p.src.length>235000||typeof p.note!=='string')||[c.intro,c.name,c.msg].some(s=>typeof s!=='string'||s.length>120))throw Error('贺卡内容无效。')
 setCard(c)
 }catch(err){
  $('sub').textContent='暂时没有打开这封信'
  const el=$('notice');el.hidden=false;el.textContent=err.name==='Error'?err.message:'请检查链接是否完整，或用系统浏览器打开。'
  const retry=document.createElement('button');retry.textContent='重试';retry.onclick=()=>{el.hidden=true;loadCard()};el.append(retry)
 }
}
window.onhashchange=()=>location.reload()
loadCard()
