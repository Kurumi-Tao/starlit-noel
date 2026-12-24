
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
function box(g,t=0){
 g.save();g.scale(.008,.008)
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

const themes={
 gold:{tint:'#ffb446',sky:'#105356',glow:'#ffae32',ball:'#db1b2f',light:'#fff4c3',pine:157},
 rose:{tint:'#ffa896',sky:'#603457',glow:'#ff7985',ball:'#ca1754',light:'#ffe2ce',pine:313},
 ice:{tint:'#98e5ff',sky:'#143c76',glow:'#69c6ff',ball:'#0563bb',light:'#ecffff',pine:192}
}
let theme=themes.gold,photos=[],sprites={},limbs=[],beads=[],shine=[],dust=[],floorY,h,topY,cx,treeRot=0
function image(size,draw){
 let m=document.createElement('canvas');m.width=m.height=size
 let c=m.getContext('2d');c.translate(size/2,size/2);c.scale(size/2,size/2);draw(c);return m
}
function stroke(c,x,y,x2,y2,width,col){
 c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=col;c.lineWidth=width;c.stroke()
}
function drawPic(pic,x,y,w,angle=0,sy=1){
 if(!angle){g.drawImage(pic,x-w/2,y-w*sy/2,w,w*sy);return}
 g.save();g.translate(x,y);g.rotate(angle);g.drawImage(pic,-w/2,-w*sy/2,w,w*sy);g.restore()
}
function twig(c,tone){
 // A curved pine stem, long lateral shoots and individual needles.
 const col=(v)=>'hsl('+(theme.pine+v*.3)+' 45% '+v+'%)'
 c.lineCap='round'
 for(let i=0;i<=16;i++){
  let p=i/16,dy=-.66+1.45*p
  stroke(c,0,dy,0,dy+.11,.045*(1.05-p),'#342710')
  for(let side of [-1,1]){
   let len=(.27+.21*r())*(1.2-p*.88),x=side*len,y=dy+(.25+.16*r())*(1.14-.72*p)
   stroke(c,0,dy,x,y,.017,col(12))
   for(let n=0;n<31;n++){
    let t=n/31,a=t*x,b=dy+t*(y-dy),angle=Math.atan2(y-dy,x)+(n%2?1:-1)*(.2+.89*r()),s=.045+.14*r()
    let light=(tone+6*r()+5*p+6*t)*(n%2?1:.59)
    stroke(c,a,b,a+s*Math.cos(angle),b+s*Math.sin(angle),.011+r()*.011,col(light))
    if(r()<.1)stroke(c,a+s*.7*Math.cos(angle),b+s*.7*Math.sin(angle),a+s*Math.cos(angle),b+s*Math.sin(angle),.011,'#e4f2db67')
   }
  }
 }
}
function jewel(c,base,trim){
 glow(c,0,0,1,base+'77')
 let f=c.createRadialGradient(-.26,-.38,.02,0,0,.8)
 for(let [v,color] of [[0,'#fffcd3'],[.18,base],[.48,base],[.73,'#280e16'],[.91,base],[1,'#ffeda1']])f.addColorStop(v,color)
 dot(c,0,.04,.79,f)
 c.save();c.beginPath();c.arc(0,.04,.79,0,tau);c.clip()
 if(trim){
  for(let i=-2;i<=2;i++){c.beginPath();c.ellipse(0,-.16+i*.084,.94,.37,0,0,Math.PI);c.strokeStyle=i%2?'#fff5c7':'#c48a2c';c.lineWidth=i===0?.075:.032;c.stroke()}
  for(let i=-3;i<=3;i++)star(c,i*.224,-.18-i*i*.032,.065,'#fef4b5')
 }
 for(let i=0;i<70;i++){
  let x=r()*1.6-.8,y=.18+r()*.54
  dot(c,x,y,.004+.018*r(),r()<.7?'#ffda894d':'#ffeaaaed')
 }
 c.restore()
 c.fillStyle=grad(c,-.155,0,.155,0,'#8a521a','#ffefae','#a06621');c.fillRect(-.155,-.86,.31,.15)
 c.fillStyle='#fff9d9c9';c.beginPath();c.ellipse(-.32,-.41,.21,.091,-.63,0,tau);c.fill()
 star(c,.42,.48,.105,'#fff4ae')
}
function spark(c){
 glow(c,0,0,1,theme.glow+'35');glow(c,0,0,.55,theme.tint+'8c')
 glow(c,0,0,.26,theme.light+'ed');dot(c,0,0,.095,'#fffdee')
}
function flare(c){
 glow(c,0,0,1,theme.glow+'3a');glow(c,0,0,.47,theme.tint+'90')
 for(let i=0;i<8;i++){
  c.rotate(Math.PI/4);let a=i%2?.95:.44
  path(c,[[-.036,0],[0,a],[.036,0]],grad(c,0,0,0,a,'#fffdeb','#ffe6a300'))
 }
 glow(c,0,0,.18,'#fffff3ff');dot(c,0,0,.04,'#ffffff')
}
function crown(c){
 let tips=Array.from({length:10},(_,i)=>[Math.sin(Math.PI*i/5)*(i%2?.393:.96),-Math.cos(Math.PI*i/5)*(i%2?.393:.96)])
 c.lineJoin='round';c.lineWidth=.025;c.strokeStyle='#fff7cd'
 path(c,tips,'#fff3c7');c.stroke()
 for(let i=0;i<10;i++){
  let [x,y]=tips[i],[u,v]=tips[(i+1)%10]
  path(c,[[0,0],[x,y],[u,v]],grad(c,0,0,x*.7+u*.4,y*.7+v*.4,...(i%2?['#fffcbb',theme.tint,'#a85e0d']:['#fffef2','#fffcce',theme.tint])))
 }
 star(c,0,0,.43,'#fff9d4',5)
}
function scenery(){
 seed=885;const c=b
 c.fillStyle=grad(c,0,0,0,H,'#01050c','#031823','#062629','#020713','#02060c')
 c.fillRect(0,0,W,H);glow(c,cx,topY+h*.51,h*.88,theme.sky+'bd')
 for(let i=0;i<40;i++){
  let x=r()*W,y=r()*floorY
  glow(c,x,y,h*(.08+.38*r()),i%3?theme.sky+'26':'#37356822')
 }
 for(let i=0;i<1150;i++){
  const x=r()*W,y=r()*floorY
  dot(c,x,y,r()*1.06,(i%5?'#ffeeb3':'#bce5ff')+(30+Math.floor(r()*154)).toString(16))
 }
 for(let i=0;i<48;i++){
  const x=W*r(),y=r()*H*.82
  if(Math.abs(x-cx)>h*.24)glow(c,x,y,h*(.007+r()**2*.07),i%2?theme.tint+'2c':'#7ad8df17')
 }
 // A band of faint mountains, snowbanks and pine silhouettes.
 for(let j=0;j<4;j++){
  let z=0,prev=0
  for(let x=0;x<W;x+=2){
   z=.973*z+(r()-.5)*2
   const y=floorY-h*(.19-j*.05+.036*Math.cos(13*x/W+j*2)+.06*Math.abs(x-cx)/W)+z
   c.fillStyle=['#174046','#103139','#091d29','#041220'][j];c.fillRect(x,y,2,H-y)
   if(j===0&&prev>y){c.fillStyle='#a2d8dd50';c.fillRect(x,y,2,1+r()*3)}prev=y
  }
 }
 glow(c,cx,floorY-h*.06,h*.68,theme.tint+'37')
 for(let j=0;j<3;j++)for(let i=0;i<140;i++){
  let x=W*r(),e=Math.abs(x-cx)/W*2,y=floorY+h*(.016+j*.031+r()*.03),a=h*(.04+(.06+e**3*.5)*r()*(.6+j*.2))
  if(e<.29+j*.2)continue
  c.fillStyle=['#0a232e','#061725','#020b13'][j]
  for(let k=1;k<30;k++){
   let p=k/30,yy=y-a*(1-p),v=p*a*(.08+.12*r())
   path(c,[[x,yy-.13*a],[x-v,yy],[x,yy-.022*a],[x+v,yy]],c.fillStyle)
   if(j===2&&k%4===0&&a>.12*h){
    const px=x+Math.sin(5*k)*v*.55;glow(c,px,yy,h*.015,theme.glow+'66');dot(c,px,yy,h*.0019,'#f7c664');c.fillStyle='#020b13'
   }
  }
 }
 c.fillStyle=grad(c,0,floorY-4,0,H,'#5a798855','#0b182bd9','#020710','#01060c');c.fillRect(0,floorY-4,W,H)
 for(let i=0;i<1200;i++){
   let x=W*r(),y=floorY+H*.21*r()
   c.fillStyle='#8dc5df16';c.fillRect(x,y,h*r()*.042,.7)
 }
 c.save();c.translate(cx,floorY);c.scale(1,.16);glow(c,0,0,h*.59,theme.tint+'aa');c.restore()
 // Fine threads of light with hanging jewelled stars.
 for(let side of [-1,1])for(let i=0;i<(W>H?5:2);i++){
  const x=cx+side*W*(.475-i*(W>H?.049:.079)),y=H*([.27,.16,.32,.08,.205][i]+(side<0?.05:.02)),rad=h*(i%2?.015:.022)
  stroke(c,x,0,x,y,.65,grad(c,0,0,0,y,'#a88f4c29','#ffdc898c'))
  for(let k=1;k<6;k++)dot(c,x,y*k/6,k%2?.9:1.5,'#ffdb8cb0')
  glow(c,x,y,rad*3,theme.tint+'44');star(c,x,y,rad,'#f6cb70',5);star(c,x,y,rad*.66,'#fff1b0',5)
 }
}
function resize(){
 W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,2,2250/Math.max(W,H));S=Math.min(W,H)
 cx=W/2;floorY=H*(H<550?.765:.774)
 // Leave space for the hosting badge even before it loads.
 if(W<=780&&H>480)floorY-=Math.max(0,76-H*(H<=675?.027:.035))
 h=Math.min(H*(W<620?.54:.541),W*1.04)
 if(W<=780&&H>480)h=Math.min(h,(floorY-H*.175)/1.11)
 topY=floorY-h
 C.width=bg.width=Math.round(W*D);C.height=bg.height=Math.round(H*D)
 for(let c of [g,b])c.setTransform(D,0,0,D,0,0)
 scenery();g.drawImage(bg,0,0,W,H)
}
function radius(y){return .358*Math.pow(y,.93)*(.92+.08*Math.cos(y*9*tau))}
function setTheme(name){
 theme=['gold','ice','rose'].includes(name)?themes[name]:themes.gold
 document.body.style.setProperty('--tint',theme.tint)
 resize()
 seed=251224
 sprites={fir:Array.from({length:12},(_,i)=>image(160,c=>twig(c,5+(i%3)*6))),
         orb:[theme.ball,theme.tint,'#f8da95',theme.ball,'#ed9b30','#fff2ac'].map((v,i)=>image(128,c=>jewel(c,v,i%3===0))),
         bulb:image(96,spark),flash:image(160,flare),tip:image(256,crown),box:image(200,box)}
 sprites.gilt=image(200,c=>{c.filter=theme===themes.ice?'hue-rotate(182deg) saturate(.5)':theme===themes.rose?'hue-rotate(331deg) saturate(.6) brightness(1.28)':'sepia(.87) saturate(2.4) brightness(1.22)';c.drawImage(sprites.box,-1,-1,2,2)})
 limbs=[];beads=[];shine=[];dust=[]
 // Tiers from the bottom of the crown to its tip. Each shoot has a 3D anchor.
 for(let row=0;row<35;row++){
   let y=1-row/36,m=9+Math.floor(y*34)
   for(let j=0;j<m;j++){
    let a=tau*j/m+row*2.4+r()*.12,t=y+r()*.029-.013
    limbs.push({a,y:t,rad:radius(t)*(.79+r()*.245),size:(.067+.119*t)*(.76+.36*r()),tilt:r()*.6-.3,tex:Math.floor(r()*4)*3})
   }
 }
 for(let i=0;i<240;i++){
   let y=.075+.886*Math.sqrt((i+.1)/240)
   beads.push({a:i*2.39996+(r()-.5)*.18,y,rad:radius(y)+.008,size:(.012+.051*r()**2)*(.63+.52*y),tex:i%6})
 }
 for(let i=0;i<1750;i++){
  let y=.03+.97*Math.sqrt(r())
  shine.push({a:i*2.4,y,rad:radius(y)*(.84+.24*r())+.008,p:r()*tau,w:.009+.042*r()**2})
 }
 for(let i=0;i<980;i++)dust.push([r(),r(),r(),r(),r()])
}
onresize=resize
function snow(){
 g.save()
 for(let i=0;i<210;i++){
  let [a,b,p,r,u]=dust[i],y=(b+T*(.012+.034*u))%1*H,x=a*W+Math.sin(p*tau+T*.59)*h*.039
  if(r>.96)drawPic(sprites.flash,x,y,11+22*p)
  else if(r>.89){g.globalAlpha=.23;drawPic(sprites.bulb,x,y,h*.084*p);g.globalAlpha=1}
  else dot(g,x,y,.36+1.25*u,i%3?'#f9e4b38a':'#f3faffd1')
 }
 for(let i=0;i<2;i++){
   let t=(T*.164+.48*i)%1,x=W*(1.3-1.67*t),y=H*(.04+t*.42)
   stroke(g,x,y,x+h*.27,y-h*.13,.85,grad(g,x,y,x+h*.27,y-h*.13,'#ffecb9b0','#ffe29600'));drawPic(sprites.flash,x,y,.034*h)
 }
 g.restore()
}
function ribbons(time,front){
 // Glitter follows a helix of champagne gold. Separate passes give real occlusion.
 g.save();g.globalCompositeOperation='lighter'
 let last
 for(let i=0;i<700;i++){
  let u=i/700,a=u*tau*4.35-time*.24,y=.043+.92*u,rad=.415*y+.023,d=Math.cos(a)
  let x=cx+Math.sin(a)*rad*h,Y=topY+(y+.102*d*rad)*h
  if((d>0)!==front){last=null;continue}
  let w=.0028+.008*y,flow=(u*4.35-time*.39)%1
  if(last){
   stroke(g,last.x,last.Y,x,Y,h*w*2.4,theme.glow+'1e')
   stroke(g,last.x,last.Y,x,Y,h*w*.52,theme.tint+'99')
   stroke(g,last.x,last.Y+h*w,x,Y+h*w,.8,theme.light+'9c')
  }
  last={x,Y}
  let [l,m,p,z]=dust[i]
  drawPic(sprites.bulb,x+h*(l-.5)*w*3,Y+h*(m-.5)*w*3,h*w*(.6+3.2*p))
  dot(g,x+h*(p-.5)*w*4,Y+h*(z-.5)*w*4,h*w*.17,theme.light)
  if(i%56===0)drawPic(sprites.flash,x,Y,h*(.042+.027*Math.sin(time*3+i)))
  if(Math.abs(flow-Math.round(flow))<.006)drawPic(sprites.flash,x,Y,h*.082)
 }
 g.restore()
}
function topper(x,y,t){
 g.save();g.globalCompositeOperation='lighter'
 glow(g,x,y,h*.22,theme.glow+'55')
 for(let i=0;i<34;i++){
  let a=i*2.4+t*.088,v=h*(.09+.09*Math.sin(i*33+t*.9)**2)
  let X=x+Math.cos(a)*v,Y=y+Math.sin(a)*v
  path(g,[[x-h*.012*Math.sin(a),y+h*.012*Math.cos(a)],[X,Y],[x+h*.012*Math.sin(a),y-h*.012*Math.cos(a)]],grad(g,x,y,X,Y,theme.tint+'4e',theme.tint+'00'))
 }
 drawPic(sprites.flash,x,y,h*.43,0,.5)
 g.restore();drawPic(sprites.tip,x,y,h*.152,Math.sin(t*.48)*.04)
}
function constellation(){
 const t=scatter
 if(t<.012)return
 // The same bulbs that were on the branches drift into a double orbit, then a heart.
 const scale=h*.0225*(1+.035*Math.sin(3*T))
 g.save();g.globalCompositeOperation='lighter'
 let mx=cx,my=topY+.463*h
 for(let i=0;i<shine.length;i++){
  const p=shine[i],z=p.p,a=p.a+treeRot
  const k=clamp((t-.1*(.5+.5*Math.sin(i)))*1.12)
  const x0=cx+h*Math.sin(a)*p.rad,y0=topY+h*(p.y*.944+.116*Math.cos(a)*p.rad)
  const v=.72+.28*Math.sin(a*4+T)**2
  const phase=i/shine.length*tau+.055*Math.cos(T+p.a*.015)
  const size=(i%4===0?.71+.29*v:1+.05*Math.sin(z+T))*(.98+.04*Math.cos(T*2+z))
  let X=16*Math.sin(phase)**3,Y=-13*Math.cos(phase)+5*Math.cos(2*phase)+2*Math.cos(3*phase)+Math.cos(4*phase)
  if(photos.length){X=24*Math.cos(phase+T*.19)*v;Y=23*Math.sin(phase+T*.19)*v}
  let x=x0+(mx+scale*size*X-x0)*k,y=y0+(my+scale*size*Y-y0)*k
  let spread=h*Math.sin(k*Math.PI)*(.06+p.w*5)
  x+=spread*Math.cos(z+3*k);y+=spread*Math.sin(z+3*k)
  g.globalAlpha=t*(photos.length?.35:.84)
  drawPic(i%37===0?sprites.flash:sprites.bulb,x,y,h*p.w*(.55+.42*Math.sin(T*2+z)**2)*(i%37===0?3.1:1))
 }
 if(!photos.length){
  g.globalAlpha=t
  for(let i=0;i<3;i++){
   let a=i*tau/3+T*.87,x=mx+scale*16*Math.sin(a)**3,y=my+scale*(-13*Math.cos(a)+5*Math.cos(2*a)+2*Math.cos(3*a)+Math.cos(4*a))
   drawPic(sprites.flash,x,y,h*.21)
  }
  drawPic(sprites.flash,mx,my+.065*h,h*.31)
 }
 g.restore()
}

