/* fortune16:live-v1 */
const FortuneEquip=(()=>{
  const hats=new Map([['ftwh','new'],['ftph','old'],['ftsh01','01'],['ftsh04','04'],['ftsh05','05'],['ftsh09','09']])
  const backs=new Map([['ftwb','new'],['ftpb','old'],['ftsb','deer']])
  const gowns=new Map([[91,'new'],[92,'old'],[93,'deer']])
  const pieces=av=>({hat:hats.get(av.eq?.[0]),dress:gowns.get(av.look?.[3]),back:backs.get(av.eq?.[4])})
  const worn=av=>gowns.has(av.look?.[3])||hats.has(av.eq?.[0])||backs.has(av.eq?.[4])
  let engine=null,localId='',warned=false
  const report=e=>{if(!warned){warned=true;console.warn('Fortune equipment',e)}}
  function clear(av){
    if(!av._ft16)return
    av._ft16=false
    try{engine?.detach(av)}catch(e){report(e)}
  }
  function sync(av){
    if(!worn(av)){clear(av);return}
    if(!av.head||!av.hands||av._ftBuilding)return
    if(av._baked&&!av._ftRebuild){
      av._ftRebuild=true
      try{av._baked=0;av.setLook(av.look)}finally{av._ftRebuild=false}
      return
    }
    try{
      engine??=window.Fortune16(T,{camera,renderer,scene,lift:accLiftFit,mobile:!!Q.phone,ground:groundH})
      av._ft16=true
      engine.equip(av,pieces(av)).catch(report)
    }catch(e){report(e)}
  }
  function pose(av,busy){if(av._ft16)engine?.pose(av,busy)}
  function tick(dt){
    if(!engine)return
    try{
      if(!localId)localId=load('mz.id','')||':local'
      engine.tick({dt,meAv,localId,remotes,scene:HALLS.current()+'/'+(window.MZ_REGION||'town'),
        enabled:roomConnected&&!customizing&&!chairHidden&&!ISL.on&&!(ROOMX?.pos&&ROOMX.lot>=0),
        effects:!document.hidden})
    }catch(e){report(e)}
  }
  const pic=(idx,i)=>idx===3&&gowns.has(i)?'<img src="/fortune16/'+['ftwc','ftpc','ftsc'][i-91]+'.webp'+(i===92?'?v=peony-a5eaf02a':'')+'" alt="" width="42" height="42" style="vertical-align:middle;object-fit:contain;margin-right:4px">':''
  return {hat:id=>hats.has(id),dress:id=>gowns.has(id),clear,sync,worn,pose,tick,pic}
})()
