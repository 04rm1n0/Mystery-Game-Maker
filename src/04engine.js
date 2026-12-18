let clock,ambient,ambientId,channels=new Map,rings=new Map,ctx,grab=false,testing=false
const pairs=(s,t,n)=>s.objs.flatMap(v=>v.rules.filter(a=>a.trigger===t&&(n===undefined||a.signal===n)).map(a=>[v,a])),globalPairs=(t,n)=>p.scenes.flatMap(s=>pairs(s,t,n))
function initWorld(){
 Object.assign(g,{vars:{},states:{},pos:{},opened:{},active:{},counters:{},inside:{},uses:{},selected:'',wiped:{},timers:{},elapsed:0,rate:1,clues:[],photos:[],awards:[],log:[],hints:{},fx:{},track:{},seed:Math.floor(Math.random()*2147483646)+1,finished:false,stats:{},loops:[],ringing:[]})
 if(p.seed)g.seed=Array.from(p.seed).reduce((a,b)=>(a*31+b.codePointAt(0))%2147483646,1)+1
 for(let v of p.vars){let x=digits(v.value);g.vars[v.id]=v.kind==='text'?v.value:v.kind==='random'?(+x||0)+Math.floor(random()*Math.max(1,v.max-(+x||0)+1)):+x||0}
 for(let v of all()){if(v.initial)g.states[v.id]=v.initial;if(v.uses)g.uses[v.id]=v.uses}
}
function random(){g.seed=g.seed*16807%2147483647;return g.seed/2147483647}
function format(s){return String(s??'').replace(/\{([^{}]+)\}/g,(_,n)=>g.vars[p.vars.find(v=>v.name===n)?.id]??'{'+n+'}')}
function trace(s){g.log.unshift(fa(Math.floor(g.elapsed))+' ث · '+s);g.log.length=Math.min(120,g.log.length)}
function stopWorld(){clearInterval(clock);for(let a of channels.values())a.pause();channels.clear();for(let t of rings.values())clearInterval(t);rings.clear();ambient?.pause();ambientId='';grab=false}
function startClock(){
 clearInterval(clock);let last=Date.now();clock=setInterval(()=>{let now=Date.now(),dt=(now-last)/1000;last=now;if(!playing||g.finished||dlg.open||grab||!g.rate)return
 let prev=g.elapsed;g.elapsed+=dt*g.rate;tickLabel();if(!busy&&g.elapsed-(g.lastSave||0)>12){g.lastSave=g.elapsed;saveGame()}
 if(!busy){let queue=schedule(g.checkedAt??prev);g.checkedAt=g.elapsed
 for(let [name,t] of Object.entries(g.timers))if(g.elapsed>=t){delete g.timers[name];queue.push(...globalPairs('timer',name.slice(1)))}
 for(let [v,a] of globalPairs('every')){let k=ruleId(v,a),freq=Math.max(1,+digits(a.signal));if(g.elapsed>=(g.track[k]??freq)){g.track[k]=g.elapsed+freq;queue.push([v,a])}}
 if(queue.length||globalPairs('global').some(([v,a])=>!g.fired.has(ruleId(v,a)))||pairs(g.scene,'auto').some(([v,a])=>!g.fired.has(ruleId(v,a))))run(queue,false,false,true)
 }
 },250)
}
function tickLabel(){let c=$('#clock');if(c)c.textContent=fa([Math.floor(g.elapsed/60),Math.floor(g.elapsed)%60].map(t=>('0'+t).slice(-2)).join(':'))}
function tone(f=570,d=.14){try{ctx??=new AudioContext();if(g.muted)return;ctx.resume();let osc=ctx.createOscillator(),amp=ctx.createGain();osc.frequency.value=f;osc.connect(amp);amp.connect(ctx.destination);amp.gain.value=.08;amp.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+d);osc.start();osc.stop(ctx.currentTime+d)}catch{}}
function ring(id,on){clearInterval(rings.get(id));rings.delete(id);g.ringing=g.ringing.filter(x=>x!==id);if(on){let ding=()=>{tone(770,.4);tone(970,.34)};ding();rings.set(id,setInterval(ding,1800));g.ringing.push(id)}}
function sound(id,loop=false){if(!asset(id))return;let a=new Audio(asset(id).src);a.muted=g.muted;a.loop=loop;channels.get(id)?.pause();channels.set(id,a);a.play().catch(()=>{});if(loop&&!g.loops.includes(id))g.loops.push(id)}
function setAmbient(){
 if(ambientId===g.scene.ambient)return
 ambient?.pause();ambientId=g.scene.ambient;if(asset(ambientId)){ambient=new Audio(asset(ambientId).src);ambient.loop=true;ambient.muted=g.muted;ambient.volume=.55;ambient.play().catch(()=>{})}
}
function testCheck({type:t,v:id,n}){
 let x=g.vars[id],val=format(n),b=find(id)
 switch(t){
 case 'eq':return String(x)===val
 case 'neq':return String(x)!==val
 case 'gte':return +x>=+digits(val)
 case 'lte':return +x<=+digits(val)
 case 'chance':return random()*100<+digits(id)
 case 'time':return g.elapsed>=+digits(id)
 case 'state':return (g.states[id]||'')===(n||'')
 case 'count':return (g.counters[id]||0)>=+digits(val)
 case 'openBox':return !!g.opened[id]
 case 'inside':return g.inside[id]===n
 case 'selected':return g.selected===id
 case 'current':return g.scene.id===id
 case 'has':return g.bag.has(id)
 case 'missing':return !g.bag.has(id)
 case 'flag':return g.flags.has(id)
 case 'unset':return !g.flags.has(id)
 case 'seen':return g.seen.has(id)
 case 'solved':return g.solved.has(id)
 case 'visible':return !!b&&!invisible(b)
 default:return false
 }}
