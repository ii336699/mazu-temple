#!/usr/bin/env python3
"""清明上河圖的市集聲（主委 12/26 19:40：「嘲雜聲太吵，去找中國古代市集的音效」）。
真人錄音，美國南加大電影系公開的老電影音效庫，CC0 公共領域，不用付錢、不用標示：
  mongol.flac  https://archive.org/details/Red_Library_Ambience_3         R29-36-Chinese Voices Mongol Market
  scene.flac   https://archive.org/details/GOLD_TAPE_16_17_18_Ambience    G17-10-Chinese Street Scene
用法：market.py <放兩個 flac 的資料夾> <輸出資料夾>
做的事：剪掉開頭報場記的人聲、去掉老錄音的沙沙聲、把刺耳的高音和忽然的大叫壓下來（聽起來像在遠一點的地方）、頭尾接成聽不出接縫的循環。"""
import sys,subprocess,numpy as np
from scipy.io import wavfile
src,out=sys.argv[1:3];SR=44100
def load(f,a,n,flt):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(n),'-i',f,'-af',flt,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True);return np.frombuffer(r.stdout,np.float32).astype(np.float64)
def loop(x,L,fade):
    """前 fade 秒和尾巴後面那 fade 秒疊在一起，長度剛好 L 秒，頭尾相接"""
    n,f=int(L*SR),int(fade*SR);x=x[:n+f].copy();t=np.linspace(0,np.pi/2,f);y=x[:n].copy();y[:f]=x[:f]*np.sin(t)+x[n:n+f]*np.cos(t);return y
def even(y,win=1.2,lo=.6,hi=1.06):
    """有人忽然大喊時收一點；一般的大小聲起伏留著，才像真的有人來來去去"""
    w=int(win*SR);e=np.sqrt(np.convolve(np.concatenate([y[-w:],y,y[:w]])**2,np.hanning(w)/np.hanning(w).sum(),'same')[w:-w]);return y*np.clip((np.median(e)/(e+1e-9))**.6,lo,hi)
def save(y,name,rate,L):
    """前面多放 .2 秒、後面多放 .5 秒：mp3 開頭會多一點點空白，程式從 .2 秒開始循環就不會聽到"""
    y=np.concatenate([y[-int(.2*SR):],y,y[:int(.5*SR)]]);wavfile.write('/tmp/_m.wav',SR,(np.clip(y,-1,1)*32767).astype(np.int16))
    subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/_m.wav','-c:a','libmp3lame','-b:a',rate,'-ar',str(SR),f'{out}/{name}.mp3'],check=True);print(name,L,'秒')
def level(y,db): return y*10**(db/20)/np.sqrt((y**2).mean())
soft='afftdn=nr=14:nf=-42:tn=1,highpass=f=130,highpass=f=130,lowpass=f=4600,equalizer=f=3000:t=q:w=1:g=-4,acompressor=threshold=-30dB:ratio=2.2:attack=12:release=220'
save(level(even(loop(load(f'{src}/mongol.flac',5.2,48,soft),44,3)),-23),'market','72k',44)
soft='afftdn=nr=16:nf=-42:tn=1,highpass=f=90,lowpass=f=4200,equalizer=f=2600:t=q:w=1.2:g=-3,acompressor=threshold=-30dB:ratio=2:attack=10:release=200'
save(level(even(loop(load(f'{src}/scene.flac',14,63,soft),59,3)),-23),'stalls','64k',59)
