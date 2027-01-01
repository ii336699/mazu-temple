'use strict'

// Reuse the live face painter for the styles that predate the WebP atlases.
// The actor keeps its own fit, brow and cheek transforms. The buttons draw
// only the feature, with the same round strokes, ink and pupil highlights.
module.exports=function facePictures(h){
  function patch(from,to){
    const i=h.indexOf(from)
    if(i<0||i!==h.lastIndexOf(from))throw Error('Face picture anchor changed: '+from.slice(0,65))
    h=h.slice(0,i)+to+h.slice(i+from.length)
  }
  function share(first,last,signature){
    const a=h.indexOf(first,h.indexOf('function faceTexture(')),b=h.indexOf(last,a)
    if(a<0||b<a||b-a>8192)throw Error('Missing face painter: '+signature)
    const code=h.slice(a,b+last.length)
    patch(code,signature+';')
    return 'function '+signature+'{\n'+code+'\n}\n'
  }
  const drawEye=share('if(l[7]===0){ x.beginPath();','if(l[7]>=15) premEye(x,l[7],ex,ey,s,ink);','classicEyeInk(x,l,ex,ey,s,ink)')
  const drawMouth=share('if(l[9]===0){ x.beginPath();','if(l[9]>=4) premMouth(x,l[9],cx,my,ink);','classicMouthInk(x,l,cx,my,ink)')
  const helpers=`
const classicFaceTiles=new Map();
function classicFaceBG(eye,n){
  const key=(eye?"e":"m")+n;
  if(classicFaceTiles.has(key))return classicFaceTiles.get(key);
  const c=document.createElement("canvas"),l=[],ink="#2a1a14";
  c.width=eye?192:144;c.height=96;
  const x=c.getContext("2d");
  x.lineCap=x.lineJoin="round";x.fillStyle=x.strokeStyle=ink;
  x.translate(c.width/2,c.height/2);
  if(eye){
    l[7]=n;
    x.scale(2,2);
    for(const side of [-1,1]){
      x.save();classicEyeInk(x,l,side*26,n===12?-4:0,side,ink);x.restore();
    }
  }else{
    l[9]=n;
    x.scale(3,3);x.lineWidth=3.2;classicMouthInk(x,l,0,0,ink);
  }
  const bg="url("+c.toDataURL()+") center / contain no-repeat";
  c.width=c.height=0;
  classicFaceTiles.set(key,bg);
  return bg;
}
function classicFaceSpan(k,n,skin,small){
  const eye=k==="e",h=small?32:48,w=h*(eye?2:1.5);
  const layout=small?"display:block;margin:0 auto 2px;border-radius:6px;":"flex:none;border-radius:10px;";
  return '<span style="'+layout+'width:'+w+'px;height:'+h+'px;background:'+skin+' '+classicFaceBG(eye,n)+'"></span>';
}
`
  const anchor='function faceTexture(l,lo,pf=FPF){'
  patch(anchor,drawEye+drawMouth+helpers+anchor)
  // A slow atlas must not force the entire list back to text-only buttons.
  patch('if(!im) return chipRow(label,idx,names.map(n=>n.replace("💄 ",""))); const tw=E?88:66, th=44, src=im.src,',
    'const tw=E?88:66, th=44, src=im?.src||(E?"face/eyes.webp":"face/mouths.webp"),')
  const a=h.indexOf('if(i<base&&!is2) return ',h.indexOf('function picRow(')),b=h.indexOf('const t=i-base;',a)
  if(a<0||b<a||b-a>400)throw Error('Missing old face button')
  patch(h.slice(a,b),'')
  patch('is2?fv2BG(E,i,tw,th,3):','is2?fv2BG(E,i,tw,th,3):i<base?classicFaceBG(E,i):')
  for(const [kind,val,skin,small] of [['c','n','SKIN[me.look[0]]||SKIN[0]',true],['k','n','sk',false]]){
    const fv='if(FV2['+kind+'+'+val+']) return fv2Preview('+kind+','+val+','+skin+','+small+');'
    patch(fv,fv+' if(('+kind+'==="e"&&n<EYE_PIC)||('+kind+'==="m"&&n<MOUTH_PIC))return classicFaceSpan('+kind+',n,'+skin+','+small+');')
  }
  return h
}
