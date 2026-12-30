// Run the real town entrance and host handover with a controllable network and frame clock.
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const town=fs.readFileSync(path.join(root,'index.html'),'utf8');
const host=fs.readFileSync(path.join(root,'three-maps/host.js'),'utf8');
function section(source,from,to){
  const a=source.indexOf(from),b=source.indexOf(to,a);
  assert.ok(a>=0&&b>a,from);
  return source.slice(a,b);
}
const entry=section(town,'/* 走到西山月洞門前面出現','document.addEventListener("visibilitychange"');
const factory=`window.YunhuHost=E=>{
  let cover,busy=false,on=false,err=null,loading=true;
  const EM={enter:async()=>{on=true}},load=async()=>{if(zoneError)throw Error('zone')};
  function leave(){on=false}
  ${section(host,'function curtain(t)','function place()')}
  ${section(host,'async function go(','function openBook()')}
  return {go,leave,get on(){return on}};
}`;
const settle=()=>new Promise(resolve=>setImmediate(resolve));
function boot(){
  const nodes=new Set(),requests=[],frames=new Map(),timers=new Map(),events=new Map(),toasts=[];
  const noop=()=>{};
  function element(id){
    return {id,firstChild:{},classList:Object.assign(new Set(),{contains(x){return this.has(x)}}),remove(){nodes.delete(this)}};
  }
  const template={content:{firstElementChild:{cloneNode:()=>element('yhCover')}}};
  const byId=id=>id==='yhLoadingTemplate'?template:[...nodes].find(n=>n.id===id);
  let count=0;
  const g={
    console:{warn:noop},DOMException,toast:msg=>toasts.push(msg),zoneError:false,
    PROF:{yhLoading:0,cardVisit:0},RGX:{},meAv:{pos:{x:0,y:0},seat:-1},myFly:false,
    MZ_YUNHU_TRAIL:{x:0,z:0,walk:()=>true},T:{},renderer:{},scene:{},camera:{},camFocus:{},
    closeSheet:noop,releaseInput35:noop,
    document:{createElement:()=>element(),getElementById:byId,querySelector:()=>null,
      head:{append:s=>{nodes.add(s);requests.push(s)}},
      body:{append:n=>nodes.add(n),appendChild:n=>nodes.add(n)}},
    requestAnimationFrame:fn=>{frames.set(++count,fn);return count},
    cancelAnimationFrame:id=>frames.delete(id),
    setTimeout:(fn,ms)=>{timers.set(++count,{fn,ms});return count},
    clearTimeout:id=>timers.delete(id),setInterval:fn=>g.gateTick=fn,
    addEventListener:(name,fn)=>events.set(name,fn),
    removeEventListener:(name,fn)=>{if(events.get(name)===fn)events.delete(name)}
  };
  g.window=g;
  vm.runInNewContext(entry+'\n'+factory,g);
  g.gateTick();
  const gate=byId('yhGateAct');
  async function advance(n=1){
    while(n--){
      const batch=[...frames.values()];
      frames.clear();
      batch.forEach(fn=>fn());
      await settle();
    }
  }
  function expire(ms){
    for(const [id,t] of timers)if(t.ms===ms){timers.delete(id);t.fn()}
  }
  function clean(){
    assert.equal(g.PROF.yhLoading,0);
    assert.equal(frames.size+events.size+timers.size,0);
    assert.deepEqual([...nodes],[gate]);
  }
  return {g,gate,requests,advance,expire,events,toasts,clean,cover:()=>byId('yhCover')};
}

test('town has full-screen loading styles and a dormant status template before host CSS',()=>{
  assert.match(town,/#yhCover\{[^}]*position:fixed;inset:0;[^}]*pointer-events:auto/);
  assert.match(town,/<template id="yhLoadingTemplate"><div id="yhCover" role="status"><span>正在前往雲湖…<\/span>/);
});

test('first click covers the town before paint, blocks repeats and hands the same element to the host',async()=>{
  const {g,gate,requests,advance,expire,clean,cover}=boot();
  gate.onclick();
  const first=cover();
  assert.ok(first);
  assert.equal(g.PROF.yhLoading,1);
  assert.equal(requests.length,0);
  await advance();
  assert.equal(requests.length,0);
  await advance();
  assert.match(requests[0].src,/^\/three-maps\/host\.js\?v=/);
  g.gateTick();
  assert.equal(gate.hidden,true);
  assert.equal(await g.MZ_YHGO(),false);
  assert.equal(requests.length,1);
  assert.equal(g.PROF.cardVisit,1);
  requests[0].onload();
  await settle();
  await advance(4);
  assert.equal(cover(),first);
  assert.equal(first.classList.has('off'),false);
  assert.equal(g.PROF.yhLoading,1);
  await advance();
  assert.equal(g.PROF.yhLoading,0);
  assert.equal(first.classList.has('off'),true);
  assert.equal(await g.MZ_YHGO(),false);
  g.MZ_YH.leave();
  const retry=g.MZ_YHGO(),second=cover();
  assert.ok(second&&second!==first);
  expire(900);
  assert.equal(cover(),second);
  await advance(7);
  assert.equal(await retry,true);
  assert.equal(requests.length,1);
  expire(900);
  clean();
});

for(const mode of ['before paint','pagehide','host error','timeout','zone error']){
  test('entrance can retry after '+mode,async()=>{
    const {g,gate,requests,advance,expire,events,toasts,clean,cover}=boot();
    const first=g.MZ_YHGO();
    if(mode!=='before paint')await advance(2);
    if(mode==='host error')requests[0].onerror();
    else if(mode==='timeout')expire(30000);
    else if(mode==='zone error'){g.zoneError=true;requests[0].onload()}
    else events.get('pagehide')();
    assert.equal(await first,false);
    if(requests.length)assert.equal(requests[0].onload,null);
    assert.equal(toasts.length,mode==='before paint'||mode==='pagehide'?0:1);
    expire(900);
    clean();
    g.gateTick();
    assert.equal(gate.hidden,false);
    g.zoneError=false;
    const next=g.MZ_YHGO();
    assert.ok(cover());
    await advance(2);
    if(!g.MZ_YH){requests.at(-1).onload();await settle()}
    await advance(5);
    assert.equal(await next,true);
    expire(900);
    clean();
  });
}
