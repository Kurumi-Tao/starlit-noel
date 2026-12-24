
const $=id=>document.getElementById(id),data=JSON.parse($('data').textContent),C=$('sky'),g=C.getContext('2d'),bg=document.createElement('canvas'),b=bg.getContext('2d')
$('sub').textContent=data.intro;$('wish').textContent=data.msg
let seed=728,W,H,S,D,T=0,state='gift',start=0,spin=0,scatter=0,target=0,hit=[],particles=[],burst=0,idx=0
const r=()=>((seed=seed*16807%2147483647)/2147483647),tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x))
function dot(c,x,y,a,color){c.fillStyle=color;c.beginPath();c.arc(x,y,a,0,tau);c.fill()}
function grad(c,x,y,u,v,...colors){let f=c.createLinearGradient(x,y,u,v);colors.forEach((k,i)=>f.addColorStop(i/(colors.length-1),k));return f}
function glow(c,x,y,a,color){let f=c.createRadialGradient(x,y,0,x,y,a);f.addColorStop(0,color);f.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=f;c.fillRect(x-a,y-a,a*2,a*2)}
function star(c,x,y,a,color,n=4){c.beginPath();for(let i=0;i<n*2;i++){let t=i*Math.PI/n,z=i%2?a*(n==4?.2:.46):a;c.lineTo(x+Math.sin(t)*z,y-Math.cos(t)*z)}c.closePath();c.fillStyle=color;c.fill()}
function path(c,points,ink){
 c.beginPath();for(const [x,y] of points)c.lineTo(x,y)
 c.closePath();c.fillStyle=ink;c.fill()
}
function scenery(c,w,h,k){
 seed=342+k
 let base=Math.min(w,h)
 c.fillStyle=grad(c,0,0,0,h,'#030720','#0e1743',k?['','#643761','#0b4364','#843842','#394887','#0b575f','#5e5288'][k]:'#164160',k%2?'#ff9e89':'#8aadd7','#0e162e')
 c.fillRect(0,0,w,h)
 // Veils of northern light
 c.save();c.globalCompositeOperation='lighter'
 for(let j=0;j<3;j++)for(let x=0;x<w;x+=2){
  let a=x/w, phase=6.9*a+j*.46+k*2, edge=h*(.38+.128*Math.sin(phase)+.05*Math.sin(phase*1.73)+j*.059+.009*r()),v=(.17+.035*r()+.068*Math.cos(phase*3.2))*h
  c.globalAlpha=(.26+.65*Math.pow(Math.abs(a-.5)*2,.65))*(.7+r()*.3)
  let hue=['#21dfbd','#37eade','#936aff'][j]
  c.fillStyle=grad(c,0,edge-v,0,edge+v*.3,hue+'00',hue+'15',hue+'4d',hue+'93',hue+'00')
  c.fillRect(x,edge-v,2,v*1.31)
 }
 c.globalAlpha=1
 for(let i=0;i<900;i++){
  let x=r()*w,y=r()*h*.72
  dot(c,x,y,r()*1.05,'#fff8e4'+(45+~~(170*r())).toString(16))
  if(i%22===0){glow(c,x,y,5+r()*9,'#7acfff63');star(c,x,y,1+r()*3.5,'#d7ebffce')}
 }
 c.restore()
 let mx=w*(k?.17+.64*r():.158),my=h*(k?.24+.14*r():.34),mr=base*(k?.065:.042)
 glow(c,mx,my,5*mr,'#9bdaff68');glow(c,mx,my,1.95*mr,'#fff5cf94')
 c.beginPath();c.arc(mx,my,mr,0,tau)
 if(k%2===0)c.arc(mx+mr*.37,my-mr*.34,mr*.88,0,tau,true)
 c.save();c.clip('evenodd');c.beginPath();c.arc(mx,my,mr,0,tau);c.fillStyle='#fffae3';c.fill();c.restore()
 // Frosted ridges and atmospheric perspective
 for(let j=0;j<4;j++){
  let z=0,prev=0,tint=['#637da8','#304575','#1b2b50','#101e3d'][j]
  for(let x=0;x<w;x++){
   z=.94*z+(r()-.5)*3
   let y=h*(.626+j*.052+.042*Math.sin(x/w*13+j*3+k)+.017*Math.sin(x/w*35+j)+.009*Math.sin(x/w*66+j*5)+.007*Math.cos(x/w*110))+z
   c.fillStyle=tint;c.fillRect(x,y,1,h-y)
   c.fillStyle=j===0?'#d7f4ff75':'#bddeff55';c.fillRect(x,y,1,(prev>y?1:.18)*(1+base*(.009+r()*.007)/(j+1)))
   prev=y
  }
 }
 c.fillStyle=grad(c,0,h*.793,0,h,'#3b547c','#162945','#030a1a');c.fillRect(0,h*.793,w,h*.207)
 for(let i=0;i<950;i++){c.fillStyle='#a9d6ff29';c.fillRect(w*r(),h*(.8+.2*r()),w*r()*.037,.8)}
 for(let i=0;i<120;i++){c.fillStyle='#ffeacb66';c.fillRect(mx+base*(r()-.64)*.14,h*(.8+.17*r()),r()*base*.04,1)}
 for(let i=0;i<w/7;i++){
  let x=r()*w,y=h*(.795+.009*r()),a=base*(.004+.009*r());if(Math.abs(x-w/2)<w*.136)continue
  c.fillStyle='#12213b';c.fillRect(x-a,y-a*1.8,2*a,2*a)
  path(c,[[x-a*1.4,y-a*1.7],[x,y-a*3.2],[x+a*1.4,y-a*1.7]],'#bcd6e9')
  glow(c,x,y-a,a*2,'#ffae5180')
  c.fillStyle='#ffe2a0';c.fillRect(x-a*.6,y-a*1.16,a*.4,a*.7);c.fillRect(x+a*.3,y-a*1.16,a*.4,a*.7)
  for(let n=0;n<6;n++){c.fillStyle='#ffc28450';c.fillRect(x+(r()-.5)*a*1.6,y+1+r()*a*3,a*r(),1)}
 }
 for(let j=0;j<3;j++)for(let i=0;i<100;i++){
  let x=w*r(),q=Math.abs(x/w-.5)*2,y=h*(.815+j*.105+r()*.044)
  if(q<.46+j*.155)continue
  let a=h*(.03+Math.pow(q,4)*r()*(.26+j*.115))
  for(let l=0;l<26;l++){
   let f=l/26,m=a*(.009+f*(.074+r()*.108)),p=y-a+f*a*.9
   path(c,[[x,p],[x-m,p+a*.12],[x,p+a*.091],[x+m,p+a*.12]],['#193755','#10203e','#040c1f'][j])
   if(l%4===0)path(c,[[x,p],[x-m,p+a*.119],[x,p+a*.075]],'#d0e5ff42')
   if(j===2&&l%3===0&&a>h*.22){let X=x+m*Math.sin(l),Y=p+a*.108;glow(c,X,Y,base*.019,'#ff984c9e');dot(c,X,Y,base*.002,'#fff8b8')}
  }
 }
}
function box(t){
 g.save();g.translate(W/2,H*.536+6*Math.sin(T*1.7));let u=S/544;g.scale(u,u);g.globalAlpha=clamp(1-t)
 glow(g,0,-25,211,'#ffb04672')
 const metal=(x,y,X,Y)=>grad(g,x,y,X,Y,'#853e0b','#ffd975','#fff7b9','#dea143','#9f510c','#ffdc80')
 function shape(d,fill,stroke){let p=new Path2D(d);g.fillStyle=fill;g.fill(p);if(stroke){g.strokeStyle=stroke;g.stroke(p)}}
 function panel(side,len,x,y,h,top){
  g.save()
  g.transform(side,side===1?-.225:-.125,0,1,x,y)
  let f=grad(g,0,0,len,h,side===1?'#74102c':'#b41733',side===1?'#a61423':'#f4443d','#8d0b2b','#5d0a21')
  g.fillStyle=f;g.fillRect(0,0,len,h);g.strokeStyle='#ffb578';g.strokeRect(0,0,len,h)
  g.strokeStyle='#fac27598';g.strokeRect(4,4,len-8,h-8)
  g.fillStyle=grad(g,0,0,0,h,'#48041bbd','#e12f2a00','#40051859');g.fillRect(0,0,len,h)
  for(let i=10;i<len;i+=16)for(let j=11;j<h-6;j+=18)star(g,i,j,2.6+Math.sin(i+j),'#ffe395bc')
  let mid=len*.5,m=len*.124;g.fillStyle=metal(mid-m,0,mid+m,0);g.fillRect(mid-m,0,2*m,h)
  g.fillStyle='#fff8c070';g.fillRect(mid-m+2,0,1,h);g.fillRect(mid+m-3,0,1,h)
  if(!top&&side===-1){
   g.strokeStyle='#ffe48a';g.beginPath();g.moveTo(mid,0);g.quadraticCurveTo(mid+6,12,mid-1,26);g.stroke()
   let a=mid-1;glow(g,a,39,28,'#ffbe59c7');dot(g,a,39,15,metal(a-14,27,a+14,52));dot(g,a,39,12,'#8e0e23');star(g,a,39,10,'#fff0a5',5)
  }
  g.restore()
 }
 panel(-1,111,25,-12,108,false);panel(1,63,25,-12,108,false)
 g.translate(0,-t*180);g.rotate(-t*.57)
 panel(-1,119,27,-43,35,true);panel(1,69,27,-43,35,true)
 shape('M-92 -58L-23 -73L96 -59L27 -43Z','#e84437','#ffba76')
 shape('M-47 -52L21 -68L52 -64L-18 -48Z',metal(-47,-52,-18,-48))
 shape('M-66 -64L52 -49L70 -53L-49 -67Z','#ffce6a')
 for(let sign of [-1,1]){
  g.save();g.scale(sign,1);if(sign===-1)g.rotate(.11)
  shape('M-4 -60C37 -57 44 -50 50 -28L63 -42L79 -37Q57 -74 2 -71Z',metal(42,-72,50,-29))
  shape('M-1 -59 C22 -153 109 -124 78 -78 Q66 -56 0 -56Z',metal(0,-120,55,-57),'#ffe48b')
  shape('M5 -60 C37 -90 84 -100 73 -81 Q64 -60 5 -60Z',grad(g,0,-90,0,-60,'#562005','#c97516','#af6612','#713006'))
  shape('M-2 -62 Q38 -145 78 -109 Q39 -137 0 -61Z','#fff6ad')
  g.restore()
 }
 shape('M-16 -76 Q0 -84 15 -75 L12 -54 Q-2 -48 -14 -56Z',metal(-17,-76,16,-72),'#ffe690')
 for(let i=0;i<9;i++){let x=Math.cos(i*52)*84,y=-51+Math.sin(i*26)*27;star(g,x,y,Math.max(.01,6*Math.sin(T*2+i*6.9)),'#fffbd6')}
 g.restore()
}
function resize(){W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio,1.65,2000/Math.max(W,H));S=Math.min(W*.93,H*.87);C.width=bg.width=W*D;C.height=bg.height=H*D;for(let c of [g,b])c.scale(D,D);scenery(b,W,H,0)}
onresize=resize;resize();g.drawImage(bg,0,0,W,H)
const art=Array.from({length:6},(_,i)=>{let c=document.createElement('canvas');c.width=520;c.height=540;scenery(c.getContext('2d'),520,540,i+1);return {src:c.toDataURL(),note:['把今年的第一场雪，寄给你。','今晚的月亮，像一盏留着的灯。','想和你沿着湖边，一直走到天亮。','这张，留给一起看过的晚霞。','许个愿吧，趁星星还没走远。','下一场雪，我们一起看。'][i]}})
let photos=[];
const flakes=Array.from({length:160},()=>[r(),r(),r()]),lights=Array.from({length:3400},(_,i)=>{let y=Math.sqrt(r()),a=r()*tau;return [y,a,.334*y*(.87+.13*Math.cos(38*y))*Math.sqrt(r()),r(),r(),r()]})
const halos=new Map()
function halo(x,y,size,color){
if(!halos.has(color)){let a=document.createElement('canvas');a.width=a.height=48;glow(a.getContext('2d'),24,24,24,color+'60');halos.set(color,a)}
g.drawImage(halos.get(color),x-size,y-size,size*2,size*2)
}
const music=$('music'),sound=$('sound')
let enabled=true
function label(){sound.textContent=enabled?'♫ 开':'♫ 关';sound.setAttribute('aria-pressed',String(enabled))}
function playMusic(){if(enabled)music.play().catch(()=>{enabled=false;label()})}
sound.onclick=()=>{enabled=!enabled;label();if(enabled)playMusic();else music.pause()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)music.pause();else if(state!=='gift')playMusic()})
function orbit(cx,cy,w,h,tilt,t,n){
g.save();g.translate(cx,cy);g.rotate(tilt);g.scale(w,h)
g.beginPath();g.arc(0,0,1,0,tau);g.restore()
g.strokeStyle='#ffdf9566';g.lineWidth=.75;g.stroke()
for(let i=0;i<n;i++){
let a=t+i*2.39996,x=w*Math.cos(a),y=h*Math.sin(a),px=cx+x*Math.cos(tilt)-y*Math.sin(tilt),py=cy+y*Math.cos(tilt)+x*Math.sin(tilt),m=1.2+Math.sin(i*31+T*2)
if(i%7===0){halo(px,py,13*m,'#ffba49');star(g,px,py,4*m,'#fffad6')}else dot(g,px,py,.7*m,'#ffe6a1')
}}
function skyShow(age){
g.save();g.globalCompositeOperation='lighter'
for(let i=0;i<3;i++){
let t=(T*.24+i*.33)%1,x=W*(1.15-1.6*t),y=H*(.01+i*.11+t*.37)
g.strokeStyle=grad(g,x,y,x+S*.27,y-S*.12,'#fff9d9','#83d6ff00');g.beginPath();g.moveTo(x,y);g.lineTo(x+S*.27,y-S*.12);g.stroke();star(g,x,y,4,'#fffadb');halo(x,y,14,'#ffc374')}
let cx=W/2,cy=H*.54
if(state==='gift'){
orbit(cx,cy,S*.403,S*.128,-.35,T*.52,83)
orbit(cx,cy,S*.39,S*.137,.32,-T*.38,67)
for(let i=0;i<64;i++){let p=(i*.618+T*.125)%1,a=i*93+T*.5,x=cx+S*(.12+.28*p)*Math.cos(a),y=cy+S*(.23-.65*p);g.globalAlpha=Math.sin(p*Math.PI);halo(x,y,9,'#ffa74a');dot(g,x,y,1.25,'#ffe195')}
}
if(state==='tree'&&age<2){
let t=age/2;g.globalAlpha=Math.pow(1-t,2);glow(g,cx,cy,S*(.22+t),'#fff3c8ff')
for(let i=0;i<245;i++){let a=i*2.4+t*.52,m=S*(.2+((i*357)%100)/110),k=1-Math.pow(1-t,4),x=Math.cos(a)*m,y=Math.sin(a)*m
g.beginPath();g.moveTo(cx+x*k,cy+y*k);g.lineTo(cx+x*k*.85,cy+y*k*.85);g.strokeStyle=i%3?'#ffce6a':'#abfff4';g.stroke();star(g,cx+x*k,cy+y*k,3+i%5,'#fff2bc')}}
g.restore()
}
function jewels(h,cx,top,rot){
g.save();g.globalAlpha*=1-scatter
for(let i=0;i<42;i++){
let y=.19+.78*Math.sqrt((i+.2)/42),a=rot+i*2.4,d=Math.cos(a)
if(d<0)continue
let x=cx+h*.317*y*Math.sin(a),Y=top+h*y*(1+.061*d),m=h*(.012+.008*d)
let f=g.createRadialGradient(x-m*.36,Y-m*.45,.1,x,Y,m)
f.addColorStop(0,'#ffffdf');f.addColorStop(.27,i%3?'#ffbe42':'#ff5e55');f.addColorStop(.77,i%3?'#ac5812':'#960b2c');f.addColorStop(1,'#ffe295')
dot(g,x,Y,m,f);g.fillStyle='#ffda89';g.fillRect(x-m*.24,Y-m*1.21,m*.48,m*.32)}
g.globalCompositeOperation='lighter'
orbit(cx,top+h*1.035,h*.395,h*.046,0,T*.6,83)
for(let i=0;i<5;i++){let a=i*1.256+T*.12;g.save();g.translate(cx,top);g.rotate(a);g.fillStyle=grad(g,0,0,0,-h*.166,'#ffcd6188','#ffb65300');g.beginPath();g.moveTo(-h*.028,0);g.lineTo(0,-h*.166);g.lineTo(h*.028,0);g.fill();g.restore()}
star(g,cx,top,h*(.09+.023*Math.sin(T*3)),'#ffdb8377')
g.restore()
}

