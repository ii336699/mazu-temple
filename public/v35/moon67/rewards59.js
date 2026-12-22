window.Hill59=(()=>{
 const base='/v35/moon67/';
 let asset;
 function furniture(T){
   if(!asset)asset=new T.GLTFLoader().loadAsync(base+'hanami58.glb?v=59').then(({scene})=>{
     scene.traverse(o=>{if(o.isMesh){
       o.material=o.material.clone();o.material.metalness=0;o.material.roughness=.72;
       o.material.emissiveMap=o.material.map;o.material.emissive.setScalar(o.name==='Lamp'?.48:.16);
     }});
     return scene;
   }).catch(e=>{asset=null;throw e});
   return asset;
 }
 function chime(T){
   const g=new T.Group(),mats={},mat=(color,metalness=.12)=>new T.MeshStandardMaterial({color,roughness:.36,metalness,side:T.DoubleSide});
   mats.brass=mat(0xb58141,.5);mats.gold=mat(0xffc868,.5);mats.moon=mat(0xffda83);mats.warm=mat(0xffda9a);
   const bellPaint=mat(0x75c6c4),silkTag=mat(0xff9a9c),TAU=Math.PI*2;
   function windBatch(geo,m,y){
     const o=new T.Mesh(geo,m);o.position.y=y;
     if(!g.children.length){o.scale.y=.36;o.position.y=.25}
     g.add(o);
   }
    windBatch(new T.CylinderGeometry(.012,.012,1,4),mats.brass,0);
 windBatch(new T.SphereGeometry(.185,12,7,0,TAU,0,1.98),bellPaint,0,true);
 windBatch(new T.TorusGeometry(.171,.018,5,14).rotateX(Math.PI/2),mats.gold,-.073);
 windBatch(new T.SphereGeometry(.044,7,4),mats.warm,-.153);
 windBatch(new T.CylinderGeometry(.009,.009,.252,4),mats.brass,-.242);
 windBatch(new T.BoxGeometry(.136,.49,.012),silkTag,-.578,true,true);
 windBatch(new T.BoxGeometry(.14,.041,.014),mats.gold,-.728,false,true);
 windBatch(new T.OctahedronGeometry(.051),mats.moon,-.49,false,true);
 windBatch(new T.TorusGeometry(.136,.012,4,12).rotateX(Math.PI/2),mats.brass,.117);

   return g;
 }
 function tail(T){
   const g=new T.Group(),path=new T.CatmullRomCurve3([[0,0,0],[.08,-.079,-.15],[.21,-.075,-.33],[.31,.044,-.43],[.34,.22,-.45],[.30,.344,-.49]].map(v=>new T.Vector3(...v)));
   const geo=new T.TubeGeometry(path,32,1,16,false),pos=geo.attributes.position,cols=[];
   const pearl=new T.Color(0xe9ecff).convertSRGBToLinear(),root=new T.Color(0xa2afcc).convertSRGBToLinear();
   for(let j=0;j<pos.count;j++){
     const t=Math.floor(j/17)/32,a=j%17*Math.PI/8,p=path.getPointAt(t),r=(.035*(1-t)+.149*Math.pow(Math.sin(t*Math.PI),.8)*(.53+.85*t))*(1+.047*Math.cos(6*a+3*t));
     const v=new T.Vector3().fromBufferAttribute(pos,j).sub(p).multiplyScalar(r).add(p);
     pos.setXYZ(j,v.x,v.y,v.z);
     cols.push(...root.clone().lerp(pearl,Math.min(1,.22+t+.07*Math.cos(a*6+3*t))).multiplyScalar(t>.7+.045*Math.sin(a*5)?1.36:1).toArray());
   }
   geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals();
   const fur=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,emissive:0x28304c,roughness:.84}));
   g.add(fur);
   const shell=new T.Mesh(geo,new T.MeshBasicMaterial({transparent:true,opacity:.15,side:T.BackSide,color:0xc8ddff,blending:T.AdditiveBlending,depthWrite:false}));
   shell.scale.setScalar(1.055);g.add(shell);g.position.set(0,.09,-.132);
   g.traverse(o=>o.userData.noMerge=true);return g;
 }
 function moon(o){
   o.traverse(m=>{
     if(!m.isMesh||!m.material.map)return;
     const mat=m.material=m.material.clone();
     mat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>',
       '#include <emissivemap_fragment>\nfloat gold59=smoothstep(.055,.32,diffuseColor.r-diffuseColor.b)*smoothstep(.21,.59,diffuseColor.g);totalEmissiveRadiance+=gold59*vec3(.81,.55,.18);')};
     mat.customProgramCacheKey=()=> 'moon59';
   });
 }
 return {base,tail,chime,moon,furniture};
})();

