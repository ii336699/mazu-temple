// node tools/test/unit/yunhu-tea-redeem.test.cjs [path to src/worker.js]
// Run both the public profile route and Lobby with an isolated transactional store.
'use strict';
const assert = require('node:assert/strict'), test = require('node:test');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const source = fs.readFileSync(process.argv[2] || path.join(__dirname, '../../../src/worker.js'), 'utf8');
const { worker, Lobby } = vm.runInNewContext(
  source.replace(/^import .*$/gm, '').replace('export default {', 'const worker = {')
    .replaceAll('export class ', 'class ') + '\n({worker, Lobby})', {
    Request, Response, URL, crypto: require('node:crypto').webcrypto,
    DurableObject: class { constructor(ctx) { this.ctx = ctx; } }
  });
const uid = 'a'.repeat(32), other = 'b'.repeat(32);
const keys = ['07','08','09','10','11'].map(k => 'dig:yh_dig_' + k);
const inv = n => Object.fromEntries(keys.map(k => [k, n]));
const full = (n=1) => ({
  me:{name:'阿松'}, bag:{coins:88, lf:{ yhTea:1, gi:{...inv(n),'dig:yh_dig_01':8}, yd:{yh_dig_07:[1]} }}
});

function fixture() {
  let store = new Map(), gate = Promise.resolve();
  const st = {
    async get(k) { return structuredClone(store.get(k)); },
    async put(k, v) { store.set(k, structuredClone(v)); },
    transaction(fn) {
      const p = gate.then(async () => {
        const next = structuredClone(store);
        const result = await fn({
          async get(k) { return structuredClone(next.get(k)); },
          async put(k, v) {
            if (k === st.fail) throw Error('storage unavailable');
            next.set(k, structuredClone(v));
          }
        });
        store = next;
        return result;
      });
      gate = p.catch(()=>{});
      return p;
    }
  };
  const lobby = new Lobby({storage:st}, {});
  lobby.schedSeed = async () => {};
  const env = {LOBBY:{idFromName:n=>n, get:()=>lobby}};
  async function call(route, body, owner=uid) {
    const res = await worker.fetch(new Request('https://test.invalid'+route, {
      method:body?'POST':'GET', headers:{cookie:'mzu='+owner, 'content-type':'application/json'},
      body:body ? JSON.stringify(body) : undefined
    }),env);
    const j = await res.json();
    if (res.status===503 && !st.fail) assert.fail(j.error);
    return j;
  }
  const load = owner => call('/save?s=1', undefined, owner);
  const save = (sid,f,owner) => call('/save',{sid,full:f,v:2},owner);
  const claim = (sid,owner) => call('/save/tea',{sid},owner);
  return { st, load, save, claim, call, saved:()=>st.get('F:'+uid), cozy:()=>st.get('cozy:'+uid) };
}

test('留一杯給你：舊有五件各扣一，保留重複、其餘背包、圖鑑，整組獨立登記', async () => {
  const g=fixture(), {sid}=await g.load(), f=full();
  f.bag.lf.gi[keys[0]]=3;
  assert.ok((await g.save(sid,f)).ok);
  const r=await g.call('/save/tea',{sid, k:'cozya0', n:99, uid:other});
  assert.ok(r.ok && !r.already);
  assert.deepEqual(r.tea,{...inv(0), [keys[0]]:2});
  const after=await g.saved();
  assert.deepEqual(after.full.bag.lf.gi,{[keys[0]]:2,'dig:yh_dig_01':8});
  assert.equal(after.full.bag.coins,88);
  assert.deepEqual(after.full.bag.lf.yd,f.bag.lf.yd);
  assert.equal(after.full.bag.lf.yhTea,2);
  const receipt=Object.fromEntries(Array.from({length:13},(_,i)=>['cozyd'+(i+1),1]));
  assert.deepEqual(r.cozy,receipt);
  assert.deepEqual(await g.cozy(),receipt);
  const again=await g.load();
  assert.equal(again.full.bag.lf.yhTea,2);
  if (source.includes('cozy:(await')) assert.deepEqual(again.cozy,receipt);
});

test('帳號與連線分開檢查，沒有存檔、未接任務、只傳用戶端數量均不能兌換', async () => {
  const g=fixture(), {sid}=await g.load();
  assert.equal((await g.call('/save/tea')).ok,false);
  assert.equal((await g.claim(sid)).why,'save');
  const f=full();
  delete f.bag.lf.yhTea;
  await g.save(sid,f);
  assert.equal((await g.claim(sid)).why,'start');
  f.bag.lf.yhTea=2;
  await g.save(sid,f);
  assert.notEqual((await g.saved()).full.bag.lf.yhTea,2);
  const next=await g.load();
  await g.save(next.sid,full());
  assert.ok((await g.claim(sid)).other);
  assert.ok((await g.claim(next.sid,other)).other);
  assert.equal(await g.cozy(),undefined);
  assert.ok((await g.claim(next.sid)).ok);
  const second=await g.load(other);
  await g.save(second.sid,full(),other);
  assert.equal((await g.claim(second.sid,other)).already,false);
});

