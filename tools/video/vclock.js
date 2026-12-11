/* virtual clock for filming: __V.on(startMs) freezes real time; __V.step(ms) moves time on and runs one animation frame */
(()=>{ const P=performance, rNow=P.now.bind(P), RD=Date, rDate=RD.now.bind(RD), rRAF=window.requestAnimationFrame.bind(window);
  let virt=false, vt=0, vd=0; const q=[];
  class VD extends RD{ constructor(...a){ if(a.length===0) super(virt?vd:rDate()); else super(...a); } static now(){ return virt?vd:rDate(); } }
  window.Date=VD;
  P.now=()=>virt?vt:rNow();
  window.requestAnimationFrame=f=>{ if(virt){ q.push(f); return q.length; } return rRAF(t=>{ if(virt) q.push(f); else f(t); }); };
  window.__V={ on(d){ if(!virt){ vt=rNow(); virt=true; } if(d!=null) vd=d; else if(!vd) vd=rDate(); },
    step(ms){ vt+=ms; vd+=ms; const c=q.splice(0); for(const f of c){ try{ f(vt); }catch(e){ console.error(e); } } return c.length; },
    off(){ virt=false; const c=q.splice(0); c.forEach(f=>rRAF(f)); }, get t(){ return vt; }, get d(){ return vd; } };
  try{ localStorage.setItem("mz.q",JSON.stringify("high")); }catch(e){}
})();
