
function toolCatalog(){
 return [
 ['شروع و پروژه',[
 ['wand','ساخت سریع معما','نامه، رمز و کلید','startWizard()'],
 ['folder','پروژه‌ها و قالب‌ها','باز کردن، بازی تازه و نسخه‌ها','projects()'],
 ['menu','منوی بازی','رنگ، متن و موسیقی','settings()'],
 ['export','خروجی و انتشار','فایل بازی و پیوند آنلاین','exportsMenu()']]],
 ['ساخت بازی',[
 ['map','نقشهٔ سکانس‌ها','مسیرهای بین اتاق‌ها','worldMap()'],
 ['scene','محیط و راهنمای سکانس','نور، آب‌وهوا و صدا','sceneTools()'],
 ['events','رویدادها','تعامل‌ها، شرط‌ها و پازل‌ها','events()'],
 ['bag','کیف و ترکیب ابزارها','آیتم‌های اولیه و ساخت ابزار','recipes()'],
 ['box','اشیای آماده','ابزار، شخصیت و دستگاه‌ها','prefabs()'],
 ['lock','پازل چندبخشی','اهرم، کلید و شمارنده','customTask()'],
 ['image','کتابخانهٔ رسانه','فایل‌ها و پوشه‌ها','manageAssets()'],
 ['copy','قالب‌های من','استفادهٔ دوباره از اشیا','savedParts()']]],
 ['تست و امکانات بیشتر',[
 ['play','تست سکانس','شروع از «'+sc.name+'»','previewEditor(true)'],
 ['eye','بررسی سلامت','یافتن اتصال‌های ناقص','health()'],
 ['props','متغیرها','عدد، متن و مقدار تصادفی','variables()'],
 ['cloud','نسخه‌های آنلاین','ذخیرهٔ نسخه و پیوند بازی','cloud()'],
 ['grid','آمار بازی','کلیک‌ها در این مرورگر','statsScreen()'],
 ['help','راهنمای کار','تمرین و میانبرها','helpCenter()']]]
 ]
}
function studioHub(){
 modal('ابزارهای رازساز',searchBox('','جست‌وجوی ابزار، سکانس یا شیء…','paintFinder(this.value)','toolFilter')+
 '<div id="catalog">'+toolCatalog().map(([name,items])=>'<h3>'+name+'</h3>'+cards(items)).join('')+'</div><div id="finderResults"></div>',850)
}
function entries(){
 let items=toolCatalog().flatMap(([cat,list])=>list)
 items.push(['plus','سکانس جدید','اضافه کردن صحنه و پس‌زمینه','editScene(-1)'],['bag','کیف اولیه','ابزارهایی که بازیکن از ابتدا دارد','inventory()'],['spot','ناحیهٔ کلیک','روی تصویر کادر بکشید',"dlg.close();tool='spot';panel='';render()"])
 for(let [i,s] of p.scenes.entries()){
  items.push(['scene',s.name,'سکانس · '+fa(s.objs.length)+' آیتم',`dlg.close();scene(${i})`,s.bg])
  for(let b of s.objs)items.push(['box',b.name,'شیء · '+s.name,`dlg.close();scene(${i});focusItem('${b.id}')`,b.img])
 }
 for(let a of p.assets)items.push(['image',a.name,kinds[a.kind]+' · انتخاب از کتابخانه',`dlg.close();revealAsset('${a.id}')`,['obj','bg'].includes(a.kind)?a.id:''])
 return items
}
function revealAsset(id){
 let a=asset(id);if(!a)return
 focused=false;panel='';tab=a.kind;assetSearch=true;assetQuery=a.name;render()
}
function searchAll(){
 modal('جست‌وجو در پروژه',searchBox('','نام یک ابزار، شیء، سکانس یا فایل…','paintFinder(this.value)','searchEverything')+
 '<div id="finderResults"></div><small>با کلیدهای بالا و پایین انتخاب کنید و Enter را بزنید.</small>',570)
 paintFinder('')
 let input=document.getElementById('searchEverything')
 if(input){
  input.focus()
  input.onkeydown=e=>{
   let items=[...document.querySelectorAll('#finderResults button')]
   if(!items.length||!['ArrowDown','ArrowUp','Enter'].includes(e.key))return
   e.preventDefault()
   let i=items.findIndex(b=>b.classList.contains('current'))
   if(e.key==='Enter'){items[Math.max(i,0)].click();return}
   let j=(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length
   items.forEach((b,n)=>b.classList.toggle('current',j===n));items[j].scrollIntoView({block:'nearest'})
  }
 }
}
function paintFinder(s){
 let full=document.getElementById('catalog'),q=queryText(s)
 if(full)full.hidden=!!q
 if(full&&!q){$('#finderResults').innerHTML='';return}
 let list=entries().filter(([,n,t])=>queryText(n+t).includes(q))
 if(!q)list=list.slice(0,7)
 $('#finderResults').innerHTML=list.map(([k,n,t,fn,id],i)=>`<button class="result ${!i?'current':''}" onclick="${fn}">${id?img(id,'mini'):ic(k)}<span class="clip grow">${esc(n)}</span><small class="clip">${esc(t)}</small></button>`).join('')||'<p>چیزی پیدا نشد. بخشی از نام را بنویسید.</p>'
}
function project(){
 modal('پروژهٔ من',field('نام بازی',input(p.name,"change(()=>p.name=this.value.trim()||p.name)"))+
 cards([['wand','ساخت سریع معما','سه مرحله تا اجرا','startWizard()'],['folder','پروژه‌ها و قالب‌ها','ساخت، باز کردن و نسخه‌ها','projects()'],['menu','منوی بازی','متن، ظاهر و موسیقی','settings()'],['bag','کیف بازیکن','آیتم‌های ابتدای بازی','inventory()']])+
 btn('export','ذخیرهٔ فایل پروژه','download(false)','soft wide')+btn('folder','باز کردن فایل پروژه',"upload('json')",'soft wide')+btn('cloud','نسخه‌های آنلاین','cloud()','wide')+
 '<p class="fieldHint">ذخیرهٔ خودکار در همین مرورگر است. برای انتقال پروژه به دستگاه دیگر، فایل پروژه را بگیرید.</p>',540)
}
function projects(){
 const templates=[['پروژهٔ خالی','شروع از صفر','fresh()',''],['راز کلبه','تلفن زمان‌دار و گاوصندوق','newTemplate(0)','room.webp'],['اتاق فرار','کلید و رمز متغیر','newTemplate(1)','s2.webp'],['پروندهٔ گمشده','پاک کردن تصویر','newTemplate(2)','s3.webp']]
 modal('پروژه‌ها و قالب‌ها',
 '<div class="row archiveBar"><b class="grow clip">'+esc(p.name)+'</b>'+btn('copy','ثبت کپی','saveBackup()','soft')+btn('folder','فایل پروژه',"upload('json')",'soft')+'</div>'+
 '<h3>بازی جدید</h3><div class="templates">'+templates.map(([name,t,fn,art])=>`<button class="template" onclick="${fn}"><div>${art?'<img alt="" src="'+art+'">':ic('plus')}</div><b>${name}</b><small>${t}</small></button>`).join('')+'</div>'+
 '<p class="fieldHint">پروژهٔ فعلی هنگام جابه‌جایی، در همین مرورگر بایگانی می‌شود.</p><h3>نسخه‌های محلی</h3><div id="archives"><small>هنوز نسخهٔ دیگری وجود ندارد.</small></div>'+bar('cloud()','نسخه‌های آنلاین',btn('help','راهنما','helpCenter()','soft')),690)
 if(!db){$('#archives').textContent='ذخیرهٔ محلی فعلاً در دسترس نیست.';return}
 const q=projectStore().openCursor(IDBKeyRange.bound('project:','project:\uffff')),target=$('#archives'),list=[]
 q.onsuccess=()=>{
  if(target!==$('#archives'))return
  const c=q.result
  if(!c){
   if(list.length)target.innerHTML=list.sort((a,b)=>b.stamp-a.stamp).map(d=>box('<div class="row"><span class="grow clip">'+esc(d.name)+'<br><small>'+new Date(d.stamp).toLocaleString('fa-IR')+'</small></span>'+btn('','باز کردن',`loadProject('${d.id}')`,'soft')+iconBtn('trash',`deleteProject('${d.id}')`,'حذف نسخه','danger')+'</div>')).join('')
   return
  }
  let d=c.value
  if(d.projectId!==p.projectId)list.push({stamp:d.stamp,name:d.name,id:d.projectId})
  c.continue()
 }
}
function saveBackup(){let q=archiveProject(true);if(!q)return toastError('بایگانی در دسترس نیست. از فایل پروژه پشتیبان بگیرید.');q.onsuccess=()=>{projects()}}
function reset(v){
 if((!db||saveStatus==='error')&&!confirm('ذخیرهٔ محلی در دسترس نیست. اگر فایل پشتیبان نگرفته‌اید، انصراف را بزنید. پروژهٔ دیگری باز شود؟'))return false
 if(v.projectId===p.projectId)v.projectId=uid()
 const previous=p
 snap();p=upgrade(v);dlg.close();filterLayers=assetQuery='';focused=false;viewTab='actions';tool='cursor';tab='obj';scene(0);save(previous);return true
}
function fresh(){
 let v=baseDemo();v.name='بازی من';v.intro='';v.cover='';v.scenes=[{id:uid(),name:'سکانس اول',objs:[],bg:''}]
 if(reset(v))editScene(0)
}
function helpfulSteps(){
 const tasks=[
  [p.scenes.some(s=>s.bg),'پس‌زمینه را انتخاب کنید','editScene(si)'],
  [all().length>0,'یک شیء یا ناحیهٔ کلیک اضافه کنید',"library('obj')"],
  [all().some(b=>b.interactive&&b.rules.some(r=>['click','use'].includes(r.trigger))),'برای شیء تعامل بسازید',"if(o)allActions();else if(all()[0]){dlg.close();scene(p.scenes.findIndex(s=>s.objs.length));allActions()}else library('obj')"],
  [readable('tested:'+p.projectId)==='1','بازی را از ابتدا امتحان کنید','previewEditor()']
 ]
 return '<div class="checklist">'+tasks.map(([done,t,fn])=>`<button onclick="${fn}"><i class="${done?'complete':''}">${done?ic('check'):''}</i><span class="grow">${t}</span>${ic(done?'edit':'plus')}</button>`).join('')+'</div>'
}
function helpCenter(){
 modal('راهنما و میانبرها',
 btn('wand','همراه راهنما یک معما بسازید','startWizard()','primary wide')+
 '<h3>گام‌های این پروژه</h3>'+helpfulSteps()+
 fold('ویرایش روی تصویر','<p>شیء را از نوار پایین روی تصویر بکشید یا روی آن بزنید. با کشیدن گوشه‌ها اندازه را عوض کنید. برای حرکت مستقل عرض و ارتفاع، Shift را نگه دارید.</p><p>برای قابل کلیک کردن بخشی از عکس، «ناحیهٔ کلیک» را بزنید و روی آن قسمت کادر بکشید. در موبایل، «ویژگی‌ها» تنظیمات شیء انتخابی را باز می‌کند.</p>')+
 fold('کلیدهای میانبر',[
 ['Ctrl + K','جست‌وجو'],['Ctrl + Z','واگرد'],['Ctrl + Shift + Z','انجام دوباره'],['Ctrl + D','تکثیر شیء'],['Ctrl + S','ذخیره در این مرورگر'],['Ctrl + Enter','تست سکانس'],['V / H','انتخاب یا جابه‌جایی بوم'],['R','کشیدن ناحیهٔ کلیک'],['G','خطوط شبکه'],['F','حالت تمرکز'],['Esc','بستن پنل یا پایان تست'],['Ctrl + Scroll','بزرگ‌نمایی']].map(([key,t])=>'<div class="line">'+t+'<kbd dir="ltr">'+key+'</kbd></div>').join(''))+
 btn('note','آموزش رویدادها و ابزارها','guide()','soft wide')+btn('eye','بررسی سلامت بازی','health()','wide'),550)
}
function previewEditor(here=false){
 remember('tested:'+p.projectId,'1')
 $('#toast').hidden=true
 if(here)playHere();else play()
}
function previewOptions(){
 modal('اجرای آزمایشی',optionRow('play','از ابتدای بازی',p.scenes[0].name,'previewEditor()')+optionRow('scene','از سکانس فعلی',sc.name,'previewEditor(true)')+optionRow('menu','از منوی بازی','شروع یا ادامهٔ بازی','play(true)')+optionRow('eye','بررسی سلامت','پیدا کردن لینک‌ها و شرط‌های ناقص','health()'))
}
function optionRow(icon,t,meta,fn){
 return `<button class="optionRow" onclick="${fn}">${ic(icon)}<span class="grow"><b>${esc(t)}</b><small>${esc(meta)}</small></span></button>`
}
function exportsMenu(){
 modal('خروجی و انتشار',
 optionRow('play','دریافت بازی وب','فایل HTML شامل رسانه‌ها، برای اجرا در مرورگر یا وب‌سایت','download(true)')+
 optionRow('folder','دریافت فایل پروژه','فایل JSON برای ویرایش دوباره و پشتیبان‌گیری','download(false)')+
 optionRow('cloud','ذخیره و پیوند آنلاین','پیوند مخصوص افرادی که به سایت دسترسی دارند','cloud()')+
 '<div class="line">'+btn('eye','بررسی سلامت','health()','soft')+btn('play','تست از منوی بازی','play(true)','purple')+'</div>',510)
}
function editorKeys(e){
 if(dlg.open||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable)return
 if(playing){
  if(e.key==='Escape'){e.preventDefault();if(lensMode)lens(lensMode);else if(!standalone)exitGame();else if(!g.finished)pauseGame()}
  return
 }
 if(dragging)return
 let mod=e.ctrlKey||e.metaKey
 if(mod){
  let action=({KeyK:searchAll,KeyD:()=>{if(o)duplicate()},KeyZ:()=>e.shiftKey?historyStep(redo,undo):historyStep(undo,redo),KeyY:()=>historyStep(redo,undo),KeyS:()=>{save();if(!db)saveInfo()},Enter:()=>previewEditor(true)})[e.code]
  if(action){e.preventDefault();action()}return
 }
 if(e.altKey)return
 if(o&&e.key==='Delete')del()
 if(o&&e.key.startsWith('Arrow')&&!o.locked){
  e.preventDefault();let axis=['ArrowLeft','ArrowRight'].includes(e.key)?'x':'y'
  prop(axis,o[axis]+(['ArrowUp','ArrowLeft'].includes(e.key)?-1:1)*(e.shiftKey?10:1))
 }
 if(e.key==='Escape'){tool='cursor';if(panel)panel='';else focused=false;render();return}
 if(e.repeat)return
 if(e.code==='KeyF')focusEditor()
 if(e.code==='KeyV')switchTool('cursor')
 if(e.code==='KeyH')switchTool('hand')
 if(e.code==='KeyR')switchTool('spot')
 if(e.code==='KeyG'){grid=!grid;render()}
 if(e.key==='?')helpCenter()
}