Hill59.effects=function(T,scene,only,g){
   const shape=new T.Shape();shape.moveTo(0,-1);shape.bezierCurveTo(-1.15,.1,-.56,1.43,0,.67);
   shape.bezierCurveTo(.56,1.43,1.15,.1,0,-1);
   const petals=new T.InstancedMesh(new T.ShapeGeometry(shape,5),new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,opacity:.92,depthWrite:false}),23);
   const tmp=new T.Object3D();
   for(let i=0;i<petals.count;i++)petals.setColorAt(i,new T.Color(i%3?0xff89ac:0xffe9ef).convertSRGBToLinear());
   const n=9,geo=new T.BufferGeometry(),xyz=new T.BufferAttribute(new Float32Array(n*3),3),intensity=new T.BufferAttribute(new Float32Array(n),1);
   geo.setAttribute('position',xyz);geo.setAttribute('pulse',intensity);
   const flies=new T.Points(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
     vertexShader:'attribute float pulse; varying float f;void main(){f=pulse;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp((180.+f*112.)/max(1.,-p.z),6.,64.);}',
     fragmentShader:'varying float f;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.84,1.,.21)+vec3(.16,0.,.5)*exp(-r*r*88.),f*(1.6*exp(-r*r*80.)+.55*exp(-r*r*6.)));}'}));
   petals.frustumCulled=flies.frustumCulled=false;if(!only||only==='Bed')scene.add(petals);
   if(!only||only==='Lamp')scene.add(flies);
   const update=()=>{
     const t=performance.now()*.001;
     for(let i=0;i<petals.count;i++){
       const a=i*2.4+t,b=(i*.618+t*(.145+i%4*.017))%1;
       tmp.position.set(.17+.184*Math.sin(i*6.91)+.031*Math.cos(a*1.4),.16+.255*(1-b),-.19+.102*Math.cos(i*2.1)+.024*Math.sin(a));
       tmp.rotation.set(.5+.9*Math.sin(a),a*1.36,a*.91);
       tmp.scale.setScalar((.008+i%4*.0018)*Math.min(1,b*7,(1-b)*9));
       tmp.updateMatrix();petals.setMatrixAt(i,tmp.matrix);
     }
     petals.instanceMatrix.needsUpdate=true;
     for(let i=0;i<n;i++){
       const a=i*2.4+t*(.54+i%4*.13),r=.081+.045*Math.sin(1.37*a+i);
       xyz.setXYZ(i,.09+r*Math.cos(a),.21+.085*Math.sin(1.8*a)+.024*Math.cos(4*a),.24+r*Math.sin(a));
       intensity.setX(i,.21+.79*Math.pow(.5+.5*Math.sin(2.35*a+i),2));
     }
     xyz.needsUpdate=intensity.needsUpdate=true;
   };
   (only==='Lamp'?flies:petals).onBeforeRender=update;
   if(only){update();return}
   g.align58=()=>{
     for(const child of scene.children){
       const key=child===petals?'Bed':child===flies?'Lamp':child.name;
       child.position.y=(g.offsets58?.[key]||0)/scene.scale.y;
     }
   };
   g.align58();update();

};
window.hanami58=function(T,g,failed){
 Hill59.furniture(T).then(src=>{
   const scene=src.clone();scene.scale.setScalar(4.35);
   if(g.name==='行旅珍藏 moon_complete50')scene.remove(scene.getObjectByName('Bench'));
   g.add(scene);Hill59.effects(T,scene,null,g);
 }).catch(failed);
};
