const video=$('lens')
let cameraOn=false,session=0,model=null,loading=null,scanID=0,source=null
const base=new URL('./vision/',location.href)
const mirror='https://registry.npmmirror.com/@mediapipe/tasks-vision/0.10.22-rc.20250304/files/wasm/'
const modelURL='https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'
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
 $('monitor').hidden=$('guidance').hidden=true;document.body.classList.remove('camera')
 $('cam').textContent='开启手势';spread(target)
}
onpagehide=stopCam
document.onvisibilitychange=()=>{
 if(document.hidden){stopCam();music.pause()}
 else if(state!=='gift')playMusic()
}
async function bytes(name,fast,signal){
 // Pin both copies to the build's SHA-256. Only static assets leave the site.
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
  // Start site copy immediately on failure, or after a slow first response.
  if(!Promise.any)return await head.catch(fallback)
  const delayed=Promise.race([head.catch(()=>null),new Promise(ok=>setTimeout(ok,2200))]).then(result=>result||fallback())
  const routes=[head,delayed]
  if(name==='hand.task'){
   const cdn='https://testingcf.jsdelivr.net/gh/Kurumi-Tao/starlit-noel@6fc3fc8/vision/hand.task'
   routes.push(new Promise(ok=>setTimeout(ok,4800)).then(()=>get(cdn)))
  }
  return await Promise.any(routes)
 }finally{signal.removeEventListener('abort',cancel);ac.abort()}
}
async function loadVision(signal){
 const {HandLandmarker,FilesetResolver}=await import(new URL('vision_bundle.mjs',base).href)
 const simd=await FilesetResolver.isSimdSupported()
 async function create(useSIMD,taskPromise){
  const name=useSIMD?'vision_wasm_internal':'vision_wasm_nosimd_internal'
  const [bin,task]=await Promise.all([bytes(name+'.wasm',mirror+name+'.wasm',signal),taskPromise])
  const url=URL.createObjectURL(new Blob([bin],{type:'application/wasm'}))
  try{
   if(signal.aborted)throw Error('stopped')
   const path=new URL(name+'.js',base).href
   return await HandLandmarker.createFromOptions({wasmLoaderPath:path,wasmBinaryPath:url},{
    baseOptions:{modelAssetBuffer:new Uint8Array(task),delegate:'CPU'},runningMode:'VIDEO',
    numHands:1,minHandDetectionConfidence:.46,minHandPresenceConfidence:.45,minTrackingConfidence:.45
   })
  }finally{URL.revokeObjectURL(url)}
 }
 const task=bytes('hand.task',modelURL,signal)
 try{return await create(simd,task)}
 catch(error){if(!simd||signal.aborted)throw error;await task;return await create(false,task)}
}
function classify(h,aspect){
 const dist=(a,b)=>Math.hypot((h[a].x-h[b].x)*aspect,h[a].y-h[b].y)
 const size=Math.max(dist(0,9),dist(5,17))
 if(size<.045)return ''
 const fingers=[8,12,16,20].filter(t=>dist(t,0)>dist(t-2,0)*1.13&&dist(t,t-3)>.52*size).length
 if(dist(4,8)<.34*size&&fingers>=2)return 'pinch'
 if(fingers>=3)return 'open'
 if(!fingers&&dist(8,0)<1.45*size)return 'fist'
 return ''
}
function track(id){
 const simple=contourReader()
 let opened=false,oldModel=model
 let previous='',frames=0,prevTime=-1,last=0,latched='',empty=0
 const update=now=>{
  if(id!==session)return
  if(now-last>(model?94:115)&&video.readyState>=2&&video.videoWidth&&video.currentTime!==prevTime){
   prevTime=video.currentTime;last=now
   try{
    if(oldModel!==model){oldModel=model;frames=0;latched=''}
    const points=model?.detectForVideo(video,performance.now()).landmarks[0]
    let action=model?(points?classify(points,video.videoWidth/video.videoHeight):''):simple(video)
    if(!model&&action==='fist'&&!opened&&!target)action=''
    $('tracking').textContent=({open:'张掌',fist:'握拳',pinch:'捏合'})[action]||(points?'已看到手':model?'请抬手入镜':'掌心对准圆圈')
    if(!action){if(++empty>4)latched=''}else empty=0
    frames=action===previous?frames+1:1;previous=action
    if(frames>=(model?3:4)&&action&&action!==latched){
      if(action==='open')opened=true
      latched=action
      if(action==='pinch'){if(photos.length)show($('view').open?idx+1:0);else spread(1-target)}
      if(action==='open'&&!$('view').open)spread(1)
      if(action==='fist'){if($('view').open)$('view').close();spread(0)}
    }
   }catch{
    if(model){
     try{model.close()}catch{}model=null;guide()
    }else{
     stopCam();explain('相机画面中断，请重试，或用双指展开和收拢。');return
    }
   }
  }
  scanID=requestAnimationFrame(update)
 }
 scanID=requestAnimationFrame(update)
}
function guide(){
 $('monitor').classList.toggle('simple',!model)
 $('hint').textContent=model?'张掌展开 · 握拳合拢'+(photos.length?' · 捏合看照片':''):'简易模式 · 对准掌心，张掌或握拳'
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
  document.body.classList.add('camera');$('monitor').hidden=false;$('tracking').textContent='正在启动'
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
  if(phase==='assets'){guide();return}
  stopCam()
  let advice='相机启动失败，请用手机系统浏览器重试。'
  if(e.name==='NotAllowedError'||e.name==='SecurityError')advice='未获得相机权限。请在浏览器的网站设置中允许相机。微信中请点右上角菜单，选择在浏览器打开。'
  if(e.name==='NotFoundError')advice='没有可用相机，仍可通过滑动和点按控制圣诞树。'
  if(e.name==='NotReadableError')advice='无法使用摄像头，请关闭占用相机的应用再试。'
  explain(advice)
 }finally{clearTimeout(timer)}
}
