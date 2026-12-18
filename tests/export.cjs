async function more(){
assert(valid(p))
for(const type of Object.keys(actions)){ri=-1;r=rule(type,'');ruleForm();for(let s of el.innerHTML.matchAll(/on\w+="([^"]*)"/g))new Function('event',s[1])}
let closeFn;el.addEventListener=(e,fn)=>closeFn=fn;el.close=()=>closeFn()
let answer=puzzle(find('safe').rules[0]);for(let digit of [4,2,7]){dialSet(digit);key(dialN)}window.verify();assert(await answer)
let out,doc;global.fetch=async path=>({blob:async()=>new Blob([require('fs').readFileSync(path)])});global.FileReader=class{async readAsDataURL(b){this.result='data:image/webp;base64,'+Buffer.from(await b.arrayBuffer()).toString('base64');this.onload()}}
URL.createObjectURL=b=>{out=b;return 'x'};document.createElement=()=>({click(){}});document.scripts=[{textContent:require('fs').readFileSync('../worker/test-js','utf8')}];await download(true);doc=await out.text();let v=JSON.parse(doc.split('application/json">')[1].split('</script>')[0]);assert(valid(v));assert(v.assets.every(a=>a.src.startsWith('data:')));new Function(doc.slice(doc.indexOf('<script>')+8).split('</script>')[0]);console.log('dial and export passed',out.size);process.exit()}
more()
