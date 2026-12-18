
function actorOptions(){
 return fold('زمان حضور و رفتار',info('زمان از شروع بازی و به ثانیه است. با انتخاب چرخه، بازه تکرار می‌شود. صفر در پایان یعنی بدون محدودیت.')+group(field('شروع حضور',num(ed.from||0,'ed.from')),field('پایان حضور',num(ed.until||0,'ed.until')),field('طول چرخه',num(ed.period||0,'ed.period')),field('علامت هنگام ظهور',ent(ed.onArrival,'ed.onArrival')),field('علامت هنگام خروج',ent(ed.onLeave,'ed.onLeave')),field('پنهان‌سازی با ابزار',pickList(objects(),ed.conceal,'ed.conceal=this.value','ندارد')))+field('نمایش فقط با این ابزار',pickList(objects(),ed.reveal,'ed.reveal=this.value','بدون محدودیت')))
}
function appeared(v,t){let x=v.period?t%v.period:t;return x>=(v.from||0)&&(!v.until||x<v.until)}
function schedule(prev){
 let changed=false,out=[]
 for(let v of all()){
 if(!v.from&&!v.until)continue
 let present=appeared(v,g.elapsed)
 if(present===appeared(v,prev))continue
 let n=present?v.onArrival:v.onLeave
 if(n)out.push(...globalPairs('signal',n))
 if(g.scene.objs.includes(v)||g.scene.objs.some(b=>b.portal&&p.scenes.find(s=>s.id===b.portal)?.objs.includes(v)))changed=true
 trace(v.name+(present?' · ظاهر شد':' · خارج شد'))
 }
 if(changed)paint()
 return out
}
function gravityFrames(v,platforms){
 let y=v.y,vy=0,floor=1080-v.h,dt=1/60,t=0
 for(let b of platforms)if(b.x<v.x+v.w&&b.x+b.w>v.x&&b.y>=v.y+v.h-1)floor=Math.min(floor,b.y-v.h)
 let frames=[{top:y/10.8+'%'}]
 do{
 vy+=(v.gravity||1450)*dt
 y+=vy*dt
 t++
 if(y>=floor){y=floor;vy*=-((v.bounce??28)/100);if(Math.abs(vy)<24)vy=0}
 frames.push({top:y/10.8+'%'})
 }while(t<480&&(vy||y<floor))
 return {frames,time:t*1000/60,y:floor}
}
function onMaskPaint(c,id){
 let cache=g.masks?.[id];if(!cache)return
 let x=c.getContext('2d');x.globalCompositeOperation='destination-out';for(let [xx,yy] of cache){x.beginPath();x.arc(xx,yy,18,0,Math.PI*2);x.fill()}
}
function linkEditor(){
 let links=[]
 for(let s of p.scenes)for(let b of s.objs)for(let [i,a] of b.rules.entries())for(let [j,z] of a.acts.entries())if(z.type==='go')links.push({s,b,i,a,j,z})
 modal('مدیریت ارتباط‌ها',links.map(({s,b,i,a,j,z},idx)=>box('<div class="line"><b>'+esc(s.name+' / '+b.name)+'</b>'+chip(triggers[a.trigger])+'</div>'+group(field('مقصد',select(map(p.scenes),z.v,`retarget(${idx},this.value)`)),field('انتقال',select(effects,z.fx,`retarget(${idx},this.value,true)`)))+btn('events','ویرایش کامل مسیر',`si=${p.scenes.indexOf(s)};pick('${b.id}');editRule(${i})`,'soft wide'))).join('')+bar('worldMap()','نقشه'),620)
 window.retarget=(idx,val,fx)=>change(()=>links[idx].z[fx?'fx':'v']=val)
}
function customTask(){
 modal('معمای چندبخشی',info('هر ردیف یک جزء قابل تنظیم است. دکمهٔ ساخت، پاسخ‌ها را به یک پازل روی آبجکت انتخاب‌شده تبدیل می‌کند.')+'<div id="components"></div>'+btn('plus','افزودن جزء','addPart()','outline wide')+bar("makeCustom()","ساخت روی "+esc(o?.name||'آبجکت تازه')),610)
 window.addPart=(n='کلید',v=1,m=1)=>$('#components').insertAdjacentHTML('beforeend',box('<div class="row"><input class="partName" value="'+esc(n)+'"><input type="number" class="partValue" title="هدف" min="0" value="'+v+'"><input type="number" class="partMax" min="1" title="بیشینه" value="'+m+'">'+btn('trash','',"this.closest('.card').remove()",'danger','حذف')+'</div><small>نام جزء، مقدار هدف، بیشینه</small>'))
 addPart('اهرم',1,1);addPart('عقربه',3,4)
 window.makeCustom=()=>{
 let answer=[...dlg.querySelectorAll('#components .row')].map(el=>[...el.querySelectorAll('input')].map(i=>i.value.replaceAll('|','')).join('|')).join('\n')
 if(!validAnswer('custom',answer))return alert('هدف هر جزء باید بین صفر و بیشینه باشد.')
 if(!o)add('a5')
 ri=-1;r=rule('msg','معما حل شد',{puzzle:'custom',answer});ruleForm()
 }
}

