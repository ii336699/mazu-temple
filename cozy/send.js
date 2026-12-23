if(kind==="x"&&k.startsWith("cozy")){
 const m=/^(cozy[a-j])(0|[1-9]|1[0-4])$/.exec(k);
 if(!m||k!==b.k||to==="all"||(+m[2]===14&&m[1]!=="cozyf")||n>(+m[2]>10?1:3))return json({ok:false});
 const owner=to==="me"?uid:await this.ctx.storage.get("I:"+to);
 if(!owner)return json({ok:false,nouser:true});
 await this.ctx.storage.transaction(async tx=>{
 const key="cozy:"+owner,items=await tx.get(key)||{};
 for(let i=1;i<=(m[1]==="cozyf"?14:13);i++){
 if(+m[2]&&+m[2]!==i)continue;
 const id=m[1]+i;
 items[id]=i>10?1:Math.min(3,(items[id]|0)+n);
 }
 const gifts=await tx.get("G:"+owner)||[];
 gifts.push({g:crypto.randomUUID(),kind,k,n,from:"主委",at:Date.now()});
 await tx.put(key,items);await tx.put("G:"+owner,gifts.slice(-80));
 });
 if(to!=="me")await Promise.all(Array.from({length:HALLS},(_,h)=>this.env.HALL.get(this.env.HALL.idFromName("hall-"+h)).fetch("https://hall/giftping",{method:"POST",body:JSON.stringify({to})}).catch(()=>{})));
 return json({ok:true});
}
