from cam import *
js("LakeStory.H.cam=null"); put(-2,29.7); js("Lake.ctx.look(0,0)")
js("LakeStory.H.cam={fix:1,apply(){const c=Lake.ctx.camera;c.position.set(-3.4,1.7,24.6);c.lookAt(-2,.35,29.4)}}"); run(1500); shot('rm0'); js("LakeStory.H.cam=null")
