Object.assign(puzzles,{switches:'پنل کلیدها',lights:'خاموشی چراغ‌ها',memory:'کارت‌های حافظه',slide:'جورچین کشویی',rotate:'چرخش عقربه‌ها',order:'ترتیب رنگ‌ها',music:'بازپخش ملودی',wire:'اتصال جفت‌ها',balance:'ترازو',frequency:'تنظیم فرکانس',custom:'پنل چندجزئی'})
Object.assign(actions,{state:'تغییر حالت',set:'مقدار متغیر',add:'افزایش یا کاهش',random:'عدد تصادفی',timer:'زمان‌سنج مستقل',cancel:'لغو زمان‌سنج',ring:'شروع زنگ',stop:'توقف زنگ',loop:'تکرار صدا',silence:'قطع صدای تکراری',note:'ثبت سرنخ',award:'دستاورد',openBox:'باز کردن محفظه',closeBox:'بستن محفظه',animate:'اجرای تایم‌لاین',weather:'جلوهٔ محیط',shake:'لرزش صحنه',zoom:'تمرکز روی شیء',resetZoom:'بازنشانی دوربین',jump:'نمایش ناگهانی تصویر',enable:'فعال کردن تعامل',disable:'بستن تعامل',consume:'مصرف ابزار',signal:'فراخوانی رویداد',put:'گذاشتن در محفظه',caption:'پیام کوتاه'})
Object.assign(conditions,{state:'حالت آبجکت',eq:'برابر است',neq:'برابر نیست',gte:'بزرگ‌تر یا برابر',lte:'کوچک‌تر یا برابر',selected:'ابزار انتخاب‌شده',count:'حداقل دفعات تعامل',inside:'در محفظه است',openBox:'محفظه باز است',time:'زمان سپری‌شده از شروع',current:'سکانس فعلی',chance:'احتمال درصدی'})
const triggers={click:'تعامل با آبجکت',use:'استفاده از ابزار',enter:'ورود به سکانس',auto:'برقراری شروط در سکانس (یک بار)',global:'برقراری شروط در کل بازی (یک بار)',timer:'پایان زمان‌سنج',signal:'دریافت فراخوان',every:'تکرار در فاصلهٔ زمانی',start:'آغاز بازی'}
const noArg=['shake','resetZoom'],objOps=['state','selected','count','inside','openBox','closeBox','animate','zoom','enable','disable','consume','put','ring','stop'],varOps=['set','add','eq','neq','gte','lte','random']
const oldChoices=choices
function listFor(k){if(objOps.includes(k))return objects();if(varOps.includes(k))return varsMap();if(k==='current')return map(p.scenes);if(k==='weather')return atmos;if(['loop','silence'].includes(k))return map(by('audio'));if(k==='jump')return mediaMap();return oldChoices(k)}
function rows(k){
 let act=k!=='checks'
 return r[k].map((a,i)=>{let z=`r.${k}[${i}]`,t=a.type,opts=listFor(t),redraw=';ruleForm()',mediaType=['audio','video','inline','loop'].includes(t),second=varOps.includes(t)||['timer','state','count','inside','put'].includes(t)
 let content=noArg.includes(t)?'':field(opts?'انتخاب مورد':({timer:'نام زمان‌سنج',cancel:'نام زمان‌سنج',delay:'مکث به ثانیه',time:'حداقل ثانیه',chance:'درصد',flag:'نام پرچم',unset:'نام پرچم',signal:'نام فراخوان'})[t]||'متن',opts?pickList(opts,a.v,z+'.v=this.value'+(second?redraw:'')):['msg','note','end'].includes(t)?tx(a.v,z+'.v'):ent(a.v,z+'.v'))
 if(second)content=group(content,field(({timer:'مدت (ثانیه)',count:'تعداد',state:'حالت',put:'محفظه',inside:'محفظه',random:'حداکثر'})[t]||'مقدار',t==='state'?select({'':'اصلی',...map(find(a.v)?.states||[])},a.n,z+'.n=this.value'):['inside','put'].includes(t)?pickList(objects(),a.n,z+'.n=this.value'):ent(a.n??'',z+'.n')))
 return box('<div class="row">'+select(act?actions:conditions,t,z+".type=this.value;"+z+".v=noArg.includes(this.value)?'1':'';"+z+".n='';ruleForm()")+(i?btn('layer','',`r.${k}.splice(${i-1},0,r.${k}.splice(${i},1)[0]);ruleForm()`,'','یک ردیف بالاتر'):'')+btn('trash','',`r.${k}.splice(${i},1);ruleForm()`,'danger','حذف')+'</div>'+content+(mediaType?btn('export','بارگذاری',`upload('${['loop','audio'].includes(t)?'audio':'video'}',id=>{${z}.v=id;ruleForm()})`,'soft wide'):'')+(['go','hide','show'].includes(t)?field('انیمیشن',select(effects,a.fx,z+'.fx=this.value')):''))
 }).join('')
}
const answerHelp={pin:'رمز عددی',dial:'رمز چرخشی',pattern:'ترتیب نمادهای ◆ ● ▲ ★ با ارقام ۱ تا ۴',text:'پاسخ',switches:'وضعیت کلیدها با صفر و یک، مثل ۱۰۱۰',rotate:'جهت‌ها، ۰ بالا، ۱ راست، ۲ پایین، ۳ چپ',order:'ترتیب خانه‌های رنگی با ارقام ۱ تا ۶',music:'ملودی با ارقام ۱ تا ۷',balance:'وزن هدف از ۱ تا ۳۱',frequency:'فرکانس ۸۸ تا ۱۰۸',custom:'هر خط یک جزء به شکل نام | پاسخ | بیشینه، مثل اهرم | ۲ | ۴'}
function ruleForm(){
 r.other??=[];let scroll=dlg.open?dlg.scrollTop:0,k=r.trigger,click=['click','use'].includes(k)
 let head=group(field('محرک',select(triggers,k,"r.trigger=this.value;r.signal='';ruleForm()")),k==='use'?field('ابزار',pickList(objects(),r.signal,'r.signal=this.value')):['timer','signal','every'].includes(k)?field(k==='every'?'فاصله به ثانیه':'نام مشترک',ent(r.signal,'r.signal')):'')
 let puzzleUI=click?group(field('پازل پیش از عملیات',select(puzzles,r.puzzle,'r.puzzle=this.value;ruleForm()')),r.puzzle==='none'?'':field('راهنمای پازل',ent(r.hint,'r.hint')))+(answerHelp[r.puzzle]?field(answerHelp[r.puzzle],r.puzzle==='custom'?tx(r.answer,'r.answer'):ent(r.answer,'r.answer')):'')+(r.puzzle!=='none'?group(field('زمان مجاز (۰ آزاد)',num(r.limit||0,'r.limit')),field('تلاش در هر نوبت (۰ آزاد)',num(r.tries||0,'r.tries')))+field('پیام شکست',ent(r.wrong,'r.wrong')):''):''
 function block(key,name){let c=key==='checks';return '<div class="line"><b>'+name+'</b>'+plus(`r.${key}.push({type:'${c?'has':'msg'}',v:'',fx:'fade'});ruleForm()`,name)+'</div>'+rows(key)}
 modal('منطق · '+o.name,head+sw('فقط نخستین اجرای موفق',r.once,'r.once=!r.once;ruleForm()')+puzzleUI+(r.checks.length?select({all:'همه شرط‌ها (و)',any:'حداقل یک شرط (یا)'},r.all?'all':'any',"r.all=this.value==='all'"):'')+block('checks','اگر · شرط‌ها')+block('acts','آنگاه · عملیات به ترتیب')+(r.checks.length?block('other','در غیر این صورت')+field('پیام جایگزین در صورت نبود عملیات',ent(r.fail,'r.fail')):'')+'<div id="error" class="danger"></div>'+bar('saveRule()','ذخیره رویداد',ri>=0?btn('trash','حذف','change(()=>o.rules.splice(ri,1));dlg.close()','danger'):''),620);dlg.scrollTop=scroll
}
function validAnswer(k,x){if(!answerHelp[k])return true;if(!x)return false;if(/\{.+\}/.test(x))return true;let reg={pin:/^\d+$/,dial:/^\d+$/,pattern:/^[1-4]+$/,switches:/^[01]{1,20}$/,rotate:/^[0-3]{1,16}$/,order:/^[1-6]+$/,music:/^[1-7]+$/}
 if(reg[k])return reg[k].test(x);if(k==='balance')return +x>=1&&+x<=31;if(k==='frequency')return +x>=88&&+x<=108&&Number.isInteger(+x);if(k==='custom')return x.split('\n').every(l=>{let [n,a,b]=l.split('|');return n&&+a>=0&&+a<=+b&&+b<101});return true}
