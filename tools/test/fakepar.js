/* 模擬的瀏覽器沒有「背景準備材質」的功能（KHR_parallel_shader_compile），這裡做一個假的：連結後 160 毫秒才說做好了；
   還沒好就硬要用，真的瀏覽器會整個停下來等，這裡就記一次（__fk.sync）和是誰要的（__fk.syncAt） */
(()=>{ const D=window.__fkms||160, F=window.__fk={sync:0,syncAt:[],links:0,polls:0}; const P=(window.WebGL2RenderingContext||{}).prototype, P1=(window.WebGLRenderingContext||{}).prototype;
 for(const p of [P,P1]){ if(!p) continue; const ge=p.getExtension, lp=p.linkProgram, gp=p.getProgramParameter, gl=p.getUniformLocation, ga=p.getAttribLocation, gi=p.getProgramInfoLog, up=p.useProgram;
  const EXT={COMPLETION_STATUS_KHR:0x91B1}, at=new WeakMap(); let last=0;
  p.getExtension=function(n){ return n==='KHR_parallel_shader_compile'?EXT:ge.call(this,n); };
  p.linkProgram=function(q){ F.links++; const now=performance.now(); last=Math.max(now,last)+D/4; at.set(q,Math.max(now+D,last)); return lp.call(this,q); };
  const force=q=>{ const t=at.get(q); if(t&&performance.now()<t){ F.sync++; if(F.syncAt.length<60) F.syncAt.push(String(Error().stack).split('\n').slice(3,9).map(x=>x.trim().replace(/https?:..[^/]*/,'').slice(0,70)).join('<')); at.set(q,0); } };
  p.getProgramParameter=function(q,k){ if(k===0x91B1){ F.polls++; return performance.now()>=(at.get(q)||0); } force(q); return gp.call(this,q,k); };
  p.getUniformLocation=function(q,n){ force(q); return gl.call(this,q,n); }; p.getAttribLocation=function(q,n){ force(q); return ga.call(this,q,n); }; p.getProgramInfoLog=function(q){ force(q); return gi.call(this,q); }; p.useProgram=function(q){ if(q) force(q); return up.call(this,q); };
 } })();
