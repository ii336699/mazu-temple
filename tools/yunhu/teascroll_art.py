# 雲霧茶譜（掛畫）裡面那張字。用法：python3 teascroll_art.py <毛筆字型.ttf> <輸出.jpg>
#   字型＝Yuji Boku（SIL OFL 1.1，@fontsource/yuji-boku，合併方法見 filmfont.py）。沒有「溫、吵」這兩個字，口訣避開
import sys, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
W, H, K = 768, 1536, 2
rng = np.random.default_rng(12)
FONT = sys.argv[1]

def noise(w, h, cell, seed):
    r = np.random.default_rng(seed)
    cw, ch = (cell, cell) if np.isscalar(cell) else cell
    a = r.random((int(h / ch) + 3, int(w / cw) + 3), np.float32)
    return cv2.resize(a, (w, h), interpolation=cv2.INTER_CUBIC)

# ---- 紙：米色宣紙，纖維、淡淡的茶漬
base = np.float32([210, 231, 246]) / 255                     # BGR
p = np.ones((H, W, 3), np.float32) * base
p *= (.965 + .05 * noise(W, H, 210, 1) + .022 * noise(W, H, 5, 2) + .02 * noise(W, H, (60, 3), 3))[..., None]
fib = np.zeros((H, W), np.uint8)
for _ in range(420):
    x, y, a, l = rng.random() * W, rng.random() * H, rng.random() * 6.28, 8 + rng.random() * 26
    b = a + rng.normal() * .5
    pts = np.int32([[x, y], [x + np.cos(a) * l * .5, y + np.sin(a) * l * .5], [x + np.cos(a) * l * .5 + np.cos(b) * l * .5, y + np.sin(a) * l * .5 + np.sin(b) * l * .5]])
    cv2.polylines(fib, [pts], False, int(40 + rng.random() * 80), 1, cv2.LINE_AA)
p *= (1 - fib.astype(np.float32) / 255 * .10)[..., None]
# 茶杯放過留下的一圈
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
def ring(cx, cy, r, k):
    d = np.hypot(xx - cx, yy - cy) + 5 * (noise(W, H, 90, 7) - .5)
    ang = np.arctan2(yy - cy, xx - cx)
    m = np.exp(-((d - r) / 4.2) ** 2) * (.55 + .45 * np.sin(ang * 1.0 + 1.1)) * k + (d < r) * .035
    return np.clip(m, 0, 1)
st = ring(150, 1404, 76, .40)
p = p * (1 - st[..., None]) + p * np.float32([.42, .62, .80]) * st[..., None]

