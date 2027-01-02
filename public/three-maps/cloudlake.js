/* 雲湖 — continuous lakeside terrain, authored landmarks and animated water. */
(function(){
  const Z=window.TianhouZones=window.TianhouZones||{};
  Z.cloudlake=async function(T,scene){const breath=window.LakeBreath||(()=>{}),due=breath.due||(()=>false);
    const read48=async name=>{
      const model=(await new T.GLTFLoader().loadAsync(new URL(name+'.glb',new URL('/three-maps/',document.baseURI)).href)).scene;
      model.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;
        const mat=o.material;mat.side=T.DoubleSide;
        if(mat.metalness>.8)mat.onBeforeCompile=sh=>{
          sh.fragmentShader=sh.fragmentShader.replace('#include <tonemapping_fragment>',`
            vec3 rr=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
            float band=rr.y+.22*rr.x-.16*rr.z;
            vec3 electrum=vec3(.99,.526,.088);
            gl_FragColor.rgb=gl_FragColor.rgb*.7+electrum*(.116+.59*smoothstep(-.08,.42,band)+.226*(1.-smoothstep(-.98,-.45,band)))+vec3(1.,.79,.37)*(.5*exp(-38.*abs(band+.31))+.79*pow(max(0.,dot(rr,normalize(vec3(-.49,.45,.8)))),18.));
            #include <tonemapping_fragment>`);
        };
      });return model;
    };
const [ci48,bell52,dh52]=await Promise.all([read48('buddha1226'),new T.GLTFLoader().loadAsync(new URL('bell52.glb',new URL('/three-maps/',document.baseURI)).href),new T.GLTFLoader().loadAsync(new URL('dharma52.glb',new URL('/three-maps/',document.baseURI)).href)]);
    const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
    const mix=(a,b,t)=>a+(b-a)*t,clamp=(t,a=0,b=1)=>Math.min(b,Math.max(a,t));
    const smooth=(a,b,t)=>{ const f=clamp((t-a)/(b-a)); return f*f*(3-2*f);};
    let rs=0x31af935; const random=()=>((rs=(Math.imul(1664525,rs)+1013904223)>>>0)/4294967296);
    const rnd=(a,b)=>mix(a,b,random());
    const root=new T.Group(); root.name='雲湖';scene.add(root);
    scene.background=new T.Color(0xc5d9dc);scene.fog=null;
    const cx=-4,cz=-13, rx=44,rz=52,waterY=.48;
    const sunDir=V(-.164,.339,-1).normalize();
    const previewSun=scene.getObjectByName('Preview Sun'),previewAmbient=scene.getObjectByName('Preview Ambient');
    if(previewSun){previewSun.color.set(0xffc797);previewSun.position.set(-65,48,-94);previewSun.intensity=1.14;}
    const shade70=previewSun&&window.LakeSun?.(scene,root,previewSun); // 影子：整張地圖只有一種，清清楚楚（lakesun.js）
    if(previewAmbient){previewAmbient.color.set(0xd4e9ff);previewAmbient.groundColor.set(0x798a73);previewAmbient.intensity=.65;}
    const rim=new T.DirectionalLight(0xb5d2ee,.32);rim.position.set(36,28,50);root.add(rim);
    // The same directional sky is visible in the rendered lake reflection.
    const skyTime={value:0},drift60={value:0};let rush60=0; // 天色快轉的時候，只有天上的雲跑得快（window.LakeRush）
    const hour50={value:new T.Vector2(1,0)};
    // Zone-local clock. Keep the selected moment until cycle is explicitly chosen.
    const chosen=['day','dusk','night','auto'].indexOf(new URLSearchParams(location.search).get('time'));
    let lastTick50=-1,mode50=chosen<0?1:chosen,phase50=mode50===3?1:mode50,elapsed50=0,attached=false;
    let picked50=chosen>=0&&chosen<3; // 沒有自己選時段，就跟著 lakewild/clock.js（跟小鎮同一個時鐘）
    const phases50=document.createElement('span');
    phases50.setAttribute('role','group');phases50.setAttribute('aria-label','雲湖時段');
    Object.assign(phases50.style,{display:'inline-flex',gap:'3px'});
    function select50(i){
      mode50=i;
      if(i===3)elapsed50=0;
      Array.from(phases50.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    }
    ['白天','傍晚','夜晚','自動'].forEach((title,i)=>{
      const b=document.createElement('button');b.type='button';b.textContent=title;
      b.onclick=()=>{picked50=i<3;select50(i)};phases50.append(b);
    });
    select50(mode50);
    const tones50=[0xffe6cd,0xffaf76,0x92bbef,0xdeefed,0xffe7d4,0x7ba1da,0x849675,0x905e53,0x3f5477].map(c=>new T.Color(c));
    function clock50(dt){
      if(!attached){document.querySelector('#flightTools')?.append(phases50);attached=true}
      const now=skyTime.value;
      const step=attached&&lastTick50>=0?clamp(now-lastTick50,0,.25):0;
      lastTick50=now;elapsed50+=step;
      const u=(elapsed50%480)/480;
      // 劇情指定的整段夜色優先於網址與手動選時，重進地圖也不閃回白天。離開該段後仍沿用玩家的選擇。
      const locked=window.LakeClock?.locked?.();
      if(locked!=null)phase50=locked;
      else if(typeof window.LakeFilmSky==='number')phase50=window.LakeFilmSky;
      else{
        const goal=!picked50&&window.LakeClock?window.LakeClock():mode50===3?1+Math.sin(2*Math.PI*u):mode50;
        phase50+=(goal-phase50)*(1-Math.exp(-2.1*Math.min(.1,dt||0)));
      }
      window.LakePhase=phase50;
      let night=smooth(1,2,phase50),dusk=smooth(0,1,phase50)-night;
      hour50.value.set(dusk,night);
      const twilight=4*night*(1-night);
      sunDir.set(-.164-.14*(1.-dusk-night)+.067*night,.58-.241*dusk-.18*night-.214*twilight,-1).normalize();
      const shift=(c,i)=>c.copy(tones50[i]).lerp(tones50[i+1],dusk).lerp(tones50[i+2],night);
      if(previewSun){
        shift(previewSun.color,0);previewSun.intensity=1.24-.15*dusk-.75*night;
        previewSun.position.copy(sunDir).multiplyScalar(124);
        previewSun.position.y=Math.max(28,previewSun.position.y);
        shade70?.aim(previewSun.position);
      }
      if(previewAmbient){
        shift(previewAmbient.color,3);shift(previewAmbient.groundColor,6);
        previewAmbient.intensity=.72-.099*dusk-.31*night;
      }
      rim.intensity=.33-.09*dusk-.18*night+(window.LakeFilmFill||0); // 片尾最後大家面向鏡頭、背著夕陽，臉補一點光
      paper.emissiveIntensity=.24+.53*dusk+1.07*night;
      rice46.emissiveIntensity=.123+.32*dusk+.79*night;
      warm50.color.setRGB(1,.67+.19*night,.30+.12*night);
      glow50.uniforms.power50.value=.64+.31*dusk+.87*night;
      floorLight.uniforms.power50.value=.63+.33*dusk+1.03*night;
    }
    const skym=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{hour:hour50,sun:{value:sunDir},time:drift60},
      vertexShader:`varying vec3 dir; void main(){dir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec3 dir;uniform vec2 hour;uniform vec3 sun;uniform float time;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      // 星星（主委 12/27 00:41「雲湖晚上的天空為什麼沒星星」）：天空切成一格一格，每格最多一顆，大小跟著螢幕走，遠近都是清楚的小點
      float stars(vec3 d,float px,float n,float few,float big){
        vec3 a=abs(d);vec2 u;float face;
        if(a.x>a.y&&a.x>a.z){u=d.yz/a.x;face=d.x>0.?11.:23.;}
        else if(a.y>a.z){u=d.xz/a.y;face=37.;}
        else{u=d.xy/a.z;face=d.z>0.?53.:71.;}
        u*=n;vec2 i=floor(u);vec2 k=i+face*vec2(1.7,2.3);float pick=h(k);
        if(pick>few)return 0.;
        vec2 at=vec2(.2)+.6*vec2(h(k+19.3),h(k+47.1));
        float r=max(px*n*1.45,big*n*(.55+.75*h(k+5.7)));
        float tw=.80+.20*sin(time*(.5+1.5*h(k+3.1))+40.*pick);
        return (.35+.65*h(k+81.))*tw*exp(-2.2*dot(u-i-at,u-i-at)/(r*r));
      }
      void main(){
        vec3 d=normalize(dir);float altitude=clamp(d.y,0.,1.),s=max(0.,dot(d,sun));
        float east=pow(max(0.,dot(normalize(d.xz+.00001),normalize(sun.xz))),3.4);
        // Indigo on mulberry paper. The direction field is continuous through north
        // and reflects with the same sky camera as the scenery.
        vec2 p=d.xz/(.87+altitude);
        vec2 drift=vec2(.0021*time,-.0007*time);
        vec2 curl=vec2(no(p*3.7+drift),no(p*4.3+7.-drift));
        vec2 q=p+.152*curl+drift;
        float wool=.55*no(q*4.8)+.29*no(q*10.8+18.)+.16*no(q*26.);
        vec2 cloud=vec2(q.x-.42*q.y,d.y+.06*curl.x+.028*wool);
        float haze=.58*no(cloud*vec2(3.7,14.)+drift)+.28*no(cloud*vec2(11.,39.))+.14*no(q*42.);
        float wash=clamp(.69*altitude+.47*(wool-.4)+.31*(haze-.41),0.,1.);
        float breath=smoothstep(.39,.79,haze)*(.93-.53*altitude);
        vec3 paper53=mix(vec3(.946,.93,.838),vec3(.408,.563,.563),smoothstep(.054,.849,wash));
        paper53=mix(paper53,vec3(.986,.962,.882),breath*.66);
        vec3 sunset=mix(vec3(.985,.792,.571),vec3(.225,.301,.39),smoothstep(.035,.79,wash));
        sunset=mix(sunset,vec3(1.,.865,.702),.44*breath);
        vec3 indigo=mix(vec3(.128,.198,.238),vec3(.008,.018,.046),smoothstep(.0,.745,wash+.127));
        indigo+=vec3(.042,.06,.07)*breath;
        vec3 c=mix(mix(paper53,sunset,hour.x),indigo,hour.y);
        // Three receding traces dissolve at their feet.
        vec2 bearing=normalize(d.xz+vec2(.0001));
        float behind=0.;
        for(int j=0;j<3;j++){
          float k=float(j);
          vec2 u=bearing*(5.35+1.62*k)+31.4*k;
          float r=no(u),peak=1.-abs(2.*r-1.);
          float y=.187-.057*k+.14*peak*peak+.095*(no(u*2.67)-.45)+.038*(no(u*5.7)-.53)+.015*(no(u*15.)-.5)-.071*pow(s,26.);
          float thickness=y-d.y;
          float lift=1.-smoothstep(.0,.133+.029*wool,thickness);
          vec3 tone=mix(vec3(.207,.283,.293),vec3(.006,.019,.038),hour.y);
          float feather=max(.0013,fwidth(thickness));
          c=mix(c,tone,smoothstep(-feather,feather,thickness)*(.19+.136*k)*(.27+.73*lift));
          behind=max(behind,smoothstep(-feather,feather,thickness));
        }
        vec3 dd=fwidth(d);float px=length(dd)*.6;
        if(hour.y>.45){
          float open=smoothstep(.45,.95,hour.y)*(1.-behind)*smoothstep(.03,.22,d.y)*(1.-.5*breath)*(1.-smoothstep(.988,.9975,s));
          c+=open*(vec3(.72,.82,1.)*.95*stars(d,px,30.,.42,.0015)+vec3(1.,.95,.84)*1.6*stars(d.zxy,px,10.,.42,.0032));
        }
        float disc=max(0.,1.-s);
        float show=1.-smoothstep(.17,.49,hour.y)+smoothstep(.51,.84,hour.y);
        vec3 light=mix(vec3(.97,.545,.219),vec3(.37,.55,.62),hour.y);
        float ring=exp(-disc*143.)*.178+exp(-disc*33.)*.086;
        c+=light*ring*(.38+.84*hour.x+1.07*hour.y)*show;
        float radius=.00196+.00024*hour.y;
        c+=show*hour.x*vec3(.25,.115,.05)*exp(-disc*265.);
        float edge=max(.000076,fwidth(disc)*.87);
        vec3 disk=mix(vec3(.928,.372,.212),vec3(1.,.76,.318),hour.x);
        disk+=vec3(.122,.207,.19)*hour.x*exp(-disc*642.);
        disk=mix(disk,vec3(.835,.925,.958)*(.954+.053*no(q*68.)),hour.y);
        c=mix(c,disk,show*(1.-smoothstep(radius-edge,radius+edge,disc)));
        c*=1.+.018*(no(p*470.)-.5)+.03*(no(p*120.)-.5);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }`});
    const sky=new T.Mesh(new T.SphereGeometry(365,36,24),skym);
    skym.addEventListener('dispose',()=>phases50.remove?.());
    sky.name='雲湖・淡墨丹陽與青黛月色';sky.frustumCulled=false;sky.renderOrder=-8;root.add(sky);
    const anchors=[
      [-17,81,6.4],[-24,72,6.25],[-25,60,4.8],[-22,51,3.1],[-14,46,1.9],[-3,45,1.55],[9,44,1.65],[21,41,1.7],[34,36,1.95],[43,28,2.35],[48,18,3.05],[50,5,4.1],[48,-7,5.3],[47,-19,6.2],[50,-30,8.1],[55,-39,10.45],[59,-48,13.25],[61,-58,14.12],[59,-66,14.85]
    ];
    function lakeR(x,z){
      let u=(x-cx)/rx,v=(z-cz)/rz,a=Math.atan2(v,u);
      return Math.hypot(u,v)/(1+0.047*Math.sin(3*a+.52)+.023*Math.sin(7*a-.6));
    }
    const walks47=[[-22,53,3.5,-15,55,4.12],[49,-27,7.62,54.4,-27,7.81],[26,39,1.87,27,47,2.9],[-25,60,4.8,-43,58,6.1],[55,-39,10.45,72,-41,11],[9,44,1.65,11,61,4.3]];
    const flats47=[[-14.5,55,4.12,4.1],[55.3,-27,7.81,3.02],[-47,58,6.1,6],[72,-41,11,5],[11,61,4.3,5],[27,48,2.9,6],[57,18,4.1,5.2]];
    // Same segment and tie order as the authored trail. Precompute only constants.
    const trailParts=(()=>{
      const parts=[];
      const push=(a,b,c,A,B,C)=>{const u=A-a,v=B-b;parts.push(a,b,c,u,v,C,u*u+v*v)};
      for(let i=1;i<anchors.length;i++)push(...anchors[i-1],...anchors[i]);
      for(const row of walks47)push(...row);
      return Float64Array.from(parts);
    })();
    function pathInfo(x,z){
      let d2=Infinity,height=0;
      const p=trailParts;
      for(let n=0;n<p.length;n+=7){
        const a=p[n],b=p[n+1],u=p[n+3],v=p[n+4],t=clamp(((x-a)*u+(z-b)*v)/p[n+6]);
        const d=(a+t*u-x)**2+(b+t*v-z)**2;
        if(d<d2){d2=d;height=mix(p[n+2],p[n+5],t)}
      }
      return [Math.sqrt(d2),height];
    }
    /* 月洞門外的路（主委 12/28 12:00「月門外要有路一路延伸出去 好像可以走去很遠的感覺」、12:12「多做一座山 把路導去山後面藏起來」）：
       接在山口的步道後面，沿著新的那座山的山腳彎上去，繞到山後面就看不到了。只是風景，不改原本的地形、不改能走的範圍。
       每一點：[x, z, 路面多高] */
    const far28=[[-17,81,6.4],[-16.6,86,6.8],[-19,91,7.8],[-23.2,95.5,9],[-26.8,100,10.9],[-28.6,105,12.9],[-28.2,110,14.4],[-25.4,115,15.4],[-20.4,119,16],[-14,121.4,16.2],[-7,122,16]];
    const farLine28=(()=>{const L=[],n=far28.length;for(let i=0;i<n-1;i++){const a=far28[Math.max(0,i-1)],b=far28[i],c=far28[i+1],d=far28[Math.min(n-1,i+2)];for(let k=0;k<5;k++){const t=k/5,q=[0,1,2].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t));L.push(q)}}L.push(far28[n-1]);return L})();
    /* [離路中間幾公尺, 走到這條路的幾成, 路面多高] */
    function farRoad28(x,z){let D=1e9,s=0,Y=0;const n=farLine28.length-1;for(let i=0;i<n;i++){const a=farLine28[i],b=farLine28[i+1],u=b[0]-a[0],v=b[1]-a[1],t=clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v)),d=(a[0]+t*u-x)**2+(a[1]+t*v-z)**2;if(d<D){D=d;s=(i+t)/n;Y=a[2]+t*(b[2]-a[2])}}return [Math.sqrt(D),s,Y]}
    function field(x,z,salt=71){
      const ix=Math.floor(x),iz=Math.floor(z),u=x-ix,v=z-iz,fx=u*u*(3-2*u),fz=v*v*(3-2*v);
      function n(i,j){let k=Math.imul(i+salt,374761393)^Math.imul(j-salt,668265263);k=Math.imul(k^(k>>>13),1274126177);return ((k^(k>>>16))>>>0)/4294967295;}
      return mix(mix(n(ix,iz),n(ix+1,iz),fx),mix(n(ix,iz+1),n(ix+1,iz+1),fx),fz);
    }
    const peaks=[
      [-88,-68,50,39,33],[-73,-109,54,42,39],[-9,-91,16,27,33],[30,-103,51,41,35],[76,-95,58,36,34],[110,-65,52,30,43],[107,7,42,34,55],
      [-101,-17,54,34,43],[-99,47,41,35,45],[85,67,34,31,38],[-49,79,16,20,27],[15,86,12,23,18],[80,-42,24,26,26]
    ];

    // Match the cliff opening to the terrain's exact grid. Local +Z into the mountain.
    const lipX=168*259/193-129.5, lipZ=118.5*252/193-138;
    const glade48=x=>18+1.56*smooth(52,57,x)-9.02*smooth(57,70,x)+11.21*smooth(71,84,x)-(21.75-lipZ)*smooth(84,93,x);
    const span50=z=>2.35+.43*(1.-smooth(42,46,z))+3.37*smooth(46,52,z)-2.92*smooth(57,62,z);
    const passage=(x,z)=>x>=lipX&&x<lipX+19.56&&Math.abs(z-lipZ)<span50(42+x-lipX);
    // Both landings meet a terrain grid edge. Beyond it, only the earth is walkable.
    const shoreX=126*259/193-129.5, shoreZ=135*252/193-138;
    function dockAxis(z){return -1.82+1.45*smooth(shoreZ,45,z);}
    function ferryPath(x,z){return z>28.7&&z<45.2?Math.abs(x-dockAxis(z)):999;}
    const mountainData=peaks.map(([px,pz,py,w,d])=>({px,pz,py,w,d,power:.90+.21*field(px,pz,600)}));
    function h(x,z){
      const r=lakeR(x,z);
      let y=mix(-9,0.2,smooth(.3,1,r))+8.1*smooth(1.01,1.58,r)+1.45*Math.sin(x*.103+z*.038)*Math.sin(z*.103-x*.026)*smooth(1.02,1.25,r);
      let envelope=smooth(1.03,1.42,r);
      let warp=0;
      if(envelope>0){
      let high=0;
      for(let j=0;j<mountainData.length;j++){
        const {px,pz,py,w,d,power}=mountainData[j];
        if(high>=py)continue;
        const q=((x-px)/w)**2+((z-pz)/d)**2;
        // For q>=1 and power>=.90, the monotone summit envelope is bounded by
        // .195 at q=1, .0034 at q=4 and .000008 at q=9. Keep a wide safety margin.
        if((q>=1&&high>=py*.2)||(q>=4&&high>=py*.004)||(q>=9&&high>=py*.00001))continue;
        high=Math.max(high,py*Math.exp(-1.64*Math.pow(q,power)));
      }
      // Broken weathered ridges, not parallel sine cuts along every summit.
      const heightBand=smooth(17,39,high);warp=field(x*.026,z*.031,87);const
        wall=field(x*.103+z*.017+warp*1.8,z*.05-x*.027,63),
        spur=field(z*.168+warp*.85,x*.119-z*.035,17),
        flank=field(x*.065,z*.058,41);
      y+=envelope*(high*(.91+.24*flank)+smooth(5,36,high)*(12*(.43-Math.abs(wall-.52))+7*(.35-Math.abs(spur-.47)))+(flank-.45)*2.1);
      y+=heightBand*envelope*(6.1*(.28-Math.abs(field(x*.19+z*.071+warp*.84,z*.08,53)-.54))+5.8*(.29-Math.abs(field(z*.131-x*.035,x*.276+flank*.51,42)-.51)));
      const torn=field(x*.081+warp*.62,z*.057,48);
      y+=envelope*smooth(13,39,high)*(13*(torn-.47)+8*(flank-.5)+6.23*(field(x*.14+spur*.44,z*.087+flank*.74,309)-.52));
      // Low wooded fingers below the bare ridges.
      y+=smooth(1.04,1.27,r)*(1-smooth(1.32,1.64,r))*field(x*.057,z*.05,803)*3.5;
      }
      // Carve a headwater shelf, two short drops and a sheltered stream mouth.
      if(z< -54&&z> -92&&Math.abs(x+27)<12){
        const axis=-27+.17*(-70-z)+Math.sin((z+70)*.62)*1.12;
        const n=Math.abs(axis-x),shelf=.21+1.3*smooth(56,72,-z)+5.3*smooth(62,65,-z)+6.1*smooth(72,75,-z)+1.7*smooth(76,82,-z);
        const wall=shelf+smooth(1.46,4.7,n)*(2.33+field(x*.38,z*.29)*3.43)*smooth(55,64,-z);
        y=mix(y,wall,(1.-smooth(3.2,9.3,n))*smooth(54,61,-z)*(1-smooth(81,91,-z)));
      }
      let island=Math.exp(-((x+12)**2/131+(z+24)**2/114)); y+=island*(11.8+field(x*.3,z*.3)*2.6);
      y+=2.2*Math.exp(-((x+7)**2/14+(z-38)**2/10));
      if(r>.79&&r<1.16){
        const lobe=field(x*.105,z*.098,544);
        y+=smooth(.79,.97,r)*(1-smooth(1.,1.16,r))*smooth(6.,16.,Math.abs(x))*(2.3*(lobe-.44)+.48*field(z*.66,x*.51));
      }
      const [dp,hp]=pathInfo(x,z);y=mix(hp,y,smooth(2.4,16.3,dp));
      const ps=Math.hypot((x-59)*.8,z+66); y=mix(14.85,y,smooth(7.8,21,ps));
      for(const [a,b,c,r] of flats47)y=mix(c,y,smooth(r,r+10.4,Math.hypot(x-a,z-b)));

      if(x>50&&x<133&&Math.abs(z-lipZ)<27){
        const a=Math.abs(z-glade48(x)),d=x-lipX;

        const t=smooth(50,56,x)*(1-smooth(5.7,18.,a));
        const apron=3.72+.81*smooth(52,64,x)-.42*smooth(66,73,x)+1.09*smooth(75,92,x);
        const edge=smooth(1.52,5.7,a)*(.35+.88*field(x*.23,z*.41))+
          smooth(4.,10.,a)*(1.1+2.71*field(x*.13,z*.19));
        // The floor and the first row of the vault meet at the grid lip.
        // Keep only a low rock brow there. Ease the cut back into the ridge
        // over several rows, tapering the two shoulders independently.
        const trailFloor=apron+edge*(1.-smooth(91,94,x)*(1.-smooth(2.9,5.,a)));
        if(d<=0){
          y=mix(y,trailFloor,t);
        }else{
          const u=z-lipZ,grain=field(x*.139,z*.146,81);
          const ledge=field(x*.084+u*.032,z*.101+warp*.75,903);
          const split=field(d*.069+u*.08,z*.141,310);
          const span=22.4+5.6*(split-.5)+2.3*(grain-.5);
          const depth=smooth(.88,span,d);
          const crown=smooth(.01,1.31,d)*(1-smooth(3.65,10.8,a));
          const vault=7.25+1.36*grain+1.24*ledge+.64*Math.cos(u*.87+d*.39);
          const ribs=smooth(1.2,6.1,d)*(1-smooth(11.,22.,d))*
            (4.4*(ledge-.41)+2.7*(grain-.5)+1.59*(split-.37));
          const slope=trailFloor+crown*vault+ribs;
          y=mix(y,slope,t*(1-depth));
        }
      }
      const basin48=Math.hypot((x-11)*.8,z-59.78);
      y=mix(y,3.66,1-smooth(2.68,4.39,basin48));
      y=mix(y,.57+(z-32-.23*(23-x)-1.1*Math.sin(x*.64))*.24,(1-smooth(6.,11.,Math.abs(x-24)))*(1-smooth(3.,7.,Math.abs(z-32))));
      y+=smooth(1.,6.,-48-x)*(1-smooth(6.,14.,Math.abs(z-58)))*6;
      if(x>31&&x<51){
        const off=Math.abs(z-way46(x));
        const bed=mix(-.71,landing52(x)-.016,smooth(36.76,shoreX,x));
        y=mix(y,bed,smooth(31,36,x)*(1-smooth(48,51,x))*(1-smooth(2.02,5.3,off)));
      }
      if(z>27&&z<45&&x>-9&&x<7){
        const d=ferryPath(x,z),edge=shoreZ-.92*smooth(1.9,4.7,d)*field(x*.72,z*.47);
        const bank=-.37+.48*smooth(31.2,edge-1.32,z)+1.48*smooth(edge-1.47,edge,z);
        y=mix(y,bank,smooth(28.9,33.3,z)*(1-smooth(shoreZ+.1,44,z))*(1-smooth(2.16,5.06,d)));
      }
      return mix(6.21,y,smooth(3.81,7.2,Math.hypot(x-53,z+19)));
    }
    function mesh(g,m,x=0,y=0,z=0,parent=root){
      let o=new T.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;parent.add(o);return o;
    }
    const mat=(color,opt={})=>new T.MeshStandardMaterial({color:new T.Color(color).convertSRGBToLinear(),roughness:.85,...opt});
    const elm=mat(0x986447),dark=mat(0x604839),trim=mat(0xcd9865),pathWood=[elm,mat(0xa77756),mat(0x905f46),mat(0xad805d)];
    const rainwood=mat(0x7b715e);
    // Long grain follows dock boards; distant material stays quiet at phone resolution.
    for(const wood of [elm,dark,trim,rainwood,...pathWood]){
      wood.onBeforeCompile=shader=>{
        shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 timber;').replace('#include <begin_vertex>','#include <begin_vertex>\ntimber=(modelMatrix*vec4(position,1.)).xyz;');
        shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 timber;').replace('#include <color_fragment>',`#include <color_fragment>
          vec3 P=timber;
          float bend=sin(P.x*1.53+P.y*.73)*.64+sin(P.x*2.91+P.z*1.33)*.25;
          vec2 logP=vec2(P.x*.62, P.z*7.7+bend), q=floor(logP);
          float fleck=fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453)-.5;
          float d=(sin(logP.y*8.+bend*3.)*.26+fleck*.36)*smoothstep(.07,.66,fract(logP.x+bend*.12));
          float v=sin(P.y*47.+bend*2.1)*.44;
          float aa=1.-smoothstep(.022,.092,max(length(dFdx(P)),length(dFdy(P))));
          float grain=mix(v,d,smoothstep(.2,.55,abs(normalize(cross(dFdx(P),dFdy(P))).y)));
          diffuseColor.rgb*=1.+grain*.142*aa+.040*fleck;
        `);
      };
    }
    const straw=mat(0x76918b),roofVerdigris=mat(0xffffff,{vertexColors:true,side:T.DoubleSide}),roofCol=[straw,roofVerdigris],trailStone=mat(0x879d9a),paper=mat(0xffd18a,{emissive:0xffaf57,emissiveIntensity:.64});
    const box=(w,y,d,m,x,h0,z,parent)=>mesh(new T.BoxGeometry(w,y,d),m,x,h0,z,parent);
    function beam(a,b,r,m,parent=root,facets=8){
      const P=V(...a),Q=V(...b),delta=Q.clone().sub(P);const o=mesh(new T.CylinderGeometry(r,r,delta.length(),facets),m,...P.add(Q).multiplyScalar(.5).toArray(),parent);
      o.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());return o;
    }
    const g=new T.PlaneGeometry(259,252,193,193);g.rotateX(-Math.PI/2);g.translate(0,0,-12);
    let pp=g.attributes.position,c=new Float32Array(pp.count*3);
    const grassA=new T.Color(0x315651),grassB=new T.Color(0x899c49),stoneA=new T.Color(0x769fcb),stoneB=new T.Color(0x365c98),beach=new T.Color(0xa99b7d),wet=new T.Color(0x638983),trail=new T.Color(0xcbb18d),alpine=new T.Color(0xd4e1dc),deep=new T.Color(0x355f65);
    for(let i=0;i<pp.count;i++){if(!(i&255)&&due())await breath();
      const x=pp.getX(i),z=pp.getZ(i),y=h(x,z), r=lakeR(x,z), pd=pathInfo(x,z)[0];
      const sx=(h(x+.9,z)-h(x-.9,z))/1.8,sz=(h(x,z+.9)-h(x,z-.9))/1.8,
      slope=Math.hypot(sx,sz),noise=.65*field(x*.12,z*.105,53)+.35*field(x*.34+z*.083,z*.29,82);
      const a=grassA.clone().lerp(grassB,clamp(noise)), stone=stoneA.clone().lerp(stoneB,smooth(-.2,1.1,noise+slope*.23));
      a.lerp(stone,Math.max(.9*smooth(.62,1.15,slope),smooth(21,63,y)*.88));
      const bank=y+.56*(field(x*.34,z*.37,133)-.5)+.19*(noise-.5);
      a.lerp(beach,(1-smooth(.67,1.42,bank))*(1-smooth(1.06,1.17,r)));
      a.lerp(wet,.61*(1-smooth(.44,.84,bank)));
      if(r<.68&&y>0)a.lerp(grassA,.94*smooth(.1,1.2,y));a.lerp(wet,1-smooth(-1.1,.40,y));a.lerp(deep,.73*(1.-smooth(-6,-.6,y)));
      const snow=smooth(35,50,y+(noise-.5)*12)*(1.-.6*smooth(.8,1.68,slope));
      a.lerp(alpine,snow*.82);
      a.lerp(trail,(1-smooth(1.4,2.8,Math.min(pd,z>=shoreZ-.5?ferryPath(x,z):999,x>38&&x<50?Math.abs(z-way46(x)):999,x>50&&x<lipX+.1?Math.abs(z-glade48(x)):999)))*(.8+.12*noise));
      a.convertSRGBToLinear().multiplyScalar(.71+.44*noise);
      // Keep the path, bank and understory in the land itself, independently of ink.
      // Moss follows the low benches. Exposed banks share the cliff's mineral colour.
      const cliff57=smooth(.32,.99,slope),toe57=smooth(2.1,8.8,y+2.3*cliff57+2.1*(noise-.5));
      const moss57=new T.Color(.135,.208,.121).lerp(new T.Color(.33,.39,.345),toe57).multiplyScalar(.77+.38*noise);
      a.lerp(moss57,smooth(.72,1.86,bank)*smooth(1.62,3.13,pd)*(.27+.69*cliff57));
      a.lerp(new T.Color(.043,.089,.098),.73*smooth(.04,.37,bank)*(1-smooth(.54,.83,bank)));
      const grove=smooth(45,53,x)*(1-smooth(95,97,x))*(1-smooth(16,23,Math.abs(z-18)));
      if(grove>0)a.lerp(new T.Color(.362,.34,.233).lerp(new T.Color(.064,.123,.066),smooth(.74,2.12,Math.abs(z-glade48(x)))).multiplyScalar(.71+.24*noise),grove);
      const jade=.28*a.r+.55*a.g+.17*a.b;
      a.lerp(new T.Color(.78*jade,.955*jade,.793*jade),.54);
      pp.setY(i,y);a.toArray(c,i*3);
    }

    // Seven terrain quads are absent from both land and ink outline. Stitch
    // their shared boundary to the tunnel mouth below.
    const faces51=[];
    for(let row=0;row<193;row++)for(let col=0;col<193;col++){
      if(col===168&&row>=115&&row<122)continue;
      const k=(row*193+col)*6;
      for(let j=0;j<6;j++)faces51.push(g.index.array[k+j]);
    }
    g.setIndex(faces51);
    g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();
    // Local relief of the two terrain meshes. A short ridge can hold as much ink
    // at its crown as a tall one. Convex ribs guide the interrupted dry strokes.
    function relief53(geometry,cols,rows,wrap){
      const p=geometry.attributes.position,v=new Float32Array(p.count*2);
      const sampleOffsets=[];
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6;
        for(const r of [2,6,12,19])sampleOffsets.push(Math.round(Math.cos(a)*r),Math.round(Math.sin(a)*r*(wrap?.32:1)));
      }
      for(let i=0;i<p.count;i++){
        const y=p.getY(i),x=i%cols,z=(i/cols)|0;
        let high=y,low=y,shoulder=0;
        for(let j=0;j<sampleOffsets.length;j+=2){
          const u=x+sampleOffsets[j],w=z+sampleOffsets[j+1];
          const n=clamp(w,0,rows-1)*cols+(wrap?(u+cols)%cols:clamp(u,0,cols-1));
          const h=p.getY(n);
          high=Math.max(high,h);low=Math.min(low,h);
          if(j%8===0)shoulder+=y-h;
        }
        v[i*2]=clamp((y-low)/Math.max(6,high-low));
        v[i*2+1]=clamp(.5+shoulder*.037);
      }
      geometry.setAttribute('relief53',new T.BufferAttribute(v,2));
      const col=geometry.attributes.color,uv=[];
      for(let i=0;i<p.count;i++){
        const y=p.getY(i),x=p.getX(i),z=p.getZ(i);
        uv.push((x+.23*z)/13,(z-.23*x)/13);
        if(y<=8||(wrap&&i<cols))continue;
        const f=smooth(8,25,y),shade=.75-.691*smooth(.02,1,v[2*i]*.79+.21*smooth(13,54,y));
        col.setXYZ(i,mix(col.getX(i),shade*.94,f),mix(col.getY(i),shade+.024,f),mix(col.getZ(i),shade*.96+.026,f));
      }
      geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    }
    if(due())await breath();relief53(g,194,194,false);

    // Opaque ground uses only built-in standard material features. Mipped
    // fine aggregate is generated once, with no additional scene RNG draws.
    const grit54=(()=>{
      const n=256,bytes=new Uint8Array(n*n*4);
      for(let i=0;i<n*n;i++){
        const x=i%n,z=(i/n)|0;
        const tone=230+35*(field(x,z,456)-.5)+13*(field(x>>1,z>>1,864)-.5);
        bytes.set([tone,tone,tone,255],i*4);
      }
      const map=new T.DataTexture(bytes,n,n);
      map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;
      map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
      return map;
    })();
    const earth=mat(0xffffff,{vertexColors:true,side:T.DoubleSide,map:grit54});
    earth.color.setScalar(255/230);
    const inkMaterial=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,
      polygonOffsetFactor:-1,polygonOffsetUnits:-1,uniforms:Object.assign({hour:hour50,wind57:skyTime},shade70?.uni),
      vertexShader:`varying vec3 cloudLand,vNormal54;varying vec2 slope53;attribute vec2 relief53;
      void main(){
        cloudLand=position;vNormal54=normal;slope53=relief53;
        vec4 mvPosition=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mvPosition;
      }`,
      fragmentShader:`varying vec3 cloudLand,vNormal54;varying vec2 slope53;uniform vec2 hour;uniform float wind57;
      ${shade70?.wash||''}
      float cloudGrit(vec3 p){vec3 q=fract(p*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);} float wash49(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(cloudGrit(vec3(a,3.)),cloudGrit(vec3(a+vec2(1.,0.),3.)),f.x),mix(cloudGrit(vec3(a+vec2(0.,1.),3.)),cloudGrit(vec3(a+1.,3.)),f.x),f.y);}
      void main(){
        vec3 vViewPosition=cameraPosition-cloudLand;
        vec3 unit=fwidth(cloudLand);
        vec2 drift49=cloudLand.xz+cloudLand.y*vec2(.194,-.214);
        float brush49=wash49(drift49*.059);
        vec2 bend49=drift49+4.51*vec2(brush49,wash49(.119*drift49+3.3));
        float strata=2.*wash49(.174*bend49)-1.;
        float fleck=(cloudGrit(floor(cloudLand*4.3))-.5)*(1.-smoothstep(.13,.55,length(unit)));
        float stratum=wash49(bend49*.97)-.5;
        vec3 N=normalize(vNormal54);
        float wall57=1.-smoothstep(.55,.93,abs(N.y));
        float a48=mix(smoothstep(6.,15.,cloudLand.y+1.7*strata),smoothstep(2.,7.7,cloudLand.y+.68*strata),wall57);
        float side48=dot(N,normalize(vec3(-.32,.61,.39)));
        vec2 ridge49=vec2(.86*bend49.x-.51*bend49.y,.51*bend49.x+.86*bend49.y);
        float trace=wash49(ridge49*vec2(.139,.32)+strata*vec2(.63,-.12))-.5;
        float ink49=(wash49(ridge49*vec2(.34,1.17)+vec2(trace,brush49))-.5)*(1.-smoothstep(.38,2.,length(unit)));
        float torn49=wash49(.45*cloudLand.xz+vec2(brush49,trace)+cloudLand.y*vec2(.029,.013));
        float dry49=(.49-abs(ink49*2.))*smoothstep(.18,.86,torn49);
        float brush=smoothstep(-.57,1.045,.91*side48+.51*trace+.36*ink49+.18*strata+.053*fleck+.32*dry49+.21*(torn49-.49));
        float far48=smoothstep(71.,213.,length(vViewPosition));
        float crown=clamp(.77*slope53.x+.23*smoothstep(13.,55.,cloudLand.y)+.079*strata+.071*trace,0.,1.);
        float rib=smoothstep(.53,.79,slope53.y+.065*ink49);
        vec2 drag=cloudLand.xz+cloudLand.y*vec2(.092,-.121)+vec2(2.2*brush49,.81*strata)+.61*trace;
        // Biplanar dry-brush fibres. The broad saturated stroke breaks into
        // smaller threads in the direction of the fall line.
        float horiz=N.x*N.x/(.001+N.x*N.x+N.z*N.z);
        vec2 f1=vec2(drag.x+.24*drag.y,cloudLand.y+.45*drag.y);
        vec2 f2=vec2(drag.y-.25*drag.x,cloudLand.y+.35*drag.x);
        float down=mix(wash49(f1*vec2(.77,.061)),wash49(f2*vec2(.77,.061)),horiz);
        float hair=mix(wash49(f1*vec2(2.83,.162)+down),wash49(f2*vec2(2.83,.162)+down),horiz);
        float bleed=smoothstep(.32,.76,down*.8+.2*hair+.13*trace);
        float crest=smoothstep(.49,.99,crown);
        float gap=(1.-smoothstep(.075,.695,crown))*(.67+.33*brush49);
        float pigment=smoothstep(.09,.98,crown)*(.76+.157*bleed+.18*(1.-brush));
        pigment+=rib*.27*smoothstep(.25,.88,crown)+.10*(hair-.5)*crest;
        vec3 slate=mix(vec3(.799,.825,.772),vec3(.026,.054,.061),clamp(pigment,0.,1.));
        slate*=1.+(.27*trace+.057*stratum+.09*ink49+.22*(hair-.5))*(1.-gap);
        slate=mix(slate,vec3(.848,.866,.82),.52*far48);
        // Fractured mineral washes descend past the cloud layer. Keep the valley
        // light between them so the foot of the mountains never forms a belt.
        vec2 flank57=cloudLand.xz+vec2(.23,-.18)*cloudLand.y;
        float cut57=wash49(.082*flank57+.23*strata+.15*down);
        float ledge57=cloudLand.y+8.4*(cut57-.5)+4.6*(brush49-.5)+1.7*strata;
        float foot57=smoothstep(1.,20.,ledge57);
        vec3 bed57=mix(vec3(.29,.362,.312),vec3(.523,.584,.553),.37*wall57+.63*foot57);
        slate=mix(bed57*(.86+.22*brush+.084*trace),slate,foot57);
        // Soft valley wash, anchored at the slope, interrupted by convex ridges.
        float shoulder57=smoothstep(1.,8.,cloudLand.y)*(1.-smoothstep(20.,39.,cloudLand.y));
        float ridge57=.35*down+.16*hair+.25*(1.-cut57)+.24*(1.-brush);
        float sink57=smoothstep(.26,.79,ridge57)*(.34+.54*(1.-cut57)+.12*strata);
        slate=mix(slate,vec3(.127,.205,.2),shoulder57*sink57*(.59+.41*wall57));
        vec2 vap57=cloudLand.xz+wind57*vec2(.29,-.128);
        float pocket57=wash49(.046*vap57+vec2(.45*brush49,0.));
        float roll57=wash49(.092*vap57+vec2(pocket57,.05*cloudLand.y)+wind57*.009);
        float air57=(cloudLand.y-5.8-6.*pocket57-5.*roll57)/(2.8+3.8*roll57);
        float haze57=exp(-air57*air57*1.55)*smoothstep(.15,.78,.7*pocket57+.3*roll57)
          *smoothstep(5.,32.,length(vViewPosition))*(1.-.6*smoothstep(.34,.87,slope53.y));
        slate=mix(slate,vec3(.90,.919,.889),.49*haze57);
        slate*=mix(vec3(1.,1.,1.)-hour.x*vec3(.018,.103,.141),vec3(.129,.195,.303),hour.y);
        gl_FragColor=vec4(slate,a48);
        vec3 eye50=normalize(cameraPosition-cloudLand);
        float grazing50=abs(dot(N,eye50));
        float edge50=fwidth(grazing50);
        if(a48>.002){
          vec2 grain50=cloudLand.xz*.67+cloudLand.y*vec2(.084,-.052);
          float dry50=wash49(grain50*2.53+vec2(brush49,strata));
          float loaded50=smoothstep(.17,.68,.59*torn49+.41*dry50+.16*trace);
          float width50=.038+.091*loaded50;
          float stroke50=1.-smoothstep(width50*.33,width50+.64*edge50,grazing50);
          float stain50=1.-smoothstep(.012,.34,grazing50);
          float crease50=smoothstep(.075,.57,.4-side48+.26*trace);
          float dryBrush50=smoothstep(.21,.48,abs(ink49)*.85+.24*dry50)*crease50;
          float broken53=smoothstep(.33,.72,.41*dry50+.37*hair+.22*down);
          float scribe53=(.57*rib+.29*bleed)*broken53*smoothstep(.19,.78,crown);
          float weight50=clamp(.84*stroke50*(.42+.58*loaded50)+.28*stain50+.34*dryBrush50+scribe53,0.,.96);
          vec3 pigment50=mix(vec3(.007,.026,.031),vec3(.133,.204,.192),smoothstep(85.,211.,length(vViewPosition)));
          gl_FragColor.rgb=mix(gl_FragColor.rgb,min(gl_FragColor.rgb,pigment50),weight50*a48*(1.-.74*gap)*(1.-.87*haze57));
          ${shade70?'if(cloudLand.y<30.)gl_FragColor.rgb*=lkWash(cloudLand,N);':''}
        }
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }`});
    function inkMountains54(geo){
      const top=new T.BufferGeometry(),ids=geo.index.array,p=geo.attributes.position,raw=[];
      for(const key of ['position','normal','relief53'])top.setAttribute(key,geo.attributes[key]);
      for(let i=0;i<ids.length;i+=3){
        if(Math.max(p.getY(ids[i]),p.getY(ids[i+1]),p.getY(ids[i+2]))>1.3)raw.push(ids[i],ids[i+1],ids[i+2]);
      }
      top.setIndex(raw);
      const o=mesh(top,inkMaterial);o.name='疊墨山脊';o.renderOrder=-3;o.receiveShadow=false;o.castShadow=false;
      return top;
    }
    mesh(g,earth).name='無縫山湖地形';
    // Narrow reverse shell fills only the skyline, modulated in world space.
    const brushRim=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,transparent:true,
      vertexShader:`varying vec3 w;varying float d;
      void main(){w=position;vec4 clip=projectionMatrix*modelViewMatrix*vec4(position,1.);
        d=clip.w;vec2 n=(normalMatrix*normal).xy;
        float swell=sin(w.x*1.86+w.z*.744+w.y)*.18+.61;
        clip.xy+=vec2(projectionMatrix[0][0]/projectionMatrix[1][1],1.)*n*.0061*clip.w*swell*smoothstep(12.,26.,w.y);
        gl_Position=clip;}`,
      fragmentShader:`varying vec3 w; varying float d;
        float h(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);}
        void main(){float f=h(floor(w.xz*2.9+w.y*.59));float fade=smoothstep(78.,204.,d);
          gl_FragColor=vec4(mix(vec3(.04,.126,.127),vec3(.245,.331,.317),fade),(.37+.53*f)*(1.-.61*fade)*smoothstep(15.,28.,w.y));}`});
    let back28=null;
    mesh(inkMountains54(g),brushRim).name='飛白山脊';
    if(due())await breath();{ // Extend the actual edge samples, so a high camera still sees overlapping ridges below the skyline.
      const ring=[],P=[],I=[],C=[];
      for(let i=0;i<193;i++)ring.push(i);
      for(let i=0;i<193;i++)ring.push(193+i*194);
      for(let i=0;i<193;i++)ring.push(194*194-1-i);
      for(let i=0;i<193;i++)ring.push((193-i)*194);
      const n=ring.length;
      for(let j=0;j<=18;j++)for(let i=0;i<n;i++){
        let k=ring[i],t=j/18,px=pp.getX(k),pz=pp.getZ(k),x=px*(1+t*.68),z=(pz+12)*(1+t*.68)-12;
        let v=field(x*.021,z*.022,789),w=field(x*.076,z*.047,703);
        let y=mix(pp.getY(k),8+(32*v+14*w-5)*smooth(.03,.4,t)+7*Math.sin(14*t+.03*x),smooth(.0,.43,t));
        P.push(x,y,z);
        const col=new T.Color().fromArray(c,3*k).lerp(stoneB.clone().lerp(stoneA,v*.7),smooth(0,.27,t));C.push(col.r,col.g,col.b);
        if(j){let a=i+j*n,b=(i+1)%n+j*n;I.push(a-n,b-n,a,a,b-n,b)}
      }
      if(due())await breath();const back=new T.BufferGeometry();back.setAttribute('position',new T.Float32BufferAttribute(P,3));back.setAttribute('color',new T.Float32BufferAttribute(C,3));back.setIndex(I);back.computeVertexNormals();relief53(back,n,19,true);mesh(back,earth).name='雲外山嶺';inkMountains54(back);back28=back;
    }
    { /* 月洞門外的那座山：跟旁邊的山同一種土、同一種墨。邊緣沉到原本的地面下面 */
      const X0=-46,Z0=91,WX=56,WZ=46,nx=62,nz=51,bp=back28.attributes.position,rn=193*4;
      /* 原本的地有多高：近的查地形，z 114 以後查外圈的山 */
      const base28=(x,z)=>{if(z<=113.9){const X=clamp((x+129.5)/259,0,.999999)*193,Z=clamp((z+138)/252,0,.999999)*193,ix=Math.floor(X),iz=Math.floor(Z),u=X-ix,v=Z-iz,i=iz*194+ix;return u+v<1?(1-u-v)*pp.getY(i)+u*pp.getY(i+1)+v*pp.getY(i+194):(u+v-1)*pp.getY(i+195)+(1-u)*pp.getY(i+194)+(1-v)*pp.getY(i+1)}
        const k=(z+12)/126,t=clamp((k-1)/.68*18,0,17.99),j=Math.floor(t),I=clamp((129.5-x/k)/259*193,0,191.99),i=Math.floor(I),at=(a,b)=>bp.getY(386+a+b*rn);return mix(mix(at(i,j),at(i+1,j),I-i),mix(at(i,j+1),at(i+1,j+1),I-i),t-j)};
      const top28=(x,z)=>{const b=base28(x,z),w=field(x*.06,z*.06,281),q=((x+13.5+3*(w-.5))/16.5)**2+((z-111.5)/13.5)**2,up=Math.exp(-1.75*Math.pow(q,1.12));
        let y=b-.7+20.5*up*(.86+.28*field(x*.09,z*.083,417));y+=up*(5.2*(.30-Math.abs(field(x*.16+z*.05,z*.10,133)-.52))+3.4*(.28-Math.abs(field(z*.21,x*.18,58)-.5)))*smooth(.08,.5,up);
        const [d,s,Y]=farRoad28(x,z),on=smooth(.16,.34,s);/* 路面整平，兩邊慢慢接回山坡 */return mix(mix(Y,y,smooth(1.7,7.2,d)),y,1-on)};
      const G=new T.PlaneGeometry(WX,WZ,nx-1,nz-1);G.rotateX(-Math.PI/2);G.translate(X0+WX/2,0,Z0+WZ/2);const p=G.attributes.position,uv=G.attributes.uv,C=new Float32Array(p.count*3),col=new T.Color(),jade=new T.Color(),st=new T.Color();
      const tone=(x,z,road)=>{const noise=.65*field(x*.12,z*.105,53)+.35*field(x*.34+z*.083,z*.29,82);col.copy(grassA).lerp(grassB,clamp(noise));if(road)col.lerp(trail,.8+.12*noise);else{const sl=Math.hypot(top28(x+.9,z)-top28(x-.9,z),top28(x,z+.9)-top28(x,z-.9))/1.8;col.lerp(st.copy(stoneA).lerp(stoneB,smooth(-.2,1.1,noise+sl*.23)),.9*smooth(.62,1.15,sl))}
        col.convertSRGBToLinear().multiplyScalar(.71+.44*noise);const v=.28*col.r+.55*col.g+.17*col.b;return col.lerp(jade.setRGB(.78*v,.955*v,.793*v),.54)};
      for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),e=Math.min(x-X0,X0+WX-x,z-Z0,Z0+WZ-z);p.setY(i,mix(base28(x,z)-1.6,top28(x,z),smooth(0,4,e)));tone(x,z).toArray(C,i*3);uv.setXY(i,(x+129.5)/259,1-(z+138)/252)}
      G.setAttribute('color',new T.BufferAttribute(C,3));G.computeVertexNormals();relief53(G,nx,nz,false);
      mesh(G,earth).name='月洞門外・山';const n0=root.children.length;mesh(inkMountains54(G),brushRim);root.children.slice(n0).forEach(o=>o.name='月洞門外・山墨');
      /* 路：拿路經過的地再畫一層，所以一定貼著地。邊緣在貼圖裡算離路多遠 */
      const x0=-38,z0=78,W=36,D=52,mx=192,mz=272,buf=new Uint8Array(mx*mz*4);
      if(due())await breath();for(let j=0;j<mz;j++)for(let i=0;i<mx;i++){const [d,q]=farRoad28(x0+(i+.5)*W/mx,z0+(j+.5)*D/mz);buf.set([Math.min(255,d*42.5),q*255,0,255],(j*mx+i)*4)}
      const near28=new T.DataTexture(buf,mx,mz,T.RGBAFormat);near28.magFilter=near28.minFilter=T.LinearFilter;near28.needsUpdate=true;
      const P=[],N=[],K=[],U=[];
      for(const S of [g,G]){const p=S.attributes.position,m=S.attributes.normal,I=S.index.array;
        for(let k=0;k<I.length;k+=3){const t=[I[k],I[k+1],I[k+2]],cx=(p.getX(t[0])+p.getX(t[1])+p.getX(t[2]))/3,cz=(p.getZ(t[0])+p.getZ(t[1])+p.getZ(t[2]))/3;if(cx<x0||cx>x0+W||cz<z0+1||cz>z0+D||farRoad28(cx,cz)[0]>3.6)continue;
          for(const i of t){const x=p.getX(i),z=p.getZ(i);P.push(x,p.getY(i),z);N.push(m.getX(i),m.getY(i),m.getZ(i));U.push((x+129.5)/259,1-(z+138)/252);tone(x,z,1);if(S===G)col.multiplyScalar(.9);K.push(col.r,col.g,col.b)}}}
      const geo=new T.BufferGeometry();for(const [k,a,n] of [['position',P,3],['normal',N,3],['color',K,3],['uv',U,2]])geo.setAttribute(k,new T.Float32BufferAttribute(a,n));
      const m=mat(0xffffff,{vertexColors:true,map:grit54,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});m.color.copy(earth.color);
      m.onBeforeCompile=s=>{s.uniforms.near28={value:near28};
        s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 land28;').replace('#include <begin_vertex>','#include <begin_vertex>\nland28=position;');
        s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
          varying vec3 land28;uniform sampler2D near28;
          float h28(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}
          float n28(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h28(a),h28(a+vec2(1.,0.)),f.x),mix(h28(a+vec2(0.,1.)),h28(a+1.),f.x),f.y);}`)
          .replace('#include <color_fragment>',`#include <color_fragment>
          {vec4 q=texture2D(near28,(land28.xz-vec2(${x0}.,${z0}.))/vec2(${W}.,${D}.));
           float d=q.r*6.+.6*(n28(land28.xz*1.1)-.5)+.3*(n28(land28.xz*3.7)-.5),w=mix(1.95,1.35,smoothstep(0.,.6,q.g));
           diffuseColor.rgb*=.90+.17*n28(land28.xz*.8);
           diffuseColor.a*=(1.-smoothstep(w-.45,w+.4,d));}`)};
      const o=mesh(geo,m);o.name='月洞門外・路';o.renderOrder=1;o.castShadow=false;m.addEventListener('dispose',()=>near28.dispose());
    }

    // Sample the same triangles as the walker along the lake edge. Reuse
    // the height delta for both the shallow tint and reflection coverage.
    const waterG=new T.PlaneGeometry(110,122,96,104);waterG.rotateX(-Math.PI/2);
    const depthAttr=new Float32Array(waterG.attributes.position.count);
    for(let i=0;i<depthAttr.length;i++){
      const p=waterG.attributes.position;
      depthAttr[i]=waterY-surface(p.getX(i)+cx,p.getZ(i)+cz);
    }
    waterG.setAttribute('soundings',new T.BufferAttribute(depthAttr,1));
    // The shoreline discards every normalized radius above
    // 1.046 * (1 + .047 + .023) = 1.11922. Keep a small precision margin.
    // Test the closest point of each whole grid cell, never just the corners.
    // Leave all heights, soundings and the order of surviving triangles intact.
    {
      const ids=waterG.index.array,p=waterG.attributes.position;
      let count=0;
      for(let i=0;i<ids.length;i+=6){
        let loX=Infinity,hiX=-Infinity,loZ=Infinity,hiZ=-Infinity;
        for(let k=0;k<6;k++){
          const j=ids[i+k],x=p.getX(j),z=p.getZ(j);
          loX=Math.min(loX,x);hiX=Math.max(hiX,x);
          loZ=Math.min(loZ,z);hiZ=Math.max(hiZ,z);
        }
        const dx=Math.max(loX,-hiX,0)/rx,dz=Math.max(loZ,-hiZ,0)/rz;
        if(dx*dx+dz*dz>1.122*1.122)continue;
        for(let k=0;k<6;k++)ids[count++]=ids[i+k];
      }
      waterG.setIndex(new T.BufferAttribute(ids.slice(0,count),1));
    }
    const ua=window.navigator?.userAgent||"";
    const smallWater=!!(window.MZ_PHONE||window.MZ_SMOOTH||/Android|iPhone|iPad|iPod/.test(ua)
      ||window.navigator?.maxTouchPoints>1&&/Mac/.test(ua));
    // Local noise for filtered surface normals. Never advance the world's seed.
    const windTex=(()=>{
      const a=new Uint8Array(64*64*4);let s=72071;
      for(let i=0;i<a.length;i++)a[i]=(s=Math.imul(1664525,s)+1013904223)>>>24;
      const tex=new T.DataTexture(a,64,64,T.RGBAFormat);
      tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;
      tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.needsUpdate=true;
      return tex;
    })();
    const mirrorRT=new T.WebGLRenderTarget(smallWater?448:768,smallWater?288:448,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,stencilBuffer:false});
    const mirrorCamera=new T.PerspectiveCamera(),mirrorSees=mirrorCamera.layers.enable(2),mirrorProjection=new T.Matrix4();
    const mirrorUV=new T.Matrix4().set(.5,0,0,.5, 0,.5,0,.5, 0,0,.5,.5, 0,0,0,1);
    const waterPlane=new T.Plane(),clip=new T.Vector4(),qClip=new T.Vector4();
    const mirrorEye=V(),mirrorBounds=new T.Vector4(0,0,1,1);
    const waterUniforms={mirrorBounds:{value:mirrorBounds},windTex:{value:windTex},mirrorEye:{value:mirrorEye},hour:hour50,time:{value:0},mirror:{value:mirrorRT.texture},mirrorMatrix:{value:mirrorProjection},ready:{value:0},sun:{value:sunDir}};
    const waterM=new T.ShaderMaterial({uniforms:waterUniforms,transparent:true,depthWrite:false,
      vertexShader:`attribute float soundings;varying float depthLake;varying vec3 wp;void main(){depthLake=soundings;wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
      fragmentShader:`varying float depthLake;varying vec3 wp; uniform vec2 hour;uniform float time,ready;uniform vec3 sun;uniform sampler2D mirror,windTex;uniform mat4 mirrorMatrix;uniform vec3 mirrorEye;uniform vec4 mirrorBounds;
      void main(){
        vec2 p=(wp.xz-vec2(-4.,-13.))/vec2(44.,52.);
        float a=atan(p.y,p.x),rad=length(p)/(1.+.047*sin(3.*a+.52)+.023*sin(7.*a-.6));
        if(rad>1.046)discard;
        vec2 w=wp.xz;
        vec3 v=normalize(cameraPosition-wp);
        float shoal=1.-smoothstep(.02,1.68,depthLake);
        // Two wind directions, fixed to the world. Mip-filter the fine wavelets
        // so the narrow ripples disappear into the distance instead of flickering.
        vec2 wind=vec2(w.x*.94+w.y*.34,w.y*.94-w.x*.34);
        vec2 flow=vec2(time*.0027,-time*.009);
        vec2 chop=texture2D(windTex,wind*vec2(.013,.046)+flow).rg*2.-1.;
        vec2 fine=texture2D(windTex,(wind.yx+wind*.28)*vec2(.081,.022)-flow.yx*.78).gb*2.-1.;
        float shift=sin(wind.x*.22+wind.y*.14+time*.23);
        float r1=sin(wind.y*3.4+shift+time*.94),r2=sin(wind.y*5.9+wind.x*.98-time*1.13);
        float lee=(.62+.22*shift+.16*sin(wind.y*.66+wind.x*.3-time*.33))*(1.-.53*shoal);
        float reach=smoothstep(.012,.18,v.y);
        vec2 slopes=lee*(.035*chop+.024*fine+reach*vec2(.009*r2,.016*r1+.009*r2));
        vec3 ripple=normalize(vec3(slopes.x,1.,slopes.y));
        float facing=clamp(dot(v,ripple),0.,1.);
        float fr=(.10+.72*pow(1.-facing,3.2))*(1.-.86*shoal);
        vec3 base=mix(vec3(.013,.119,.145),vec3(.13,.38,.319),shoal);
        base=mix(base,base*vec3(1.15,.81,.87),hour.x);
        base=mix(base,vec3(.008,.039,.068),hour.y);
        // Reproject the reflected sight line between captures. Weight nearby
        // shallows towards their waterline. Feather the guard band on fast pans.
        float parallax=(1.-shoal)*5./(5.+max(.1,cameraPosition.y-wp.y));
        vec4 m=mirrorMatrix*vec4(wp-(cameraPosition-mirrorEye)*parallax,1.);
        vec2 coord=m.xy/max(m.w,.001);
        vec2 uv=coord+vec2(dot(slopes,vec2(viewMatrix[0].x,viewMatrix[2].x))*.052,
                           (.54*chop.y+.46*fine.x+.48*r1)*.008*lee)*(.52+.48*reach);
        vec2 margin=min(uv-mirrorBounds.xy,mirrorBounds.zw-uv);
        float valid=ready*step(.001,m.w)*smoothstep(.002,.038,min(margin.x,margin.y));
        vec3 haze=mix(mix(vec3(.48,.63,.64),vec3(.76,.54,.36),hour.x),vec3(.068,.12,.19),hour.y);
        vec3 reflection=mix(haze,texture2D(mirror,clamp(uv,.002,.998)).rgb,valid);
        vec3 c=mix(base,reflection*vec3(.88,.965,.99),fr);
        vec3 H=normalize(v+sun);
        float spark=max(0.,dot(H,ripple));
        float glint=.33*pow(spark,810.)+.055*pow(spark,64.);
        float trail=pow(max(0.,dot(-normalize(v.xz+.00001),normalize(sun.xz))),124.);
        float gleam=smoothstep(.56,.94,abs(chop.x+.42*fine.y+.17*r1));
        vec3 light=mix(mix(vec3(1.,.93,.72),vec3(1.,.62,.27),hour.x),vec3(.43,.69,1.),hour.y);
        c+=light*(glint+.23*trail*gleam*lee)*(1.-shoal);
        float foam=smoothstep(.979,1.008,rad)*(1.-smoothstep(1.01,1.035,rad))*smoothstep(.29,.86,chop.x+.27*r1);
        c+=foam*.052+vec3(.63,.98,.85)*.022*shoal*max(0.,r1*r2);
        gl_FragColor=vec4(c,mix(.98,.32,shoal)+.05*foam);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }`
    });
    const water=mesh(waterG,waterM,cx,waterY,cz);water.name='雲影湖面・即時倒影';water.renderOrder=2;
    const wDispose=waterM.dispose.bind(waterM);waterM.dispose=()=>{windTex.dispose();mirrorRT.dispose();wDispose();};
    const lastEye=mirrorEye,lastLook=new T.Quaternion(),lakeBox=new T.Box3(V(-55,.4,-72),V(46,.6,43)),visibleLake=new T.Frustum(),pv=new T.Matrix4();
    let lastAspect=0,lastT=-1,lastPhase=-1,lastZoom=0;
    const fineLayer=[],hiddenForWater=[];
    // Bound all samples of the full authored water, including the portion off
    // screen. This must remain valid while the same reflection is reused.
    const mirrorCorners=Array.from({length:4},()=>new T.Vector4()), mirrorSaved=new T.Vector4();
    function cropMirror(rt,projection,pond,level){
      const p=mirrorCorners, centerX=pond?11:cx, centerZ=pond?59.78:cz;
      const halfX=pond?4.35:55.01, halfZ=pond?3.74:61.01;
      let u0=1,v0=1,u1=0,v1=0;
      function include(x,y,w){
        const d=Math.max(.001,w), u=clamp(x/d), v=clamp(y/d);
        u0=Math.min(u0,u); u1=Math.max(u1,u); v0=Math.min(v0,v); v1=Math.max(v1,v);
      }
      for(let i=0;i<4;i++){
        const a=p[i].set(centerX+((i===1||i===2)?halfX:-halfX),level,centerZ+(i>=2?halfZ:-halfZ),1).applyMatrix4(projection);
        include(a.x,a.y,a.w);
      }
      // The UV extrema are at the corners, or where an edge hits max(w,.001).
      // For the main lake the shader uses ready * step(.001,w); the pool
      // also samples points behind the previous camera. Keep both half-spaces.
      for(let i=0;i<4;i++){
        const a=p[i],b=p[(i+1)%4];
        if((a.w<.001)===(b.w<.001))continue;
        const t=(.001-a.w)/(b.w-a.w);include(mix(a.x,b.x,t),mix(a.y,b.y,t),.001);
      }
      // Lake: ripple offset plus a guard for motion. Pool: shell + bend give
      // max offsets below (.125,.101). Add a filter/precision guard and
      // align outwards to 2x2 fragment quads. Keep the original viewport.
      const du=pond?.132:.019, dv=pond?.112:.027,W=rt.width,H=rt.height;
      const x=Math.max(0,2*Math.floor((u0-du)*W*.5)-4);
      const y=Math.max(0,2*Math.floor((v0-dv)*H*.5)-4);
      const right=Math.min(W,2*Math.ceil((u1+du)*W*.5)+4);
      const top=Math.min(H,2*Math.ceil((v1+dv)*H*.5)+4);
      if(!(right>x&&top>y)||((right-x)*(top-y)>.955*W*H))return;
      rt.scissor.set(x,y,right-x,top-y);rt.scissorTest=true;
    }
    function reflectLake(cam,renderer,pond=false){
      const level=pond?4.239:waterY,rt=pond?pondRT:mirrorRT;
      if(!renderer?.setRenderTarget||!cam?.isPerspectiveCamera||cam.position.y<=level+.05)return;
      if(pond&&cam.position.distanceToSquared(pondBoxCenter)>35*35)return;
      cam.updateMatrixWorld();
      if(!visibleLake.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)).intersectsBox(pond?pondBox:lakeBox))return;
      // Surface animation is full-rate. Only renew the planar image once
      // the viewpoint changes enough, or occasionally for the sky and boat.
      const age=skyTime.value-(pond?poolT:lastT);
      const delta=(pond?poolEye:lastEye).distanceToSquared(cam.position);
      const turn=Math.abs((pond?poolLook:lastLook).dot(cam.quaternion));
      const steady=delta<.0025&&turn>.99999;
      const interval=steady?(smallWater?.46:.31):pond?.145:smallWater?.104:.079;
      if((pond?pondReady:waterUniforms.ready).value&&cam.aspect===(pond?poolAspect:lastAspect)
        &&(pond||Math.abs(phase50-lastPhase)<.07&&Math.abs(cam.projectionMatrix.elements[5]-lastZoom)<.07)
        &&delta<.64&&turn>.9987&&age>=0&&age<interval)return;
      const pos=V().setFromMatrixPosition(cam.matrixWorld),look=V(0,0,-1).transformDirection(cam.matrixWorld),up=V(0,1,0).transformDirection(cam.matrixWorld);
      mirrorCamera.position.set(pos.x,2*level-pos.y,pos.z);
      mirrorCamera.up.set(up.x,-up.y,up.z);look.y*=-1;
      mirrorCamera.lookAt(mirrorCamera.position.clone().add(look));
      mirrorCamera.near=cam.near;mirrorCamera.far=cam.far;
      mirrorCamera.updateMatrixWorld();mirrorCamera.projectionMatrix.copy(cam.projectionMatrix);/* 多畫一圈邊，轉頭時邊緣不會空掉 */mirrorCamera.projectionMatrix.elements[0]*=.86;mirrorCamera.projectionMatrix.elements[5]*=.93;
      waterPlane.setFromNormalAndCoplanarPoint(V(0,1,0),V(0,level,0)).applyMatrix4(mirrorCamera.matrixWorldInverse);
      clip.set(waterPlane.normal.x,waterPlane.normal.y,waterPlane.normal.z,waterPlane.constant);
      const e=mirrorCamera.projectionMatrix.elements;
      qClip.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14]);
      const dot=clip.dot(qClip);if(Math.abs(dot)<1e-6)return;
      (pond?pondMatrix:mirrorProjection).copy(mirrorUV).multiply(mirrorCamera.projectionMatrix).multiply(mirrorCamera.matrixWorldInverse);
      clip.multiplyScalar(2/dot);e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1-.002;e[14]=clip.w;
      mirrorCamera.projectionMatrixInverse.copy(mirrorCamera.projectionMatrix).invert();
      const saved=renderer.getRenderTarget(),shadow=renderer.shadowMap.needsUpdate;if(shade70)shade70.hold=1;
      for(const o of fineLayer)if(o.visible){hiddenForWater.push(o);o.visible=false}
      const waterVisible=water.visible;
      water.visible=false;renderer.shadowMap.needsUpdate=false;low60(true);
      sky.position.copy(mirrorCamera.position);sky.updateMatrixWorld(true);
      const keepScissor=rt.scissorTest;mirrorSaved.copy(rt.scissor);
      try{
        if(!keepScissor)cropMirror(rt,pond?pondMatrix:mirrorProjection,pond,level);
        renderer.setRenderTarget(rt);
        if(!renderer.autoClear||!renderer.autoClearColor||!renderer.autoClearDepth)renderer.clear();
        /* 倒影會一直重畫，還沒準備好的材質先不畫，不要停下來等（1/2 閃退紀錄：電腦第一次進雲湖停了 18.5 秒）。跟小鎮、望月丘陵一樣 */
        {const m=window.MZ_MEM35,u=m?.upd;if(m)m.upd=1;try{renderer.render(scene,mirrorCamera)}finally{if(m)m.upd=u}}
        (pond?pondReady:waterUniforms.ready).value=1;
        if(pond){
          poolEye.copy(cam.position);poolLook.copy(cam.quaternion);poolT=skyTime.value;poolAspect=cam.aspect;
        }else{
          if(rt.scissorTest){
            const r=rt.scissor;
            mirrorBounds.set(r.x/rt.width,r.y/rt.height,(r.x+r.z)/rt.width,(r.y+r.w)/rt.height);
          }else mirrorBounds.set(0,0,1,1);
          lastEye.copy(cam.position);lastLook.copy(cam.quaternion);lastAspect=cam.aspect;lastT=skyTime.value;
          lastPhase=phase50;lastZoom=cam.projectionMatrix.elements[5];
        }
      }
      finally{
        rt.scissor.copy(mirrorSaved);rt.scissorTest=keepScissor;low60(false);
        for(const o of hiddenForWater)o.visible=true;
        hiddenForWater.length=0;water.visible=waterVisible;
        sky.position.copy(cam.position);sky.updateMatrixWorld(true);
        renderer.setRenderTarget(saved);renderer.shadowMap.needsUpdate=shadow;if(shade70)shade70.hold=0;
      }
    }

    const bark=mat(0x63554b);
    // Windswept black pine, with bent trunks and separate lateral sprays.
    // Ink contour, fibrous dry brush and pale mineral breaks. Local coordinates also
    // work on instanced roadside stones and swaying views in the mirror.
    function ink50(m){
      m.onBeforeCompile=sh=>{
        sh.vertexShader='varying vec3 fibre50;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfibre50=position;');
        sh.fragmentShader='varying vec3 fibre50;\n'+sh.fragmentShader.replace('#include <tonemapping_fragment>',`
          vec3 p50=fibre50,n50=normalize(vNormal);
          float rim50=abs(dot(n50,normalize(vViewPosition)));
          float inkline=1.-smoothstep(.035,.264+fwidth(rim50)*.33,rim50);
          float swirl50=sin(p50.y*4.14+p50.z*5.43+sin(9.*p50.x+p50.y*2.61)+sin(p50.z*9.34+p50.x*4.39));
          float scratch50=sin(dot(p50,vec3(13.91,2.34,11.2))+swirl50*3.4+sin(9.*p50.y+3.12*p50.z));
          float fleck50=fract(52.982*fract(dot(floor(p50.xz*81.+p50.y*11.),vec2(.06711,.00584))));
          float grit50=1.-smoothstep(.02,.14,length(fwidth(p50)));
          vec3 wet50=gl_FragColor.rgb*vec3(.82,.94,.934);
          wet50*=.93+.127*swirl50+.038*scratch50+grit50*.154*(fleck50-.48);
          float patina50=smoothstep(.61,.96,scratch50)*smoothstep(.17,.85,swirl50)*grit50;
          gl_FragColor.rgb=mix(wet50+vec3(.028,.033,.021)*patina50*(.12+.82*fleck50),vec3(.005,.018,.018),inkline*(.73+.15*swirl50));
          #include <tonemapping_fragment>`);
      };return m;
    }

    // Pine boughs. Four separate brush studies share one cutout sheet.
    // Long needles follow each twig, with a broken, wind-combed upper edge.
    const pineAtlas=(()=>{
      const sheet=document.createElement('canvas');sheet.width=1024;sheet.height=512;
      const ctx=sheet.getContext('2d');let key=173;
      const r=()=>((key=(1664525*key+1013904223)>>>0)/4294967296);
      ctx.fillStyle='white';ctx.fillRect(0,0,14,14);
      for(let tile=0;tile<4;tile++){
        ctx.save();ctx.translate(512*(tile%2),256*(tile>>1));
        ctx.beginPath();ctx.rect(15,9,482,229);ctx.clip();
        const wash=(x,y,q,v,w,g)=>{
          const d=Math.max(.01,Math.hypot(q-x,v-y)),a=w*(v-y)/d,b=w*(x-q)/d;
          ctx.fillStyle='rgb('+g+','+g+','+g+')';ctx.beginPath();ctx.moveTo(x-a,y-b);
          ctx.quadraticCurveTo((q+x)*.5-a*.74,(v+y)*.5-b*.74-3,q,v);
          ctx.lineTo(x+a,y+b);ctx.closePath();ctx.fill();
        };
        // A tapered twig and uneven, directional tufts. The sunlit tips
        // separate over small gaps, leaving negative space between shoots.
        for(let tier=1;tier>=0;tier--){
          const n=[15,12,16,14][tile]-tier*3;
          for(let j=0;j<n;j++){
            let u=(j+.13+.74*r())/n,f=2*u-1;
            const x=99+311*u,y=134+29*f*f+20*Math.sin(8*u+tile*2.4)+tier*37+14*r();
            const sway=.72*f+.19*Math.sin(j*2.1)+.17*(tile-1.5);
            const L=61+39*r()+tile*2;
            const t=191+13*r(),b=255+(x-255)*.69;
            wash(250,215,b,t,5.4,65);
            wash(b,t,x,y,3.8,85);
            const value=157+33*r()-tier*46;
            for(let k=0;k<21;k++){
              const a=sway+.97*((k+r())/21-.5);
              const l=Math.min(y-13,L*(.5+.56*r()));
              const dx=l*Math.sin(a),dy=l*Math.cos(a);
              const pigment=Math.round(value+57*r());
              const x0=x+(r()-.5)*8,y0=y+13*r();
              const w=1.15+1.32*r(),bend=8*Math.sin(a)+5*r();
              ctx.fillStyle='rgb('+pigment+','+pigment+','+pigment+')';
              ctx.beginPath();ctx.moveTo(x0-w,y0);
              ctx.quadraticCurveTo(x0+.51*dx-bend-w,y0-.63*dy,x0+dx,y0-dy);
              ctx.quadraticCurveTo(x0+.51*dx-bend+w,y0-.63*dy,x0+w,y0);
              ctx.fill();
            }
          }
        }
        ctx.restore();
      }
      const tex=new T.CanvasTexture(sheet);tex.anisotropy=4;return tex;
    })();
    const pineMat=mat(0xffffff,{map:pineAtlas,vertexColors:true,alphaTest:.37,side:T.DoubleSide,roughness:.94});
    /* 松針、梅花貼到鏡頭前會整片擋住，靠太近就慢慢變透 */const near58=s=>{s.fragmentShader=s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
{float dz58=1./gl_FragCoord.w;if(dz58<1.7&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>smoothstep(.55,1.7,dz58))discard;}`)};
    pineMat.onBeforeCompile=sh=>{near58(sh);
      sh.fragmentShader=sh.fragmentShader.replace('#include <tonemapping_fragment>',`
        if(vUv.x>.014)gl_FragColor.rgb=gl_FragColor.rgb*.46+diffuseColor.rgb*.33;
        #include <tonemapping_fragment>`);
    };
    const uv52=new WeakMap();
    function foliageUV(P){
      if(!uv52.has(P))uv52.set(P,[]);
      const u=uv52.get(P);
      while(u.length<2*P.length/3)u.push(.006,.987);
      return u;
    }
    function sprayInk(P,C,I,x,y,z,w,d,seed,rich,shade){
      const uv=foliageUV(P),theta=1.71*seed,base=rich===2?.172:.075;
      const vigor=field(seed,5,731);
      const count=rich===2?6+Math.floor(3*vigor):rich?5+Math.floor(2*vigor):4;
      for(let j=0;j<count;j++){
        const a=theta+j*2.39,cs=Math.cos(a),sn=Math.sin(a),f=field(seed,j,512),tile=Math.floor(4*f)%4;
        const lateral=j===0?0:j===count-1?.21:j%2?.42:.56;
        const X=x+cs*w*lateral,Y=y+w*(.065-.24*lateral+.09*f-base),Z=z+sn*d*lateral;
        const span=w*(j===0?1.66:1.153+.39*f),rise=w*(j===0?.95:.49+.285*f)*(.89+.31*vigor),o=P.length/3;
        const tilt=j===0?.83:j===1?.31:.38+.33*field(j,seed,83);
        for(let b=0;b<=1;b++)for(let k=0;k<4;k++){
          let u=k/3,v=u-.5,dy=b-.24,off=(dy*tilt+.38*v*v+.21*v*(f-.5))*d;
          P.push(X+v*span*sn+off*cs,Y+dy*rise*(1.-.69*tilt)-w*.4*v*v+w*.149*v,Z-v*span*cs+off*sn);
          const c=shade*(.44+1.17*b)*(.68+.51*f);
          C.push((.049+.066*b)*c,(.142+.128*b)*c,(.124+.034*b)*c);
          uv.push(((tile%2)+.024+u*.952)*.5,1-((tile>>1)+.941-b*.918)*.5);
          if(b&&k){let i=o+k;I.push(i-1,i,i+4,i-1,i+4,i+3)}
        }
      }
    }
    function firCrown(kind,near,key){
      const P=[],C=[],I=[],bark=new T.Color(0x352f27).convertSRGBToLinear(),green=new T.Color([0x1c3831,0x264b37,0x385849,0x203836][kind]).convertSRGBToLinear();
      const col=(v,c,k)=>{P.push(...v);C.push(c.r*k,c.g*k,c.b*k)};
      function log(a,b,r,s){
        let n=near?6:4,p=P.length/3,d=V(...b).sub(V(...a)).normalize(),u=V(d.y,-d.x,0).normalize(),v=d.clone().cross(u);
        for(let j=0;j<2;j++)for(let i=0;i<n;i++){
          let t=6.283*i/n,R=j?s:r;
          col(V(...(j?b:a)).addScaledVector(u,Math.cos(t)*R).addScaledVector(v,Math.sin(t)*R).toArray(),bark,.82+.16*i);
          if(j){
            let lo=p+i,hi=p+(i+1)%n;
            I.push(lo,hi,lo+n,hi,hi+n,lo+n);
            if(i>0&&i<n-1)I.push(p,hi,lo,p+n,lo+n,hi+n);
          }
        }
      }
      /* 整根連續的樹幹／樹枝：每一圈共用，轉彎不會裂開（12/25 21:08 主委） */
      function limb(pts,rs,sub){
        const n=near?6:4,N=(pts.length-1)*sub,curve=new T.CatmullRomCurve3(pts.map(p=>V(...p))),p0=P.length/3;let u=V(1,0,0);
        for(let j=0;j<=N;j++){
          const t=j/N,g=Math.min(pts.length-2,Math.floor(j/sub)),R=mix(rs[g],rs[g+1],j/sub-g),d=curve.getTangent(t).normalize(),o=curve.getPoint(t);
          if(!j&&Math.abs(d.x)>.9)u.set(0,0,1);
          const v=d.clone().cross(u).normalize();u=v.clone().cross(d).normalize();
          for(let i=0;i<n;i++){
            const a=6.2832*i/n,k=p0+j*n+i,q=p0+j*n+(i+1)%n;
            col(o.clone().addScaledVector(u,Math.cos(a)*R).addScaledVector(v,Math.sin(a)*R).toArray(),bark,1.18+.30*Math.cos(a-.8));
            if(j)I.push(k-n,q-n,k,q-n,q,k);
          }
        }
      }
      function crown([x,y,z],w,id,shade){
        sprayInk(P,C,I,x,y+.107*w,z,w*(1.085+.44*field(key,id,591)),.98*w,id+key,near?1:0,shade*(.83+.34*field(key,13,11)));
      }
      const k=[1,-1,1,-1][kind],l=[.19,.27,.08,.115][kind]*k*(.64+.74*field(key,0,745)),pts=[[0,-.119,0],[l*.16,.29,.026],[l*.81,.49,-.05],[l*.59,.68,-.022],[l*1.24,.806,.025],[l*1.6,.93,.05]];
      limb(pts,[.077,.048,.037,.026,.019,.008],near?3:1);
      for(let i=1;i<5;i++){
        const [x,y,z]=pts[i],a=i*2.63+kind*.97+1.58*(field(key,i,81)-.5),w=[0,.42,.335,.273,.188][i]*(.72+.58*field(key,i,45)),u=Math.cos(a)*w,v=Math.sin(a)*w;
        let b=[x+u*.68,y-.025,z+v*.69],c=[x+u,y+.038+.128*field(key,i,547),z+v];
        if(near)limb([pts[i],b,c],[.025,.016,.008],2);else log(pts[i],c,.027,.009);
        crown(c,w*.46+.07,kind*33+i,.62+i*.102);
        // Short secondary growth fills the exposed elbow of selected limbs.
        // Keep the brightest and longest needles at the outer end.
        if(near && field(key,i,511)>.33){
          const side=field(key,i,510)<.5?-1:1;
          const fork=[b[0]+u*.09-v*.27*side,b[1]+.071,b[2]+v*.09+u*.27*side];
          log(b,fork,.014,.006);
          crown(fork,w*.29+.043,kind*43+i+17,.61+i*.083);
        }
        if(near)for(let q of (i%2?[-1,1]:[1])){
          let d=[b[0]-q*.42*v,b[1]+.14+q*.043,b[2]+q*.42*u];
          log(b,d,.011,.007);crown(d,.045+.32*w,kind+i+q,.67+i*.11);
        }
      }
      crown(pts[5],.257,kind+14,1.17);
      const g=new T.BufferGeometry();g.setAttribute('uv',new T.Float32BufferAttribute(foliageUV(P),2));g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;
    }

    const firMaterial=ink50(mat(0xffffff,{vertexColors:true,roughness:.87,side:T.DoubleSide}));
    // Bilinear samples would float small roots on the diagonal. Follow the rendered triangles.
    function surface(x,z){
      const X=clamp((x+129.5)/259,0,.999999)*193,Z=clamp((z+138)/252,0,.999999)*193,
        ix=Math.floor(X),iz=Math.floor(Z),u=X-ix,v=Z-iz,i=iz*194+ix;
      return u+v<1?(1-u-v)*pp.getY(i)+u*pp.getY(i+1)+v*pp.getY(i+194):
        (u+v-1)*pp.getY(i+195)+(1-u)*pp.getY(i+194)+(1-v)*pp.getY(i+1);
    }
    const grade=(x,z)=>Math.hypot(surface(x+1,z)-surface(x-1,z),surface(x,z+1)-surface(x,z-1))*.5;const stand=[], rocks=[], reeds=[], violet=[];
    for(let i=0;i<4200&&stand.length<360;i++){
      let x=rnd(-118,113),z=rnd(-112,85),r=lakeR(x,z),y=h(x,z);
      if(r<1.105||y>28||pathInfo(x,z)[0]<4.1||Math.hypot((x-59)*.8,z+66)<12)continue;
      if(field(x*.055,z*.08,29)<.40&&r<1.54)continue;
      if(Math.hypot(h(x+1,z)-y,h(x,z+1)-y)>1.2||field(x*.033,z*.036,33)<.35)continue;
      stand.push([x,y-.27,z,rnd(2.6,7.7)*(1-smooth(31,56,y)*.42),rnd(.76,1.25),rnd(0,6.28)]);
    }
    [[-33,75,10],[-7,80,12],[-32,64,11],[-11,63,8],[-33,55,8],[2,57,7],[36,46,6],[59,33,8],
     [54,18,10],[55,-16,10],[65,-34,11],[67,-62,9],[-15,-25,6],[-11,-27,5.2],[-12,-23,4],[-9,-23,3],[-13,-26,7]].forEach(([x,z,s])=>stand.push([x,h(x,z),z,s,1,rnd(0,6.28)]));
    // A leaning old pine with exposed roots, asymmetric boughs and separated,
    // combed needle pads. All bark parts share one mesh with trunk ridges.
    function elderPine(x,z,k,heading,reedsPine=false){
      const pine=new T.Group();pine.name=reedsPine?'折梢風松':'霧汀老松';pine.position.set(x,surface(x,z)-.14,z);pine.rotation.y=heading;pine.scale.setScalar(k);root.add(pine);
      const barkP=[],barkC=[],barkI=[], barkTex=mat(0xffffff,{vertexColors:true,roughness:.91});
      const needleP=[],needleC=[],needleI=[];
      const stem=reedsPine?[[0,-.24,0],[.13,1.28,-.03],[.21,2.53,-.05],[-.18,3.65,.27],[-.72,4.68,.73],[-1.11,5.85,1.23],[-1.83,6.57,1.66],[-2.48,6.65,1.88]]:[[-.05,-.31,.02],[-.19,.84,.04],[-.50,2.04,.22],[-.35,3.13,.38],[.29,4.14,.29],[1.14,5.15,.05],[2.17,5.92,-.19],[3.11,6.54,-.28],[3.43,6.92,-.35]];
      const scar=new T.Color(0x6e543e), litBark=new T.Color(0x957960),shBark=new T.Color(0x4f4737),mossB=new T.Color(0x71805a);
      const darkNeedle=new T.Color(0x132f2a),pineG=new T.Color(0x315643),pineL=new T.Color(0x789369);for(const m of [scar,litBark,shBark,mossB,darkNeedle,pineG,pineL])m.convertSRGBToLinear();
      function tube(points,r0,r1,N,nSides,branchSeed,rootLeg=false){
        const curve=new T.CatmullRomCurve3(points.map(v=>V(...v))),frame=curve.computeFrenetFrames(N,false),start=barkP.length/3;
        for(let j=0;j<=N;j++){const u=j/N,pos=curve.getPointAt(u),A=frame.normals[j],B=frame.binormals[j];
          for(let i=0;i<nSides;i++){const a=i/nSides*Math.PI*2,c=Math.cos(a),sn=Math.sin(a);
            const fluting=.061*Math.sin(i*3.+branchSeed+j*.23)+.087*Math.cos(a*3+j*.31+branchSeed);
            let r=mix(r1,r0,(1-u)**1.18)*(1+fluting);if(!rootLeg&&r0>.6)r*=1+.28*(1.-smooth(0,.16,u));
            const p=pos.clone().addScaledVector(A,c*r).addScaledVector(B,sn*r);
            barkP.push(p.x,p.y,p.z);
            const co=scar.clone().lerp(i%3?litBark:shBark,.18+.52*field(i*.84,j*.16+branchSeed,57)).lerp(mossB,.50*(1.-smooth(.15,1.53,p.y))*(.46+.54*sn*sn));barkC.push(co.r,co.g,co.b);
            if(j){const n=start+j*nSides+i,k0=start+(j-1)*nSides+i,n1=start+j*nSides+(i+1)%nSides,k1=start+(j-1)*nSides+(i+1)%nSides;barkI.push(k0,k1,n,n,k1,n1);}
          }
        }
      }
      const dockBough=x===-7.1,signature=field(x,z,873)*137.5;
      const spread=.86+.32*field(x,z,211),tint=.98+.31*field(x,z,381);
      function pad(x,y,z,w,d,hh,phase){
        sprayInk(needleP,needleC,needleI,x,y-.063,z,w*1.18*spread,d*1.06,phase+signature,2,tint);
      }
      tube(stem,.65,.05,29,15,2);
      // The dock-side limb belongs to the existing pine, including in reflection.
      if(dockBough){
        tube([[-.49,2.25,.23],[.19,2.62,-.22],[1.33,2.45,-1.01],[1.97,2.56,-1.73],[3.10,2.73,-2.10],[3.65,2.91,-2.77]],.22,.04,19,9,108);
        // Sprays fork directly off the lower limb. No solid pads or
        // view-facing cards on this bough, including in the mirror pass.
        const crown=[
          [ .73,2.54,-.61, 1.54,2.98,.30,.83],
          [1.29,2.46,-1.0, 1.62,3.12,-2.32,1.04],
          [1.41,2.47,-1.14, 2.25,2.41,-.42,.58],,
          [1.95,2.56,-1.72, 2.71,2.81,-.92,.73],
          [2.56,2.63,-1.98, 2.90,3.07,-3.06,.85],
          [3.09,2.74,-2.09, 3.65,2.78,-1.73,.51],
          [2.61,2.64,-2.04, 3.09,2.51,-1.69,.41],
          [3.64,2.91,-2.77, 4.04,3.14,-3.14,.43]
        ];
        function fan(o,a,s,tag){
          sprayInk(needleP,needleC,needleI,o.x,o.y+.028,o.z,s*.82,s*.67,tag*.621+a,0,.91);
        }
        crown.forEach(([a,b,c,u,v,q,r],i)=>{
          const start=V(a,b,c),top=V(u,v,q),mid=start.clone().lerp(top,.59);
          mid.y-=.12*r;
          const branch=[start,mid,top],curve=new T.CatmullRomCurve3(branch);
          tube(branch.map(v=>v.toArray()),.077*r,.016*r,7,6,128+i);
          const theta=Math.atan2(q-c,u-a);
          for(let j=0;j<8;j++){
            const base=curve.getPointAt(.17+.118*j),z=i*8+j;
            const dir=theta+(j===7?0:(j%2?1:-1)*(.63+.91*field(i,j,96)));
            const end=base.clone().add(V(Math.cos(dir),.12+field(i,j,248)*.49,Math.sin(dir)).multiplyScalar(r*(.29+.4*field(i,j,115))));
            const fork=base.clone().lerp(end,.64);fork.y-=.049*r;
            tube([base.toArray(),fork.toArray(),end.toArray()],.032*r,.008,4,5,z);
            const size=(.253+.183*r)*(.76+.37*field(i,j,827));
            for(let n=0;n<5;n++){
              const az=dir+(n===4?0:(n%2?1:-1)*(.72+.63*field(z,n,2)));
              const p=n===4?end:base.clone().lerp(end,.38+n*.16);
              if(n!==4)p.y-=r*.04;
              fan(p,az,size*(n===4?1.08:.84),z*5+n);
            }
          }
        });
      }
          for(let j=0;j<7;j++){
        const a=j*2.399+.17,d=rnd(1.3,2.52),xx=Math.cos(a)*d,zz=Math.sin(a)*d;
        tube([[0,.52,0],[xx*.18,.30,zz*.23],[xx*.48,.15+Math.sin(j)*.10,zz*.45],[xx,.02,zz]],.29,.024,7,8,j,true);
      }
      const limbs=reedsPine?[
        [[.18,1.82,-.07],[.97,2.34,-.31],[1.92,2.82,-.68],[3.6,2.99,-.67]],
        [[.04,3.02,.11],[.16,3.61,.96],[.35,3.82,1.94],[-.37,4.00,2.79]],
        [[-.27,3.84,.33],[-1.49,4.20,.30],[-2.45,4.26,-.07],[-4.1,4.45,-.46]],
        [[-.73,4.71,.75],[-.26,5.34,1.04],[.85,5.42,.53],[2.25,5.50,-.21]],
        [[-1.15,5.95,1.28],[-1.66,6.27,1.28],[-2.81,6.31,1.20],[-3.69,6.1,.89]]
      ]:[
        [[-.43,2.79,.24],[-1.44,3.27,.37],[-2.65,3.82,.12],[-4.64,4.33,-.26]],
        [[-.12,3.71,.31],[.29,4.16,1.10],[1.1,4.60,2.17],[2.28,5.,3.03]],
        [[.44,4.40,.15],[-.11,5.01,-.60],[-.86,5.39,-2.09],[-1.74,5.66,-2.85]],
        [[.92,4.86,.15],[2.02,5.02,.34],[3.11,5.27,.57],[4.18,5.50,.30]],
        [[1.71,5.61,-.1],[2.36,6.03,-.83],[3.22,6.15,-1.65],[4.71,6.57,-2.12]],
        [[2.41,6.12,-.21],[2.33,6.52,-.37],[1.71,6.84,-.26],[.94,7.03,-.23]],
        [[2.83,6.45,-.27],[3.29,6.76,.23],[3.89,7.01,.73],[4.81,7.22,1.30]]
      ];
      for(let i=0;i<limbs.length;i++){
        const L=limbs[i],end=L[3];
        const [bx,by,bz]=L[0],turn=(field(signature,i,906)-.5)*.87;
        const reach=.78+.42*field(signature,i,158),lift=(field(signature,i,487)-.5)*.89;
        for(let j=1;j<4;j++){
          const t=j/3,a=turn*t,dx=L[j][0]-bx,dz=L[j][2]-bz,m=mix(1,reach,t);
          L[j][0]=bx+m*(dx*Math.cos(a)-dz*Math.sin(a));
          L[j][1]+=lift*t*t;
          L[j][2]=bz+m*(dx*Math.sin(a)+dz*Math.cos(a));
        }
        tube(L,.26-i*.016,.041,16,9,3+i);
        for(let j=0;j<4;j++){
          const anc=L[j<2?2:3],sign=j%2?1:-1;
          const x2=anc[0]+rnd(.16,.57)*(anc[0]>0?1:-1),y2=anc[1]+rnd(.19,.34),z2=anc[2]+sign*rnd(.34,1.04);
          const xx=x2+rnd(.26,.63)*(anc[0]>0?1:-1),yy=y2+rnd(.07,.19),zz=z2+sign*rnd(.15,.39);
          tube([anc,[x2,y2,z2],[xx,yy,zz]],.079,.016,7,6,j+4*i);
          pad(xx,yy+.23,zz,rnd(.54,.95),rnd(.34,.73),rnd(.38,.68),i*.83+j);
          if(j<2)pad(x2-.1,y2+.35,z2-.16,rnd(.48,.71),rnd(.32,.63),.44,i+j*.23);
        }
        pad(end[0]-.10,end[1]+.38,end[2],1.16,.87,.75,i*.89);
      }
      if(reedsPine){pad(-2.51,6.80,1.71,.76,.81,.54,2.4);}else{pad(3.44,7.22,-.34,1.29,1.0,.89,.6);pad(2.89,7.16,-.69,.86,.64,.61,1.9);}
      function make(P,C,I,material,name){const g=new T.BufferGeometry();if(material===pineMat)g.setAttribute('uv',new T.Float32BufferAttribute(foliageUV(P),2));g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();const o=mesh(g,material,0,0,0,pine);o.name=name;o.castShadow=material!==pineMat;}
      make(barkP,barkC,barkI,ink50(barkTex),'盤根與分岔松枝');make(needleP,needleC,needleI,pineMat,'臨風疊翠・松針');
    }
    elderPine(-10.15,42.59,1.10,.19);
    if(due())await breath();elderPine(-7.1,38.1,1.06,.32);
    elderPine(-28,69,1.17,-.7);
    elderPine(43.7,14,.91,.82);
    elderPine(55,-53,.93,-.4,true);
    elderPine(65,-66,1.14,1.4,true);
    elderPine(52.8,-64,.93,.5);
    for(let j=0;j<21;j++){const x=rnd(47,71),z=rnd(-76,-71.3);stand.push([x,surface(x,z),z,rnd(2,7),.92,rnd(0,6)]);}
    elderPine(35.1,41.8,.77,1.38,true);
    const M=new T.Matrix4(),quat=new T.Quaternion(),E=new T.Euler(); const set=(o,i,x,y,z,sx,sy,sz,rot=0,tilt=0)=>{
      quat.setFromEuler(E.set(tilt,rot,tilt*.49));M.compose(V(x,y,z),quat,V(sx,sy,sz));o.setMatrixAt(i,M);};
    const groups=new Map();
    for(let i=0;i<720;i++){
      const a=rnd(-3.42,.38),r=rnd(1.045,1.59),x=cx+rx*r*Math.cos(a),z=cz+rz*r*Math.sin(a),y=surface(x,z);
      if(y<1||y>19||pathInfo(x,z)[0]<6||Math.hypot(x-59,z+66)<11||field(.085*x,.13*z,11)<.39)continue;
      stand.push([x,y,z,rnd(1.3,4.6),rnd(.72,1.14),rnd(0,6.28)]);
    }
    // The two tree scales share gullies and gaps. Keep the same RNG order
    // so changing a grove does not move distant props or the water features.
    function grove(x,z){
      const n=field(.052*x+.012*z,.068*z,364);
      return smooth(.3,.77,n+.30*(field(.17*x,.14*z,311)-.45));
    }
    {
      const buf=[],col=[];
      for(let i=0;i<1980;i++){
        const a=rnd(-3.36,-.28),r=rnd(1.016,1.54),x=cx+rx*r*Math.cos(a),z=cz+rz*r*Math.sin(a),y=surface(x,z);
        if(x>22||y<.66||y>22||pathInfo(x,z)[0]<13||Math.abs(x+26)<3.2||field(x*.11,z*.09,611)<.26)continue;
        const density=grove(x,z),H=rnd(1.5,4.3)*(.55+.79*density),w=H*rnd(.195,.34),t=rnd(.6,1.1);
        if(density<.23||field(i,3,126)>.19+density||grade(x,z)>3.7)continue;
        // Root the outer needles in the slope. Add saplings chiefly inside
        // dense stands, with varied leaders to interrupt the upper contour.
        const count=1+Math.floor(density*2.56);
        for(let m=0;m<count;m++){
          const X=x+m*Math.cos(2.4*i+2.1*m),Z=z+m*Math.sin(i*.9+2.3*m);
          const Y=surface(X,Z),scale=m?.45+.46*field(i,m,33):1;
          if(Y<.74||pathInfo(X,Z)[0]<10)continue;
          if(m||i%3)continue;
          const Ht=H*scale,dx=Ht*.207*Math.sin(i),dz=Ht*.184*Math.cos(i);
          const dark=[.014,.041,.046],light=[.073*t,.171*t,.127*t];
          for(let s of [-1,1]){
            buf.push(X-.064*Ht,Y-.41,Z,X+dx,Y+.93*Ht,Z+dz,X+.064*Ht,Y-.41,Z+s*.05*Ht);col.push(...dark,...dark,...dark);
          }
          for(let b=0;b<3;b++){
            const y=Y+Ht*(.43+b*.21),r=w*(1.31-b*.18),x=X+dx*(b===1?-.38:1),z=Z+dz*(b===1?-.38:1);
            for(let j=0;j<6;j++){
              let a=j*1.0472+i,d=a+1.0472;
              buf.push(x+r*Math.cos(a),y,z+r*Math.sin(a),x+.12*r,y+r*.64,z,x+r*Math.cos(d),y,z+r*Math.sin(d));col.push(...dark,...light,...dark);
            }
          }
        }
      }
      const forestBand=new T.BufferGeometry();forestBand.setAttribute('position',new T.Float32BufferAttribute(buf,3));forestBand.setAttribute('color',new T.Float32BufferAttribute(col,3));
      for(let i=0;i<buf.length;i+=63){
        const x=buf[i],z=buf[i+2];if(!isFinite(x+z)||i%4)continue;
        stand.push([x,surface(x,z),z,2.2+1.6*field(x,z,4),.95,i]);
      }forestBand.dispose();
    }
    for(const v of stand){
      if(Math.hypot(v[0]-27,v[2]-48)<7.3||Math.hypot(v[0]+42,v[2]-58)<10.5)continue;
      if(v[0]>46&&v[2]>-4&&v[2]<39)continue;
      if(flats47.some(([x,z,y,r])=>Math.hypot(x-v[0],z-v[2])<r+1.55))continue;
      if(Math.hypot(v[0]-53,v[2]+19)<6.2||grade(v[0],v[2])>.84)continue;
      if(v[2]<0&&pathInfo(v[0],v[2])[0]>16&&lakeR(v[0],v[2])>1.03){
        const d=grove(v[0],v[2]);
        if(field(v[0],v[2],458)>d+.075)continue;
        v[3]*=.74+.41*d;
      }
      v[1]=surface(v[0],v[2])-.17;
      const [x,y,z]=v,near=(pathInfo(x,z)[0]<15||lakeR(x,z)<.6)&&y<30&&v[3]>2.2;
      if(!near&&(field(x,z,1048)<.33||y>13.2+2.46*field(x*.24,z*.12,537)))continue;
      const k=[Math.floor(x/47),Math.floor(z/47),near].join('_');
      if(!groups.has(k))groups.set(k,{near,trees:[]});groups.get(k).trees.push(v);
    }
    for(const {near,trees} of groups.values()){if(due())await breath();

      // Grow a distinct crown per tree, then batch by cell to retain culling
      // without a draw call per tree. Seed from world coordinates, not visit order.
      const P=[],C=[],U=[],I=[];
      for(const [x,y,z,s,w,r] of trees){
        const j=Math.min(3,Math.floor(field(x*.186,z*.174,26)*4));
        const tree=firCrown(j,near,field(x,z,946)*1738),off=P.length/3;
        quat.setFromEuler(E.set((j-1.25)*.076,r,(j-1.25)*.037));
        M.compose(V(x,y+s*(j===1?.037:.009),z),quat,V(w*s*(.94+.09*Math.sin(r)),s,w*s*(.90+.12*Math.cos(r))));
        tree.attributes.position.applyMatrix4(M);
        for(const v of tree.attributes.position.array)P.push(v);
        for(const v of tree.attributes.color.array)C.push(v);
        for(const v of tree.attributes.uv.array)U.push(v);
        for(const k of tree.index.array)I.push(k+off);
        tree.dispose();
      }
      const cell=new T.BufferGeometry();
      cell.setAttribute('position',new T.Float32BufferAttribute(P,3));
      cell.setAttribute('color',new T.Float32BufferAttribute(C,3));
      cell.setAttribute('uv',new T.Float32BufferAttribute(U,2));
      cell.setIndex(I);cell.computeVertexNormals();cell.computeBoundingSphere();
      mesh(cell,pineMat).name=near?'松汀・沿岸長針松':'松汀・山林長針松';
    }
    for(let i=0;i<260;i++){
      const a=rnd(0,6.283),r=rnd(1.005,1.12),x=cx+rx*r*Math.cos(a),z=cz+rz*r*Math.sin(a),y=h(x,z);
      if(y>.39&&y<4.6&&pathInfo(x,z)[0]>2.8){rocks.push([x,y,z,rnd(.15,.69),rnd(0,6.28)]);if(random()>.49)reeds.push([x+.31,y,z,.7+rnd(0,.44)]);}
    }
    for(let i=0;i<102;i++){
      let [x,,z]=stand[Math.floor(random()*stand.length)],x1=x+rnd(-4,4),z1=z+rnd(-4,4),y1=h(x1,z1);if(pathInfo(x1,z1)[0]>2.1)rocks.push([x1,y1,z1,rnd(.38,1.21),rnd(0,6.28)]);
    }
    for(const [px,pz,n,k] of [[-11,-24,32,1.75],[-7,38,14,1.52],[31,35,15,.89],[-27,72,8,1.36],[55,-60,7,.97],[45,15,12,1.11]]){
      for(let j=0;j<n;j++){const theta=j*2.4,s=k*rnd(.38,1.14),d=px===-11?rnd(3.3,7.3):rnd(.4,3),x=px+d*Math.cos(theta),z=pz+d*Math.sin(theta);
        if(pathInfo(x,z)[0]>s+1.69)rocks.push([x,surface(x,z),z,s,theta]);}
    }
    for(let i=rocks.length-1;i>=0;i--){const [x,y,z,s]=rocks[i];if(Math.hypot(x-53,z+19)<4.35||grade(x,z)>.88||Math.hypot(x-59,z+66)<5.4)rocks.splice(i,1);}
    for(let i=0;i<76;i++){
      const z=-80+(i%38)*.63,x=-27+.17*(-70-z)+Math.sin((z+70)*.62)*1.12+Math.sign(i-37.5)*rnd(2.12,4.58);
      const k=rnd(.29,.706)*smooth(55,63,-z);if(k>.25)rocks.push([x,surface(x,z),z,k,i*2.82]);
    }
    const rock=new T.SphereGeometry(1,20,13),ra=rock.attributes.position;for(let i=0;i<ra.count;i++){const x=ra.getX(i),y=ra.getY(i),z=ra.getZ(i);const k=1+.085*Math.sin(x*5+z*4)*Math.cos(y*4+x*2)+.023*Math.sin(z*10+y*9);ra.setXYZ(i,x*k, y*k, z*k);}rock.computeVertexNormals();
    const moss=[];for(let i=0;i<ra.count;i++){const a=ra.getX(i),y=ra.getY(i),b=ra.getZ(i);
      const col=new T.Color(0x283037).lerp(new T.Color(0x879198),smooth(-.6,.42,y)).lerp(new T.Color(0x62734b),smooth(.25,.55,y+.24*Math.sin(5*a+3*b)));
      col.convertSRGBToLinear().toArray(moss,i*3);}
    rock.setAttribute('color',new T.Float32BufferAttribute(moss,3));
    const oldRocks=rocks.length;
    for(const [a,size] of [[1.283,1.15],[2.02,1.5],[.93,1.14],[2.63,2.1],[-.22,2.2],[-2.24,1.7]]){
      for(let i=0;i<22;i++){
        const b=a+(i-8)*.009, r=1+.09*field(i,a*3,902)-.035*Math.cos(i*.35);
        const x=cx+rx*r*Math.cos(b),z=cz+rz*r*Math.sin(b),y=surface(x,z),k=size*(.16+.86*field(i*.5,b,84))*(1-.036*i);
        if(y+k*.52>.45&&y<2.4&&pathInfo(x,z)[0]>2.5+k)rocks.push([x,y,z,k,b+i*1.4]);
      }
    }
    for(const [x,z,size] of [[-5.77,35.3,1.38],[-4.49,35.84,.60],[-5.13,34.65,.68],[2.11,35.98,.66],[2.80,36.13,.36],[3.75,35.12,.20],[7.47,35.51,.78],[8.16,35.91,.52],[7.12,35.11,.40],[8.76,36.23,.28]]){
      rocks.push([x,surface(x,z),z,size,field(x,z)*5.2]);
    }
    const yard47=(x,z)=>ferryPath(x,z)<2.14||bankPath52(x,z)||Math.abs(x-27)<5.39&&Math.abs(z-48)<3.57;
    const stones=new T.InstancedMesh(rock,mat(0xffffff,{vertexColors:true}),rocks.length);root.add(stones);ink50(stones.material);rocks.forEach(([x,y,z,s,r],i)=>{set(stones,i,x,yard47(x,z)||y>12&&pathInfo(x,z)[0]>14||ferryPath(x,z)<1.97+1.22*s||pathInfo(x,z)[0]<1.68+s*1.15||x>50&&x<112&&Math.abs(z-glade48(x))<12?-9:surface(x,z)-s*.052,z,s*1.21,s*(z< -55&&Math.abs(x+27)<10?1.25:.57),s*.87,r,.1); stones.setColorAt(i,i>=oldRocks?new T.Color(.65,.74,.73):new T.Color().setHSL(rnd(.38,.54),rnd(.065,.23),rnd(.53,.97)));});
    // Flattened water-worn pebbles remain physical geometry visible through
    // the transparent shallows, not dots drawn on the water.
    const pebbleG=new T.SphereGeometry(1,10,8),pPeb=pebbleG.attributes.position;
    for(let i=0;i<pPeb.count;i++){let x=pPeb.getX(i),y=pPeb.getY(i),z=pPeb.getZ(i),r=1+.15*Math.sin(x*4.4+z*3.1)*Math.sin(y*5.6-x*2.3);pPeb.setXYZ(i,x*r,Math.tanh(y*1.6)*.63*r,z*r);}
    pebbleG.computeVertexNormals();
    const submerged=[];
    for(let i=0;i<730;i++){
      const a=rnd(.78,2.37),r=rnd(.85,1.046),x=cx+rx*r*Math.cos(a),z=cz+rz*r*Math.sin(a),y=h(x,z);
      if(y<-.99||y>.79||pathInfo(x,z)[0]<2.48)continue;
      submerged.push([x,y,z,rnd(.085,.53),rnd(0,6.28)]);
    }
    for(let i=submerged.length-1;i>=0;i--){
      const [x,y,z]=submerged[i];
      if(field(x*.42,z*.39,34)<.46||y>.64){submerged.splice(i,1);rnd(-.22,.22);}
    }
    const pebbles=new T.InstancedMesh(pebbleG,mat(0xffffff,{roughness:.90}),submerged.length);pebbles.name='水下卵石與水際礫床';root.add(pebbles);
    const rockColors=[0x788798,0xb8b8a0,0x8d9f87,0x9d9a8b,0xa99c88,0x687e86];
    submerged.forEach(([x,y,z,k,a],i)=>{set(pebbles,i,x,surface(x,z)+.01+k*.14,z,k*1.03,k*.6,k*.81,a,rnd(-.22,.22));pebbles.setColorAt(i,new T.Color(rockColors[i%rockColors.length]).convertSRGBToLinear());});
    const boulders=new T.InstancedMesh(pebbleG,mat(0xffffff,{roughness:.9}),13);boulders.name='苔原礫岩';root.add(boulders);ink50(boulders.material);
    const rockSpots=[[-10.95,41.39,.91],[-12.7,42.1,.7],[-9.1,41.7,.76],[-6.8,43.4,.45],[5.8,41.1,.94],[6.7,40.4,.49],[9.6,39.85,.94],[12.0,40.5,.48],[18.4,46.3,1.06],[30.1,36.1,.7],[35.8,39.7,.9],[35.7,40.9,.82],[28.4,41.6,.57]];
    rockSpots.forEach(([x,z,k],i)=>{set(boulders,i,x,surface(x,z)+k*.12,z,k*1.18,k*.73,k*.88,i*2.43,.12*(i%3-1));boulders.setColorAt(i,new T.Color(i%3===0?0x85935e:0x667675).convertSRGBToLinear());});
    /* 小地圖左上角那一段沒有任務也沒有人，不開放（主委 12/30 01:03、01:10 圈的）：在路變成一人寬的地方用石頭擋住，walkable 也擋。不加進 rockSpots，後面的亂數才不會跟著變 */
    const westRocks=[[-47.9,-35.3,1.0],[-46.5,-35.9,1.25],[-45.0,-35.4,1.15],[-43.7,-35.9,1.0]],westRock=new T.InstancedMesh(pebbleG,boulders.material,westRocks.length);westRock.name='西岸盡頭的石頭';root.add(westRock);
    westRocks.forEach(([x,z,k],i)=>{set(westRock,i,x,surface(x,z)+k*.18,z,k*1.12,k*.78,k*.84,i*1.9+.4,.10*(i%3-1));westRock.setColorAt(i,new T.Color(i%3===0?0x85935e:0x667675).convertSRGBToLinear());});
    const bladesG=new T.BufferGeometry(),bp=[],bi=[];
    for(let j=0;j<7;j++){
      const dx=rnd(-.22,.22),dz=rnd(-.22,.22),a=rnd(0,6.28),w=rnd(.033,.048),l=rnd(.387,.681),k=bp.length/3;
      const vx=Math.cos(a),vz=Math.sin(a),ex=dx+.17*vx,ez=dz+.17*vz;
      bp.push(dx-w*vz,0,dz+w*vx,dx+w*vz,0,dz-w*vx,
        ex-.72*w*vz,l-.9*w,ez+.72*w*vx,ex+.72*w*vz,l-.9*w,ez-.72*w*vx,
        dx+.19*vx,l,dz+.19*vz);
      bi.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4);
    }
    bladesG.setAttribute('position',new T.Float32BufferAttribute(bp,3));bladesG.setIndex(bi);bladesG.computeVertexNormals();
    // Convert camera up into each small, uniformly scaled tuft's frame.
    function tiltGrass65(m){
      m.customProgramCacheKey=()=>'shore-tuft-65';
      m.onBeforeCompile=sh=>{
        sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
          vec2 forward65=vec2(viewMatrix[2].x,-viewMatrix[0].x);
          float tilt65=smoothstep(.07,.98,viewMatrix[1].z);
          vec2 local65=vec2(dot(forward65,normalize(instanceMatrix[0].xz)),dot(forward65,normalize(instanceMatrix[2].xz)));
          transformed.xz+=local65*position.y*tilt65*.89;
          transformed.y*=1.-tilt65*.56;`);
      };
      return m;
    }
    const reedsO=new T.InstancedMesh(bladesG,tiltGrass65(mat(0x9bad73,{side:T.DoubleSide})),reeds.length);root.add(reedsO);
    reeds.forEach(([x,y,z,s],i)=>set(reedsO,i,x,yard47(x,z)?-9:surface(x,z),z,s,s,s,i));
    for(let j=0;j<108;j++){
      let i=1+Math.floor(rnd(0,anchors.length-2)),[x,z]=anchors[i],side=j%2?1:-1;
      x+=side*rnd(2.9,6);z+=rnd(-5,5);if(lakeR(x,z)>.99&&pathInfo(x,z)[0]>2)violet.push([x,h(x,z),z]);
    }
    // Curved grass blades with a broad tapered base, and actual petal-and-centre
    // flowers arranged in banks, never marbles floating over the terrain.
    const stemP=[],stemC=[],stemI=[],petalP=[],petalC=[],petalI=[];
    function flowerGeom(){
      const L=[
        [0,0,0,.27,.052],[.11,-.04,.08,.38,.064],[-.12,.014,-.04,.23,.047],[.015,-.075,.066,.34,.067]
      ];
      const bud=new T.Color(0xe9bc67),petalA=new T.Color(0xfff3df),petalB=new T.Color(0xe6c1d2),leafA=new T.Color(0x879f61),leafB=new T.Color(0x4a7449);
      function add(P,C,I,pts,inds,cc){const k=P.length/3;for(let i=0;i<pts.length;i++){P.push(...pts[i]);const x=Array.isArray(cc)?cc[i]:cc;C.push(x.r,x.g,x.b);}for(let i of inds)I.push(k+i);}
      for(let j=0;j<L.length;j++){
        const [x,z,phase,y,r]=L[j];
        for(let t=0;t<3;t++){let a=t*2.094+phase,c=Math.cos(a)*.012,ss=Math.sin(a)*.012;
          add(stemP,stemC,stemI,[[x-c,0,z-ss],[x+c,0,z+ss],[x+.045+c*.55,y,z+ss*.55],[x+.045-c*.55,y,z-ss*.55]],[0,1,2,0,2,3],[leafB,leafB,leafA,leafA]);}
        for(let q=0;q<2;q++){let d=q?1:-1,y0=y*(.26+.22*q);
          add(stemP,stemC,stemI,[[x+.03,y0,z],[x+.073*d,y0+.028,z+.026],[x+.117*d,y0+.064,z-.011],[x+.061*d,y0+.046,z-.033]],[0,1,2,0,2,3],[leafB,leafA,leafA,leafB]);}
        const px=x+.045,pz=z,c=j%2?petalA:petalB;
        for(let i=0;i<5;i++){
          const a=i*6.283/5+phase,c1=Math.cos(a),s1=Math.sin(a),base=[px+c1*r*.13,y,pz+s1*r*.13];
          const p1=[px+c1*r*.65-s1*r*.35,y+r*.36,pz+s1*r*.65+c1*r*.35],p2=[px+c1*r*1.10,y+r*.22,pz+s1*r*1.10],p3=[px+c1*r*.65+s1*r*.35,y+r*.36,pz+s1*r*.65-c1*r*.35];
          add(petalP,petalC,petalI,[base,p1,p2,p3],[0,1,2,0,2,3],c);
        }
        const ring=[];for(let i=0;i<7;i++){let a=i*6.283/7;ring.push([px+r*.295*Math.cos(a),y+r*.26,pz+r*.295*Math.sin(a)]);}
        const indices=[];for(let i=0;i<7;i++)indices.push(7,i,(i+1)%7);ring.push([px,y+r*.35,pz]);
        add(petalP,petalC,petalI,ring,indices,bud);
      }
      function make(P,C,I){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;}
      return [make(stemP,stemC,stemI),make(petalP,petalC,petalI)];
    }
    const grasses=[], planted=[];
    for(const [px,pz,k] of rockSpots)for(let i=0;i<19;i++){
      const a=rnd(0,6.28),r=rnd(.42,1.48)*(k+.35),x=px+Math.cos(a)*r,z=pz+Math.sin(a)*r,y=h(x,z);
      if(y<.53||pathInfo(x,z)[0]<2.44||(z>29&&z<45&&x>-4.3&&x<2.2))continue;
      const v=[x,y,z,rnd(.64,1.29),a];
      if(yard47(x,z))continue;
      if(i%5===0)planted.push(v);else if(y<6.9&&grade(x,z)<.91)grasses.push(v);
    }
    if(grasses.length){
      const fg=new T.InstancedMesh(bladesG,tiltGrass65(mat(0xffffff,{side:T.DoubleSide})),grasses.length);fg.name='石間草與苔岸';root.add(fg);
      grasses.forEach(([x,y,z,s,a],i)=>{set(fg,i,x,y-.018,z,s*.85,s*.68,s*.74,a);fg.setColorAt(i,new T.Color([0x416754,0x567447,0x849955,0x9ca965][i%4]));});
    }
    violet.forEach(([x,y,z],i)=>{if(i%3===0)planted.push([x,y,z,rnd(.63,.9),rnd(0,6.28)]);});
    for(let i=planted.length-1;i>=0;i--)if(yard47(planted[i][0],planted[i][2]))planted.splice(i,1);
    for(const [i,g] of flowerGeom().entries()) {
      const o=new T.InstancedMesh(g,mat(0xffffff,{vertexColors:true,side:T.DoubleSide}),planted.length);o.name=i?'垂岸花瓣':'垂岸花梗';root.add(o);
      planted.forEach(([x,y,z,k,a],n)=>set(o,n,x,y,z,k,k,k,a));
    }
    // 地洞只壓低腳下這圈短草。新增與移除才寫入該片草的尺寸，重疊的活動洞各自計數。
    const digMeadow=[];
    function partGrass(x,z,crack){
      const touched=[];
      for(const patch of digMeadow){
        const {X,Z,foot,land,cover}=patch;
        if(x<X-1.5||x>X+19.5||z<Z-1.5||z>Z+19.5)continue;
        const near=[];
        for(let i=0;i<foot.count;i++){
          const a=foot.getX(i)-x,b=foot.getZ(i)-z,d=a*a+b*b;
          if(d>1.1)continue;
          const entry=cover.get(i)||{size:land.getZ(i),count:0};
          entry.count++;cover.set(i,entry);near.push(i);
          land.setZ(i,Math.min(land.getZ(i),entry.size*smooth(.40,1.1,d)));
        }
        if(near.length){land.needsUpdate=true;touched.push({near,cover,land})}
      }
      function restore(){
        crack.removeEventListener('removed',restore);
        for(const {near,cover,land} of touched){
          for(const i of near){
            const e=cover.get(i);
            if(!--e.count){land.setZ(i,e.size);cover.delete(i)}
          }
          land.needsUpdate=true;
        }
      }
      if(touched.length)crack.addEventListener('removed',restore);
    }
    // Ink meadow. Each rooted spray faces the eye, including on steep downward views.
    if(due())await breath();{
      let state=348108;const rand50=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
      // Four unrelated leaf silhouettes share one sampler and one draw per patch.
      const n=128,paint=new Uint8Array(n*n*16);
      let meadowState;
      for(let tile=0;tile<4;tile++){
        if(tile===1)meadowState=state;
      for(let j=0;j<42;j++){
        const rootX=.082+.836*rand50(),bend=(rootX-.5)*.24+.32*(rand50()-.5),
          H=(.489+.438*rand50())*(1.-.89*(rootX-.5)**2),w=1.63+rand50()*1.15,lit=139+rand50()*116;
        for(let k=0;k<n*H;k++){
          // Draw the feet into a small irregular root ball, break the rectangular lower edge.
          const t=k/(n*H),spread=.31+.69*Math.min(1,t*1.98);
          const mid=(.5+(rootX-.5)*spread+bend*t*t)*n;
          // Elliptical cap on the last few texels. Preserve soft coverage in the mip chain.
          const end=Math.max(0,1-(n*H-k)/(w*1.54));
          const footWidth=.24+.76*Math.min(1,t*(5.2+lit*.021));
          const R=w*(1.-.27*t*t)*Math.sqrt(1-end*end)*footWidth;
          for(let x=Math.max(1,Math.floor(mid-R));x<Math.min(n-1,mid+R+1);x++){
            let a=clamp(R+.42-Math.abs(x-mid)),i=4*((k+(tile>>1)*n)*2*n+x+(tile%2)*n);
            if(a*255>=paint[i+3]){paint[i]=lit;paint[i+1]=t*255;paint[i+2]=128;paint[i+3]=a*255}
          }
        }
      }
      }
      state=meadowState;
      // Keep the grass layout stream independent of extra atlas variations.
      for(let i=42*5;i<52*5;i++)rand50();
      const atlas=new T.DataTexture(paint,2*n,2*n,T.RGBAFormat);
      atlas.minFilter=T.LinearMipMapLinearFilter;atlas.magFilter=T.LinearFilter;atlas.generateMipmaps=true;atlas.needsUpdate=true;
      const velvet=new T.ShaderMaterial({uniforms:{grassTex:{value:atlas},clock:skyTime},side:T.DoubleSide,
        vertexShader:`attribute vec4 foot50;attribute vec4 land50;
          varying vec2 u;varying vec3 tint;varying float far50;varying float mist53;uniform float clock;
          void main(){
            vec3 p=foot50.xyz;float r=foot50.w;
            vec3 right=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x);
            vec2 forward65=vec2(right.z,-right.x);
            float pitch=smoothstep(.07,.98,viewMatrix[1].z);
            float j65=fract(r*27.795);
            float a=(j65-.5)*(1.65-.53*pitch);
            mist53=.26*smoothstep(46.,118.,length(p-cameraPosition));
            vec2 dir=mat2(cos(a),sin(a),-sin(a),cos(a))*right.xz;
            float dist=length(p-cameraPosition);far50=smoothstep(14.,83.,dist);
            float wind=.039*sin(clock*1.18+p.x*.62+p.z*.78+9.37*r)+.017*sin(clock*.8-p.z*.42+p.x*1.38);
            float down=pitch*(.915+.056*r);
            float H=land50.z*(.247+fract(7.388*r)*.155+pitch*.142)*uv.y;
            // Narrow isolated clumps at the path edges, keep the distant canopy closed.
            float shoulder65=mix(.55,1.,max(far50,smoothstep(.81,1.24,land50.z)));
            vec2 delta=dir*((uv.x-.5)*(.93+.22*r+far50*.32)*shoulder65+uv.y*wind)*land50.z;
            delta+=H*(forward65*down+right.xz*(fract(59.51*r)-.5)*.35);
            float rise=H*sqrt(max(.055,1.-down*down));
            p+=vec3(delta.x,clamp(dot(delta,land50.xy),-.72,.72)+rise-.031+pitch*.072*uv.y,delta.y);
            float tile=floor(fract(19.37*r)*4.);
            vec2 coord=vec2(r<.5?uv.x:1.-uv.x,uv.y);
            u=(vec2(mod(tile,2.),floor(tile*.5))+mix(vec2(.007),vec2(.993),coord))*.5;
            tint=mix(vec3(.075,.186,.157),vec3(.51,.598,.345),land50.w)*(.84+.25*r);
            gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
          }`,
        fragmentShader:`uniform sampler2D grassTex;varying vec2 u; varying vec3 tint;varying float far50;varying float mist53;
          void main(){vec4 m=texture2D(grassTex,u);float k65=.315-.119*far50,a65=clamp((m.a-k65)/max(fwidth(m.a),.0001)+.5,0.,1.);if(a65<.02)discard;
            vec3 c=tint*(.614+.39*m.r+.285*m.g)+vec3(.106,.096,.045)*m.g*m.g;
            gl_FragColor=vec4(mix(mix(c,vec3(.329,.445,.409),far50*.43),mix(vec3(.784,.820,.785),vec3(.822,.75,.622),tint50.y),mist53*.95),a65);}`});/* 草尖的邊跟著抗鋸齒（index.html 的 LEAFAA 說明） */velvet.extensions.derivatives=true;velvet.alphaToCoverage=true;
      velvet.addEventListener('dispose',()=>atlas.dispose());
      const quad=new T.PlaneGeometry(1,1);
      for(let X=-90;X<90;X+=18)for(let Z=-90;Z<90;Z+=18){if(due())await breath();
        const foot=[],land=[];
        // One offset root per cell, warped in world space so tiles share their borders.
        const cells=65;
        for(let j=0;j<cells*cells;j++){
          const u=X+((j%cells)+rand50())*18/cells,v=Z+((j/cells|0)+rand50())*18/cells;
          const x=u+.375*(field(u*.77,v*.47,251)-.5),z=v+.394*(field(u*.39,v*.83,499)-.5),y=surface(x,z);
          if(ferryPath(x,z)<1.56||bankPath52(x,z)&&x<shoreX)continue;
          if(x>51&&x<96&&Math.abs(z-glade48(x))<1.52)continue;
          if(y<.67||y>8.5||Math.hypot(x-53,z+19)<4.17||Math.hypot(x-59,z+66)<5.9||
            Math.hypot(x+47,z-58)<3.9||Math.hypot((x-11)*.82,z-59.78)<3.84||
            (Math.abs(x-74)<3.25&&Math.abs(z+41)<5.27)||Math.abs(x+27)<2.3&&z< -55)continue;
          const dx=(surface(x+.22,z)-surface(x-.22,z))/.44,dz=(surface(x,z+.22)-surface(x,z-.22))/.44;
          if(dx*dx+dz*dz>3.16||x>50&&x<100&&z>3&&z<33&&(y>10.5||dx*dx+dz*dz>1.08))continue;
          const a=field(x*.19,z*.19,91),b=field(x*.53,z*.35,341),r=rand50();
          const glade=x>45&&x<97&&z> -4&&z<39;
          const dist=Math.min(pathInfo(x,z)[0],ferryPath(x,z),x>32&&x<50?Math.abs(z-way46(x)):999,
            glade&&x>51?Math.abs(z-glade48(x)):999);
          const margin=smooth(1.43,2.19,dist+(b-.5)*.38);
          // Preserve dense short grass by the trails, taper on scree and stop at cliffs.
          const steep=smooth(.09,.92,dx*dx+dz*dz);
          const edge=y+2.38*steep+1.49*(a-.5)+.34*(b-.5)+1.04*(field(x*.073,z*.083,83)-.5);
          const cover=smooth(.67,1.03,y)*(1-smooth(3.48,7.38,edge))*margin*(1-steep);
          if(cover<.065||r>cover*2.55)continue;
          const size=(.761+.29*a+.18*b+.273*rand50())*(.44+.56*cover)*(glade?.89+.1*a:1)*(1-.25*steep);
          const f28=rand50(),l28=rand50();/* 遠路上不長草（亂數照抽，別的地方的草才不會變） */if(z>80&&x>-32&&x<-5&&farRoad28(x,z)[0]+(b-.5)*.5<1.85)continue;
          foot.push(x,y,z,f28);land.push(dx,dz,size,clamp((.13+.43*a+.27*b-.22*dz+.13*l28)*(glade?.59:1.)));
        }
        if(!foot.length)continue;
        const geom=new T.InstancedBufferGeometry();geom.index=quad.index;geom.setAttribute('position',quad.attributes.position);geom.setAttribute('uv',quad.attributes.uv);
        geom.setAttribute('foot50',new T.InstancedBufferAttribute(new Float32Array(foot),4));
        geom.setAttribute('land50',new T.InstancedBufferAttribute(new Float32Array(land),4));
        digMeadow.push({X,Z,foot:geom.attributes.foot50,land:geom.attributes.land50,cover:new Map()});
        geom.instanceCount=foot.length/4;geom.boundingSphere=new T.Sphere(V(X+9,10.7,Z+9),18.7);
        const patch=mesh(geom,velvet);patch.name='汀岸草坡';fineLayer.push(patch);
      }
    }
    // Boardwalk follows the original continuous terrain, then crosses the shore on piles.
    const dockLine=[[-1.82,shoreZ,1.612],[-1.82,35.3,1.612],[-1.82,31.2,1.612]];
    function dockInfo(x,z){
      let best=1e8,y=0;
      for(let i=1;i<dockLine.length;i++){
        const a=dockLine[i-1],b=dockLine[i],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz));
        const d=(a[0]+dx*t-x)**2+(a[1]+dz*t-z)**2;
        if(d<best){best=d;y=a[2];}
      }
      if(Math.abs(x+2.35)<2.85&&Math.abs(z-30.6)<1.7){best=0;y=1.612;}
      return [Math.sqrt(best),y];
    }
    const rope=mat(0xd3b78f);
    // Repaired walk: non-uniform boards, patch wood, staggered pilings,
    // and a heavy iron cleat. The original full walkable width stays supported.
        function dockBoard(width,len,x,z,turn,which){
      const h0=.115+field(x*1.12+z*.32,z*2.78,64)*.03;
      const geometry=new T.BoxGeometry(width,h0,len,5,1,1),p=geometry.attributes.position;
      for(let i=0;i<p.count;i++){
        const xx=p.getX(i),t=(xx+width/2)/width,z0=p.getZ(i),ed=Math.max(0,(Math.abs(t-.5)-.385)*8.);
        p.setXYZ(i,xx,p.getY(i)-Math.min(.023,ed*.023),z0+Math.pow(Math.abs(t-.5)*2,4)*(field(z*1.91,x*1.79+t*.55,69)-.5)*.046);
      }
      geometry.computeVertexNormals();
      const o=mesh(geometry,which,x,1.612-h0/2,z);o.rotation.y=turn;
      return o;
    }
    for(let i=1;i<dockLine.length;i++){
      const A=dockLine[i-1],rawB=dockLine[i],last=i===dockLine.length-1;
      const attachT=last?(32.29-A[1])/(rawB[1]-A[1]):1;
      const B=[mix(A[0],rawB[0],attachT),mix(A[1],rawB[1],attachT)];
      const dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz),turn=Math.atan2(dx,dz);
      const side=[dz/len,-dx/len],parts=[];let n=Math.ceil(len/.284),span=0;
      for(let j=0;j<n;j++){let d=.21+.19*field(i*2.1+j*.71,i+j*.36,87);parts.push(d);span+=d;}
      let here=0;
      for(let j=0;j<n;j++){
        const d=parts[j]*len/span,t=(here+d/2)/len,f=field(i*.91+j*.715,j*.28+1,47);
        const width=mix(3.45,3.69,f),patch=(i===3&&(j>=2&&j<=4))||(i===1&&j>=n-3);
        const x=mix(A[0],B[0],t),z=mix(A[1],B[1],t);
        dockBoard(width,d-.012,x,z,turn+(f-.5)*.006,patch?rainwood:pathWood[Math.min(3,Math.floor(f*4))]);
        if(patch&&j%2===0)for(let sign of [-1,1])mesh(new T.CylinderGeometry(.027,.031,.014,7),dark,x+Math.cos(turn)*sign*1.48,1.618,z-Math.sin(turn)*sign*1.48);
        here+=d;
      }
      for(let sign of [-1,1]){
        const xx=A[0]+1.62*sign,zz=A[1]-(i===1?.13:0),ex=B[0]+1.62*sign,ez=B[1];
        const ay=2.11+.19*field(i,sign,17),by=2.11+.19*field(i+1,sign,17),my=mix(ay,by,.52)-.133;
        beam([xx,-.27,zz],[xx,ay+.09,zz],.102+(i%3)*.014,i===3?rainwood:dark);
        if(last)beam([ex,-.27,ez],[ex,by+.10,ez],.117,dark);
        beam([xx,ay,zz],[(ex+xx)/2,my,(ez+zz)/2],.025,rope);
        beam([(ex+xx)/2,my,(ez+zz)/2],[ex,by,ez],.025,rope);
      }
    }
    let zB=28.91;
    for(let j=0;zB<32.22;j++){
      const len=Math.min(32.29-zB,.24+.102*field(j*.63,.73,67));
      const w=5.65+.10*field(j*.86,1.2,85),end=j<3||j===8;
      dockBoard(w,len-.010,-2.35+(j%3-1)*.041,zB+len/2,0,end?rainwood:pathWood[Math.min(3,Math.floor(field(j*.95,.5,19)*4))]);
      zB+=len;
    }
    // Attachment hardware on the projecting boat bay, not a repeated texture decal.
    const cleat=mat(0x4e4941,{metalness:.36,roughness:.65});
    for(const [x,z,w] of [[.31,30.23,.39],[-4.64,29.68,.28]]){
      box(w,.047,.16,cleat,x,1.648,z);box(w*.29,.12,.11,cleat,x,1.713,z);
      beam([x-w*.53,1.76,z],[x+w*.51,1.77,z],.045,cleat,root,7);
    }
    for(let s of [-1,1])beam([-2.35+s*2.59,-.35,29.26],[-2.35+s*2.59,2.42,29.26],.13,dark);

    function lamp(x,y,z,k=1,p=root){
      box(.13*k,1.14*k,.13*k,dark,x,y+.57*k,z,p);
      box(.26*k,.045*k,.26*k,trim,x,y+1.16*k,z,p);
      box(.175*k,.22*k,.175*k,paper,x,y+1.29*k,z,p);
      for(let a of [-1,1])for(let b of [-1,1])box(.023*k,.24*k,.023*k,dark,x+a*.10*k,y+1.29*k,z+b*.10*k,p);
      const cap=mesh(new T.ConeGeometry(.208*k,.126*k,4),straw,x,y+1.465*k,z,p);cap.rotation.y=Math.PI/4;
    }
    [[-4.68,1.62,29.5],[-.08,1.62,30.1],[1.12,surface(1.12,40.15)-.03,40.15],[33,2,38.4],[46,2.7,27],[57,13.18,-48],[-22,5.9,69]].forEach(([x,y,z])=>lamp(x,y,z,.85));
    function shaft(a,b,w,m,p=root){
      const P=V(...a),Q=V(...b),L=P.distanceTo(Q),o=box(w,L,w,m,...P.clone().add(Q).multiplyScalar(.5).toArray(),p);
      o.quaternion.setFromUnitVectors(V(0,1,0),Q.sub(P).normalize());return o;
    }
    function bench(x,y,z,angle=0){
      const p=new T.Group();root.add(p);p.position.set(x,y,z);p.rotation.y=angle;
      for(let i=0;i<4;i++)box(2.25,.08,.12,pathWood[(i+1)%4],0,.53,-.28+i*.132,p);
      for(let j of [-1,1]){ box(.13,.56,.13,dark,j*.86,.28,-.27,p);box(.13,.88,.13,dark,j*.86,.44,.26,p);}
      for(let i=0;i<2;i++){const b=box(2.17,.105,.07,pathWood[i],0,.68+i*.14,.25,p);b.rotation.x=-.19;}
    }
    bench(55,14.85,-65.2,-.83);

    const pavilion=new T.Group();pavilion.name='雲邊茶亭';pavilion.position.set(59,14.85,-66);pavilion.rotation.y=-Math.PI/7;root.add(pavilion);
    const baseCol=mat(0xaea993);const teaGreen=mat(0x91a393),teaCream=mat(0xe5c8a3),warmCloth=mat(0xb37566);
    // Handlaid octagon stone plinth and radial floorboards.
    const pl=mesh(new T.CylinderGeometry(4.8,5.03,.23,8),baseCol,0,.052,0,pavilion);pl.rotation.y=Math.PI/8;
    for(let i=-17;i<=17;i++){const q=i*.251,L=2*Math.min(4.25,Math.sqrt(4.58**2-q*q));box(.238,.095,L,pathWood[Math.min(3,Math.floor(field(i*.83,1.13,36)*4))],q,.188,0,pavilion);}
    const N=8,phase=Math.PI/8;
    function pos(r,y,i){const a=(i/N)*Math.PI*2+phase;return [Math.cos(a)*r,y,Math.sin(a)*r];}
    const upper=[],lower=[];
    for(let i=0;i<N;i++){
      const a=pos(4.03,0,i),b=pos(4.03,0,i+1),[x,,z]=a;
      box(.32,.2,.32,baseCol,x,.30,z,pavilion);box(.205,3.41,.205,elm,x,1.99,z,pavilion);
      upper.push([x,3.71,z]);lower.push([x,.98,z]);
      for(let j=0;j<2;j++)box(.28,.06,.28,j?trim:dark,x,.61+j*2.82,z,pavilion);
      shaft([x,3.65,z], [b[0],3.65,b[2]],.23,dark,pavilion);
      const p1=[mix(x,b[0],.19),3.67,mix(z,b[2],.19)],p2=[mix(x,b[0],.81),3.67,mix(z,b[2],.81)];
      shaft([x,3.02,z],p1,.13,elm,pavilion);shaft([b[0],3.02,b[2]],p2,.13,elm,pavilion);
      if(![0,1].includes(i)){
        shaft([x,.9,z],[b[0],.9,b[2]],.069,trim,pavilion);
        shaft([x,1.50,z],[b[0],1.50,b[2]],.09,dark,pavilion);
        for(let k=1;k<13;k++){const t=k/13;box(.057,.59,.057,elm,mix(x,b[0],t),1.205,mix(z,b[2],t),pavilion);}
      }
    }
    function roofY(r){const t=r/5.05;return 5.88-2.72*t+.63*t*t*t;}
    // Curved eight-section hipped roof, radial standing seams and under-eave trim.
    for(let i=0;i<N;i++){
      const geo=new T.BufferGeometry(),P=[],IX=[],Cs=[],rows=12,cols=8;
      const a=pos(1,0,i),b=pos(1,0,i+1);
      for(let row=0;row<=rows;row++){const r=.13+(5.06-.13)*row/rows;
        for(let j=0;j<=cols;j++){const u=j/cols,x=mix(a[0],b[0],u)*r,z=mix(a[2],b[2],u)*r;
          const seam=(2*u-1)**6, patina=field(x*.49,z*.44,37), rainShade=field(x*.93,z*.88,51);
          const curl=.18*seam*(row/rows)**3+(patina-.47)*.20*(row/rows)**2;
          const wet=new T.Color(0x526e6d).lerp(new T.Color(0x7d9790),.55*patina+.36*rainShade);
          P.push(x,roofY(r)+curl,z);Cs.push(wet.r,wet.g,wet.b);
          if(row&&j){const k=P.length/3-1;IX.push(k-cols-2,k,k-cols-1,k-cols-2,k-1,k);}}
      }
      geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('color',new T.Float32BufferAttribute(Cs,3));geo.setIndex(IX);geo.computeVertexNormals();
      const shell=mesh(geo,roofVerdigris,0,0,0,pavilion);shell.name='雨痕與銅綠連續屋面';
      const A=pos(5.06,roofY(5.06)+.17,i),B=pos(5.06,A[1],i+1);beam(A,B,.068,trim,pavilion);
      const lip=new T.CatmullRomCurve3(Array.from({length:12},(_,j)=>{const r=.43+.43*j,[x,,z]=pos(r,0,i);const f=field(x*.49,z*.44,37);return V(x,roofY(r)+.18*((r-.13)/4.93)**3+(f-.47)*.20*((r-.13)/4.93)**2+.037,z);}));
      mesh(new T.TubeGeometry(lip,15,.052,6,false),i===3||i===7?rainwood:dark,0,0,0,pavilion);
    }
    mesh(new T.SphereGeometry(.25,13,8),trim,0,5.88,0,pavilion);
    const glowLanterns=[];
    for(let i=0;i<N;i+=2){
      const [x,,z]=pos(3.14,0,i);beam([x,3.53,z],[x,2.98,z],.022,rope,pavilion);
      const l=mesh(new T.SphereGeometry(.185,12,9),paper,x,2.79,z,pavilion);l.scale.y=1.37;glowLanterns.push(l);
      for(let s of [-1,1])mesh(new T.CylinderGeometry(.132,.132,.044,12),dark,x,2.79+s*.235,z,pavilion);
    }
    mesh(new T.CylinderGeometry(.79,.87,.12,14),elm,.15,.99,.11,pavilion);
    mesh(new T.CylinderGeometry(.125,.28,.76,10),dark,.15,.53,.11,pavilion);
    for(let i=0;i<3;i++){
      const [x,,z]=pos(1.37,.6,i*2.6);mesh(new T.CylinderGeometry(.39,.39,.1,12),warmCloth,x,.6,z,pavilion);
      mesh(new T.CylinderGeometry(.11,.15,.39,10),dark,x,.36,z,pavilion);
    }
    /* 12/25 主委：桌上原本的茶壺和杯子會擋住倒茶、泡茶的任務，拿掉 */

    // Peaked ribbed hull, seats and mooring rope.
    const boat=new T.Group();boat.name='繫舟';boat.position.set(3.9,.58,30.75);boat.rotation.y=.39;root.add(boat);
    const hull=new T.BufferGeometry(),hp=[],hi=[],hc=[];
    for(let i=0;i<=20;i++){let u=i/20,z=4.5*(u-.5),w=.92*Math.sin(Math.PI*u)**.57;
      for(let j=0;j<=8;j++){const a=(j/8-.5)*Math.PI,y=.07+(.23+.18*Math.abs(2*u-1)**4)*Math.abs(Math.sin(a))-.12*Math.cos(a);hp.push(Math.sin(a)*w,y,z);
        const rings=[0x6d443c,0x9c6549,0xad7457,0xbc8965,0x976d52,0xc08a64,0xbd805a,0x986345,0x735043];
        const C=new T.Color(rings[j]).multiplyScalar(1+.068*Math.cos(4*u+j*.31));hc.push(C.r,C.g,C.b);
        if(i&&j){const q=hp.length/3-1;hi.push(q-10,q,q-9,q-10,q-1,q);}}
    }
    hull.setAttribute('position',new T.Float32BufferAttribute(hp,3));hull.setAttribute('color',new T.Float32BufferAttribute(hc,3));hull.setIndex(hi);hull.computeVertexNormals();
    mesh(hull,mat(0xffffff,{side:T.DoubleSide,vertexColors:true}),0,0,0,boat);
    for(let k of [-1,1])for(let j=0;j<3;j++){
      const curve=new T.CatmullRomCurve3(Array.from({length:21},(_,i)=>{const t=i/20,
        r=.92*Math.sin(Math.PI*t)**.57,height=.30+.18*Math.abs(2*t-1)**4;
        return V(k*r*(j===0?1.018:j===1?.975:.899),height-.059*j,4.5*(t-.5));}));
      const o=mesh(new T.TubeGeometry(curve,26,j===0?.037:.013,6,false),j===0?trim:dark,0,0,0,boat);
      o.castShadow=j===0;
    }
    for(let z of [-1.19,.08,1.1])box(1.34,.066,.28,elm,0,.27,z,boat);
    beam([-.56,.32,-.68],[1.03,.47,1.2],.031,trim,boat);
    const oar=box(.27,.038,.51,elm,1.0,.472,1.19,boat);oar.rotation.y=.64;
    beam([.55,1.9,30],[2.08,1.12,30.17],.021,rope);beam([2.08,1.12,30.17],[3.28,.83,30.76],.021,rope);
    // The meltwater travels over an exposed cliff, then fans into the lake.
    const fallTime={value:0};
    const silk50=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,uniforms:{t:fallTime},
     vertexShader:`varying vec2 U;void main(){U=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`uniform float t;varying vec2 U;
       float h(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);}
       float f(vec2 p){vec2 i=floor(p),a=fract(p);a=a*a*(3.-2.*a);return mix(mix(h(i),h(i+vec2(1,0)),a.x),mix(h(i+vec2(0,1)),h(i+1.),a.x),a.y);}
       void main(){
         float x=U.x,y=U.y;
         float flow=sqrt(.08+y)*7.9-2.65*t;
         float warp=f(vec2(x*6.,flow));
         float w=f(vec2(19.*x+warp*.87,flow*1.17));
         float v=f(vec2(67.*x+.8*warp,flow*3.));
         float edge=smoothstep(.01,.109,min(x,1.-x)+.055*(v-.6));
         float l=.31*warp+.47*w+.22*v;
         float jet=smoothstep(.19,.85,l+.24*smoothstep(.68,1.,y));
         vec3 c=mix(vec3(.139,.357,.37),vec3(.965,.999,.967),jet);
         gl_FragColor=vec4(c,edge*(.54+.44*smoothstep(.23,.63,l)+.06*v));
       }`});
    function ribbon50(rows,cols,xyz,id){
      const sh=new T.PlaneGeometry(1,1,cols,rows),v=sh.attributes.position,u=sh.attributes.uv;
      for(let i=0;i<v.count;i++){
        let x=u.getX(i),y=u.getY(i);
        v.setXYZ(i,...xyz(x,y));u.setXY(i,x,y+.015*id);
      }
      const jet=mesh(sh,silk50);jet.renderOrder=4;jet.name='山泉瀑布';
    }
    const splashes=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:fallTime},
      vertexShader:`uniform float t;attribute vec4 spray;varying float a;void main(){
        float phase=fract(spray.x+t*spray.y);
        vec3 p=position+vec3(spray.z*phase,phase*(1.-phase)*spray.w,.36*phase);
        vec4 mv=modelViewMatrix*vec4(p,1.);a=(1.-phase)*.77;
        gl_PointSize=clamp((15.+spray.x*29.)/max(-mv.z,.1),1.,22.);gl_Position=projectionMatrix*mv;}`,
      fragmentShader:`varying float a;void main(){gl_FragColor=vec4(.91,1.,1.,a*(1.-smoothstep(.12,.49,length(gl_PointCoord-.5))));}`});
    function spray50(x,y,z,w,H){
      const p=[],r=[];for(let i=0;i<260;i++){
        const n=field(i,x,45);p.push(x+(field(i,z,653)-.5)*w*1.63,y,z+(n-.5)*w*.57);
        r.push(n,1.05+.93*field(i,11),w*(field(i,1)-.5)*1.46,(.33+1.83*field(i,16))*H)
      }
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('spray',new T.Float32BufferAttribute(r,4));
      const foam=new T.Points(g,splashes);root.add(foam);foam.renderOrder=6;fineLayer.push(foam);
    }
    ribbon50(160,22,(u,v)=>{
      let z=-81+26.7*v,axis=-27+.17*(-70-z)+Math.sin((z+70)*.62)*1.12;
      let x=axis+(u-.5)*(2.24+.52*Math.sin(z*.68)+1.23*smooth(.76,1.,v));
      return [x,Math.max(.47,surface(x,z)+.16+.058*Math.sin(6*u+v*9)),z];
    },0);
    for(const z of [-71.5,-61.44]){
      const x=-27+.17*(-70-z)+Math.sin((z+70)*.62)*1.12;
      spray50(x,surface(x,z)+.28,z,1.58,1.16);
    }
    // Ellipsoidal mist pockets. Project each into the camera plane, integrate the
    // soft density along the ray, then break it up in world space. One draw.
    {
      const n=128,data=new Uint8Array(n*n*4),P=[],U=[],C=[],I=[];
      function noise(x,z,period){
        let i=Math.floor(x),j=Math.floor(z),u=smooth(0,1,x-i),v=smooth(0,1,z-j);
        const a=(q,w)=>field(q%period,w%period,108+period);
        return mix(mix(a(i,j),a(i+1,j),u),mix(a(i,j+1),a(i+1,j+1),u),v);
      }
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){
        const f=k=>noise(i*k/n,j*k/n,k);
        const k=4*(i+n*j);data[k]=255*(f(4)*.52+.26*f(8)+.15*f(16)+.07*f(32));data[k+1]=f(8)*255;data[k+3]=255;
      }
      const tex=new T.DataTexture(data,n,n,T.RGBAFormat);tex.wrapS=tex.wrapT=T.RepeatWrapping;
      tex.generateMipmaps=true;tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
      const banks=[
        // x, y, z, horizontal radius, vertical radius, optical depth
        // Waterline, island saddle and broken clouds passing the foot of the pagoda.
        [-8.1,1.26,19.1,5.7,.91,.52],[-6.2,1.03,20,4.8,.64,.51],[6.6,1.61,18,6.3,.98,.46],
        [9.2,1.1,18.6,4.2,.86,.49],[-22,4.55,-3,8,1.03,.4],[-19.3,4.15,-2,7.6,.84,.47],
        [-23,1.68,11,12,1.65,.69],[-15,2.41,10,9,1.85,.58],[-9,1.68,12,8,1.25,.5],
        [9,1.68,4,11,1.38,.63],[17,2.48,6,9,1.96,.45],[21,1.57,9,8,1.25,.57],
        [5,1.18,21,6,.85,.32],[-33,2.3,-9,13,2.35,.56],[-21,3.3,-19,10,2.45,.67],
        [-7,3.1,-28,12,2.62,.62],[7,2.56,-31,11,2.03,.52],[16,1.8,-28,9,1.48,.63],
        [-33,9.4,-36,15,3.67,.66],[-37,7.2,-32,11,2.9,.52],[20,13,-37,12,3.3,.56],
        [-54,10,-31,15,5,.46],[-47,7,-42,14,3.7,.29],[-42,13,-48,14,5.7,.36],
        [-17,8,-65,12,3.4,.43],[-8,10,-70,13,4.1,.51],[5,9,-68,10,2.9,.42],
        [-10,4.6,-66,11,2.4,.37],[-1,5.8,-68,10,2.3,.41],[5,4.5,-66,8,1.8,.37],
        [17,7,-58,12,2.5,.48],[27,9,-51,9,3.1,.42],[29,7,-47,10,2.1,.32],
        [38,12,-59,16,4.4,.32],[63,9,-22,12,4,.27],[67,12,-14,9,4.7,.23],
        [-30,2.7,-57,5.4,2.7,.42],[-25,2.2,-56,4.6,1.6,.34],[-28,7,-65,4,3.1,.35],
        [-46,2.1,-14,10,1.55,.18],[55,4.6,24,8,2.4,.19],[73,5.5,11,7,2.6,.23],
        [82,5.3,19,6,2.1,.26],[-39,8,67,13,4,.24],[-67,13,38,15,5.1,.26]
      ];
      for(const [x,y,z,r,h,b] of banks){
        const j=P.length/3;
        for(let i=0;i<4;i++){
          P.push(x,y,z);U.push((i&1)*2-1,i<2?-1:1);C.push(r,h,b);
        }
        I.push(j,j+1,j+2,j+2,j+1,j+3);
      }
      const mistGeo=new T.BufferGeometry();
      for(let [k,p,n] of [['position',P,3],['uv',U,2],['wave',C,3]])mistGeo.setAttribute(k,new T.Float32BufferAttribute(p,n));
      mistGeo.setIndex(I);mistGeo.computeBoundingSphere();mistGeo.boundingSphere.radius+=18;
      const mistMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:skyTime,vapour:{value:tex}},
       vertexShader:`attribute vec3 wave;varying vec3 st,ray,origin;uniform float t;
         void main(){
           vec3 centre=position+vec3(wave.x*.53*sin(.161*t+.076*position.z),.14*wave.y*cos(.33*t+position.x),wave.x*.15*cos(.118*t+.09*position.x));
           vec3 scale=wave.xyx;
           vec3 eye=(cameraPosition-centre)/scale;
           vec3 normal=normalize(eye+vec3(.0001));
           vec3 right=normalize(cross(normal,abs(normal.y)>.995?vec3(1.,0.,0.):vec3(0.,1.,0.)));
           vec3 delta=(right*uv.x+cross(right,normal)*uv.y)*1.2;
           origin=eye;ray=delta-eye;st=wave;st.z*=smoothstep(1.15,2.25,length(eye));
           gl_Position=projectionMatrix*viewMatrix*vec4(centre+delta*scale,1.);}`,
       fragmentShader:`uniform sampler2D vapour;varying vec3 st,ray,origin;uniform float t;
         void main(){
           vec3 dir=normalize(ray);
           vec3 local=origin-dir*dot(origin,dir);
           vec3 p=cameraPosition+(local-origin)*st.xyx;
           vec2 uv57=p.xz+vec2(.32,2.53)*p.y;
           vec2 n=texture2D(vapour,uv57*vec2(.031,.059)+t*vec2(-.025,.005)).rg;
           float fine=texture2D(vapour,uv57*vec2(.067,.137)+n.y*.121+t*vec2(-.046,.009)).r;
           local.y+=(fine-.5)*.49+(n.y-.5)*.28;float d=clamp(1.-dot(local,local),0.,1.);
           float billow=smoothstep(.29,.714,.61*n.x+.39*fine);
           float a=st.z*d*sqrt(d)*(.10+1.45*billow);
           gl_FragColor=vec4(mix(vec3(.569,.741,.854),vec3(1.1,1.12,1.15),n.x),a);}`});
      const mist=mesh(mistGeo,mistMat);mist.name='岫雲・山水薄嵐';mist.renderOrder=7;fineLayer.push(mist);
      mistMat.addEventListener('dispose',()=>tex.dispose());
    }
    const birds=new T.Group();root.add(birds);const wings=[];
    const birdMat=mat(0x6c8b91,{side:T.DoubleSide});
    for(let i=0;i<5;i++){
      const flyer=new T.Group();birds.add(flyer);const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([0,0,.18,-.77,.14,-.16,-.31,0,-.24,0,0,-.15,.77,.14,-.16,.31,0,-.24],3));geo.setIndex([0,1,2,0,2,3,0,3,5,0,5,4]);geo.computeVertexNormals();
      mesh(geo,birdMat,0,0,0,flyer);wings.push(flyer);
    }
    const signFace=mat(0x805b49);
    function sign(x,z,y,name,a=0){
      const p=new T.Group();p.position.set(x,y,z);p.rotation.y=a;root.add(p);
      for(const side of [-1,1])box(.12,1.45,.15,dark,side*.51,.72,0,p);
      box(1.39,.51,.12,elm,0,1.17,0,p);
      box(1.42,.046,.145,trim,0,1.41,0,p);
      box(1.26,.41,.018,signFace,0,1.16,.073,p);
      if(typeof document!=='undefined'){
        const cv=document.createElement('canvas');cv.width=384;cv.height=144;const ctx=cv.getContext('2d');
        if(ctx){
          ctx.fillStyle='#55392b';ctx.fillRect(0,0,384,144);ctx.strokeStyle='#d7ae72';ctx.lineWidth=4;ctx.strokeRect(6,6,372,132);
          ctx.fillStyle='#ffe9bc';ctx.font='bold 78px "Noto Serif CJK TC","PingFang TC",serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,192,74,338);
          const s=new T.CanvasTexture(cv);s.encoding=T.sRGBEncoding;
          mesh(new T.PlaneGeometry(1.24,.406),new T.MeshBasicMaterial({map:s}),0,1.16,.092,p);
        }
      }
    }
    /* 12/25 主委：不要亂放地名木板。原本的「雲湖、霧汀棧道、雲邊茶亭」三塊拿掉了 */
    // Small fans rooted in world space. Group by hillside for frustum culling.
    const beds=new Map(),bladeMat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
    // The outer triangle is only a carrier. Clip a rounded blade out of it in
    // local coordinates, leaving the stem and blossom triangles untouched.
    bladeMat.customProgramCacheKey=()=>'round-bank-65';
    bladeMat.onBeforeCompile=sh=>{
      sh.vertexShader='attribute vec3 arc65; attribute vec2 blade64; varying vec2 shape64;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        shape64=blade64*.125;
        // Rebuild the fan about each fixed foot. Only grass has a nonzero offset.
        vec3 arc=arc65*(1./2048.);
        vec2 side65=vec2(viewMatrix[0].x,viewMatrix[2].x);
        vec2 up65=vec2(side65.y,-side65.x);
        float tilt65=smoothstep(.07,.98,viewMatrix[1].z);
        if(arc.y>0.){
          float span=max(0.,arc.y-.169);
          vec2 site65=position.xz-arc.xz;
          float nod65=sin(site65.x*3.7+2.7*sin(site65.y*4.6))*.24;
          transformed.xz+=tilt65*((up65*.92+side65*nod65)*span-.16*arc.xz);
          transformed.y-=tilt65*.56*span;
        }else{
          transformed.xz+=side65*sign(shape64.x)*length(arc.xz)-arc.xz;
        }`);
      sh.fragmentShader='varying vec2 shape64;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        float h64=shape64.y, r64=shape64.x/(1.-.23*h64);
        float top64=max(0.,(h64-.869)*7.634);
        if(r64*r64+top64*top64>1.)discard;`);
      shade70?.plant(sh,'position-arc65*(1./2048.)+vec3(0.,.15,0.)');
    };
    const sprout=(x,y,z,size,kind,blossom)=>{
      const key=Math.floor(x/31)+':'+Math.floor(z/31);
      if(!beds.has(key))beds.set(key,{p:[],c:[],shape:[],arc:[]});
      const {p,c,shape,arc}=beds.get(key),s=size,base=kind[0],tip=kind[1];
      const tri=(a,b,d,col,cap=col)=>{shape.push(0,0,0,0,0,0);arc.push(0,0,0,0,0,0,0,0,0);p.push(...a,...b,...d);c.push(...col,...col,...cap)};
      const end=tip.map((v,j)=>base[j]+2.25*(v-base[j]));
      for(let i=0;i<9;i++){
        const q65=Math.sin(i*17.31+x*11.21+z*7.3)*437.54,j65=q65-Math.floor(q65);
        const t=i*2.40+x*7+z*3+.63*j65,dx=Math.cos(t),dz=Math.sin(t),w=s*(.065+.013*Math.sin(i+x)),r=s*.083*i;
        const H=s*(.682-i*.009+.336*j65+.096*Math.cos(t*2)),W=1.5*dz*w,D=1.5*dx*w;
        const a=x+dx*r*.29,b=z+dz*r*.29;
        p.push(a+W,y-.075,b-D,a-W,y-.075,b+D,
          a+2.25*.71*r*dx,y-.075+2.25*(H+.075),b+2.25*.71*r*dz);
        c.push(...base,...base,...end);shape.push(12,0,-12,0,0,18);
        arc.push(W,0,-D,-W,0,D,2.25*.71*r*dx,2.25*(H+.075),2.25*.71*r*dz);
      }
      if(blossom){
        const Y=y+s*1.34;
        tri([x-.016,y,z],[x+.016,y,z],[x,Y,z],base,tip);
        const q=s*.245;
        for(let j=0;j<5;j++){
          const vec=(t,k,h)=>[x+q*Math.sin(t)*k,Y+q*h,z+q*k*Math.cos(t)];
          const a=j*1.257+x,b=vec(a-.54,.78,.33),d=vec(a+.54,.78,.33);
          tri([x,Y,z],b,d,blossom);tri(b,d,vec(a,1.04,.59),blossom);
        }
        tri([x-.43*q,Y+.19*q,z],[x+.43*q,Y+.19*q,z],[x,Y+.49*q,z+.41*q],[1,.59,.074]);
      }
    };
    function plantBanks(parent){
      for(const {p,c,shape,arc} of beds.values()){
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
        const packedArc=new Int16Array(arc.length);
        for(let i=0;i<arc.length;i++)packedArc[i]=Math.round(arc[i]*2048);
        geo.setAttribute('arc65',new T.BufferAttribute(packedArc,3));
        geo.setAttribute('blade64',new T.Int8BufferAttribute(shape,2));const o=new T.Mesh(geo,bladeMat);o.name='坡岸花草';parent.add(o);
      }
      beds.clear();
    }
    for(let i=0;i<600;i++){if(!(i&31)&&due())await breath();
      const j=Math.floor(rnd(0,anchors.length-1)),t=random(),a=anchors[j],b=anchors[j+1],
        u=mix(a[0],b[0],t)+rnd(-6,6),v=mix(a[1],b[1],t)+rnd(-6,6);
      const tone=random(),flower=tone<.27?[.69,.61,1]:tone<.6?[1,.91,.69]:[.44,.69,1];
      for(let m=0;m<26;m++){
        const x=u+rnd(-1.65,1.65),z=v+rnd(-1.2,1.2),y=surface(x,z),pd=pathInfo(x,z)[0];
        if(grade(x,z)>.78||y<.53||pd<1.62+.29*field(x,z)||dockInfo(x,z)[0]<1.98||Math.hypot(x-59,z+66)<5.85)continue;
        sprout(x,y-.052,z,rnd(.15,.39),[[.022,.047,.044],[.18+tone*.13,.31+tone*.10,.087]],m%6===0?flower:null);
      }
    }
    // Discontinuous banks of sedges, rooted at the exact triangle height.
    for(const [cx,cz,rx,rz] of [[-5,35.92,1.32,1.12],[-4.35,38.42,1.42,1.62],[2.65,36.98,1.69,1.47],[4.36,38.42,2.24,1.49],[7.94,36.78,1.59,2.2],[10.42,35.16,2.05,2.4]]){
      for(let j=0;j<rx*rz*101;j++){
        const r=Math.sqrt(field(j,cz,381)),ang=j*2.39996;
        const x=cx+r*rx*Math.cos(ang),z=cz+rz*r*Math.sin(ang)+.26*Math.sin(2*x),y=surface(x,z);
        const patch=field(x*1.32,z*1.17,416)+.28*field(x*3.5,z*2.3,472);
        if(y<.63||r>.56+.55*patch||patch<.26||pathInfo(x,z)[0]<1.96)continue;
        const k=(.29+.39*patch+.13*field(j,x,84))*(1.-.47*r*r);
        sprout(x,y-.022,z,k*.493,[[.015,.046,.034],[.15+.064*patch,.27+.105*patch,.095]],j%65===0&&patch>.64?[.79,.69,.94]:null);
      }
    }
    if(due())await breath();plantBanks(root);
    root.traverse(o=>{if(['坡岸花草','石間草與苔岸','垂岸花瓣','垂岸花梗','水下卵石與水際礫床'].includes(o.name))fineLayer.push(o);});
    // 霽月塔、青蓮曲橋。The bridge profile also defines the collision deck.
    const verm=mat(0xad3922),bronze=mat(0xd5923c,{metalness:.19,roughness:.42}),tile46=mat(0x194459,{side:T.DoubleSide}),jade46=mat(0x38958d),rice46=mat(0xffca74,{emissive:0xff9933,emissiveIntensity:.34}),white46=mat(0xeed9b7),bud46=mat(0xf08bab);
    const palette46=[verm,bronze,tile46,jade46,rice46,white46,bud46];
    const oct=Math.PI/4,disc46=(x,y,z,r,a,b,m,n=8)=>mesh(new T.CylinderGeometry(a,r,b,n),m,x,y,z),post46=(x,y,z,r,d,m)=>disc46(x,y+d/2,z,r,r,d,m);
    const polar46=(x,y,z,r,a)=>[x+r*Math.sin(a),y,z+r*Math.cos(a)];
    function cornice(X,Y,Z,R,H){
      const pt=(i,u)=>{
        let a=i*oct/4,f=(i%4)/4,t=(u*.93+.07),up=Math.pow(Math.abs(2*f-1),2.4);
        let r=R*t*Math.cos(oct/2)/Math.cos((f-.5)*oct);
        return polar46(X,Y+H*(1-u)**2.7+up*.134*R*u**3,Z,r,a);
      };
      const verts=[],faces=[];
      for(let i=0;i<=32;i++){
        for(let k=0;k<=6;k++){
          const j=verts.length/3;verts.push(...pt(i,k/6));
          if(k*i)faces.push(j-8,j,j-1,j-8,j-7,j);
          if(!(i%4)&&i<32&&k)beam(pt(i,(k-1)/6),pt(i,k/6),.073,bronze,root,5);
        }
        if(i){
          const a=pt(i-1,1),b=pt(i,1);beam(a,b,.107,jade46);
          a[1]-=.12;b[1]-=.12;beam(a,b,.064,bronze);
          if(!(i%4)){
            post46(b[0],b[1]-.48,b[2],.024,.5,bronze);
            disc46(b[0],b[1]-.51,b[2],.134,.07,.21,bronze);
            post46(b[0],b[1]-.92,b[2],.05,.32,verm);
          }
        }
      }
      const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));geom.setIndex(faces);geom.computeVertexNormals();mesh(geom,tile46);
      // The soffit only spans the structure. The tips stay open above the brackets.
      disc46(X,Y-.046,Z,R*.716,R*.697,.164,verm);
      disc46(X,Y+.045,Z,R*.739,R*.739,.068,bronze);
      for(let j=0;j<8;j++){
        const a=oct*j;
        beam(polar46(X,Y-.099,Z,R*.473,a),polar46(X,Y+R*.097,Z,R*.96,a),.101,verm);
        beam(polar46(X,Y-.121,Z,R*.604,a),polar46(X,Y-.121,Z,R*.604,a+oct),.082,bronze);
      }
    }
    const towerStart=root.children.length;
    for(let [r,y,d,m] of [[7.6,-4.5,12,trailStone],[7.72,1.57,.17,white46],[7.51,1.7,.11,trailStone],[3.81,1.92,.35,white46]])disc46(2,y,-9,r,r,d,m,32);
    for(let i=0;i<32;i++){
      if(i>=7&&i<=9)continue;
      const a=polar46(2,1.74,-9,7.23,i*oct/4);post46(...a,.103,.86,white46);a[1]+=.68;
      if(i!==6)beam(a,polar46(2,2.42,-9,7.23,(i+1)*oct/4),.078,white46);
    }
    if(due())await breath();for(let l=0;l<5;l++){
      const r=3.46-.379*l,y=2.08+l*3.88;
      disc46(2,y+1.48,-9,r*.81,.81*r,3,dark);
      for(let [dy,k,m] of [[0,1.16,verm],[.15,1.17,bronze],[2.88,1.18,verm],[3.05,1.27,tile46],[3.23,1.33,verm]])disc46(2,y+dy,-9,r*k,r*k,.17,m);
      for(let i=0;i<8;i++){
        const a=i*oct,b=a+.5*oct;
        const at=(rho,h,side=0)=>[2+rho*r*Math.sin(b)+side*Math.cos(b),y+h,-9+rho*r*Math.cos(b)-side*Math.sin(b)];
        const panel=(w,h,d,m,...p)=>box(w,h,d,m,...p).rotation.y=b;
        panel(.492*r,1.69,.085,rice46,...at(.761,1.52));
        for(let j=-2;j<=2;j++)panel(.059,1.78,.092,verm,...at(.78,1.53,j*r*.116));
        for(let u of [.72,2.05,2.29])panel(.51*r,.074,.096,dark,...at(.783,u));
        const leg=polar46(2,y,-9,r,a);post46(...leg,.129,3.01,verm);leg[1]+=.18;post46(...leg,.16,.19,bronze);
        for(let k of [-1,1])beam(polar46(2,y+2.23,-9,r,a),polar46(2,y+3.31,-9,r*1.365,a+k*.146),.106,verm);
        panel(r*.852,.097,.105,verm,...at(1.018,.85));panel(r*.852,.056,.105,bronze,...at(1.018,.93));
        for(let j=-2;j<=2;j++)panel(.073,.66,.081,verm,...at(1.018,.51,j*r*.173));
      }
      cornice(2,y+3.4,-9,r*1.48+.45,l===4?2.78:1.92);
    }
    disc46(2,24.53,-9,.45,.03,2.79,bronze);
    for(let j=0;j<6;j++)disc46(2,23.44+j*.275,-9,.71-j*.064,.48-j*.048,.161,bronze,12);
    mesh(new T.SphereGeometry(.239,12,9),bronze,2,25.9,-9);
    const towerParts=new Set(root.children.slice(towerStart));
    function way46(x){let t=clamp((x-9)/41);return -9+14*t+2.95*Math.sin(2*Math.PI*t);}
    function deck46(x){return 1.75+.44*smooth(19,39,x)+.63*Math.sin(Math.PI*clamp((x-9)/30))**2;}
    function landing52(x){return 2.19+1.91*smooth(39.75,50,x);}
    function bankPath52(x,z){return x>31&&x<50.4&&Math.abs(z-way46(x))<2.02+.12*Math.sin(4*x);}
    for(let j=0;j<2;j++) {
      const x=2+(j?2.54:-2.54);
      lamp(x,1.75,-15.53,.89);
    }
    for(let i=0;i<62;i++){
      const x=i===61?(39.25+shoreX)*.5:9+i/2,z=way46(x),y=deck46(x);
      
      const plank=new T.BoxGeometry(i===61?shoreX-39.25:.5,.24,3.26),coords=plank.attributes.position;
      for(let n=0;n<coords.count;n++){
        const t=x+coords.getX(n);
        coords.setY(n,coords.getY(n)+deck46(t)-y);
        coords.setZ(n,coords.getZ(n)+way46(t)-z);
      }
      plank.computeVertexNormals();mesh(plank,pathWood[i%4],x,y-.123,z);
      if(i%4===0)for(let j of [-1,1]){
        const a=z+j*1.46;post46(x,-9,a,.147,9+y,elm);
        post46(x,y-.21,a,.102,1.21,verm);
        post46(x,y+.94,a,.126,.119,bronze);
        if(i<60)for(let u of [.88,.45])beam([x,y+u,a],[x+2,deck46(x+2)+u,way46(x+2)+j*1.46],.072,verm);
        if(i%16===8)lamp(x,y+1,a,.48);
      }
    }
