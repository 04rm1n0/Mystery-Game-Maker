
function logicView(){
 let row=(v,i,s)=>{let a=v.rules[i],links=z=>z.map(t=>chip((actions[t.type]||conditions[t.type])+' '+(listFor(t.type)?.[t.v]||t.v).slice(0,36))).join('')
 return `<button class="flow wide" onclick="si=${p.scenes.indexOf(s)};pick('${v.id}');editRule(${i})"><div><b>${esc(v.name)}</b><br><small>${triggers[a.trigger]} ${esc(a.signal&&a.trigger==='use'?find(a.signal)?.name:a.signal)}</small></div><div class="flowMid">${a.checks.length?links(a.checks):'همیشه'} ${a.puzzle!=='none'?chip(puzzles[a.puzzle]):''}</div><div>${links(a.acts)}${a.other?.length?'<div class="danger">در غیر این صورت</div>'+links(a.other):''}</div></button>`}
 modal('نقشهٔ منطق و پازل‌ها','<div class="chips">'+btn('props','متغیرها','variables()','soft')+btn('eye','بررسی','health()','soft')+btn('plus','پازل‌ساز','prefabs()','active')+'</div><input placeholder="جست‌وجوی آبجکت…" oninput="filterRows(this.value)">'+p.scenes.map((s,i)=>fold(s.name,s.objs.map(v=>'<div data-search="'+esc(v.name)+'">'+v.rules.map((a,n)=>row(v,n,s)).join('')+btn('plus','رویداد · '+esc(v.name),`si=${i};pick('${v.id}');editRule(-1)`,'purple')+'</div>').join(''),s===sc)).join('')+bar('studioHub()','استودیو'),860)
}
function filterRows(q){for(let el of dlg.querySelectorAll('[data-search]')){el.style.display=el.dataset.search.includes(q)?'':'none';if(el.closest('details')&&q)el.closest('details').open=true}}
function manageAssets(){
 modal('کتابخانهٔ رسانه','<input placeholder="جست‌وجوی نام، نوع یا پوشه…" oninput="filterRows(this.value)">'+p.assets.map((a,i)=>`<div class="card" data-search="${esc([a.name,a.folder,kinds[a.kind]].join(' '))}"><div class="row">${['bg','obj'].includes(a.kind)?img(a.id,'mini'):ic(a.kind==='audio'?'music':'video')}<b class="grow">${kinds[a.kind]}</b>${btn('plus','استفاده',`useAsset('${a.id}')`,'soft')}</div>${group(field('نام',input(a.name,`change(()=>p.assets[${i}].name=this.value)`)),field('پوشه',input(a.folder,`change(()=>p.assets[${i}].folder=this.value)`)))}</div>`).join('')+bar('studioHub()','بازگشت'),650)
}
function manageLayers(){
 modal('ویرایش دسته‌جمعی لایه‌ها','<p>لایه‌ها را انتخاب کنید و یک تغییر را روی همه اعمال کنید.</p>'+sc.objs.map(v=>'<label class="row"><input type="checkbox" style="width:20px;height:20px" class="multi" value="'+v.id+'" '+(v===o?'checked':'')+'>'+img(v.img,'mini')+esc(v.name)+'</label>').join('')+group(field('عملیات',`<select id="multiOp">${opt({center:'وسط‌چین افقی',line:'هم‌سطح کردن',lock:'قفل',unlock:'آزادسازی',hide:'پنهان در شروع',show:'نمایش در شروع',copy:'کپی به سکانس انتخابی',join:'گروه با والد انتخابی'},'center')}</select>`),field('مقصد کپی',`<select id="dest">${opt(map(p.scenes),sc.id)}</select>`),field('والد گروه',`<select id="leader">${opt({'':'لغو گروه',...map(sc.objs)},oid)}</select>`))+bar('batch()','اعمال'),620)
}
function batch(){
 let items=[...dlg.querySelectorAll('.multi:checked')].map(x=>find(x.value)),k=$('#multiOp').value,parent=$('#leader').value,dest=p.scenes.find(s=>s.id===$('#dest').value);if(!items.length)return
 if(k==='join'&&find(parent)?.parent)return alert('والدی را انتخاب کنید که خودش عضو گروه دیگری نباشد.')
 change(()=>{
 let ids=Object.fromEntries(items.map(b=>[b.id,uid()]))
 for(let v of items){
 if(k==='line')v.y=items[0].y
 if(k==='center')v.x=Math.round(960-v.w/2)
 if(['lock','unlock'].includes(k))v.locked=k==='lock'
 if(['hide','show'].includes(k))v.hidden=k==='hide'
 if(k==='join'&&v.id!==parent)v.parent=parent
 if(k==='copy'){
 let b=copy(v);b.id=ids[v.id];b.parent=ids[v.parent]||'';b.target=ids[v.target]||v.target;b.name+=' · کپی'
 for(let a of b.rules){if(a.trigger==='use')a.signal=ids[a.signal]||a.signal;for(let z of [...a.checks,...a.acts,...a.other||[]])if(ids[z.v])z.v=ids[z.v]}
 dest.objs.push(b)
 }
 }
 });dlg.close()
}
function savedParts(){
 let list=p.parts||[]
 modal('قالب‌های من',info('تنظیمات، تصویر و منطق آبجکت را برای استفادهٔ دوباره در این پروژه ثبت کنید.')+(o?btn('plus','ثبت '+esc(o.name),"change(()=>{p.parts??=[];p.parts.push(copy(o))});savedParts()",'primary wide'):'')+list.map((v,i)=>box('<div class="row">'+img(v.img,'mini')+esc(v.name)+gap+btn('plus','افزودن',`insertPart(${i})`,'soft')+btn('trash','',`change(()=>p.parts.splice(${i},1));savedParts()`,'danger','حذف قالب')+'</div>')).join('')+bar('prefabs()','قالب‌های آماده'))
}
function insertPart(i){let b=copy(p.parts[i]),id=b.id;b.id=uid();b.parent='';for(let a of b.rules)for(let z of [...a.checks,...a.acts,...a.other||[]])if(z.v===id)z.v=b.id;change(()=>{sc.objs.push(b);oid=b.id});dlg.close()}

