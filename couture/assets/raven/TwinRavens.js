/* Include once with <script src="./TwinRavens.js"></script> before the game's main IIFE.
   No own render loop. Only fetches its two sibling files on first equip.
   This adapter targets the global THREE + GLTFLoader used by Tianhou R12.1. */
(function (scope) {
  'use strict';
  const base = new URL('.', document.currentScript?.src || document.baseURI);
  const entries = new WeakMap();
  const defaults = Object.freeze({ w: .84, y: .205, z: -.014, xs: 1.065, zs: 1.055, es: 1.015, ey: -.04, ez: -.015, hc: .60 });
  let shared;
  function assets(T) {
    if (!shared) {
      shared = Promise.all([
        import(new URL('CrownFX.mjs', base).href),
        (window.MZ_PHONE ? new T.GLTFLoader().loadAsync(new URL('TwinRavens-ph.glb', base).href).catch(() => new T.GLTFLoader().loadAsync(new URL('TwinRavens.glb', base).href)) : new T.GLTFLoader().loadAsync(new URL('TwinRavens.glb', base).href))
      ]).catch(err => { shared = undefined; throw err; });
    }
    return shared;
  }

  function setFit(hat, values = {}) {
    const data = entries.get(hat);
    if (!data) return;
    const F = { ...defaults, ...values }, fit = data.fit;
    const width = F.w > 0 ? F.w : defaults.w;
    fit.position.set(F.x || 0, F.y ?? defaults.y, F.z || 0);
    fit.rotation.set(F.rx || 0, F.ry || 0, F.rz || 0);
    fit.scale.set(width*(F.xs||1), width*(F.ys||1), width*(F.zs||1));
    data.F = F;
    if (!data.fx) return;
    const group = data.fx.root.getObjectByName('FX_Halo').parent;
    // Preserve the animation's own translation by using its extra parent.
    group.scale.setScalar(F.es || 1);
    group.position.set(F.ex || 0, (F.ey || 0) + .513*(1-(F.es||1)),
                       (F.ez || 0) - .571*(1-(F.es||1)));
  }

  function create(T, world, values = {}, options = {}) {
    if (!T?.GLTFLoader || !world?.isObject3D) throw new Error('TwinRavens requires THREE.GLTFLoader and a scene.');
    const hat = new T.Group(), fit = new T.Group();
    hat.name = 'TwinRavensSlot'; fit.name = 'TwinRavensFit';
    hat.userData.noMerge = fit.userData.noMerge = 1;
    hat.add(fit);
    const data = { fit, fx: null };
    entries.set(hat, data);
    setFit(hat, values);
    function release() { dispose(hat); }
    data.release = release;
    hat.addEventListener('removed', release);
    data.ready = assets(T).then(([module, gltf]) => {
      if (entries.get(hat) !== data) return null;
      const fx = module.createCrownFX(T, gltf, world, options);
      data.fx = fx;
      const anchor = new T.Group(); anchor.name = 'HaloAdjust';
      anchor.add(fx.root.getObjectByName('FX_Halo'));
      fx.root.add(anchor);
      fx.root.position.set(0, -.60, .04);
      fx.root.traverse(o => {
        o.userData.noMerge = 1;
        if (!o.isMesh) return;
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
          m.userData.noSnow = 1;
        }
      });
      fx.root.getObjectByName('Crown').traverse(o => { if (o.isMesh) o.userData.hatModel = 1; });
      fit.add(fx.root);
      setFit(hat, data.F);
      if (typeof hat.userData.onReady === 'function') hat.userData.onReady();
      return fx;
    }).catch(err => {
      if (entries.get(hat) === data) {
        dispose(hat);
        if (typeof options.onError === 'function') options.onError(err);
        else console.error('TwinRavens load failed', err);
      }
      return null;
    });
    return hat;
  }

  function update(av, dt, actualGroundMovement) {
    const data = av?.accHead && entries.get(av.accHead);
    if (!data?.fx) return;
    if (!av.accHead.parent || av.root?.visible === false) {
      data.fx.resetTrail();
      return;
    }
    const step = actualGroundMovement ?? (av.walking && (av.flyCur || 0) < .3 && (av.seat ?? -1) < 0);
    data.fx.update(dt, !!step);
  }
  function dispose(hat) {
    const data = entries.get(hat);
    if (!data) return;
    entries.delete(hat);
    hat.removeEventListener('removed', data.release);
    data.fx?.dispose();
    hat.remove(data.fit);
  }
  scope.CoutureRaven = Object.freeze({
    create, update, dispose, setFit, defaults,
    ready: hat => entries.get(hat)?.ready ?? Promise.resolve(null),
    get: hat => entries.get(hat)?.fx ?? null
  });
})(window);
