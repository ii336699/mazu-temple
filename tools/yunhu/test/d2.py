from cam import *
import sys
tag=sys.argv[1]
P={'gate':1,'eve':20000,'note':1,'cup':2,'bell':1,'tab':3,'steleOk':1,'sh':2,'plate':1,'open':1,'stone':'洞','see':3,'tip':1,'tag2':1}
load('/three-maps/?zone=cloudlake',{'v':4,'main':21,'shadow':1,'part':P}); js("YunhuWild.tod=.70")
js("Lake.ctx.put(-23,57,-24.3,63.4)"); run(5000); print(st()['goal'],js("[YunhuWild.clock.phase,document.getElementById('ywTime').textContent]"))
N=0
def sh():
    global N; N+=1; shot('%s%02d'%(tag,N))
def lines(mx=30):
    out=[]
    for _ in range(mx):
        if talking(2600) is None: break
        run(900); t=js("document.querySelector('#lkTalk').innerText.replace(/\\n/g,'｜')"); out.append(t)
        if any(k in t for k in ('安靜','從紙上','笑了好久','回家的那條','換我等他')): sh()
        if '太陽一點一點' in t: return out+['>>']
        js("document.getElementById('lkTalk').click()"); run(60); js("document.getElementById('lkTalk').click()"); run(250)
    return out
goto_goal(); print(lines()); run(5200); sh(); print(lines())
print('天色',js("[YunhuWild.clock.phase,document.getElementById('ywTime').textContent,LakeStory.H.sky]"))
sh()
for i in range(4): run(1100); sh()
js("document.getElementById('lkTalk').click()"); run(60); js("document.getElementById('lkTalk').click()"); run(2600); sh(); print('快轉完',js("[YunhuWild.clock.phase,document.getElementById('ywTime').textContent,LakeStory.S.part.dusk,LakeStory.H.sky]"))
run(2200); sh(); run(900); sh(); run(900); sh(); run(1500); sh(); print(lines()); run(1500); sh(); print(st()['main'],st()['err'],js("[YunhuWild.clock.phase,document.getElementById('ywTime').textContent]"))
