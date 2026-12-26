"""清明上河圖的市集聲（主委 12/26「能不能幫清明上河圖加點市集的嘲雜聲」）。
不用錄音、不用買：espeak-ng 念短句，四十幾個人疊在一起，遠近左右都不同，再加街上的回音。
另外一條是碗盤、木板、算盤、銅錢、車輪、扁擔的聲音，全部用算的。
兩條長度不一樣（24 秒、17 秒），一起放就聽不出在重複。
用法：apt-get install espeak-ng；python3 tools/yunhu/market.py public/three-maps/audio"""
import numpy as np,subprocess,sys,wave,os,tempfile
from scipy.signal import butter,sosfilt,fftconvolve
SR=32000;R=np.random.default_rng(1126);OUT=sys.argv[1];TMP=tempfile.mkdtemp()
SAY='這個怎麼賣 便宜一點啦 今天的魚很新鮮 包子剛蒸好 來喔來喔 你要幾個 三個就好 那邊有船來了 你看那條船好大 慢慢走不要擠 借過一下 這塊布很漂亮 給我包起來 太貴了吧 再送你一個 今天天氣真好 等一下去喝茶 你吃飽了沒 我還要去買菜 梨子很甜 不甜不用錢 我在橋上等你 小心腳下 哪裡來的 剛剛到 走走走 好香喔 有沒有熱的 這一籃都給我 找你兩文錢 謝謝慢走 明天再來 他又遲到了 真的嗎 哈哈哈哈 我跟你說 不要跟別人講 那把扇子多少錢 我先走了 孩子不要跑 看好你的東西'.split()
def norm(x):return x/(np.abs(x).max()+1e-9)
def talk(voice,speed,pitch,n):
    f=TMP+'/v.wav';subprocess.run(['espeak-ng','-v',voice,'-s',str(speed),'-p',str(pitch),'-g',str(R.integers(1,5)),'-w',f,'，'.join(R.choice(SAY,n,False))+'。'],check=True)
    w=wave.open(f);x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768;return x,w.getframerate()
def warp(x,sr,rate):
    """換取樣率，順便讓音高慢慢飄，聽起來不像機器"""
    n=int(len(x)/sr*SR/rate);t=np.linspace(0,1,n);w=sum(R.uniform(-1,1)*np.sin(2*np.pi*(k*len(x)/sr*.35*t+R.random())) for k in (1,2.3,4.1));s=np.cumsum(1+.022*w);s=s/s[-1]*(len(x)-2);return np.interp(s,np.arange(len(x)),x)
def lp(x,f,o=2):return sosfilt(butter(o,min(f,SR*.47),'low',fs=SR,output='sos'),x)
def hp(x,f,o=2):return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def ring(L,x,at,g):
    """放進一圈：超出尾巴的接回開頭，循環才沒有接縫"""
    i=(int(at)+np.arange(len(x)))%L;np.add.at(ring.buf[g[0]],i,x*g[1])
def circ(x,h):
    n=len(x);H=np.zeros(n);H[:len(h)]=h;return np.fft.irfft(np.fft.rfft(x)*np.fft.rfft(H),n)
def room(sec,seed):
    q=np.random.default_rng(seed);n=int(sec*SR);h=q.normal(size=n)*np.exp(-np.arange(n)/SR/(sec*.17));h[:int(.012*SR)]=0
    for k in range(7):h[int(q.uniform(.012,.09)*SR)]+=q.choice([-1,1])*q.uniform(3,9)
    return lp(h,3600)/np.sqrt((h**2).sum())
def voices(P=24):
    L=P*SR;dry=np.zeros((2,L));wet=np.zeros((2,L));kinds=['+m1','+m2','+m3','+m4','+m5','+m6','+m7','+f1','+f2','+f3','+f4','+f5','']
    for i in range(54):
        near=i%9==0;d=R.uniform(4.5,7) if near else R.uniform(8,30);pan=R.uniform(-1,1);x,sr=talk('cmn'+R.choice(kinds),int(R.integers(125,205)),int(R.integers(18,88)),int(R.integers(9,14)))
        x=warp(x,sr,R.uniform(.88,1.14));
        # 一句一句分開，中間停一下
        env=np.interp(np.arange(len(x)),np.arange(0,len(x),SR*.37),np.clip(R.normal(.8,.45,len(np.arange(0,len(x),SR*.37))),.0,1.3));x=norm(hp(lp(x*env,900+26000/d),170))
        g=(7/d)**.85*R.uniform(.7,1.15);ring.buf=dry;n=min(len(x),int(L*R.uniform(.45,.95)));x=x[:n];f=int(.15*SR);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);at=R.integers(L)
        for c,p in ((0,np.sqrt((1-pan)/2)),(1,np.sqrt((1+pan)/2))):
            ring.buf=dry;ring(L,x,at+(c*pan*18),(c,g*p));ring.buf=wet;ring(L,x,at+700+c*90,(c,g*(.35+.03*d)*(.5+.5*p)))
    return np.stack([hp(dry[c]*.75+circ(wet[c],room(1.1,5+c))*1.0,140) for c in (0,1)])
