'use strict'

/* Post-build companion to the existing Silk, Prism, and Couture wardrobe.
   The base avatar is still drawn if an optional model cannot be loaded. */
module.exports = function installCoats(h) {
  const mark='/* ny27:coats-v1 */'
  if(h.includes(mark))return h
  function patch(key,value,n=1) {
    const parts=h.split(key)
    if(parts.length!==n+1)throw Error('NY27 coat anchor changed: '+key)
    h=parts.join(value)
  }
  if((h.match(/\bSTYLES\.push\(/g)||[]).length!==3)throw Error('Check NY27 style slots 89 and 90')
  patch('STYLES.push(...CoutureGift.names);',"STYLES.push(...CoutureGift.names);\n"+mark+"\nSTYLES.push('霧銀黑貂大衣','莓紅雪絨皮草大衣');")
  patch('class Avatar{','const NY27Coats=('+makeCoats.toString()+')(T);\nclass Avatar{')
  patch('CoutureVisual.clear(this);','NY27Coats.clear(this); CoutureVisual.clear(this);',2)
  patch('if(CoutureVisual.style(silk)||silk===76||','if(NY27Coats.style(silk)||CoutureVisual.style(silk)||silk===76||')
  patch('if(CoutureVisual.style(silk))CoutureVisual.outfit(this,silk);',
        'if(NY27Coats.style(silk))NY27Coats.fit(this,silk);else if(CoutureVisual.style(silk))CoutureVisual.outfit(this,silk);')
  /* Only change the resting angle. The game still poses hands for prayer,
     riding, sitting, dances, lifting an umbrella and holding objects. */
  patch('this.arms[0].rotation.z=-.12*(1-pray)+.4*pray; this.arms[1].rotation.z=.12*(1-pray)-.4*pray;',
        'const spread27=this._coat27?.spread||.12; this.arms[0].rotation.z=-spread27*(1-pray)+.4*pray; this.arms[1].rotation.z=spread27*(1-pray)-.4*pray;')
  patch('if(this._coutureHat||this._coutureBack||this._coutureCloth)CoutureVisual.tick(',
        'if(this._coat27?.ankles)NY27Coats.step(this,stride);\n    if(this._coutureHat||this._coutureBack||this._coutureCloth)CoutureVisual.tick(')
  return h
}

function makeCoats(T) {
  const style=v=>v===89||v===90
  const boots=new Map()
  const color=c=>T.ColorManagement?.enabled?new T.Color(c):new T.Color(c).convertSRGBToLinear()

  /* Matching boots from the two previews. Bake each foot into a single
     vertex-coloured draw once, then share its buffers between players. */
  function shoe(noir,sign){
    const key=noir?sign:sign*2
    if(!boots.has(key)){
      const P=[],C=[],N=[],I=[]
      function append(g,c,x=0,y=0,z=0,sx=1,sy=1,sz=1,ring=false){
        g.scale(sx,sy,sz)
        if(ring)g.rotateX(Math.PI/2)
        g.translate(x,y,z)
        const n=P.length/3, rgb=c&&color(c).toArray()
        const a=g.attributes
        P.push(...a.position.array)
        N.push(...a.normal.array)
        if(a.color)C.push(...a.color.array)
        else for(let j=0;j<a.position.count;j++)C.push(...rgb)
        for(const v of g.index.array)I.push(v+n)
        g.dispose()
      }
      if(noir)ankleBoot(append,sign)
      else {
        append(new T.LatheGeometry([[.058,-.169],[.065,-.168],[.07,-.181],[.068,-.205],[.066,-.251],[.067,-.297],[0,-.302]].map(p=>new T.Vector2(...p)).reverse(),16),'#8b412d')
        append(new T.TorusGeometry(.066,.014,7,16),'#ffead1',0,-.179,0,1,1,1,true)
        append(new T.TorusGeometry(.068,.004,5,16),'#ffbd56',0,-.209,0,1,1,1,true)
        append(new T.SphereGeometry(1,14,8),'#8b412d',0,-.281,.032,.074,.048,.099)
        append(new T.CylinderGeometry(.073,.071,.019,16),'#472338',0,-.322,.031,1,1,1.35)
        append(new T.SphereGeometry(1,8,6),'#ffbd56',sign*.035,-.21,.059,.013,.014,.009)
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(P,3))
      g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
      g.setAttribute('color',new T.Float32BufferAttribute(C,3))
      g.setIndex(I)
      g.translate(0,.228,0)
      const boot=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:noir?.48:.65}))
      boot.position.y=-.228
      boot.name='NY27Boot'
      const trouser=new T.Mesh(new T.CylinderGeometry(.068,.062,.24,12),new T.MeshStandardMaterial({color:color(noir?'#191a20':'#343048'),roughness:.88}))
      trouser.position.y=-.12
      trouser.name='NY27Leg'
      const pair=new T.Group()
      pair.add(trouser,boot)
      protect(pair)
      boots.set(key,pair)
    }
    return boots.get(key).clone()
  }

  function ankleBoot(addBatch,sign){
    const channels=[0,1,2].map(()=>({P:[],C:[],I:[]}));
    const colorMap=new Map();
    function append(k,x,y,z,c){
      const batch=channels[k];
      if(!colorMap.has(c))colorMap.set(c,color(c).toArray());
      batch.P.push(sign*x,y,z);batch.C.push(...colorMap.get(c));return batch.P.length/3-1;
    }
    const tri=(k,a,b,c)=>channels[k].I.push(a,sign>0?b:c,sign>0?c:b);
    function grid(k,n,m,closed,fn,flip=false){
      const first=channels[k].P.length/3;
      for(let i=0;i<m;i++)for(let j=0;j<n;j++){
        const a=append(k,...fn(i,j));
        if(i<m-1&&(closed||j<n-1)){
          const b=first+i*n+(j+1)%n;
          if(flip){tri(k,a,a+n,b);tri(k,b,a+n,b+n)}
          else{tri(k,a,b,a+n);tri(k,b,b+n,a+n)}
        }
      }
    }
    /* y, half width, back, toe, squareness, color, toe rocker */
    const last=[
      [-.297,.070,-.071,.141,.75,'#17181e',.005],
      [-.291,.070,-.071,.142,.75,'#26272e',.005],
      [-.279,.069,-.071,.141,.77,'#202126',.005],
      [-.267,.068,-.070,.134,.79,'#222329',.004],
      [-.258,.066,-.069,.120,.84,'#202126',.002],
      [-.248,.064,-.068,.092,.9,'#1e1f23'],
      [-.235,.062,-.066,.071,.94,'#16181c'],
      [-.228,.063,-.066,.070,.97,'#22242a'],
      [-.221,.062,-.065,.068,.99,'#26262a'],
      [-.205,.065,-.066,.065,1,'#1d1e24'],
      [-.172,.069,-.068,.068,1,'#23252b'],
      [-.166,.069,-.068,.068,1,'#16191e']
    ];
    function sample(r,t,out=0,color){
      const [y,w,back,front,p,c,rock=0]=r,a=Math.sin(t),b=Math.cos(t),z=(back+front)*.5+Math.sign(b)*Math.pow(Math.abs(b),p)*(front-back)*.5;
      const x=w*Math.sign(a)*Math.pow(Math.abs(a),p)*(1-.085*Math.max(0,b));
      return [x+out*a,y+rock*Math.max(0,b)**2,z+out*b,color||c];
    }
    const tau=Math.PI*2;
    function wrap(k,rows,N=16){grid(k,N,rows.length,true,(i,j)=>sample(rows[i],j*tau/N))}
    wrap(0,last);
    wrap(0,[[-.174,.0695,-.069,.069,1,'#101116'],[-.171,.071,-.071,.071,1,'#40414a'],[-.165,.071,-.071,.071,1,'#222329'],[-.162,.067,-.067,.067,1,'#383a40'],[-.164,.059,-.059,.059,1,'#181919']],16);
    /* Raised rear-quarter leather panel, curved front seam and a narrow edge stitch. */
    const angles=[1.04,1.05,1.12,1.24,1.32,1.37,1.38,1.375,1.35,1.30,1.24];
    grid(0,12,11,false,(i,j)=>sample(last[i],angles[i]+(tau-2*angles[i])*j/11,.0018,'#14171c'));
    for(let side of [-1,1]){
      grid(0,3,11,false,(i,j)=>sample(last[i],side*angles[i]+.021*(j-1),[.0015,.0028,.0015][j],j===1?'#55565a':'#161619'));
    }
    /* Sculpted sole with a lighter, recessed welt and sawtooth tread. */
    wrap(1,[[-.3255,0,.03,.03,1,'#0b0b10'],[-.3255,.073,-.075,.144,.77,'#101017',.005],[-.322,.076,-.078,.148,.76,'#17171c',.005],[-.308,.076,-.078,.148,.76,'#121319',.005],[-.306,.074,-.076,.146,.76,'#07080b',.005],[-.302,.075,-.076,.146,.76,'#18191e',.005],[-.300,.077,-.078,.148,.76,'#303138',.005],[-.296,.076,-.077,.147,.76,'#2d2e35',.005],[-.294,.069,-.070,.139,.76,'#17181e',.005]]);
    for(let n=0;n<12;n++){
      const z=-.065+.0179*n,h=.066*Math.pow(1-Math.pow(Math.abs((z-.034)/.109),2.5),.43);
      const rocker=.004*Math.max(0,z/.14)**3;
      wrap(1,[[-.3315+rocker,0,z,z,1,'#08090c'],[-.3315+rocker,h,z-.0058,z+.0058,.42,'#0b0b0e'],[-.323+rocker,h+.003,z-.0075,z+.0075,.42,'#202125']],8);
    }
    /* Zipper on the outer ankle. The surround follows the vamp, with a brushed metal tab. */
    const zip=(i,da,depth,color)=>sample(last[i],.775+.032*(10-i)+da,depth,color);
    const trim=(k,angle,depth,color)=>grid(k,2,8,false,(i,j)=>zip(i+3,angle[0]+angle[1]*j,depth,color));
    trim(0,[-.103,.206],.0014,'#090b10');
    trim(2,[-.037,.074],.0022,'#777e88');
    for(let edge of [-.1,.1])trim(0,[edge-.016,.032],.0026,'#474851');
    for(let k=0;k<12;k++){
      const i=4+Math.floor(k/2),u=.12+(k%2)*.5;
      grid(2,2,2,false,(dy,j)=>{
        const [x,y,z]=zip(i,j*.08-.04,.00325),q=zip(i+1,j*.08-.04,.00325),f=u+.17*dy;
        return [x+(q[0]-x)*f,y+(q[1]-y)*f,z+(q[2]-z)*f,'#c2c7cc'];
      });
    }
    const [X,Y,Z]=zip(10,0,.005);
    /* The zipper slider bridges the teeth and the pendant pull. */
    grid(2,8,5,true,(i,j)=>{
      const angle=tau*j/8,b=[0,.0046,.0065,.0057,0][i],y=[-.009,-.008,-.005,-.001,0][i];
      const w=b*Math.sin(angle),d=b*Math.cos(angle)-.0015;
      return [X+.71*(w+d),Y+y,Z+.71*(d-w),i===2?'#e8edf1':'#646b72'];
    });
    grid(2,8,6,true,(i,j)=>{
      const t=tau*j/8,b=[0,.005,.0062,.006,.004,0][i],y=[-.031,-.031,-.029,-.006,-.003,-.003][i],d=.001-.165*y;
      const w=b*Math.sign(Math.sin(t))*Math.abs(Math.sin(t))**.48,a=d+.44*b*Math.cos(t);
      return [X+.71*(w+a),Y+y,Z+.71*(a-w),i===3?'#e9edf0':'#8f98a2'];
    });
    channels.forEach(({P,C,I},k)=>{
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(P,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(C,3));geo.setIndex(I);geo.computeVertexNormals();
      addBatch(geo);
    });
  }

  function protect(root){
    root.traverse(o=>{
      o.userData.noMerge=o.userData.noBake=1
      if(!o.isMesh)return
      o.userData.shared=1
      for(const mat of [].concat(o.material||[])){
        mat.userData.noSnow=1
        if(typeof MAPON!=='undefined'&&MAPON&&!mat.userData.look){
          mat.userData.look=1
          mat.needsUpdate=true
        }
      }
    })
  }

  function clear(av){
    const rec=av._coat27
    if(!rec)return
    av._coat27=null
    for(const node of rec.nodes)node.parent?.remove(node)
    for(const [obj,visible] of rec.old)obj.visible=visible
    for(const [arm,pos,rz] of rec.pose){
      arm.position.copy(pos)
      arm.rotation.z=rz
    }
  }

  function fit(av,v){
    clear(av)
    const noir=v===89
    const key=noir?'noir':'red'
    const torso=av.torso
    const old=[]
    function fallback(o){
      /* Pending pieces must not enter another player's combined body. */
      o.userData.noBake=o.userData.noMerge=1
      old.push([o,o.visible])
    }
    for(const o of torso.children)if(o.name.startsWith('outfit-'))fallback(o)
    for(let j=0;j<2;j++){
      const hand=av.hands[j]
      hand.userData.noBake=1
      for(const node of av.arms[j].children)if(node.isMesh&&node!==hand)fallback(node)
      for(const node of av.legs[j].children)if(node.isMesh)fallback(node)
    }
    const rec=av._coat27={old,nodes:[],pose:[],spread:noir?.258:.30}
    function attach(model){
      if(av._coat27!==rec||av.torso!==torso)return false
      const sleeves=['SleeveNeg','SleevePos'].map(name=>model.getObjectByName(name))
      if(!model.getObjectByName('Coat')||!sleeves.every(Boolean))throw Error('Incomplete NY27 model: '+key)
      const pairs=[shoe(noir,-1),shoe(noir,1)]
      protect(model)
      rec.nodes=[model,...sleeves,...pairs]
      rec.ankles=noir?pairs.map(pair=>pair.getObjectByName('NY27Boot')):null
      for(const [obj] of old)obj.visible=false
      torso.add(model)
      for(let j=0;j<2;j++){
        const arm=av.arms[j],sleeve=sleeves[j],s=j?1:-1
        rec.pose.push([arm,arm.position.clone(),arm.rotation.z])
        arm.position.set((noir?.195:.19)*s,noir?.363:.37,0)
        if(arm.rotation.z===0||arm.rotation.z===s*.12)arm.rotation.z=s*rec.spread
        sleeve.position.set(0,0,0)
        sleeve.quaternion.identity()
        arm.add(sleeve)
        av.legs[j].add(pairs[j])
      }
      return true
    }
    function failed(e){
      if(av._coat27!==rec)return false
      clear(av)
      console.warn('NY27 coat unavailable',key,e)
      return false
    }
    try{
      const cached=window.NY27.clone(key)
      rec.ready=cached?Promise.resolve(attach(cached)):window.NY27.load(key).then(attach).catch(failed)
    }catch(e){failed(e)}
  }

  function step(av,stride){
    const shoes=av._coat27.ankles
    for(let i=0;i<2;i++){
      const angle=av.legs[i].rotation.x
      shoes[i].rotation.x=stride&&Math.abs(angle)<=.56?-.78*angle:0
    }
  }

  return {style,fit,clear,step}
}
