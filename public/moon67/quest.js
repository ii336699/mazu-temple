async function mountMoon(T,scene,zone,progress=()=>{}){
 const loader=new T.GLTFLoader(),group=new T.Group();scene.add(group);
 const models={},D=zone.story;
 const specs=[
 ['Shiming-II',-3.04,2.3,1.64],['TeaKeeper',-21,80.65,1.15],['Astronomer',63.4,-27.35,1.47],['Mochi',40,-66.2,1.3],['Feather',-71,-13.8,1.8],['Trail',-77.9,-36.2,3.3],['SproutLight',-78.8,-37.2,1.5],['TunedChime',-70,-14,1.4],['FireflyLamp',-33,-69,1.25],['RiceBall',-79,-36,1.5],['Clipping',-31.36,-69,1.25],['Antlers',-22,81.2,1.3],['FoxTail',-80,-37.3,1.15],['Shard1',52,-59,1.5],['Shard2',51,-60,1.5],['Shard3',50,-61,1.5],['Altar',0,45,1.3],['Dango',0,45,1.25],['Susuki',-.61,45,1.25],['FestivalLight',.63,45,1.28],['Lunchbox',-32,-68.8,1.5],['MirrorGate',55,38.45,1],['MoonFish',54,36,1.2],['HaruChime',0,0,1],['LostMoon',55,30,1.6],['MoonLantern',41,-66.5,1.5]];
 let done=0;const queue=specs.slice();await Promise.all(Array.from({length:4},async()=>{while(queue.length){const [key,x,z,s]=queue.shift();
 const gltf=await loader.loadAsync('models/'+key+'.glb'),o=gltf.scene;group.add(o);o.position.set(x,zone.ground(x,z),z);o.scale.setScalar(s);models[key]=o;o.userData.clips=gltf.animations;progress(++done,specs.length)}
 }));
 const heroine=models['Shiming-II'],mix=new T.AnimationMixer(heroine),mo=models.Mochi,fish=models.MoonFish;
 for(const n of ['Dango','Susuki','FestivalLight'])models[n].position.y=models.Altar.position.y+.667*1.3;
 const swim=new T.AnimationMixer(fish);
 swim.clipAction(fish.userData.clips[0]).play();
 const hovering=['Feather','TunedChime','Shard1','Shard2','Shard3','FoxTail','Antlers','SproutLight'];
 for(const key of hovering)models[key].userData.floor=models[key].position.y;
 for(const key of ['Astronomer','Mochi','Trail','RiceBall','Clipping','FireflyLamp','Lunchbox','Altar','MirrorGate','MoonLantern']){
 const o=models[key],box=new T.Box3().setFromObject(o);
 o.position.y+=zone.ground(o.position.x,o.position.z)-box.min.y+.008;
 }
 models.Astronomer.rotation.y=-.44;
 const personal={complete:false,mirror:false,festival:true},lamp=new T.PointLight(0xffde8c,1,4);scene.add(lamp);
 // Always one lamp in the count of lights, dark while the lantern is not shown. A lamp that
 // came and went with the lantern had every paint of the hills made again (12/25).
 lamp.updateMatrixWorld=()=>{const L=models.MoonLantern;L.updateWorldMatrix(true,false);lamp.matrixWorld.copy(L.matrixWorld)};
 Object.defineProperty(lamp,'intensity',{get(){for(let o=models.MoonLantern;o;o=o.parent){if(!o.visible)return 0;if(o===scene)return 1}return 0},set(){}});
 const sun=new T.DirectionalLight(0xffead1,0);sun.position.set(-40,70,22);scene.add(sun);
 let lastAction;function play(name){
 let clip=heroine.userData.clips.find(o=>o.name===name);if(!clip)return;
 mix.stopAllAction();heroine.visible=true;
 for(const o of [heroine])o.traverse(node=>{if(node.isSkinnedMesh)node.frustumCulled=false});
 if(['TreeWait','MoonDuet','Farewell'].includes(name))heroine.position.set(-3.04,zone.ground(0,0)+6.58,2.3);
 else heroine.position.set(-1.48,zone.ground(-1.48,3.27),3.27);
 const action=mix.clipAction(clip).reset();if(!['TreeWait','MoonDuet'].includes(name)){action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true}lastAction=action;action.play()
 }
 function setComplete(b){personal.complete=b;zone.setBloom(b);heroine.visible=!b}
 function setMirror(b){personal.mirror=b;models.LostMoon.visible=b;D.mirror.value=b?1:0}
 function festival(b){for(const n of ['Dango','Susuki','FestivalLight'])models[n].visible=b;personal.festival=b}
 mix.addEventListener('finished',e=>{if(e.action.getClip().name==='Farewell')setComplete(true)});
 setComplete(false);setMirror(false);play('TreeWait');
 models.LostMoon.position.y=3.1;const original=zone.update;
 zone.update=(t,dt,cam,r)=>{
 mix.update(dt||0);swim.update(dt||0);
 hovering.forEach((key,i)=>{let o=models[key];o.position.y=o.userData.floor+(.66+.056*Math.sin(t*1.8+i));o.rotation.y=.4*Math.sin(t+i)});
 const f=lastAction?.getClip().name==='Farewell'? Math.min(1,Math.max(0,(lastAction.time-2.76)/.89)):0;
 heroine.traverse(obj=>{if(obj.isSkinnedMesh){
 for(const m of [].concat(obj.material)){
 const base=m.userData.initial??={opacity:m.opacity,transparent:m.transparent};
 const blend=base.transparent||f>0;
 if(m.transparent!==blend){m.transparent=blend;m.needsUpdate=true}
 m.opacity=base.opacity*(1-f*f*(3-2*f))}
 }});
 let day=personal.complete?.5+.5*Math.cos(t*.0349):0;
 if(personal.mirror)day=0;
 D.day.value=day;sun.intensity=day*1.1;scene.fog.color.set(0x222c50).lerp(new T.Color(0xa8c8e0),day);
 let x=40+1.17*Math.sin(t*1.39),z=-66.2+.59*Math.cos(t*1.9);mo.position.set(x,zone.ground(x,z)+.18*Math.abs(Math.sin(t*5)),z);mo.rotation.y=.86*Math.cos(t*1.39);
 fish.position.set(54+1.16*Math.sin(t),2.16+.075*Math.sin(t*4),36+.45*Math.cos(t));fish.rotation.y=t;
 original(t,dt,cam,r);
 const bell=models.HaruChime;bell.visible=D.winds[1][0].visible;
 if(bell.visible){D.winds[1][0].getMatrixAt(36,bell.matrix);bell.matrix.decompose(bell.position,bell.quaternion,bell.scale);bell.translateY(-.52*bell.scale.y);bell.scale.multiplyScalar(1.57)}
 };
 return zone.quest={play,setComplete,setMirror,festival,models,personal}
}