test('任一件缺少、數量不是正整數，都不改背包或權益', async () => {
  const g=fixture(), {sid}=await g.load();
  for(const [i,v] of [undefined,0,-1,1.5,'1',true].entries()) {
    const f=full();
    f.bag.lf.gi[keys[i%5]]=v;
    await g.save(sid,f);
    const before=await g.saved();
    assert.equal((await g.call('/save/tea',{sid,full:full()})).why,'missing');
    assert.deepEqual(await g.saved(),before);
    assert.equal(await g.cozy(),undefined);
    assert.equal(await g.st.get('YHT:'+uid),undefined);
  }
});

test('整套補齊，原有家具最多三件，地板、壁紙與地毯只解鎖一次', async () => {
  const g=fixture(), {sid}=await g.load();
  await g.st.put('cozy:'+uid,{cozya1:2, cozyf14:1, cozyd1:3, cozyd2:1, cozyd3:2, cozyd11:1});
  await g.save(sid,full());
  const r=await g.claim(sid);
  assert.ok(r.ok);
  assert.equal(r.cozy.cozyd1,3);
  assert.equal(r.cozy.cozyd2,2);
  assert.equal(r.cozy.cozyd3,3);
  assert.equal(r.cozy.cozyd11,1);
  assert.equal(r.cozy.cozyd12,1);
  assert.equal(r.cozy.cozyd13,1);
  assert.equal(r.cozy.cozyd14,undefined);
  assert.equal(r.cozy.cozya1,2);
  assert.equal(r.cozy.cozyf14,1);
});

test('並行送出、重登後再按與回溯存檔，均不重扣或重發', async () => {
  const g=fixture(), {sid}=await g.load();
  await g.save(sid,full(3));
  const previous=await g.saved();
  const results=await Promise.all(Array.from({length:4},()=>g.claim(sid)));
  assert.equal(results.filter(r=>r.ok&&!r.already).length,1);
  for(const r of results) assert.deepEqual(r.tea,inv(2));
  const next=await g.load();
  assert.ok((await g.claim(next.sid)).already);
  await g.st.put('F:'+uid,previous);
  const restored=await g.load();
  assert.equal(restored.full.bag.lf.yhTea,2);
  assert.ok((await g.claim(restored.sid)).already);
  assert.equal((await g.cozy()).cozyd1,1);
});

test('回應中斷，延遲的舊存檔不復活茶具，保留其他進度並回傳實際餘額', async () => {
  const g=fixture(), {sid}=await g.load(), f=full(2);
  await g.save(sid,f);
  const claim=await g.claim(sid);
  f.bag.coins++;
  const r=await g.save(sid,f);
  assert.ok(r.ok && r.already);
  assert.deepEqual(r.tea,inv(1));
  assert.deepEqual(r.cozy,claim.cozy);
  const {bag}= (await g.saved()).full;
  assert.equal(bag.coins,89);
  assert.equal(bag.lf.yhTea,2);
  assert.equal(bag.lf.gi[keys[1]],1);
  delete bag.lf.gi[keys[0]];
  bag.lf.gi[keys[3]]=4;
  await g.save(sid,{me:f.me,bag});
  assert.deepEqual((await g.claim(sid)).tea,{...inv(1),[keys[0]]:0,[keys[3]]:4});
});

test('交易中斷時三筆資料全數回滾，重新送出仍可正常領一次', async () => {
  const g=fixture(), {sid}=await g.load();
  await g.save(sid,full());
  const before=await g.saved();
  g.st.fail='YHT:'+uid;
  assert.match((await g.claim(sid)).error,/storage unavailable/);
  assert.deepEqual(await g.saved(),before);
  assert.equal(await g.cozy(),undefined);
  assert.equal(await g.st.get('YHT:'+uid),undefined);
  g.st.fail=null;
  assert.equal((await g.claim(sid)).already,false);
  assert.equal((await g.claim(sid)).already,true);
});

test('交件與舊的自動存檔同時送達，先後兩種順序都要保留扣件、權益與其他進度', async () => {
  for (const claimFirst of [true,false]) {
    const g=fixture(), {sid}=await g.load(), f=full();
    await g.save(sid,f);
    f.bag.coins=111;
    const claim=()=>g.claim(sid), save=()=>g.save(sid,f);
    const order=claimFirst?[claim,save]:[save,claim];
    const [a,b]=await Promise.all(order.map(fn=>fn()));
    assert.ok(a.ok && b.ok);
    const {bag}=(await g.saved()).full;
    assert.equal(bag.coins,111);
    assert.equal(bag.lf.yhTea,2);
    assert.deepEqual(bag.lf.gi,{'dig:yh_dig_01':8});
    assert.equal((await g.cozy()).cozyd1,1);
    assert.ok((await g.claim(sid)).already);
  }
});
