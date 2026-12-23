// Mirror the catalog offsets verified by build.cjs. Gift receipts never come from a client's save.
if(full.bag.room && typeof full.bag.room==="object"){
 const room=full.bag.room, granted=await this.ctx.storage.get("cozy:"+uid)||{};
 const code=j=>"cozy"+"abcdefghij"[j];
 const filter=rows=>{
 const counts={};
 return rows.filter(t=>{
 const ix=Number(t?.[0])-352;
 if(ix<0||ix>=100)return true;
 const id=code(Math.floor(ix/10))+(ix%10+1);
 counts[id]=(counts[id]||0)+1;
 return counts[id]<=(granted[id]|0)
 });
 };
 if(room.inv&&typeof room.inv==="object")for(let i=0;i<100;i++){
 const n=granted[code(Math.floor(i/10))+(i%10+1)]|0;
 if(n)room.inv[352+i]=n;else delete room.inv[352+i];
 }
 if(Array.isArray(room.it))room.it=filter(room.it);
 if(Array.isArray(room.prev))room.prev=filter(room.prev);
 const ok=(k,i)=>{const j=Number(i)-(k==="r"?18:11);return !(j>=0&&j<10)||!!granted[code(j)+({f:11,w:12,r:13})[k]]};
 if(!ok("f",room.f)||(+room.f===21&&!granted.cozyf14))room.f=0;
 if(!ok("w",room.w))room.w=0;
 if(!ok("r",room.r))room.r=-1;
 if(Array.isArray(room.ru))room.ru=room.ru.filter(o=>ok("r",o?.r));
}
