# 石佛平安符的布面（左半：正面繡石佛；右半：背面繡蓮花）。用法：python3 fofu_art.py <毛筆字型.ttf> <輸出.jpg>
import sys, math, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
W, H, K = 512, 704, 3
def noise(w, h, c, s):
    r = np.random.default_rng(s); a = r.random((int(h / c) + 3, int(w / c) + 3), np.float32); return cv2.resize(a, (w, h), interpolation=cv2.INTER_CUBIC)
def cloth(seed):
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    base = np.zeros((H, W, 3), np.float32) + np.float32([176, 24, 26])
    weave = .93 + .07 * np.sin(x * 1.05) * np.sin(y * 1.05) + .05 * (noise(W, H, 60, seed) - .5)
    img = base * weave[..., None]
    # 錦緞的暗花：一朵一朵的雲，比底色亮一點點
    pat = Image.new('L', (W, H)); d = ImageDraw.Draw(pat)
    for r in range(-1, 9):
        for c in range(-1, 6):
            cx, cy = c * 110 + (r % 2) * 55, r * 92
            for (dx, dy, q) in ((0, 0, 17), (-19, 7, 12), (19, 7, 12)): d.arc([cx + dx - q, cy + dy - q, cx + dx + q, cy + dy + q], 150, 40, fill=255, width=4)
            d.line([cx - 32, cy + 19, cx + 32, cy + 19], fill=255, width=4)
    p = np.asarray(pat, np.float32)[..., None] / 255
    return img * (1 + .20 * p)
def thread(draw):
    # 金線：有方向的細紋、亮邊、底下一點影子
    im = Image.new('L', (W * K, H * K)); draw(ImageDraw.Draw(im)); a = np.asarray(im.resize((W, H), Image.LANCZOS), np.float32) / 255
    y, x = np.mgrid[0:H, 0:W].astype(np.float32); st = .5 + .5 * np.sin((x + y * .45) * 1.25)
    gx = cv2.Sobel(cv2.GaussianBlur(a, (0, 0), 1.4), cv2.CV_32F, 0, 1, ksize=3)
    col = np.float32([232, 178, 74]) * (.80 + .30 * st)[..., None] + (np.clip(gx, 0, 1) * 70 - np.clip(-gx, 0, 1) * 60)[..., None]
    return a, col
def lay(img, a, col):
    sh = cv2.GaussianBlur(np.roll(np.roll(a, 3, 0), 2, 1), (0, 0), 2.2)[..., None] * .45; img = img * (1 - sh); return img * (1 - a[..., None]) + col * a[..., None]
S = lambda *v: [q * K for q in v]
def frame(d):
    d.rounded_rectangle(S(26, 26, W - 26, H - 26), 34 * K, outline=255, width=7 * K); d.rounded_rectangle(S(40, 40, W - 40, H - 40), 26 * K, outline=150, width=2 * K)
def poly(d, pts, f=255): d.polygon([(x * K, y * K) for x, y in pts], fill=f)
def curve(d, pts, w):
    P = np.float32(pts); n = 40; q = []
    for t in np.linspace(0, 1, n):
        c = P
        while len(c) > 1: c = c[:-1] * (1 - t) + c[1:] * t
        q.append(tuple(c[0] * K))
    d.line(q, fill=0, width=int(w * K), joint='curve')
def petal(d, cx, cy, w, h, ang, f=255, line=0):
    pts = []
    for t in np.linspace(0, 1, 24): pts.append((math.sin(t * math.pi) ** .8 * w / 2 * (1 if t < 1 else 1), -h * t))
    pts += [(-x, y) for x, y in reversed(pts)]; c, s = math.cos(ang), math.sin(ang); q = [(cx + x * c - y * s, cy + x * s + y * c) for x, y in pts]; poly(d, q, f)
    if line: d.line([(x * K, y * K) for x, y in q + q[:1]], fill=0, width=int(line * K))