function tree(age){
 let play=state==='tree',time=T,flash=play?Math.pow(1-clamp(age/2.65),2):0
 let a=spin+time*.15-flash*3,amount=1-scatter
 treeRot=a
 g.save();g.translate(cx,floorY);let zoom=1+.056*Math.sin(Math.PI*flash)+.019*Math.sin(T*.7)
 g.scale(zoom,zoom);g.translate(-cx,-floorY)
 g.globalAlpha=amount
 if(amount>.025){
  glow(g,cx,topY+h*.55,h*.67,theme.sky+'8b')
  ribbons(time,false)
  // Project branches onto the screen in depth order; dark inner foliage fills the trunk.
  for(let k=0;k<10;k++){
   const y=(k+1)*.1,w=h*radius(y)
   path(g,[[cx,topY+Math.max(0,y-.38)*h],[cx+w*.93,topY+y*h],[cx,topY+y*h+.04*h],[cx-w*.93,topY+y*h]],'#041c17')
  }
  for(let p of limbs){p.z=Math.cos(a+p.a)*p.rad}
  limbs.sort((p,q)=>p.z-q.z)
  for(let p of limbs){
   let sa=Math.sin(a+p.a),ca=Math.cos(a+p.a),x=cx+sa*h*p.rad,Y=topY+(p.y*.934+p.z*.114)*h
   let index=p.tex+(ca<-.12?0:ca>.61?2:1)
   drawPic(sprites.fir[index],x,Y,p.size*h,-sa*(.92+.32*p.y)+p.tilt,.91+ca*.07)
  }
  // Gift boxes rest in overlapping groups, with shadows on the ice.
  for(let i=0;i<7;i++){
   const [offset,depth,size]=[[-.31,-.009,.138],[.325,-.014,.128],[-.23,.024,.088],[.215,.026,.159],[-.124,.018,.14],[.099,.039,.094],[-.02,.045,.074]][i]
   let x=cx+h*offset,y=floorY+h*depth
   g.save();g.translate(x,y+h*size*.41);g.scale(1,.17)
   glow(g,0,0,h*size*.93,'#090409e2');g.restore()
   drawPic(i%3===0?sprites.box:sprites.gilt,x,y,h*size,Math.sin(i)*.066)
  }
  for(let p of beads){
   let d=Math.cos(p.a+a)
   if(d<-.04)continue
   let x=cx+h*Math.sin(p.a+a)*p.rad,Y=topY+h*(p.y*.94+.118*d*p.rad)
   let s=p.size*h*(.73+.34*d)
   stroke(g,x,Y-s*.72,x,Y-s*.37,.75,'#e2ba69')
   drawPic(sprites.orb[p.tex],x,Y,s)
   if(s>h*.032)drawPic(sprites.flash,x-s*.18,Y-s*.2,s*(.32+.48*Math.sin(p.a+time*2)**4))
  }
  g.save();g.globalCompositeOperation='lighter'
  for(let p of shine){
   let d=Math.cos(p.a+a)
   if(d<-.06)continue
   let x=cx+h*Math.sin(p.a+a)*p.rad,Y=topY+h*(p.y*.944+.116*d*p.rad)
   let pulse=.46+.54*Math.sin(time*1.94+p.p)**2
   g.globalAlpha=amount*(.64+.32*d)
   drawPic(sprites.bulb,x,Y,h*p.w*pulse)
   if(p.w>.048)drawPic(sprites.flash,x,Y,h*.082*pulse**3)
  }
  g.restore()
  ribbons(time,true)
  topper(cx,topY-.018*h,time)
 }
 g.restore()
 // Soft broken reflection in the lake.
 if(amount>.05){
  g.save();g.globalAlpha=amount*.19
  for(let i=0;i<30;i++){
   const y=floorY+h*(.084+i*.004)
   const yy=floorY+h*(.079-i*.006)
   g.drawImage(C,(cx-h*.46)*D,yy*D,h*.92*D,Math.max(1,h*.003*D),cx-h*.46+Math.sin(i*42+T*2)*h*.011,y,h*.92,h*.0025)
   g.globalAlpha*=.947
  }
  g.restore()
 }
 // Light streams sweep out past the camera, then collect into a rotating constellation.
 let expand=play?Math.sin(Math.PI*clamp(age/2.2)):0
 g.save();g.globalCompositeOperation='lighter'
 let n=expand>.01?960:210
 for(let i=0;i<n;i++){
  let [u,v,z,k,p]=dust[i],a=u*tau+T*(.09+.08*p),q=(v+T*(.013+.027*k))%1
  let R=expand*(1.5*z+.08),d=h*(.16+.34*z+.22*scatter+R),x=cx+d*Math.cos(a+q*5),y=floorY-h*q+Math.sin(a)*R*h
  g.globalAlpha=clamp(.26+expand+scatter*.38)*Math.sin(q*Math.PI)
  if(i%6===0)drawPic(sprites.flash,x,y,h*(.021+.072*k))
  else drawPic(sprites.bulb,x,y,h*(.01+.04*p))
 }
 if(expand>.1){g.globalAlpha=expand**4;glow(g,cx,topY+.46*h,h*.89,theme.tint+'9a')}
 g.restore()
 if(play){constellation();gallery(age)}
}
function gallery(age){
 const n=photos.length
 hit=[];if(!n)return
 let cols=W>H?Math.min(4,n):Math.min(n,n>6?3:2),rows=Math.ceil(n/cols),cell=Math.min(W*.92/cols,Math.min(H*.61,floorY-H*.15)/rows,252)
 photos.forEach(({im},i)=>{
  let row=Math.floor(i/cols),count=Math.min(cols,n-row*cols),y=n===1?.52:.225+.63*i/(n-1),a=treeRot+i*2.4
  let x=cx+h*y*.333*Math.sin(a),Y=topY+y*h,w=h*(n<4?.139:.099)
  x+=(cx+(i%cols-(count-1)/2)*cell-x)*scatter;Y+=((floorY+H*.15)*.5+(row-(rows-1)/2)*cell-Y)*scatter;w+=(cell*.84-w)*scatter
  w*=clamp((age-.86-i*.075)*2.6)
  if(!w||!im.naturalWidth)return
  hit.push({x,y:Y,w,i})
  g.save();g.translate(x,Y);g.rotate(.15*Math.sin(a)*(1-scatter))
  g.fillStyle=grad(g,-w*.5,-w*.5,w*.5,w*.5,'#a6732d','#ffefb2','#a56624','#ffe9ad')
  g.shadowColor='#000c';g.shadowBlur=13;g.fillRect(-w*.5,-w*.5,w,w);g.shadowBlur=0
  const m=Math.min(im.naturalWidth,im.naturalHeight)
  g.drawImage(im,(im.naturalWidth-m)/2,(im.naturalHeight-m)/2,m,m,-w*.46,-w*.46,w*.92,w*.92)
  star(g,w*.46,-w*.46,w*.09,'#fff5cc')
  g.restore()
 })
}
function fireworks(){g.save();g.globalCompositeOperation="lighter";
if(T>burst){burst=T+.35;let x=W*(.12+r()*.76),y=H*(.09+r()*.58),c=['#ffd476','#fc86a9','#78ffed','#e8ccff'][~~(r()*4)]
const heart=r()>.69
for(let i=0;i<132;i++){let a=i/132*tau,m=(.09+.29*r())*S
let u=m*Math.cos(a),v=m*Math.sin(a)
if(heart){u=S*.012*16*Math.sin(a)**3;v=-S*.012*(13*Math.cos(a)-5*Math.cos(a*2)-2*Math.cos(3*a)-Math.cos(4*a))}
particles.push({x,y,c:heart?'#ff7bb0':c,u,v,t:T})}}
particles=particles.filter(p=>T-p.t<1.8)
for(let p of particles){let t=T-p.t,k=1-Math.exp(-2*t);g.globalAlpha=1-t/1.8;g.strokeStyle=p.c;g.lineWidth=1.7;g.beginPath();for(let j of [k-.36*(1-k),k])g.lineTo(p.x+j*p.u,p.y+j*p.v+65*t*t);g.stroke();drawPic(sprites.bulb,p.x+k*p.u,p.y+k*p.v+65*t*t,13);dot(g,p.x+k*p.u,p.y+k*p.v+65*t*t,1.7,p.c)}g.restore()
}
let previous=0
function frame(ms){
 requestAnimationFrame(frame)
 if(!sprites.flash||ms-previous<(cameraOn?32:19))return
 let dt=Math.min(.1,(ms-previous)/1000);previous=ms;T=ms/1000
 g.drawImage(bg,0,0,W,H)
 if(state==='end'){fireworks();snow();return}
 let age=T-start
 scatter+=(target-scatter)*(1-Math.exp(-dt*3.8))
 tree(age);snow()
 if(state==='tree'&&age>1.25)$('foot').hidden=false
}
const music=$('music'),sound=$('sound')
let enabled=true
function label(){sound.setAttribute('aria-pressed',String(enabled));sound.classList.toggle('playing',enabled&&!music.paused)}
function playMusic(){if(enabled)music.play().then(label).catch(()=>{enabled=false;label()})}
sound.onclick=()=>{enabled=!enabled;if(enabled)playMusic();else music.pause();label()}
function spread(v){
 target=v
 $('spread').textContent=v?'合成树':photos.length?'展开相册':'星光散开'
 if(!cameraOn)$('hint').textContent=v?(photos.length?'点照片看留言':'轻触星光，重新聚合'):(photos.length?'点照片看留言 · 双指展开':'滑动旋转 · 双指展开星光')
}
$('open').onclick=()=>{playMusic();state='tree';start=T;$('first').hidden=true;spread(0)}
$('spread').onclick=()=>spread(1-target)
$('last').onclick=()=>{stopCam();state='end';burst=0;$('foot').hidden=true;$('end').hidden=false}
$('again').onclick=()=>{state='gift';$('end').hidden=true;$('first').hidden=false;scatter=target=spin=0;particles=[]}
function show(i){
 if(!photos.length)return
 idx=(i+photos.length)%photos.length
 $('pic').src=photos[idx].src;$('words').textContent=photos[idx].note
 $('prev').hidden=$('next').hidden=photos.length===1
 if(!$('view').open)$('view').showModal()
}
$('close').onclick=()=>$('view').close();$('next').onclick=()=>show(idx+1);$('prev').onclick=()=>show(idx-1)
let drag,pinchStart
const touches=new Map()
C.addEventListener('pointerdown',e=>{
 touches.set(e.pointerId,[e.clientX,e.clientY])
 if(touches.size===2){const [[x,y],[u,v]]=touches.values();pinchStart=Math.hypot(x-u,y-v)}
})
C.addEventListener('pointermove',e=>{
 if(!touches.has(e.pointerId))return
 touches.set(e.pointerId,[e.clientX,e.clientY])
 if(state==='tree'&&pinchStart&&touches.size===2){
  const [[x,y],[u,v]]=touches.values(),m=Math.hypot(x-u,y-v)
  if(Math.abs(m-pinchStart)>28){spread(m>pinchStart?1:0);pinchStart=m}
 }
})
for(const ev of ['pointerup','pointercancel','lostpointercapture'])C.addEventListener(ev,e=>{touches.delete(e.pointerId);if(touches.size<2)pinchStart=0})
C.onpointerdown=e=>{drag=touches.size>1?null:[e.clientX,e.clientY,spin];C.setPointerCapture(e.pointerId)}
C.onpointermove=e=>{if(drag&&!target)spin=drag[2]+(e.clientX-drag[0])*.013}
C.onpointerup=e=>{
 if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<12){
  if(state==='gift'&&!$('open').hidden)$('open').click()
  else if(state==='tree'&&T-start>1.25){
   let item=hit.slice().reverse().find(p=>Math.abs(e.clientX-p.x)<Math.max(20,p.w*.55)&&Math.abs(e.clientY-p.y)<Math.max(20,p.w*.55))
   if(item)show(item.i)
   else if(target||Math.hypot(e.clientX-cx,e.clientY-topY)<h*.16)spread(1-target)
  }
 }
 drag=null
}
C.onpointercancel=()=>drag=null
requestAnimationFrame(frame)
