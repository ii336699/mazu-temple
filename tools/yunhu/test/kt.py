from cam import *
load('/three-maps/?zone=cloudlake',{'v':4,'main':27,'shadow':1,'part':{'note':1}}); js("YunhuWild.tod=.15;window.__rt=1"); js("LakeStory.cast.byName('小盞').follow=false")
put(-2,30.4); js("Lake.ctx.look(0,-.2)"); run(3000)
print(js("""(()=>{const Y=YunhuWild,X=Lake.ctx;const s=Y.spots?Y.spots():null;try{Y.kun({w:{x:-2,z:22},eye:X.camera.position.clone(),fish:Y.fishBy.lake_jiangshan});return 'ok'}catch(e){return String(e)}})()"""))
run(1200); shot('kt0'); run(3800); shot('kt1'); run(15500); shot('kt2'); run(2500); shot('kt3'); print(c({'log':1}).get('log'))
