from cam import *
js("LakeStory.H.cam=null"); put(-2,33)
js("LakeStory.devRun(id=>LakeStory.FLY.glide(id,LakeStory.cast.byName('小盞')));0")
print(until("LakeStory.H.brush",20000,300)); run(900); shot('gl0')
js("LakeStory.H.brush.auto()"); run(420); shot('gl1'); run(700); shot('gl2'); run(1500); shot('gl3')
print(c({'log':1}).get('log'))
js("LakeStory.abort()"); run(1500)
