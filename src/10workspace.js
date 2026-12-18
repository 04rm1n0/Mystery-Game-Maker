
// Workspace components. Only editor preferences live outside the project.
Object.assign(paths,{
 search:'M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 1 1 15 0Zm-2.2 5.3L21 21',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-13-3a3 3 0 1 1 4.5 2.6C12.5 12.2 12 13 12 14m0 3h.01',
 check:'m4 12 5 5L20 6',
 more:'M5 11a1 1 0 1 0 0 2 1 1 0 1 0 0-2m7 0a1 1 0 1 0 0 2 1 1 0 1 0 0-2m7 0a1 1 0 1 0 0 2 1 1 0 1 0 0-2',
 expand:'M3 9V4a1 1 0 0 1 1-1h5m6 0h5a1 1 0 0 1 1 1v5m0 6v5a1 1 0 0 1-1 1h-5m-6 0H4a1 1 0 0 1-1-1v-5',
 focus:'M3 4h18v16H3zM8 4v16m8 0V4',
 edit:'M4 16 16.8 3.2a2 2 0 0 1 2.8 0l1.2 1.2a2 2 0 0 1 0 2.8L8 20l-5 1zM14 6l4 4',
 portal:'M4 21h16M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M6 4l8 3v14m-3-7h.1',
 chat:'M20 15a3 3 0 0 1-3 3H9l-6 4V6a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3zM8 8h8m-8 5h5',
 wand:'m4 21-1-1a1.4 1.4 0 0 1 0-2L15 6l3 3L6 21a1.4 1.4 0 0 1-2 0zm8-12 3 3M5 3v5M2.5 5.5h5M19 14v6m-3-3h6M19 2v3m-1.5-1.5h3',
 map:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15',
 home:'M3 10l9-8 9 8v10H3zM10 20v-6h4v6',
 flag:'M5 22V4m0 0c6-5 9 4 15 0v10c-6 4-9-5-15 0',
 folder:'M2 7V5a1 1 0 0 1 1-1h6l3 3h9a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zm1 3h18',
 save:'M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm2 0v6h9V3m-8 18v-7h8v7',
 warning:'M10 4 2 19a1.5 1.5 0 0 0 1.3 2h17.4c1 0 1.7-1 1.3-2L14 4q-2-3-4 0ZM12 10v4m0 3v.2',
 align:'M12 2v20M3 6h18v4H3zM6 14h12v4H6z',
 chain:'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2m3 6a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
 note:'M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2zM8 3v18m4-13h4m-4 4h3',
 bolt:'M12 2 4 10h5v12h6V10h5z',
 keyboard:'M2 5h20v14H2zM6 9h.2M10 9h.2M14 9h.2M18 9h.2M6 12h.2M10 12h.2M14 12h.2M18 12h.2M9 15h6',
 phone:'M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1ZM11 18h2',
 pin:'M17 7a5 5 0 1 0-10 0c0 3 2 4 2 6h6c0-2 2-3 2-6zM9 16h6m-5 3h4',
 star:'m12 2 2.9 6.3L22 9.2l-5.2 5.1L18 21l-6-3.1L6 21l1.2-6.7L2 9.2l7.1-.9z'
})
const studioMark=`<svg viewBox="0 0 40 42" aria-hidden="true"><defs><linearGradient id="logoTop" x2="0.8" y2="1"><stop stop-color="#cab8ff"/><stop offset="1" stop-color="#9669ff"/></linearGradient></defs><path d="M20 1 38 11 20 21 2 11Z" fill="url(#logoTop)"/><path d="M2 14 18.5 23V41L2 31Z" fill="#7950ed"/><path d="M38 14 21.5 23V41L38 31Z" fill="#ac89ff"/><path d="m12 11 8-4.5 8 4.5-8 4.5Z" fill="#2f2352"/></svg>`
const iconBtn=(icon,act,tip,cls='')=>btn(icon,'',act,cls,tip)
const queryText=t=>digits(t||'').trim().toLowerCase().replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[ًٌٍَُِّْ‌\sـ]/g,'')
const byScene=id=>p.scenes.find(s=>s.id===id)
const oneLine=(s,len=55)=>{let text=String(s??'').replace(/\s+/g,' ');return text.length>len?text.slice(0,len)+'…':text}
const readable=(key,defaultValue='')=>{try{return localStorage.getItem('razui-'+key)??defaultValue}catch{return defaultValue}}
const remember=(key,value)=>{try{localStorage.setItem('razui-'+key,value)}catch{}}
let viewTab='actions',focused=false,filterLayers='',showFilter=false,assetQuery='',assetSearch=false,keepRatio=readable('ratio','1')==='1'
let saveStatus='loading',saveSeq=0,dirty=false,storeReady=false,filterTools='',lastScene='',lastObject='',lastTab='',lastLayerCount=0,showTargets=false,expandedHelp=false
const statuses={loading:['cloud','در حال بارگیری'],pending:['save','در حال ذخیره'],ok:['check','ذخیره شد'],error:['warning','ذخیره نشد'],offline:['warning','بدون ذخیره']}
function statusText(){let [i,t]=statuses[saveStatus];return ic(i)+'<span>'+t+'</span>'}
function setStatus(s){
 saveStatus=s
 const el=document.getElementById('storageState')
 if(el){el.innerHTML=statusText();el.dataset.state=s;el.setAttribute('aria-label',statuses[s][1]+' در مرورگر')}
}
function save(previous){
 dirty=true
 if(!db){setStatus(storeReady?'offline':'pending');return}
 let seq=++saveSeq
 setStatus('pending')
 function fail(){if(seq===saveSeq){setStatus('error');toast('ذخیره نشد. از «خروجی» فایل پروژه را بگیرید.')}}
 let t
 try{
  upgrade(p)
  t=db.transaction('store','readwrite')
  t.oncomplete=()=>{if(seq===saveSeq){dirty=false;setStatus('ok')}}
  t.onabort=fail
  const storage=t.objectStore('store')
  // Only replace the working copy if the previous project is safely archived.
  if(previous)storage.put({...previous,stamp:Date.now()},'project:'+previous.projectId)
  storage.put(p,'p')
 }catch{try{t?.abort()}catch{}fail()}
}
function saveInfo(){
 const saved=saveStatus==='ok'
 modal('ذخیرهٔ پروژه',info(saved?'آخرین تغییرات در همین مرورگر ذخیره شد. برای استفاده روی دستگاه دیگر، یک نسخهٔ آنلاین ثبت کنید یا فایل پروژه را بگیرید.':'وضعیت فعلی · '+statuses[saveStatus][1]+'، برای نگهداری تغییرات، یک فایل پروژه دریافت کنید.')+btn('export','دریافت فایل قابل ویرایش','download(false)','primary wide')+btn('cloud','نسخه‌های آنلاین','cloud()','soft wide')+btn('folder','پروژه‌ها و نسخه‌های محلی','projects()','soft wide')+(!saved?btn('save','تلاش دوباره','dlg.close();connectStore(true)','wide'):''))
}
function connectStore(retry=false){
 let req
 const failed=()=>{storeReady=true;setStatus('offline')}
 try{req=indexedDB.open('raazstudio',1)}catch{return failed()}
 req.onupgradeneeded=()=>req.result.createObjectStore('store')
 req.onerror=req.onblocked=failed
 req.onsuccess=()=>{
  db=req.result;storeReady=true
  db.onversionchange=()=>{db.close();db=undefined;failed()}
  let get=db.transaction('store').objectStore('store').get('p')
  get.onerror=failed
  get.onsuccess=()=>{
   if(!get.result||dirty||retry){
    save(get.result);return
   }
   if(!playing&&!dlg.open){
    p=upgrade(get.result)
    const v=readable('last:'+p.projectId)
    const [sid,id]=v.split('/')
    si=Math.max(0,p.scenes.findIndex(s=>s.id===sid))
    oid=p.scenes[si].objs.find(b=>b.id===id)?.id||p.scenes[si].objs[0]?.id
    render()
   }else{save(get.result);return}
   setStatus('ok')
  }
 }
}
function snapshot(){
 return {data:{...copy({...p,assets:[]}),assets:p.assets.map(a=>({...a}))},sid:sc?.id,oid,viewTab}
}
function snap(){$('#toast').hidden=true;undo.push(snapshot());if(undo.length>40)undo.shift();redo=[]}
function historyStep(a,b){
 if(!a.length)return
 const previous=p
 b.push(snapshot());let step=a.pop()
 p=step.data;si=Math.max(0,p.scenes.findIndex(s=>s.id===step.sid));oid=step.oid;viewTab=step.viewTab
 panel='';filterLayers='';assetQuery='';save(p.projectId!==previous.projectId?previous:null);render();toast(a===undo?'تغییر برگشت':'تغییر دوباره اعمال شد')
}
function notice(text,withUndo=true){
 clearTimeout(timer)
 let el=$('#toast')
 el.innerHTML=ic('check')+'<span>'+esc(text)+'</span>'+(withUndo?btn('undo','برگردان','historyStep(undo,redo)'):'')
 el.hidden=false;timer=setTimeout(()=>el.hidden=true,4700)
}
function scene(i){
 if(!p.scenes[i])return
 si=i;oid=p.scenes[i].objs[0]?.id;zoom=1;px=py=0;panel='';filterLayers='';showFilter=false;viewTab='actions';tool='cursor';render()
}
function pick(id){
 if(!sc?.objs.some(v=>v.id===id)&&!p.scenes[si].objs.some(v=>v.id===id))return
 if(oid!==id)viewTab='actions'
 oid=id;panel=innerWidth<=950?'left':'';render();$('#left').scrollTop=0
}
function rail(which){
 panel=which===panel?'':which;render()
}
function historyBtn(undoing){
 const k=undoing?'undo':'redo',tip=undoing?'واگرد (Ctrl+Z)':'انجام دوباره (Ctrl+Shift+Z)'
 return `<button title="${tip}" aria-label="${tip}" onclick="historyStep(${undoing?'undo,redo':'redo,undo'})" ${(undoing?undo:redo).length?'':'disabled'}>${ic(k)}</button>`
}
function workspaceHeader(){
 return `<header class="editorTop">
 <div class="brand row">${studioMark}<span>رازساز</span></div>${sep}
 <button id="project" title="مدیریت پروژه و ساخت بازی" onclick="window.project()"><b class="clip">${esc(p.name)}</b>${ic('down')}</button>
 <button id="storageState" aria-live="polite" title="وضعیت ذخیره در مرورگر" data-state="${saveStatus}" onclick="saveInfo()">${statusText()}</button>
 ${gap}
 <nav class="workNav" aria-label="بخش‌های استودیو">
 ${btn('design','طراحی','returnToDesign()','chosen')+btn('events','رویدادها','events()')+btn('map','نقشه','worldMap()')+btn('layer','ابزارها','studioHub()')}
 </nav>
 ${gap}
 <div class="row topLinks">${iconBtn('search','searchAll()','جست‌وجو در پروژه (Ctrl+K)')+iconBtn('help','helpCenter()','راهنما و میانبرها','helpTop')+iconBtn('menu','studioHub()','ابزارها','mobile')}
 ${btn('export','<span>خروجی</span>','exportsMenu()','soft exportBtn','خروجی و انتشار')}
 <div class="testControl">${btn('play','<span>پیش‌نمایش</span>','previewEditor()','primary','پیش‌نمایش بازی از ابتدا')+iconBtn('down','previewOptions()','گزینه‌های پیش‌نمایش','primary')}</div>
 </div></header>`
}
function returnToDesign(){panel='';focused=false;tool='cursor';render()}
function sceneTile(s,i){
 const meta=fa(s.objs.length)+' آیتم'
 return `<div class="sceneItem ${i===si?'picked':''}">
 <button class="scenePick" onclick="scene(${i})" aria-current="${si===i}" title="${esc(s.name)}">
 <span class="sceneImg">${s.bg?img(s.bg):ic('image')}${i===0?'<i title="شروع بازی">'+ic('home')+'</i>':''}</span>
 <span class="grow clip"><b class="clip">${esc(s.name)}</b><small>${meta}</small></span></button>
 ${iconBtn('more','editScene('+i+')','ویرایش سکانس '+s.name,'tiny')}</div>`
}
function itemThumb(v,cls=''){
 let s=p.scenes.find(a=>a.objs.includes(v))
 if(v.img)return '<span class="objThumb '+cls+'">'+img(v.img)+'</span>'
 if(s?.bg&&v.w&&v.h)return `<span class="objThumb cropThumb ${cls}"><span style="aspect-ratio:${v.w}/${v.h}"><img draggable="false" alt="" src="${src(s.bg)}" style="width:${192000/v.w}%;height:${108000/v.h}%;left:${-v.x*100/v.w}%;top:${-v.y*100/v.h}%"></span></span>`
 return '<span class="objThumb '+cls+'">'+ic('spot')+'</span>'
}
function layerTile(v){
 return `<div class="layerRow ${o===v?'picked':''}" draggable="true" ondragstart="event.dataTransfer.setData('layer','${v.id}')" ondragover="event.preventDefault()" ondrop="reorder(event,'${v.id}')" data-filter="${esc(v.name)}" data-layer="${v.id}">
 <button class="layerPick grow" title="${esc(v.name)}" aria-pressed="${o===v}" onclick="focusItem('${v.id}')">
 ${itemThumb(v)}<span class="clip">${esc(v.name)}</span></button>
 ${iconBtn(v.locked?'lock':'unlock',`toggleItem('${v.id}','locked')`,(v.locked?'آزاد کردن ':'قفل کردن ')+v.name,'tiny '+(v.locked?'accented':''))}
 ${iconBtn(v.hidden?'off':'eye',`toggleItem('${v.id}','hidden')`,(v.hidden?'نمایش ':'پنهان کردن ')+v.name+' در آغاز بازی','tiny '+(v.hidden?'accented':''))}
 </div>`
}
function toggleItem(id,key){
 const v=find(id)
 if(!v)return
 change(()=>v[key]=!v[key])
 if(key==='hidden')notice(v.hidden?'در شروع بازی پنهان شد':'در شروع بازی دیده می‌شود')
}
function searchBox(value,hint,fn,id){
 return `<div class="searchBox">${ic('search')}<input type="search" autocomplete="off" placeholder="${hint}" aria-label="${hint}" id="${id}" oninput="${fn}" value="${esc(value)}"></div>`
}
function filterList(container,word){
 let count=0
 for(let el of document.querySelectorAll(container+' [data-filter]')){
  el.hidden=!queryText(el.dataset.filter).includes(queryText(word))
  if(!el.hidden)count++
 }
 let empty=$(container+' .noMatch')
 if(empty)empty.hidden=!!count
}
function rightPane(){
 return `<aside id="right" class="rail ${panel==='right'?'open':''}" aria-label="سکانس‌ها و لایه‌ها">
 <section class="scenesSection">
 ${title('scene','سکانس‌ها <span class="count">'+fa(p.scenes.length)+'</span>',plus('editScene(-1)','سکانس جدید')+iconBtn('close',"rail('right')",'بستن','mobile tiny'))}
 <div class="sceneList">${p.scenes.map(sceneTile).join('')}</div>
 </section>
 <section class="layersSection">
 ${title('layer','لایه‌ها <span class="count">'+fa(sc.objs.length)+'</span>',iconBtn('search','layerSearch()','جست‌وجوی لایه','tiny')+iconBtn('props','manageLayers()','ویرایش گروهی','tiny')+plus("library('obj')",'افزودن شیء'))}
 ${showFilter?searchBox(filterLayers,'نام لایه…',"filterLayers=this.value;filterList('#layerList',this.value)",'filterLayers'):''}
 <div id="layerList">
 ${sc.objs.map(layerTile).join('')}
 ${sc.objs.length?'<small class="noMatch" hidden>لایه‌ای با این نام پیدا نشد.</small>':btn('plus','افزودن اولین شیء',"library('obj')",'outline wide')}
 </div>
 <button class="bgLayer" onclick="editScene(si)">${sc.bg?'<span class="objThumb">'+img(sc.bg)+'</span>':ic('image')} پس‌زمینه ${gap+ic('edit')}</button>
 </section>
 <div class="sideEnd">${btn('wand','ساخت سریع معما','startWizard()','fastStart')+iconBtn('help','helpCenter()','راهنما','tiny')}</div>
 </aside>`
}
function layerSearch(){showFilter=!showFilter;filterLayers='';render();if(showFilter)$('#filterLayers').focus()}
function switchTool(k){tool=tool===k?'cursor':k;panel='';render()}
function toolbox(){
 return `<div class="tools" role="toolbar" aria-label="طراحی صحنه">
 ${iconBtn('cursor',"switchTool('cursor')",'انتخاب و جابه‌جایی (V)',tool==='cursor'?'active':'')}
 ${iconBtn('hand',"switchTool('hand')",'حرکت بوم (H)',tool==='hand'?'active':'')}
 ${sep}
 ${btn('spot','<span>ناحیهٔ کلیک</span>',"switchTool('spot')",tool==='spot'?'active':'','روی تصویر برای کلیک بازیکن کادر بکشید (R)')}
 ${iconBtn('grid','grid=!grid;render()','شبکه و چسبیدن به آن (G)',grid?'active':'')}
 ${iconBtn('eye','showTargets=!showTargets;render()','نمایش نقاط تعاملی',showTargets?'active':'')}
 ${gap}
 <div class="row editHistory" dir="ltr">${historyBtn(true)+historyBtn(false)}</div>
 ${sep+iconBtn('focus','focusEditor()','جمع کردن پنل‌ها (F)',focused?'active':'')+iconBtn('expand','fullscreen()','تمام‌صفحه','expandTool')}
 </div>`
}
function focusEditor(){focused=!focused;panel='';render()}
function stageBar(){
 return `<div class="stageBar">
 ${btn('scene','<span class="clip">'+esc(sc.name)+'</span>','editScene(si)','sceneLabel','ویرایش '+sc.name)+iconBtn('props','sceneTools()','نور، صدا و راهنمای این سکانس','tiny')}
 ${gap}
 <div class="zoomBox" dir="ltr">${iconBtn('minus','scaleBoard(-1)','کوچک‌تر')+btn('',fa(Math.round(zoom*100))+'٪','scaleBoard(0)','','بازنشانی بزرگ‌نمایی')+iconBtn('plus','scaleBoard(1)','بزرگ‌تر')+iconBtn('fit','scaleBoard(0)','جا دادن در قاب')}</div>
 ${gap+btn('play','<span>تست سکانس</span>','previewEditor(true)','stageTest','آزمایش از سکانس فعلی')}
 </div>`
}
function gallery(k,replace=false){
 return by(k).map(a=>`<button class="asset" draggable="true" data-filter="${esc(a.name+' '+(a.folder||''))}" ondragstart="event.dataTransfer.setData('text','${a.id}')" onclick="useAsset('${a.id}',${replace})" title="${esc(a.name)}"><div>${['obj','bg'].includes(k)?img(a.id):ic(k==='audio'?'music':'video')}</div><span class="clip">${esc(a.name)}</span></button>`).join('')
}
function changeTab(k){tab=k;assetQuery='';assetSearch=false;render()}
function mediaFoot(){
 let upload=btn('export','<span>بارگذاری</span>','upload(tab)','uploadBtn','بارگذاری فایل')
 return `<footer>
 <div class="row assetBar">
 ${assetSearch?searchBox(assetQuery,'جست‌وجو در '+kinds[tab],"assetQuery=this.value;filterList('.strip',this.value)",'filterAssets'):
 '<div class="row tabs">'+Object.keys(kinds).map((k,i)=>btn(['box','image','music','video'][i],kinds[k],"changeTab('"+k+"')",tab===k?'chosen':'')).join('')+'</div>'}
 ${gap+iconBtn(assetSearch?'close':'search',"assetSearch=!assetSearch;assetQuery='';render();if(assetSearch)$('#filterAssets').focus()",assetSearch?'بستن جست‌وجو':'جست‌وجوی رسانه','tiny')+upload}
 </div>
 <div class="strip strip-${tab}">${gallery(tab)||btn('plus','بارگذاری '+kinds[tab],'upload(tab)','outline wide')}<small hidden class="noMatch">موردی پیدا نشد.</small></div>
 </footer>`
}
function render(){
 if(playing)return
 upgrade(p);sc=p.scenes[si];o=sc.objs.find(a=>a.id===oid)
 let movedScene=lastScene!==sc.id,movedItem=lastObject!==oid
 if(movedScene||movedItem&&sc.objs.length>lastLayerCount){filterLayers='';showFilter=false}
 let scroll=['#right','#left','.strip','.sceneList','#layerList'].map(k=>[$(k)?.scrollTop||0,$(k)?.scrollLeft||0])
 let mobile=innerWidth<=950,hide=focused&&!panel
 if(!mobile)panel=''
 app.innerHTML=workspaceHeader()+`<main class="workspace ${hide?'focusMode':''}">
 ${rightPane()}
 <div class="center">
 ${toolbox()}
 <div class="stage ${tool==='hand'?'pannable':tool==='spot'?'drawing':''}" onpointerdown="pan(event)" ondragover="event.preventDefault()" ondrop="dropAsset(event)" onwheel="canvasWheel(event)">
 <div class="board" style="transform:translate(${px}px,${py}px) scale(${zoom})">${board(sc)}</div>
 ${!sc.bg&&!sc.objs.length?emptyScene():''}
 ${tool==='spot'?'<div class="drawTip">روی تصویر کادر بکشید یا یک بار بزنید. '+btn('close','لغو',"switchTool('spot')")+'</div>':''}
 </div>
 ${stageBar()+mediaFoot()}
 </div>
 <aside id="left" class="rail ${panel==='left'?'open':''}" aria-label="ویژگی‌ها">${inspector()}</aside>
 ${mobile&&panel?'<button class="scrim" aria-label="بستن پنل" onclick="rail(panel)"></button>':''}
 <div class="bottomNav">${btn('layer','صحنه‌ها',"rail('right')")+btn('plus','افزودن',"library('obj')")+btn('wand','ساخت سریع','startWizard()')+btn('props','ویژگی‌ها',"rail('left')")}</div>
 </main>`
 if(filterLayers)filterList('#layerList',filterLayers)
 if(assetQuery)filterList('.strip',assetQuery)
 ;['#right','#left','.strip','.sceneList','#layerList'].forEach((k,i)=>{
  const reset=i===1&&(movedScene||movedItem)||i===2&&lastTab!==tab||i===4&&movedScene
  $(k)?.scrollTo(reset?0:scroll[i][1],reset?0:scroll[i][0])
 })
 if(movedScene)document.querySelector('.sceneList .picked')?.scrollIntoView?.({block:'nearest'})
 if(movedItem)document.querySelector('#layerList .picked')?.scrollIntoView?.({block:'nearest'})
 lastObject=oid;lastScene=sc.id;lastTab=tab;lastLayerCount=sc.objs.length
 if(storeReady)remember('last:'+p.projectId,sc.id+'/'+(oid||''))
}
function emptyScene(){
 return `<div class="emptyStage">${ic('image')}<b>اول یک پس‌زمینه انتخاب کنید</b>
 <div class="row">${btn('image','تصاویر آماده',"library('bg')",'soft')+btn('export','تصویر من',"upload('bg')",'primary')}</div></div>`
}

