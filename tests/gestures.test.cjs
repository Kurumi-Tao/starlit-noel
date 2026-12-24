// Run against the actual recognizer and media handlers without activating a camera.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {runInNewContext}=require('node:vm')
function fixture(full=true){
 const elements=new Map()
 function $(id){
  if(!elements.has(id))elements.set(id,{open:false,paused:true,style:{},classList:{add(){},remove(){}},
   showModal(){this.open=true},close(){this.open=false;this.onclose?.()},pause(){},hasAttribute(){return false}})
  return elements.get(id)
 }
 const context={full,$,URL,document:{addEventListener(){}},location:{href:'https://test.invalid/'},
  W:400,H:800,idx:0,hit:[],state:'tree',music:{paused:false},clamp:x=>Math.min(1,Math.max(0,x)),spread(){}}
 const src=['camera','media'].map(file=>readFileSync(join(__dirname,'../web/'+file+'.js'),'utf8')).join('\n')
 const api=runInNewContext(src+`
 model=full?{}:null;items=samples
 const handle=handController()
 ;({handle,classify,view,lesson,read:()=>idx,clean:()=>pure=true,
    grid:()=>hit=[{i:0,x:80,y:320},{i:1,x:310,y:320}]})`,context)
 let ms=0
 api.feed=(action,x=.5,count=2)=>{
  for(let i=0;i<count;i++){
   const point={x:1-x,y:.4}
   api.handle(action,action==='lost'?null:{4:point,8:point},ms+=100)
  }
 }
 return api
}
test('nearby frame is selected, held pinch only flips once on release',()=>{
 const f=fixture()
 f.grid();f.feed('pinch',.82);assert.equal(f.read(),1)
 f.feed('pinch',.55,20);assert.equal(f.read(),1)
 f.feed('open',.55,7);assert.equal(f.read(),2)
 f.feed('pinch',.5);f.feed('pinch',.69);f.feed('open',.69,5);assert.equal(f.read(),1)
})
test('repeated stationary pinch advances, first pinch opens, lost tracking cancels',()=>{
 const f=fixture()
 f.feed('pinch');f.feed('open',.5,8);assert.equal(f.read(),0);assert(f.view.open)
 f.feed('pinch');f.feed('open',.5,8);assert.equal(f.read(),1)
 f.feed('pinch');f.feed('pinch',.1);f.feed('lost',.1,8);assert.equal(f.read(),1)
 f.feed('fist',.5,5);assert(!f.view.open)
})
test('tutorial and clean mode do not open the album',()=>{
 const f=fixture()
 f.lesson.open=true;f.feed('pinch',.5,5);assert(!f.view.open)
 f.lesson.open=false;f.clean();f.feed('pinch',.5,5);assert(!f.view.open)
})
test('thumb and extended index register as pinch, folded fingers register as fist',()=>{
 const f=fixture(),points=Array.from({length:21},()=>({x:.5,y:.5}))
 points[0].y=.72;points[8].y=.38;points[4].y=.39
 assert.equal(f.classify(points,1),'pinch')
 points[8].y=points[4].y=.55;assert.equal(f.classify(points,1),'fist')
})

test('before the model loads, a fist followed by an open palm advances one frame',()=>{
 const f=fixture(false)
 f.view.open=true;f.feed('open',.5,5);assert.equal(f.read(),0)
 f.feed('fist',.5,12);assert(f.view.open);assert.equal(f.read(),0)
 f.feed('open',.5,15);assert.equal(f.read(),1)
 f.feed('fist',.5,5);f.feed('',.5,6);f.feed('open',.5,8);assert.equal(f.read(),1)
})
