exec(open('os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])),'t_mem.py')').read().split("snap('廟裡 載入後')")[0])
snap('廟裡 載入後')
pts=[(0,-60),(10,-90),(-20,-115),(25,-135),(-35,-150),(5,-170),(40,-105),(-10,-80)]
for (x,z) in pts:
    E(f'try{{ meAv.pos.x={x}; meAv.pos.y={z}; meAv.path=[]; meAv.target.copy(meAv.pos); }}catch(e){{}}'); time.sleep(25)
pg.screenshot(path=f"{S}/mem_town1.png"); snap('小鎮 第 1 圈')
E('try{ meAv.pos.x=0; meAv.pos.y=-20; meAv.path=[]; meAv.target.copy(meAv.pos); }catch(e){}'); time.sleep(30)
for (x,z) in pts:
    E(f'try{{ meAv.pos.x={x}; meAv.pos.y={z}; meAv.path=[]; meAv.target.copy(meAv.pos); }}catch(e){{}}'); time.sleep(20)
cdp.send('HeapProfiler.collectGarbage'); time.sleep(3); snap('回廟再走第 2 圈、回收後')
print('REL', E('JSON.stringify({on:MZREL.on,n:MZREL.n,back:MZREL.nBack,mb:Math.round(MZREL.bytes/1048576)})'))
pg.screenshot(path=f"{S}/mem_town2.png")
