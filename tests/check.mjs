import worker from '../dist/server/index.js'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const obj=new Map()
const env={BUCKET:{
 async get(k){return obj.get(k)},
 async put(k,b,o){obj.set(k,{key:k,body:await new Response(b).text(),...o,uploaded:new Date})},
 async list(){return {objects:[...obj.values()]}},
 async delete(k){obj.delete(k)}
}}
const api=(p='',method='GET',body)=>worker.fetch(new Request('https://example.test/'+p,{method,body,headers:{'X-Raaz':'studio',origin:'https://example.test'}}),env)
const html=await (await api()).text()
assert.equal((html.match(/<\/script>/g)||[]).length,1)
assert.equal((await api('room.webp')).status,200)
const code=html.split('<script id="engine">')[1].split('</script>')[0]
writeFileSync('worker/test-js',code)
const read=n=>readFileSync('tests/'+n+'.cjs','utf8')
for(let name of ['engine','export','workspace'])execFileSync(process.execPath,['-'],{cwd:'media',input:read('mock')+'\n'+code+'\n'+read(name),stdio:['pipe','inherit','inherit'],timeout:6000})
let id=(await(await api('versions/?title=hello','POST','{"test":true}')).json()).id
assert(id)
assert.equal((await(await api('versions/')).json())[0].title,'hello')
assert.equal((await(await api('versions/'+id)).json()).test,true)
await api('versions/'+id,'DELETE')
assert.equal((await api('versions/'+id)).status,404)
console.log('Version API with in-memory bucket passed')
