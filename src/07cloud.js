async function versionCall(path='',args={}){
 let res=await fetch('/versions/'+path,{...args,headers:{'x-raaz':'studio','Content-Type':'application/json'}})
 if(!res.ok)throw Error('ذخیره‌سازی نسخه‌ها در دسترس نیست ('+res.status+')')
 return await res.json()
}
function versionURL(id){return location.origin+'/?game='+id}
async function cloud(){
 modal('نسخه‌های آنلاین',info('هر بار ثبت، یک نسخهٔ مستقل می‌سازد. هر کسی که به سایت دسترسی دارد می‌تواند نسخه‌های آنلاین را اجرا کند، از آن‌ها کپی بگیرد یا آن‌ها را حذف کند. برای نگهداری خصوصی، «دریافت فایل پروژه» را از بخش خروجی بزنید.')+btn('cloud','ثبت نسخهٔ فعلی و ساخت پیوند','publishProject(this)','primary wide')+'<div id="versions"><p>در حال خواندن نسخه‌ها…</p></div>'+bar('exportsMenu()','بازگشت به خروجی'),660)
 try{let files=await versionCall()
 if(!$('#versions'))return
 $('#versions').innerHTML=files.map(a=>box('<b>'+esc(a.title)+'</b>  <small>'+new Date(a.date).toLocaleString('fa-IR')+' · '+fa((a.size/1e6).toFixed(1))+' MB</small><div class="chips"><a target="_blank" rel="noopener" href="'+versionURL(a.id)+'" class="purple">اجرای بازی</a>'+btn('copy','کپی پیوند',`copyURL('${a.id}',this)`,'soft')+btn('design','ویرایش کپی',`fromCloud('${a.id}')`,'soft')+btn('trash','',`eraseCloud('${a.id}')`,'danger','حذف نسخه')+'</div>')).join('')||'<p>هنوز نسخه‌ای ثبت نشده است.</p>'}catch(e){if($('#versions'))$('#versions').textContent=e.message}
}
async function publishProject(button){
 button.disabled=true;button.textContent='در حال ثبت…'
 try{let body=JSON.stringify(p);if(new Blob([body]).size>80000000)throw Error('حجم پروژه بیشتر از ۸۰ مگابایت است. فایل HTML بگیرید.')
 await versionCall('?title='+encodeURIComponent(p.name),{method:'POST',body});await cloud()}catch(e){button.disabled=false;button.textContent='تلاش دوباره';alert(e.message)}
}
async function copyURL(id,el){try{await navigator.clipboard.writeText(versionURL(id));el.textContent='کپی شد'}catch{prompt('نشانی بازی',versionURL(id))}}
async function eraseCloud(id){if(confirm('این نسخه برای همه حذف می‌شود و پیوند آن از کار می‌افتد. حذف شود؟'))try{await versionCall(id,{method:'DELETE'});cloud()}catch(e){alert(e.message)}}
async function fromCloud(id,playOnly=false){
 try{let v=await versionCall(id);if(!cleanImport(v)||!valid(v))throw Error('نسخه معتبر نیست')
 v.projectId=playOnly?id:uid()
 if(playOnly){p=v;play(true)}else reset(v)
 }catch(e){if(playOnly)app.innerHTML='<div style="padding:35px">بازی در دسترس نیست. <a class="purple" href="/">بازگشت</a></div>';else alert(e.message)}
}
function statsScreen(){
 let data=readStats()
 modal('گزارش این مرورگر',info('آمار اجرای بازی در همین دستگاه · '+fa(data.plays)+' شروع و '+fa(data.wins)+' پایان')+p.scenes.map(s=>box('<b>'+esc(s.name)+'</b><div class="row"><div class="grow" style="position:relative;aspect-ratio:16/9;background:#16171f">'+(s.bg?img(s.bg,'back'):'')+s.objs.filter(v=>data.clicks[v.id]).map(v=>'<div style="position:absolute;'+place(v)+';background:radial-gradient(circle,#ff6932b0,transparent 70%);display:grid;place-items:center">'+chip(fa(data.clicks[v.id]))+'</div>').join('')+'</div><div class="grow">'+s.objs.map(v=>'<div>'+esc(v.name)+' · '+fa(data.clicks[v.id]||0)+'</div>').join('')+'</div></div>')).join('')+bar('studioHub()','استودیو'),670)
}
function readStats(){try{return JSON.parse(localStorage.getItem('stats-'+p.projectId))||{plays:0,wins:0,clicks:{}}}catch{return {plays:0,wins:0,clicks:{}}}}
function record(k,id){try{let data=readStats();if(id)data.clicks[id]=(data.clicks[id]||0)+1;else data[k]++;localStorage.setItem('stats-'+p.projectId,JSON.stringify(data))}catch{}}
function lookSettings(){ed=copy(p.theme);modal('چیدمان و رنگ منو',group(field('محل نوشته‌ها',select({center:'وسط',start:'راست',end:'چپ'},ed.align||'center','ed.align=this.value')),field('رنگ عنوان',ent(ed.title||'#ffffff','ed.title','color')),field('تیرگی پس‌زمینه (درصد)',num(ed.shade??45,'ed.shade',0,95)),field('گردی دکمه‌ها',num(ed.radius??8,'ed.radius',0,40)),field('فونت',select({f:'پیش‌فرض',Tahoma:'تاهوما',serif:'سریف'},ed.font||'f','ed.font=this.value')),field('رنگ برچسب آبجکت',ent(ed.tag||'#15141e','ed.tag','color')))+sw('پنهان کردن کیف خالی',ed.minimal,'ed.minimal=!ed.minimal;this.classList.toggle(String.fromCharCode(111,110))')+bar('change(()=>p.theme=ed);settings()'),560)}
function styleGame(){
 let root=$('#game'),theme=p.theme
 if(!root)return
 root.style.fontFamily=theme.font||'f,Tahoma'
 let m=$('.menu')
 if(m){m.style.justifyContent=theme.align||'center';m.style.padding='6vw';m.style.boxShadow='inset 0 0 0 100vmax rgb(0 0 0 / '+(theme.shade??45)+'%)';m.querySelector('h1').style.color=theme.title||'white'}
 else{if(theme.minimal&&!g.bag.size&&$('.bag'))$('.bag').hidden=true;document.querySelectorAll('.tag').forEach(el=>el.style.backgroundColor=theme.tag||'#15141ee0')}
 root.querySelectorAll('button').forEach(el=>el.style.borderRadius=(theme.radius??8)+'px')
}


