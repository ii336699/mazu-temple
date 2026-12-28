// 跨年煙火的伺服器測試：跟 dan.mjs 同一個資料夾，先跑 dan.mjs（會產生 w.mjs）再跑這個
import { Miniflare } from "miniflare"; import fs from "fs";
fs.rmSync(process.cwd()+"/dny",{recursive:true,force:true});
const mk=()=>new Miniflare({modules:true,scriptPath:process.cwd()+"/w.mjs",compatibilityDate:"2025-09-24",durableObjects:{HALL:{className:"Hall",useSQLite:true},LOBBY:{className:"Lobby",useSQLite:true}},durableObjectsPersist:process.cwd()+"/dny",bindings:{ADMIN_KEY:"boss-secret"},serviceBindings:{ASSETS:()=>new Response("a",{status:404})}});
let mf=mk(); const c=async(p,b,k="boss-secret")=>(await mf.dispatchFetch("http://x"+p,{method:b?"POST":"GET",headers:{"content-type":"application/json","x-key":k},body:b&&JSON.stringify(b)})).json();
const ok=(n,v,d)=>console.log(v?"✓":"✗",n,v?"":JSON.stringify(d));
let j=await c("/schedule"), L=j.items||j.list||[], e=L.find(x=>x.id==="ny27"); ok("跨年場已自動排好",e&&e.sh===4&&e.at===Date.UTC(2026,11,31,15,59,50),j);
j=await c("/schedule",{items:L}); e=(j.items||[]).find(x=>x.id==="ny27"); ok("主委存檔後仍是跨年場",e&&e.sh===4,j);
j=await c("/fireworks",{sh:4},"bad"); ok("沒密碼不能放",!j.ok,j);
j=await c("/fireworks",{sh:1}); ok("先放春櫻",j.ok,j); j=await c("/fireworks",{sh:2}); ok("別的場次會說還沒放完",j.busy,j); j=await c("/fireworks",{sh:4}); ok("跨年場照放",j.ok,j);
j=await c("/schedule",{items:L.filter(x=>x.id!=="ny27")}); await mf.dispose(); mf=mk(); j=await c("/schedule"); ok("刪掉後重開不會再長回來",!(j.items||[]).some(x=>x.id==="ny27"),j); await mf.dispose();
