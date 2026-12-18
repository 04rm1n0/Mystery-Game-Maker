
// Pointer interactions share scene coordinates at all zoom levels.
let dragging=false
function focusItem(id){
 pick(id)
 let v=find(id)
 if(!v)return
 let b=$('.stage .board'),z=$('.stage')
 if(!b?.getBoundingClientRect)return
 let r=b.getBoundingClientRect(),q=z.getBoundingClientRect()
 let x=r.left+(v.x+v.w/2)*r.width/1920,y=r.top+(v.y+v.h/2)*r.height/1080
 if(x<q.left+16||x>q.right-16||y<q.top+16||y>q.bottom-16){px+=q.left+q.width/2-x;py+=q.top+q.height/2-y;transformStage()}
}
function transformStage(){
 const board=$('.stage .board');if(!board)return
 board.style.transform='translate('+px+'px,'+py+'px) scale('+zoom+')'
 const text=$('.zoomBox button:nth-child(2)');if(text)text.textContent=fa(Math.round(100*zoom))+'٪'
}
function scaleBoard(d,x,y){
 let prev=zoom
 zoom=d?clamp(zoom*100+d*10,30,400)/100:1
 if(!d)px=py=0
 else if(x!=null){
  let r=$('.stage .board').getBoundingClientRect()
  px+=(x-r.left-r.width/2)*(1-zoom/prev)
  py+=(y-r.top-r.height/2)*(1-zoom/prev)
 }
 transformStage()
}
function canvasWheel(e){if(!e.ctrlKey&&!e.metaKey||dragging)return;e.preventDefault();scaleBoard(e.deltaY>0?-1:1,e.clientX,e.clientY)}
function stopDrag(){
 window.onpointermove=window.onpointerup=window.onpointercancel=null
 dragging=false
}
function trackPointer(e,move,end){
 const pointer=e.pointerId
 dragging=true
 window.onpointermove=f=>{if(pointer===f.pointerId)move(f)}
 window.onpointerup=f=>{if(pointer===f.pointerId){stopDrag();end(false)}}
 window.onpointercancel=()=>{stopDrag();end(true)}
}
function drawRect(x1,y1,x2,y2){
 const rect={x:Math.min(x1,x2),y:Math.min(y1,y2),w:Math.abs(x1-x2),h:Math.abs(y1-y2)}
 if(rect.w<12||rect.h<12)return {x:clamp(x1-125,0,1670),y:clamp(y1-90,0,900),w:250,h:180}
 return rect
}
function pan(e){
 if(dragging||e.button!==0||e.target.closest('button'))return
 if(tool==='hand'){
  e.preventDefault();let x=px,y=py
  trackPointer(e,t=>{px=x+t.clientX-e.clientX;py=y+t.clientY-e.clientY;transformStage()},cancel=>{if(cancel){px=x;py=y;transformStage()}})
  return
 }
 const b=$('.stage .board')
 if(tool==='spot'){
  if(!b.contains(e.target))return
  e.preventDefault()
  const rect=b.getBoundingClientRect(),X=t=>clamp((t.clientX-rect.x)*1920/rect.width,0,1920),Y=t=>clamp((t.clientY-rect.y)*1080/rect.height,0,1080)
  let x=X(e),y=Y(e),selection=drawRect(x,y,x,y)
  let marking=document.createElement('span')
  marking.className='marking';marking.style.cssText=place({...selection,angle:0});b.append(marking)
  trackPointer(e,f=>{
   selection=drawRect(x,y,X(f),Y(f));marking.style.cssText=place({...selection,angle:0})
  },cancel=>{
   marking.remove()
   if(cancel)return
   const v=object(uid(),'ناحیهٔ '+fa(sc.objs.filter(a=>!a.img).length+1),'',selection.x,selection.y,selection.w,selection.h)
   insertObject(v);allActions()
  })
 }else if(e.target===b&&o){oid='';panel='';render()}
}
function resizeBox(start,dx,dy,hx,hy,linked){
 let w=Math.max(15,start.w+(hx?dx:-dx)),h=Math.max(15,start.h+(hy?dy:-dy))
 if(linked){
  let z=Math.abs(dx)>Math.abs(dy)?w/start.w:h/start.h
  w=start.w*z;h=start.h*z
 }
 ;[w,h]=fitDimensions(w,h,linked)
 return {x:hx?start.x:start.x+start.w-w,y:hy?start.y:start.y+start.h-h,w,h}
}
function drag(e,el){
 if(dragging||tool!=='cursor'||e.button!==0)return
 e.preventDefault();e.stopPropagation()
 let id=el.dataset.id,prev=oid
 if(prev!==id)viewTab='actions'
 oid=id;panel=''
 if(prev!==id)render()
 if(!o||o.locked){focusItem(id);return}
 let start={...o},unit=1920/$('.stage .board').getBoundingClientRect().width,h=e.target.dataset,moved=false,selected=$('.stage .board>.selected')
 let obj=o
 trackPointer(e,t=>{
  let dx=(t.clientX-e.clientX)*unit,dy=(t.clientY-e.clientY)*unit
  if(!moved&&Math.hypot(dx,dy)<3*unit)return
  if(!moved)snap()
  moved=true
  if(h.x!=null)Object.assign(obj,resizeBox(start,dx,dy,+h.x,+h.y,keepRatio!==!!t.shiftKey))
  else{
   let x=Math.round(start.x+dx),y=Math.round(start.y+dy)
   if(grid&&!t.altKey){x=Math.round(x/15)*15;y=Math.round(y/15)*15}
   let midX=(1920-obj.w)/2,midY=(1080-obj.h)/2
   let snapX=!t.altKey&&Math.abs(x-midX)<4*unit,snapY=!t.altKey&&Math.abs(y-midY)<4*unit
   $('.stage').classList.toggle('guideX',snapX);$('.stage').classList.toggle('guideY',snapY)
   obj.x=clamp(snapX?midX:x,10-obj.w,1910);obj.y=clamp(snapY?midY:y,10-obj.h,1070)
  }
  selected.style.cssText=place(obj)+';'+decor(obj,false)
 },cancel=>{
  if(cancel&&moved){Object.assign(obj,start);undo.pop()}
  else if(moved){moveChildren(obj,obj.x-start.x,obj.y-start.y);save()}
  else if(innerWidth<=950&&!cancel)panel='left'
  render()
 })
}
function insertObject(v){
 viewTab='actions';filterLayers='';assetQuery='';tool='cursor'
 change(()=>{sc.objs.push(v);oid=v.id;panel=innerWidth<=950?'left':''})
 $('#left').scrollTop=0
}
function add(id='',x,y){
 let a=asset(id)
 let w=300,h=300
 if(a?.width&&a.height){
  let z=300/Math.max(a.width,a.height)
  w=Math.max(20,Math.round(a.width*z));h=Math.max(20,Math.round(a.height*z))
 }
 let same=sc.objs.filter(v=>v.img===id).length,off=same%5*35
 let v=object(uid(),a?.name||'ناحیهٔ کلیک',id,clamp(x??(960-w/2+off),0,1920-w),clamp(y??(540-h/2+off),0,1080-h),w,h)
 insertObject(v)
}
function dropAsset(e){
 e.preventDefault()
 let id=e.dataTransfer.getData('text'),b=$('.stage .board').getBoundingClientRect(),a=asset(id)
 let x=(e.clientX-b.x)*1920/b.width,y=(e.clientY-b.y)*1080/b.height
 if(e.dataTransfer.files?.length)return importMedia([...e.dataTransfer.files],tab==='bg'?'bg':'obj',null,{x,y})
 if(a?.kind==='obj'){
  let scale=a.width&&a.height?150/Math.max(a.width,a.height):0
  add(id,x-(scale?a.width*scale:150),y-(scale?a.height*scale:150))
 }
 if(a?.kind==='bg')useAsset(id)
}
function duplicate(){
 let v=copy(o);v.id=uid();v.name+=' · کپی';v.locked=false
 v.x=clamp(v.x+36,0,1920-v.w);v.y=clamp(v.y+36,0,1080-v.h)
 for(let a of v.rules){
  if(a.trigger==='use'&&a.signal===oid)a.signal=v.id
  for(let z of [...a.checks,...a.acts,...a.other||[]])if(z.v===oid&&listFor(z.type))z.v=v.id
 }
 insertObject(v)
 notice('شیء تکثیر شد')
}
function del(){
 if(!o||o.locked){toast('برای حذف، ابتدا قفل شیء را باز کنید.');return}
 let refs=all().filter(v=>v!==o&&(v.parent===oid||v.rules.some(a=>a.signal===oid||[...a.checks,...a.acts,...a.other||[]].some(z=>z.v===oid&&listFor(z.type)))))
 if(refs.length||p.recipes.some(x=>[x.a,x.b,x.out].includes(oid))){
  modal('حذف «'+o.name+'»',info('این شیء در تعامل یا ترکیب دیگری استفاده شده است. پس از حذف، بخش «بررسی سلامت» را باز کنید.')+bar("dlg.close();removeItem()",'حذف شیء',btn('','انصراف','dlg.close()','soft')))
 }else removeItem()
}
function removeItem(){
 const name=o.name
 change(()=>{
  p.inventory=p.inventory.filter(id=>id!==oid)
  const i=sc.objs.indexOf(o);sc.objs.splice(i,1)
  oid=sc.objs[Math.max(0,i-1)]?.id;panel=''
 })
 notice('«'+name+'» حذف شد')
}
function readAssetFile(file,k){
 return new Promise((resolve,reject)=>{
  const prefix=['bg','obj'].includes(k)?'image':k
  if(!file.type.startsWith(prefix+'/'))return reject(new Error('نوع فایل برای این بخش مناسب نیست.'))
  const reader=new FileReader()
  reader.onerror=()=>reject(new Error('خواندن فایل ممکن نشد.'))
  reader.onload=()=>{
   let item={id:uid(),kind:k,name:file.name.replace(/\.[^.]+$/,''),src:reader.result}
   if(prefix!=='image')return resolve(item)
   let pic=new Image()
   pic.onload=()=>resolve({...item,width:pic.naturalWidth,height:pic.naturalHeight})
   pic.onerror=()=>reject(new Error('تصویر باز نشد. یک فایل تصویری دیگر انتخاب کنید.'));pic.src=reader.result
  }
  reader.readAsDataURL(file)
 })
}
function toastError(s){
 if(!dlg.open)return toast(s)
 let el=$('#fileError')
 if(!el){el=document.createElement('p');el.id='fileError';el.className='danger';el.role='alert';dlg.prepend(el)}
 el.textContent=s;dlg.scrollTop=0
}
async function importMedia(files,k,cb,point){
 let project=p,owner=sc,inside=dlg.open,read=[],fail=0
 if(!files.length)return
 for(let file of files){try{read.push(await readAssetFile(file,k))}catch{fail++}}
 if(!read.length)return toastError('فایل خوانده نشد. یک '+({bg:'تصویر',obj:'تصویر',audio:'فایل صوتی',video:'ویدیو'})[k]+' انتخاب کنید.')
 if(project!==p||playing)return
 if(!cb){tab=k;assetQuery='';assetSearch=false}
 change(()=>{p.assets.unshift(...read);if(k==='bg'&&!cb)owner.bg=read[0].id})
 if(cb&&(!inside||dlg.open))cb(read[0].id)
 else if(point&&owner===sc&&k==='obj')add(read[0].id,point.x-150,point.y-150)
 if(!cb){$('.strip')?.scrollTo(0,0);notice(fa(read.length)+' فایل اضافه شد'+(fail?' · '+fa(fail)+' فایل خوانده نشد':''),!point)}
}
function upload(k,cb){
 const file=document.createElement('input');file.type='file'
 file.multiple=!cb&&k!=='json'
 file.accept=({obj:'image/*',bg:'image/*',audio:'audio/*',video:'video/*',json:'.json'})[k]
 file.onchange=async()=>{
  if(!file.files[0])return
  if(k!=='json')return importMedia([...file.files],k,cb)
  try{
   let v=JSON.parse(await file.files[0].text())
   if(!cleanImport(v)||!valid(v))throw Error()
   v.projectId=uid()
   modal('باز کردن پروژه',info('«'+v.name+'» با '+fa(v.scenes.length)+' سکانس در یک پروژهٔ مستقل باز می‌شود.')+bar('openImport()','باز کردن',btn('','انصراف','dlg.close()','soft')))
   window.openImport=()=>reset(v)
  }catch{toastError('فایل معتبر نیست. فایل JSON پروژهٔ رازساز را انتخاب کنید.')}
 }
 file.click()
}
function library(k,replace=false){
 let call=replace?"useAsset(id,true)":k==='bg'?"useAsset(id)":"useAsset(id)"
 modal(k==='bg'?'انتخاب پس‌زمینه':replace?'تغییر تصویر':'افزودن شیء',
  '<div class="library strip-'+k+'">'+gallery(k,replace)+'</div>'+btn('export','تصویر از دستگاه',`upload('${k}',id=>${call})`,'primary wide')+(!replace&&k==='obj'?btn('spot','کشیدن ناحیهٔ کلیک روی تصویر',"dlg.close();tool='spot';panel='';render()",'soft wide')+btn('box','ابزار و پازل آماده','prefabs()','wide'):''))
}

