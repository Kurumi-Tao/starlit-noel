const api='https://hpilusclpgvveapfrrco.supabase.co/functions/v1/noel-gift'
const from64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))

function setCard(card,personal=false){
 photos=card.photos
 photos.forEach(p=>{p.im=new Image();p.im.src=p.src})
 $('sub').textContent=card.intro
 $('wish').textContent=card.msg
 $('overline').textContent=card.name?'致　'+card.name:'DECEMBER　·　25'
 $('dear').textContent=card.name?'致　'+card.name:'F O R　 Y O U'
 if(card.name)document.title=card.name+'，圣诞快乐！'
 setTheme(card.theme)
 $('open').hidden=false;initMedia(personal)
}
async function request(ticket){
 const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),45000)
 try{
  const res=await fetch(api+'/open',{method:'POST',headers:{'x-noel-ticket':ticket},signal:ac.signal,cache:'no-store',credentials:'omit'})
  if(!res.ok)throw Error(res.status===404?'礼物已撤回或过期，请向送礼人确认。':'贺卡服务暂时不可用，请稍后重试。')
  return await res.text()
 }catch(e){if(e.name==='AbortError'||e.name==='TypeError')throw Error('网络连接失败，请切换网络重试。');throw e}
 finally{clearTimeout(timer)}
}
async function loadCard(){
 const hash=location.hash.slice(1)
 if(!hash||hash==='make'){
   setCard({...data,theme:new URLSearchParams(location.search).get('scene')})
   return
 }
 $('open').hidden=true;$('sub').textContent='正在拆开星夜来信…'
 try{
 const [label,ticket,secret,...extra]=hash.split('.')
 if(!ticket&&!secret&&label&&!hash.includes('.')){setCard({...data,name:decodeURIComponent(label).slice(0,14)});return}
 if(extra.length||!ticket||!secret||!/^[\w-]{22}$/.test(ticket)||!/^[\w-]{22}$/.test(secret))throw Error('链接不完整，请让对方重新复制。')
 const buf=from64(await request(ticket))
 const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},await crypto.subtle.importKey('raw',from64(secret),'AES-GCM',false,['decrypt']),buf.slice(12))
 const c=JSON.parse(new TextDecoder().decode(plain))
 if(!Array.isArray(c.photos)||c.photos.length>8||c.photos.some(p=>!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.src)||p.src.length>235000||typeof p.note!=='string'||
   (p.video!==undefined&&(typeof p.video!=='string'||p.video.length>1930000||!/^data:video\/mp4;base64,[A-Za-z0-9+/=]+$/.test(p.video))))||[c.intro,c.name,c.msg].some(s=>typeof s!=='string'||s.length>120))throw Error('贺卡内容无效。')
 setCard(c,true)
 }catch(err){
  $('sub').textContent='暂时没有打开这封信'
  const el=$('notice');el.hidden=false;el.textContent=err.name==='Error'?err.message:'请检查链接是否完整，或用系统浏览器打开。'
  const retry=document.createElement('button');retry.textContent='重试';retry.onclick=()=>{el.hidden=true;loadCard()};el.append(retry)
 }
}
window.onhashchange=()=>location.reload()
loadCard()
