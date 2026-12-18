
// Short forms for frequent interactions. Keep complex conditions in the full editor.
const quickActions={
 go:['portal','رفتن به سکانس'],msg:['chat','نمایش پیام'],take:['bag','برداشتن'],puzzle:['lock','رمز و پازل'],
 audio:['music','پخش صدا'],show:['eye','نمایش یا حذف'],video:['video','پخش ویدیو'],end:['flag','پایان بازی']
}
const simplePuzzles={pin:'رمز عددی',dial:'قفل چرخشی',text:'پاسخ متنی',pattern:'ترتیب نمادها',memory:'کارت‌های حافظه',slide:'جورچین کشویی',lights:'چراغ‌ها'}
const quickHelp={
 pin:'فقط رقم وارد کنید، مثلاً ۴۲۷. صفرهای اول حفظ می‌شوند.',
 dial:'بازیکن برای هر رقم، قفل را می‌چرخاند و «ثبت رقم» را می‌زند.',
 text:'پاسخ درست را دقیقاً همان‌طور که باید تایپ شود بنویسید.',
 pattern:'به ترتیب از ۱ برای ◆، ۲ برای ●، ۳ برای ▲ و ۴ برای ★ استفاده کنید.',
 memory:'بازیکن باید کارت‌های شبیه هم را پیدا کند.',
 slide:'قطعه‌ها باید به ترتیب از ۱ تا ۸ چیده شوند.',
 lights:'بازیکن باید همهٔ چراغ‌ها را خاموش کند.'
}
function setView(k){viewTab=k;render();$('#left').scrollTop=0}
function inspector(){
 const head=title('props','ویژگی‌ها',(o?iconBtn('copy','duplicate()','تکثیر شیء','tiny')+iconBtn('trash','del()','حذف شیء','tiny subduedDelete'):'')+iconBtn('close',"rail('left')",'بستن ویژگی‌ها','mobile tiny'))
 if(!o)return '<section>'+head+btn('image','پس‌زمینهٔ سکانس','editScene(si)','soft wide')+btn('props','نور، صدا و راهنما','sceneTools()','soft wide')+'</section><section><p>برای تعریف رفتار، یک شیء انتخاب کنید یا روی تصویر ناحیهٔ کلیک بکشید.</p>'+btn('plus','افزودن شیء',"library('obj')",'primary wide')+btn('spot','کشیدن ناحیهٔ کلیک',"switchTool('spot')",'soft wide')+btn('wand','ساخت سریع معما','startWizard()','soft wide')+'</section>'
 let tabButton=(k,title)=>btn('',title,`setView('${k}')`,viewTab===k?'isTab':'')
 return `<section class="subject">${head}<button class="who" title="ویرایش نام" onclick="renameItem()">
 ${itemThumb(o,'heroThumb')}<span class="grow clip"><b class="clip">${esc(o.name)}</b><small>${o.locked?'جای این شیء قفل است':o.hidden?'پنهان در شروع بازی':o.special?esc(specials[o.special]):o.img?'شیء تصویری':'ناحیهٔ کلیک'}</small></span>${ic('edit')}</button>
 <div class="seg">${tabButton('actions','تعامل')+tabButton('style','ظاهر و حرکت')}</div></section>
 ${viewTab==='actions'?interactionPanel():stylePanel()}`
}
function renameItem(){
 modal('نام شیء',field('نام روی لایه و برچسب',`<input id="newName" maxlength="90" value="${esc(o.name)}" onkeydown="if(event.key==='Enter')saveName()">`)+bar('saveName()','ثبت نام'))
 document.getElementById('newName')?.select()
}
function saveName(){let t=$('#newName').value.trim();if(t){prop('name',t);dlg.close()}}
function quickTiles(keys){
 return '<div class="quickGrid">'+keys.map(k=>`<button class="quickTile act-${k}" onclick="quickSceneAction('${k}')">${ic(quickActions[k][0])}<span>${quickActions[k][1]}</span></button>`).join('')+'</div>'
}
function describeRule(a){
 const z=a.acts[0],dest=byScene(z.v),puzzle=a.puzzle!=='none'
 const kind=puzzle?'puzzle':z.type==='hide'?'show':z.type
 const label=puzzle?puzzles[a.puzzle]:actions[z.type]
 let condition=a.trigger==='click'?gestures[o.gesture]:a.trigger==='use'?'با '+(find(a.signal)?.name||'ابزار حذف‌شده'):triggers[a.trigger]
 let caption=z.type==='go'?(dest?.name||'مقصد حذف شده'):['msg','end','note','caption'].includes(z.type)?z.v:listFor(z.type)?.[z.v]||''
 let help=a.checks.length?' · '+fa(a.checks.length)+' شرط':''
 return {kind,icon:quickActions[kind]?.[0]||'events',label,caption:oneLine(caption,36),condition:condition+help,place:z.type==='go'?dest:null}
}
function ruleTile(a,i){
 const d=describeRule(a)
 return `<div class="ruleTile">
 <button class="ruleEdit" onclick="openAction(${i})" title="ویرایش تعامل">
 <span class="actionIcon act-${d.kind}">${ic(d.icon)}</span>
 <span class="grow noteBlock"><small class="clip">${esc(d.condition)}</small><b class="clip">${esc(d.label)}${a.acts.length>1?' + '+fa(a.acts.length-1):''}</b></span>${ic('edit')}</button>
 ${d.place?`<button class="destination" title="باز کردن سکانس مقصد در ویرایشگر" onclick="scene(${p.scenes.indexOf(d.place)})">${d.place.bg?img(d.place.bg):ic('scene')}<span class="grow clip">${esc(d.caption)}</span>${ic('portal')}</button>`:d.caption?'<div class="snippet">'+esc(d.caption)+'</div>':''}
 </div>`
}
function interactionPanel(){
 const body=o.rules.map(ruleTile).join('')
 return `<section class="switches">
 ${sw('قابل تعامل',o.interactive,"prop('interactive',!o.interactive)")}
 ${sw('نمایش برچسب',o.tag,"prop('tag',!o.tag)")}
 </section>
 ${body?'<section class="ruleSection">'+title('events','تعامل‌های این شیء <span class="count">'+fa(o.rules.length)+'</span>',iconBtn('more','ruleList()','مدیریت همهٔ رویدادها','tiny'))+(!o.interactive?'<p class="attention">تعامل خاموش است. برای دریافت کلیک آن را روشن کنید.</p>':'')+body+'</section>':''}
 <section class="addSection"><h3>${body?'افزودن تعامل':'با کلیک چه اتفاقی بیفتد؟'}</h3>
 ${quickTiles(['go','msg','take','puzzle','audio','show'])}
 ${btn('plus','تعامل‌های بیشتر','allActions()','textBtn wide')}
 </section>
 <div class="advancedLinks">${btn('props','تنظیمات پیشرفته','objectTools()','muted wide')+btn('events','رویداد شرطی','editRule(-1)','muted wide')}</div>`
}
function stylePanel(){
 const number=(k,t,min,max)=>`<label class="numLabel"><span>${t}</span><input type="number" value="${Math.round(o[k])}" min="${min}" max="${max}" onchange="editCoord('${k}',this.value,${min},${max})" ${o.locked?'disabled':''}></label>`
 let motion=select(motions,o.motion,"prop('motion',this.value);motionSample()")
 return `<section>
 ${title('move','اندازه و موقعیت',iconBtn(o.locked?'lock':'unlock',"toggleItem(oid,'locked')",'تثبیت موقعیت','tiny'))}
 ${o.locked?'<small>برای تغییر جای شیء، قفل را باز کنید.</small>':''}
 <div class="dims">${number('w','عرض',1,1920)+number('h','ارتفاع',1,1080)+number('x','افقی',1-o.w,1919)+number('y','عمودی',1-o.h,1079)}</div>
 ${sw('حفظ تناسب تصویر',keepRatio,"keepRatio=!keepRatio;remember('ratio',keepRatio?'1':'0');render()")}
 ${number('angle','چرخش (درجه)',-360,360)}
 ${!o.locked?btn('align','وسط تصویر','centerObject()','soft wide'):''}
 </section>
 <section>${title('rotate','حرکت',o.motion!=='none'?iconBtn('play','motionSample()','آزمایش حرکت','tiny'):'')+motion}
 ${o.motion!=='none'?field('مدت هر دور (ثانیه)',input(o.speed,"prop('speed',clamp(this.value,1,120));motionSample()",'number')):''}
 <label>شفافیت <output id="opacityRead">${fa(o.opacity??100)}٪</output></label>
 <input type="range" dir="ltr" min="0" max="100" value="${o.opacity??100}" oninput="showOpacity(this.value)" onchange="prop('opacity',+this.value)" aria-label="شفافیت">
 ${sw('نمایش در شروع',!o.hidden,"toggleItem(oid,'hidden')")}</section>
 <section>${btn('image','تغییر تصویر',"library('obj',true)",'soft wide')+(o.img?btn('spot','برش تصویر','cropImage()','soft wide'):'')+btn('layer','آوردن به جلو','change(()=>{sc.objs.splice(sc.objs.indexOf(o),1);sc.objs.push(o)})','wide soft')+btn('props','حالت‌ها و حرکت پیشرفته','objectTools()','wide muted')}</section>`
}
function fitDimensions(w,h,ratio=true){
 if(!ratio)return [clamp(w,1,1920),clamp(h,1,1080)]
 let s=Math.max(w/1920,h/1080,1)
 return [clamp(w/s,1,1920),clamp(h/s,1,1080)]
}
function editCoord(k,val,min,max){
 if(o.locked)return
 let n=clamp(+val,min,max)
 if(!keepRatio||!['w','h'].includes(k))return prop(k,n)
 let z=n/o[k];change(()=>{[o.w,o.h]=fitDimensions(o.w*z,o.h*z)})
}
function showOpacity(v){$('#opacityRead').textContent=fa(v)+'٪';let el=$('.stage .selected');if(el)el.style.opacity=v/100}
function centerObject(){
 if(o.locked)return
 change(()=>{const x=Math.round(960-o.w/2),y=Math.round(540-o.h/2);moveChildren(o,x-o.x,y-o.y);o.x=x;o.y=y})
}
function motionSample(){
 let el=$('.stage .selected');if(!el||o.motion==='none')return
 el.style.transformOrigin=o.motion==='swing'?'top center':'center'
 el.style.animation='none';void el.offsetWidth
 el.style.animation=o.motion+' '+Math.min(o.speed,2.4)+'s '+(o.motion==='turn'?'linear 1':'ease-in-out 2 alternate')
}
function ruleList(){
 modal('رویدادهای '+o.name,o.rules.map((a,i)=>box(ruleTile(a,i)+'<div class="chips">'+btn('props','جزئیات','editRule('+i+')','soft')+(i?btn('layer','اول اجرا شود','raiseRule('+i+')','soft'):'')+btn('trash','حذف','deleteAction('+i+')','danger')+'</div>')).join('')+bar('allActions()','افزودن تعامل'),510)
}
function raiseRule(i){change(()=>o.rules.unshift(...o.rules.splice(i,1)));ruleList()}
function deleteAction(i){change(()=>o.rules.splice(i,1));dlg.close();notice('تعامل حذف شد')}
function allActions(){
 modal('تعامل جدید برای '+o.name,quickTiles(Object.keys(quickActions))+btn('events','تعریف شرط و چند عملیات','editRule(-1)','soft wide')+btn('props','تغییر روش تعامل، مثل کشیدن یا چرخاندن','objectTools()','wide'),492)
}
let quick
function simpleKind(a){
 if(a.trigger!=='click'||a.acts.length!==1||a.other?.length||a.checks.length>1||a.checks.some(c=>c.type!=='has'))return ''
 let z=a.acts[0]
 if(a.puzzle!=='none')return Object.hasOwn(simplePuzzles,a.puzzle)&&['go','msg','end','show'].includes(z.type)&&!a.tries&&!a.limit&&!a.wrong?'puzzle':''
 if(z.type==='take'&&z.v!==oid)return ''
 if(z.type==='hide')return 'show'
 return Object.hasOwn(quickActions,z.type)?z.type:''
}
function openAction(i){
 let a=o.rules[i],kind=simpleKind(a)
 if(!kind)return editRule(i)
 startAction(kind,i)
}
function startAction(kind,i=-1){
 let a=i===-1?rule(kind,kind==='take'?oid:''):copy(o.rules[i])
 if(i===-1&&kind==='puzzle')Object.assign(a,{puzzle:'pin',acts:[{type:'msg',v:'آفرین! قفل را باز کردی.',fx:'pop'}]})
 let linked=p.vars.find(v=>v.id===a.linkedAnswer&&a.answer==='{'+v.name+'}')
 if(linked)a.answer=linked.value
 quick={kind,i,a,owner:oid,dest:null,autoTake:false,linked:linked?.id}
 if(kind==='go'&&!p.scenes.some(s=>s!==sc))newDestination()
 else actionForm()
}
function newDestination(){quick.dest={id:uid(),name:'سکانس '+fa(p.scenes.length+1),bg:'',objs:[]};quick.a.acts[0].v=quick.dest.id;actionForm()}
function destinationChooser(z){
 const next=quick.dest
 let list=[...p.scenes,...(next?[next]:[])].map(s=>`<button class="placeCard ${z.v===s.id?'isChosen':''}" onclick="quick.a.acts[0].v='${s.id}';actionForm()" aria-pressed="${z.v===s.id}">
 ${s.bg?img(s.bg):'<span>'+ic('scene')+'</span>'}<b class="clip">${esc(s.name)}${s===sc?' (فعلی)':''}</b>${z.v===s.id?ic('check'):''}</button>`).join('')
 return '<label>مقصد را انتخاب کنید</label><div class="places">'+list+(!next?btn('plus','سکانس تازه','newDestination()','placeNew'):'')+'</div>'+
 (next&&z.v===next.id?group(field('نام مقصد',ent(next.name,'quick.dest.name')),field('تصویر پس‌زمینه',pickList(map(by('bg')),next.bg,'quick.dest.bg=this.value;actionForm()','بدون تصویر')))+btn('export','تصویر از دستگاه',"upload('bg',id=>{quick.dest.bg=id;actionForm()})",'soft wide'):'')+
 field('جابه‌جایی بین سکانس‌ها',select(effects,z.fx||'pop','quick.a.acts[0].fx=this.value'))
}
function simpleResult(z){
 let k=z.type,path='quick.a.acts[0]'
 if(k==='go')return destinationChooser(z)
 if(k==='take')return info('با لمس «'+o.name+'»، این شیء از صحنه برداشته می‌شود و در کیف بازیکن قرار می‌گیرد.')
 if(k==='show'||k==='hide')return group(field('شیء',pickList(objects(),z.v,path+'.v=this.value')),field('جلوه',select(effects,z.fx||'fade',path+'.fx=this.value')))
 if(k==='audio'||k==='video')return field('انتخاب فایل',pickList(map(by(k)),z.v,path+'.v=this.value;actionForm()'))+btn('export','بارگذاری فایل',`upload('${k}',id=>{quick.a.acts[0].v=id;actionForm()})`,'soft wide')+(asset(z.v)?`<${k} src="${src(z.v)}" controls style="display:block;width:100%;margin-top:12px;max-height:190px"></${k}>`:'')
 return field(k==='end'?'پیام پایان بازی':'متنی که بازیکن می‌بیند',`<textarea id="quickMsg" placeholder="اینجا بنویسید…" oninput="quick.a.acts[0].v=this.value">${esc(z.v)}</textarea>`)
}
function changeOutcome(k){
 quick.a.acts[0]={type:k,v:'',fx:'pop'}
 actionForm()
}
function actionForm(){
 let {a,kind,i}=quick,z=a.acts[0],need=a.checks[0],isPuzzle=kind==='puzzle'
 const puzzleForm=isPuzzle?
 field('نوع پازل',select(quick.linked?{pin:'رمز عددی',dial:'قفل چرخشی'}:simplePuzzles,a.puzzle,"quick.a.puzzle=this.value;quick.a.answer='';actionForm()"))+
 (answerHelp[a.puzzle]?field(quick.linked?'رمز مشترک نامه و قفل':'پاسخ درست',`<input id="quickAnswer" autocomplete="off" dir="auto" value="${esc(a.answer)}" oninput="quick.a.answer=this.value">`):'')+
 '<p class="fieldHint">'+quickHelp[a.puzzle]+'</p>'+field('راهنما برای بازیکن (اختیاری)',ent(a.hint,'quick.a.hint'))+
 field('بعد از حل پازل',select({msg:'پیام',go:'رفتن به سکانس',show:'نشان دادن شیء',end:'پایان بازی'},z.type,'changeOutcome(this.value)')):''
 let prerequisite=fold(need?'به ابزار نیاز دارد':'شرط اختیاری',field('این شیء باید در کیف باشد',pickList(Object.fromEntries(Object.entries(objects()).filter(([id])=>id!==oid)),need?.v,"quick.a.checks=this.value?[{type:'has',v:this.value}]:[];quick.autoTake=false;actionForm()",'بدون شرط'))+
 (need?field('پیام وقتی ابزار پیدا نشده',ent(a.fail??'','quick.a.fail'))+(canOfferPickup(need.v)?sw('بازیکن بتواند ابزار را بردارد',quick.autoTake,'quick.autoTake=!quick.autoTake;actionForm()'):''):'')+
 sw('فقط یک بار اجرا شود',a.once,'quick.a.once=!quick.a.once;actionForm()'),!!need||!!a.once)
 const existing=i<0&&quick.insert==null&&o.rules.filter(x=>x.trigger==='click').length
 modal((i<0?'افزودن':'ویرایش')+' · '+quickActions[kind][1],
  '<div class="miniSummary">'+itemThumb(o)+'<div class="grow"><b>'+esc(o.name)+'</b><small>'+esc(gestures[o.gesture])+(existing?' · پس از '+fa(existing)+' تعامل قبلی':'')+'</small></div>'+iconBtn('props','expandAction()','ویرایش پیشرفته')+'</div>'+
  (quick.upgrading?info('بازیکن باید پیش از اجرای تعامل موجود، این معما را حل کند.'):quick.insert!=null?info('این تعامل پیش از تغییر سکانس یا پایان بازی اجرا می‌شود.'):'')+
  puzzleForm+(kind==='show'?field('عملیات',select({show:'ظاهر شدن',hide:'پنهان شدن'},z.type,"quick.a.acts[0].type=this.value")):'')+simpleResult(z)+prerequisite+
  '<div role="alert" class="danger" id="quickError"></div>'+bar('commitAction()','ذخیرهٔ تعامل',btn('play','ذخیره و تست','commitAction(true)','soft')+(i>=0?iconBtn('trash','deleteAction('+i+')','حذف تعامل','danger'):'')),550)
}
function expandAction(){
 ri=quick.i;r=copy(quick.a);if(quick.insert!=null)r.insertAt=quick.insert
 if(quick.linked){let variable=p.vars.find(v=>v.id===quick.linked);r.answer='{'+variable.name+'}'}
 if(quick.dest&&r.acts[0].v===quick.dest.id){$('#quickError').textContent='ابتدا تعامل را ذخیره کنید تا مقصد تازه ساخته شود.';return}
 ruleForm()
}
function canOfferPickup(id){
 let v=find(id)
 return v&&!p.inventory.includes(id)&&!v.rules.some(a=>a.acts.some(z=>z.type==='take'&&z.v===id))
}
function commitAction(test=false){
 let {a,i,dest,owner,autoTake}=quick,z=a.acts[0],needed=a.checks[0]
 if(!o||oid!==owner)return
 function error(t){let el=$('#quickError');el.textContent=t;el.scrollIntoView?.({block:'nearest'});return false}
 a.answer=digits(a.answer||'').trim()
 if(quick.linked&&!/^\d+$/.test(a.answer)||!validAnswer(a.puzzle,a.answer))return error('پاسخ با نوع پازل هماهنگ نیست. راهنمای زیر فیلد پاسخ را ببینید.')
 if(z.type==='go'&&dest&&z.v===dest.id){if(!dest.name.trim())return error('برای سکانس تازه یک نام وارد کنید.')}
 else if(!z.v.trim()||listFor(z.type)&&!Object.hasOwn(listFor(z.type),z.v))return error(({go:'سکانس مقصد را انتخاب کنید.',audio:'یک صدا انتخاب یا بارگذاری کنید.',video:'یک ویدیو انتخاب یا بارگذاری کنید.',show:'شیء مورد نظر را انتخاب کنید.',hide:'شیء مورد نظر را انتخاب کنید.'})[z.type]||'لطفاً پیام را بنویسید.')
 if(needed&&!find(needed.v))return error('ابزار مورد نیاز را انتخاب کنید.')
 if(needed&&!a.fail?.trim())a.fail='اول «'+find(needed.v).name+'» را پیدا کن.'
 let newScene=dest&&dest.id===z.v
 viewTab='actions'
 change(()=>{
  if(newScene)p.scenes.push(dest)
  if(needed&&autoTake&&canOfferPickup(needed.v)){
   let v=find(needed.v);v.interactive=true;v.rules.push(rule('take',v.id))
  }
  if(quick.linked){
   let variable=p.vars.find(v=>v.id===quick.linked)
   if(['pin','dial'].includes(a.puzzle)){variable.value=a.answer;a.answer='{'+variable.name+'}'}
   else delete a.linkedAnswer
  }
  o.interactive=true
  if(quick.insert!=null)o.rules.splice(quick.insert,0,copy(a));else o.rules[i===-1?o.rules.length:i]=copy(a)
 })
 if(test){previewEditor(true);return true}
 dlg.close()
 notice(newScene?'سکانس و تعامل ساخته شدند':'تعامل ذخیره شد')
 return true
}

