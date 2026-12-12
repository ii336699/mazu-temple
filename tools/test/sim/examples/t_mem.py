# 記憶體量測（電腦版）：MZ_INITJS=examples/memhook.js python3 run.py examples/t_mem.py 70
# 分頁＝chromium renderer 程序的私有記憶體（Chrome 分頁滑過去顯示的「記憶體用量」大致是這個）；gpu-process 在模擬器是軟體顯示卡，真電腦不算在分頁裡
import os,re,json
def procmem():
    out={}
    for pid in os.listdir('/proc'):
        if not pid.isdigit(): continue
        try: cmd=open(f'/proc/{pid}/cmdline','rb').read().decode(errors='ignore')
        except Exception: continue
        if 'chrom' not in cmd: continue
        m=re.search(r'--type=([a-z-]+)',cmd); t=m.group(1) if m else 'browser'
        try: s=open(f'/proc/{pid}/smaps_rollup').read()
        except Exception: continue
        g=lambda k:int(re.search(k+r':\s+(\d+)',s).group(1))//1024 if re.search(k+r':\s+(\d+)',s) else 0
        priv=g('Private_Clean')+g('Private_Dirty')
        out.setdefault(t,[]).append(priv)
    return {k:sum(v) for k,v in out.items()}
cdp=pg.context.new_cdp_session(pg); cdp.send('Performance.enable')
def heap():
    m={x['name']:x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
    return {'jsHeapMB':round(m.get('JSHeapUsedSize',0)/1048576),'nodes':int(m.get('Nodes',0))}
def snap(tag):
    d={'where':tag,'phone':E('Q.phone'),'procPrivateMB':procmem(),**heap(),**json.loads(E('JSON.stringify(window.__mem())')),'gpuTexMB':E('Math.round(GPUM.mb())'),'gpuBufMB':E('Math.round(GPUM.bmb())'),'tex':E('renderer.info.memory.textures'),'geo':E('renderer.info.memory.geometries')}
    print('MEM',json.dumps(d,ensure_ascii=False))
snap('廟裡 載入後')
for (x,z) in [(0,-60),(10,-90),(-20,-115),(25,-135),(-35,-150),(5,-170),(40,-105),(-10,-80)]:
    E(f'try{{ meAv.pos.x={x}; meAv.pos.y={z}; meAv.path=[]; meAv.target.copy(meAv.pos); }}catch(e){{}}'); time.sleep(25)
snap('小鎮 走過 8 個點')
E('try{ for(let i=0;i<3;i++) setTimeout(()=>{},0); }catch(e){}'); time.sleep(5)
cdp.send('HeapProfiler.collectGarbage'); time.sleep(3)
snap('小鎮 強制回收後')
