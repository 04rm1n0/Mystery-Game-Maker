function gameTools(){return '<span class="gameClock" id="clock"></span>'+btn('note','','journal()','','دفترچه و راهنما')+(g.zoom?btn('fit','','g.zoom=null;applyZoom()','','نمای کامل'):'')}
function bagHTML(){
 return [...g.bag].map(id=>find(id)?`<button draggable="true" ondragstart="event.dataTransfer.setData('item','${id}')" title="${esc(find(id).name)}" onclick="useItem('${id}')" class="${g.selected===id?'active':''}">${img(find(id).img,'mini')}${g.uses[id]?fa(g.uses[id]):''}</button>`:'').join('')+(g.selected?btn('eye','','inspectItem()','','بررسی ابزار'):'')||'<small>کیف خالی</small>'
}
function useItem(id){
 if(busy)return
 let old=g.selected,a=p.recipes.find(z=>z.a===id&&z.b===old||z.a===old&&z.b===id)
 if(a&&find(a.out)){if(a.consume){discard(id);discard(old)}take(a.out);g.selected='';paint();toast('ساخته شد · '+find(a.out).name);saveGame();run([]);return}
 g.selected=old===id?'':id;paint()
 let item=find(g.selected)
 if(item?.special==='lens')lens(1)
 if(item?.special==='camera')capturePhoto()
 saveGame();if(!lensMode)run([])
}
function capturePhoto(){
 let canvas=document.createElement('canvas');canvas.width=640;canvas.height=360;let c=canvas.getContext('2d')
 let background=$('#game>.board>.back');if(background?.naturalWidth)c.drawImage(background,0,0,640,360)
 for(let el of document.querySelectorAll('#game>.board>.obj')){let v=actual(find(el.dataset.id)),pic=el.querySelector('img');if(pic?.naturalWidth){c.save();c.translate((v.x+v.w/2)/3,(v.y+v.h/2)/3);c.rotate(v.angle*Math.PI/180);c.drawImage(pic,-v.w/6,-v.h/6,v.w/3,v.h/3);c.restore()}}
 g.photos.unshift(canvas.toDataURL('image/jpeg',.72));g.photos.length=Math.min(g.photos.length,8);toast('تصویر در دفترچه ثبت شد')
}
function inspectItem(){let v=find(g.selected);if(!v)return;modal(v.name,(v.img?'<img id="inspect" style="display:block;width:55%;margin:auto" src="'+src(v.img)+'">'+btn('rotate','چرخاندن',"$('#inspect').style.rotate=((parseInt($('#inspect').style.rotate)||0)+90)+'deg'",'soft wide'):'')+'<p>'+esc(format(v.description||'برای استفاده روی هدف کلیک کنید.'))+'</p>'+bar('dlg.close()','ادامه'))}
function specialClick(v){
 let lines=format(v.pages).split('\n').filter(Boolean),items=lines.map(s=>s.split('|').map(t=>t.trim())),choicesHtml=(cb)=>'<div class="choices">'+items.map(([n],i)=>btn('',esc(n),cb+'('+i+')')).join('')+'</div>'
 if(v.special==='box'){
 g.opened[v.id]=!g.opened[v.id];paint();saveGame()
 let list=Object.keys(g.inside).filter(k=>g.inside[k]===v.id&&find(k))
 if(!g.opened[v.id]||!list.length){toast(g.opened[v.id]?'باز شد':'بسته شد');return false}
 modal(v.name,list.map(k=>btn('bag',esc(find(k).name),`take('${k}');paint();dlg.close()`,'soft wide')).join(''));return true
 }
 if(['pc','phone','character'].includes(v.special)){
 window.detail=i=>{let [,text,flag]=items[i];if(flag)g.flags.add(flag);$('#response').textContent=text||'';if(text&&!g.clues.includes(text))g.clues.push(text)}
 modal(v.name,'<p id="response">'+esc(format(v.description))+'</p>'+choicesHtml('detail'));return true
 }
 if(v.special==='book'){
 let pages=format(v.pages).split(/\n\s*\n/),j=0;window.turnPage=d=>{j=clamp(j+d,0,pages.length-1);modal(v.name,'<div class="paper">'+esc(pages[j])+'</div><div class="line">'+btn('','بعدی','turnPage(1)','soft')+fa(j+1)+' / '+fa(pages.length)+btn('','قبلی','turnPage(-1)','soft')+'</div>')};turnPage(0);return true
 }
 if(v.special==='radio'){
 window.tune=n=>{$('#station').textContent=fa(n)+' MHz';$('#signal').textContent=items.find(([x])=>digits(x)===n)?.[1]||'…'}
 modal(v.name,'<h2 id="station"></h2><input type="range" dir="ltr" min="88" max="108" value="88" oninput="tune(this.value)"><p id="signal"></p>');tune('88');return true
 }
 if(v.special==='tv'){
 window.channel=i=>{let s=p.scenes.find(s=>s.name===items[i][0]);$('#monitor').innerHTML=s?board(s,true,1):'بدون سیگنال'}
 modal(v.name,'<div id="monitor" class="portal" style="position:relative;aspect-ratio:16/9;margin-bottom:10px"></div>'+choicesHtml('channel'),680);if(items.length)channel(0);return true
 }
 if(v.special==='clock'){toast(fa(Math.floor(g.elapsed))+' ثانیه از آغاز بازی');return false}
 return false
}
function journal(){if(busy)return;
 let id=g.scene.id,hints=(g.scene.hints||'').split('\n').filter(Boolean),n=g.hints[id]||0
 modal('دفترچهٔ کارآگاه',info(g.scene.name+' · '+fa(g.seen.size)+' از '+fa(p.scenes.length)+' سکانس')+g.awards.map(chip).join(' ')+fold('سرنخ‌ها · '+fa(g.clues.length),g.clues.map(t=>box(esc(t))).join('')||'<p>هنوز سرنخی ثبت نشده است.</p>',true)+field('یادداشت شخصی',area(g.memo||'','g.memo=this.value;saveGame()'))+(g.photos.length?fold('عکس‌ها',g.photos.map(s=>'<img style="width:100%" src="'+esc(s)+'">').join('')):'')+hints.slice(0,n).map(h=>box(esc(format(h)))).join('')+(n<hints.length?btn('eye','راهنمای بعدی','g.hints[g.scene.id]=(g.hints[g.scene.id]||0)+1;saveGame();journal()','soft wide'):'')+bar('dlg.close()','بازگشت'),550)
}
function playHere(){play(true);g.scene=sc;begin()}
function debugGame(){
 if(standalone||busy)return
 let sceneSelect=select(map(p.scenes),g.scene.id,"g.scene=p.scenes.find(s=>s.id===this.value);g.zoom=null;g.seen.add(g.scene.id);paint();dlg.close();run([],true)")
 modal('آزمایش و عیب‌یابی',group(field('پرش به سکانس',sceneSelect),field('سرعت زمان',select({0:'توقف',1:'عادی',2:'دو برابر',5:'پنج برابر'},g.rate,'g.rate=+this.value')))+sw('نمایش نواحی تعاملی',g.hit,'g.hit=!g.hit;paint();debugGame()')+
 fold('متغیرها و پرچم‌ها',group(...p.vars.map(v=>field(esc(v.name),input(g.vars[v.id],`g.vars['${v.id}']=this.value`))))+[...g.flags].map(chip).join(' '),true)+
 fold('وضعیت آبجکت‌ها و کیف',all().map(v=>box('<div class="row"><b class="grow">'+esc(v.name)+'</b>'+btn('bag',g.bag.has(v.id)?'حذف از کیف':'به کیف',`${g.bag.has(v.id)?'discard':'take'}('${v.id}');paint();debugGame()`,'soft')+'</div>'+group(field('حالت',select({'':'اصلی',...map(v.states)},g.states[v.id],`g.states['${v.id}']=this.value;paint()`)),field('تعداد تعامل',num(g.counters[v.id]||0,`g.counters['${v.id}']`))))).join(''))+
 fold('زمان‌سنج‌ها',Object.entries(g.timers).map(([k,v])=>box(esc(k.slice(1))+' · '+fa(Math.ceil(v-g.elapsed))+' ثانیه')).join(''))+fold('ردیابی رویدادها',g.log.map(s=>'<div>'+esc(s)+'</div>').join(''),true)+bar('dlg.close();paint();saveGame()','ادامه',btn('rotate','شروع مجدد','play()','soft')),640)
}
const setFields=['bag','flags','seen','solved','done','fired']
function saveKey(slot='auto'){return 'raaz:'+p.projectId+':'+(standalone?'play':'test')+':'+slot}
function saveGame(slot='auto'){
 if(!playing||g.finished)return
 try{let state={...g,stamp:Date.now(),scene:g.scene.id,stack:g.stack.map(s=>s.id),selected:'',rate:1,hit:false,log:[]}
 for(let k of setFields)state[k]=[...g[k]]
 localStorage.setItem(saveKey(slot),JSON.stringify(state))
 if(slot!=='auto')toast('پیشرفت ذخیره شد')
 }catch{if(slot!=='auto')alert('فضای ذخیره در دسترس نیست')}
}
function saved(slot){try{return JSON.parse(localStorage.getItem(saveKey(slot)))}catch{return null}}
function resume(slot='auto'){
 let state=saved(slot),lookup=id=>p.scenes.find(s=>s.id===id)
 if(!state||!lookup(state.scene))return alert('ذخیره با این نسخه سازگار نیست')
 stopWorld();token++;busy=false;dlg.close();g={...state,scene:lookup(state.scene),stack:state.stack.map(lookup).filter(Boolean)}
 for(let k of setFields)g[k]=new Set(state[k])
 for(let id of [...g.ringing])ring(id,true)
 for(let id of g.loops)sound(id,true)
 music.muted=g.muted;if(p.music)music.play().catch(()=>{});paint();startClock()
}
function continueButton(){return ['auto','manual'].map(k=>saved(k)?btn('play',k==='auto'?'ادامهٔ بازی':'بارگذاری ذخیرهٔ دستی',`resume('${k}')`,'soft'):'').join('')}
function pauseGame(){if(busy)return;modal(p.name,btn('play','ادامه','dlg.close()','primary wide')+btn('cloud','ذخیرهٔ دستی',"saveGame('manual');dlg.close()",'soft wide')+(saved('manual')?btn('rotate','بارگذاری ذخیرهٔ دستی',"resume('manual')",'soft wide'):'')+btn('layer','دفترچه و راهنما','journal()','soft wide')+btn('rotate','منوی شروع','play(true)','soft wide')+(!standalone?btn('close','بازگشت به ویرایشگر','exitGame()','soft wide'):''))}



