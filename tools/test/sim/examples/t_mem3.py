exec(open('os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])),'t_mem.py')').read().split("snap('廟裡 載入後')")[0])
snap('一般玩家 廟裡')
E('me.sp=1; try{ renderChairBtn(); }catch(e){}'); time.sleep(2)
E('openBag()'); time.sleep(3)
tabs=json.loads(E('JSON.stringify([...document.querySelectorAll("[data-act=bagTab]")].map(b=>b.dataset.v))')); print('BAGTABS',tabs)
for t in tabs:
    E(f'HANDLERS.bagTab({json.dumps(t)})'); time.sleep(4)
    acc=json.loads(E('JSON.stringify([...document.querySelectorAll("[data-act=accTab]")].map(b=>b.dataset.v))'))
    for a in acc: E(f'HANDLERS.accTab({json.dumps(a)})'); time.sleep(4)
snap('主委 背包每頁都點過')
E('closeSheet()'); time.sleep(2); E('openLook(true)'); time.sleep(4)
lt=json.loads(E('JSON.stringify([...document.querySelectorAll("body.customizing [role=tab], body.customizing [data-act$=Tab]")].map(b=>[b.dataset.act||"",b.dataset.v||""]))')); print('LOOKTABS',len(lt))
for a,v in lt:
    if a and a in ('bagTab','accTab'): continue
    try: E(f'HANDLERS[{json.dumps(a)}]&&HANDLERS[{json.dumps(a)}]({json.dumps(v)})'); time.sleep(3)
    except Exception as e: print('x',a,v)
snap('主委 換造型每頁都點過')
try: E('HANDLERS.lookDone?HANDLERS.lookDone():closeLook&&closeLook()')
except Exception: pass
time.sleep(5); cdp.send('HeapProfiler.collectGarbage'); time.sleep(3); snap('關掉、回收後')
