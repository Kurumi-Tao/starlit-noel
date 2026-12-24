// Public samples are separate from the recipient's encrypted album.
const samples=[
 {src:'reel/heart.jpg',video:'reel/starfall.mp4',note:'星光落在心上 · 8 秒'},
 {src:'reel/ice.jpg',note:'湖面结了冰，星星还亮着。'},
 {src:'reel/rose.jpg',note:'把这一树晚霞，留给你。'}
]
const lesson=$('tutorial'),view=$('view'),stage=$('stage'),clip=$('clip')
let items=[],pure=false,clipURL='',flipDrag=null,grab=null
function initMedia(personal){
 items=personal?photos:samples
 $('album').hidden=$('albumLesson').hidden=!items.length
 $('clean').disabled=false
 if(new URLSearchParams(location.search).get('pure')==='1')cleanMode(true,false)
}
$('clean').disabled=true
$('learn').onclick=()=>{cancelGrab();lesson.showModal();lesson.scrollTop=0}
$('gotIt').onclick=()=>lesson.close()
function cleanMode(on,interactive=true){
 pure=on;cancelGrab()
 if(on&&state==='gift'){
  state='tree';start=T;$('first').hidden=true;spread(0)
 }
 document.body.classList.toggle('pure',on)
 resize()
 if(!interactive)return
 if(state!=='gift')playMusic()
 if(on&&document.fullscreenEnabled&&C.requestFullscreen){
  C.requestFullscreen({navigationUI:'hide'}).catch(()=>{})
 }else if(!on&&document.fullscreenElement===C)document.exitFullscreen().catch(()=>{})
}
$('clean').onclick=()=>cleanMode(true)
document.addEventListener('fullscreenchange',()=>{
 if(pure&&!document.fullscreenElement)cleanMode(false,false)
})
function restoreAudio(){
 if(!document.hidden&&state!=='gift'&&music.paused&&enabled)playMusic()
}
function releaseClip(){
 clip.pause()
 if(clip.hasAttribute('src')){clip.removeAttribute('src');clip.load()}
 if(clipURL){URL.revokeObjectURL(clipURL);clipURL=''}
 clip.hidden=true
}
function promptFlip(){
 $('flip').textContent=items.length<2?'':!cameraOn?'左右滑动换页':model?'捏住左右移动，松手换页':'握拳再张掌，或左右滑动换页'
}
function show(i){
 if(!items.length||pure||lesson.open)return
 cancelGrab();releaseClip()
 idx=(i+items.length)%items.length
 const item=items[idx]
 $('pic').hidden=false;$('pic').src=item.src
 $('playClip').hidden=!item.video
 $('words').textContent=item.note
 $('count').textContent='CHRISTMAS　·　'+String(idx+1).padStart(2,'0')+' / '+String(items.length).padStart(2,'0')
 $('prev').hidden=$('next').hidden=items.length===1
 promptFlip()
 if(!view.open)view.showModal()
}
$('playClip').onclick=()=>{
 const file=items[idx].video
 if(!file)return
 clip.poster=items[idx].src
 if(file.startsWith('data:')){
  clipURL=URL.createObjectURL(new Blob([from64(file.split(',')[1])],{type:'video/mp4'}))
  clip.src=clipURL
 }else clip.src=file
 $('playClip').hidden=$('pic').hidden=true;clip.hidden=false
 clip.play().catch(()=>{if(!clip.hidden)$('flip').textContent='请轻点视频播放，或换用系统浏览器。'})
}
clip.onplay=()=>{if(items[idx]?.hasAudio===true){music.pause();label()}}
clip.onpause=clip.onended=restoreAudio
clip.onerror=()=>{if(!clip.hidden){$('flip').textContent='视频加载失败，请重新打开影集或换用系统浏览器。';restoreAudio()}}
$('album').onclick=()=>show(idx)
$('close').onclick=()=>view.close()
view.onclose=()=>{cancelGrab();releaseClip();restoreAudio()}
$('next').onclick=()=>show(idx+1)
$('prev').onclick=()=>show(idx-1)
document.addEventListener('keydown',e=>{
 if(pure&&e.key==='Escape')cleanMode(false)
 if(!view.open||e.target===clip||items.length<2)return
 if(e.key==='ArrowLeft')show(idx-1)
 if(e.key==='ArrowRight')show(idx+1)
})
// Both input methods drag the actual card. Changing pages only happens on release.
function translateCard(px){
 const d=Math.max(-W*.4,Math.min(W*.4,px))
 stage.classList.add('held')
 stage.style.transform='translateX('+d+'px) rotate('+(d*.018)+'deg)'
}
function cancelGrab(){
 grab=flipDrag=null
 stage.classList.remove('held');stage.style.transform=''
 if(view.open)promptFlip()
}
function finishFlip(delta,threshold){
 cancelGrab()
 if(Math.abs(delta)>=threshold&&items.length>1)show(idx+(delta<0?1:-1))
}
stage.onpointerdown=e=>{
 if(items.length<2||e.target.closest('button')||e.target===clip&&e.clientY>clip.getBoundingClientRect().bottom-58)return
 cancelGrab()
 flipDrag={id:e.pointerId,x:e.clientX,y:e.clientY}
}
stage.onpointermove=e=>{
 if(!flipDrag||e.pointerId!==flipDrag.id)return
 const dx=e.clientX-flipDrag.x
 if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(e.clientY-flipDrag.y)){
  stage.setPointerCapture(e.pointerId);translateCard(dx)
 }
}
stage.onpointerup=e=>{
 if(flipDrag&&flipDrag.id===e.pointerId)finishFlip(e.clientX-flipDrag.x,Math.min(62,W*.13))
}
stage.onpointercancel=stage.onlostpointercapture=()=>{if(flipDrag)cancelGrab()}
function takePhoto(x,y){
 const inAlbum=view.open
 if(!inAlbum){
  const distance=p=>Math.hypot(p.x-W*x,p.y-H*y)
  const nearest=hit.slice().sort((a,b)=>distance(a)-distance(b))[0]
  show(nearest?nearest.i:idx)
 }
 grab={x,delta:0,missed:0,travel:0,inAlbum}
}
function moveGrab(x){
 grab.missed=0;grab.delta=x-grab.x;grab.travel=Math.max(grab.travel,Math.abs(grab.delta))
 if(items.length<2)return
 translateCard(grab.delta*Math.min(W,620)*1.25)
 $('flip').textContent=Math.abs(grab.delta)<.11?(grab.inAlbum&&grab.travel<.065?'松手看下一张 · 或左右移动':'已抓住 · 左右移动'):grab.delta<0?'← 松手看下一张':'松手看上一张 →'
}