ink = np.zeros((H, W), np.float32)
def glyph(ch, size, seed, dry=.5, rot=0., wob=0.):
    n = int(size * 1.5) * K
    im = Image.new('L', (n, n)); f = ImageFont.truetype(FONT, size * K)
    bb = f.getbbox(ch); ImageDraw.Draw(im).text(((n - bb[0] - bb[2]) / 2, (n - bb[1] - bb[3]) / 2), ch, font=f, fill=255)
    a = np.asarray(im, np.float32) / 255
    # 邊緣不齊：小小地推歪
    gx = (noise(n, n, size * K * .34, seed) - .5) * size * K * (.022 + wob) + (noise(n, n, 7 * K, seed + 1) - .5) * 1.6 * K
    gy = (noise(n, n, size * K * .34, seed + 2) - .5) * size * K * (.022 + wob) + (noise(n, n, 7 * K, seed + 3) - .5) * 1.6 * K
    Y, X = np.mgrid[0:n, 0:n].astype(np.float32)
    c, s = np.float32(np.cos(rot)), np.float32(np.sin(rot)); X0, Y0 = X - n / 2, Y - n / 2
    a = cv2.remap(a, (X0 * c + Y0 * s + n / 2 + gx).astype(np.float32), (-X0 * s + Y0 * c + n / 2 + gy).astype(np.float32), cv2.INTER_LINEAR)
    # 飛白：順著筆畫走的細白絲，只在筆畫快乾的地方
    b = cv2.GaussianBlur(a, (0, 0), size * K * .035)
    sx, sy = cv2.Sobel(b, cv2.CV_32F, 1, 0, ksize=5), cv2.Sobel(b, cv2.CV_32F, 0, 1, ksize=5)
    J = [cv2.GaussianBlur(v, (0, 0), size * K * .05) for v in (sx * sx, sx * sy, sy * sy)]
    th = .5 * np.arctan2(2 * J[1], J[0] - J[2]) + np.pi / 2       # 筆畫的方向
    r = np.random.default_rng(seed + 9).random((n, n), np.float32); acc = np.zeros_like(r); cs, sn = np.cos(th), np.sin(th)
    L = int(size * K * .16)
    for t in range(-L, L + 1, 2):
        acc += cv2.remap(r, (X + cs * t).astype(np.float32), (Y + sn * t).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
    acc = (acc - acc.mean()) / acc.std()
    where = np.clip((noise(n, n, size * K * .42, seed + 5) - (1 - dry * .62)) * 5, 0, 1)
    streak = np.clip((acc - .15) * 1.6, 0, 1) * where
    tone = .80 + .20 * noise(n, n, size * K * .5, seed + 6)
    o = a * tone * (1 - .88 * streak)
    return cv2.resize(o, (n // K, n // K), interpolation=cv2.INTER_AREA)
def stamp(g, cx, cy, k=1.):
    n = g.shape[0]; x0, y0 = int(cx - n / 2), int(cy - n / 2)
    X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(W, x0 + n), min(H, y0 + n)
    if X1 <= X0 or Y1 <= Y0: return
    s = ink[Y0:Y1, X0:X1]; s[...] = 1 - (1 - s) * (1 - g[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0] * k)

# ---- 大字
S = 292
for i, ch in enumerate('雲霧茶譜'):
    stamp(glyph(ch, [306, 318, 322, 306][i], 40 + i * 11, [.55, .30, .95, .60][i], [-.015, .012, -.02, .01][i]), 560 + [2, -6, 4, 0][i], 250 + i * 340)
# ---- 口訣
def column(txt, x, y, size, step, seed, k=.95):
    for i, ch in enumerate(txt):
        if ch in '，。':                      # 直寫的標點放右上
            q = size * .13; cv2.ellipse(ink, (int(x + size * .40), int(y - step * .62)), (int(q * .62), int(q)), 35, 0, 360, .85, -1, cv2.LINE_AA); y += step * .20; continue
        stamp(glyph(ch, size, seed + i * 7, .42, (rng.random() - .5) * .05), x + (rng.random() - .5) * 4, y, k); y += step
for n, t in enumerate(['水泡小，水就柔', '水泡大，有脾氣', '三杯要一樣濃', '第三樣，最好喝']):
    column(t, 338 - n * 86, 178, 86, 101, 300 + n * 90)
column('茶婆婆', 262, 1072, 58, 64, 700, .9)
# ---- 小盞後來自己加上去的：歪歪的「是愛！」和一條小魚
for (ch, x, y, s, r) in [('是', 100, 985, 100, -.16), ('愛', 114, 1098, 112, .12)]:
    stamp(glyph(ch, s, 900 + s, .25, r, .05), x, y, .92)
lay = np.zeros((H * K, W * K), np.uint8)
def pen(pts, w0, w1):
    pts = np.float32(pts) * K; m = 60; q = []
    for t in np.linspace(0, 1, m):
        a = [pts]; c = pts
        while len(c) > 1: c = c[:-1] * (1 - t) + c[1:] * t
        q.append((c[0], w0 + (w1 - w0) * t))
    for (a, u), (b, v) in zip(q, q[1:]): cv2.line(lay, tuple(int(z) for z in a), tuple(int(z) for z in b), 235, max(1, int((u + v) / 2 * K)), cv2.LINE_AA)
pen([(176, 1056), (171, 1084), (168, 1112)], 11, 5); cv2.circle(lay, (166 * K, 1133 * K), 6 * K, 235, -1, cv2.LINE_AA)
fx, fy = 122, 1262
pen([(fx - 58, fy), (fx - 20, fy - 48), (fx + 28, fy - 34), (fx + 52, fy + 14)], 5, 7); pen([(fx - 58, fy + 2), (fx - 18, fy + 46), (fx + 26, fy + 30), (fx + 54, fy - 18)], 5, 7)
pen([(fx + 53, fy - 18), (fx + 62, fy), (fx + 53, fy + 16)], 6, 5); cv2.circle(lay, ((fx - 34) * K, (fy - 5) * K), 4 * K, 235, -1, cv2.LINE_AA)
pen([(fx - 16, fy - 17), (fx - 5, fy), (fx - 16, fy + 17)], 4, 3); pen([(fx + 4, fy - 14), (fx + 14, fy), (fx + 4, fy + 14)], 4, 3)
fish = cv2.resize(lay, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255 * (.8 + .2 * noise(W, H, 14, 77))
ink = 1 - (1 - ink) * (1 - fish)

# ---- 上墨：邊緣一點點暈開
bleed = cv2.GaussianBlur(ink, (0, 0), 3.2) * .20 * (.4 + 1.2 * noise(W, H, 26, 88))
k = np.clip(np.maximum(ink, bleed), 0, 1)[..., None] * .95
p = p * (1 - k) + p * np.float32([.135, .115, .11]) * k
# ---- 印章：朱紅，陽刻「茶」
def seal(ch, cx, cy, s, r):
    n = s * K; im = Image.new('L', (n, n), 0); d = ImageDraw.Draw(im); d.rounded_rectangle([0, 0, n - 1, n - 1], 7 * K, fill=255)
    f = ImageFont.truetype(FONT, int(s * .86) * K); b = f.getbbox(ch); d.text(((n - b[0] - b[2]) / 2, (n - b[1] - b[3]) / 2), ch, font=f, fill=0)
    a = np.asarray(im.rotate(r, resample=Image.BICUBIC, expand=True).resize((int(s * 1.08),) * 2, Image.LANCZOS), np.float32) / 255
    h = a.shape[0]; a = a * np.clip(1.25 - 1.1 * np.clip(noise(h, h, 5, 5) - .55, 0, 1) - .7 * np.clip(noise(h, h, 17, 6) - .6, 0, 1), 0, 1)
    y, x = int(cy - h / 2), int(cx - h / 2); a = a[..., None] * .93; q = p[y:y + h, x:x + h]; q[...] = q * (1 - a) + np.float32([.13, .18, .70]) * a
seal('茶', 262, 1306, 84, 2.5)
cv2.imwrite(sys.argv[2], np.clip(p * 255, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 86])
