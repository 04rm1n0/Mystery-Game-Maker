async function puzzle(rule){
 let a={...rule,answer:digits(format(rule.answer||'')),hint:format(rule.hint)},k=a.puzzle
 if(!validAnswer(k,a.answer)){toast('تنظیم پاسخ پازل را بررسی کنید');return false}
 let end=Date.now()+a.limit*1000,attempts=0,tk=token
 let promise=['pin','text','dial','pattern'].includes(k)?basicPuzzle(a):panelPuzzle(a)
 let verifyOriginal=window.verify
 window.verify=()=>{verifyOriginal();if(dlg.open&&!success&&a.tries&&++attempts>=a.tries)dlg.close()}
 let clockId
 if(a.limit){dlg.insertAdjacentHTML('afterbegin','<div class="pill" id="timeLeft"></div>');clockId=setInterval(()=>{if(tk!==token||!$('#timeLeft'))return;let t=Math.ceil((end-Date.now())/1000);$('#timeLeft').textContent=fa(Math.max(0,t))+' ثانیه';if(t<=0){success=false;dlg.close()}},200)}
 try{return await promise}finally{clearInterval(clockId)}
}
async function panelPuzzle(a){
 success=false
 let k=a.puzzle,goal=a.answer,cells=[],selected=-1,seq='',block=false,step=0,custom=[],result=false,attempt=0,
 colors=['#c85672','#288d8c','#567bdd','#d89535','#7a4dd4','#b74da2'],shapes=['◆','●','▲','★','✦','☀','♫'],tunes=[262,294,330,349,392,440,494]
 let shuffle=list=>{for(let i=list.length-1;i>0;i--){let j=Math.floor(random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list}
 function neighbors(i){return [i-3,i+3,i%3?i-1:-1,i%3<2?i+1:-1].filter(n=>n>=0&&n<9)}
 function toggle(i){for(let j of [i,...neighbors(i)])cells[j]^=1}
 function resetBoard(){
 selected=-1;seq='';step=0;block=false;result=false
 switch(k){
 case 'lights':cells=Array(9).fill(0);[0,3,5,7,8].forEach(toggle);break
 case 'slide':cells=[1,2,3,4,5,6,7,8,0];for(let i=0;i<47;i++){let j=cells.indexOf(0),z=shuffle(neighbors(j))[0];[cells[j],cells[z]]=[cells[z],cells[j]]}break
 case 'memory':case 'wire':cells=shuffle([0,1,2,3,4,5,0,1,2,3,4,5]);break
 case 'order':cells=[1,2,3,4,5,6];break
 case 'music':cells=tunes.map((_,i)=>i+1);break
 case 'balance':cells=Array(5).fill(0);break
 case 'frequency':cells=[88];break
 case 'custom':custom=goal.split('\n').map(l=>l.split('|').map(s=>s.trim()));cells=custom.map(()=>0);break
 default:cells=Array(goal.length).fill(0)
 }}
 const helps={slide:'اعداد را از ۱ تا ۸ مرتب کنید. جای خالی باید پایین سمت راست باشد.',lights:'همهٔ چراغ‌ها را خاموش کنید. هر خانه، همسایه‌هایش را هم تغییر می‌دهد.',memory:'کارت‌های یکسان را پیدا کنید.',wire:'پایانه‌های هم‌شکل را دو به دو وصل کنید.',rotate:'برای چرخاندن، روی عقربه بزنید.',music:'ملودی را گوش کنید و به ترتیب بنوازید.',switches:'کلیدها را در وضعیت درست قرار دهید.',balance:'وزنه‌ها را انتخاب کنید.',custom:'برای تنظیم هر جزء روی آن بزنید.'}
 modal(puzzles[k],'<p>'+esc(a.hint||helps[k]||'')+'</p><div id="gamepad"></div><div id="err" class="danger"></div>'+bar('verify()','بررسی پاسخ',btn('rotate','بازنشانی','replayBoard()','soft')),500)
 let host=$('#gamepad'),live=()=>host===$('#gamepad')&&dlg.open
 function draw(){
 if(!live())return
 let cols=['wire','memory'].includes(k)?4:['order','slide','lights'].includes(k)?3:k==='music'?7:Math.min(5,cells.length)
 if(k==='frequency'){host.innerHTML=`<h2 dir="ltr">${fa(cells[0])} MHz</h2><input type="range" dir="ltr" min="88" max="108" value="${cells[0]}" oninput="setFreq(this)">`;return}
 host.innerHTML='<div class="puzzleGrid" style="grid-template-columns:repeat('+cols+',1fr)">'+cells.map((x,i)=>{
 let lit=!!x,text=fa(x),bg=''
 switch(k){
 case 'memory':case 'wire':text=x<0?'✓':k==='wire'||i===selected?shapes[x]:'؟';lit=i===selected||x<0;break
 case 'slide':text=x?fa(x):'';lit=!x;break
 case 'music':lit=false;break
 case 'order':bg=colors[i];break
 case 'balance':text=fa(2**i);break
 case 'switches':case 'lights':text=x?'●':'○';break
 case 'rotate':text=['↑','→','↓','←'][x];break
 case 'custom':text='<small>'+esc(custom[i][0])+'</small><b>'+fa(x)+'</b>';break
 }
 return `<button style="background-color:${bg};flex-direction:column" class="${lit?'lit':''}" onclick="pressPad(${i})">${text}</button>`
 }).join('')+'</div>'+(['music','order'].includes(k)?'<p dir="ltr">'+fa(seq)+'</p>':'')+(k==='music'?btn('music','پخش ملودی','melody()','soft wide'):'')+(k==='balance'?'<h3>وزن فعلی · '+fa(weight())+'</h3>':'')
 }
 const weight=()=>cells.reduce((s,b,i)=>s+b*2**i,0)
 window.setFreq=el=>{cells[0]=+el.value;host.querySelector('h2').textContent=fa(cells[0])+' MHz'}
 window.melody=async()=>{let t=++attempt;for(let n of goal){if(t!==attempt||!live())return;tone(tunes[n-1],.4);await wait(530)}}
 window.replayBoard=()=>{attempt++;resetBoard();draw()}
 window.pressPad=async i=>{
 if(block||!live())return
 $('#err').textContent=''
 switch(k){
 case 'lights':toggle(i);break
 case 'slide':{let j=cells.indexOf(0);if(neighbors(j).includes(i))[cells[i],cells[j]]=[0,cells[i]];break}
 case 'memory':case 'wire':
 if(cells[i]<0||i===selected)return
 if(selected<0)selected=i
 else{let j=selected;if(cells[i]===cells[j])cells[i]=cells[j]=-1
 else{block=true;host.querySelectorAll('button')[i].textContent=shapes[cells[i]];await wait(600);block=false}selected=-1}
 break
 case 'music':tone(tunes[i],.3)
 case 'order':seq+=i+1;break
 case 'rotate':cells[i]=(cells[i]+1)%4;break
 case 'custom':cells[i]=(cells[i]+1)%(+custom[i][2]+1);break
 default:cells[i]^=1
 }
 draw()}
 window.verify=()=>{
 let passed=({slide:cells.join('')==='123456780',lights:cells.every(x=>!x),memory:cells.every(x=>x<0),wire:cells.every(x=>x<0),order:seq===goal,music:seq===goal,balance:weight()===+goal,custom:custom.every((c,i)=>+c[1]===cells[i])})[k]??(cells.join('')===goal)
 if(passed){success=true;dlg.close()}else $('#err').textContent='پاسخ درست نیست'
 }
 resetBoard();draw();await closed();return success
}



