/* 暮星月環 (lunaria) ＋ 富士櫻夢 (hanami) — the game's adapter for three r128.
   Port of the delivered r174 modules (game/Headwear.js, Lunaria/src/{Wearable,Lunaria,StarTrail}.js,
   Hanami/src/{Wearable,Crystal,Glints,PetalTrail}.js). Same models, same shaders, same numbers; only what r128 lacks is changed:
   - r128's GLTFLoader skips KHR_materials_emissive_strength → the strength is put back on emissiveIntensity by hand
   - r128 samples every map with the first UV set → 暮星月環's silk glow map (TEXCOORD_1) is sampled with its own UV in the shader hook
   - vEmissiveMapUv / vMapUv (r151+) → vUv; colorspace_fragment (r154+) → encodings_fragment; removeFromParent (r129+) → parent.remove
   - r128's InstancedMesh.setColorAt makes its colour buffer from .count (0 here) → the buffer is made up front
   - fwidth() in the star shader needs the derivatives extension on WebGL1
   KHR_materials_specular (specular 0.6) has no r128 counterpart: r128 keeps its default specular.
   No own render loop, no preview canvas, no studio lights: the game's camera, lights and tone mapping are used. */
(function (scope) {
  'use strict';
  const base = new URL('.', document.currentScript?.src || document.baseURI);
  const URLS = { lunaria: 'LunariaGlowLite.glb', hanami: 'HanamiWalkLite.glb' };
  const WIDTH = { lunaria: .7696, hanami: .6555 }; /* (model brim width at scale 1) */
  const off = o => { if (o && o.parent) o.parent.remove(o); };
  const enc = s => s.split('#include <colorspace_fragment>').join('#include <encodings_fragment>');
  const shared = {};

  /* ---------- loading (one GLB per hat for the whole game) ---------- */
  function load(T, id) {
    if (!shared[id]) {
      shared[id] = (scope.MZ_PHONE ? new T.GLTFLoader().loadAsync(new URL(URLS[id].replace('.glb', '-ph.glb'), base).href).catch(() => new T.GLTFLoader().loadAsync(new URL(URLS[id], base).href)) : new T.GLTFLoader().loadAsync(new URL(URLS[id], base).href)).then(gltf => {
        const defs = gltf.parser && gltf.parser.json && gltf.parser.json.materials || [];
        const strength = {};
        defs.forEach(d => { const s = d.extensions && d.extensions.KHR_materials_emissive_strength; if (s && d.name) strength[d.name] = s.emissiveStrength; });
        const seen = new Set();
        gltf.scene.traverse(o => {
          if (!o.isMesh) return;
          o.userData.noMerge = 1; o.castShadow = false;
          if (o.geometry && o.geometry.attributes.uv2 && !o.geometry.attributes.emUv) o.geometry.setAttribute('emUv', o.geometry.attributes.uv2);
          for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
            if (!m || seen.has(m)) continue; seen.add(m);
            const k = strength[m.name] ?? strength[String(m.name).replace(/\.\d+$/, '')];
            if (k != null) m.emissiveIntensity = k;
            m.userData.noSnow = 1; m.userData.avG = 1; /* (no snow, no avatar soft-glow clone: the hat keeps its own materials) */
          }
        });
        return gltf;
      }).catch(err => { delete shared[id]; throw err; });
    }
    return shared[id];
  }

  /* ================= 暮星月環 — Lunaria.js ================= */
  function createLunaria(T, gltf) {
    const clip = gltf.animations.find(a => a.name === 'Moonrise');
    if (!clip) throw new Error('Expected a LunariaGlow GLB with the Moonrise animation.');
    const root = gltf.scene.clone(true);
    const group = root.getObjectByName('MoonFX');
    const ring = root.getObjectByName('Orbit');
    const moons = ring && ring.children.filter(n => /^Moon0[1-7]_/.test(n.name));
    if (!group || !ring || !moons || moons.length !== 7) throw new Error('The seven Lunaria moon nodes are required.');
    const owned = new Map();
    root.traverse(obj => {
      if (!obj.isMesh) return;
      const m = obj.material;
      if (!owned.has(m)) { const c = m.clone(); c.userData = { ...m.userData }; owned.set(m, c); }
      obj.material = owned.get(m);
    });
    const mix = new T.AnimationMixer(root);
    const action = mix.clipAction(clip).setLoop(T.LoopRepeat, Infinity).play();
    const tint = createNocturne(T, root);
    const tilt = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), .334);
    const camQ = new T.Quaternion(), localQ = new T.Quaternion();
    let disposed = false;
    function update(dt, camera) {
      if (disposed) return;
      mix.update(dt);
      tint(action.time);
      if (camera && group.visible) {
        camera.getWorldQuaternion(camQ);
        ring.getWorldQuaternion(localQ).invert().multiply(camQ).multiply(tilt);
        for (const orb of moons) orb.quaternion.copy(localQ);
      }
    }
    function dispose() {
      if (disposed) return;
      disposed = true;
      mix.stopAllAction(); mix.uncacheRoot(root);
      off(root);
      for (const m of owned.values()) m.dispose();
      owned.clear();
    }
    update(0);
    return { root, action, mix, update, dispose, setHalo(on) { group.visible = !!on; } };
  }
  function createNocturne(T, model) {
    const clock = { value: 0 }, seen = new Set(), emitters = [];
    model.traverse(obj => {
      if (!obj.isMesh || seen.has(obj.material)) return;
      const m = obj.material; seen.add(m);
      if (m.name.startsWith('Astral silk')) {
        m.onBeforeCompile = shader => {
          shader.uniforms.galacticTime = clock;
          shader.vertexShader = 'attribute vec2 emUv;\nvarying vec2 vEmUv;\n' + shader.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vEmUv = emUv;');
          shader.fragmentShader = 'uniform float galacticTime;\nvarying vec2 vEmUv;\n' + shader.fragmentShader.replace('#include <emissivemap_fragment>', `
        #ifdef USE_EMISSIVEMAP
         vec4 emissiveColor = texture2D( emissiveMap, vEmUv );
         emissiveColor.rgb = emissiveMapTexelToLinear( emissiveColor ).rgb;
         totalEmissiveRadiance *= emissiveColor.rgb;
         vec2 p = vEmUv - 0.5;
         float radius = length(p)*4.60;
         float azimuth = atan(p.x,p.y);
         float phase = galacticTime * 0.5235987756;
         float outR = smoothstep(1.0,1.16,radius);
         float path = mix(.655+.14*sin(azimuth*2.-.35)+.035*cos(4.*azimuth-.15),1.59+.156*sin(2.*azimuth+.5)+.07*sin(5.*azimuth+.9),outR);
         float pos = azimuth - phase * (2. - outR);
         float sweep = pow(.5+.5*cos(pos*2. + (radius-path)*2.5 + .3),5.);
         float tint = .5+.5*sin(2.*phase-azimuth*2.0);
         float wave = exp(-pow(abs(radius-path)/.16,2.));
         float fine = sin(354.*p.x + 781.*p.y);
         float pulse = .5+.5*cos(phase*5.+fine*4.);
         vec3 lightColor = mix(vec3(.40,.84,1.),vec3(1.,.43,.95),tint);
         float shine = (1.02 + .47*sweep + .235*pulse);
         totalEmissiveRadiance = totalEmissiveRadiance * shine
             + wave*(.049+.186*sweep)*lightColor
             + ((1.-outR)*.21+.094)*diffuseColor.rgb;
        #endif
       `);
        };
        m.customProgramCacheKey = () => 'LunariaGalaxy128';
      }
      if (m.name.startsWith('Honey moon')) {
        m.onBeforeCompile = shader => {
          shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', `
         #include <emissivemap_fragment>
         float rim=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);
         totalEmissiveRadiance *= (.63+.55*diffuseColor.g);
         totalEmissiveRadiance += rim*vec3(1.91,1.28,.71);
        `);
        };
        m.customProgramCacheKey = () => 'LunariaGold128';
      }
      if (m.name.startsWith('Lunar corona') || m.name.startsWith('Pearl scintillation') || m.name.startsWith('Motes_glow')) {
        m.blending = T.AdditiveBlending; m.depthWrite = false;
        if (m.name.startsWith('Lunar corona')) {
          m.onBeforeCompile = shader => {
            shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
         #ifdef USE_MAP
         vec2 kernel=(vUv-.5)*2.;
         float r=length(kernel);
         diffuseColor.a*=smoothstep(0.,1.,1.-r)*(.89*exp(-6.0*r*r)+.11);
         #endif
       `);
          };
          m.customProgramCacheKey = () => 'LunariaHalo128';
        }
      }
      if (/Honey moon|Lunar corona|Lunar filament|Ametrine|Iolite|Opal$/.test(m.name)) emitters.push({ m, gain: m.emissiveIntensity });
      m.needsUpdate = true;
    });
    return t => {
      clock.value = t;
      for (const { m, gain } of emitters) {
        const ph = t * .523598775598;
        m.emissiveIntensity = gain * (m.name.startsWith('Honey') ? (1.016 + .117 * Math.sin(3 * ph)) : m.name.startsWith('Lunar corona') ? (1.12 + .23 * Math.sin(3 * ph)) : (1.10 + .32 * Math.cos(4 * ph)));
      }
    };
  }

  /* ================= 暮星月環 — StarTrail.js ================= */
  const starVS = `
#include <common>
#include <logdepthbuf_pars_vertex>
attribute vec3 iCenter;
attribute vec4 iData;
attribute vec3 iTint;
varying vec2 coord;
varying vec3 tint;
varying float opacity;
varying float shape;
void main(){
  vec4 eye = viewMatrix * vec4(iCenter, 1.0);
  float a = iData.y;
  mat2 rot = mat2(cos(a), sin(a), -sin(a), cos(a));
  coord = position.xy;
  eye.xy += rot * coord * iData.x;
  gl_Position = projectionMatrix * eye;
  #include <logdepthbuf_vertex>
  tint = iTint;
  opacity = iData.z;
  shape = iData.w;
}`;
  const starFS = enc(`
varying vec2 coord;
varying vec3 tint;
varying float opacity;
varying float shape;
#include <logdepthbuf_pars_fragment>
float starDistance(vec2 p, float r, float inner){
  vec2 a=vec2(.8090169944,-.5877852523);
  vec2 b=vec2(-a.x,a.y);
  p.x=abs(p.x);
  p-=2.0*max(dot(a,p),0.0)*a;
  p-=2.0*max(dot(b,p),0.0)*b;
  p.x=abs(p.x);
  p.y-=r;
  vec2 edge=inner*vec2(-a.y,a.x)-vec2(0.,1.);
  float h=clamp(dot(p,edge)/dot(edge,edge),0.,r);
  return length(p-edge*h)*sign(p.y*edge.x-p.x*edge.y);
}
void main(){
  float d=length(coord);
  if(d>1.)discard;
  #include <logdepthbuf_fragment>
  vec2 p=abs(coord);
  float alpha;
  vec3 col;
  float beam = exp(-p.x*60.0-p.y*4.4) + exp(-p.y*60.0-p.x*4.4);
  float haze=exp(-d*d*5.7)*smoothstep(0.,.31,1.-d);
  if(shape<.5){
    float dist=starDistance(coord,.475,.478)-.012;
    float w=clamp(fwidth(dist)*.70,.010,.098);
    float solid=1.-smoothstep(-w,w,dist);
    float rim=solid*smoothstep(-.077-w,-.041+w,dist);
    float facet=cos(5.*atan(coord.x,coord.y)+.09);
    vec3 core=mix(tint*.89,tint*1.81+vec3(.175,.12,.12),smoothstep(-.08,.08,facet));
    vec3 metal=vec3(2.15,1.19,.39)*(.92+.16*facet);
    col=mix(core,metal,rim)+beam*vec3(1.4,1.21,1.)+exp(-d*d*50.)*vec3(1.1,.92,.72);
    col=mix(tint*1.65,col,solid);
    alpha=max(solid,.49*haze);
  }else if(shape<1.5){
    float crossD=sqrt(p.x)+sqrt(p.y);
    float facet=smoothstep(.02,.12,abs(coord.x-coord.y));
    float w=clamp(fwidth(crossD)*.56,.015,.11);
    float solid=1.-smoothstep(.68-w,.68+w,crossD);
    col=mix(tint*1.83,vec3(3.7,2.8,1.64),solid*(.6+.4*facet));
    alpha=min(1.,solid+.42*haze+.46*beam);
  }else{
    col=vec3(2.75)*tint;
    alpha=min(1.,1.16*exp(-d*d*20.)+.21*haze);
  }
  gl_FragColor=vec4(col,opacity*alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`);
  const smooth = f => (f = Math.max(0, Math.min(1, f)), f * f * (3 - 2 * f));
  const TAU = Math.PI * 2;
  const palette = [[1.0, .60, .19], [1.0, .82, .46], [.76, .45, 1.0], [1.0, .64, .32], [.62, .52, 1.0]];
  function createStarTrail(T, { world, driver, anchor, width = .77, seed = 0x51a7, capacity = 32, spacing = .123, minSpeed = .047, teleportDistance = 1.8, brightness = 1 } = {}) {
    capacity = Math.max(4, Math.min(128, capacity | 0));
    const max = capacity * 3;
    let randState = seed >>> 0;
    const random = () => { randState = (Math.imul(1664525, randState) + 1013904223) >>> 0; return randState / 4294967296; };
    const geom = new T.InstancedBufferGeometry();
    geom.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    geom.setIndex([0, 1, 2, 0, 2, 3]);
    const attr = (name, n) => { const a = new T.InstancedBufferAttribute(new Float32Array(n * max), n).setUsage(T.DynamicDrawUsage); geom.setAttribute(name, a); return a; };
    const centers = attr('iCenter', 3), states = attr('iData', 4), tints = attr('iTint', 3);
    const material = new T.ShaderMaterial({ vertexShader: starVS, fragmentShader: starFS, transparent: true, depthWrite: false, depthTest: true, blending: T.AdditiveBlending });
    material.extensions.derivatives = true; material.userData.noSnow = 1; material.userData.avG = 1;
    const mesh = new T.Mesh(geom, material);
    mesh.name = 'Lunaria • World starfall';
    mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.visible = false; geom.instanceCount = 0;
    mesh.raycast = () => {}; mesh.userData.noMerge = 1;
    world.add(mesh);
    const pool = Array.from({ length: capacity }, () => ({ alive: false }));
    const before = new T.Vector3(), body = new T.Vector3(), prevHat = new T.Vector3(), hat = new T.Vector3();
    let carry = 0, head = 0, emitted = 0, active = 0, disposed = false, live = true, lastRun = false, stillTime = 0;
    function sync() { driver.getWorldPosition(before); anchor.getWorldPosition(prevHat); lastRun = false; carry = 0; stillTime = 0; }
    function reset() { if (disposed) return; for (const s of pool) s.alive = false; head = active = geom.instanceCount = 0; mesh.visible = false; sync(); }
    function spawn(f, dx, dz, dt, groundY) {
      const s = pool[head]; head = (head + 1) % capacity;
      const back = .393 + .071 * random(), side = (random() - .5) * .22, tilt = (random() - .5) * .18;
      s.alive = true; s.t = dt * (1 - f);
      s.x = prevHat.x + (hat.x - prevHat.x) * f + width * (-dx * back + dz * side);
      s.y = prevHat.y + (hat.y - prevHat.y) * f + width * (-.052 + .091 * random());
      s.z = prevHat.z + (hat.z - prevHat.z) * f + width * (-dz * back - dx * side);
      s.vx = (-dx * (.043 + random() * .065) + dz * tilt) * width;
      s.vz = (-dz * (.043 + random() * .065) - dx * tilt) * width;
      s.vy = (.018 + random() * .113) * width;
      s.life = 1.24 + random() * .425;
      s.gravity = (.57 + random() * .25) * width;
      s.size = (.063 + .046 * random()) * width;
      s.color = palette[(emitted + Math.floor(random() * 2)) % palette.length];
      s.angle = (random() - .5) * .69;
      s.spin = (.45 + random() * 1.38) * (random() > .5 ? 1 : -1);
      s.phase = random() * TAU;
      s.shape = (emitted % 4 === 1) ? 1 : 0;
      s.floor = Number.isFinite(groundY) ? groundY : -Infinity;
      s.serial = ++emitted;
    }
    function update(dt, flags = {}) {
      if (disposed) return;
      if (!live || flags.teleported || !Number.isFinite(dt) || dt < 0 || dt > .3) { reset(); return; }
      if (!dt) return;
      driver.getWorldPosition(body); anchor.getWorldPosition(hat);
      const dx = body.x - before.x, dz = body.z - before.z, dist = Math.hypot(dx, dz);
      if (!Number.isFinite(dist) || dist > width * teleportDistance || Math.abs(body.y - before.y) > width * teleportDistance || hat.distanceTo(prevHat) > width * (teleportDistance + .35)) { reset(); return; }
      for (const s of pool) if (s.alive) s.t += dt;
      const moving = flags.moving !== false && flags.grounded !== false && dist > Math.max(1e-7 * width, minSpeed * width * dt);
      if (moving) {
        stillTime = 0;
        const step = spacing * width;
        if (!lastRun) carry = .57 * step;
        let next = step - carry;
        for (let n = 0; next <= dist + 1e-10 && n < capacity; n++, next += step) spawn(Math.min(1, next / dist), dx / dist, dz / dist, dt, flags.groundY);
        carry = Math.max(0, Math.min(step, step + dist - next));
        lastRun = true;
      } else {
        stillTime += dt;
        if (flags.moving === false || flags.grounded === false || stillTime > .12) { carry = 0; lastRun = false; }
      }
      before.copy(body); prevHat.copy(hat);
      let count = 0; active = 0;
      for (const s of pool) {
        if (!s.alive) continue;
        const t = s.t, life = t / s.life;
        const y = s.y + s.vy * t - .5 * s.gravity * t * t;
        if (life >= 1 || y <= s.floor) { s.alive = false; continue; }
        active++;
        const sway = (Math.sin(t * 4.31 + s.phase) - Math.sin(s.phase)) * .024 * width;
        const x = s.x + s.vx * t + sway, z = s.z + s.vz * t + sway * .42;
        const fade = smooth(t / .115) * (1 - smooth((life - .52) / .48)) * smooth((y - s.floor) / (.16 * width));
        const pulse = .87 + .13 * Math.sin(t * 7.4 + s.phase);
        const size = s.size * (1 - .50 * life) * pulse;
        const alpha = brightness * fade;
        centers.setXYZ(count, x, y, z); states.setXYZW(count, size, s.angle + s.spin * t, alpha, s.shape); tints.setXYZ(count, ...s.color); count++;
        for (let j = 0; j < 2; j++) {
          const q = s.phase + 2.46 * j + t * .92, r = width * (.024 + .052 * t + .016 * j);
          centers.setXYZ(count, x + r * Math.cos(q), y + width * (.018 + .059 * j + .041 * t), z + r * Math.sin(q));
          states.setXYZW(count, size * (j ? .245 : .37), q, alpha * (.56 + .29 * Math.sin(q * 3.4)) * (1 - life * .76), j ? 2 : 1);
          tints.setXYZ(count, ...(j ? s.color : palette[1])); count++;
        }
      }
      if (count) { centers.needsUpdate = states.needsUpdate = tints.needsUpdate = true; }
      geom.instanceCount = count; mesh.visible = count > 0;
    }
    function dispose() { if (disposed) return; reset(); disposed = true; off(mesh); geom.dispose(); material.dispose(); }
    sync();
    return { update, reset, dispose, mesh, stats: () => ({ active, emitted, instances: geom.instanceCount }), setEnabled(on) { live = !!on; reset(); } };
  }

  /* ================= 暮星月環 — Wearable.js ================= */
  function equipLunaria(T, { gltf, world, scene, driver, socket, seed = 0x51a7, trailOptions = {} }) {
    const hat = createLunaria(T, gltf);
    socket.add(hat.root);
    const anchor = hat.root.getObjectByName('HeadAnchor') || hat.root;
    hat.root.updateWorldMatrix(true, false);
    const worldWidth = .7696 * Math.abs(hat.root.getWorldScale(new T.Vector3()).x);
    const width = worldWidth > 0 && Number.isFinite(worldWidth) ? worldWidth : .7696;
    let trail;
    try { trail = createStarTrail(T, { width, seed, ...trailOptions, world, driver, anchor }); } catch (e) { hat.dispose(); throw e; }
    let disposed = false, hidden = false;
    const isAttached = () => { for (let n = hat.root; n; n = n.parent) { if (!n.visible || !n.scale.x || !n.scale.y || !n.scale.z) return false; if (n === scene) return true; } return false; };
    return {
      root: hat.root, action: hat.action, mix: hat.mix, setHalo: hat.setHalo, setTrail: trail.setEnabled, resetTrail: trail.reset, stats: trail.stats,
      update(dt, camera, loco = {}) {
        if (disposed) return;
        if (!Number.isFinite(dt) || dt < 0) { trail.reset(); return; }
        if (!isAttached()) { if (!hidden) trail.reset(); hidden = true; return; }
        if (hidden) { trail.reset(); hidden = false; }
        hat.update(dt, camera); trail.update(dt, loco);
      },
      dispose() { if (disposed) return; disposed = true; trail.dispose(); hat.dispose(); }
    };
  }

  /* ================= 富士櫻夢 — Crystal.js ================= */
  const gVS = `
#include <common>
#include <logdepthbuf_pars_vertex>
varying vec3 viewN;
varying vec3 loc;
varying vec3 eye;
varying vec3 dir;
void main(){
 loc=position;
 viewN=normalMatrix*normal;
 vec4 mv=modelViewMatrix*vec4(position,1.);
 eye=-mv.xyz;
 vec3 look=isPerspectiveMatrix(projectionMatrix)?normalize(eye):vec3(0.,0.,1.);
 dir=normalize((vec4(look,0.)*modelViewMatrix).xyz);
 gl_Position=projectionMatrix*mv;
 #include <logdepthbuf_vertex>
}`;
  const gShared = `
#include <common>
#include <logdepthbuf_pars_fragment>
uniform float uPhase;
varying vec3 viewN;
varying vec3 loc;
varying vec3 eye;
varying vec3 dir;
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 p){
 vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise2(vec2 p){
 vec2 a=floor(p), f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
}
float band(float x,float lo,float hi,float e){return smoothstep(lo-e,lo+e,x)*(1.-smoothstep(hi-e,hi+e,x));}
float sparkle(vec2 xy, float count, float order){
 vec2 pos=xy*count;
 vec2 cell=floor(pos);float h=hash(cell);
 vec2 s=abs(fract(pos)-vec2(.27+.46*h,.27+.46*hash(cell+4.)));
 float m=length(s);
 float l=.52+.48*sin(order*uPhase+h*82.);
 float a=.046+.128*l*l;
 float gleam=exp(-dot(s,s)*110.)*.39+exp(-m*86.);
 gleam+=(1.-smoothstep(.29*a,1.75*a,sqrt(s.x*s.y)*4.+s.x+1.08*s.y))*1.58;
 return gleam*pow(l,2.)*smoothstep(.38,.72,h);
}
void main(){
 #include <logdepthbuf_fragment>
 vec3 N=normalize(viewN);
 vec3 V=isOrthographic?vec3(0.,0.,1.):normalize(eye);
 float f=max(0.,dot(N,V));
 vec3 rgb=vec3(0.);float alpha=1.;
`;
  const gFinish = enc(`
 gl_FragColor=vec4(rgb,alpha);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`);
  const gGlass = `
 vec2 p=N.xy-vec2(V.xy)*f;
 float a=atan(p.x,p.y);
 float r=1.-f*f;
 float edge=1.-smoothstep(.04,.195,f);
 float frost=pow(1.-f,2.15);
 float localA=a+.09*dir.x+.011*sin(uPhase);
 float bright=band(localA,-.823,-.287,.016)*band(f,.48,.604,.011);
 bright+=.81*band(localA,-.694,-.304,.012)*band(f,.622,.675,.011);
 bright+=.84*band(localA,-.911,-.853,.007)*band(f,.505,.606,.013);
 bright+=.35*band(localA,-.198,.173,.018)*band(f,.445,.494,.013);
 bright+=.72*band(localA,.392,1.163,.018)*band(f,.334,.393,.012);
 bright+=.35*band(localA,.622,.908,.019)*band(f,.425,.453,.007);
 bright+=.68*band(localA,1.07,1.26,.021)*band(f,.499,.544,.012);
 bright+=.18*band(localA,-1.94,-1.1,.19)*band(f,.34,.458,.052);
 float rimL=.25+.75*pow(.5+.5*cos(5.*a+.4),1.3);
 float inner=exp(-sq((f-.279)/.022))*(.11+.84*rimL);
 float arc=exp(-sq((f-.425)/.058))*(.13+.23*rimL);
 float halo=exp(-sq((f-.155)/.107));
 float flash=pow(sat(dot(N,normalize(vec3(-.53,.731,.43)))),310.);
 float rim=clamp(edge+.92*inner+.45*arc,0.,1.);
 vec3 glaze=mix(vec3(.39,.45,1.),vec3(1.,.58,.78),.5+.5*sin(2.*a+13.*f));
 rgb=glaze*(.78+.61*halo)+vec3(.38,.23,.19)*arc;
 rgb=mix(rgb,vec3(2.34,1.61,1.02),edge*.98);
 rgb+=vec3(1.21,.92,.87)*(inner+.23*arc)+vec3(2.55,1.94,1.65)*bright+flash*1.63;
 alpha=clamp(.007+.405*frost+rim*.574+bright*.853+.33*flash+.119*arc,0.,1.);
`;
  const gSky = `
 vec3 s=normalize(loc-vec3(0.,1.,0.));
 float y=s.y;
 vec2 xy=vec2(atan(s.x,-s.z)*.31831,y);
 vec2 uv=vec2(xy.x*11.,y*20.);
 float n=noise2(uv)+.51*noise2(uv*2.35)+.21*noise2(uv*5.1);
 rgb=mix(vec3(.765,.493,.674),vec3(.221,.279,.653),smoothstep(-.25,.016,y+.052*n));
 rgb=mix(rgb,vec3(.065,.069,.275),smoothstep(-.081,.364,y+.054*n));
 rgb=mix(rgb,vec3(.033,.028,.118),smoothstep(.22,.99,y));
 rgb+=vec3(.53,.31,.39)*smoothstep(.82,1.45,n)*exp(-sq((y+.08)/.17));
 rgb+=vec3(.027,.025,.086)*noise2(uv*.38);
 float point=sparkle(xy*vec2(3.,1.),9.,3.)*.74+sparkle(xy*vec2(3.,1.),23.,5.)*.35;
 rgb+=point*vec3(1.81,1.29,1.09);
`;
  const gLake = `
 vec2 p=loc.xz;
 float valley=max(0.,.78-loc.y);
 vec2 sight=normalize(dir.xz+vec2(.00001));
 vec2 across=vec2(sight.y,-sight.x);
 vec2 q=vec2(dot(p,across),dot(p,sight)+valley*2.65);
 float flow=sin(uPhase*2.);
 float j=noise2(q*vec2(8.,93.)+vec2(.55*flow,.49*cos(3.*uPhase)));
 float k=noise2(q*vec2(18.,243.)+vec2(.83*cos(3.*uPhase),.48*flow));
 float m=noise2(q*vec2(47.,351.)+vec2(.76*sin(4.*uPhase),.52*cos(2.*uPhase)));
 float wave=.42*j+.38*k+.2*m;
 vec3 depth=mix(vec3(.069,.118,.361),vec3(.182,.397,.843),smoothstep(-.09,1.34,q.y));
 vec3 shore=vec3(.71,.406,.752);
 float env=noise2(p*3.+vec2(0.,flow*.3));
 float bank=abs(q.x)*.9+.21*env-.27*valley;
 float end=smoothstep(.57,1.076,bank);
 rgb=mix(depth,shore,end);
 rgb=mix(rgb,vec3(.51,.29,.684),smoothstep(1.1,1.73,q.y)*.7);
 vec2 r=p-.22*sight*valley+vec2(j-.5,k-.5)*vec2(.114,.058)-vec2(.0,-.228);
 float lateral=abs(dot(r,across));
 float along=dot(r,sight)+2.55*valley;
 float dist=lateral*1.6+along*.59;
 float mirror=(1.-smoothstep(.68,.978,dist+.135*k))*smoothstep(.01,.5,along);
 rgb=mix(rgb,vec3(.137,.141,.513),.51*mirror);
 rgb+=vec3(.57,.61,.86)*mirror*smoothstep(.582,.952,along)*smoothstep(.25,.82,wave);
 rgb*=.783+.422*wave;
 float ripple=smoothstep(.63,.833,wave)*smoothstep(.2,.81,env);
 rgb+=vec3(.41,.37,.45)*ripple;
 rgb+=vec3(.23,.17,.22)*j*sq(sin(11.*q.x+2.*q.y+wave));
 vec2 stars=q*vec2(1.,.335);
 float reflection=sparkle(stars,9.,5.)*2.6+sparkle(stars+vec2(.5,.2),16.,7.)*1.21;
 rgb+=vec3(2.23,1.34,1.81)*reflection;
`;
  function finishGlass(T, root) {
    const phase = { value: 0 }, owned = new Set(), materials = new Map();
    const shaders = { Crystal: gGlass, EveningSky: gSky, SpringLake: gLake, Aquamarine: gLake };
    const wl = root.getObjectByName('WindowLight'); if (wl) wl.visible = false;
    root.traverse(o => {
      if (!o.isMesh) return;
      const name = o.material.name, code = shaders[name];
      if (!code) return;
      if (!materials.has(name)) {
        const clear = name === 'Crystal';
        const m = new T.ShaderMaterial({ name, vertexShader: gVS, fragmentShader: gShared + code + gFinish,
          side: clear || name === 'EveningSky' ? T.FrontSide : T.DoubleSide, transparent: clear, depthWrite: !clear, uniforms: { uPhase: phase } });
        m.userData.noSnow = 1; m.userData.avG = 1;
        owned.add(m); materials.set(name, m);
      }
      o.material = materials.get(name);
      if (name === 'Crystal') o.renderOrder = 2;
    });
    const remove = addGlints(T, root.getObjectByName('HeadAnchor'), phase);
    return { update(t) { phase.value = t * Math.PI / 6; }, dispose() { remove(); owned.forEach(m => m.dispose()); owned.clear(); } };
  }

  /* ================= 富士櫻夢 — Glints.js ================= */
  function addGlints(T, anchor, phase) {
    const loc = [], params = [], vertices = [], indices = [];
    function add(x, y, z, r, p, speed) {
      const k = loc.length / 3;
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { loc.push(x, y, z); params.push(r, p, speed); vertices.push(a, b, 0); }
      indices.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    for (let i = 0; i < 14; i++) { const a = i * 2.4, h = .18 + .755 * ((i * .618 + .173) % 1), r = Math.sqrt(1. - h * h) * 1.115; add(Math.cos(a) * r, 1 + h, Math.sin(a) * r, .105 + (i % 4) * .011, i * 1.49, 3 + i % 3); }
    add(-1.012, 1.416, .065, .167, .414, 3); add(.945, 1.541, .17, .137, 2.44, 4); add(.39, 1.962, .239, .128, -1.91, 4);
    add(.008, .507, -1.748, .164, 1.97, 4); add(-.789, .75, -1.48, .097, 1.13, 3); add(.667, .526, -1.565, .09, 2.43, 4);
    add(.001, .524, 1.226, .123, 2.13, 3); add(1.152, .624, .747, .121, 3.02, 3); add(-1.125, .639, .76, .121, 1.4, 3);
    add(-1.08, -.242, 1.379, .09, 5.13, 4); add(-1.096, -.64, 1.391, .126, 2.73, 3); add(1.361, -.441, 1.142, .098, 3.1, 4);
    for (let i = 0; i < 28; i++) { const a = i * 2.39; add(1.451 * Math.sin(a), .374 + .034 * Math.sin(a * 13), 1.306 * Math.cos(a), .058 + .021 * (i % 3), i * 1.23, 3 + i % 4); }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    geo.setAttribute('anchor', new T.Float32BufferAttribute(loc, 3));
    geo.setAttribute('pulse', new T.Float32BufferAttribute(params, 3));
    geo.setIndex(indices);
    const mat = new T.ShaderMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false, uniforms: { uPhase: phase },
      vertexShader: `
    #include <common>
    #include <logdepthbuf_pars_vertex>
    attribute vec3 anchor;
    attribute vec3 pulse;
    varying vec2 coord;
    varying float light;
    uniform float uPhase;
    void main(){
      vec4 p=modelViewMatrix*vec4(anchor,1.);
      float mult=pow(.5+.5*cos(uPhase*pulse.z+pulse.y),3.);
      light=.028+.972*mult;
      p.xy+=position.xy*length(modelMatrix[0].xyz)*pulse.x*(.53+.47*mult);
      coord=position.xy;
      gl_Position=projectionMatrix*p;
      #include <logdepthbuf_vertex>
    }`,
      fragmentShader: enc(`
    #include <logdepthbuf_pars_fragment>
    varying vec2 coord;
    varying float light;
    void main(){
      #include <logdepthbuf_fragment>
      vec2 s=abs(coord);float d=length(s);
      float b=sqrt(s.x*1.29)+sqrt(s.y);
      float l=1.-smoothstep(.62,.791,b);
      float h=.32*exp(-dot(coord,coord)*6.7);
      float glint=(l+.5*exp(-d*15.)+h)*light;
      gl_FragColor=vec4(3.48,2.21,1.28,glint);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`) });
    mat.userData.noSnow = 1; mat.userData.avG = 1;
    const obj = new T.Mesh(geo, mat);
    obj.name = 'Pearl glints'; obj.frustumCulled = false; obj.renderOrder = 3; obj.raycast = () => {}; obj.userData.noMerge = 1;
    anchor.add(obj);
    return () => { off(obj); geo.dispose(); mat.dispose(); };
  }

  /* ================= 富士櫻夢 — PetalTrail.js ================= */
  function createPetalTrail(T, { world, driver, anchor, petal, width = .67, seed = 9231, capacity = 48, spacing = .086, teleportDistance = 1.8, minSpeed = .043 } = {}) {
    capacity = Math.min(128, Math.max(6, capacity | 0));
    const material = petal.material.clone();
    material.side = T.DoubleSide;
    if (material.emissive) material.emissive.setRGB(.468, .087, .197);
    material.emissiveIntensity = .89; material.morphTargets = false;
    material.userData.noSnow = 1; material.userData.avG = 1;
    const mesh = new T.InstancedMesh(petal.geometry, material, capacity);
    mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(capacity * 3), 3); /* (r128: made up front, see the top) */
    mesh.name = 'Hanami • walking petal trail';
    mesh.frustumCulled = false; mesh.raycast = () => {}; mesh.userData.noMerge = 1;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.count = 0; mesh.visible = false; world.add(mesh);
    const transform = new T.Object3D(), inverse = new T.Matrix4(), m = new T.Matrix4();
    const prev = new T.Vector3(), head = new T.Vector3(), now = new T.Vector3(), origin = new T.Vector3();
    const colors = [new T.Color(1, .96, .98), new T.Color(1, .56, .68), new T.Color(1, .87, .935), new T.Color(1, .69, .85)];
    const pool = Array.from({ length: capacity }, () => ({ live: false }));
    let rng = seed >>> 0, enabled = true, disposed = false, lastMove = false, cursor = 0, emitted = 0, idle = 0, carry = 0;
    const rand = () => { rng = (Math.imul(1664525, rng) + 1013904223) >>> 0; return rng / 4294967296; };
    function reset() { if (disposed) return; driver.getWorldPosition(prev); anchor.getWorldPosition(head); for (const p of pool) p.live = false; mesh.visible = false; mesh.count = 0; cursor = carry = idle = 0; lastMove = false; }
    function emit(f, dx, dz, dt, ground) {
      const p = pool[cursor]; cursor = (cursor + 1) % capacity;
      const back = .513 + .077 * rand(), lateral = (rand() - .5) * .28;
      p.x = head.x + (origin.x - head.x) * f + width * (-dx * back + dz * lateral);
      p.y = head.y + (origin.y - head.y) * f + width * (.018 + .077 * rand());
      p.z = head.z + (origin.z - head.z) * f + width * (-dz * back - dx * lateral);
      const wind = .024 + .106 * rand(), turn = .206 * (rand() - .5);
      p.vx = width * (-dx * wind + dz * turn); p.vz = width * (-dz * wind - dx * turn); p.vy = width * (-.023 + .142 * rand());
      p.g = (.488 + .238 * rand()) * width;
      p.sway = .024 + .052 * rand(); p.phase = tau * rand(); p.freq = 2.58 + 2.64 * rand();
      p.age = (1 - f) * dt; p.life = 1.47 + .502 * rand();
      p.floor = Number.isFinite(ground) ? ground : -Infinity;
      p.yaw = Math.atan2(dx, dz) + rand() * tau;
      p.spin = (1.08 + 2.245 * rand()) * (rand() > .5 ? 1 : -1);
      p.roll = tau * rand(); p.size = (1.15 + .75 * rand()) * width / 3.45;
      p.tint = colors[emitted % colors.length];
      p.live = true; emitted++;
    }
    const tau = Math.PI * 2;
    function update(dt, flags = {}) {
      if (disposed) return;
      if (!enabled || flags.teleported || !Number.isFinite(dt) || dt < 0 || dt > .3) { reset(); return; }
      if (!dt) return;
      driver.getWorldPosition(now); anchor.getWorldPosition(origin);
      const dx = now.x - prev.x, dz = now.z - prev.z, d = Math.hypot(dx, dz);
      if (!Number.isFinite(d) || d > teleportDistance * width || Math.abs(now.y - prev.y) > teleportDistance * width || origin.distanceTo(head) > width * (teleportDistance + .35)) { reset(); return; }
      for (const p of pool) if (p.live) p.age += dt;
      if (flags.moving !== false && flags.grounded !== false && d > width * Math.max(1e-7, minSpeed * dt)) {
        const step = spacing * width;
        if (!lastMove) carry = .62 * step;
        let next = step - carry;
        for (let n = 0; next <= d + 1e-10 && n < capacity; n++, next += step) emit(Math.min(1, next / d), dx / d, dz / d, dt, flags.groundY);
        carry = Math.max(0, Math.min(step, step + d - next)); lastMove = true; idle = 0;
      } else {
        idle += dt;
        if (idle > .12 || flags.moving === false || flags.grounded === false) { lastMove = false; carry = 0; }
      }
      prev.copy(now); head.copy(origin);
      mesh.updateWorldMatrix(true, false);
      inverse.copy(mesh.matrixWorld).invert();
      let n = 0;
      for (const p of pool) {
        if (!p.live) continue;
        const t = p.age, l = t / p.life, a = p.phase + p.freq * t;
        const y = p.y + t * (p.vy - .5 * t * p.g) + .012 * width * (Math.cos(a) - Math.cos(p.phase));
        if (l >= 1 || y <= p.floor) { p.live = false; continue; }
        const drift = width * p.sway;
        const x = p.x + t * p.vx + drift * (Math.sin(a) - Math.sin(p.phase));
        const z = p.z + t * p.vz + drift * (Math.cos(a) - Math.cos(p.phase)) * .86;
        const appear = smooth(t / .134) * (1 - smooth((l - .646) / .354)) * smooth((y - p.floor) / (.13 * width));
        const size = p.size * (.99 - .19 * l) * appear;
        transform.position.set(x, y, z);
        transform.rotation.set(.56 * Math.cos(1.41 * a) + .16, p.yaw + t * p.spin + .31 * Math.sin(a), p.roll + t * p.spin * .97, 'YXZ');
        transform.scale.setScalar(Math.max(1e-7, size)); transform.updateMatrix();
        mesh.setMatrixAt(n, m.multiplyMatrices(inverse, transform.matrix));
        mesh.setColorAt(n, p.tint); n++;
      }
      mesh.count = n; mesh.visible = !!n;
      if (n) { mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; }
    }
    reset();
    return { mesh, reset, update, stats: () => ({ active: mesh.count, emitted }),
      setEnabled(on) { if (enabled !== !!on) { enabled = !!on; reset(); } },
      dispose() { if (disposed) return; reset(); disposed = true; off(mesh); try { mesh.dispose && mesh.dispose(); } catch (e) {} material.dispose(); } };
  }

  /* ================= 富士櫻夢 — Wearable.js ================= */
  function equipHanami(T, { gltf, world, scene, driver, socket, trailOptions = {} }) {
    const root = gltf.scene.clone(true);
    const petals = root.getObjectByName('PetalFX'), clip = gltf.animations.find(c => c.name === 'Hanami');
    if (!petals || !clip) throw new Error('Use HanamiWalkLite.glb or HanamiWalk.glb');
    const mix = new T.AnimationMixer(root);
    const action = mix.clipAction(clip).setLoop(T.LoopRepeat, Infinity).play();
    const glass = finishGlass(T, root);
    socket.add(root);
    const anchor = root.getObjectByName('HeadAnchor');
    let trail = null, disposed = false, hidden = false;
    root.updateWorldMatrix(true, true);
    const w = 3.45 * Math.abs(anchor.getWorldScale(new T.Vector3()).x);
    try { trail = createPetalTrail(T, { width: w || .6555, ...trailOptions, world, driver, anchor, petal: root.getObjectByName('Hanabira01') }); } catch (err) { dispose(); throw err; }
    const attached = () => { for (let n = root; n; n = n.parent) { if (!n.visible || !n.scale.x || !n.scale.y || !n.scale.z) return false; if (n === scene) return true; } return false; };
    function update(dt, camera, loco = {}) {
      if (disposed) return;
      if (dt < 0 || !Number.isFinite(dt)) { trail && trail.reset(); return; }
      if (trail) {
        if (!attached()) { if (!hidden) trail.reset(); hidden = true; return; }
        if (hidden) { trail.reset(); hidden = false; }
        trail.update(dt, loco);
      }
      mix.update(dt); glass.update(action.time, camera);
    }
    function dispose() { if (disposed) return; mix.stopAllAction(); mix.uncacheRoot(root); trail && trail.dispose(); off(root); glass.dispose(); disposed = true; }
    update(0);
    return { root, mix, action, update, dispose, stats: () => trail ? trail.stats() : { active: 0, emitted: 0 },
      setPetals(on) { petals.visible = !!on; trail && trail.setEnabled(on); }, setTrail(on) { trail && trail.setEnabled(on); }, resetTrail() { trail && trail.reset(); }, setHalo() {} };
  }

  /* ================= the game's side: one slot per avatar (like TwinRavens.js) ================= */
  const entries = new WeakMap();
  const defaults = Object.freeze({ lunaria: { w: 1.08, y: .2, z: -.01 }, hanami: { w: .84, y: .17, z: 0 } });
  function setFit(hat, F) {
    const d = entries.get(hat); if (!d) return;
    F = { ...defaults[d.id], ...(F || {}) }; d.F = F;
    const k = (F.w > 0 ? F.w : defaults[d.id].w) / WIDTH[d.id];
    d.fit.position.set(F.x || 0, F.y ?? 0, F.z || 0);
    d.fit.rotation.set(F.rx || 0, F.ry || 0, F.rz || 0);
    d.fit.scale.set(k * (F.xs || 1), k * (F.ys || 1), k * (F.zs || 1));
    if (d.item) { d.item.resetTrail(); }
  }
  /* world: where the falling stars/petals live (a group of the main scene); scene: the main scene (to know the hat is really in the world) */
  function create(T, id, world, scene, F) {
    if (!URLS[id]) throw new Error('unknown headwear ' + id);
    const hat = new T.Group(), fit = new T.Group();
    hat.name = 'HeadwearSlot:' + id; fit.name = 'HeadwearFit'; hat.userData.noMerge = fit.userData.noMerge = 1; hat.add(fit);
    const d = { T, id, fit, world, scene, gltf: null, item: null, av: null };
    entries.set(hat, d); setFit(hat, F);
    d.release = () => dispose(hat); hat.addEventListener('removed', d.release);
    d.ready = load(T, id).then(g => { if (entries.get(hat) !== d) return null; d.gltf = g; return g; }).catch(err => { console.warn('頭飾載入失敗', id, err); return null; });
    return hat;
  }
  /* (12/20 03:01 主委「兩頂頭飾要自己微微發光 不要黑黑暗暗的」): every lit part also gives off a little of its own colour, so it never sinks into
     the game's night or shade. Added after the hat's own hooks (the silk's galaxy, the moons' rim), never instead of them. One shared strength. */
  const GLOW = { value: .3 };
  function glow(m) {
    if (!m || m.userData.hwGlow || !(m.isMeshStandardMaterial || m.isMeshPhysicalMaterial)) return;
    m.userData.hwGlow = 1;
    const prev = m.onBeforeCompile, key = m.customProgramCacheKey;
    m.onBeforeCompile = function (sh, r) {
      if (prev) prev.call(this, sh, r);
      sh.uniforms.uHwGlow = GLOW;
      sh.fragmentShader = 'uniform float uHwGlow;\n' + sh.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * uHwGlow;');
    };
    m.customProgramCacheKey = function () { return (key ? key.call(this) : '') + 'hwGlow'; };
    m.needsUpdate = true;
  }
  function build(d, av) {
    const T = d.T, opt = { gltf: d.gltf, world: d.world, scene: d.scene, driver: av.root, socket: d.fit };
    d.item = d.id === 'lunaria' ? equipLunaria(T, opt) : equipHanami(T, opt);
    d.item.root.traverse(o => { o.userData.noMerge = 1; if (o.isMesh) { o.castShadow = false; o.userData.hatModel = 1; for (const m of Array.isArray(o.material) ? o.material : [o.material]) glow(m); } });
    d.av = av;
  }
  /* call every frame, after the avatar moved; dt seconds */
  function update(av, dt, camera, flags) {
    const hat = av && av.accHead, d = hat && entries.get(hat); if (!d || !d.gltf) return null;
    if (!d.item) { if (!hat.parent) return null; hat.updateWorldMatrix(true, true); build(d, av); }
    d.item.update(Math.min(dt, .25), camera, flags || {});
    return d.item;
  }
  function dispose(hat) {
    const d = entries.get(hat); if (!d) return;
    entries.delete(hat); hat.removeEventListener('removed', d.release);
    if (d.item) d.item.dispose(); d.item = null;
    hat.remove(d.fit);
  }
  scope.MZHeadwear = Object.freeze({ create, update, dispose, setFit, defaults, ids: Object.keys(URLS),
    is: hat => entries.has(hat), glow: GLOW, ready: hat => entries.get(hat)?.ready ?? Promise.resolve(null), get: hat => entries.get(hat)?.item ?? null, preload: (T, id) => load(T, id) });
})(window);
