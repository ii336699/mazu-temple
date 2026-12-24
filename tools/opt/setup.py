for i in range(80):
  if E('MZ_MAPX.lodN!=null'): break
  time.sleep(2)
E('window.MZ_TOD=.12; window.MZ_WX="clear"; 1'); time.sleep(50)
print(E(open('/home/claude/work/opt/ab.js').read().strip()), E('JSON.stringify([MZ_OPT35.n,MZ_OPT35.miss,MZ_OPT35.err])'))
