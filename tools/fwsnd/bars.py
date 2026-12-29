# 量一首歌每一小節從第幾秒開始：python3 bars.py（先把歌轉成 /tmp/song/<名字>.wav，BP 填大約的速度）。輸出 _b.npy 是每一拍，[1::4] 是小節線。
import librosa,numpy as np,sys,json
from scipy.signal import savgol_filter
BP={'town':130.26,'sea':142.06,'forest':128.8,'temple':123.0}
def run(n,plot=True):
    y,sr=librosa.load(f'/tmp/song/{n}.wav',sr=22050,mono=True);H=128
    S=np.abs(librosa.stft(y,n_fft=1024,hop_length=H));ft=librosa.frames_to_time(np.arange(S.shape[1]),sr=sr,hop_length=H)
    fr=librosa.fft_frequencies(sr=sr,n_fft=1024);L=np.log1p(20*S);dif=np.maximum(0,np.diff(L,axis=1,prepend=L[:,:1]))
    full=dif.mean(0);low=dif[(fr>30)&(fr<160)].mean(0);hi=dif[fr>3000].mean(0)
    nz=lambda e:e/(np.convolve(e,np.ones(1400)/1400,'same')+1e-6);env=nz(full)*.5+nz(low)*.5
    # local period and phase: maximise over windows with smooth path (viterbi over period, then DP beats)
    p0=60/BP[n];oe=env
    t,bt=librosa.beat.beat_track(onset_envelope=oe,sr=sr,hop_length=H,units='time',start_bpm=BP[n],tightness=900,trim=False)
    # refine: snap by least squares on a smooth curve
    k=np.arange(len(bt));w=31 if len(bt)>31 else 11
    # weights by onset strength near the beat
    def loc(tt,r=.045):
        m=(ft>=tt-r)&(ft<=tt+r)
        if not m.any(): return tt,0
        i=np.argmax(oe[m]);return ft[m][i],oe[m][i]
    q=np.array([loc(b) for b in bt]);sm=bt.copy()
    for _ in range(6):
        res=q[:,0]-sm;ww=np.minimum(q[:,1],6)*(np.abs(res)<.04)+1e-3
        kern=np.exp(-.5*((k[:,None]-k[None])/9)**2)*ww[None]
        # local linear regression
        out=[]
        for i in k:
            W=kern[i];X=k-i;A=np.array([[W.sum(),(W*X).sum()],[(W*X).sum(),(W*X*X).sum()]]);b=np.array([(W*q[:,0]).sum(),(W*X*q[:,0]).sum()]);out.append(np.linalg.solve(A,b)[0])
        sm=np.array(out);q=np.array([loc(b) for b in sm])
    on=lambda e,tt,r=.035:np.array([e[(ft>=a-r)&(ft<=a+r)].max() if ((ft>=a-r)&(ft<=a+r)).any() else 0 for a in tt])
    half=(sm[1:]+sm[:-1])/2
    print('==',n,'beats',len(sm),'first',round(sm[0],3),'last',round(sm[-1],3),'bpm start/mid/end',[round(60/np.diff(sm)[a:b].mean(),2) for a,b in((2,20),(len(sm)//2-9,len(sm)//2+9),(-22,-4))],'on/off',round(on(env,sm).mean()/on(env,half).mean(),2))
    lo=on(nz(low),sm);fu=on(nz(full),sm)
    ch=librosa.feature.chroma_cqt(y=y,sr=sr,hop_length=H*4);ct=librosa.frames_to_time(np.arange(ch.shape[1]),sr=sr,hop_length=H*4)
    cc=[]
    for i in range(len(sm)):
        a=ch[:,(ct>=sm[i]-4*p0*.5)&(ct<sm[i])].mean(1) if i else np.zeros(12);b=ch[:,(ct>=sm[i])&(ct<sm[i]+4*p0*.5)].mean(1);cc.append(np.linalg.norm(np.nan_to_num(a)-np.nan_to_num(b)))
    cc=np.array(cc)
    for m in range(4): print('   mod4',m,'low',round(lo[m::4].mean(),2),'full',round(fu[m::4].mean(),2),'chroma',round(cc[m::4].mean(),3))
    np.save(f'/tmp/song/{n}_b.npy',sm);return y,sr,sm
for n in sys.argv[1:]: run(n)
