W="""(()=>{const K=MZFluteKit,v0=K.voice;window.__H=[];window.__pk=0;K.voice=(ac,out)=>{const g=ac.createGain(),an=ac.createAnalyser();g.connect(out);g.connect(an);const buf=new Float32Array(an.fftSize);setInterval(()=>{an.getFloatTimeDomainData(buf);let m=0;for(const x of buf)m=Math.max(m,Math.abs(x));window.__pk=Math.max(window.__pk,m)},100);const o=v0(ac,g),a=o.on_,f=o.off;o.on_=function(n,w){__H.push([Math.round(1000*(w||ac.currentTime)),n]);return a.call(this,n,w)};o.off=function(w){__H.push([Math.round(1000*(w||ac.currentTime)),'停']);return f.call(this,w)};return o};return 1})()"""
for pg in P: print(ev(pg,W))
ev(A,"giveAcc('bamboo_flute');accState().hand='bamboo_flute';saveBag();meAv.setAcc(myEq());meAv.pos.set(0,20);meAv.target.set(0,20);meAv.path=[];markDirty();1")
ev(B,"meAv.pos.set(3,20);meAv.target.set(3,20);meAv.path=[];markDirty();1")
A.wait_for_timeout(8000)
print('B 看到',ev(B,"[...remotes.values()].map(a=>[a.name,a.pos.x,a.pos.y,!!(a.accHand&&a.accHand.userData.flute)])"),ev(B,"[MZ_FLUX.ac&&MZ_FLUX.ac.state,soundOn]"))
ev(A,"MZ_FLUTE.start();1"); A.wait_for_timeout(3000)
D="(()=>{const h=__H;return [h.length,h.slice(1).map((q,i)=>[q[0]-h[i][0],q[1]]),+__pk.toFixed(3)]})()"
# 1 自己按
ev(A,"(()=>{const S=[[0,0],[400,2],[800,4],[1200,7],[2000,4]];for(const [t,k] of S)setTimeout(()=>{MZ_FLUTE.ME.pan.press(k)},t);setTimeout(()=>MZ_FLUTE.ME.pan.lift(),2600)})()"); A.wait_for_timeout(7000)
print('自己按 A',ev(A,D)); print('自己按 B',ev(B,D)); B.screenshot(path='/tmp/cave/s/two0.jpg',type='jpeg')
# 2 播放排好的歌（小蜜蜂 兩句，中速）
for pg in P: ev(pg,"__H.length=0;__pk=0;1")
ev(A,"MZFluteKit.songs.save(0,{n:'小蜜蜂',b:1,s:'L2J2J4K2I2I4H2I2J2K2L2L2L4'});MZ_FLUTE.ME.pan.refresh();MZ_FLUTE.ME.pan.play(0);1"); A.wait_for_timeout(6000); B.screenshot(path='/tmp/cave/s/two1.jpg',type='jpeg'); A.wait_for_timeout(8000)
print('排好的 A',ev(A,D)); print('排好的 B',ev(B,D))
ev(A,"MZ_FLUTE.stop();1"); A.wait_for_timeout(4000); print('收起來',ev(B,"[...remotes.values()].map(a=>[!!a._fp,!!a._flu])"),A.L,B.L)
