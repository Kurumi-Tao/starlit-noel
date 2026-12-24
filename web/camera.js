const video=$('lens')
let cameraOn=false,session=0,model=null,loading=null,scanID=0,source=null
const base=new URL('./vision/',location.href)
const mirror='https://registry.npmmirror.com/@mediapipe/tasks-vision/0.10.22-rc.20250304/files/wasm/'
// Pinned copies of the same Google model. Only use the bytes if the local digest matches.
const modelPath='@beautinique/frontend-tryon-assets@1.0.2/models/hand_landmarker.task'
const modelURL='https://unpkg.com/'+modelPath
$('hideHelp').onclick=()=>$('guidance').hidden=true
$('copyLink').onclick=async()=>{
 try{await navigator.clipboard.writeText(location.href);$('copyLink').textContent='已复制完整链接'}
 catch{window.prompt('长按复制链接，在系统浏览器打开',location.href)}
}
function explain(text){
 $('copyLink').textContent='复制链接，用浏览器打开'
 $('guidance').hidden=false;$('help').textContent=text
}
function stopCam(){
 session++;cameraOn=false;cancelAnimationFrame(scanID)
 if(source)source.abort()
 source=null
 if(video.srcObject)video.srcObject.getTracks().forEach(t=>t.stop())
 video.srcObject=null
 $('tracking').hidden=$('guidance').hidden=true;aim=null;cancelGrab()
 $('cam').textContent='开启手势';spread(target)
}
onpagehide=stopCam
document.onvisibilitychange=()=>{
 if(document.hidden){stopCam();clip.pause();music.pause()}
 else if(state!=='gift')playMusic()
}
async function bytes(name,fast,signal,alternate){
 const ac=new AbortController()
 let cancel=()=>ac.abort()
 if(signal.aborted)throw Error('stopped')
 signal.addEventListener('abort',cancel,{once:true})
 async function get(url){
  const res=await fetch(url,{signal:ac.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'force-cache'})
  if(!res.ok)throw Error('asset')
  const data=await res.arrayBuffer()
  const sum=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),v=>v.toString(16).padStart(2,'0')).join('')
  if(sum!==digests[name])throw Error('wrong asset')
  return data
 }
 try{
  const fallback=()=>get(new URL(name,base))
  if(!fast)return await fallback()
  const head=get(fast)
  if(!Promise.any)return await head.catch(fallback)
  // A verified winner suppresses or cancels later requests, including on slow mobile networks.
  function afterSlow(request,ms,next){
   return Promise.race([request.catch(()=>null),new Promise(ok=>setTimeout(ok,ms))])
    .then(result=>result||next())
  }
  if(!alternate)return await Promise.any([head,afterSlow(head,1700,fallback)])
  const second=afterSlow(head,2500,()=>get(alternate))
  const pair=Promise.any([head,second])
  return await Promise.any([pair,afterSlow(pair,5000,fallback)])
 }finally{signal.removeEventListener('abort',cancel);ac.abort()}
}
function objectURL(data,type='text/javascript'){
 return URL.createObjectURL(new Blob([data],{type}))
}
async function loadRuntime(signal){
 const name='vision_bundle.mjs'
 const script=await bytes(name,new URL('../'+name,mirror),signal)
 const src=objectURL(script)
 try{return await import(src)}
 finally{URL.revokeObjectURL(src)}
}
async function loadVision(signal){
 // Model and runtime downloads overlap. All scripts, weights and WASM are checked
 // against the local build before a blob URL is handed to the browser.
 async function libraries(){
  const {HandLandmarker,FilesetResolver}=await loadRuntime(signal)
  const simd=await FilesetResolver.isSimdSupported()
  async function read(useSIMD){
   const name=useSIMD?'vision_wasm_internal':'vision_wasm_nosimd_internal'
   const [js,bin]=await Promise.all(['.js','.wasm'].map(ext=>bytes(name+ext,mirror+name+ext,signal)))
   return {js,bin,useSIMD}
  }
  let assets
  try{assets=await read(simd)}
  catch(e){if(!simd||signal.aborted)throw e;assets=await read(false)}
  return {HandLandmarker,assets,read}
 }
 const [{HandLandmarker,assets,read},task]=await Promise.all([
  libraries(),bytes('hand.task',modelURL,signal,'https://cdn.jsdelivr.net/npm/'+modelPath)
 ])
 async function create({js,bin}){
  if(signal.aborted)throw Error('stopped')
  const url=objectURL(bin,'application/wasm'),path=objectURL(js)
  try{
   return await HandLandmarker.createFromOptions({wasmLoaderPath:path,wasmBinaryPath:url},{
    baseOptions:{modelAssetBuffer:new Uint8Array(task),delegate:'CPU'},runningMode:'VIDEO',
    numHands:1,minHandDetectionConfidence:.46,minHandPresenceConfidence:.45,minTrackingConfidence:.45
   })
  }finally{URL.revokeObjectURL(path);URL.revokeObjectURL(url)}
 }
 try{return await create(assets)}
 catch(error){if(!assets.useSIMD||signal.aborted)throw error;return await create(await read(false))}
}
function classify(h,aspect){
 const dist=(a,b)=>Math.hypot((h[a].x-h[b].x)*aspect,h[a].y-h[b].y)
 const size=Math.max(dist(0,9),dist(5,17))
 if(size<.045)return ''
 const fingers=[8,12,16,20].filter(t=>dist(t,0)>dist(t-2,0)*1.13&&dist(t,t-3)>.52*size).length
 // Keep a held pinch through small tracking fluctuations. Reject a folded fist.
 if(dist(4,8)<(grab ? .47 : .31)*size&&(fingers>=2||dist(8,0)>1.24*size))return 'pinch'
 if(fingers>=3)return 'open'
 if(!fingers&&dist(8,0)<1.45*size)return 'fist'
 return ''
}
let aim=null
function drawAim(){
 if(!aim||pure||!hit.length||view.open||lesson.open)return
 const x=aim.x*W,y=aim.y*H
 g.save();glow(g,x,y,26,'#ffd783a8')
 g.strokeStyle='#fff5b3';g.lineWidth=1.6;g.beginPath();g.arc(x,y,11,0,tau);g.stroke()
 star(g,x,y,6,'#fffbea');g.restore()
}
function handController(){
 let previous='',frames=0,latched='',empty=0,firstX=0,blockedUntil=0,heldIn=null
 let waitForPalm=Boolean(model&&view.open)
 return (action,points,now)=>{
  if(lesson.open||flipDrag){aim=null;previous='';frames=0;return}
  aim=points?{x:clamp(1-(points[4].x+points[8].x)/2),y:clamp((points[4].y+points[8].y)/2)}:null
  const text=({open:'张掌',fist:'握拳',pinch:'捏合'})[action]||(points?'已看到手':model?'请抬手入镜':'请将手举到镜头中央')
  if($('tracking').textContent!==text)$('tracking').textContent=text
  if(grab){
   if(action==='pinch'&&aim)moveGrab(aim.x)
   else if(++grab.missed>=2){
    // A hand moving out of frame isn't a deliberate release.
    if(aim&&grab.inAlbum&&grab.travel<.065&&action!=='fist')finishFlip(-1,.11)
    else if(aim)finishFlip(grab.delta,.11)
    else cancelGrab()
    blockedUntil=now+380;frames=0;latched=''
   }
   return
  }
  if(now<blockedUntil)return
  if(heldIn!==null&&(!view.open||heldIn!==idx)){heldIn=null;latched=''}
  if(!action){
   if(++empty>4){latched='';waitForPalm=false;if(heldIn!==null){heldIn=null;promptFlip()}}
  }else empty=0
  if(waitForPalm&&action==='fist')return
  if(action&&action!=='fist')waitForPalm=false
  frames=action===previous?frames+1:1;previous=action
  if(action==='pinch'&&aim&&items.length&&!pure){
   if(frames===1)firstX=aim.x
   if(frames===2){takePhoto(firstX,aim.y);moveGrab(aim.x)}
   return
  }
  if(frames>=(model?3:4)&&action&&action!==latched){
   latched=action
   if(!model&&view.open&&items.length>1){
    if(action==='fist'){heldIn=idx;$('flip').textContent='已抓住 · 张掌看下一张'}
    if(action==='open'&&heldIn===idx){heldIn=null;show(idx+1)}
    return
   }
   if(action==='open'&&!view.open)spread(1)
   if(action==='fist'){if(view.open)view.close();spread(0)}
  }
 }
}
function track(id){
 const simple=contourReader()
 let oldModel=model,handle=handController(),prevTime=-1,last=0
 const update=now=>{
  if(id!==session)return
  if(now-last>(model?85:115)&&video.readyState>=2&&video.videoWidth&&video.currentTime!==prevTime){
   prevTime=video.currentTime;last=now
   try{
    if(oldModel!==model){oldModel=model;handle=handController()}
    const points=model?.detectForVideo(video,performance.now()).landmarks[0]
    const action=model?(points?classify(points,video.videoWidth/video.videoHeight):''):simple(video)
    handle(action,points,now)
   }catch{
    if(model){
     try{model.close()}catch{}model=null;aim=null;cancelGrab();guide(true)
    }else{
     stopCam();explain('相机画面中断，请重试，或用双指展开和收拢。');return
    }
   }
  }
  scanID=requestAnimationFrame(update)
 }
 scanID=requestAnimationFrame(update)
}
function guide(failed=false){
 $('hint').textContent=model?'张掌展开 · 握拳合拢'+(items.length?' · 捏合抓取':''):
  failed?'简易手势 · 影集内握拳再张掌换页':'张掌或握拳 · 正在加载抓取功能'
 if(view.open)promptFlip()
}
$('cam').onclick=async()=>{
 if(cameraOn){stopCam();return}
 $('guidance').hidden=true
 if(!navigator.mediaDevices?.getUserMedia||!isSecureContext){
  explain('当前页面不能使用相机。请复制完整链接，用 Safari 或 Chrome 打开 HTTPS 网页。');return
 }
 const id=++session
 cameraOn=true;source=new AbortController()
 const signal=source.signal
 $('cam').textContent='取消';$('hint').textContent='请允许使用前置相机'
 let phase='permission',timer
 try{
  // Request capture from the click, without awaiting JS, model or WASM downloads first.
  const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'user'},width:{ideal:480},height:{ideal:480},frameRate:{ideal:20}},audio:false})
  if(session!==id){stream.getTracks().forEach(t=>t.stop());return}
  video.srcObject=stream;video.muted=true;video.playsInline=true
  stream.getVideoTracks()[0].onended=()=>{if(id===session){stopCam();explain('相机已停用，请重新开启。')}}
  $('tracking').hidden=false;$('tracking').textContent='正在启动'
  phase='video'
  timer=setTimeout(()=>{if(session===id){stopCam();explain('相机没有返回画面，请用系统浏览器打开后重试。')}},12000)
  await video.play()
  if(id!==session)return
  clearTimeout(timer);phase='assets'
  $('cam').textContent='关闭手势'
  guide();track(id)
  timer=setTimeout(()=>{if(session===id)source?.abort()},90000)
  if(!model){
   if(!loading)loading=loadVision(signal).finally(()=>{loading=null})
   try{model=await loading}catch(err){if(id!==session)return;if(err.name==='AbortError'||err.message==='stopped')model=await loadVision(signal);else throw err}
  }
  if(id!==session)return
  guide()
 }catch(e){
  if(session!==id)return
  if(phase==='assets'){guide(true);return}
  stopCam()
  let advice='相机启动失败，请用手机系统浏览器重试。'
  if(e.name==='NotAllowedError'||e.name==='SecurityError')advice='未获得相机权限。请在浏览器的网站设置中允许相机。微信中请点右上角菜单，选择在浏览器打开。'
  if(e.name==='NotFoundError')advice='没有可用相机，仍可通过滑动和点按控制圣诞树。'
  if(e.name==='NotReadableError')advice='无法使用摄像头，请关闭占用相机的应用再试。'
  explain(advice)
 }finally{clearTimeout(timer)}
}