function saveRule(){
 r.answer=digits(r.answer||'').trim()
 if(!r.acts.length||[...r.acts,...r.checks,...r.other].some(a=>!String(a.v).trim()||['put','inside','timer','count','random'].includes(a.type)&&!String(a.n??'').trim())||['use','timer','signal','every'].includes(r.trigger)&&!r.signal||r.trigger==='every'&&!(+digits(r.signal)>0)||['use','click'].includes(r.trigger)&&!validAnswer(r.puzzle,r.answer))return $('#error').textContent='محرک، پاسخ، شرط‌ها و مقصد عملیات را کامل کنید.'
 change(()=>{if(r.insertAt!=null){let idx=r.insertAt;delete r.insertAt;o.rules.splice(idx,0,r)}else o.rules[ri<0?o.rules.length:ri]=r;if(['click','use'].includes(r.trigger))o.interactive=true});dlg.close()
}
function health(){
 let errors=[],edges={},reach=new Set([p.scenes[0].id]),timers=new Set,receivers=new Set
 for(let s of p.scenes){edges[s.id]=[];for(let v of s.objs){let report=t=>errors.push([s,v,t])
 if(v.img&&!asset(v.img))report('تصویر یافت نشد')
 if(v.interactive&&!v.rules.length&&!v.special&&v.gesture==='click')report('تعامل بدون عملیات')
 if(v.parent&&!find(v.parent))report('والد حذف شده')
 if(v.portal&&!p.scenes.some(s=>s.id===v.portal))report('نمای داخلی حذف شده')
 for(let a of v.rules){
 if(a.trigger==='timer')receivers.add(a.signal)
 if(a.trigger==='use'&&!find(a.signal))report('ابزار حذف شده')
 if(!validAnswer(a.puzzle,digits(a.answer)))report('پاسخ پازل نامعتبر است')
 for(let z of [...a.checks,...a.acts,...a.other||[]]){
 let m=listFor(z.type);if(m&&!Object.hasOwn(m,z.v))report('مرجع نامعتبر در '+(actions[z.type]||conditions[z.type]))
 if(z.type==='go')edges[s.id].push(z.v)
 if(z.type==='timer')timers.add(z.v)
 if(z.type==='state'&&z.n&&!find(z.v)?.states.some(b=>b.id===z.n))report('حالت حذف شده')
 if(z.type==='has'&&a.all&&a.checks.some(b=>b.type==='missing'&&b.v===z.v))report('شرط متناقض کیف')
 }
 }}}
 for(let id of reach)for(let t of edges[id]||[])reach.add(t)
 for(let s of p.scenes)if(!reach.has(s.id))errors.push([s,null,'مسیر ورودی از شروع پیدا نشد'])
 for(let n of timers)if(!receivers.has(n))errors.push([sc,null,'زمان‌سنج بدون گیرنده · '+n])
 modal('بررسی سلامت بازی',info(fa(errors.length)+' مورد برای بازبینی. مسیرها بدون ارزیابی پاسخ پازل و شرط بررسی می‌شوند.')+errors.map(([s,v,t])=>btn('eye',esc(s.name+' / '+(v?.name||'')+' · '+t),`dlg.close();scene(${p.scenes.indexOf(s)});${v?"pick('"+v.id+"')":''}`,'soft wide')).join('')+bar('studioHub()','استودیو'),630)
}