def buddha(d):
    cx = W / 2
    # 背後的圓光：一圈一圈，外面有短短的光
    for i in range(32):
        a = i / 32 * 2 * math.pi
        if math.sin(a) < .62: d.line(S(cx + math.cos(a) * 143, 300 + math.sin(a) * 143, cx + math.cos(a) * (160 + 9 * (i % 2)), 300 + math.sin(a) * (160 + 9 * (i % 2))), fill=255, width=6 * K)
    d.ellipse(S(cx - 134, 166, cx + 134, 434), outline=255, width=6 * K); d.ellipse(S(cx - 72, 158 + 24, cx + 72, 302 + 24), outline=200, width=4 * K)
    # 蓮花座
    for k in (-3, 3, -2, 2, -1, 1, 0): petal(d, cx + k * 40, 580, 62, 84 - abs(k) * 5, k * .20, line=4)
    d.rounded_rectangle(S(cx - 150, 574, cx + 150, 592), 9 * K, fill=255)
    # 盤腿、身體、手
    poly(d, [(cx - 148, 505), (cx - 126, 466), (cx - 70, 446), (cx + 70, 446), (cx + 126, 466), (cx + 148, 505), (cx + 120, 526), (cx, 534), (cx - 120, 526)])
    poly(d, [(cx - 40, 306), (cx - 88, 330), (cx - 108, 392), (cx - 112, 462), (cx + 112, 462), (cx + 108, 392), (cx + 88, 330), (cx + 40, 306)])
    curve(d, [(cx - 148, 500), (cx - 60, 540), (cx + 40, 470), (cx + 118, 466)], 5); curve(d, [(cx + 40, 312), (cx + 24, 380), (cx - 40, 420), (cx - 96, 430)], 5); curve(d, [(cx - 38, 312), (cx - 20, 350), (cx + 4, 372)], 5)
    for s in (-1, 1): curve(d, [(cx + s * 78, 372), (cx + s * 74, 420), (cx + s * 58, 446), (cx + s * 40, 452)], 5)
    d.ellipse(S(cx - 44, 432, cx + 44, 474), fill=255); d.ellipse(S(cx - 44, 432, cx + 44, 474), outline=0, width=4 * K); d.arc(S(cx - 20, 440, cx + 20, 464), 180, 0, fill=0, width=4 * K)
    # 頭
    d.rounded_rectangle(S(cx - 22, 284, cx + 22, 318), 6 * K, fill=255)
    for s in (-1, 1): d.ellipse(S(cx + s * 50 - 11, 232, cx + s * 50 + 11, 292), fill=255)
    d.ellipse(S(cx - 50, 196, cx + 50, 302), fill=255); d.ellipse(S(cx - 24, 172, cx + 24, 214), fill=255)
    curve(d, [(cx - 49, 238), (cx - 20, 224), (cx + 20, 224), (cx + 49, 238)], 5); d.ellipse(S(cx - 5, 234, cx + 5, 244), fill=0)
    for s in (-1, 1): curve(d, [(cx + s * 12, 258), (cx + s * 22, 266), (cx + s * 36, 257)], 4.5)
    curve(d, [(cx - 15, 280), (cx, 291), (cx + 15, 280)], 4.5)
def text(d, t, y, s):
    f = ImageFont.truetype(sys.argv[1], s * K); b = f.getbbox(t); d.text((W * K / 2 - (b[0] + b[2]) / 2, y * K - (b[1] + b[3]) / 2), t, font=f, fill=255)
def back(d):
    frame(d); cx = W / 2
    for k in range(8): petal(d, cx + math.sin(k * math.pi / 4) * 26, 300 - math.cos(k * math.pi / 4) * 26, 84, 118, k * math.pi / 4, line=5)
    d.ellipse(S(cx - 34, 266, cx + 34, 334), fill=255); d.ellipse(S(cx - 34, 266, cx + 34, 334), outline=0, width=5 * K); text(d, '平安', 540, 104)
f = lay(cloth(3), *thread(lambda d: (frame(d), buddha(d)))); g = lay(cloth(8), *thread(back)); text_ = 0
out = np.concatenate([f, g], 1); Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).resize((1024, 704)).save(sys.argv[2], quality=90)
