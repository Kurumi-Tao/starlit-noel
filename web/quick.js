// Immediate, low-resolution contour fallback. Calibrate against the centre of
// the palm rather than a fixed skin tone. No frame leaves this canvas.
function contourReader(){
 const n=80,mid=n/2
 const off=document.createElement('canvas');off.width=off.height=n
 const context=off.getContext('2d',{willReadFrequently:true})
 const mask=new Uint8Array(n*n),clean=new Uint8Array(n*n),queue=new Int32Array(n*n)
 const stride=[-1,1,-n,n]
 return function read(video){
  const w=video.videoWidth,h=video.videoHeight,s=Math.min(w,h)
  if(!s)return ''
  context.drawImage(video,(w-s)/2,(h-s)/2,s,s,0,0,n,n)
  const px=context.getImageData(0,0,n,n).data
  let cr=0,cb=0,lum=0
  for(let y=mid-3;y<=mid+3;y++)for(let x=mid-3;x<=mid+3;x++){
   const i=(y*n+x)*4
   lum+=(px[i]+2*px[i+1]+px[i+2])/4
   cr+=px[i]-px[i+1];cb+=px[i+2]-px[i+1]
  }
  cr/=49;cb/=49;lum/=49
  if(lum<12||lum>245)return ''
  for(let pos=0;pos<n*n;pos++){
   const i=pos*4,r=px[i],g=px[i+1],b=px[i+2],l=(r+2*g+b)/4
   let k=.65+.35*l/lum,d1=r-g-k*cr,d2=b-g-k*cb
   mask[pos]=Math.abs(l-lum)<Math.min(82,lum*.54+12)&&d1*d1+d2*d2<680
  }
  clean.fill(0)
  for(let i=n+1;i<n*n-n-1;i++){
   const x=i%n;if(!x||x===n-1)continue
   if(mask[i-1]+mask[i+1]+mask[i]+mask[i+n]+mask[i-n]>=3)clean[i]=1
  }
  const center=mid*n+mid
  if(!clean[center])return ''
  let count=1,lo=mid,hi=mid,x0=mid,x1=mid
  queue[0]=center;clean[center]=2
  for(let j=0;j<count;j++){
   const i=queue[j],x=i%n,y=(i/n)|0
   lo=Math.min(lo,y);hi=Math.max(hi,y);x0=Math.min(x0,x);x1=Math.max(x1,x)
   for(const d of stride)if(clean[i+d]===1){clean[i+d]=2;queue[count++]=i+d}
  }
  const width=x1-x0+1,height=hi-lo+1,density=count/(width*height)
  if(count>n*n*.68||width<14||width>n*.94||height<21||lo>mid-6||hi<mid+6||density<.2)return ''
  // Count separated finger segments in several adjacent scan lines above the palm.
  let run=0,best=0,few=0
  for(let y=lo+1;y<mid;y++){
   let fingers=0,line=0
   for(let x=x0;x<=x1;x++){
    if(clean[y*n+x]===2){line++;if(line===2)fingers++}else line=0
   }
   if(fingers>=3){run++;best=Math.max(run,best)}else run=0
   if(fingers>=2)few++
  }
  if(best>=3&&density<.76)return 'open'
  if(best<3&&few<=Math.max(6,(mid-lo)*.55)&&density>.5&&width<height*1.6&&width>height*.37)return 'fist'
  return ''
 }
}
