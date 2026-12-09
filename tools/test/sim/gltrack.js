// WebGL memory tracker for the simulator (12/10): bytes held by textures and buffers on the GPU, as uploaded through the context.
(()=>{ const T=new Map(), B=new Map(); let bt=new Map(), bb=new Map(); const W=window.__GL={T,B,tex:0,buf:0};
  const sizeOf=(a)=>{ // texImage2D(target,level,ifmt,w,h,border,fmt,type,pixels) or (target,level,ifmt,fmt,type,source)
    if(a.length>=9||typeof a[3]==="number"&&typeof a[4]==="number"&&a.length>=8) return [a[3],a[4]]; const s=a[5]; return s?[s.naturalWidth||s.videoWidth||s.width||0,s.naturalHeight||s.videoHeight||s.height||0]:[0,0]; };
  for(const P of [window.WebGLRenderingContext&&WebGLRenderingContext.prototype,window.WebGL2RenderingContext&&WebGL2RenderingContext.prototype].filter(Boolean)){
    const o={...Object.fromEntries(["bindTexture","texImage2D","texStorage2D","compressedTexImage2D","generateMipmap","deleteTexture","bindBuffer","bufferData","deleteBuffer","activeTexture"].map(k=>[k,P[k]]))};
    let unit=0;
    P.activeTexture=function(u){ unit=u; return o.activeTexture.apply(this,arguments); };
    P.bindTexture=function(t,x){ bt.set(unit+":"+t,x); return o.bindTexture.apply(this,arguments); };
    P.texImage2D=function(t){ const x=bt.get(unit+":"+(t===this.TEXTURE_2D?t:this.TEXTURE_CUBE_MAP)); if(x&&arguments[1]===0){ const [w,h]=sizeOf(arguments); const e=T.get(x)||{b:0,w,h,faces:0}; e.w=w; e.h=h; e.faces=(t===this.TEXTURE_2D?1:Math.min(6,(e.faces||0)+1)); e.b=w*h*4*e.faces; T.set(x,e); } return o.texImage2D.apply(this,arguments); };
    if(o.texStorage2D) P.texStorage2D=function(t,lv,f,w,h){ const x=bt.get(unit+":"+t); if(x) T.set(x,{w,h,b:w*h*4*(lv>1?1.33:1),faces:1}); return o.texStorage2D.apply(this,arguments); };
    P.compressedTexImage2D=function(t,l,f,w,h,b,d){ const x=bt.get(unit+":"+t); if(x&&l===0) T.set(x,{w,h,b:(d&&d.byteLength)||w*h,faces:1,c:1}); return o.compressedTexImage2D.apply(this,arguments); };
    P.generateMipmap=function(t){ const x=bt.get(unit+":"+t); const e=x&&T.get(x); if(e&&!e.mip){ e.mip=1; e.b*=1.333; } return o.generateMipmap.apply(this,arguments); };
    P.deleteTexture=function(x){ T.delete(x); return o.deleteTexture.apply(this,arguments); };
    P.bindBuffer=function(t,x){ bb.set(t,x); return o.bindBuffer.apply(this,arguments); };
    P.bufferData=function(t,d){ const x=bb.get(t); if(x) B.set(x,typeof d==="number"?d:(d&&d.byteLength)||0); return o.bufferData.apply(this,arguments); };
    P.deleteBuffer=function(x){ B.delete(x); return o.deleteBuffer.apply(this,arguments); };
  }
  W.sum=()=>{ let t=0,b=0,n=0,big=[]; for(const e of T.values()){ t+=e.b; n++; } for(const v of B.values()) b+=v; return {texMB:+(t/1048576).toFixed(1),bufMB:+(b/1048576).toFixed(1),nTex:n,nBuf:B.size}; };
  W.hist=()=>{ const h={}; for(const e of T.values()){ const k=e.w+"x"+e.h; h[k]=(h[k]||0)+1; } return Object.entries(h).map(([k,n])=>{ const [w,hh]=k.split("x").map(Number); return [k,n,+(n*w*hh*4*1.33/1048576).toFixed(1)]; }).sort((a,b)=>b[2]-a[2]).slice(0,15); };
})();
