const group=(...items)=>'<div class="formgrid">'+items.join('')+'</div>', field=(name,item)=>'<div>'+label(name,item)+'</div>', area=(v,fn)=>'<textarea onchange="'+fn+'">'+esc(v)+'</textarea>', info=t=>'<div class="insight">'+esc(t)+'</div>',box=h=>'<div class="card">'+h+'</div>',fold=(name,h,open=false)=>'<details '+(open?'open':'')+'><summary>'+esc(name)+'</summary>'+h+'</details>', bar=(fn,t='ذخیره',other='')=>'<div class="actions">'+btn('',t,fn,'primary')+other+'</div>',pickList=(list,value,fn,h='انتخاب کنید')=>select({'':h,...list},value||'',fn),ent=(v,path,type)=>input(v,path+'=this.value',type),num=(v,path,min=0,max=10000)=>input(v,path+'=Math.min('+max+',Math.max('+min+',+this.value))','number'),tx=(v,path)=>area(v,path+'=this.value'),chip=t=>'<span class="pill">'+esc(t)+'</span>',cards=rows=>'<div class="hub">'+rows.map(([i,n,t,fn])=>btn(i,'<b>'+esc(n)+'</b><small>'+esc(t)+'</small>',fn)).join('')+'</div>',zero={'':'ندارد'},objects=()=>Object.fromEntries(p.scenes.flatMap(s=>s.objs.map(v=>[v.id,s.name+' / '+v.name]))),mediaMap=()=>map(p.assets.filter(a=>['obj','bg'].includes(a.kind))),varsMap=()=>map(p.vars),ruleId=(v,a)=>v.id+'_'+v.rules.indexOf(a),safeId=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]+$/.test(s)&&!Object.hasOwn(Object.prototype,s)
function upgrade(v){
 v.projectId??=uid();v.vars??=[];v.recipes??=[];v.achievements??=[];v.seed??='';v.theme??={};v.version=2
 for(const s of v.scenes)for(const b of s.objs){b.states??=[];b.frames??=[];b.pages??='';b.gesture??='click';b.shape??='rect';b.special??='';b.childrenOnly??=false}
 return v
}
function cleanImport(v){
 if(!v||!Array.isArray(v.scenes)||!v.scenes.length||!Array.isArray(v.assets)||!v.assets.every(a=>/^(data:(audio|image|video)\/|[\w]+\.webp$)/.test(a.src)))return false
 upgrade(v)
 if(v.parts&&!v.parts.every(b=>safeId(b.id)&&Array.isArray(b.rules)&&Number.isFinite(b.w)&&Number.isFinite(b.h)))return false
 if(!safeId(v.projectId)||![...v.scenes,...v.assets,...v.vars,...v.scenes.flatMap(s=>s.objs)].every(x=>safeId(x.id)))return false
 return v.scenes.every(s=>s.objs.every(b=>b.states.every(a=>safeId(a.id)&&(!a.motion||Object.hasOwn(motions,a.motion)))&&b.rules.every(a=>Object.hasOwn(triggers,a.trigger)&&Object.hasOwn(puzzles,a.puzzle)&&[...(a.other||[]),...a.acts].every(z=>Object.hasOwn(actions,z.type)&&typeof z.v==='string'))))
}
function demo(){
 let v=upgrade(baseDemo());v.projectId='cabin_v2';v.vars=[{id:'calls',name:'تماس‌ها',kind:'number',value:'0'}]
 let [room,wall,forest,cellar]=v.scenes,[frame,phone,watch,win,safe]=room.objs
 forest.fx='snow';cellar.fx='fog';room.hints='به تلفن و تابلوی روی دیوار دقت کن.\nپشت قاب، کلید و یک نامه پیدا می‌کنی.\nرمز روی نامه را با قفل چرخشی ثبت کن.'
 wall.hints='روی کلید و سپس نامه بزن.';cellar.hints='در چوبی را باز کن.'
 const op=(type,v,n)=>({type,v,n,fx:'fade'})
 phone.states=[{id:'ring',name:'در حال زنگ',motion:'swing',speed:1,tag:true},{id:'quiet',name:'تماس تمام شد',motion:'none'}]
 phone.rules.push(rule('timer','ringing',{once:true,trigger:'enter',acts:[op('timer','ringing',8)]}),rule('state','phone',{trigger:'timer',signal:'ringing',acts:[op('state','phone','ring'),op('timer','silence',18),op('ring','phone')]}),rule('state','phone',{trigger:'timer',signal:'silence',acts:[op('state','phone','quiet'),op('stop','phone'),op('note','یک تماس از دست رفته در اتاق مطالعه')]}))
 phone.rules[0].acts.unshift(op('stop','phone'),op('cancel','ringing'),op('cancel','silence'),op('state','phone','quiet'),op('add','calls',1))
 wall.objs[1].rules[0].acts.push(op('note','رمز صندوق اتاق مطالعه ۴۲۷ است.'))
 watch.special='lens';watch.description='برای دیدن جزئیات، از شیشهٔ ساعت استفاده کن.'
 safe.rules[0].acts.unshift(op('award','رمزگشا'));win.special='portal';win.portal='forest';win.shape='oval';win.opacity=32
 Object.assign(forest.objs[0],{tag:true})
 return v
}
function guide(){modal('راهنمای ساخت',[
 ['تعامل با ابزار','روی یک شیء رویداد «افزودن به کیف» بگذارید. روی مقصد، محرک «استفاده از ابزار» را انتخاب و همان شیء را مشخص کنید. هنگام بازی ابزار را انتخاب کنید و روی مقصد بزنید.'],
 ['تلفن زمان‌دار','در ورود به اتاق یک زمان‌سنج با نام تماس بسازید. در رویداد دوم با محرک پایان زمان‌سنج، همین نام را وارد و حالت تلفن را عوض کنید. زنگ و زمان‌سنج حتی در اتاق دیگر فعال‌اند.'],
 ['رمز تصادفی','در استودیو متغیر تصادفی با نام رمز بسازید. در متن نامه و پاسخ پازل از {رمز} استفاده کنید. برای تولید یکسان در اجراهای مختلف، بذر ثابت وارد کنید.'],
 ['حالت‌ها و لایه‌ها','در حالت و رفتار، تصویر، حرکت و وضعیت شیء را تغییر دهید. با شرط وضعیت، عملکرد هر حالت را بسازید. ترتیب لایه‌ها را با کشیدن ردیف آن‌ها عوض کنید. لایه‌های پایین‌تر روی تصویر بالاترند.'],
 ['آزمایش','در پیش‌نمایش، ابزار عیب‌یابی از نوار بالا در دسترس است. برای تست از اتاق فعلی، در استودیو آزمایش سکانس را بزنید.']
 ].map(([t,b])=>fold(t,'<p>'+b+'</p>',true)).join('')+bar('studioHub()','استودیو'),610)}