function tree(age){
let f=1-Math.pow(1-clamp((age-.25)/1.95),3),h=Math.min(H*(W<=720?.55:.59),W*1.16),top=H*(W<=720?.465:.44)-h*.46,cx=W/2,rot=spin+T*.22
g.save();g.globalAlpha=f;glow(g,cx,H*.47,h*.59,'#13cba733')
g.save();g.globalAlpha*=f*(1-scatter)
for(let j=7;j>0;j--){
 let y=top+h*j/7,m=h*j*.046
 let color=grad(g,0,y-h*.3,0,y,'#021b32','#083b43','#12615c','#24a185')
 for(let i=0;i<31;i++){
  let a=i*2.4+rot,x=cx+Math.cos(a)*m,yy=y+Math.sin(a)*.035*h
  path(g,[[cx,Math.max(top,y-h*.265)],[x-.004*h,yy],[x*.8+cx*.2,yy-.02*h]],color)
 }
}
g.restore()
for(let i=0;i<lights.length;i++){
let [y,a,m,v,u,z]=lights[i],ribbon=i<410
if(ribbon){y=i/410;a=y*31;m=.345*y+.014}
let d=Math.cos(a+rot),x=cx+Math.sin(a+rot)*m*h,Y=top+h*y+d*m*h*.21
if(ribbon)Y+=(v-.5)*h*.006;let k=1-f+scatter*.85;x+=(v-.5)*W*k*1.4;Y+=(u-.5)*H*k
let size=(.52+z*1.4)*(.87+.18*d)*Math.min(1.45,h/390),color=ribbon?'#ffdf89':v>.94?'#ff5354':v>.81?'#fff0ab':d>0?'#40ddb3':'#148f87'
if(ribbon||v>.81){halo(x,Y,size*(6+2*Math.sin(T*3+a)),color);if(v>.94&&!ribbon)size*=2}
dot(g,x,Y,size,color)
if(i%29==0)star(g,x,Y,size*(2.6+2*Math.sin(T*3+a)),'#fff6ca')
}
g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=1-scatter
for(let i=0;i<6;i++){
 let p=(T*.09+i/6)%1
 for(let j=0;j<25;j++){
 let y=p-j*.00135;if(y<0)continue
 let a=rot+y*31,m=h*(.345*y+.014),x=cx+Math.sin(a)*m,Y=top+y*h+Math.cos(a)*m*.21
 g.globalAlpha=.36*f*(1-j/25)*(1-scatter)
 halo(x,Y,h*.024,'#ffa041')
 if(!j){g.globalAlpha=f*(1-scatter);star(g,x,Y,h*.026,'#fffad5')}
 }}
g.restore();jewels(h,cx,top,rot);glow(g,cx,top,h*.14,'#ffb03bcd');star(g,cx,top,h*.062,'#ffce60',5);star(g,cx,top,h*.041,'#fffada',5)
g.globalAlpha=clamp((age-1.25)*2);hit=[]
let n=photos.length,cols=W>H?Math.min(4,n):Math.min(n,n>6?3:2),rows=Math.ceil(n/cols),cell=Math.min(W*.91/cols,H*.6/rows,245)
photos.forEach(({im},i)=>{
let row=Math.floor(i/cols),count=Math.min(cols,n-row*cols),p=n===1?.56:.26+.65*i/(n-1),a=rot+i*2.4,x=cx+h*p*.29*Math.sin(a),y=top+p*h,w=Math.min(h*(n>6?.087:.112),W*.15)
x+=(cx+(i%cols-(count-1)/2)*cell-x)*scatter;y+=(H*.45+(row-(rows-1)/2)*cell-y)*scatter;w+=(cell*.83-w)*scatter
hit.push({x,y,w});g.save();g.translate(x,y);g.rotate(.14*Math.sin(a)*(1-scatter));g.fillStyle='#fff0c8';g.shadowColor='#050815';g.shadowBlur=10;g.fillRect(-w*.5,-w*.52,w,w*1.07);g.shadowBlur=0;let m=Math.min(im.width,im.height);if(m)g.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,-w*.46,-w*.48,w*.92,w*.92);g.restore()
});g.restore()
}
function fireworks(){g.save();g.globalCompositeOperation="lighter";
if(T>burst){burst=T+.35;let x=W*(.12+r()*.76),y=H*(.09+r()*.58),c=['#ffd476','#fc86a9','#78ffed','#e8ccff'][~~(r()*4)]
const heart=r()>.69
for(let i=0;i<132;i++){let a=i/132*tau,m=(.09+.29*r())*S
let u=m*Math.cos(a),v=m*Math.sin(a)
if(heart){u=S*.012*16*Math.sin(a)**3;v=-S*.012*(13*Math.cos(a)-5*Math.cos(a*2)-2*Math.cos(3*a)-Math.cos(4*a))}
particles.push({x,y,c:heart?'#ff7bb0':c,u,v,t:T})}}
particles=particles.filter(p=>T-p.t<1.8)
for(let p of particles){let t=T-p.t,k=1-Math.exp(-2*t);g.globalAlpha=1-t/1.8;g.strokeStyle=p.c;g.lineWidth=1.7;g.beginPath();for(let j of [k-.36*(1-k),k])g.lineTo(p.x+j*p.u,p.y+j*p.v+65*t*t);g.stroke();halo(p.x+k*p.u,p.y+k*p.v+65*t*t,7,p.c);dot(g,p.x+k*p.u,p.y+k*p.v+65*t*t,1.7,p.c)}g.restore()
}
function frame(ms){
if($('edit').open||$('share').open||$('view').open){requestAnimationFrame(frame);return}
T=ms/1000;g.drawImage(bg,0,0,W,H);let age=T-start;skyShow(age)
for(let [a,b,v] of flakes){let x=a*W+12*Math.sin(T+b*21),y=((b+T*(.015+.036*v))%1)*H;dot(g,x,y,.45+v*1.5,'#fffaf0ac');if(v>.92)star(g,x,y,4+2*Math.sin(T*3+a*30),'#fff6d4')}
if(state==='gift'||state==='tree'&&age<.75)box(state==='gift'?0:age/.75)
if(state==='tree'){scatter+=(target-scatter)*.1;tree(age);if(age>1.8)$('foot').hidden=false}
if(state==='end')fireworks()
requestAnimationFrame(frame)}
requestAnimationFrame(frame)
function spread(v){target=v;$('spread').textContent=v?'合成树':'展开相册';$('hint').textContent=v?'点一张照片，读读背后的小字':'左右滑动旋转 · 点照片看留言'}
$('open').onclick=()=>{playMusic();state='tree';start=T;$('open').hidden=true;$('ui').className='play';spread(0)}
$('spread').onclick=()=>spread(1-target)
$('last').onclick=()=>{stopCam();state='end';burst=0;$('foot').hidden=true;$('end').hidden=false}
$('again').onclick=()=>{state='gift';$('end').hidden=true;$('open').hidden=false;$('ui').className='';scatter=target=spin=0;particles=[]}
function show(i){idx=(i+photos.length)%photos.length;$('pic').src=photos[idx].src;$('words').textContent=photos[idx].note;if(!$('view').open)$('view').showModal()}
$('close').onclick=()=>$('view').close();$('next').onclick=()=>show(idx+1);$('prev').onclick=()=>show(idx-1)
let drag
C.onpointerdown=e=>{drag=[e.clientX,e.clientY,spin];C.setPointerCapture(e.pointerId)}
C.onpointermove=e=>{if(drag&&!target)spin=drag[2]+(e.clientX-drag[0])*.013}
C.onpointerup=e=>{if(drag&&state==='tree'&&T-start>1.5&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<12){let i=hit.findIndex(p=>Math.abs(e.clientX-p.x)<Math.max(20,p.w*.52)&&Math.abs(e.clientY-p.y)<Math.max(20,p.w*.56));if(i>=0)show(i)}drag=null}
C.onpointercancel=()=>drag=null
const video=document.querySelector('video')
let model,run=0,lastTime=0
function stopCam(){run++;video.srcObject?.getTracks().forEach(t=>t.stop());video.srcObject=null;$('cam').textContent='开启手势';spread(target)}
onpagehide=stopCam;document.onvisibilitychange=()=>{if(document.hidden)stopCam()}
$('cam').onclick=async()=>{
if($('cam').textContent!=='开启手势')return stopCam()
let id=++run;setTimeout(()=>{if(run===id&&$('cam').textContent==='取消加载'){stopCam();$('hint').textContent='手势加载超时，仍可滑动和点按'}},25000);$('cam').textContent='取消加载';$('hint').textContent='正在加载手势模型…'
try{
if(!navigator.mediaDevices)throw Error()
const root='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/'
if(!model){let {FilesetResolver,HandLandmarker}=await import(root+'vision_bundle.mjs');model=await HandLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(root+'wasm'),{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'},runningMode:'VIDEO',numHands:1})}
if(run!==id)return
let stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:480},audio:false})
if(run!==id){stream.getTracks().forEach(t=>t.stop());return}
video.srcObject=stream;await video.play();if(run!==id)return
$('cam').textContent='关闭手势';let prev='',count=0,held=false
function scan(now){
if(run!==id)return
if(now-lastTime>90&&video.readyState>=2){
lastTime=now;let h=model.detectForVideo(video,now).landmarks[0]
if(h){let dist=(i,j)=>Math.hypot(h[i].x-h[j].x,h[i].y-h[j].y),fingers=[8,12,16,20].filter(i=>dist(i,0)>dist(i-2,0)*1.15).length
let action=dist(4,8)<dist(5,17)*.32&&fingers>=2?'pinch':fingers===4?'open':!fingers?'fist':''
count=action===prev?count+1:1;prev=action
if(count>=3){if(action==='pinch'&&!held){held=true;show($('view').open?idx+1:0)}
if(action!=='pinch')held=false
if(action==='open'&&!$('view').open)spread(1)
if(action==='fist'){$('view').close();spread(0)}}}
$('hint').textContent='张掌展开 · 握拳合拢 · 捏合看下一张'}
requestAnimationFrame(scan)}
requestAnimationFrame(scan)
}catch{if(id===run){stopCam();$('hint').textContent='手势未启用，请检查网络和相机权限，或直接点按'}}}
