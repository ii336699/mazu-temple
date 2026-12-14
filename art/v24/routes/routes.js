function addRoutes(T,scene,coast){
 const group=new T.Group(), batches=new Map(),G=-27.6
 scene.add(group)
 let seed=51,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function put(c,x,y,z,w,h,d,a=0,type=0,ry=0){
 const k=type+'-'+(c===0xffdf94)
 if(!batches.has(k))batches.set(k,[])
 batches.get(k).push([c,x,y,z,w,h,d,a,type,ry])
 }
 const red=0xb63722,ox=0x70271e,gold=0xdb9c42,iron=0x2d4142,light=0xffdf94
 function lamp(x,z,y=0,h=1.5){
 put(iron,x,y+h/2,z,.115,h,.115)
 put(iron,x,y+.12,z,.29,.24,.29)
 put(gold,x,y+h-.1,z,.21,.06,.21)
 put(iron,x,y+h,z,.39,.09,.39)
 put(light,x,y+h+.25,z,.315,.43,.315)
 for(let a of [-.15,.15])for(let b of [-.15,.15])put(iron,x+a,y+h+.25,z+b,.024,.44,.024)
 put(iron,x,y+h+.5,z,.5,.09,.5)
 put(iron,x,y+h+.59,z,.33,.12,.33)
 put(gold,x,y+h+.705,z,.095,.12,.095)
 }
 function garden(x,z,s){
 for(let i=0;i<9;i++)put([0x355640,0x577937,0x81a349,0x9fad46][i%4],x+(rand()-.5)*s,.12+rand()*.32,z+(rand()-.5)*s,.43+rand()*.6,.42+rand()*.45,.85,rand(),1)
 for(let i=0;i<7;i++)put(i%2?0xf3a28c:0xffda94,x+(rand()-.5)*s,.61+rand()*.16,z+(rand()-.5)*s,.13,.12,.13,0,1)
 }
 if(!coast){
 put(0x51793f,-51,-.23,G,54,.4,52)
 for(let j=0;j<26;j++){
 let z=G-25+j*2
 put(0x398888,-31.2,.007,z,5.6,.04,2.01)
 for(let k=0;k<7;k++)put(k%2?0x74bdb0:0x529e97,-33.6+rand()*4.8,.031,z+rand()*1.9,.1+rand()*.66,.006,.045,0,0,rand()*.4)
 for(let s of [-1,1]){
 let x=-31.2+s*2.87
 for(let k=0;k<4;k++)put(k%2?0x686f62:0x87897a,x+rand()*.56,.08,z+k*.54,.89,.4+rand()*.5,.91,rand(),1)
 if(Math.abs(z-G)>2)garden(x+s*1.12,z,1.6)
 }}
 const arc=t=>1.25*Math.sin(Math.PI*t)
 for(let i=0;i<40;i++){
 let x=-37.4+(i+.5)*.31,y=arc((i+.5)/40),a=Math.atan((arc((i+1)/40)-arc(i/40))/.31)
 put([0xaf6439,0xbf7544,0xa85b34,0xc17b4a][i%4],x,y-.055,G,.306/Math.cos(a),.118,2.19,a)
 for(let s of [-1,1]){
 for(let h of [-.16,.37,.85])put(h<0?ox:red,x,y+h,G+s*1.04,.322/Math.cos(a),h<0?.22:.093,.119,a)
 put(gold,x,y+.907,G+s*1.04,.322/Math.cos(a),.02,.099,a)
 put(ox,x,y+.57,G+s*1.04,.043,.4,.044,a)
 }}
 for(let i=0;i<=8;i++)for(let s of [-1,1]){
 let x=-37.4+i*1.55,y=arc(i/8),z=G+s*1.04
 put(red,x,y+.44,z,.164,1.21,.164)
 put(gold,x,y+.99,z,.21,.07,.21)
 put(iron,x,y+1.1,z,.185,.2,.185,0,1)
 if(i===0||i===8)lamp(x,G+s*1.45,0,.94)
 }
 for(let i=0;i<9;i++)put(i%2?0xb4afa0:0xd1c5af,-37.76-i*.69,.018,G,.661,.088,2.31)
 for(let i=0;i<4;i++)put(0xb7ac97,-43.8-i*.41,.068*(i+1),G,.42,.136*(i+1),2.8)
 for(let s of [-1,1])for(let j=0;j<5;j++)garden(-38-j*1.53,G+s*2.14,1.54)
 put(0x78964b,45,-.23,-24,42,.4,66)
 }
 // Roads use longitudinal u and transverse v in world units.
 const center=coast?60.6:29.1,half=coast?2.2:2.9,lo=coast?-118:-51,hi=coast?118:9
 function road(c,u,v,y,l,w,h){if(coast)put(c,u,y,center+v,l,h,w);else put(c,center+v,y,u,w,h,l)}
 const len=hi-lo,mid=(hi+lo)/2
 road(0x51565b,mid,0,-.07,len,half*2,.14)
 for(let s of [-1,1]){
 road(0xe1ae4e,mid,s*.104,.008,len,.074,.01)
 road(0xf3ead4,mid,s*(half-.23),.009,len,.088,.012)
 for(let i=lo;i<hi;i++){
 let gap=coast?Math.abs(i+.5)<2.5:Math.abs(i+.5-G)<1.6
 let w=coast&&s===1?1:1.2
 road([0xc2b6a4,0xccc0aa,0xd5c9b7][Math.floor(rand()*3)],i+.5,s*(half+w/2),gap?.004:.035,.987,w,.092)
 road(0x96988c,i+.5,s*(half+.066),gap?.01:.06,.98,.135,.092)
 if(i%8===0&&!gap){
 if(coast&&s===1)lamp(i,63.48,.08,1.64)
 if(!coast&&s<0){lamp(25.69,i,.08,2.28);garden(24.54,i+1,1.5)}
 }
 }}
 for(let j=-4;j<=4;j++)road(0xf7f0df,coast?0:G,j*(half-.25)/4,.021,2.65,coast?.28:.37,.016)
 for(let i=0;i<len*28;i++)road(i%2?0x63676a:0x464c50,lo+rand()*len,(rand()-.5)*half*1.91,.002,.025+rand()*.07,.034,.002)
 if(coast){
 put(0x7b9750,0,-.24,51,236,.44,12.4)
 for(let i=-116;i<118;i+=4)if(Math.abs(i)>2){
 garden(i,56.6,1.9)
 put(iron,i,.41,63.69,.114,.78,.114)
 put(gold,i,.805,63.69,.14,.065,.14)
 if(i!==-4&&i<116)for(let y of [.39,.72])put(iron,i+2,y,63.69,4,.063,.063)
 }
 for(let i=0;i<10;i++)put(0xd9bd92,0,-.125*i-.1,63.99+i*.38,4.6,.2,.389)
 for(let s of [-1,1])put(0xbca581,60.15*s,-.62,63.84,115.7,1.24,.24)
 }else{
 for(let i=0;i<6;i++)for(let j=-1;j<=1;j++)put(i%2?0xd4c3a9:0xc5b79f,33.48+i*.64,.019,G+j*.91,.631,.065,.897)
 for(let s of [-1,1])for(let j=0;j<3;j++)garden(33.73+j*1.19,G+s*2.21,1.09)
 }
 for(let list of batches.values()){
 let t=list[0],m=new T.MeshStandardMaterial({roughness:.74,emissive:t[0]===light?0xffb54c:0,emissiveIntensity:.68})
 let mesh=new T.InstancedMesh(t[8]?new T.IcosahedronGeometry(.56,1):new T.BoxGeometry(),m,list.length),o=new T.Object3D()
 list.forEach(([c,x,y,z,w,h,d,a,type,b],i)=>{o.position.set(x,y,z);o.rotation.set(0,b,a);o.scale.set(w,h,d);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,new T.Color(c).convertSRGBToLinear())})
 mesh.frustumCulled=false;mesh.receiveShadow=true;group.add(mesh)
 }
 return group
}
