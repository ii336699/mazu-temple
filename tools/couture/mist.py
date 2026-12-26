#!/usr/bin/env python3
"""銀鴉的黑霧貼圖：四團煙（2×2，灰階）。全部用程式算出來的，沒有用任何素材。
用法：python3 tools/couture/mist.py couture/assets/mist.webp"""
import sys, numpy as np, cv2
rng = np.random.default_rng(88); N = 640
def noise(cells, n=N):                       # 平滑雜訊
    g = rng.random((cells + 3, cells + 3)).astype(np.float32); return cv2.resize(g, None, fx=n / cells, fy=n / cells, interpolation=cv2.INTER_CUBIC)[int(n / cells):int(n / cells) + n, int(n / cells):int(n / cells) + n]
def fbm(c, octs=5):
    s = np.zeros((N, N), np.float32); a = 1.; t = 0.
    for i in range(octs): s += a * noise(c * 2 ** i); t += a; a *= .52
    return s / t
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
Y, X = np.mgrid[0:N, 0:N].astype(np.float32); u, v = (X / N * 2 - 1), (Y / N * 2 - 1); r = np.hypot(u, v)
tiles = []
for k in range(4):
    warp = fbm(3, 4); d = ss(.86, .10, r + .62 * (warp - .5)) * (.38 + .95 * ss(.33, .68, fbm(5, 5)))
    # 沿著漩渦流把煙拉成一絲一絲
    for step in range(34):
        if step % 12 == 0:
            psi = cv2.GaussianBlur(fbm(3 + step // 12 * 2, 3), (0, 0), 5); fy, fx = np.gradient(psi); m = np.hypot(fx, fy).max(); fx, fy = fx / m, fy / m
        swirl = (.9 if k % 2 else -.9) * np.exp(-3.2 * r * r)
        vx, vy = 6.4 * fy - 3.1 * swirl * v, -6.4 * fx + 3.1 * swirl * u
        d = cv2.remap(d, X - vx, Y - vy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
        if step % 11 == 5: d = np.clip(d * (1 + .34 * (fbm(9, 3) - .5)), 0, 1)
    fine = fbm(16, 3); d = d * (.80 + .42 * fine); d = np.clip(d, 0, 1) * ss(1.0, .70, r); d = d / np.percentile(d[d > .05], 97)
    tiles.append(cv2.resize(np.clip(d, 0, 1) ** 1.12, (256, 256), interpolation=cv2.INTER_AREA))
im = np.vstack([np.hstack(tiles[:2]), np.hstack(tiles[2:])]); g = (im * 255).round().astype(np.uint8)
from PIL import Image
Image.fromarray(np.dstack([g] * 3)).save(sys.argv[1], quality=82, method=6)
import os; print(im.shape, os.path.getsize(sys.argv[1]), 'bytes', round(float(im.mean()), 3))
