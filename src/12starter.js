
// Build a working clue and lock as one edit. Nothing is written before the last step.
const starterTypes={
 pin:['lock','نامه و رمز','رمز را در نامه بخوان و وارد کن.'],
 dial:['rotate','قفل چرخشی','رقم‌ها را با چرخاندن صفحه ثبت کن.'],
 key:['bag','کلید گمشده','کلید را بردار و قفل را باز کن.']
}
let starter
function startWizard(scope='new'){
 const sample=baseDemo()
 starter={step:0,scope,kind:'pin',name:'راز صندوق',answer:'۴۲۷',message:'قفل باز شد. معما را حل کردی!',bg:sc.bg||sample.cover,tag:true,go:'',end:true,bonus:null}
 wizardForm()
}
function wizardArt(){
 let defaults=baseDemo().assets.filter(a=>a.kind==='bg')
 return [...(starter.bonus?[starter.bonus]:[]),...by('bg'),...defaults.filter(b=>!asset(b.id))]
}
function wizardForm(){
 let w=starter,i=w.step
 const steps=['محل ساخت','نوع معما','نتیجه']
 let h='<div class="steps">'+steps.map((x,j)=>`<button class="${i===j?'stepNow':''}" ${j>i?'disabled':''} onclick="wizardStep(${j})"><i>${j<i?ic('check'):fa(j+1)}</i>${x}</button>`).join('')+'</div>'
 if(i===0){
  h+='<div class="seg">'+btn('','یک بازی تازه',"starter.scope='new';starter.go='';starter.end=true;wizardForm()",w.scope==='new'?'isTab':'')+btn('','همین سکانس',"starter.scope='here';starter.go='';starter.end=false;wizardForm()",w.scope==='here'?'isTab':'')+'</div>'
  if(w.scope==='new'){
   h+=field('نام بازی',`<input value="${esc(w.name)}" maxlength="80" oninput="starter.name=this.value">`)+
   '<div class="line"><b>پس‌زمینه</b>'+btn('export','تصویر خودم','wizardUpload()','soft')+'</div><div class="places">'+
   wizardArt().map(a=>`<button class="placeCard ${w.bg===a.id?'isChosen':''}" onclick="starter.bg='${a.id}';wizardForm()"><img src="${esc(a.src)}" alt=""><b class="clip">${esc(a.name)}</b>${w.bg===a.id?ic('check'):''}</button>`).join('')+
   '</div><p class="fieldHint">بازی فعلی در بخش «پروژه‌ها» همین مرورگر می‌ماند.</p>'
  }else h+='<p>سرنخ و قفل به «'+esc(sc.name)+'» اضافه می‌شوند. پس از ساخت می‌توانید آن‌ها را روی تصویر جابه‌جا کنید.</p>'
 }else if(i===1){
  h+='<div class="wizardKinds">'+Object.entries(starterTypes).map(([k,[icon,name,desc]])=>`<button class="${w.kind===k?'isChosen':''}" onclick="starter.kind='${k}';wizardForm()">${ic(icon)}<b>${name}</b><small>${desc}</small></button>`).join('')+'</div>'
  if(w.kind!=='key')h+=field('رمز مشترک نامه و قفل',`<div class="row"><input id="starterAnswer" maxlength="10" inputmode="numeric" dir="ltr" value="${esc(w.answer)}" oninput="starter.answer=this.value">${btn('rotate','رمز تازه',"starter.answer=fa(Math.floor(Math.random()*900+100));wizardForm()",'soft')}</div>`)+'<p class="fieldHint">هر وقت رمز قفل را تغییر دهید، متن نامه هم به‌روز می‌شود.</p>'
  h+=sw('نام سرنخ و قفل در بازی دیده شود',w.tag,'starter.tag=!starter.tag;wizardForm()')
 }else{
  let bg=w.scope==='here'?asset(sc.bg):wizardArt().find(a=>a.id===w.bg)
  let a=baseDemo().assets
  h+=`<div class="wizardPreview">${bg?'<img class="back" src="'+esc(bg.src)+'" alt="">':''}
    <img alt="" class="exampleClue" src="${a[w.kind==='key'?2:3].src}"><img alt="" class="exampleLock" src="${a[5].src}">
   </div><p class="fieldHint">جای اولیهٔ اشیا روی صحنه · ${starterTypes[w.kind][1]}</p>`
  let choices={msg:'نمایش پیام و ادامه',end:'نمایش پیام و پایان بازی'}
  if(w.scope==='here'&&p.scenes.length>1)choices.go='ورود به یک سکانس دیگر'
  h+=field('وقتی قفل باز شد',select(choices,w.go?'go':w.end?'end':'msg',"starter.go=this.value==='go'?p.scenes.find(s=>s!==sc).id:'';starter.end=this.value==='end';wizardForm()"))
  h+=w.go?field('سکانس مقصد',select(map(p.scenes.filter(s=>s!==sc)),w.go,'starter.go=this.value')):field('متن پیام',tx(w.message,'starter.message'))
 }
 h+='<div class="danger" id="wizardError" role="alert"></div>'+bar(i===2?'buildStarter()':'wizardStep('+(i+1)+')',i===2?'ساخت و ویرایش':'ادامه',(i===2?btn('play','ساخت و اجرا','buildStarter(true)','soft'):'')+(i?btn('','قبلی','wizardStep('+(i-1)+')'):''))
 modal('ساخت سریع معما',h,620)
}
function wizardStep(i){
 if(i>starter.step){
  if(!starter.name.trim()&&starter.scope==='new')return $('#wizardError').textContent='نام بازی را بنویسید.'
  if(starter.step===1&&starter.kind!=='key'&&!/^\d{1,10}$/.test(digits(starter.answer.trim())))return $('#wizardError').textContent='فقط یک تا ده رقم وارد کنید.'
 }
 starter.step=i;wizardForm()
}
function wizardUpload(){
 let file=document.createElement('input');file.type='file';file.accept='image/*'
 let owner=starter;file.onchange=async()=>{let f=file.files[0];if(!f)return
  try{
   let a=await readAssetFile(f,'bg')
   if(owner!==starter||!dlg.open)return
   starter.bonus=a;starter.bg=a.id;wizardForm()
  }catch(e){$('#wizardError').textContent=e.message}
 }
 file.click()
}
function starterPair(project,s,w){
 let key=w.kind==='key',lib=baseDemo().assets
 function ensureImage(a){
  let existing=project.assets.find(x=>x.src===a.src)
  if(existing)return existing.id
  let n={...a,id:project.assets.some(x=>x.id===a.id)?uid():a.id}
  project.assets.push(n);return n.id
 }
 let clue=object(uid(),key?'کلید':'نامه',ensureImage(lib[key?2:3]),365,545,265,265)
 let lock=object(uid(),'قفل',ensureImage(lib[5]),1218,455,300,300)
 clue.tag=lock.tag=w.tag
 const result=rule(w.go?'go':w.end?'end':'msg',w.go||w.message.trim())
 if(key){
  clue.rules=[rule('take',clue.id)]
  result.checks=[{type:'has',v:clue.id}]
  result.fail='ابتدا کلید را پیدا کن و بردار.'
 }else{
  let name='رمز قفل',n=1
  while(project.vars.some(v=>v.name===name))name='رمز قفل '+fa(++n)
  let variable={id:uid(),name,kind:'text',value:digits(w.answer.trim())}
  project.vars.push(variable)
  clue.rules=[rule('msg','رمز قفل را به خاطر بسپار.‌\n{'+name+'}')]
  Object.assign(result,{puzzle:w.kind,answer:'{'+name+'}',hint:'رمز داخل نامه را وارد کن.',linkedAnswer:variable.id})
 }
 lock.rules=[result]
 s.objs.push(clue,lock)
 if(!s.hints)s.hints=key?'دنبال یک کلید بگرد.\nبعد از برداشتن کلید روی قفل بزن.':'نامه را پیدا کن.\nرمز روی نامه را در قفل وارد کن.'
 return lock
}
function buildStarter(test=false){
 let w=starter
 if(!w.go&&!w.message.trim())return $('#wizardError').textContent='یک پیام برای پایان معما بنویسید.'
 let lock
 if(w.scope==='new'){
  let bg=wizardArt().find(a=>a.id===w.bg)
  if(!bg)return
  let next=baseDemo()
  let s={id:uid(),name:'اتاق معما',bg:bg.id,objs:[]}
  if(!next.assets.some(a=>a.id===bg.id&&a.src===bg.src)){s.bg=uid();next.assets.push({...bg,id:s.bg})}
  next.name=w.name.trim();next.cover=s.bg;next.intro=starterTypes[w.kind][2];next.scenes=[s];upgrade(next)
  lock=starterPair(next,s,w)
  if(!reset(next))return
 }else{
  change(()=>{lock=starterPair(p,sc,w)})
 }
 dlg.close();viewTab='actions';oid=lock.id;panel='';render()
 if(test)previewEditor(true);else notice('سرنخ و قفل آماده‌اند. برای بازی «تست سکانس» را بزنید.')
}
function sceneCardList(list,selected,fn){
 return '<div class="places">'+list.map(a=>`<button class="placeCard ${selected===a.id?'isChosen':''}" onclick="${fn}('${a.id}')">${img(a.id)}<b class="clip">${esc(a.name)}</b>${selected===a.id?ic('check'):''}</button>`).join('')+'</div>'
}
function editScene(i){
 draft=i<0?{id:uid(),name:'سکانس '+fa(p.scenes.length+1),bg:'',objs:[]}:copy(p.scenes[i])
 draftEditing=i;sceneForm(i)
}
let draftEditing
function chooseSceneArt(id){draft.bg=id===draft.bg?'':id;sceneForm(draftEditing)}
function sceneForm(i){
 modal(i<0?'سکانس جدید':'تنظیمات سکانس',
  field('نام سکانس',`<input maxlength="90" value="${esc(draft.name)}" oninput="draft.name=this.value" id="sceneName">`)+
  '<div class="line"><b>تصویر پس‌زمینه</b>'+btn('export','تصویر خودم',`upload('bg',id=>{draft.bg=id;sceneForm(${i})})`,'soft')+'</div>'+
  sceneCardList(by('bg'),draft.bg,'chooseSceneArt')+'<p class="fieldHint">'+(draft.bg?'برای حذف پس‌زمینه، دوباره روی تصویر انتخابی بزنید.':'فعلاً پس‌زمینه‌ای انتخاب نشده است.')+'</p>'+
  (i>=0?'<div class="chips">'+btn('copy','تکثیر سکانس','cloneScene('+i+')','soft')+(i>0?btn('home','شروع بازی از اینجا','saveScene('+i+',true)','soft'):'')+(p.scenes.length>1?btn('trash','حذف','removeScene('+i+')','danger'):'')+'</div>':'')+
  '<div class="danger" role="alert" id="sceneError"></div>'+bar('saveScene('+i+')',i<0?'ساخت سکانس':'ذخیره',btn('','انصراف','dlg.close()','soft')),560)
}
function saveScene(i,first){
 draft.name=draft.name.trim()
 if(!draft.name)return $('#sceneError').textContent='نام سکانس را وارد کنید.'
 dlg.close();snap()
 if(i<0)i=p.scenes.length
 p.scenes[i]=draft
 if(first){p.scenes.unshift(...p.scenes.splice(i,1));i=0}
 scene(i);save();notice('سکانس ذخیره شد')
}
function cloneScene(i){
 let s=copy(draft),ids=new Map([[s.id,uid()],...s.objs.map(v=>[v.id,uid()])])
 s.id=ids.get(s.id);s.name+=' · کپی'
 for(let v of s.objs){
  v.id=ids.get(v.id)
  for(let k of ['parent','target','portal','reveal','conceal'])if(ids.has(v[k]))v[k]=ids.get(v[k])
  for(let a of v.rules){
   if(a.trigger==='use'&&ids.has(a.signal))a.signal=ids.get(a.signal)
   for(let z of [...a.checks,...a.acts,...a.other||[]]){
    if(listFor(z.type)&&ids.has(z.v))z.v=ids.get(z.v)
    if(['put','inside'].includes(z.type)&&ids.has(z.n))z.n=ids.get(z.n)
   }
  }
 }
 snap();p.scenes.splice(i+1,0,s);scene(i+1);save();dlg.close();notice('سکانس تکثیر شد')
}
function removeScene(i){
 let sceneToRemove=p.scenes[i]
 let links=all().filter(v=>!sceneToRemove.objs.includes(v)&&v.rules.some(a=>[...a.acts,...a.other||[]].some(z=>z.type==='go'&&z.v===sceneToRemove.id)))
 modal('حذف سکانس',info('سکانس «'+sceneToRemove.name+'» و '+fa(sceneToRemove.objs.length)+' آیتم آن حذف می‌شوند.'+(links.length?' '+fa(links.length)+' مسیر به این سکانس نیاز دارند. اگر حذف کنید، مقصد آن‌ها را تغییر دهید.':''))+bar('doRemoveScene('+i+')','حذف سکانس',btn('','انصراف','editScene('+i+')','soft')))
}
function doRemoveScene(i){
 if(p.scenes.length===1)return
 snap();let s=p.scenes.splice(i,1)[0];p.inventory=p.inventory.filter(id=>!s.objs.some(b=>b.id===id))
 let next=p.scenes.indexOf(sc);scene(next<0?Math.max(0,i-1):next);save();dlg.close();notice('سکانس حذف شد')
}

