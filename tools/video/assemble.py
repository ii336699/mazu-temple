import subprocess, os
O='/home/claude/work/vid/out/'; C='/home/claude/work/vid/cap/'
ED=[('s01_open',5,[('c01',0.7,4.7)]),('s02_plaza',4,[('c02',.4,3.7)]),('s03_hall',4.5,[('c03',.4,4.2)]),('s04_bow',3.5,[('c04',.3,3.3)]),('s20_cats',4,[('c20',.4,3.7)]),
    ('s05_arch',4,[('c05',.4,3.7)]),('s07_statue',4,[('c07',.6,3.7)]),('s06_oldst',5,[('c06',.4,4.6)]),('s12_hat',4,[('c12',.4,6.7)]),('s13_hat2',3,[]),
    ('s08_fish',4.5,[('c08',.4,4.2)]),('s09_forest',4,[('c09',.4,3.7)]),('s10_summit',4.5,[('c10',.4,4.2)]),('s11_glide',5,[('c11',.4,4.6)]),('s14_village',4,[('c14',.4,3.7)]),
    ('s15_cafe',4,[('c15',.4,3.7)]),('s18_night',4,[('c18',.4,3.7)]),('s19_fw',9,[('c19',.6,4.8),('c99',5.3,9.0)])]
open(O+'list.txt','w').write(''.join("file '%s%s.mp4'\n"%(O,n) for n,_,_ in ED))
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',O+'list.txt','-c','copy',O+'base.mp4'],check=True)
dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',O+'base.mp4']).decode())
caps=[]; t=0
for n,d,cs in ED:
  for c,a,b in cs: caps.append((c,t+a,t+b))
  t+=d
ins=['-i',O+'base.mp4']; fl=[]; last='[0:v]'
for k,(c,a,b) in enumerate(caps):
  ins+=['-i',C+c+'.png']
  fl.append(f'[{k+1}:v]format=rgba,loop=-1:1:0,setpts=N/30/TB,trim=duration={dur:.3f},fade=t=in:st={a:.2f}:d=0.45:alpha=1,fade=t=out:st={b-0.45:.2f}:d=0.45:alpha=1[c{k}]')
  fl.append(f'{last}[c{k}]overlay=0:0:enable=\'between(t,{a:.2f},{b:.2f})\'[v{k}]'); last=f'[v{k}]'
fl.append(f'{last}fade=t=in:st=0:d=0.8,fade=t=out:st={dur-1.2:.2f}:d=1.2,format=yuv420p[vo]')
enc=['-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart']
subprocess.run(['ffmpeg','-y','-loglevel','error']+ins+['-filter_complex',';'.join(fl),'-map','[vo]']+enc+[O+'trailer.tmp.mp4'],check=True); os.replace(O+'trailer.tmp.mp4',O+'天后宮宣傳影片_字幕版.mp4')
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',O+'base.mp4','-vf',f'fade=t=in:st=0:d=0.8,fade=t=out:st={dur-1.2:.2f}:d=1.2,format=yuv420p']+enc+[O+'clean.tmp.mp4'],check=True); os.replace(O+'clean.tmp.mp4',O+'天后宮宣傳影片_無字幕版.mp4')
print('total %.1fs'%dur)
