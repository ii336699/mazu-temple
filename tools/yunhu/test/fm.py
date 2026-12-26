from cam import *
import sys,time,base64
P={'gate':1,'eve':20000,'note':1,'cup':2,'bell':1,'tab':3,'steleOk':1,'sh':2,'plate':1,'open':1,'stone':'洞','see':3,'tip':1,'tag2':1,'dusk':1}
def start():
    print('載入',load('/three-maps/?zone=cloudlake',{'v':4,'main':27,'shadow':1,'part':P}))
    js("window.__rt=1;LakeStory.film.play(null,{dev:0}).catch(e=>console.error(e));0")
    print('準備',until("LakeStory.film.dev.on",30000,300)); print(c({'log':1}).get('log'))
def at(t,name=None,settle=900):
    js("LakeStory.film.dev.at(%g)"%t); run(settle); js("LakeStory.film.dev.at(%g)"%t); run(40)
    if name: shot(name)
