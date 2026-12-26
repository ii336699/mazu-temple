# 雲湖片尾動畫的毛筆字：只留畫卷上會用到的幾個字，檔案才小。
# 用法：python3 tools/yunhu/filmfont.py <@fontsource/yuji-boku 解開的 package 資料夾>
#   字型是 Yuji Boku（SIL Open Font License 1.1），授權全文放在 public/three-maps/film/YujiBoku-OFL.txt
import glob, io, os, shutil, sys
from fontTools import merge, subset
from fontTools.ttLib import TTFont

TEXT = '還沒畫完的雲湖木頭人找補顏色鴨子上架敲鐘石板塔頂影梅蘭竹菊小盞爺陪伴'
src = sys.argv[1]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/three-maps/film')
left, parts = set(TEXT), []
for f in sorted(glob.glob(src + '/files/*400-normal.woff2')):
    font = TTFont(f)
    have = [c for c in left if ord(c) in font.getBestCmap()]
    if not have:
        continue
    left -= set(have)
    opt = subset.Options(); opt.layout_features = []; opt.hinting = False; opt.drop_tables += ['GSUB', 'GPOS', 'vhea', 'vmtx', 'VORG', 'GDEF', 'BASE']
    s = subset.Subsetter(opt); s.populate(text=''.join(have)); s.subset(font)
    font.flavor = None; b = io.BytesIO(); font.save(b); p = '/tmp/_film%d.ttf' % len(parts); open(p, 'wb').write(b.getvalue()); parts.append(p)
assert not left, '這幾個字沒有：' + ''.join(left)
font = merge.Merger().merge(parts)
font.flavor = 'woff2'; font.save(out + '/brush.woff2')
shutil.copy(src + '/LICENSE', out + '/YujiBoku-OFL.txt')
print(len(set(TEXT)), '個字', os.path.getsize(out + '/brush.woff2'), 'bytes')
for p in parts: os.remove(p)
