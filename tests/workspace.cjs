
// Render helpers, exercise edits through save and play, and make sure legacy projects still work.
function syntax(markup){
 const attrs=markup.matchAll(/\bon\w+="([^"]*)"/g)
 for(const [,fn] of attrs)new Function('event',fn.replaceAll('&quot;','"').replaceAll('&amp;','&'))
}
function ack(){assert(dlg.open);dlg.close()}
function checkWelcome(){
 assert.equal(viewTab,'actions')
 assert.equal(si,0)
 for(let word of ['ساخت سریع معما','پیش‌نمایش','رفتن به سکانس','نام لایه','اتاق مطالعه','تعامل','ویژگی‌ها','ظاهر و حرکت']){
  if(word!=='نام لایه')assert(app.innerHTML.includes(word),word)
 }
 syntax(app.innerHTML)
}
async function walkthrough(){
 checkWelcome()
 assert.equal(simpleKind(o.rules[0]),'go')
 assert.equal(simpleKind(find('safe').rules[0]),'')
 assert.equal(simpleKind(find('phone').rules[0]),'')
 for(let f of [helpCenter,previewOptions,saveInfo,allActions,ruleList,()=>editScene(0),()=>editScene(-1),()=>startWizard(),()=>startWizard('here'),()=>library('bg'),()=>library('obj'),()=>library('obj',true),...Object.keys(quickActions).map(k=>()=>startAction(k))]){
  f();syntax(dlg.innerHTML);ack()
 }
 assert.equal(p.scenes.length,4)
 let first=copy(p)
 quickSceneAction('puzzle')
 assert.equal(quick.i,0);quick.a.answer='۱۲';assert(commitAction())
 assert.equal(o.rules[0].puzzle,'pin');assert.equal(o.rules[0].acts[0].v,'wall')
 assert.equal(o.rules.length,1)
 historyStep(undo,redo);assert.deepEqual(p,first)
 setView('style');syntax(app.innerHTML)
 const w=o.w,h=o.h;keepRatio=true
 editCoord('h',h*2,1,1080)
 assert.equal(o.w,w*2)
 historyStep(undo,redo);assert.equal(o.w,w)
 historyStep(redo,undo);assert.equal(o.h,h*2)
 historyStep(undo,redo);setView('actions')
 assert.deepEqual(drawRect(80,100,35,120),{x:35,y:100,w:45,h:20})
 assert.deepEqual(drawRect(1920,1080,1920,1080),{x:1670,y:900,w:250,h:180})
 assert.equal(resizeBox({w:300,h:150,x:0,y:0},120,5,1,1,true).h,210)
 assert.equal(queryText('كليد  ٤۲۷'),'کلید427')
 assert(entries().some(a=>a[1]==='کلید طلایی'))
 startAction('go',0);newDestination()
 quick.dest.name='آزمایش';quick.dest.bg='a9'
 assert.equal(commitAction(),true)
 assert.equal(p.scenes.length,5);assert.equal(o.rules[0].acts[0].v,p.scenes.at(-1).id)
 historyStep(undo,redo);assert.deepEqual(p,first)
 cloneExisting()
 for(let kind of ['pin','dial','key']){
  startWizard();wizardStep(1);starter.kind=kind;starter.answer='۰۱۲';wizardStep(2)
  syntax(dlg.innerHTML)
  buildStarter()
  assert.equal(p.scenes.length,1);assert.equal(sc.objs.length,2)
  let [clue,lock]=sc.objs
  assert.equal(o,lock);assert(valid(p));assert(cleanImport(copy(p)))
  if(kind!=='key'){
   openAction(0);assert.equal(quick.a.answer,'012')
   quick.a.answer='۱۵۸'
   assert(commitAction());assert.equal(p.vars[0].value,'158')
  }
  play()
  if(kind==='key'){
   let missing=interact(lock.id);assert(dlg.innerHTML.includes('کلید'));ack();await missing
   assert(!g.finished);await interact(clue.id);assert(g.bag.has(clue.id));await interact(lock.id)
  }else{
   let talk=interact(clue.id)
   assert(dlg.innerHTML.includes('158'));ack();await talk
   let solve=interact(lock.id)
   assert(dlg.open)
   key(1);key(4);key('erase');key(5);key(8);window.verify();await solve
  }
  assert(g.finished)
  if(kind==='dial'){
   ack();dlg.onclose()
   assert(!g.finished);assert(app.innerHTML.includes('begin()'))
  }
  exitGame()
 }
 startWizard('here');starter.kind='dial';starter.answer='۱۹۰';buildStarter()
 assert.equal(sc.objs.length,4)
 historyStep(undo,redo);assert.equal(sc.objs.length,2)
 add('a2');let toolId=o.id;pick(sc.objs[1].id)
 startAction('msg');quick.a.checks=[{type:'has',v:toolId}];quick.a.acts[0].v='در باز شد';quick.autoTake=true
 assert(commitAction());assert.equal(find(toolId).rules[0].acts[0].type,'take')
 historyStep(undo,redo);assert.equal(find(toolId).rules.length,0)
 assert(!o.rules.some(a=>a.acts[0].type==='msg'))
 startAction('puzzle');quick.a.answer='abcd';assert.equal(commitAction(),false);ack()
 innerWidth=400;render();pick(toolId);assert.equal(panel,'left')
 rail('right');assert.equal(panel,'right')
 focusEditor();assert(focused);returnToDesign()
 let writes=[],tx
 db={transaction:()=>tx={objectStore:()=>({put:(obj,k)=>writes.push(k)})}}
 save({projectId:'old'})
 assert.deepEqual(writes,['project:old','p'])
 assert.equal(saveStatus,'pending')
 const firstTx=tx
 save();firstTx.oncomplete();assert.equal(saveStatus,'pending')
 tx.onabort();assert.equal(saveStatus,'error');assert(dirty)
 save();tx.oncomplete();assert.equal(saveStatus,'ok');assert(!dirty)
 db=undefined
 console.log('Editor, shortcuts, action wizard, undo/redo and three playable scenarios passed')
 process.exit()
}
function cloneExisting(){
 editScene(1);cloneScene(1);assert.notEqual(sc.id,'wall')
 assert.equal(sc.objs[0].rules[0].acts[0].v,sc.objs[0].id)
 doRemoveScene(2);historyStep(undo,redo);assert.equal(si,2)
 historyStep(undo,redo);assert.equal(si,0)
}
walkthrough()