// Cupped lotus petals, midribs, stamens and a rippled, slit pad. Two indexed batches.
 function lotus47(leaf,bud,x,y,z,r,a,open){
  const C=h=>new T.Color(h).convertSRGBToLinear(),tau=Math.PI*2;
  function vertex(b,u,h,v,c){b.p.push(x+r*u,y+r*h,z+r*v);b.c.push(c.r,c.g,c.b)}
  function grid(b,n,m,fn){
   for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
    let p=b.p.length/3,q=p-m-1;fn(i/m,j/n,i,j);
    if(i*j)b.i.push(q-1,p-1,p,q-1,p,q);
   }
  }
  if(leaf)grid(leaf,3,28,(u,t,i)=>{
    let v=a+u*6.02,d=t*(.98+.037*Math.sin(5*v)+.022*Math.sin(v*11));
    vertex(leaf,d*Math.cos(v),.007+t*t*(.10+.05*Math.cos(4*v)+.041*Math.cos(v*7)),d*.89*Math.sin(v),C(0x155653).lerp(C(i%2?0x7fa671:0x9ec977),t*(.74+.18*Math.cos(v+a))));
  });
  if(!open)return;
  const closed=open<0,scale=closed?.62:open,base=closed?1.24:.34+.15*Math.sin(a);
  function stem(d,h,w,H,col){
    grid(bud,1,5,(u,t)=>vertex(bud,d+w*Math.cos(u*tau),h+t*H,w*Math.sin(u*tau),C(col)));
  }
  stem(0,-.12,.051,base+.15,0x59834e);
  for(let ring=0;ring<(closed?2:3);ring++){
    const count=[10,8,6][ring],reach=closed?.32:[1.12,.84,.54][ring],high=closed?1.39:[.46,.78,1.02][ring];
    for(let k=0;k<count;k++){
      let v=a+k*tau/count+ring*.39+.034*Math.sin(k*13),dx=Math.cos(v),dz=Math.sin(v);
      grid(bud,5,4,(u,t)=>{
        let q=2*u-1,sw=Math.pow(Math.max(0,Math.sin(Math.PI*t)),.67);
        let d=scale*(.073+reach*(closed?sw*.92+.04*t:t+.13*sw)+(ring*.031)*sw-.087*q*q*sw);
        let w=q*scale*sw*(closed?.15:[.36,.313,.231][ring]);
        let h=base+scale*(high*(t-.21*sw)+(.108*q*q+.06)*sw+.052*t*Math.sin(3*k+a));
        let color=C(0xec788c).lerp(C(ring===2?0xffdbb0:0xfff4ef),Math.min(1,t*2.55)).lerp(C(closed?0xdf386a:0xf5568a),t**3*.92+.068*q*q);
        vertex(bud,dx*d-dz*w,h,dz*d+dx*w,color);
      });
    }
  }
  if(closed)return;
  grid(bud,3,12,(u,t,i,j)=>{const d=scale*[.093,.151,.181,0][j];vertex(bud,d*Math.cos(tau*u),base+scale*[.18,.44,.51,.54][j],d*Math.sin(tau*u),C(j===3?0xc7a535:0xffce43))});
  for(let i=0;i<19;i++){
    let v=i*tau/19,dx=Math.cos(v)*scale,dz=Math.sin(v)*scale;
    grid(bud,2,3,(u,t,i,j)=>{let d=[.125,.237,.242][j],w=[.012,.033,.006][j];vertex(bud,dx*d+scale*w*Math.sin(u*tau),base+scale*(.17+t*(.38+.054*Math.cos(v*7))),dz*d+scale*w*Math.cos(u*tau),C(j?0xffdc42:0xef8926))});
  }
 }
 const leaf47={p:[],c:[],i:[]},bud47={p:[],c:[],i:[]};
 function bloom47(parent){
   for(const b of [leaf47,bud47]){
    const g=new T.BufferGeometry();for(const [k,arr] of [['position',b.p],['color',b.c]])g.setAttribute(k,new T.Float32BufferAttribute(arr,3));g.setIndex(b.i);g.computeVertexNormals();
    const o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.74,emissive:b===bud47?0x361118:0x001308}));
    o.name=b===bud47?'重瓣粉蓮':'青荷葉';parent.add(o);
   }
 }
    const spaced47=[];
    if(due())await breath();for(let j=0;j<92;j++){
      let x=rnd(16,33),z=way46(x)+(j%2?-1:1)*(2.17+random()**2*4.8),r=rnd(.19,.55);
      if(spaced47.some(([a,b])=>Math.hypot(a-x,b-z)<.66))continue;
      spaced47.push([x,z]);lotus47(leaf47,bud47,x,waterY+.024,z,Math.max(.32,r),j*2.34,j%4===0?1:j%7===0?-1:0);
    }
    bloom47(root);

    {
      const a=h(-24.5,66);
      for(let side of [-1,1]){
        let x=-24.5+side*3.35;
        box(2.74,5.1,.52,white46,x,a+1.48,66);
        // 花窗兩面都有，從湖邊走回來也看得到
        for(const f of [66.31,65.69]){
          for(let i=0;i<6;i++)box(.113,1.91,.093,verm,x-.69+i*.271,a+2.23,f);
          for(let i of [1.28,3.19])box(1.62,.113,.093,verm,x,a+i,f);
        }
        for(let j=0;j<8;j++)beam([x+side*(j-4)*.37,a+4.22+(j/7)**2*.52,66],[x+side*(j-3)*.37,a+4.22+((j+1)/7)**2*.52,66],.21,tile46);
        lamp(x+side*1.51,a,66.62,1.22);
      }
      for(let i=0;i<2;i++)mesh(new T.TorusGeometry(2.18-i*.166,.172-i*.084,8,56),i?bronze:tile46,-24.5,a+1.69,66+i*.121);
      const y=6.65;disc46(53,y-3.80,-19,3.83,3.69,7.95,trailStone);
      for(let j=0;j<8;j+=2)post46(...polar46(53,y,-19,2.88,oct*j+.393),.178,4.53,verm);
      cornice(53,y+4.55,-19,4.23,2.62);
      for(let j=0;j<4;j++){
        const a=j*2*oct+.393;
        const A=polar46(53,y+4.39,-19,2.88,a),B=polar46(53,y+4.39,-19,2.88,a+2*oct);
        beam(A,B,.176,verm);
        for(let f of [-1,1])beam(polar46(53,y+3.51,-19,2.88,a),polar46(53,y+4.37,-19,2.36,a+.43*f),.106,bronze);
        post46(A[0],y+.19,A[2],.301,.42,white46);
      }

      box(4.87,.35,.41,dark,53,y+4.31,-19);
      bell52.scene.position.set(53,y+.892,-19);
      bell52.scene.traverse(o=>{if(o.isMesh){gilt52(o.material);o.castShadow=o.material.name==='Temple bronze';o.receiveShadow=true}});
      root.add(bell52.scene);
      for(let j of [-1,1])beam([53+j*.196,y+3.76,-19],[53+j*.196,y+4.27,-19],.066,bronze);
      beam([51,y+1.89,-20.63],[55,y+1.89,-20.63],.155,dark);
      for(const x of [51.55,54.45])beam([x,y+1.87,-20.63],[x,y+4.49,-20.63],.04,rope);
    }

    // Joined tea-house timbers, corner brackets, exposed rafters and a coffered ceiling.
    if(due())await breath();craft47(pavilion,'茶亭・藻井與花格',0,0,0,0,(B,E,D,A,L,R,tau)=>{
      const red=0x703222,ink=0x304643,blue=0x387068,gold=0xcb9e55;
      for(let i=0;i<8;i++){
        const [x,,z]=pos(4.03,0,i),a=phase+i*oct,b=a+oct/2;
        for(let [y,r,h,col] of [[.347,.294,.213,0x666b60],[.501,.232,.108,0x918776],[.588,.186,.068,gold],[3.192,.178,.086,gold],[3.318,.23,.16,red]])
          D(col,x,y,z,r,h,r*.92,12);
        for(let j=0;j<3;j++){
          B(j===1?blue:red,x,3.437+j*.13,z,.445+.36*j,.124,.435+.25*j,-a);
          B(gold,x,3.48+j*.13,z,.45+.36*j,.021,.442+.25*j,-a);
        }
        for(let j=0;j<12;j++){
          const u=j/12,f=(2*u-1)**6;
          const at=r=>{const [X,,Z]=pos(r,0,i),[U,,W]=pos(r,0,i+1);
            const x=mix(X,U,u),z=mix(Z,W,u),curl=.18*f*((r-.13)/4.93)**3+(field(x*.49,z*.44,37)-.47)*.2*((r-.13)/4.93)**2;
            return [x,roofY(r)+curl,z]};
          L(j?0x405a59:ink,Array.from({length:9},(_,k)=>at(.42+.58*k)),j?.048:.085,5);
          const e=at(5.057);E(0x284744,...e,.072,.069,.072,0,0,8);
          if(j%2===0)L(red,Array.from({length:7},(_,k)=>{let v=at(.65+.73*k);v[1]-=.099;return v}),.068,6);
        }
        const bay=(off,y,d,w,h,dep,c)=>B(c,d*Math.cos(b)-Math.sin(b)*off,y,d*Math.sin(b)+Math.cos(b)*off,w,h,dep,Math.PI/2-b);
        for(let Y of [3.062,3.516])bay(0,Y,3.72,3.12,.081,.14,red);
        for(let k=-4;k<=4;k++){
          bay(k*.29,3.29,3.72,.048,.41,.066,red);
          bay(k*.29,3.297,3.72,.108,.108,.081,gold);
          if(i>1){
            bay(k*.29,1.241,3.728,.132,.136,.069,blue);
            bay(k*.29,1.241,3.728,.064,.06,.083,gold);
          }
        }
        R(red,pos(1.57,4.71,i),pos(1.57,4.71,i+1),.117,.117,8);
        R(gold,pos(1.57,4.65,i),pos(1.57,4.65,i+1),.068,.068,6);
        L(blue,[pos(4.22,4.213,i),pos(4.78,4.061,i),pos(5.12,4.14,i),pos(5.27,4.29,i)],.061,7);
      }
      for(const [y,r,h,c] of [[4.81,1.58,.14,ink],[4.698,1.3,.102,blue],[4.63,1.01,.06,gold],[4.57,.865,.087,red],[4.512,.528,.045,gold],[4.42,.235,.187,ink],[5.91,.394,.162,ink],[6.05,.274,.21,gold],[6.23,.17,.243,blue]])
        D(c,0,y,0,r,h,r*.86,8);
      D(gold,0,6.48,0,.115,.321,.014,12);
      for(let i=0;i<4;i++){const [x,,z]=pos(3.14,0,i*2);
        D(red,x,2.391,z,.042,.267,.015,7);D(gold,x,2.509,z,.056,.056,.055,10)}
    });
    // The tile courses follow the same swept corners as the pagoda and bell canopy.
    function tiles52(X,Y,Z,R0,H,level){
      const detail=craft47(root,'飛簷・筒瓦與斗栱',X,Y,Z,0,(B,E,D,A,L,R,tau)=>{
        for(let i=0;i<8;i++){
          const a=i*oct,amber=0xbb8b4f,wood=0x5a261d;
          const bay=(r,y,t=0)=>polar46(0,y,0,R0*r,a+oct*t);
          for(let j=1;j<12;j++){
            const u=j/12,up=Math.pow(Math.abs(2*u-1),2.4);
            const pts=Array.from({length:7},(_,k)=>{
              const t=k/6;
              return bay((t*.93+.07)*Math.cos(oct/2)/Math.cos((u-.5)*oct),
               H*(1-t)**2.7+up*.134*R0*t**3+.038,u)
            });
            L(j%2?0x325354:0x254346,pts,.039,5);
            if(j%2===0)E(amber,...pts[6],.061,.061,.061,0,0,7);
          }
          const rho=level<0?2.88/R0:(3.46-.379*level)/R0;
          const S=level<0?a+.393:a;
          const bx=R0*rho*Math.sin(S),bz=R0*rho*Math.cos(S);
          for(let j=0;j<3;j++){
            B(j===1?0x35645d:wood,bx,-.66+j*.166,bz,.33+.211*j,.145,.323+.19*j,S);
            B(amber,bx,-.621+j*.166,bz,.35+.211*j,.019,.34+.19*j,S);
          }
          for(let j=1;j<6;j++)R(wood,bay(.61,-.208,j/6),bay(.88,.018+.24*Math.pow(Math.abs(j-3)/2,2),j/6),.056,.051,5);
        }
      });
      if(level>=0){
        // Only the pagoda receives this glaze. The bell canopy keeps its original colours.
        const a=detail.geometry.attributes.color;
        for(let j=0;j<a.count;j++){
          const r=a.getX(j),g=a.getY(j),b=a.getZ(j);
          if(r>.22)a.setXYZ(j,r*.82,g*.96,b*1.14);
          else if(r>g)a.setXYZ(j,r*.58+.015,g*.68+.011,b*.85+.012);
          else a.setXYZ(j,r*.89+.011,g*.83,b*.89);
        }
      }
    }
    for(let i=0;i<5;i++){if(due())await breath();tiles52(2,5.48+3.88*i,-9,(3.46-.379*i)*1.48+.45,i===4?2.78:1.92,i)}
    if(due())await breath();tiles52(53,11.2,-19,4.23,2.62,-1);
    craft47(root,'松月・瓦牆',-24.5,h(-24.5,66),66,0,(B,E,D,A,L,R,tau)=>{
      for(let s of [-1,1]){
        const timber=0x723126,x=s*3.35;
        B(0x666a61,x,.117,0,2.85,.43,.67);
        B(0xa59a7c,x,.379,0,2.84,.087,.71);
        for(let f of [1,-1])for(let q of [-1,1]){
          B(timber,x+q*1.223,2.149,.33*f,.129,3.511,.132);
          B(timber,x+q*.82,2.214,.35*f,.13,2.07,.126);
          B(0x52665c,x,.979*q+2.24,.354*f,1.888,.132,.267);
          for(let k=-2;k<=2;k++){
            B(timber,x+k*.279,2.25+.51*q,.356*f,.05,.546,.051,0,.55*q);
            B(timber,x+k*.279,2.25+.51*q,.356*f,.05,.546,.051,0,-.55*q);
          }
        }
        for(let k=0;k<17;k++){
          const x=s*(1.92+k*.179),y=4.203+.572*(k/16)**2;
          for(let j of [-1,1])R(0x254948,[x,y+.069,0],[x,y-.25,j*.616],.111,.095,8);
          for(let f of [1,-1])E(0xad8d59,x,y-.246,.649*f,.057,.057,.028,0,0,7);
        }
        for(let f of [1,-1])B(timber,x,3.762,.218*f,2.98,.154,.338);
      }
    });
    // Batch solid props locally so the woodwork detail does not create hundreds of draw calls.
    root.updateMatrixWorld(true);
    // 霽月琉璃塔 ／ 淡設色。朱柱、瓦、窗和鎏金保留原有的幾何與陰影。
    // All colours belong to the tower itself, never to shared bridge materials.
    const pagodaPaint=new Map([
      [verm,0x803f36,0],[bronze,0xc89a59,1],[rice46,0xffedbf,2],
      [tile46,0x293c44,3],[jade46,0x243942,3],[dark,0xd3c5a2,4],
      [white46,0xeee5ce,5],[trailStone,0x9caba9,5]
    ].map(([m,c,k])=>[m,[new T.Color(c).convertSRGBToLinear(),k]]));
    // A single filtered tile. Red is pooled ink, green is dry brush, blue is
    // the small landscape in the eight window bays. No screen-space outline pass.
    const fibres=(()=>{
      const n=128,p=new Uint8Array(n*n*4),tau=2*Math.PI;
      let seed=16563;const rnd=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
      const grid=Float32Array.from({length:n*n},rnd);
      const cloud=(x,y,N,M)=>{
        x*=N;y*=M;let a=Math.floor(x),b=Math.floor(y);
        const s=smooth(0,1,x-a),t=smooth(0,1,y-b),ix=a&(N-1),jx=(a+1)&(N-1),iy=(b&(M-1))*n,jy=((b+1)&(M-1))*n;
        return mix(mix(grid[ix+iy],grid[jx+iy],s),mix(grid[ix+jy],grid[jx+jy],s),t);
      };
      for(let i=0;i<n;i++){
        const u=i/n,drift=.02*Math.sin(u*tau)+.006*Math.sin(3*tau*u);
        const ridge=.32+.16*Math.sin((u+.15)*tau)+.058*Math.cos(3*tau*u)+.11*(cloud(u,.58,16,4)-.5);
        const fore=.15+.10*Math.sin((u-.22)*tau)+.078*cloud(u,.29,16,4);
        for(let j=0;j<n;j++){
          const v=j/n,k=(j*n+i)*4,fibre=rnd()-.5;
          const wash=.55*cloud(u,v,4,4)+.29*cloud(u,v,8,16)+.16*cloud(u,v,32,32)+.084*fibre;
          const brush=.49*cloud(u,v+drift,4,64)+.29*cloud(u,v+drift,16,128)+.22*rnd();
          const h=v+.052*(brush-.5)+.034*fibre;
          const hills=.26*smooth(0,.055,ridge-h)*smooth(-.22,.01,h-ridge)+.5*smooth(0,.042,fore-h)*smooth(-.32,0,h-fore);
          p[k]=255*clamp(wash);p[k+1]=255*clamp(brush);p[k+2]=255*clamp(hills);p[k+3]=255;
        }
      }
      const t=new T.DataTexture(p,n,n,T.RGBAFormat);
      t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
      t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;
      return t;
    })();
    function paintMaterial(side){
      const m=mat(0xffffff,{vertexColors:true,roughness:.92,side});
      // Keep the tile discoverable by the normal scene disposal path.
      m.userInk=fibres;m.extensions={derivatives:true};
      m.customProgramCacheKey=()=> 'lake-pagoda-ink-1';
      m.onBeforeCompile=s=>{
        s.uniforms.inkPaper={value:fibres};s.uniforms.inkHour=hour50;
        s.vertexShader='attribute vec3 bayInk; varying vec3 bayCoord; varying vec3 inkworld;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
          bayCoord=bayInk; inkworld=position-vec3(2.,0.,-9.);`);
        s.fragmentShader='uniform sampler2D inkPaper; uniform vec2 inkHour; varying vec3 bayCoord; varying vec3 inkworld;\n'+s.fragmentShader.replace('#include <tonemapping_fragment>',`
          vec3 P=inkworld;
          float kind=floor(bayCoord.z+.5);
          vec2 plains=vec2(P.x*.337-P.z*.245+P.y*.025,P.y*.32+P.z*.06+P.x*.045);
          vec2 UV=bayCoord.xy/255.;
          vec2 proj=kind==2.?UV*.98+.01:kind==0.?plains.yx:plains;
          vec3 tap=texture2D(inkPaper,proj).rgb;
          float pool=tap.r-.5, grain=tap.g-.5;
          float stroke=pool*1.33+grain*.84;
          float line=abs(dot(normalize(vViewPosition),normal));
          float rim=1.-smoothstep(.095,.47+fwidth(line)*.18,line+grain*.19+pool*.13);
          float dusk=inkHour.x, night=inkHour.y;
          vec3 coal=vec3(.012,.019,.022);
          vec3 wash=gl_FragColor.rgb;
          float k=clamp(.16+.84*(1.-night),0.,1.);
          float dry=smoothstep(.105,.45,grain+.5*pool);
          if(kind==2.){
            float fade=clamp(1.-1.65*length((UV-.5)*vec2(.56,1.)),.0,1.);
            float dash=smoothstep(.0,.032,min(min(UV.x,1.-UV.x),min(UV.y,1.-UV.y)));
            vec3 lamp=mix(vec3(1.,.9,.638),vec3(1.,.465,.102),clamp(.17+.35*dusk+.76*night,0.,1.));
            wash=(wash*.54+lamp*(.41+.39*dusk+.69*night)*(.68+.43*fade))*(1.+stroke*.32-tap.b*1.21)*(.45+.55*dash);
          } else {
            if(kind==1.)wash=wash*.9+vec3(.31,.185,.065)*(.8+.29*k+.18*line);
            if(kind==3.)wash=wash*.81+vec3(.022,.038,.05)*(.69+.31*k);
            if(kind==4.){
              float y=mod(P.y-2.08,3.88);
              float border=1.-smoothstep(.022,.048,min(abs(y-.43),abs(y-2.66))+.017*grain);
              wash=mix(wash,coal,border*.91);
            }
            if(kind==5.)wash*=.91-.36*(1.-smoothstep(.39,1.54,P.y));
            wash*=clamp(1.+stroke*.97,.22,1.73);
            wash+=vec3(.118,.119,.106)*dry*k;
            wash=mix(wash,coal,rim*(.81+.18*pool));
          }
          gl_FragColor.rgb=wash;
          #include <tonemapping_fragment>`);
      };
      return m;
    }

    const batches=new Map(), block=32,candidates=[];
    const baseMats=new Set([...palette46,...pathWood,elm,dark,trim,rainwood,cleat,rope,straw,trailStone,paper,baseCol,teaGreen,teaCream,warmCloth,signFace]);
    root.traverse(o=>{let g=o.geometry;if(o.isMesh&&!o.isInstancedMesh&&g?.attributes?.normal&&!o.material.transparent&&baseMats.has(o.material)&&o.parent!==boat&&!glowLanterns.includes(o)){candidates.push(o);}});
    const wpos=V(),wpn=V(),nm=new T.Matrix3();
    if(due())await breath();for(const o of candidates){
      const w=o.getWorldPosition(wpos),ink=towerParts.has(o)?pagodaPaint.get(o.material):null;
      const hash=ink?'pagoda-'+o.material.side:[o.material.id,Math.floor(w.x/block),Math.floor(w.z/block)].join(':');
      let b=batches.get(hash);if(!b){b={m:o.material,pos:[],norm:[],ind:[],objects:[]};batches.set(hash,b);}
      const g=o.geometry,P=g.attributes.position,N=g.attributes.normal,offset=b.pos.length/3;nm.getNormalMatrix(o.matrixWorld);
      for(let i=0;i<P.count;i++){wpos.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);wpn.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();b.pos.push(wpos.x,wpos.y,wpos.z);b.norm.push(wpn.x,wpn.y,wpn.z);}
      if(ink){
        if(!b.tone){b.tone=[];b.bay=[];b.m=paintMaterial(o.material.side)}
        const [swatch,type]=ink;
        const win=type===2,doorUV=g.attributes.uv;
        const jitter=.96+.08*field(o.position.x*18,o.position.y*13+o.position.z,369);
        for(let i=0;i<P.count;i++){
          const l=3*(offset+i),x=b.pos[l]-2,y=b.pos[l+1],z=b.pos[l+2]+9;
          const pigment=jitter*(.966+.034*Math.sin(.94*y+.46*x-.34*z));
          b.tone.push(swatch.r*pigment,swatch.g*pigment,swatch.b*pigment);
          // type and in-plane paper coordinates, normalized bytes
          b.bay.push(win?Math.round(doorUV.getX(i)*255):0,win?Math.round(doorUV.getY(i)*255):0,type);
        }
      }
      const k=g.index??null;for(let i=0;i<(k?k.count:P.count);i++)b.ind.push(offset+(k?k.getX(i):i));
      b.objects.push(o);
    }
    if(due())await breath();for(const b of batches.values()){
      if(b.objects.length<2)continue;
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.norm,3));g.setIndex(b.ind);
      for(const o of b.objects){o.parent.remove(o);o.geometry.dispose();}
      if(b.tone){
        g.setAttribute('color',new T.Uint16BufferAttribute(b.tone.map(v=>Math.round(v*65535)),3,true));
        g.setAttribute('bayInk',new T.Uint8BufferAttribute(b.bay,3,false));
      }
      const joined=mesh(g,b.m);
      if(b.tone)joined.name='霽月・煙墨';
    }
