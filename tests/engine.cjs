async function tests(){
assert(cleanImport(p)&&valid(p));assert(cleanImport(baseDemo()));assert(valid(baseDemo()))
for(let fn of [render,studioHub,manageAssets,manageLayers,statsScreen,linkEditor,savedParts,lookSettings,worldMap,health,objectTools,sceneTools,prefabs,variables,recipes,projects,guide,()=>editRule(0),project,events,settings,inventory,()=>editScene(1),exportsMenu,()=>play(true),begin,pauseGame,debugGame,journal]){
 fn();for(let s of el.innerHTML.matchAll(/on\w+="([^"]*)"/g))try{new Function('event',s[1])}catch(e){console.log(s[1]);throw e}
}
el.close();assert.equal(g.timers['@ringing'],8)
await run(globalPairs('timer','ringing'));assert.equal(g.states.phone,'ring');assert(g.ringing.length)
await run(globalPairs('timer','silence'));assert.equal(g.states.phone,'quiet');assert.equal(g.ringing.length,0);assert.equal(g.clues.length,1)
await interact('frame');assert.equal(g.scene.id,'wall');await interact('key');assert(g.bag.has('key'));backScene();assert.equal(g.scene.id,'room')
saveGame('manual');g.bag.clear();resume('manual');assert(g.bag.has('key'))
let result=interact('safe');for(let i of [4,2,7]){dialSet(i);key(i)}window.verify();await result;assert.equal(g.scene.id,'cellar');assert.equal(g.awards.length,1)
exitGame();newTemplate(1);play();await interact('frame');await interact('key');backScene();useItem('key');let pin=interact('safe');el.value=String(g.vars.pass);window.verify();await pin;assert.equal(g.scene.id,'cellar')
exitGame();newTemplate(2);assert(valid(p));newTemplate(0);assert(valid(p))
for(let [k,val] of Object.entries({switches:'101',lights:'',slide:'',memory:'',rotate:'22',order:'123',music:'31',wire:'',balance:'5',frequency:'96',custom:'a|1|2'})){let result=puzzle({puzzle:k,answer:val});if(k==='switches'){pressPad(0);pressPad(2);verify();assert(await result)}else{dlg.close();await result}}
play()
let boxObj=find('phone'),child=find('watch')
child.parent=boxObj.id;child.childrenOnly=true
assert(invisible(child));g.opened.phone=true;assert(!invisible(child))
assert.equal(gravityFrames({x:50,y:10,w:40,h:30},[{x:0,y:320,w:100}]).y,290)
assert(appeared({period:15,from:4,until:10},20));assert(!appeared({period:15,from:4,until:10},14))
let part=rule('msg','',{checks:[{type:'has',v:'key'}],other:[{type:'add',v:'calls',n:'2'}]})
await run([[boxObj,part]]);assert.equal(g.vars.calls,2)
p.recipes=[{a:'key',b:'watch',out:'phone',consume:true}];take('key');take('watch');useItem('key');useItem('watch');assert(g.bag.has('phone')&&!g.bag.has('watch')&&!g.bag.has('key'))
saveGame();resume();assert(g.opened.phone);assert(g.vars.calls===2)
exitGame();assert(validAnswer('custom','الف | 1 | 2'));assert(!validAnswer('custom','الف | 5 | 2'))
for(let s of p.scenes)for(let b of s.objs)for(let [i,a] of b.rules.entries()){o=b;editRule(i);for(let m of el.innerHTML.matchAll(/on\w+="([^"]*)"/g))new Function('event',m[1])}
console.log("world, templates, dialog, puzzle and save tests passed");process.exit()
}tests()
