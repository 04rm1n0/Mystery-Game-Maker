
// The preview uses exactly the same scene logic as a standalone game.
function testOptions(){
 if(standalone)return ''
 return `<div class="testDock">
 ${btn('close','پایان تست','exitGame()','finishControl')}
 ${btn('edit','<span>ویرایش این سکانس</span>','editActiveScene()','','ویرایش این سکانس')}
 ${iconBtn('spot','highlightTargets()','نمایش محل‌های تعامل',g.hit?'previewMarks active':'previewMarks')}
 ${iconBtn('props','debugGame()','ابزارهای آزمایش')}
 </div>`
}
function editActiveScene(){
 let s=p.scenes.indexOf(g.scene),id=g.lastClicked
 exitGame();if(s===-1)return
 focused=false;scene(s)
 if(sc.objs.some(b=>b.id===id))focusItem(id)
}
function highlightTargets(){
 if(standalone)return
 g.hit=!g.hit
 for(let el of document.querySelectorAll('#game>.board>.obj[role="button"]'))el.classList.toggle('marked',g.hit)
 let markButton=document.querySelector('.testDock .previewMarks');if(markButton)markButton.classList.toggle('active',g.hit)
 toast(g.hit?'کادرها محل تعامل بازیکن را نشان می‌دهند.':'کادرها پنهان شدند.')
}
function paint(){
 lensMode=0
 const menu=iconBtn('menu','pauseGame()','منوی بازی')
 const back=g.stack.length?btn('undo','بازگشت','backScene()'):''
 const lensButtons=iconBtn('lens','lens(1)','ذره‌بین','lensSmall')+iconBtn('eye','lens(2)','دوربین','lensLarge')
 const sound=iconBtn('sound','mute()',g.muted?'فعال کردن صدا':'قطع صدا',g.muted?'active':'')
 app.innerHTML=`<div id="game"><div class="board" style="touch-action:none">${board(g.scene,true)}</div>
 <div class="hud">${menu+back+gameTools()+lensButtons+sound}</div>
 ${testOptions()}
 <div class="bag row">${ic('bag')+bagHTML()}</div></div>`
 postPaint()
}
function lensIndicator(mode){
 const big=document.querySelector('#game .lensLarge'),small=document.querySelector('#game .lensSmall')
 big?.classList?.toggle('active',mode===2);small?.classList?.toggle('active',mode===1)
 if(mode)toast('برای بستن، دوباره روی '+(mode===1?'ذره‌بین':'دوربین')+' بزنید.')
}
function quickSceneAction(k){
 if(!o)return
 const i=o.rules.findIndex(a=>a.trigger==='click'&&a.acts.some(z=>['go','end'].includes(z.type)))
 if(i<0){startAction(k);return}
 let a=o.rules[i],direct=simpleKind(a)
 if(direct===k&&['go','end','puzzle'].includes(k))return openAction(i)
 if(k==='puzzle'&&['go','end'].includes(direct)){
  startAction(k,i)
  quick.a.puzzle='pin';quick.a.answer='';quick.upgrading=true;actionForm()
  return
 }
 if(['go','end'].includes(k)){
  modal('انتخاب مسیر کلیک',info('کلیک روی «'+o.name+'» از قبل یک مسیر یا پایان دارد. می‌توانید مقصد را ویرایش کنید یا مسیر تازه‌ای با شرط جدا بسازید.')+
   btn('edit','ویرایش تعامل قبلی',`openAction(${i})`,'primary wide')+btn('events','تعریف مسیر شرطی',`branchBefore('${k}',${i})`,'soft wide'))
  return
 }
 startAction(k)
 quick.insert=i;actionForm()
}
function branchBefore(k,i){
 ri=-1
 r=rule(k,'',{checks:[{type:'has',v:''}]})
 r.insertAt=i;ruleForm()
}