function ok(a){return !a.checks.length||a.checks[a.all?'every':'some'](testCheck)}
function take(id){if(!find(id))return;g.bag.add(id);g.vis[id]=true;delete g.inside[id];if(find(id).uses)g.uses[id]=find(id).uses}
function discard(id){g.bag.delete(id);if(g.selected===id)g.selected=''}
function consume(id){if(g.uses[id]>0&&!--g.uses[id])discard(id)}
function activateFromKey(e,el){
 if(e.target!==el||!['Enter',' '].includes(e.key))return
 e.preventDefault();e.stopPropagation()
 let obj=find(el.dataset.id)
 if(obj?.gesture==='click')interact(obj.id)
 else toast(gestures[obj?.gesture]||'برای تعامل روی تصویر بزنید')
}
function interact(id){
 if(busy||lensMode||g.finished)return
 let v=find(id);if(!v||!actual(v).interactive||invisible(v))return
 g.lastClicked=id;record('clicks',id);g.counters[id]=(g.counters[id]||0)+1;trace('تعامل · '+v.name)
 let use=v.rules.filter(a=>a.trigger==='use'),active=g.selected,chosen=use.filter(a=>a.signal===active)
 if(active&&!chosen.length&&actual(v).special==='box'&&g.opened[id]){g.inside[active]=id;discard(active);paint();saveGame();return}
 if(active&&use.length&&!chosen.length){toast('این ابزار مناسب نیست');return}
 let list=(chosen.length?chosen:v.rules.filter(a=>a.trigger==='click')).map(a=>[v,a])
 if(!chosen.length&&specialClick(v)){closed().then(()=>{if(playing&&!busy)run(list)});return}
 if(!list.length&&!v.special&&v.gesture==='click')toast(v.description||v.name)
 return run(list)
}
async function run(list,enter=false,first=false,poll=false){
 if(busy||g.finished)return
 let tk=token,changed=!poll||!!list.length;busy=true
 try{
 if(first)list=[...globalPairs('start'),...list]
 if(enter)list.push(...pairs(g.scene,'enter'))
 for(let step=0;step<100&&tk===token;step++){
 if(!list.length){
 let auto=[...pairs(g.scene,'auto'),...globalPairs('global')].find(([v,a])=>!g.fired.has(ruleId(v,a))&&ok(a))
 if(!auto)return;list.push(auto)
 }
 let [v,a]=list.shift(),key=ruleId(v,a),automatic=['auto','global'].includes(a.trigger)
 if((a.once||automatic)&&g.fired.has(key))continue
 let pass=automatic||ok(a);changed=true
 trace(v.name+' · '+triggers[a.trigger]+' · '+(pass?'شرط برقرار':'شرط رد شد'))
 if(!pass&&!a.other?.length){if(a.fail&&['click','use'].includes(a.trigger))await message(format(a.fail));continue}
 if(pass&&['click','use'].includes(a.trigger)&&a.puzzle!=='none'&&!g.done.has(key)){
 if(!await puzzle(a)){if(a.wrong)await message(format(a.wrong));continue}
 if(tk!==token)return;g.solved.add(v.id);g.done.add(key)
 }
 if(pass&&(automatic||a.once))g.fired.add(key)
 if(pass&&a.trigger==='use'){consume(a.signal);g.selected='';paint()}
 for(let op of pass?a.acts:a.other){
 if(tk!==token)return
 let {type:t,v:id,n,fx}=op,txt=format(id),val=format(n),obj=find(id)
 trace(actions[t]+' · '+(obj?.name||txt).slice(0,55))
 switch(t){
 case 'msg':await message(txt);break
 case 'note':if(!g.clues.includes(txt))g.clues.push(txt);toast('سرنخ به دفترچه اضافه شد');break
 case 'award':if(!g.awards.includes(txt))g.awards.push(txt);toast('دستاورد · '+txt);break
 case 'caption':toast(txt);break
 case 'timer':g.timers['@'+id]=g.elapsed+Math.max(.2,+digits(val)||0);break
 case 'cancel':delete g.timers['@'+id];break
 case 'signal':list.push(...globalPairs('signal',id));break
 case 'flag':g.flags.add(id);break
 case 'unset':g.flags.delete(id);break
 case 'set':g.vars[id]=p.vars.find(z=>z.id===id)?.kind==='text'?val:+digits(val)||0;break
 case 'add':g.vars[id]=(+g.vars[id]||0)+(+digits(val)||0);break
 case 'random':g.vars[id]=Math.floor(random()*(+digits(val)+1));break
 case 'ring':case 'stop':ring(id,t==='ring');break
 case 'state':g.states[id]=n||'';sound(obj?.states.find(s=>s.id===n)?.sound);paint();break
 case 'openBox':case 'closeBox':g.opened[id]=t==='openBox';paint();break
 case 'put':g.inside[id]=n;discard(id);paint();break
 case 'enable':case 'disable':g.active[id]=t==='enable';paint();break
 case 'weather':g.fx[g.scene.id]=id;paint();break
 case 'shake':$('.board').animate([{translate:'-7px 4px'},{translate:'7px -4px'}],{duration:75,iterations:8,direction:'alternate'});break
 case 'jump':{let i=new Image;i.src=asset(id)?.src||'';i.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:15';$('#game').append(i);setTimeout(()=>i.remove(),900);break}
 case 'zoom':case 'resetZoom':g.zoom=t==='zoom'?id:null;applyZoom();break
 case 'animate':if(obj)timeline(obj);break
 case 'audio':case 'loop':sound(id,t==='loop');break
 case 'silence':channels.get(id)?.pause();g.loops=g.loops.filter(x=>x!==id);break
 case 'video':if(asset(id)){media(asset(id));await closed()}break
 case 'consume':consume(id);paint();break
 case 'delay':await wait(Math.min(600000,Math.abs(Number(digits(txt)))*1000));break
 case 'take':take(id);paint();toast((obj?.name||'آیتم')+' به کیف اضافه شد');break
 case 'remove':discard(id);paint();break
 }

if(t==='inline'&&asset(id)){let el=[...document.querySelectorAll('#game>.board>.obj')].find(x=>x.dataset.id===v.id);if(el){let vid=document.createElement('video');vid.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover';vid.src=asset(id).src;vid.playsInline=true;vid.controls=true;vid.onclick=e=>e.stopPropagation();vid.onended=()=>vid.remove();el.querySelector('video')?.remove();el.append(vid);vid.play().catch(()=>{})}}
if(t==='show'||t==='hide'){let hide=t==='hide';if(!hide){g.vis[id]=false;paint()}let el=[...document.querySelectorAll('.obj')].find(x=>x.dataset.id===id);if(el&&fx!=='none'){el.style.animation=fx+' .55s both '+(hide?'reverse':'normal');await wait(550);if(tk!==token)return}g.vis[id]=hide;paint()}
if(t==='go'){let target=p.scenes.find(s=>s.id===id);if(!target){toast('سکانس مقصد یافت نشد');continue}
let b=$('.board');if(fx!=='none'){b.style.transformOrigin=(v.x+v.w/2)/19.2+'% '+(v.y+v.h/2)/10.8+'%';await b.animate([{opacity:1},{opacity:0,transform:fx==='pop'?'scale(3)':fx==='slide'?'translateX(-80%)':'none'}],500).finished;if(tk!==token)return}
g.stack.push(g.scene);g.zoom=null;g.scene=target;g.seen.add(id);paint();list=pairs(target,"enter")}
if(t==='end'){g.finished=true;record('wins');stopWorld();music.pause();modal('پایان بازی','<p>'+esc(txt)+'</p>'+btn('rotate','شروع دوباره','play(true)','primary wide')+(!standalone?btn('','ویرایشگر','exitGame()','soft wide'):''));return}

 }
 }
 if(tk===token)toast('حلقهٔ رویدادها را بررسی کنید')
 }finally{if(tk===token){busy=false;if(changed&&!g.finished)saveGame()}}
}
function actual(v){
 let st=v.states.find(s=>s.id===g.states[v.id])
 return {...v,...g.pos[v.id],img:st?.img||v.img,tag:st?.tag??v.tag,motion:st?.motion||v.motion,speed:st?.speed||v.speed,name:st?.name||v.name,interactive:g.active[v.id]??v.interactive}
}
function invisible(v){return !appeared(v,g.elapsed)||!!v.reveal&&v.reveal!==g.selected||!!v.conceal&&v.conceal===g.selected||hidden(v)||!!g.inside[v.id]||v.childrenOnly&&!g.opened[v.parent]||v.uv&&find(g.selected)?.special!=='uv'}
function decor(v,run){
 let clip={oval:'ellipse(50% 50%)',diamond:'polygon(50% 0,100% 50%,50% 100%,0 50%)',triangle:'polygon(50% 0,100% 100%,0 100%)'}
 return 'opacity:'+(Number(v.opacity??100)/100)+';'+(run&&clip[v.shape]?'clip-path:'+clip[v.shape]+';':'')+(run&&v.uv?'filter:drop-shadow(0 0 9px #c8f);':'')
}
function visual(v,run,depth){
 let image=v.img?img(v.img):'',portal=p.scenes.find(s=>s.id===v.portal)
 if(v.special==='portal'&&portal&&!depth)image='<div class="portal '+(run&&v.live?'liveView':'')+'" style="border-radius:'+(v.shape==='oval'?'50%':'0')+'">'+board(portal,run,1)+'</div>'
 if(v.special==='mirror'&&!depth)image='<div class="portal" style="transform:scaleX(-1)">'+img((run?g.scene:sc).bg,'back')+'</div>'
 if(v.gesture==='wipe'&&(!run||!g.wiped[v.id]))image+='<canvas width="160" height="120" class="veil" style="width:100%;height:100%;'+(run?'':'background:#abaebd80')+'"></canvas>'
 return image
}
function applyZoom(){let b=$('#game>.board'),v=find(g.zoom);b.style.transition='transform .55s';b.style.transformOrigin=v?(v.x+v.w/2)/19.2+'% '+(v.y+v.h/2)/10.8+'%':'center';b.style.transform=v?'scale(2.1)':''}
function timeline(v){
 let el=[...document.querySelectorAll('#game>.board>.obj')].find(e=>e.dataset.id===v.id)
 if(!el||!v.frames.length)return
 let last=v.frames.at(-1).t
 el.animate([{},...v.frames.map(f=>({offset:f.t/last,left:f.x/19.2+'%',top:f.y/10.8+'%',rotate:f.angle+'deg',opacity:f.opacity/100,scale:String(f.scale/100)}))],{duration:last*1000,iterations:v.repeat?Infinity:1,fill:'forwards',easing:'ease-in-out'})
}
function postPaint(){
 let b=$('#game>.board'),s=g.scene,fx=g.fx[s.id]||s.fx
 if(!b)return
 b.style.filter='brightness('+(s.light??100)+'%)'
 if(s.front)b.insertAdjacentHTML('beforeend',img(s.front,'back'))
 if(fx&&fx!=='none')b.insertAdjacentHTML('beforeend','<div class="weather '+esc(fx)+'">'+(['rain','snow','dust'].includes(fx)?Array.from({length:75},(_,i)=>'<i style="left:'+i*61%100+'%;animation-duration:'+(fx==='rain'?1:fx==='snow'?5:16)*(1+(i%8)/9)+'s;animation-delay:-'+(i%23)+'s;'+(fx==='rain'?'':'width:3px;height:3px;opacity:.6')+'"></i>').join(''):'')+'</div>')
 for(let v of s.objs)if(v.frames.length&&!v.manual)timeline(v)
 document.querySelectorAll('#game .veil').forEach(c=>{let x=c.getContext('2d'),a=asset(find(c.parentElement.dataset.id)?.cover);x.fillStyle='#979aa9';x.fillRect(0,0,c.width,c.height);if(a){let pic=new Image;pic.onload=()=>{x.globalCompositeOperation='source-over';x.drawImage(pic,0,0,c.width,c.height);onMaskPaint(c,c.parentElement.dataset.id)};pic.src=a.src}else onMaskPaint(c,c.parentElement.dataset.id)})
 if(g.hit)document.querySelectorAll('#game>.board>.obj[role=button]').forEach(e=>e.classList.add('marked'))
 let item=find(g.selected)
 if(item){
 $('#game').insertAdjacentHTML('beforeend','<div class="hintbox">'+esc(item.name)+' · برای لغو، دوباره روی ابزار بزنید</div>')
 if(item.special==='lamp'){let f=document.createElement('div');f.className='wash';b.append(f);let light=(x,y)=>f.style.background='radial-gradient(circle at '+x+'px '+y+'px,transparent 5%,#000e 30%)';light(b.clientWidth/2,b.clientHeight/2);b.onpointermove=e=>{let r=b.getBoundingClientRect();light(e.clientX-r.left,e.clientY-r.top)}}
 if(item.special==='uv')b.style.filter='hue-rotate(210deg) saturate(1.8)'
 }
 b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();let id=e.dataTransfer.getData('item'),dest=e.target.closest('.obj')?.dataset.id;if(dest&&g.bag.has(id)){g.selected=id;interact(dest);if(!busy)paint()}}
 setAmbient();tickLabel();applyZoom();styleGame()
}
let doubleTap={}
function touchObj(e,el){
 if(e.target.tagName==='VIDEO'||grab||busy||lensMode||g.finished||e.button!==0)return
 let id=el.dataset.id,v=actual(find(id)),kind=v.gesture,start=performance.now(),b=$('#game>.board').getBoundingClientRect(),ratio=1920/b.width,rect=el.getBoundingClientRect(),target=find(v.target),delta=0,moved=false,c=el.querySelector('.veil'),x=c?.getContext('2d'),pos={x:v.x,y:v.y,angle:v.angle}
 e.stopPropagation();el.setPointerCapture(e.pointerId);grab=true
 function move(t){
 let dx=(t.clientX-e.clientX)*ratio,dy=(t.clientY-e.clientY)*ratio,limit=v.range||200
 if(kind==='wipe'&&x){g.masks??={};let dots=g.masks[id]??=[];let xx=clamp((t.clientX-rect.x)*160/rect.width,0,160),yy=clamp((t.clientY-rect.y)*120/rect.height,0,120);if(dots.length<2000&&(!dots.length||Math.hypot(dots.at(-1)[0]-xx,dots.at(-1)[1]-yy)>3))dots.push([xx,yy]);x.globalCompositeOperation='destination-out';x.beginPath();x.arc((t.clientX-rect.x)*160/rect.width,(t.clientY-rect.y)*120/rect.height,18,0,Math.PI*2);x.fill()}
 if(['drag','x','y','turn'].includes(kind)){
 moved=true
 if(kind==='turn'){delta=dx;pos.angle=v.angle+delta;el.style.rotate=pos.angle+'deg'}
 else{if(kind==='x'){dx=clamp(dx,-limit,limit);dy=0}if(kind==='y'){dy=clamp(dy,-limit,limit);dx=0}
 pos.x=clamp(v.x+dx,0,1920-v.w);pos.y=clamp(v.y+dy,0,1080-v.h);delta=Math.hypot(dx,dy);el.style.left=pos.x/19.2+'%';el.style.top=pos.y/10.8+'%'}
 }}
 el.onpointermove=move
 el.onpointercancel=()=>{grab=false;paint()}
 el.onpointerup=async t=>{
 el.onpointermove=el.onpointerup=null;grab=false
 if(kind==='hold'&&performance.now()-start<700)return toast('کمی بیشتر نگه دارید')
 if(kind==='double'){if(!(Date.now()-doubleTap[id]<420)){doubleTap[id]=Date.now();return toast('دو ضربه بزنید')}doubleTap[id]=0}
 if(kind==='wipe'&&x){let a=x.getImageData(0,0,160,120).data,n=0;for(let i=3;i<a.length;i+=4)if(!a[i])n++;let percent=Math.round(n/192);if(percent<(v.threshold||60)){saveGame();return toast(fa(percent)+'٪')}g.wiped[id]=true;if(g.masks)delete g.masks[id];c.remove()}
 if(kind==='fall'){let k=token,fall=gravityFrames(v,g.scene.objs.filter(a=>a.solid&&a.id!==id&&!invisible(a)).map(actual));pos.y=fall.y;grab=true;await el.animate(fall.frames,{duration:fall.time}).finished.catch(()=>{});grab=false;if(k!==token)return;moved=true}
 if(moved){if(target){let q=actual(target);if(Math.abs(q.x+q.w/2-pos.x-v.w/2)>q.w/2||Math.abs(q.y+q.h/2-pos.y-v.h/2)>q.h/2){paint();return}pos.x=q.x+(q.w-v.w)/2;pos.y=q.y+(q.h-v.h)/2}
 g.pos[id]=pos;for(let child of g.scene.objs.filter(a=>a.parent===id)){let childPos=actual(child);g.pos[child.id]={x:childPos.x+pos.x-v.x,y:childPos.y+pos.y-v.y}}
 paint();saveGame();if(['x','y','turn'].includes(kind)&&Math.abs(delta)<(v.range||200)*.9)return}
 if(!moved&&['drag','turn','x','y'].includes(kind))return
 interact(id)
 }
}