def modal(fs,ds,gs,n):
    t=np.arange(int(n*SR))/SR;return sum(g*np.exp(-t/d)*np.sin(2*np.pi*f*t+R.random()*6) for f,d,g in zip(fs,ds,gs))*np.minimum(1,t*900)
def clatter(P=17):
    L=P*SR;b=np.zeros((1,L));w=np.zeros((1,L))
    def put(x,at,g,far):
        x=lp(x,1200+9000/far);ring.buf=b;ring(L,x,at*SR,(0,g/far));ring.buf=w;ring(L,x,at*SR+500,(0,g*.5/far**.6))
    bowl=lambda:modal(np.array([1,2.71,5.15,7.9])*R.uniform(1250,2300),[.13,.09,.05,.03],[1,.6,.35,.2],.5)
    wood=lambda:modal(np.array([1,2.2,3.7])*R.uniform(260,620),[.035,.022,.014],[1,.7,.4],.2)+.35*np.r_[lp(R.normal(size=200),3000),np.zeros(int(.2*SR)-200)]
    coin=lambda:modal(np.array([1,1.48,2.21])*R.uniform(3300,4700),[.06,.05,.03],[1,.7,.5],.25)
    for _ in range(11):
        a=R.uniform(0,P);q=R.uniform(2,6)
        for k in range(R.integers(1,4)):put(bowl(),a+k*R.uniform(.09,.3),.5*R.uniform(.4,1),q)
    for _ in range(9):
        a=R.uniform(0,P);q=R.uniform(1.6,6);s=R.uniform(.24,.42)
        for k in range(R.integers(2,7)):put(wood(),a+k*s+R.normal()*.012,.95*R.uniform(.6,1),q)
    for _ in range(6):
        a=R.uniform(0,P);q=R.uniform(2,5)
        for k in range(R.integers(4,9)):put(coin(),a+k*R.uniform(.03,.075),.2*R.uniform(.4,1),q)
    for _ in range(3): # 貨郎的撥浪鼓：兩顆小珠輪流打
        a=R.uniform(0,P);q=R.uniform(3,6)
        for k in range(R.integers(10,18)):put(modal([330+60*(k%2),710],[.05,.03],[1,.5],.2),a+k*.095+R.normal()*.004,.7*(.6+.4*(k%2)),q)
    for _ in range(3): # 車輪、扁擔的吱嘎
        n=int(R.uniform(.5,1.1)*SR);t=np.arange(n)/SR;f=R.uniform(420,760)*(1+.12*np.sin(2*np.pi*R.uniform(.6,1.4)*t));x=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*(np.sin(2*np.pi*R.uniform(17,31)*t)>.2)*np.hanning(n);put(hp(x,500),R.uniform(0,P),.10,R.uniform(2.5,5))
    # 腳步：好多雙布鞋踩在石板和木橋上，只是一層底
    for _ in range(330):
        n=int(.09*SR);put(lp(R.normal(size=n)*np.exp(-np.arange(n)/SR/.018),R.uniform(500,1500)),R.uniform(0,P),.30*R.uniform(.3,1),R.uniform(2.5,9))
    return np.stack([hp(b[0]+circ(w[0],room(.9,9)),90)])
def save(x,name,rms,rate):
    x=x*(10**(rms/20)/np.sqrt((x**2).mean()));k=.89;x=np.where(np.abs(x)>k*.7,np.sign(x)*(k*.7+k*.3*np.tanh((np.abs(x)-k*.7)/(k*.3))),x)
    n=int(.5*SR);y=np.concatenate([x[:,-n//2:],x,x[:,:n]],1) # 前後多接一小段，播的時候只循環中間，沒有接縫
    f=TMP+'/o.wav';w=wave.open(f,'w');w.setnchannels(len(y));w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y.T,-1,1)*32767).astype('<i2').tobytes());w.close()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f,'-codec:a','libmp3lame','-b:a',rate,os.path.join(OUT,name)],check=True);print(name,os.path.getsize(os.path.join(OUT,name)),'尖峰 %.2f'%np.abs(x).max(),'響度 %.1f'%(20*np.log10(np.sqrt((x**2).mean()))))
    return x
if __name__=='__main__':
    save(voices(),'market.mp3',-19,'80k');save(clatter(),'stalls.mp3',-25,'56k')
