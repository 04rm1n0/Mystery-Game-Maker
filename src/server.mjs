const resources=__MEDIA__
const html=__EDITOR__
const respond=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
async function versions(req,url,bucket){
 if(!bucket)return respond({error:'storage'},503)
 const key=url.pathname.split('/')[2]||''
 if(key&&!/^[0-9a-f-]{36}$/.test(key))return respond({},404)
 if(req.method==='GET'){
  if(key){
   const file=await bucket.get('versions/'+key)
   if(!file)return respond({},404)
   return new Response(file.body,{headers:{'Content-Type':'application/json','Cache-Control':'private,no-store','X-Content-Type-Options':'nosniff'}})
  }
  let cursor,items=[]
  do{
   const page=await bucket.list({prefix:'versions/',include:['customMetadata'],cursor})
   for(const f of page.objects)items.push({id:f.key.slice(9),size:f.size,date:f.uploaded,title:decodeURIComponent(f.customMetadata?.title||'')})
   cursor=page.truncated?page.cursor:null
  }while(cursor)
  return respond(items.sort((a,b)=>b.date-a.date))
 }
 if(req.headers.get('x-raaz')!=='studio'||req.headers.get('origin')!==url.origin)return respond({},403)
 if(req.method==='DELETE'&&key){await bucket.delete('versions/'+key);return respond({ok:true})}
 if(req.method==='POST'&&!key){
  if(!req.body||Number(req.headers.get('content-length'))>80000000)return respond({},413)
  let id=crypto.randomUUID()
  const title=encodeURIComponent(Array.from(url.searchParams.get('title')||'').slice(0,70).join(''))
  await bucket.put('versions/'+id,req.body,{customMetadata:{title},httpMetadata:{contentType:'application/json'}})
  return respond({id},201)
 }
 return respond({},405)
}
export default {
 async fetch(req,env){
 const url=new URL(req.url)
 if(url.pathname.startsWith('/versions/'))return versions(req,url,env.BUCKET)
 if(url.pathname==='/'||url.pathname==='/index.html')return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private,no-store'}})
 let file=url.pathname.slice(1)
 if(!Object.hasOwn(resources,file))return new Response('Not found',{status:404})
 const [mime,data]=resources[file]
 return new Response(Uint8Array.from(atob(data),c=>c.charCodeAt(0)),{headers:{'Content-Type':mime,'Cache-Control':'private,max-age=86400'}})
 }
}
