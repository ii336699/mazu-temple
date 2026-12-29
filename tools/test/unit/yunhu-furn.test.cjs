/* 雲湖七件家具的編號：跟正式站一樣把每一段（加廚房衛浴、跨年禮包）組裝起來，再真的跑一次家具清單。
   家具是照位置存檔的，前面多一件或少一件，所有人家裡的東西都會變成別的。
     node tools/test/unit/yunhu-furn.test.cjs            → 只看 yunhu-live 這份
     node tools/test/unit/yunhu-furn.test.cjs origin/main → 順便跟正式站比：0–506 要一模一樣 */
const fs=require('fs'),cp=require('child_process'),os=require('os'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve(__dirname,'../../..'),env={...process.env};delete env.CF_WORKERS_BRANCH;
function list(from){const d=fs.mkdtempSync(os.tmpdir()+'/yf');try{
 const need=['atelier-v2','cozy','prism','couture','hair-c6','hearth','newyear27','src','public/ny27','public/index.html','public/hair3-tianhou6.glb','public/v35/town/homes.js'];
 if(from)cp.execSync(`git archive ${from} ${need.join(' ')} | tar -x -C ${d}`,{cwd:root,shell:'/bin/bash'});
 else for(const f of need){fs.mkdirSync(path.dirname(path.join(d,f)),{recursive:true});cp.execSync(`cp -r "${path.join(root,f)}" "${path.join(d,f)}"`)}
 for(const b of ['atelier-v2','cozy','prism','couture','hair-c6','newyear27'])cp.execSync(`node ${b}/build.cjs`,{cwd:d,env,stdio:'pipe'});
 const h=fs.readFileSync(d+'/public/index.html','utf8'),a=h.indexOf('ROOMX=(()=>{'),k=h.indexOf('const LAMPM={};',a),y=h.indexOf('FURN.push(...[{"id":"yunhu01"',k),b=y<0?k:h.indexOf('\n',y);
 return JSON.parse(vm.runInNewContext(h.slice(a,b)+'\nreturn JSON.stringify(FURN.map(f=>[f.id,f.n]));})();',{window:{},T:new Proxy(function(){},{get:()=>function(){}})},{timeout:5000}))}finally{fs.rmSync(d,{recursive:true,force:true})}}
const F=list();
assert.equal(F.length,514,'家具總數變了：'+F.length+'。新的要接在雲湖後面，再改這裡的數字');
assert.equal(F[479][0],'lamp08');assert.equal(F[506][0],'ny27lamp','跨年禮包的燈要在 506，伺服器認這個號碼');assert.equal(new Set(F.map(f=>f[0])).size,F.length,'有重複的家具編號');
for(let i=0;i<7;i++)assert.equal(F[507+i][0],'yunhu0'+(i+1));
if(process.argv[2]){const L=list(process.argv[2]),n=Math.min(507,L.length);assert.deepEqual(F.slice(0,n),L.slice(0,n));console.log('跟 '+process.argv[2]+' 的 0–'+(n-1)+' 一模一樣')}
console.log('雲湖家具 OK：'+F.slice(507).map((f,i)=>507+i+' '+f[1]).join('、'));