function projectStore(){return db?.transaction('store','readwrite').objectStore('store')}
function archiveProject(newId=false){
 if(!db)return;let v={...p,stamp:Date.now()};if(newId){v.projectId=uid();v.name+=' · '+new Date().toLocaleString('fa-IR')}
 let q=projectStore().put(v,'project:'+v.projectId);q.onerror=()=>{setStatus('error');toast('نسخه بایگانی نشد. از تاریخچه استفاده کنید.')};return q
}
function loadProject(id){let q=projectStore().get('project:'+id);q.onsuccess=()=>{if(q.result)reset(q.result)}}
function deleteProject(id){if(confirm('این نسخه حذف شود؟')){projectStore().delete('project:'+id);projects()}}
function newTemplate(i){
 let v=demo();v.projectId=uid()
 if(i===1){let [room,wall]=v.scenes;v.name='اتاق فرار';v.vars=[{id:'pass',name:'رمز',kind:'random',value:'100',max:999}];room.objs=room.objs.filter(x=>['safe','frame'].includes(x.id));let a=room.objs[1].rules[0];a.trigger='use';a.signal='key';a.answer='{رمز}';a.puzzle='pin';wall.objs[1].rules=[rule('msg','رمز {رمز}')];v.scenes.splice(2,1);room.hints='کلید را از پشت قاب بردار و از کیف روی صندوق بگذار.'}
 if(i===2){v.name='پروندهٔ گمشده';v.scenes=[{id:'file',name:'کتابخانه',bg:'a10',fx:'fog',objs:[{...object(uid(),'پرونده','a3',710,515,440,385,[rule('end','راز سند را کشف کردی!')]),gesture:'wipe',threshold:70,tag:true}]}];v.cover='a10';v.intro='روی نامه بکش و پوشش آن را پاک کن.'}
 reset(v)
}
let ed
function variables(){ed={vars:copy(p.vars),seed:p.seed};varForm()}
function varForm(){modal('متغیرها',info('نام متغیر را در آکولاد بنویسید، مانند {رمز}. مقدار در پیام، سند و پاسخ پازل جایگزین می‌شود.')+field('بذر تصادفی ثابت (اختیاری)',ent(ed.seed,'ed.seed'))+ed.vars.map((a,i)=>{let z='ed.vars['+i+']';return box(group(field('نام',ent(a.name,z+'.name')),field('نوع',select({number:'عدد',text:'متن',bool:'منطقی',random:'عدد تصادفی'},a.kind,z+'.kind=this.value;varForm()')),field(a.kind==='random'?'کمینه':'مقدار اولیه',a.kind==='bool'?select({0:'خاموش',1:'روشن'},a.value,z+'.value=this.value'):ent(a.value,z+'.value')),a.kind==='random'?field('بیشینه',num(a.max||999,z+'.max')):'')+btn('trash','حذف',`ed.vars.splice(${i},1);varForm()`,'danger'))}).join('')+btn('plus','متغیر جدید',"ed.vars.push({id:uid(),name:'',kind:'number',value:'0',max:999});varForm()",'outline wide')+bar("if(ed.vars.some(v=>!v.name.trim())||new Set(ed.vars.map(v=>v.name)).size!==ed.vars.length)alert('نام یکتا وارد کنید');else {change(()=>Object.assign(p,ed));dlg.close()}"),610)}
function recipes(){ed=copy(p.recipes);recipeForm()}
function recipeForm(){modal('ترکیب ابزارها',info('دو آیتم را پشت سر هم از کیف انتخاب کنید. نتیجه باید یک آبجکت در پروژه باشد. آن را در شروع پنهان کنید.')+btn('bag','کیف اولیه','inventory()','soft wide')+ed.map((a,i)=>box(group(...['a','b','out'].map((k,j)=>field(['اول','دوم','نتیجه'][j],pickList(objects(),a[k],`ed[${i}].${k}=this.value`))))+sw('مصرف دو جزء',a.consume,`ed[${i}].consume=!ed[${i}].consume;recipeForm()`)+btn('trash','حذف',`ed.splice(${i},1);recipeForm()`,'danger'))).join('')+btn('plus','ترکیب تازه','ed.push({consume:true});recipeForm()','outline wide')+bar("if(ed.some(a=>!a.a||!a.b||!a.out||a.a===a.b))alert('سه مورد را کامل کنید');else {change(()=>p.recipes=ed);dlg.close()}"),700)}



