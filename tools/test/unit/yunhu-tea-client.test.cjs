// node tools/test/unit/yunhu-tea-client.test.cjs [public]
const vm=require("node:vm"),assert=require("node:assert/strict"),test=require("node:test"),fs=require("node:fs"),path=require("node:path");
const root=process.argv[2]||path.join(__dirname,"../../../public");
const src=fs.readFileSync(path.join(root,"index.html"),"utf8");
const part=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);assert.ok(i>=0&&j>i);return src.slice(i,j)};
const js=part('/* 雲湖拾珍 · 留一杯給你','/* 雲湖茶具支線結束')+part("function hillReserve58(","function hillPrice58(");
const keys=["07","08","09","10","11"].map(x=>"dig:yh_dig_"+x);
function stage(nums=[1,2,1,1,1]){
 const gi=Object.fromEntries(keys.map((k,i)=>[k,nums[i]])),bag={lf:{gi,yd:{yh_dig_09:[6,111]}}};
 const noop=()=>{},c={window:{MZ_YUNHU_ON:1},me:{},LF:()=>bag.lf,GI:()=>gi,bag,L:{},AbortController,setTimeout,clearTimeout,
  openSheet:(k,t,h)=>{c.sheetKind=k;c.html=h},sheetKind:null,sheetBody:{insertAdjacentHTML:(where,h)=>c.html=h+c.html},
  HANDLERS:{},save:noop,closeSheet:noop,saveDead:()=>c.SAVE.dead=true,fullSave:noop,toast:noop,chaChing:noop,
  SAVE:{on:true,sid:"s0"},ROOMX:{furnShop:()=>{c.sheetKind="lfFurn";c.html="舊家具行"},teaChairItems:()=>({cozya1:2,cozyd1:3}),syncCozy:d=>c.owned=d},
  HillDig57:{parts:[]},history:[],calls:[]};
 const cx=vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(root,'three-maps/lakewild/data.js'),'utf8'),cx);
 c.DIG_BY=Object.fromEntries(c.window.YunhuWild.digs.map(q=>[q.id,[q.id,q.n,q.pic,0,0,0,0,"",q]]));
 vm.runInContext(js,cx);
 c.done={ok:true,cozy:Object.fromEntries(Array.from({length:13},(_,i)=>["cozyd"+(i+1),1])),tea:Object.fromEntries(keys.map((k,i)=>[k,nums[i]-1]))};
 c.fetch=async(url,req)=>{c.calls.push([url,JSON.parse(req.body)]);return {json:async()=>url==="/save"?{ok:true}:c.done}};
 return c;
}
test("家具行可接，已挖到的算數，缺件不扣，任務清單列出缺什麼",async()=>{
 const c=stage([1,0,1,1,1]),h=c.HANDLERS;c.ROOMX.furnShop();assert.match(c.html,/留一杯給你.*舊家具行/s);
 h.yhTea();assert.match(c.html,/那年茶寮淹了水/);h.yhTeaStart();assert.equal(c.LF().yhTea,1);
 assert.doesNotMatch(c.html,/data-act="yhTeaGive"/);c.teaLog((a,b,d)=>c.history.push(b,d));assert.match(c.history.join(""),/4 \/ 5.*金繕荷口盞/);
 await h.yhTeaGive();assert.equal(c.calls.length,0);assert.equal(c.lakeAvailable(keys[0],1),0);
});
test("雙點只交一次，成功保留多餘茶具和發現紀錄，13 項同步，交件後解除保留",async()=>{
 const c=stage(),h=c.HANDLERS;h.yhTea();h.yhTeaStart();assert.equal(c.lakeAvailable(keys[1],2),1);
 await Promise.all([h.yhTeaGive(),h.yhTeaGive()]);assert.deepEqual(c.calls.map(o=>o[0]),["/save","/save/tea"]);
 assert.equal(c.calls[0][1].full.bag.lf.yhTea,1);assert.deepEqual(c.calls[1][1],{sid:"s0"});
 assert.equal(Object.keys(c.owned).length,13);assert.equal(c.LF().yhTea,2);assert.equal(c.GI()[keys[1]],1);
 assert.equal(c.lakeAvailable(keys[1],1),1);assert.equal(c.digReserve(c.DIG_BY.yh_dig_08),0);
 assert.deepEqual(c.LF().yd.yh_dig_09,[6,111]);assert.match(c.html,/阿母每次都說/);
 assert.doesNotMatch(c.html,/data-act="yhTeaGive"/);h.yhTeaStart();await h.yhTeaGive();assert.equal(c.calls.length,2);
 c.teaLog(()=>assert.fail("完成後不留在待辦"));
});
test("斷線或不完整回覆不自行扣件，恢復時以伺服器紀錄同步",async()=>{
 const c=stage(),h=c.HANDLERS;h.yhTea();h.yhTeaStart();
 c.fetch=async()=>{throw Error("offline")};await h.yhTeaGive();assert.equal(c.LF().yhTea,1);assert.equal(c.GI()[keys[1]],2);
 assert.equal(c.L.teaReceipt({...c.done,cozy:{}}),false);assert.equal(c.owned,undefined);assert.equal(c.SAVE.teaSending,false);
 c.fetch=async url=>{assert.equal(url,"/save");return {json:async()=>({...c.done,already:true})}};
 await h.yhTeaGive();assert.equal(c.GI()[keys[1]],1);assert.equal(c.LF().yhTea,2);
});
test("一般玩家需連線，主委的本機預覽保留其他主題和上限",async()=>{
 const c=stage(),h=c.HANDLERS;h.yhTea();h.yhTeaStart();c.SAVE.on=false;await h.yhTeaGive();assert.equal(c.owned,undefined);
 c.me.sp=true;await h.yhTeaGive();assert.equal(c.owned.cozya1,2);assert.equal(c.owned.cozyd1,3);assert.equal(c.owned.cozyd13,1);
});
