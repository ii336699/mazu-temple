#!/usr/bin/env python3
"""真實煙火錄音 → public/fwsnd.mp3 + 剪輯表（主委 12/28 14:16「可以找真實一點的煙火音效嗎 現在這音效好假好平而且每發都一樣」）
原始錄音：ESC-50 資料集（github.com/karolpiczak/ESC-50）裡的 fireworks 類，來自 freesound，只用 CC0 與 CC BY 的，作者見 CREDITS.md。
用法：python3 build.py <放 ESC-50 wav 的資料夾> <輸出資料夾>"""
import sys, os, json, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt, iirnotch, filtfilt
SRC, OUT = sys.argv[1], sys.argv[2]; SR = 44100; SMALL = len(sys.argv) > 3  # 第三個參數：只做小煙火用的小檔
# (檔名, 開始秒, 長度秒, 要去掉的蟲鳴/口哨頻率)
C = {
 "big": [("3-251617-A",.21,2.6),("3-251617-A",2.92,2.05),("1-115545-B",.21,3.4),("1-115545-C",.49,3.0),("1-115546-A",.61,2.6),("2-117615-C",3.34,1.6),("2-117615-D",1.97,1.55),("3-119120-C",1.94,1.42),("3-119120-C",3.4,1.55),("4-119648-D",3.42,1.5)],
 "boom": [("2-117615-B",.31,.9),("2-117615-B",1.26,1.2),("2-117615-B",2.51,1.55),("2-117615-B",4.12,.86),("3-119120-A",1.02,1.6),("3-119120-C",.19,1.5),("3-119120-D",3.08,1.6),("3-172922-A",.45,1.85),("3-172922-A",2.42,1.8),("4-119648-D",.17,.95),("2-117615-D",3.57,.95),("4-119647-A",1.86,1.4)],
 "pop": [("4-119648-B",.23,.42),("4-119648-B",1.57,.38),("4-119648-B",2.55,.46),("4-119648-A",1.75,.26),("4-119648-A",3.43,.45),("4-119648-C",.43,.8),("4-119648-C",3.53,.6),("1-160563-B",.43,.95),("1-160563-B",1.49,.85),("1-160563-B",3.83,.75),("3-172881-A",1.71,.6),("3-172881-A",2.33,.6)],
 "crackle": [("4-119648-D",1.4,1.12),("3-119120-E",1.4,1.0),("3-119120-E",3.58,.95),("5-160614-B",1.0,1.5,1),("5-160614-B",2.5,1.7,1),("1-115545-A",.05,2.2),("5-160614-H",.0,1.9),("5-160614-E",1.0,.6),("1-160563-A",.0,1.6)],
 "lift": [("3-119120-A",2.72,.42),("3-119120-A",3.19,.7),("4-119647-A",.65,.6),("4-119648-C",2.74,.55),("4-119647-B",1.95,.5)],
}
if SMALL: C = {"pop": C["pop"], "crackle": [C["crackle"][i] for i in (0, 1, 7)]}
def load(n):
    x, sr = sf.read(os.path.join(SRC, n + "-48.wav")); x = x if x.ndim == 1 else x.mean(1); assert sr == SR; return x
def notch(x):
    # 找出一直在叫的那幾條細線（蟋蟀、口哨），一條一條挖掉
    for _ in range(6):
        X = np.abs(np.fft.rfft(x)); f = np.fft.rfftfreq(len(x), 1 / SR); k = max(1, int(60 / f[1])); m = np.convolve(X, np.ones(k) / k, "same"); w = int(900 / f[1]); b = np.convolve(X, np.ones(w) / w, "same") + 1e-9
        r = m / b; r[(f < 2200) | (f > 12000)] = 0; i = int(r.argmax())
        if r[i] < 2.2: break
        c, a = iirnotch(f[i], 14, SR); x = filtfilt(c, a, x)
    return x
hp = butter(2, 28, "highpass", fs=SR, output="sos"); out = [np.zeros(int(.12 * SR))]; tab = {}; pos = len(out[0])
for g, L in C.items():
    tab[g] = []
    for q in L:
        n, a, d = q[:3]; x = sosfiltfilt(hp, load(n)); x = notch(x) if len(q) > 3 else x
        i = int(a * SR); y = x[max(0, i - int(.02 * SR)):i + int((d + .05) * SR)].copy()
        if g != "crackle":  # 從真正響的那一刻開始
            e = np.abs(y); p = e[:int(.12 * SR)].max(); s = int(np.argmax(e > p * .22)); y = y[max(0, s - int(.0025 * SR)):]
        y = y[:int(d * SR)]; m = len(y); fi = int(.0015 * SR) if g != "crackle" else int(.05 * SR); y[:fi] *= np.linspace(0, 1, fi); fo = int(m * (.55 if g in ("big", "boom") else .4)); y[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo)) ** 2
        # 錄音的第一下很尖、後面很小聲，直接用會又刺又扁：把尖峰壓下來一點，讓後面的隆隆聲出來
        y /= np.abs(y).max(); r0 = np.sqrt((y[:int(.35 * SR)] ** 2).mean()); k = float(np.clip({"big": .2, "boom": .17, "pop": .13, "crackle": .15, "lift": .16}[g] / r0, 1, 4.5)); y = np.tanh(y * k) / np.tanh(k) * .92; r = float(np.sqrt((y[:int(.35 * SR)] ** 2).mean()))
        tab[g].append([round(pos / SR, 4), round(m / SR, 3), round(r, 3)]); out += [y, np.zeros(int(.15 * SR))]; pos += m + int(.15 * SR)
z = np.concatenate(out); wav = os.path.join(OUT, "fwsnd.wav"); sf.write(wav, z, SR, subtype="PCM_16")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-ac", "1", "-c:a", "libmp3lame", "-b:a", "80k", os.path.join(OUT, "fwsnd.mp3")], check=True)
json.dump(tab, open(os.path.join(OUT, "fwsnd.json"), "w"), separators=(",", ":")); print(round(len(z) / SR, 1), "s", os.path.getsize(os.path.join(OUT, "fwsnd.mp3")) // 1024, "KB"); print(json.dumps(tab, separators=(",", ":")))