// Static reliefs and timber work share one indexed draw per site.
 function craft47(parent,name,x,y,z,bearing,artist){
   const P=[],C=[],I=[],N=[],V=(...a)=>new T.Vector3(...a),tau=2*Math.PI;
   function bake(geo,pos,c,rot){
     geo.rotateZ(rot[2]||0);geo.rotateX(rot[0]||0);geo.rotateY(rot[1]||0);
     const {position:p,normal:n}=geo.attributes,a=P.length/3,k=new T.Color(c).convertSRGBToLinear();
     for(let i=0;i<p.count;i++){
       let X=pos[0]+p.getX(i),Y=pos[1]+p.getY(i),Z=pos[2]+p.getZ(i);
       let f=(.91+.062*Math.sin(3.6*Y+2*X+Z)+.025*Math.cos(9*Y-Z))*(.93+.12*n.getY(i));
       P.push(X,Y,Z);N.push(n.getX(i),n.getY(i),n.getZ(i));C.push(k.r*f,k.g*f,k.b*f);
     }
     for(let i=0;i<(geo.index?.count||p.count);i++)I.push(a+(geo.index?geo.index.getX(i):i));
     geo.dispose();
   }
   const B=(c,x,y,z,w,h,d,ry=0,rz=0,rx=0)=>bake(new T.BoxGeometry(w,h,d),[x,y,z],c,[rx,ry,rz]),
     E=(c,x,y,z,w,h,d,rz=0,ry=0,n=12)=>bake(new T.SphereGeometry(1,n,Math.max(4,n>>1)).scale(w,h,d),[x,y,z],c,[0,ry,rz]),
     D=(c,x,y,z,r,h,top=r,n=16,rz=0)=>bake(new T.CylinderGeometry(top,r,h,n),[x,y,z],c,[0,0,rz]),
     A=(c,x,y,z,r,s,rx=0,ry=0)=>bake(new T.TorusGeometry(r,s,6,32),[x,y,z],c,[rx,ry,0]),
     L=(c,pts,r,n=6)=>bake(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>V(...v))),Math.max(3,pts.length*2),r,n),[0,0,0],c,[]),
     rod=(c,a,b,r,t=r,n=7)=>{let p=V(...a),q=V(...b),v=q.clone().sub(p),o=new T.CylinderGeometry(t,r,v.length(),n);o.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize())));bake(o,q.lerp(p,.5).toArray(),c,[])};
   artist(B,E,D,A,L,rod,tau,bake);
   const geo=new T.BufferGeometry();
   for(const [key,buf] of [['position',P],['normal',N],['color',C]])geo.setAttribute(key,new T.Float32BufferAttribute(buf,3));
   geo.setIndex(I);geo.computeBoundingSphere();
   const obj=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.82}));
   if(/苔石|分泉|淺水|依崖|洞府|崖石/.test(name))ink50(obj.material);
   obj.name=name;obj.rotation.y=bearing;obj.position.set(x,y,z);obj.castShadow=parent!==boat&&!/飛簷|茶亭・藻井/.test(name);obj.receiveShadow=true;parent.add(obj);
   if(parent!==boat&&name!=='聽經廊'&&name!=='松壑・分泉')fineLayer.push(obj);
   return obj;
 }
    // Five independent courts, each reached from the ground.
    const ink47=0x264344,iv47=0xe7dab9,wood47=0x824026,br47=0xe3af55,rock47=0x70827a;
    // Bending culms with alternating branch whorls and lanceolate blades
    function brush48(k){
      const p=[],c=[],ix=[],col=(n)=>new T.Color(n).convertSRGBToLinear(),green=col([0x547854,0x5f8159,0x6e9161,0x365e50,0x95a463][k]),pale=col(0xa9ae76);
      function point(v,C,s){p.push(...v);c.push(C.r*s,C.g*s,C.b*s)}
      function stem(a,b,r,q,n,color){
        let d=b.clone().sub(a).normalize(),u=d.clone().cross(V(0,0,1)).normalize(),w=d.clone().cross(u),o=p.length/3;
        for(let j=0;j<2;j++)for(let i=0;i<n;i++){
          let th=i*6.283185/n,R=j?q:r;
          point((j?b:a).clone().addScaledVector(u,R*Math.cos(th)).addScaledVector(w,R*Math.sin(th)).toArray(),color,.84+.19*Math.sin(th)+.07*j);
          let A=o+i,B=o+(i+1)%n;if(j)ix.push(A,B,B+n,A,B+n,A+n)
        }
      }
      function tip(t){return V((.15+.21*k)*t*t+.12*Math.sin(t*4+k)*t,t*10,.39*t*t*Math.sin(k*4));}
      const leafColor=[0x183d35,0x3f6144,0x678751,0x7e9857].map(col);
      for(let i=0;i<19;i++){
        let t=i/19,T=(i+1)/19,a=tip(t),b=tip(T),w=.091*(1.-.79*t);
        stem(a,b,w,w*.946,9,green);
        stem(a,tip(t+.0025),w*1.08,w*1.10,9,pale);
        stem(tip(t+.0025),tip(t+.0041),w*1.10,w*.98,9,leafColor[0]);
        if(i<8+k%4||i%4===1)continue;
        const forks50=i>13&&i%2===0?2:1;
        for(let j=0;j<forks50;j++){
          let angle=i*2.4+k+j*1.87,dir=V(Math.cos(angle),0,Math.sin(angle)),L=(.81+.53*Math.sin(k+i*1.8)*.51)*(1.-.67*t*t),pt=a;
          for(let z=1;z<=3;z++){
            let next=a.clone().addScaledVector(dir,L*.53*z);next.y+=L*(.692*z-.151*z*z);
            stem(pt,next,.024/z,.016/z,4,green);
            for(let h=0;h<(z===1?2:5);h++){
              let x=next.clone().lerp(pt,.173*h),phi=angle+.86*Math.sin(4*h+z+k)*1.58,base=p.length/3;
              let f=V(Math.cos(phi),0,Math.sin(phi)),up=V(.086*Math.sin(phi),.048,-.086*Math.cos(phi)),len=.434+.114*Math.sin(i*4+h+z),C=leafColor[(k+h+z)%4];
              f.y=.45*Math.sin(i*h+z)+.14;
              point(x.toArray(),C,.68);
              for(let g=0;g<2;g++){
                let q=(g?.68:.28),v=x.clone().addScaledVector(f,len*q);v.y+=len*q*(.42-.94*q);
                for(let s of [-1,1])point(v.clone().addScaledVector(up,s*len*(g?.65:1)).toArray(),C,1+.17*s)
              }
              let v=x.clone().addScaledVector(f,len);v.y-=len*.62;point(v.toArray(),C,1.25);
              ix.push(base,base+1,base+2,base+1,base+3,base+2,base+2,base+3,base+4,base+3,base+5,base+4)
            }pt=next;
          }
        }
      }
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.setIndex(ix);geo.computeVertexNormals();return geo;
    }

    const thicket48=[[],[],[],[],[]];
    let state48=6978;const dice48=()=>((state48=Math.imul(1664525,state48)+1013904223>>>0)/4294967296);
    const trunks48=[];
    for(let i=0;i<419;i++){
      let x=46+49*dice48(),z=glade48(x)+22*dice48()-11;
      if(x<53&&z<9||Math.abs(z-glade48(x))<1.85||pathInfo(x,z)[0]<2.58||field(x*.12,z*.112,911)<.29)continue;
      for(let j=0;j<3;j++){
        let X=x+dice48()-.5,Z=z+dice48()-.5;
        if(X>94.4||grade(X,Z)>.73||surface(X,Z)>9||
          Math.abs(Z-glade48(X))<1.94+.42*field(X,Z,721)+.49*Math.abs(glade48(X+.5)-glade48(X-.5)))continue;
        if(trunks48.some(([a,b])=>Math.hypot(a-X,b-Z)<.45)||Math.abs(Z-glade48(X))<1.65)continue;
        trunks48.push([X,Z]);thicket48[i%5].push([X,surface(X,Z)-.29,Z,.76+.59*dice48(),6.28*dice48()]);
      }
    }
    // Keep the dark margins of the two bends planted without narrowing the stones.
    for(let j=0;j<170;j++){
      const x=58+field(j,83,35)*33,z=glade48(x)+(j%2?1:-1)*(2.86+2.9*field(j,55,7));
      if(grade(x,z)>.54||surface(x,z)>7.3||trunks48.some(([a,b])=>Math.hypot(a-x,b-z)<.65))continue;
      trunks48.push([x,z]);thicket48[j%5].push([x,surface(x,z)-.24,z,.82+field(j,41,8)*.38,j*2.392]);
    }
    for(let [i,grove] of thicket48.entries()){
      const model=brush48(i);
      const blocks=new Map();
      for(const p of grove){
        const id=Math.floor((p[2]+4)/14.9)*5+Math.floor((p[0]-44)/12);
        if(!blocks.has(id))blocks.set(id,[]);
        blocks.get(id).push(p);
      }
      for(const list of blocks.values()){
      const o=new T.InstancedMesh(model.clone(),firMaterial,list.length);o.name='聽竹・墨篁';root.add(o);
      o.castShadow=i%3===0;o.receiveShadow=true;
      list.forEach(([x,y,z,k,rot],j)=>set(o,j,x,y,z,k,k,k,rot));
      fineLayer.push(o);
      }
    }
    /* 慈雲石佛：主委 12/26 16:23 給的這一尊（本來 1 公尺高，放大成跟以前一樣高） */
    ci48.traverse(o=>{if(o.isMesh){const m=o.material=o.material.clone();m.emissive.set('#ffffff');m.emissiveMap=m.map;m.emissiveIntensity=.10;if(m.map)m.map.anisotropy=4}});
    ci48.scale.setScalar(8.11);ci48.position.set(-47,6.05,58);ci48.rotation.y=Math.PI*.5;root.add(ci48);
    // bake consumes and copies each rock immediately. Reuse the input sphere,
    // restoring the exact Float32 vertex positions before recomputing normals.
    const cragScratch=new T.SphereGeometry(1,26,18),cragOrigin=cragScratch.attributes.position.array.slice();
    function crag48(bake,x,y,z,w,h,d,i){
      const geo=cragScratch,v=geo.attributes.position;
      v.array.set(cragOrigin);
      for(let j=0;j<v.count;j++){
        let a=v.getX(j),b=v.getY(j),c=v.getZ(j);
        const warp=1+.162*Math.sin(4*a+3*b+i)*Math.cos(5*c+1.23*i)+.058*Math.sin(11*a+7*c+2*b);
        v.setXYZ(j,w*(a*warp+.15*b),h*(.84*b+.16*Math.sign(b)*Math.sqrt(Math.abs(b))+.039*Math.cos(a*8+b)),c*d*warp);
      }
      geo.computeVertexNormals();bake(geo,[x,y,z],[0x45504c,0x59635f,0x646963,0x404e4f][i%4],[0,.75*i,.11*Math.sin(i)]);
    }
    if(due())await breath();craft47(root,'慈雲・依崖',0,0,0,0,(B,E,D,A,L,R,tau,bake)=>{
      for(let i=0;i<17;i++){
        const z=47+i*1.32,x=-53+Math.abs(z-58)*.463+1.22*Math.sin(i*4.6);
        crag48(bake,x,7,z,2.54,5+4.41*Math.cos(i*.86)**2+2*dice48(),3.17,i)
      }
      for(let i=0;i<30;i++){
        const x=-49+dice48()*7,z=58+Math.sign(i-15.1)*(4+dice48()*4);
        crag48(bake,x,surface(x,z),z,.61+dice48(),.45+dice48(),1.,i)
      }
    });
    elderPine(-46,50.2,.85,-.46);elderPine(-46,65.6,.78,1.36);
    if(due())await breath();craft47(root,'松汀・淺水',0,0,0,0,(B,E,D,A,L,R,tau,bake)=>{
      for(let i=0;i<79;i++){
        let x=14+dice48()*20,z=32+.23*(23-x)+dice48()*4+1.1*Math.sin(x*.64);
        const k=(.24+.81*dice48())*(i%9===0?1.51:.57),y=surface(x,z);
        crag48(bake,x,y,z,k,k*.66,k*.81,i)
      }
      for(let x=50.89,i=0;x<lipX-.21;i++){
        const z=glade48(x)+.079*Math.sin(2.1*i),y=surface(x,z);
        crag48(bake,x,y-.127,z,.552+.083*dice48(),.207,.54+.224*dice48(),i);
        x+=(.747+.129*dice48())/Math.hypot(1,glade48(x+.5)-glade48(x-.5));
      }
    });
    craft47(root,'幽徑・崖石',0,0,0,0,(B,E,D,A,L,R,tau,bake)=>{
      for(const [a,b,k] of [[69.3,16.21,1.12],[72.1,17.95,.91],[81.7,14.5,.76],[85.4,14.02,1.03]]){
        for(let j=0;j<6;j++){
          const x=a+Math.sin(j*2.4)*1.89,z=b+Math.cos(j*2.4)*1.53;
          if(Math.abs(z-glade48(x))<3.7||grade(x,z)>.74||surface(x,z)>8)continue;
          crag48(bake,x,surface(x,z)-.43,z,1.54*k,(2.51+1.61*Math.sin(j*4))*k,1.52*k,j);
        }
      }
    });
    elderPine(20.2,35.8,.9,.4);
    if(due())await breath();craft47(root,'松壑・分泉',0,0,0,0,(B,E,D,A,L,R,tau,bake)=>{
      for(let i=0;i<34;i++){
        let x=2+dice48()*18,z=64.3+dice48()*3.3;
        crag48(bake,x,4,z,1.96,2.25+3.76*dice48(),1.72,i)
      }
      for(let i=0;i<42;i++){
        let a=i*2.4,x=11+4.11*Math.sin(a),z=59.8+3.41*Math.cos(a);
        if(z>61.61&&Math.abs(x-11)<1.6)continue;
        const k=.37+dice48()*.69;crag48(bake,x,4.06,z,k,.21+k*(z>60?.84:.29),k*.79,i)
      }
      for(const [x,y,z,w,H,d] of [[10.17,5.03,64.1,1.83,3.46,1.38],[11.84,4.8,64.01,.89,2.97,1.03],[8.4,4.3,62.83,1.138,2.174,1.1],[12.97,4.4,62.85,1.07,1.43,1.185],[10.83,4.51,62.57,1.19,.71,1.13],[11.36,5.37,62.97,.53,1.42,.79]])crag48(bake,x,y,z,w,H,d,Math.floor(3*y));
      for(let j=0;j<67;j++){
        const t=j*2.4,r=2.54+field(t,3)*.989,x=11+1.062*r*Math.cos(t),z=59.78+.901*r*Math.sin(t),y=surface(x,z);
        if(y<4.172)crag48(bake,x,y,z,.15+.18*field(x,z),.073+.087*field(z,x),.166,j);
      }
    });
    if(due())await breath();craft47(root,'竹徑・苔石',0,0,0,0,(B,E,D,A,L,R,tau,bake)=>{
      for(let i=0;i<125;i++){
        let x=51+dice48()*42,z=glade48(x)+(i%2?1:-1)*(1.84+4.3*dice48()),y=surface(x,z),k=.172+.57*dice48();
        if(grade(x,z)>.63||y>9)continue;
        crag48(bake,x,y-.12,z,k,k*.86,k*.77,i);
        E(0x567036,x,y+k*.54-.113,z,k*.71,k*.338,k*.68,0,i,9)
      }
    });
    const pondRT=new T.WebGLRenderTarget(304,224,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,stencilBuffer:false});
    const pondMatrix=new T.Matrix4(),pondReady={value:0},poolEye=V(),poolLook=new T.Quaternion();
    const pondBoxCenter=V(11,4.239,59.78),pondBox=new T.Box3(V(6.48,4.23,55.85),V(15.52,4.26,63.74));let poolT=-1,poolAspect=0;
    const poolMaterial=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:fallTime,mirror:{value:pondRT.texture},matrixP:{value:pondMatrix},ready:pondReady},
      vertexShader:`varying vec3 pt;void main(){pt=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform float t,ready;uniform mat4 matrixP;uniform sampler2D mirror;varying vec3 pt;
       void main(){
         vec2 p=pt.xz-vec2(11.,59.78);
         float r=length(p/vec2(4.34,3.73));
         float a=length((p-vec2(-.32,.23))*vec2(.83,1.)),b=length(p-vec2(.98,.62));
         float bend=sin(p.x*2.7+t*.56+p.y)*.49+sin(p.y*4.1-t*.82)*.34;
         float shell=sin(a*16.-t*4.8+.46*bend)*exp(-a*.86)+.53*sin(b*21.-t*4.7+bend)*exp(-b*.87);
         vec2 d=vec2(sin(3.21*p.y+t*.81+bend),cos(3.2*p.x-bend-t*.55))*.041;
         d+=p/max(a,.32)*(.145*shell)+.022*bend;
         vec3 eye=normalize(cameraPosition-pt),n=normalize(vec3(d.x,1.,d.y));
         vec4 q=matrixP*vec4(pt,1.);
         vec2 uv=q.xy/max(.001,q.w)+.226*d;
         vec3 sky=mix(vec3(.48,.63,.62),texture2D(mirror,clamp(uv,.002,.998)).rgb,ready);
         float apron=smoothstep(.64,1.,r+.018*bend);
         vec3 base=mix(vec3(.012,.117,.132),vec3(.132,.435,.31),.19+.56*apron+.074*bend);
         float fres=.41+.46*pow(1.-max(0.,dot(eye,n)),2.);
         vec3 c=mix(base,sky*vec3(.84,1.,.97),fres*(1.-apron*.52));
         float glitter=pow(max(0.,dot(reflect(-eye,n),normalize(vec3(.11,.37,.92)))),95.);
         c+=vec3(.97,.84,.626)*glitter*.42+.12*max(shell,0.);
         float foam=1.-smoothstep(.12,1.,min(length((p-vec2(-.38,.27))*vec2(.72,1.65)),b*1.69)+.16*bend+.19*shell);
         c=mix(c,vec3(.82,.95,.91),.84*foam);
         gl_FragColor=vec4(c,.946-.62*apron);
         #include <encodings_fragment>
       }`});
    const pool=mesh(new T.CircleGeometry(1,92).rotateX(-Math.PI*.5).scale(4.34,1,3.73).translate(11,4.239,59.78),poolMaterial);
    pool.name='分泉映松';pool.renderOrder=3;fineLayer.push(pool);
    poolMaterial.addEventListener('dispose',()=>pondRT.dispose());
    const cascades=[
      [[10.19,8.53,64.73,.47],[10.03,8.61,63.55,.62],[10.16,8.32,62.89,.66],[10.34,7.44,62.14,.58],[10.38,5.96,61.03,.55],[10.49,4.14,60.02,.81]],
      [[11.52,7.82,64.65,.23],[11.94,7.94,63.12,.37],[12.03,7.51,62.43,.33],[12.04,6.17,61.6,.308],[11.96,4.12,60.39,.45]],
      [[9.48,8.43,64.15,.19],[9.31,8.15,63.1,.177],[9.29,7.62,62.4,.12],[9.38,6.34,61.39,.092],[9.38,4.08,60.72,.134]]
    ];
    for(let j=0;j<3;j++){
      const pts=cascades[j],path=new T.CatmullRomCurve3(pts.map(([a,b,c])=>V(a,b,c)));
      ribbon50(56,24,(u,v)=>{
        const pos=path.getPoint(v),s=v*(pts.length-1),k=Math.min(Math.floor(s),pts.length-2),w=mix(pts[k][3],pts[k+1][3],s-k);
        return [pos.x+(2*u-1)*w,pos.y+.026*Math.cos(u*18+v*4),pos.z+.081*Math.sin(12*u+j+.65*v)+.071*Math.cos(4*u)];
      },j);
    }
    spray50(10.48,4.23,60.03,1.04,.73);spray50(12,4.22,60.38,.53,.57);
    for(let j=0;j<19;j++)dice48();
    elderPine(17,61,.92,-.23);elderPine(4.6,60,.88,.4);

    // Directional studio-like strips are the broken skylight and eave in the metal.
    // Analytic reflection avoids a per-frame cube capture for seven small drums.
    function gilt52(m){
      m.onBeforeCompile=sh=>{
        sh.uniforms.dy52=hour50;
        sh.vertexShader='varying vec3 alloy52;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n alloy52=position;');
        sh.fragmentShader='varying vec3 alloy52;uniform vec2 dy52;\n'+sh.fragmentShader.replace('#include <tonemapping_fragment>',`
          vec3 eye52=normalize(vViewPosition);
          vec3 r52=inverseTransformDirection(reflect(-eye52,normal),viewMatrix);
          float y52=r52.y+.17*r52.z-.09*r52.x;
          float s52=clamp(1.-roughnessFactor,.08,1.);
          float stripe52=dot(r52,vec3(.42,.27,.85));
          float burn52=exp(-abs(stripe52-.22)*(6.+12.*s52));
          float arc52=exp(-abs(y52-.27)*(5.+11.*s52));
          float glint52=pow(max(0.,dot(r52,normalize(vec3(-.77,.26,.41)))),32.);
          float grain52=fract(52.982*fract(dot(floor(alloy52.xy*979.+alloy52.z*29.),vec2(.06711,.00584))));
          float hair52=.044*(grain52-.5)+.018*sin(alloy52.y*371.);
          vec3 sky52=mix(vec3(.63,.73,.86),vec3(1.,.721,.478),dy52.x);
          sky52=mix(sky52,vec3(.35,.52,.86),dy52.y);
          vec3 env52=vec3(.104,.082,.061)+sky52*(.43*smoothstep(-.13,.41,y52)+arc52*.65)+vec3(.58,.41,.22)*exp(-4.*abs(y52+.46));
          env52+=vec3(1.,.91,.72)*(1.37*burn52+2.26*glint52);
          float rim52=pow(1.-max(0.,dot(normal,eye52)),3.);
          vec3 tint52=mix(diffuseColor.rgb,vec3(1.,.85,.57),.32*rim52);
          gl_FragColor.rgb=gl_FragColor.rgb*.56+tint52*(env52+hair52)*metalnessFactor*(.49+.9*s52);
          #include <tonemapping_fragment>`);
      };
    }
    for(const m of [bronze]){m.metalness=.78;m.roughness=.335;gilt52(m)}
    const rolls=[],rotors=Array.from({length:7},(_,i)=>({phase:.052*Math.sin((i-3)*3.96),v:0}));scene.userData.rotors=rotors; // 任務轉經輪用
    dh52.scene.updateMatrixWorld(true);
    dh52.scene.traverse(q=>{
      if(!q.isMesh)return;
      const m=q.material;
      gilt52(m);
      const geo=q.geometry.clone().applyMatrix4(q.matrixWorld);
      const stack=new T.InstancedMesh(geo,m,7);
      stack.name='聽經廊・'+q.name;stack.castShadow=m.name==='Burnished bronze';stack.receiveShadow=true;
      for(let i=-3;i<=3;i++)set(stack,i+3,74,12.581,-41+i*1.238,1,1,1,-Math.PI/2+.052*Math.sin(i*3.96));
      rolls.push(stack);root.add(stack);
    });
    if(due())await breath();craft47(root,'聽經廊',74,11,-41,-Math.PI/2,(B,E,D,A,L,R,tau,bake)=>{
      const cedar=0x6d3120,black=0x362820,tile=0x345350,gold=0xc39958,jade=0x24635d;
      // Grey granite terrace with a shallow double step and narrow mortar joints.
      B(0x535952,0,-.12,0,10.8,.434,2.91);
      B(0x7a7b6b,0,.131,0,10.59,.111,2.73);
      for(let j=-6;j<=6;j++)B(j%3===0?0x999483:0x918b78,j*.799,.222,0,.789,.085,2.52);
      for(let z of [-1,1]){
        B(0x7e8075,0,.014,z*1.556,10.98,.156,.284);
        B(0x9c9784,0,.149,z*1.364,10.66,.083,.153);
      }
      for(let x of [-4.61,-1.857,1.857,4.61]){
        const behind=Math.abs(x)<2?-.739:0;
        for(let [r,y,h,col,t] of [[.295,.341,.154,0x575957,.29],[.246,.453,.104,0x999782,.214],[.212,.55,.103,0x7c7764,.182],[.135,1.82,2.56,cedar,.129],[.152,.64,.057,gold,.152],[.146,2.57,.083,gold,.145],[.181,2.667,.113,black,.21]])D(col,x,y,behind,r,h,t,24);
        for(let k=0;k<3;k++){
          const y=2.782+.146*k;
          B(k===1?jade:cedar,x,y,behind*.51,.49+.269*k,.139,.456+.31*k);
          B(gold,x,y+.047,behind*.51,.501+.27*k,.021,.475+.31*k);
        }
        for(let a of [-1,1]){
          R(cedar,[x,2.53,behind],[x,3.134,a*1.03],.066,.1,8);
          B(jade,x,3.14,a*1.047,.231,.211,.27);
          D(gold,x,2.986,a*1.047,.05,.093,.137);
        }
      }
      for(let z of [-1,1]){
        B(black,0,3.147,z*.53,10.62,.211,.15);
        B(cedar,0,3.316,z*.742,10.98,.169,.34);
        B(jade,0,3.043,z*.472,9.8,.085,.192);
        B(gold,0,3.275,z*.922,10.94,.028,.029);
        for(let i=-21;i<=21;i++){
          B(cedar,i*.24,3.028,z*.602,.085,.186,.125);
          D(gold,i*.24,3.139,z*.625,.038,.132,.038,8,Math.PI/2);
        }
      }
      for(let i=-3;i<=3;i++){
        const x=i*1.238;
        D(black,x,1.59,0,.066,2.96);D(rock47,x,.37,0,.22,.25,.17);
        for(let j of [-1,1]){
          D(cedar,x,1.581+j*.976,0,.164,.203,.15);
          D(jade,x,1.581+j*.868,0,.141,.056,.143);
          D(gold,x,1.581+j*.82,0,.123,.048,.121);
        }
      }
      B(cedar,0,2.861,0,9.58,.29,.395);
      for(let j of [-1,1])B(gold,0,2.752,j*.201,9.58,.031,.021);
      // Swept roof with exposed rafters and overlapping tiles.
      const arc=(x,u)=>3.46+.907*(1-u)**2+.62*(x/5.42)**6*(.61+.39*u);
      for(let z of [-1,1]){
        for(let i=-27;i<=27;i++){
          const x=.2*i;
          const points=Array.from({length:8},(_,j)=>[x,arc(x,j/7),1.94*z*j/7]);
          L(i%3?tile:0x3e615a,points,.113,8);
          L(0x203e40,points.map(([x,y,z])=>[x+.093,y-.062,z]),.077,6);
          const y=arc(x,1);
          E(0x547267,x,y,z*1.97,.093,.094,.056,0,0,10);
          E(0xae965b,x,y,z*2.022,.035,.034,.009,0,0,8);
          if(!(i%2))R(cedar,[x,3.22,.73*z],[x,y-.19,1.83*z],.102,.081,8);
        }
        for(let j=0;j<2;j++)L(j?gold:cedar,Array.from({length:23},(_,i)=>{let x=(i-11)*.493;return [x,arc(x,1)-.179-j*.087,1.82*z]}),j?.031:.105,8);
        for(let X of [-5.39,5.39]){
          L(jade,Array.from({length:12},(_,i)=>[X,arc(X,i/11)+.063,z*1.93*i/11]),.139,9);
          const Y=arc(X,1);
          R(br47,[X,Y-.16,1.81*z],[X,Y-.57,1.81*z],.013,.012);
          D(br47,X,Y-.67,1.81*z,.114,.205,.049);D(0x9c3424,X,Y-.918,1.81*z,.044,.26,.024);
        }
      }
      for(const j of [-1,1]){
        for(let i=-10;i<=10;i++){
          const u=Math.abs(i)*.076,h=arc(5.28,u)-3.39;
          B(i%2?cedar:0x844632,j*5.272,3.34+h*.5,i*.148,.114,h,.143);
        }
        L(jade,[[j*4.65,4.59,0],[j*5.21,4.79,0],[j*5.48,5.11,0],[j*5.39,5.26,0],[j*5.24,5.22,0]],.105,9)
      }
      L(0x254547,Array.from({length:21},(_,i)=>[(i-10)*.541,arc((i-10)*.541,0)+.117,0]),.159,10);
    });
    craft47(boat,'烏篷・孤燈',0,0,-.33,0,(B,E,D,A,L,R,tau)=>{
      for(let i=0;i<29;i++){
        let a=i*Math.PI/28;B(i%3?0x244148:0x38545a,.806*Math.cos(a),.35+.847*Math.sin(a),0,.106,.059,1.921,0,a+Math.PI/2);
      }
      for(let z of [-.94,0,.94]){
        L(wood47,Array.from({length:15},(_,k)=>[.84*Math.cos(k*Math.PI/14),.35+.887*Math.sin(k*Math.PI/14),z]),.038);
      }
      R(wood47,[-.27,.35,1.88],[-.27,1.45,1.88],.031);
      E(0xffad4b,-.27,1.11,1.88,.181,.22,.181);
      D(wood47,-.27,1.34,1.88,.216,.077,.11);
    });

    // 棲霞洞府. A traversable rock vault with a separate envelope, never a backdrop.
        // Dark banks and shelves at the mountain cascade.
    if(due())await breath();craft47(root,'飛霧崖石',0,0,0,0,(B,E,D,A,L,R,tau,bake)=>{
      for(let i=0;i<43;i++){
        const z=-80+i*.549,s=i%2?1:-1;
        const x=-27+.17*(-70-z)+Math.sin((z+70)*.62)*1.12+s*(2.28+.76*field(i,17));
        const y=surface(x,z),r=.86+.54*field(z,2.3);
        crag48(bake,x,y-.72,z,r,r*1.71+.72,r*1.22,i);
      }
    });
    const cave50=new T.Group();
    cave50.rotation.y=Math.PI/2;cave50.position.set(lipX-42,0,lipZ+54);cave50.name='棲霞洞府';root.add(cave50);
    const stones50=0x424f50,bronze50=0xb88d47,wood50=0x482f26;

    // One continuous rock surface: cliff perimeter -> uneven throat -> chamber.
    if(due())await breath();{
      const p=[],ix=[],c=[],rings=[];
      const vert=(x,y,z,t)=>{
        const id=p.length/3;p.push(x,y,z);
        c.push(.126*t,.169*t,.163*t);return id;
      };
      for(let j=0;j<=52;j++){
        const d=j*.38,z=42+d,w=span50(z),ring=[];
        for(let i=0;i<=36;i++){
          const a=i*Math.PI/36,q=field(i*.18,j*.138,421),b=field(i*.35,j*.47,456);
          const r=w+.417*q+.25*b;
          const h=4.56+(w-2)*.915+1.03*q+.42*b;
          const X=54+r*Math.cos(a),Y=4.49+h*Math.sin(a)**.74;
          const Z=z+.19*b+.021;
          const t=.14+.32*q+.14*b+.33*smooth(46,54,z);
          ring.push(vert(X,Y,Z,t));
          if(j&&i){const k=ring[i];ix.push(k-38,k-1,k,k-38,k,k-37)}
        }
        rings.push(ring);
      }
      const rim=[],lipIdx=[],seamFaces=[];
      for(let k=0;k<10;k++){
        const id=(115+Math.max(0,Math.min(7,k-1)))*194+(k===0||k===9?168:169);
        lipIdx.push(id);rim.push(vert(54+lipZ-pp.getZ(id),pp.getY(id),42+pp.getX(id)-lipX,1.36));
      }
      const outer=[];
      for(let i=0;i<=36;i++){
        const j=Math.min(8,i>>2),a=rim[j]*3,b=rim[j+1]*3;
        const pos=k=>mix(p[a+k],p[b+k],i/4-j);
        const f=field(i*.31,2,75);
        const V0=rings[0][i]*3;
        const mid=vert(mix(p[V0],pos(0),.54),mix(p[V0+1],Math.min(pos(1),11.3+f*.64),.47),41.82-f*.47,.78+.58*f);
        outer.push(mid);
        if(i){
          ix.push(outer[i-1],mid,rings[0][i],outer[i-1],rings[0][i],rings[0][i-1]);
          const m=(i-1)>>2;
          seamFaces.push(rim.length+i-1,rim.length+i,m);
          if(i%4===0)seamFaces.push(rim.length+i,m+1,m);
        }
      }
      // Keep the completed terrain buffers immutable. The arch spans ten
      // existing rim samples and 37 tunnel vertices. Using its own indices
      // prevents a missing cave UV from invalidating the entire ground draw.
      const seamP=[],seamC=[],seamUV=[];
      function edgeVertex(x,y,z,r,g,b){
        seamP.push(x,y,z);seamC.push(r,g,b);
        seamUV.push((x+.23*z)/13,(z-.23*x)/13);
      }
      const tint=g.attributes.color;
      for(const k of lipIdx){
        edgeVertex(pp.getX(k),pp.getY(k),pp.getZ(k),tint.getX(k),tint.getY(k),tint.getZ(k));
      }
      for(const j of outer){
        edgeVertex(lipX+p[j*3+2]-42,p[j*3+1],lipZ+54-p[j*3],.077,.112,.099);
      }
      const seam=new T.BufferGeometry();
      seam.setAttribute('position',new T.Float32BufferAttribute(seamP,3));
      seam.setAttribute('color',new T.Float32BufferAttribute(seamC,3));
      seam.setAttribute('uv',new T.Float32BufferAttribute(seamUV,2));
      seam.setIndex(seamFaces);seam.computeVertexNormals();
      const landN=g.attributes.normal;
      lipIdx.forEach((k,i)=>seam.attributes.normal.setXYZ(i,landN.getX(k),landN.getY(k),landN.getZ(k)));
      mesh(seam,earth).name='棲霞洞口・銜接山壁';
      const cap=vert(54,6.4,61.91,.29),end=rings.at(-1);
      for(let i=1;i<37;i++)ix.push(cap,end[i-1],end[i]);
      const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(p,3));geom.setAttribute('color',new T.Float32BufferAttribute(c,3));geom.setIndex(ix);geom.computeVertexNormals();
      const m=mat(0xffffff,{vertexColors:true,side:T.DoubleSide,roughness:.98});
      m.emissive.setRGB(.011,.018,.022);
      // Veins follow the folds of the stone. Lamp pools are fixed in chamber space.
      m.onBeforeCompile=shader=>{
        shader.vertexShader='varying vec3 cliff51;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncliff51=position-vec3(54.,5.2,42.);');
        shader.fragmentShader=`varying vec3 cliff51;
          float rand51(vec2 p){
            vec3 a=fract(p.xyx*vec3(.137,.161,.193));
            a+=dot(a,a.yzx+25.31);
            return fract((a.x+a.y)*a.z);
          }
          float wash51(vec2 p){
            vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
            return mix(mix(rand51(i),rand51(i+vec2(1.,0.)),f.x),
                       mix(rand51(i+vec2(0.,1.)),rand51(i+vec2(1.)),f.x),f.y);
          }
        `+shader.fragmentShader.replace('#include <tonemapping_fragment>',`
          vec3 v51=cliff51;
          vec2 a51=vec2(v51.z+.68*v51.x+.16*v51.y,v51.y+.46*v51.x-.22*v51.z);
          float fold51=wash51(a51*.54);
          a51+=vec2(.78,.39)*fold51;
          float grit51=wash51(a51*vec2(2.1,1.3));
          float stain51=.45*fold51+.4*grit51+.15*wash51(6.7*a51);
          float seam51=smoothstep(.014,.053,abs(stain51-.321));
          gl_FragColor.rgb*= (.54+.87*stain51)*(.89+.11*seam51)*(.52+.48*smoothstep(0.,1.64,v51.y));
          vec2 dl51=abs(v51.xy)-vec2(1.86,1.19);
          float l51=min(abs(v51.z-2.45),abs(v51.z-6.3));
          float far51=min(abs(v51.z-10.56),abs(v51.z-14.62));
          vec2 end51=dl51-vec2(1.96,0.);
          float pool51=1./(1.+min(l51*l51+dot(dl51,dl51),far51*far51+dot(end51,end51)));
          gl_FragColor.rgb+=vec3(.48,.196,.045)*pool51*pool51*(.47+stain51);
          #include <tonemapping_fragment>`);
      };
      mesh(geom,m,0,0,0,cave50);
      // Flat stone floor overlaps the submerged ends of the vault.
      const slab=new T.PlaneGeometry(14,20,24,40).rotateX(-Math.PI/2);
      const colors=[];
      for(let i=0;i<slab.attributes.position.count;i++){
        const u=slab.attributes.position.getX(i),d=slab.attributes.position.getZ(i)+10;
        const l=(.46+.64*field(u*.61,d*.65,48))*(1-.69*smooth(.44,span50(d+42),Math.abs(u)))+(.13+.22*field(u*1.1,d*2,9))*(1-smooth(0,1.94,d));
        colors.push(l*.22,l*.22,l*.18);
      }
      slab.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      mesh(slab,mat(0xffffff,{vertexColors:true,emissive:0x070904,emissiveIntensity:.51}),54,5.2,52,cave50);
    }
    if(due())await breath();craft47(cave50,'洞府・崖石',54,5.2,42,0,(B,E,D,A,L,R,tau,bake)=>{
      for(let j of [-1,1]){
        for(let i=0;i<8;i++){
          const x=j*(4.32+i*.74+.22*Math.sin(i)),height=3.33+field(i,j,12)*3.1;
          crag48(bake,x,height*.39,.55+.68*Math.sin(1.31*i+j),1.18,height,1.53,i);
          crag48(bake,x,.12,-1.14-.47*Math.sin(i),1.02,1.73*field(i,j,86),1.34,i+2);
        }
      }
      for(let i=0;i<11;i++){
        const x=-4.42+i*.868,y=6.23+1.11*field(i*.54,4,632)-.083*x*x;
        crag48(bake,x,y,.11,1.67,1.13+.72*field(i,1),1.22,i+2);
        if(i%3!==1)crag48(bake,x+.41,y+.55,.91,1.65,1.91+field(i,1),1.07,i+1);
        const count=Math.abs(x)>2?4:1;
        for(let m=0;m<count;m++){
          const X=x+.23*m,H=(.45+field(i,m)*1.52)*(Math.abs(x)>2?1.1:.46);
          L(0x294433,[[X,y+.5,-.35],[X-.09,y-.46,-1.17],[X+.13,y-H-.43,-1.35]],.021);
          for(let k=0;k<9;k++)E(k%2?0x426440:0x729354,X+.108*Math.sin(k*2.4),y-.41-H*k/9,-1.13-.26*k/9,.081,.154,.049,.74*Math.cos(k*3),0,6);
        }
      }
      // Worn threshold and irregular floor margins in the first few metres.
      for(let i=0;i<7;i++){
        const d=.48+i*.83;
        crag48(bake,.18*Math.sin(1.3*i),-.113,d,.829,.163,.615,i+7);
      }
      for(let j of [-1,1])for(let i=0;i<18;i++){
        const d=i*.448+.109*Math.sin(i*2.13);
        const w=span50(42+d),r=.21+.37*field(i,11*j,21);
        crag48(bake,j*(w-.12),.014,d,r,r*.77,r*1.19,i);
      }
      for(let j=0;j<10;j++)crag48(bake,3.31*Math.cos(j*2.4),2.3,20.6,2.29,4.3+field(j,34)*3,1.51,j);
    });
    // Open space in front of the dais for dialogue and future quest markers.
    if(due())await breath();craft47(cave50,'藏書與石榻',54,5.2,42,0,(B,E,D,A,L,R,tau,bake)=>{
      D(stones50,0,.027,12,3.51,.084,3.51,64);
      D(0x606f69,0,.084,12,3.23,.045,3.23,64);
      for(let r of [1.39,1.46,2.86,3.15])A(bronze50,0,.112,12,r,.021,Math.PI/2);
      for(let j=0;j<8;j++)for(let k=0;k<3;k++){
        const a=j*tau/8,r=2.15+k*.182;
        for(let s of [-1,1]){
          const b=s*((j>>k)&1?.211:.263);
          B(0xe1c283,r*Math.sin(a)+b*Math.cos(a),.111,12+r*Math.cos(a)-b*Math.sin(a),Math.abs(b)===.211?.432:.388,.018,.081,a);
        }
      }
      for(let j of [-1,1]){
        for(let k=0;k<5;k++){
          let z=[-1.7,2.45,6.3,10.56,14.62][k],x=j*(k===0?2.59:k<3?1.82:3.81);
          D(stones50,x,.147,z,.371,.34,.319,8);D(stones50,x,.569,z,.162,.637,.121,8);
          D(bronze50,x,.859,z,.27,.084,.28,8);D(wood50,x,1.396,z,.426,.189,.129,8);
          D(bronze50,x,1.544,z,.071,.139,.023,8);
          for(let s of [-1,1])for(let b of [-1,1])B(wood50,x+s*.155,1.114,z+.155*b,.038,.481,.038);
        }
        for(let u of [9.41,12.5,15.59]){
          const X=j*4.62;
          for(let t of [-1,0,1])B(wood50,X,.994,u+t*1.47,.58,2.18,.127);
          for(let i=0;i<5;i++){
            B(wood50,X,.211+i*.445,u,.696,.091,3.02);
            if(i===4)break;
            for(let k=0;k<7;k++){
              const z=u+k*.39-1.169;
              for(let a=0;a<1+Math.floor(field(k,i+u)*3);a++){
                B([0x3e6156,0xa58c60,0x55525b][(i+k)%3],X,.315+i*.445+.099*a,z,.67,.089,.323);
                B(0xe9d3a2,X-j*.342,.315+i*.445+.099*a,z,.019,.052,.27)
              }
            }
          }
        }
      }
      for(let j=0;j<3;j++)D(j===1?bronze50:stones50,0,.08+.143*j,16.4,1.56-.128*j,.146,1.56-.128*j,32);
      D(0xa88658,0,.52,16.42,.689,.194,.61,32);
      for(let j=0;j<11;j++)A(0xd0b679,0,.621,16.42,.066+j*.051,.018,Math.PI/2);
      A(0x234445,0,3.046,17.54,2.19,.183);A(bronze50,0,3.046,17.29,2.04,.041);
      for(let j of [-1,1])B(wood50,j*.839,.529,17.5,.23,.998,.537);
    });
        const floorLight=new T.ShaderMaterial({uniforms:{power50:{value:1}},depthWrite:false,transparent:true,blending:T.AdditiveBlending,
      vertexShader:`varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform float power50;varying vec2 p;void main(){gl_FragColor=vec4(1.,.476,.149,.316*power50*pow(max(0.,1.-length(p)*.47),2.1));}`});
    const glow50=new T.ShaderMaterial({uniforms:{power50:{value:1}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
     vertexShader:`varying vec2 p;void main(){p=uv-.5;vec4 mv=modelViewMatrix*vec4(0.,0.,0.,1.);mv.xy+=position.xy;gl_Position=projectionMatrix*mv;}`,
     fragmentShader:`uniform float power50;varying vec2 p;void main(){gl_FragColor=vec4(1.,.514,.21,.43*power50*pow(max(0.,1.-2.*length(p)),3.));}`});
    const warm50=new T.MeshBasicMaterial({color:0xffde93});
    for(let j of [-1,1])for(let [x,z] of [[2.59,-1.7],[1.82,2.45],[1.82,6.3],[3.81,10.56],[3.81,14.62]])
      {if(z>0)mesh(new T.PlaneGeometry(4.29,4.29).rotateX(-Math.PI/2),floorLight,54+j*x,5.231,42+z,cave50);
       mesh(new T.BoxGeometry(.301,.438,.301),warm50,54+j*x,6.312,42+z,cave50);
       mesh(new T.PlaneGeometry(2.46,2.46),glow50,54+j*x,6.312,42+z,cave50).renderOrder=8;}
    const window50=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`varying vec2 p;void main(){
       vec3 c=mix(vec3(.51,.753,.759),vec3(.99,.945,.748),smoothstep(-1.,1.6,p.y));
       c=mix(c,vec3(.94,.491,.303),1.-smoothstep(.366,.38,length(p-vec2(.54,.85))));
       for(int k=0;k<4;k++){
         float f=float(k),x=p.x+f*.79;
         float h=-.29*f+.35*sin(2.9*x)+.16*sin(5.36*x)+.077*sin(x*11.)+.037*cos(23.*x);
         c=mix(c,mix(vec3(.061,.201,.226),c,.16*(3.-f)+.46*smoothstep(.0,1.2,h-p.y)),1.-smoothstep(h-.023,h+.02,p.y));
       }
       gl_FragColor=vec4(c,1.);}`});
    mesh(new T.CircleGeometry(2.115,90),window50,54,8.246,59.48,cave50);
    // Three individual botanical studies, with multi-row curved petals and a separate throat.
    const blossomTrees=[];
    /* 整根連續、會彎的枝幹：P＝[x,y,z,半徑]… */
    function bent58(P,n,sub){
      const N=(P.length-1)*sub,curve=new T.CatmullRomCurve3(P.map(p=>V(p[0],p[1],p[2]))),pos=[],ix=[];let e=V(1,0,0);
      for(let j=0;j<=N+1;j++){
        const cap=j>N,t=Math.min(1,j/N),g=Math.min(P.length-2,Math.floor(t*(P.length-1))),d=curve.getTangent(t).normalize(),o=curve.getPoint(t);let r=mix(P[g][3],P[g+1][3],t*(P.length-1)-g);
        if(!j&&Math.abs(d.x)>.9)e.set(0,0,1);
        const f=d.clone().cross(e).normalize();e=f.clone().cross(d).normalize();if(cap){o.addScaledVector(d,r*.6);r*=.05}
        for(let i=0;i<n;i++){const a=i/n*Math.PI*2,k=j*n+i,l=j*n+(i+1)%n;pos.push(...o.clone().addScaledVector(e,r*Math.cos(a)).addScaledVector(f,r*Math.sin(a)).toArray());if(j)ix.push(k-n,l-n,k,l-n,l,k)}
      }
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(ix);geo.computeVertexNormals();return geo;
    }
    if(due())await breath();{
      let key=7231;
      const rand=()=>((key=(Math.imul(1664525,key)+1013904223)>>>0)/4294967296);
      const tau=Math.PI*2;
      const clr=n=>new T.Color(n).convertSRGBToLinear();
      const stemInk=clr(0x284e35),butter=clr(0xffba35),cream=clr(0xffedaf);
      function study(type,variant){
        const pos=[],ix=[],rgb=[],G=new T.BufferGeometry();
        const push=(p,c)=>{pos.push(p.x,p.y,p.z);rgb.push(c.r,c.g,c.b)};
        function petal(o,d,w,b,h,a,c,q=0,rows=5){
          for(let i=0;i<=rows;i++){
            const t=i/rows,f=Math.pow(Math.sin(Math.PI*t),q===1?.54:q===2?.37:.75);
            const mid=o.clone().addScaledVector(d,t).addScaledVector(h,t*t);
            for(let j=-1;j<=1;j++){
              const v=mid.clone().addScaledVector(w,j*f*(q===1?.55+t:.93));
              v.y+=(j*j)*f*b;
              const k=pos.length/3;push(v,a.clone().lerp(c,t*.93).multiplyScalar(j===0?1.136:.92));
              if(i&&j>-1)ix.push(k-4,k-1,k,k-4,k,k-3);
            }
          }
        }
        function spray(o,n,r,scale,Y,c1,c2,shape,bend){
          for(let j=0;j<n;j++){
            const a=tau*j/n+variant*.61,u=Math.sin(a),v=Math.cos(a);
            petal(o,V(u*r,Y+.12*rand(),v*r),V(v*scale,0,-u*scale),.043,V(0,bend,0),c1,c2,shape,type===2?3:4);
          }
        }
        function center(o,R){
          for(let i=0;i<4;i++)for(let j=0;j<=12;j++){
            const a=tau*j/12,t=i/3,k=pos.length/3;
            push(o.clone().add(V(Math.cos(a)*R*t,R*.66*(1-t*t),Math.sin(a)*R*t)),cream.clone().lerp(butter,t));
            if(i&&j)ix.push(k-14,k-1,k,k-14,k,k-13,k)
          }
        }
        if(type===0){
          const o=V();
          spray(o,5,.94,.427,.16,clr(0x982f44),clr([0xff8290,0xffefe6,0xf54058][variant]),1,.18);
          center(V(0,.155,0),.232);
          for(let j=0;j<9;j++){
            const x=.236*Math.sin(j*2.4),z=.236*Math.cos(j*2.4),k=pos.length/3;
            push(V(x*.3,0,z*.3),cream);push(V(x-.038,.332,z),butter);push(V(x+.04,.365,z+.048),butter);ix.push(k,k+1,k+2)
          }
        }else{
          const orchid=type===1,tip=V(.11*Math.cos(variant),.99,.085);
          for(let j=0;j<4;j++){
            const a=j*tau/4,k=pos.length/3;
            push(V(.021*Math.cos(a),0,.021*Math.sin(a)),stemInk);push(tip.clone().add(V(.013*Math.cos(a),0,.013*Math.sin(a))),stemInk);
            const b=j<3?k+2:k-6;ix.push(k,k+1,b,b,b+1,k+1)
          }
          for(let j=0;j<(orchid?12:4);j++){
            const a=j*2.4+variant,u=Math.cos(a),v=Math.sin(a),r=orchid?.48+rand()*.51:.295;
            petal(V(),V(u*r*.79,orchid?1.04+rand()*.45:.54,v*r*.79),V(-v*.045,0,u*.045),.01,V(u*r*.06,orchid?-.45-rand()*.56:-.219,v*r*.14),stemInk,clr(orchid?0x8d9556:0x739248),0,6);
          }
          if(orchid){
            for(let j=0;j<3;j++){
              const o=tip.clone().add(V(.093*j,-.187*j,-j*.02));
              const base=clr(0x90347e),end=clr([0xffecf4,0xe2c5ff,0xfff5de][variant]);
              for(let i=0;i<5;i++){
                const a=tau*i/5,u=Math.sin(a),v=Math.cos(a);
                petal(o,V(v*.17,u*.179,-.13),V(-u*.071,v*.071,0),.008,V(.024,.013,-.035),base,end,i%2);
              }
              petal(o,V(-.16,.06,.01),V(0,0,.073),.027,V(-.029,-.14,0),cream,clr(0xc54479),1);
              center(o.clone().add(V(-.074,0,0)),.04);
            }
          }else{
            const pale=clr([0xfffdf6,0xffe9da,0xfff9ed][variant]);
            spray(tip,12,.196,.041,.019,clr(0xffe4c5),pale,2,-.033);
            center(tip.clone().add(V(0,.057,0)),.078);
          }
        }
        G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setAttribute('color',new T.Float32BufferAttribute(rgb,3));G.setIndex(ix);G.computeVertexNormals();return G;
      }
      const lists=Array.from({length:9},()=>[]);
      const bloom=(type,x,y,z,size,a,r,variant)=>lists[type*3+variant].push([x,y,z,size,a,r]);
      if(due())await breath();const plum58=craft47(root,'梅塢・崖石與虯枝',0,0,0,0,(B,E,D,A,L,R,tau,bake)=>{
        const wood=0x3e302d;
        for(let [X,Z,S,c] of [[-14.4,55,1.14,0],[-11.43,51.18,.83,1],[-11,58.7,.84,2],[-17.7,59.3,.71,1],[-15.23,50.68,.63,2]]){
          const Y=surface(X,Z)-.18;blossomTrees.push([X,Z]);
          const p=(x,y,z)=>[X+x*S,Y+y*S,Z+z*S];
          const q=[p(0,0,0),p(.18,.64,-.42),p(.22,1.49,-.32),p(.55,1.99,.28),p(.27,2.53,.61),p(.18,3.44,.73)];
          bake(bent58(q.map((p,i)=>[...p,(.32-.047*i)*S]),10,4),[0,0,0],wood,[]);
          for(let j=0;j<7;j++){
            const a=tau*j/7,x=X+S*Math.sin(a),z=Z+S*Math.cos(a);
            R(wood,q[0].map((v,i)=>i===1?v+.44:v),[x,surface(x,z)-.073,z],.182*S,.031*S)
          }
          for(let j=0;j<10;j++){
            const a=j*2.4+X,t=1+j%4,u=Math.sin(a),v=Math.cos(a),w=1.96+1.086*rand(),n=q[t];
            const mid=[n[0]+u*.71*S,n[1]+.85*S,n[2]+v*.71*S];
            const end=[n[0]+u*w*S,n[1]+S*(.85+.69*rand()),n[2]+v*w*S];
            bake(bent58([[...n,.129*S],[...mid,.084*S],[...end,.028*S]],7,3),[0,0,0],wood,[]);
            for(let k=0;k<6;k++){
              let p=V(...mid).lerp(V(...end),k/5),a2=a+1.3*(rand()-.5)*3.1;
              const b=p.clone().add(V(Math.sin(a2)*S*.611,S*(.51+.78*rand()),Math.cos(a2)*S*.66));
              R(wood,p.toArray(),b.toArray(),.026*S,.006*S,5);
              for(let i=0;i<11;i++){
                let o=p.clone().lerp(b,.17+.87*rand());
                let s=(.079+.062*rand())*S;
                bloom(0,o.x+.22*(rand()-.5),o.y,o.z+.22*(rand()-.5),s,rand()*tau,.17+2.32*rand(),rand()>.86?(c+1)%3:c);
              }
            }
          }
        }
        for(let j=0;j<16;j++){
          let a=2.4*j,x=-14+Math.cos(a)*3,z=54+Math.sin(a)*4;if(x< -16&&z<56)continue;
          crag48(bake,x,surface(x,z)-.19,z,.51+rand()*.56,.53+rand()*.39,.493,j)
        }
      });
      /* 梅樹的樹枝穿過鏡頭會變成一大塊黑的，太近就變透 */{const m=plum58.material,b=m.onBeforeCompile;m.onBeforeCompile=sh=>{b(sh);sh.fragmentShader=sh.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
{float dzp=1./gl_FragCoord.w;if(dzp<1.15&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>smoothstep(.42,1.15,dzp))discard;}`)}}
      craft47(root,'蘭澗・崖石',0,0,0,0,(B,E,D,A,L,R,tau,bake)=>{
        for(let j=0;j<29;j++){
          const z=-31.62+j*.34,x=56.5+Math.sin(j*.49)*.74+rand()*.472;
          const h=.54+1.76*rand();
          crag48(bake,x,surface(x,z)-.114,z,.76,h,.762,j);
        }
        for(let j=0;j<60;j++){
          const a=j*2.4,x=53.58+rand()*1.42,z=-27+3.49*Math.sin(a);
          if(j%4===0)crag48(bake,x,surface(x,z)-.095,z,.52,.369,.414,j);
          else bloom(1,x,surface(x,z)-.04,z,.68+.61*rand(),(rand()-.5)*1.83,.097*rand(),j%3)
        }
      });
      for(let j=0;j<2190;j++){
        const x=19.7+rand()*15,z=43.8+rand()*9.68,y=surface(x,z),patch=field(x*.48,z*.51,123);
        if(Math.abs(x-27-.84*Math.sin(z*.93))<.699||y>5||rand()>.23+patch*.98)continue;
        bloom(2,x,y-.029,z,.38+.19*rand()+.157*patch,tau*rand(),rand()*.43,j%3)
      }
      const petals=mat(0xffffff,{vertexColors:true,side:T.DoubleSide});
      petals.onBeforeCompile=s=>{near58(s);s.fragmentShader=s.fragmentShader.replace('#include <tonemapping_fragment>',`gl_FragColor.rgb+=diffuseColor.rgb*.31;
         #include <tonemapping_fragment>`)};
      lists.forEach((l,j)=>{
        const k=Math.floor(j/3),o=new T.InstancedMesh(study(k,j%3),petals,l.length);
        l.forEach(([x,y,z,s,a,t],i)=>set(o,i,x,y,z,s,s,s,a,t));
        o.name=['疏影・梅','幽澗・蘭','晴汀・雛菊'][k];root.add(o);fineLayer.push(o)
      });
    }
    // r128 disables frustum checks for instanced geometry by default. Use
    // true batch bounds in local space, for the player and each reflection.
    root.traverse(o=>{
      if(!o.isInstancedMesh||!o.count)return;
      const g=o.geometry;
      {
        if(!g.boundingBox)g.computeBoundingBox();
        const all=new T.Box3(),one=new T.Box3(),m=new T.Matrix4();
        for(let j=0;j<o.count;j++){o.getMatrixAt(j,m);all.union(one.copy(g.boundingBox).applyMatrix4(m))}
        const single=(g===pebbleG||g===bladesG)?g.clone():g;
        single.boundingSphere=all.getBoundingSphere(new T.Sphere());o.geometry=single;
      }
      o.frustumCulled=true;
    });
    /* ---------- 省力：遠的畫簡單一點，看不到的不畫。近的一點都不變 ---------- */
    /* 併點：靠在一起的點當成同一點，壓扁的三角形丟掉。給了 c（顏色）就不同顏色不併，花心才不會不見 */
    const lean=(p,ids,cell,c)=>{
      const at=new Map(),rep=new Int32Array(p.count).fill(-1),O=[],a3=p.array,b=V(1e9,1e9,1e9);
      for(let i=0;i<ids.length;i++){const q=ids[i]*3;b.x=Math.min(b.x,a3[q]);b.y=Math.min(b.y,a3[q+1]);b.z=Math.min(b.z,a3[q+2])}
      const one=i=>{let j=rep[i];if(j<0){const q=i*3,k=(Math.round((a3[q]-b.x)/cell)*8192+Math.round((a3[q+1]-b.y)/cell))*8192+Math.round((a3[q+2]-b.z)/cell)+(c?(Math.round(c.getX(i)*3)*16+Math.round(c.getY(i)*3)*4+Math.round(c.getZ(i)*3))*2**40:0);j=at.get(k);if(j===undefined){j=i;at.set(k,i)}rep[i]=j}return j};
      for(let i=0;i<ids.length;i+=3){const x=one(ids[i]),y=one(ids[i+1]),z=one(ids[i+2]);if(x!==y&&y!==z&&x!==z)O.push(x,y,z)}
      return O;
    };
    const indexOf=g=>g.index?g.index.array:Uint32Array.from({length:g.attributes.position.count},(_,i)=>i);
    /* 同一份點，後面接上簡單的清單；要畫哪一段用 drawRange 換 */
    const chain=(g,ids,levels,box)=>{
      const lists=[ids,...levels.map(l=>lean(g.attributes.position,ids,l[1]))],q=new T.BufferGeometry(),IndexArray=g.attributes.position.count<=65535?Uint16Array:Uint32Array,all=new IndexArray(lists.reduce((n,l)=>n+l.length,0)),part=[];let n=0;
      for(const l of lists){all.set(l,n);part.push([n,l.length]);n+=l.length}
      for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);
      q.setIndex(new T.BufferAttribute(all,1));q.setDrawRange(...part[0]);
      if(box){q.boundingBox=box;q.boundingSphere=box.getBoundingSphere(new T.Sphere())}else{q.boundingBox=g.boundingBox;q.boundingSphere=g.boundingSphere}
      q.userData.part=part;return q;
    };
    const ranged=[],scattered=[];
    /* 一整塊的東西：照離多遠換清單。cell 有給就先切成一格一格，每格自己判斷看不看得到 */
    function near60(o,levels,cell=0){
      const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();
      const add=m=>ranged.push({m,g:m.geometry,far:levels.map(l=>l[0]),c:m.geometry.boundingSphere.center.clone().applyMatrix4(m.matrixWorld),r:m.geometry.boundingSphere.radius});
      if(!cell){o.updateMatrixWorld();o.geometry=chain(g,indexOf(g),levels);add(o);return}
      const p=g.attributes.position,ids=indexOf(g),grid=new Map(),v=V();
      for(let i=0;i<ids.length;i+=3){
        const k=Math.floor((p.getX(ids[i])+p.getX(ids[i+1])+p.getX(ids[i+2]))/3/cell)+','+Math.floor((p.getZ(ids[i])+p.getZ(ids[i+1])+p.getZ(ids[i+2]))/3/cell);
        let q=grid.get(k);if(!q)grid.set(k,q={ids:[],box:new T.Box3()});
        for(let j=0;j<3;j++){q.ids.push(ids[i+j]);q.box.expandByPoint(v.fromBufferAttribute(p,ids[i+j]))}
      }
      const fine=fineLayer.indexOf(o),dad=o.parent;if(fine>=0)fineLayer.splice(fine,1);
      for(const q of grid.values()){
        const m=new T.Mesh(chain(g,q.ids,levels,q.box),o.material);
        m.name=o.name;m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale);
        m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.renderOrder=o.renderOrder;m.layers.mask=o.layers.mask;
        dad.add(m);m.updateMatrixWorld();if(fine>=0)fineLayer.push(m);if(levels.length)add(m);
      }
      dad.remove(o);
    }
    /* 一大群一樣的東西：每一個自己看離多遠，近的留在原本那批，遠的搬到簡單的那批 */
    function each60(o,levels,keep=()=>true){
      const n=o.count,src=o.instanceMatrix.array.slice(0,n*16),col=o.instanceColor&&o.instanceColor.array.slice(0,n*3),g=o.geometry,ids=indexOf(g),set=[o],live=[];
      for(let i=0;i<n;i++)if(keep(src[i*16+13]))live.push(i);
      for(const [,cell] of levels){
        const q=new T.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);
        q.setIndex(lean(g.attributes.position,ids,cell,g.attributes.color));q.boundingBox=g.boundingBox;q.boundingSphere=g.boundingSphere;
        const m=new T.InstancedMesh(q,o.material,n);if(col)m.instanceColor=new T.InstancedBufferAttribute(col.slice(),3);
        m.name=o.name;m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.renderOrder=o.renderOrder;m.frustumCulled=true;m.count=0;
        o.parent.add(m);if(fineLayer.includes(o))fineLayer.push(m);set.push(m);
      }
      for(const m of set){m.raycast=()=>{};m.instanceMatrix.setUsage(T.DynamicDrawUsage)}
      scattered.push({src,col,set,live,lv:new Int8Array(live.length).fill(-1),far:levels.map(l=>l[0])});
    }
    const lodEye=V(999,999,999);
    function lod60(eye){
      if(!eye||lodEye.distanceToSquared(eye)<1.2)return;lodEye.copy(eye);
      for(const q of ranged){const d=q.c.distanceTo(eye)-q.r;let k=0;while(k<q.far.length&&d>q.far[k])k++;q.k=k;q.g.setDrawRange(...q.g.userData.part[k])}
      for(const q of scattered){
        const s=q.src,L=q.live,F=q.far;let turned=false;
        for(let j=0;j<L.length;j++){
          const a=L[j]*16,x=s[a+12]-eye.x,y=s[a+13]-eye.y,z=s[a+14]-eye.z,d=x*x+y*y+z*z;let k=0;while(k<F.length&&d>F[k]*F[k])k++;
          if(q.lv[j]!==k){q.lv[j]=k;turned=true}
        }
        if(!turned)continue; // 沒有一朵換級就不用重排
        const n=q.set.map(()=>0);
        for(let j=0;j<L.length;j++){
          const k=q.lv[j],m=q.set[k],A=m.instanceMatrix.array,a=L[j]*16,b=n[k]++;
          for(let e=0;e<16;e++)A[b*16+e]=s[a+e];
          if(q.col){const C=m.instanceColor.array;for(let e=0;e<3;e++)C[b*3+e]=q.col[L[j]*3+e]}
        }
        q.set.forEach((m,k)=>{m.count=n[k];if(!n[k])return;m.instanceMatrix.updateRange.count=n[k]*16;m.instanceMatrix.needsUpdate=true;if(q.col){m.instanceColor.updateRange.count=n[k]*3;m.instanceColor.needsUpdate=true}});
      }
    }
    /* 影子清楚了，樹葉、屋簷、欄杆、燈柱也都要有影子，不然樹只剩下枝幹的影子。
       山和地形不投影（太陽低，整座湖會被山蓋住），洞裡、經廊裡的東西照舊；一直在動的船和鳥不算；小花小草只接影子 */
    if(shade70){
      const leaf=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:pineAtlas,alphaTest:.37});
      const none=/地形|山脊|山嶺|卵石|荷葉|粉蓮|聽經廊・|棲霞洞/,little=/雛菊|幽澗|岸花|苔岸|礫岩/;
      root.traverse(o=>{
        const m=o.material;if(!o.isMesh||!m.isMeshStandardMaterial||none.test(o.name)||/^(棲霞洞府|繫舟)$/.test(o.parent.name)||wings.includes(o.parent))return;
        if(m===pineMat){o.castShadow=true;o.customDepthMaterial=leaf;return}
        if(!o.receiveShadow&&o.name!=='疏影・梅'){o.receiveShadow=true;return}
        if(!little.test(o.name))o.castShadow=true;
      });
    }
    /* 倒影那張圖很小，全部用最簡單的 */
    const low60=on=>{for(const q of ranged)q.g.setDrawRange(...q.g.userData.part[on?q.far.length:q.k||0])};
    {
      const size=o=>{const b=o.geometry.boundingBox||(o.geometry.computeBoundingBox(),o.geometry.boundingBox),s=b.getSize(V());return Math.max(s.x,s.y,s.z)};
      const all=[];root.updateMatrixWorld(true);root.traverse(o=>{if(o.isMesh)all.push(o)});
      for(const o of all){if(due())await breath();
        const n=o.name;
        if(n==='疏影・梅'){const s=size(o);each60(o,[[9,s*.04],[18,s*.12]])}
        else if(n==='晴汀・雛菊'){const s=size(o);each60(o,[[11,s*.035],[26,s*.06]])}
        else if(o===stones){const s=size(o);each60(o,[[20,s*.10],[44,s*.17]],y=>y>-5)}
        else if(/^(無縫山湖地形|疊墨山脊|飛白山脊|雲外山嶺)$/.test(n)){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();near60(o,[],o.geometry.boundingSphere.radius>250?170:66)}
        else if(/^聽經廊・/.test(n))near60(o,[[26,.045],[48,.09]]);
        else if(n==='聽經廊')near60(o,[[30,.07],[55,.12]]);
        else if(n==='飛簷・筒瓦與斗栱')near60(o,[[42,.07],[80,.12]]);
        else if(/^(松汀・淺水|竹徑・苔石|慈雲・依崖|飛霧崖石)$/.test(n))near60(o,[[22,.12],[45,.20]],17);
        else if(n==='蘭澗・崖石')near60(o,[[45,.20]]); // 只接一段：清單超過 24 萬，lake.js 的視線檢查會跳過它
        else if(/^(松壑・分泉|洞府・崖石|梅塢・崖石與虯枝|藏書與石榻)$/.test(n))near60(o,[[22,.12],[45,.20]]);
        /* 整塊的東西接這裡 */
      }
    }

    // Thin outline shells, distant relief carvings and petals cost as
    // much as the buildings. Preserve the main silhouettes and lily pads.
    root.traverse(o=>{
      if(o.isMesh&&/^(飛白山脊|聽經廊・|重瓣粉蓮|0[234]__)/.test(o.name))fineLayer.push(o);
    });
    // Tighten culling for the current eye. Reflection and normal passes each
    // see their own camera. Leave the actual mesh, order and material unchanged.
    {
      const scissorClip=new T.Matrix4(), test=new T.Frustum(), vp=new T.Matrix4(), box=new T.Box3(), bounds=new T.Sphere(), mat4=new T.Matrix4();
      const batches=[],blocks=[],hidden=[],packed=[],plants=[];
      if(due())await breath();for(const o of root.children){
        if(!o.isMesh||!o.frustumCulled||(o.material.transparent&&!/^(疊墨山脊|飛白山脊)$/.test(o.name))||o.children.length)continue;
        const g=o.geometry;
        if(o.isInstancedMesh){
          // The original remains the sole caster and collision target. Its child
          // shares geometry, with a separate short list for the colour pass.
          if(shade70&&o.castShadow&&(o.name==='聽竹・墨篁'||o.name==='疏影・梅')){
            if(!g.boundingBox)g.computeBoundingBox();
            const n=o.instanceMatrix.count,copy=new T.InstancedMesh(g,o.material,n);
            copy.receiveShadow=o.receiveShadow;copy.renderOrder=o.renderOrder;
            copy.frustumCulled=true;copy.visible=false;copy.raycast=()=>{};
            copy.instanceMatrix.setUsage(T.DynamicDrawUsage);
            if(o.instanceColor)copy.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage);
            o.add(copy);
            plants.push({o,copy,local:g.boundingBox.clone().expandByScalar(.03),centers:[],version:-1,kept:new Int32Array(n)});
            continue;
          }
          if(o.castShadow||!(o.name==='幽澗・蘭'||o===pebbles||o.name==='晴汀・雛菊'||o.geometry.attributes.position===rock.attributes.position))continue;
          if(!g.boundingBox)g.computeBoundingBox();
          const local=g.boundingBox.getBoundingSphere(new T.Sphere());local.radius+=.035;
          batches.push({o,local,version:-1,kept:new Int32Array(o.instanceMatrix.count),used:-1,centers:[],count:0});
          continue;
        }
        if(o.name==='汀岸草坡'&&g.attributes.foot50){
          // Shader offsets the real foot by at most 2.3m in any axis.
          const ext=new T.Box3(),foot=g.attributes.foot50,v=new T.Vector3();
          for(let i=0;i<foot.count;i++)ext.expandByPoint(v.fromBufferAttribute(foot,i));
          blocks.push({o,local:ext.expandByScalar(3),mask:0});
          continue;
        }
        if(!/^(無縫山湖地形|疊墨山脊|飛白山脊|雲外山嶺|松汀・沿岸長針松|松汀・山林長針松|盤根與分岔松枝|臨風疊翠・松針|坡岸花草|松汀・淺水|聽經廊|松壑・分泉|洞府・崖石|青荷葉|重瓣粉蓮|梅塢・崖石與虯枝|藏書與石榻|慈雲・依崖|飛霧崖石|蘭澗・崖石|竹徑・苔石)$/.test(o.name))continue;
        if(!g.boundingBox)g.computeBoundingBox();
        if(g.boundingBox&&!g.boundingBox.isEmpty())blocks.push({o,local:g.boundingBox.clone().expandByScalar(o.name==='坡岸花草'?3:.5),mask:0});
      }
      function viewPlants(b){
        const {o,copy,local,centers,kept}=b;
        if(!o.visible||!o.count||o.layers.mask!==1||!test.intersectsObject(o))return;
        const m=o.instanceMatrix,c=o.instanceColor;
        const fresh=b.version!==m.version||b.count!==o.count||b.color!==c?.version;
        // Standing still can reuse the exact same visible subset. Reflections
        // omit these populations entirely, so they never evict this cache.
        if(!fresh&&b.vp?.equals(vp)&&b.world.equals(o.matrixWorld)){
          if(b.visibleCount!==o.count){
            b.mask=o.layers.mask;o.layers.mask=32;hidden.push(b);
            copy.visible=b.visibleCount>0;
          }
          return;
        }
        if(!b.vp){b.vp=new T.Matrix4();b.world=new T.Matrix4()}
        b.vp.copy(vp);b.world.copy(o.matrixWorld);
        if(fresh){
          b.version=m.version;b.count=o.count;b.color=c?.version;
          for(let j=0;j<o.count;j++){
            const ext=centers[j]||(centers[j]=new T.Box3());
            o.getMatrixAt(j,mat4);ext.copy(local).applyMatrix4(mat4);
          }
        }
        const identity=o.matrixWorld.equals(identity4);
        let n=0,change=fresh;
        for(let j=0;j<o.count;j++){
          const ext=identity?centers[j]:box.copy(centers[j]).applyMatrix4(o.matrixWorld);
          if(!test.intersectsBox(ext))continue;
          if(kept[n]!==j){kept[n]=j;change=true}
          n++;
        }
        // Hide only in the player's view. Layer 5 is retained for LakeSun.
        b.visibleCount=n;
        if(n===o.count){b.dirty=true;return}
        b.mask=o.layers.mask;o.layers.mask=32;hidden.push(b);
        if(!n){b.dirty=true;return}
        if(change||b.dirty||copy.count!==n){
          const dst=copy.instanceMatrix,col=copy.instanceColor;
          for(let i=0;i<n;i++){
            const j=kept[i]*16;
            for(let p=0;p<16;p++)dst.array[i*16+p]=m.array[j+p];
            if(c)for(let p=0;p<3;p++)col.array[i*3+p]=c.array[kept[i]*3+p];
          }
          dst.updateRange.count=n*16;dst.needsUpdate=true;
          if(c){col.updateRange.count=n*3;col.needsUpdate=true}
          b.dirty=false;
        }
        copy.count=n;copy.visible=true;
      }
      function pack(batch){
        const {o,local,kept,centers}=batch;
        if(!o.visible||!o.count||o.castShadow||!test.intersectsObject(o))return;
        const m=o.instanceMatrix,c=o.instanceColor,a=m.array,b=c?.array;
        const fresh=batch.version!==m.version||batch.count!==o.count;
        if(fresh){
          batch.version=m.version;batch.count=o.count;
          if(!batch.src){batch.src=new Float32Array(a.length);if(b)batch.color=new Float32Array(b.length)}
          batch.src.set(a.subarray(0,o.count*16));if(b)batch.color.set(b.subarray(0,o.count*3));
          for(let j=0;j<o.count;j++){
            const s=centers[j]||(centers[j]=new T.Sphere());
            o.getMatrixAt(j,mat4);s.copy(local).applyMatrix4(mat4);
          }
        }
        let used=0,changed=fresh;
        const identity=o.matrixWorld.equals(identity4);
        for(let j=0;j<o.count;j++){
          const s=identity?centers[j]:bounds.copy(centers[j]).applyMatrix4(o.matrixWorld);
          if(!test.intersectsSphere(s))continue;
          if(kept[used]!==j){kept[used]=j;changed=true}
          if(used!==j){a.copyWithin(used*16,j*16,j*16+16);if(b)b.copyWithin(used*3,j*3,j*3+3)}
          used++;
        }
        if(used&&(changed||used!==batch.used)){
          m.updateRange.count=used*16;m.needsUpdate=true;
          if(c){c.updateRange.count=used*3;c.needsUpdate=true}
          batch.version=m.version;
        }
        batch.used=used;
        if(used<o.count){o.count=used;packed.push(batch)}
      }
      const identity4=new T.Matrix4();
      const before=scene.onBeforeRender,after=scene.onAfterRender;
      function reset(){
        for(const b of hidden){b.o.layers.mask=b.mask;if(b.copy)b.copy.visible=false}
        for(const b of packed){
          const o=b.o;
          if(b.used){
            o.instanceMatrix.array.set(b.src.subarray(0,b.count*16));
            if(b.color)o.instanceColor.array.set(b.color.subarray(0,b.count*3));
          }
          o.count=b.count;
        }
        hidden.length=packed.length=0;
      }
      scene.onBeforeRender=function(r,sc,cam,rt){
        reset();before.call(this,r,sc,cam,rt);
        if(!cam?.isPerspectiveCamera||cam.isArrayCamera)return;
        vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
        // Narrow the CPU culling volume only. Never alter the shader's projection,
        // the texture viewport or the oblique clipping plane.
        if(cam===mirrorCamera && (rt===mirrorRT||rt===pondRT) && rt.scissorTest){
          const a=rt.scissor,w=a.z+8,h=a.w+8;
          scissorClip.set(rt.width/w,0,0,(rt.width-2*a.x-a.z)/w,
                          0,rt.height/h,0,(rt.height-2*a.y-a.w)/h,
                          0,0,1,0, 0,0,0,1);
          vp.premultiply(scissorClip);
        }
        test.setFromProjectionMatrix(vp);
        for(const b of blocks){
          const o=b.o;
          if(!o.visible||o.layers.mask!==1||(o.castShadow&&!shade70)||test.intersectsBox(box.copy(b.local).applyMatrix4(o.matrixWorld)))continue;
          // LakeSun uses layer 5 for shadow-only objects. Keep every shadow caster.
          b.mask=o.layers.mask;o.layers.mask=o.castShadow?32:0;hidden.push(b);
        }
        for(const b of batches)pack(b);
        for(const b of plants)viewPlants(b);
      };
      scene.onAfterRender=function(r,sc,cam){reset();after.call(this,r,sc,cam)};
    }
    // Unlit elements receive the same dusk and moonlight as the terrain.
    const skyBound=new Set();
    root.traverse(o=>{
      let m=o.material;
      if(!m?.isShaderMaterial||skyBound.has(m)||m===inkMaterial||m===skym||m===waterM||m.blending===T.AdditiveBlending||o.parent===cave50)return;
      skyBound.add(m);m.uniforms.tint50=hour50;
      m.fragmentShader='uniform vec2 tint50;\n'+m.fragmentShader.replace(/}\s*$/,`
        gl_FragColor.rgb*=mix(vec3(1.)-tint50.x*vec3(.003,.088,.127),vec3(.365,.51,.71),tint50.y);
      }`);
    });
    // 渡口、荷岸和曲橋邊有大小不同的螢群，空水面留給獨飛的光點。
    // 與造景分開取亂數。每群共用一個漂移相位，個別飛行和明滅留在同一批點精靈。
    const lakeFireflies=(()=>{
      const limit=smallWater?216:480,positions=[],seeds=[],swarms=[];
      let state=0x62b95;
      const pick=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
      function place(x,z,dx=0,dz=0,phase=-1){
        if(lakeR(x,z)>.99||Math.hypot(x-2,z+9)<8.2||onBridge46(x,z,2.5)
          ||dockInfo(x,z)[0]<2.35||Math.abs(x+2.35)<3.55&&Math.abs(z-30.6)<2.3)return false;
        if(Math.max(surface(x-.55,z-.55),surface(x-.55,z+.55),surface(x+.55,z-.55),surface(x+.55,z+.55))>waterY-.08)return false;
        positions.push(x,waterY+.44+pick()**1.65*1.03,z);
        seeds.push(pick()*6.283,pick()*6.283,pick(),pick());
        swarms.push(dx,dz,phase);
        return true;
      }
      // 橢圓長軸隨群變化，近岸留白。飛行收束時往群心靠，不靠放大光暈填滿畫面。
      for(const [x,z,n,r] of [
        [-5.8,23.7,18,1.65],[3.1,18.4,23,2.2],[-1.3,7.1,12,1.35],
        [-2.15,26,17,1.24],[.74,23.7,11,1.55],
        [-16,29,19,2.45],[-28,17,16,2.2],[-39,3,24,2.5],[-41,-23,14,1.9],
        [-28,-46,18,2.15],[-10,-55,21,2.7],[6,-50,14,1.65],[21,-46,20,2.45],
        [29,-34,16,1.9],[28,-16,21,2.35],[16,-10,14,1.45],[24,2,18,2.25],
        [32,9,16,1.85],[14,16,19,2.45],[-21,-6,15,2.1]
      ]){
        const phase=pick()*6.283,u=Math.cos(phase),v=Math.sin(phase);
        let left=smallWater?Math.round(n*(z>17&&Math.abs(x)<5?.7:.42)):n;
        for(let i=0;left>0&&i<n*3;i++){
          const a=pick()*6.283,d=r*pick()**.64,l=d*Math.cos(a),w=.69*d*Math.sin(a);
          const dx=l*u-w*v,dz=l*v+w*u;
          if(place(x+dx,z+dz,dx,dz,phase))left--;
        }
      }
      for(let i=0;i<limit*6&&positions.length<limit*3;i++){
        if(i%10===0){
          const x=10+pick()*28;
          place(x,way46(x)+(pick()<.5?-1:1)*(3+pick()*6));
        }else{
          const a=pick()*6.283,r=i%3===1?.78+pick()*.2:Math.sqrt(pick());
          place(cx+rx*r*Math.cos(a),cz+rz*r*Math.sin(a));
        }
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      geo.setAttribute('flutter',new T.Float32BufferAttribute(seeds,4));
      geo.setAttribute('swarm',new T.Float32BufferAttribute(swarms,3));
      const material=new T.ShaderMaterial({
        uniforms:{time:skyTime,brightness:{value:0},pixelScale:{value:1}},
        transparent:true,depthWrite:false,blending:T.AdditiveBlending,
        vertexShader:`
          uniform float time,brightness,pixelScale;
          attribute vec4 flutter;
          attribute vec3 swarm;
          varying vec2 light;
          void main(){
            float t=time*(.72+.48*flutter.z),a=flutter.x,b=flutter.y;
            float g=swarm.z,grouped=step(0.,g),drift=time*.38+g;
            float gather=.5+.5*cos(drift+.24*sin(a));
            vec3 p=position+vec3(.32*sin(.65*t+a)+.12*cos(.27*t+b),
              .14*sin(1.05*t+b)+.06*sin(.53*t+a),.34*cos(.52*t+b)+.1*sin(.35*t+a));
            p.xz+=grouped*(vec2(.39*sin(drift),.32*cos(.83*time*.38+g))-swarm.xy*(.42*gather));
            p.y+=grouped*(.14+.12*sin(.61*time+g+.7*a)+.18*(1.-gather));
            vec4 view=modelViewMatrix*vec4(p,1.);
            float d=length(view.xyz);
            float pulse=smoothstep(-.69,.91,sin(t*(1.68+.46*flutter.w)+a+.72*sin(t*.49+b)));
            float fade=smoothstep(.65,2.8,d)*(1.-smoothstep(29.,59.,d));
            light=vec2(brightness*fade*(.08+.92*pulse)*(.73+.27*flutter.z),flutter.w);
            gl_PointSize=pixelScale*min(30.,6.8+186./(d+2.))*(.78+.3*flutter.w+.11*pulse);
            gl_Position=projectionMatrix*view;
          }`,
        fragmentShader:`
          varying vec2 light;
          void main(){
            vec2 p=gl_PointCoord*2.-1.;
            float r2=dot(p,p);
            float core=1.-smoothstep(.002,.043,r2),halo=.28*exp(-5.5*r2)+.21*exp(-23.*r2);
            vec3 glow=mix(vec3(.48,1.,.24),vec3(1.,.75,.095),smoothstep(.06,.88,light.y));
            gl_FragColor=vec4(mix(glow,vec3(1.,1.,.63),core*.53),light.x*(.93*core+halo));
          }`
      });
      const points=new T.Points(geo,material);
      points.name='雲湖・流螢';points.visible=false;points.renderOrder=8;
      root.add(points);fineLayer.push(points);
      return points;
    })();
    function lightFireflies(renderer){
      const u=lakeFireflies.material.uniforms,glow=smooth(.06,.84,hour50.value.y);
      u.brightness.value=glow;
      lakeFireflies.visible=glow>0;
      if(!lakeFireflies.visible)return;
      u.pixelScale.value=clamp(renderer?.getPixelRatio?.()||1,1,smallWater?1.5:2);
    }
    const landmarks=[
      {name:'山口・返程',x:-17,z:81},{name:'霧汀棧道',x:0,z:38},{name:'礫石湖岸',x:27,z:39},{name:'松風長路',x:48,z:18},
      {name:'飛霧山泉・遠眺',x:51,z:-30},{name:'雲邊茶亭',x:59,z:-66}
    ];
    // 每塊木板寬 3.26，欄杆在兩邊 1.46。碰到欄杆仍要踩在木板上，
    // 所以高度取樣包住整塊板，行走才留出角色半徑。
    function onBridge46(x,z,half=1.26){return x>=8.7&&x<=shoreX&&Math.abs(z-way46(x))<=half;}
    function dockDeck(x,z,d){
      return z<=shoreZ&&z>=28.84&&(d<1.73||Math.abs(x+2.35)<2.93&&z<=32.36);
    }
    function ground(x,z,meshFloor=false){
      if(Math.abs(z+41)<5.32&&Math.abs(x-74)<1.63)return 11+.264*(1-smooth(1.24,1.66,Math.abs(x-74)));
      if(passage(x,z))return 5.2+(Math.hypot(x-lipX-12,z-lipZ)<3.4?.106:0);
      if(x>51&&x<lipX&&Math.abs(z-glade48(x))<2.6)return surface(x,z);
      if(onBridge46(x,z,1.64))return deck46(x);
      if(x>shoreX&&bankPath52(x,z))return surface(x,z);
      // 聽經廊下面兩條路高低差一公尺，走路照畫面上的坡走，不會一腳踩空
      if(x>54&&x<63&&z>-46&&z<-37)return surface(x,z);
      if(Math.hypot(x-2,z+9)<7.6)return 1.75;const [dg]=dockInfo(x,z);if(dockDeck(x,z,dg))return 1.612;
      if(ferryPath(x,z)<2.12&&z>=shoreZ)return surface(x,z);const p=pavilion.worldToLocal(V(x,pavilion.position.y,z));const floorY=meshFloor?surface(x,z):h(x,z);return Math.hypot(p.x,p.z)<4.45?Math.max(floorY,15.09):floorY;}
    /* 主委 12/26 16:48「整張地圖有很多會卡的空氣牆…改為只有旁邊的大山坡度高才上不去」：
       下面這幾塊是大山以內的地方，坡再陡都走得上去；細竹子、矮石頭、樹枝也不擋（石頭和樹在 tools/lake-nav） */
    const INNER57=[[-57,56,36,87],[-78,-57,66,87],[34,62,-74,36],[62,72,-28,0],[-22,-4,-30,-13]],inner57=(x,z)=>INNER57.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d);
    // 北岸的地面依三角網格判定。只補這兩處，保留別處的山坡、樹石和支路。
    function navArea(bounds,open,test){
      const [l,r,n,s]=bounds;
      return {bounds,open,contains:(x,z)=>x>=l&&x<=r&&z>=n&&z<=s&&test(x,z)};
    }
    // 茶亭西側的山也有一段被舊的內圈矩形放行。沿坡腳收邊，保留平緩的地方。
    const northCliff=navArea([34,50,-74,-54],false,(x,z)=>grade(x,z)>.96);
    // 北岸小徑往坡側拓寬約一公尺，兩端漸收。上沿用連續曲線，避免沿三角面的小凹角卡步。
    const northBank=navArea([2,20,-75,-58],true,(x,z)=>{
      const edge=.64*x-74.65-1.03*smooth(3.5,10,x)*smooth(20,15,x);
      return z>=edge&&surface(x,z)>=.97;
    });
    // 格寬 .25，彎道上格心可比落腳處偏約 .23。只鬆開預算格，
    // 欄杆仍由 walkable 按腳下的精確橋寬判定。
    const bridgeDeck=navArea([8.5,40,-11,1],true,
      (x,z)=>x>=8.7-.125&&x<=shoreX+.125&&Math.abs(z-way46(x))<=1.51);
    const navAreas=[northCliff,northBank,bridgeDeck];
    // 只測洞壁與關上的石門。洞外的坡地可以抬高鏡頭跨過。
    function caveWall(x,z){
      const d=x-lipX,u=Math.abs(z-lipZ);
      if(d<0||d>21||u>8.6)return false;
      return d>=19.3||u>=span50(42+d)-.18||!!this.dyn?.some(block=>!block.low&&block(x,z));
    }
    function walkable(x,z){
      if(x<-28&&z<-34.2)return false;/* 小地圖左上角那一段不開放 */
      if(blossomTrees.some(([u,v])=>Math.hypot(x-u,z-v)<.372))return false;

      const d=x-lipX,u=Math.abs(z-lipZ);
      if(d>=0&&d<21&&u<8.6){
        if(d>18.41||u>span50(42+d)-.48)return false;
        if(d>8.1&&d<15.48&&u>3.39)return false;
        if(Math.hypot(u,d-16.35)<1.85)return false;
        for(const [at,k] of [[2.45,1.82],[6.3,1.82],[10.56,3.81],[14.62,3.81]])
          if(Math.hypot(d-at,u-k)<.56)return false;
        return true;
      }
      if(d<0&&d> -3.5&&Math.hypot(d+1.7,u-2.59)<.58)return false;
      if(d<0&&x>50&&Math.abs(z-glade48(x))<1.61)return true;
      if(d>=-1.5&&d<0&&u>=2.59&&u<8.6)return false;
      if(Math.hypot(x+47,z-58)<3.52||Math.hypot((x-11)*.85,z-59.8)<3.96||x>73.21&&x<74.79&&Math.abs(z+41)<4.94)return false;
      if(onBridge46(x,z)||x>shoreX&&bankPath52(x,z))return true;
      // 不讓岸邊小路和底下的湖床把欄杆外側又標成可以走。
      if(x>9.17&&onBridge46(x,z,2.04))return false;
      const rd=Math.hypot(x-2,z+9);if(rd<7.56)return rd>4.12&&rd<7.19;
      if(Math.abs(z-66)<.58&&Math.abs(x+24.5)>1.5&&Math.abs(x+24.5)<4.91||Math.hypot(x-53,z+19)<3.77)return false;
      const [dp]=pathInfo(x,z);const [dg]=dockInfo(x,z);
      if(x<-80||x>82&&Math.abs(z-glade48(x))>5||z<-85||z>88)return false;
      if((dg<1.53&&z>28.91&&z<=shoreZ)||(z>=shoreZ&&ferryPath(x,z)<1.66))return true;
      if(dockDeck(x,z,dg))return false;
      if(dp<2.59||Math.hypot(x-59,z+66)<5.2)return true;
      if(ground(x,z)<.97)return false;
      if(northCliff.contains(x,z))return false;
      if(inner57(x,z)||northBank.contains(x,z))return true;
      const a=(h(x+.45,z)-h(x-.45,z))/.9,b=(h(x,z+.45)-h(x,z-.45))/.9;
      return a*a+b*b<.93;
    }
    const sights=[[-17,81,-25,64,.08],[-.27,40.6,-11,-39,.066],[27,39,-8,-18,.085],[48,18,-30,-36,.11],[51,-30,-29,-58,.09],[60,-55,59,-66,.136]];
    landmarks.forEach((p,i)=>{const [x,z,a,b,pitch]=sights[i];p.marker=[p.x,p.z];Object.assign(p,{x,z,spot:['pass','dock','shore','pines','falls','tea'][i],access:[x,z],lookAt:[a,b],pitch});});
    for(const [spot,name,x,z,u,v,pitch] of [
      ['pagoda','霽月琉璃塔',21,way46(21),2,-9,.387],['lotus','青蓮曲橋',32,way46(32),13,-9,.081],
      ['moonGate','花窗月門',-24,72,-24.5,66,.10],['bell','聽雲鐘樓',48,-10,53,-19,.269],
      ['terrace','白玉環臺・觀日',2,-15,-23,-65,.072]
    ])landmarks.push({spot,name,x,z,marker:[u,v],access:[x,z],lookAt:[u,v],pitch});
    const view47=(spot,name,x,z,u,v,pitch)=>({spot,name,x,z,access:[x,z],marker:[u,v],lookAt:[u,v],pitch});
    landmarks.splice(0,landmarks.length,
      {...landmarks[8],x:-24.6,z:75,access:[-24.6,75],name:'松月花窗門'},
      {...view47('dock','霧汀烏篷渡',-1.23,34.2,3.9,30.75,.162),lookAt:[-4.2,-9]},view47('garden','松汀淺灣',27,39,22,22,-.12),view47('bamboo','聽竹幽徑',52.1,18,58,19.26,.079),
      landmarks[5],
      {...landmarks[6],name:'霽月琉璃塔・青蓮曲橋'},landmarks[9],
      view47('buddha','慈雲石佛',-37,58,-47,58,.275),
      view47('incense','松壑分泉',10.5,53,11,61,.132),
      view47('sutra','聽經廊',67,-40.5,74,-41,.148),
      view47('grotto','棲霞洞府',88.3,glade48(88.3),lipX,lipZ,.135),
      view47('plum50','疏影梅塢',-21.13,53.6,-14,55,.174),
      view47('orchid50','幽蘭石澗',51.62,-27,55.3,-27,-.164),
      view47('daisy50','晴汀雛菊原',26.4,43.8,27,49,-.158));
    // 鏟子只能落在岸上的土層，橋面、渡口、塔基、棧道上的高度不算泥地。
    function digSoil(x,z){
      if(onBridge46(x,z,1.65)||dockDeck(x,z,dockInfo(x,z)[0])||Math.hypot(x-2,z+9)<7.6||passage(x,z))return false;
      const y=surface(x,z);
      return y>waterY+.35&&Math.abs(ground(x,z,true)-y)<.08;
    }
    return {digSoil,partGrass,onLakeDispose(fn){skym.addEventListener('dispose',fn)},stand,inner:inner57,navAreas,caveWall,onCliff:northCliff.contains,bridgeRoute:Array.from({length:83},(_,i)=>[50-i*.5,way46(50-i*.5)]),route:anchors,dockRoute:[[dockAxis(45),45],[dockAxis(42),42],[dockAxis(40),40],...dockLine.map(a=>a.slice(0,2))],spawn:[-17,81],lookAt:[-25,64],ground,walkable,bounds:[-78,116,-85,88],insideBounds:(x,z)=>x<=78.75||x<lipX&&Math.abs(z-glade48(x))<8.6||passage(x,z),landmarks,onContextRestored(){waterUniforms.ready.value=0;pondReady.value=0;},
      update:(t,dt,camera,renderer)=>{
        if(shade70){shade70.ground=ground;shade70.on(renderer);}
        t=Number.isFinite(t)?t:0;skyTime.value=t;rush60+=(dt||0)*(window.LakeRush||0);drift60.value=t+rush60;clock50(dt);waterUniforms.time.value=t;fallTime.value=t;lod60(camera?.position);

        lightFireflies(renderer);
        boat.position.y=.58+Math.sin(t*.78)*.061;boat.rotation.z=.034*Math.sin(t*.81);
        if(camera?.position){sky.position.copy(camera.position);sky.updateMatrixWorld(true);}
        const eye=camera?.position;
        // Passing the gallery stirs the nearest drum, then it coasts to rest.
        if(eye){
          let changed=false;
          rotors.forEach((rot,i)=>{
            const z=-41+(i-3)*1.238,dist=Math.hypot(eye.x-74,eye.z-z);
            rot.v=Math.max(rot.v*Math.exp(-2.9*dt),.53*(1-smooth(.9,2.5,dist)));
            if(rot.v<.003&&!rot.turn)return;rot.turn=0;
            rot.phase+=rot.v*dt;
            for(const o of rolls)set(o,i,74,12.581,z,1,1,1,-Math.PI/2+rot.phase);
            changed=true;
          });
          if(changed)for(const o of rolls)o.instanceMatrix.needsUpdate=true;
        }
        const enclosed=eye&&eye.x>lipX+1.5&&passage(eye.x,eye.z)&&eye.y<8.17;
        if(!enclosed){reflectLake(camera,renderer);if(eye)reflectLake(camera,renderer,true);}
        for(let i=0;i<wings.length;i++){const a=t*.072+i*.117;wings[i].position.set(2+30*Math.cos(a),15.5+Math.sin(a*3)*1.62+i*.45,-9+34*Math.sin(a));wings[i].rotation.set(.09*Math.sin(t*4.8+i),-a,.17*Math.sin(t*4.1+i));}
      }};
  };
})();
