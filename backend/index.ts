// Stateless capability authorization. Recipients hold the decryption key. Issuance also requires an owner credential.
const headers={
  'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST, OPTIONS',
  'Access-Control-Allow-Headers':'content-type, x-noel-ticket, x-noel-remove',
  'Access-Control-Max-Age':'600','Content-Type':'text/plain','Cache-Control':'no-store',
  'X-Content-Type-Options':'nosniff'
}
const response=(text:string,status=200)=>new Response(text,{status,headers})
const valid=(s:string)=>/^[a-zA-Z0-9_-]{22}$/.test(s)
async function digest(s:string){
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))
 return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')
}
Deno.serve(async(req:Request)=>{
 if(req.method==='OPTIONS')return response('')
 if(req.method!=='POST')return response('',405)
 try{
  const operation=new URL(req.url).pathname.split('/').pop()
  const code=req.headers.get('x-noel-ticket')||'', remove=req.headers.get('x-noel-remove')||''
  if(!valid(code)||!['open','seal','withdraw'].includes(operation||'')||
     (operation!=='open'&&!valid(remove)))return response('',401)
  let parcel=''
  if(operation==='seal'){
   const owner=Deno.env.get('NOEL_ISSUER_SHA256') || '__DEPLOY_ISSUER_DIGEST__'
   const token=req.headers.get('x-noel-issuer')||''
   if(!/^[a-f0-9]{64}$/.test(token)||await digest(token)!==owner)return response('',403)
   const n=Number(req.headers.get('content-length'))
   if(!n||n>2600000)return response('',413)
   parcel=await req.text()
   if(parcel.length<50||parcel.length>2600000||/[^A-Za-z0-9+/=]/.test(parcel))return response('',400)
  }
  const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const root=Deno.env.get('SUPABASE_URL')!
  const ip=req.headers.get('cf-connecting-ip')||req.headers.get('x-forwarded-for')?.split(',')[0]||'unknown'
  const body=JSON.stringify({operation,ticket:await digest(code),removal:await digest(remove),sender:await digest(key+':noel:'+ip),parcel})
  const r=await fetch(root+'/rest/v1/rpc/noel_envelope_v1',{method:'POST',headers:{
    apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'
  },body})
  if(!r.ok)return response('Unavailable',503)
  const value=await r.json()
  if(!value)return response('',404)
  return response(value,value==='limit'?429:200)
 }catch{return response('Unavailable',503)}
})
