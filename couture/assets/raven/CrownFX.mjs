/**
 * TwinRavens.glb · Three.js controller
 * One instance per equipped character. Reuses the GLTFLoader scene's GPU assets.
 *
 * const fx = createCrownFX(THREE, gltf, scene);
 * headSocket.add(fx.root);
 * // After moving/animating the character, once per frame:
 * fx.update(deltaSeconds, isWalking);
 * // When unequipping:
 * fx.dispose();
 */
export function createCrownFX(THREE, gltf, world, options = {}) {
  if (!gltf?.scene?.clone || !Array.isArray(gltf.animations) || !world?.isObject3D) {
    throw new TypeError('CrownFX requires a GLTFLoader result and an independent world Object3D.');
  }
  const { rate = 3, teleportWidths = 1.75, random = Math.random } = options;
  if (!Number.isFinite(rate) || rate <= 0 || !Number.isFinite(teleportWidths) ||
      teleportWidths <= 0 || typeof random !== 'function') {
    throw new TypeError('CrownFX expects positive rate and teleportWidths, and a random function.');
  }

  // Clone the hierarchy, retaining shared geometry, materials and textures.
  const root = gltf.scene.clone(true);
  const clips = new Map(gltf.animations.map(c => [c.name, c]));
  function requireClip(name) {
    const clip = clips.get(name);
    if (!clip || !(clip.duration > 0)) throw new Error('Missing crown animation: ' + name);
    return clip;
  }
  function requireNode(parent, name) {
    const node = parent.getObjectByName(name);
    if (!node) throw new Error('Missing crown node: ' + name);
    return node;
  }

  const halo = requireNode(root, 'FX_Halo');
  const anchor = requireNode(root, 'FX_Walk');
  anchor.visible = false; // The source hierarchy stays on the head. Instances fall in world space.
  const mixer = new THREE.AnimationMixer(root);
  // Run both tracks on the same clock so the weights can change at any phase.
  const idle = mixer.clipAction(requireClip('Pendants_Idle')).setEffectiveWeight(1).play();
  const stride = mixer.clipAction(requireClip('Pendants_Walk')).setEffectiveWeight(0).play();
  const orbit = mixer.clipAction(requireClip('Halo_Loop')).play();

  const trail = new THREE.Group();
  trail.name = 'CrownFX_Trail';
  const pool = [];
  const spare = [];
  const active = [];
  for (let i = 0; i < 14; ++i) {
    const id = String(i).padStart(2, '0');
    const feather = requireNode(anchor, 'Walk_' + id).clone(true);
    feather.visible = true;
    const clip = requireClip('Fall_' + id);
    const localMixer = new THREE.AnimationMixer(feather);
    const action = localMixer.clipAction(clip).setLoop(THREE.LoopOnce, 1);
    const holder = new THREE.Group();
    holder.name = 'FallAnchor_' + id;
    // Keep the entire anchor transform, including any inherited rotation and scale.
    holder.matrixAutoUpdate = false;
    holder.add(feather);
    const slot = { feather, holder, mixer: localMixer, action, duration: clip.duration, age: 0 };
    pool.push(slot);
    spare.push(slot);
  }
  world.add(trail);
  const snapshot = new THREE.Matrix4();
  let walking = false, paused = false, disposed = false, trailEnabled = true;
  let lastX = 0, lastY = 0, lastZ = 0, hasLast = false;
  let blend = 0, delay = 0, skipSpawn = false;

  function emit() {
    if (!spare.length) return;
    const index = Math.floor(random() * spare.length);
    const slot = spare[index];
    spare[index] = spare[spare.length - 1];
    spare.pop();
    active.push(slot);
    slot.holder.matrix.copy(snapshot);
    slot.holder.matrixWorldNeedsUpdate = true;
    slot.age = 0;
    trail.add(slot.holder);
    slot.action.reset().play();
    slot.mixer.update(0);
  }

  function retire(index) {
    const slot = active[index];
    slot.action.stop();
    trail.remove(slot.holder);
    active[index] = active[active.length - 1];
    active.pop();
    spare.push(slot);
  }

  function clearTrail() {
    while (active.length) retire(active.length - 1);
    delay = 0;
    hasLast = false;
  }

  function resetTrail() {
    clearTrail();
    skipSpawn = true;
  }

  function setWalking(value) { walking = Boolean(value); }
  function setPaused(value) { paused = Boolean(value); }
  function setHalo(value) {
    halo.visible = Boolean(value);
    orbit.paused = !halo.visible;
  }
  function setTrail(value) {
    trailEnabled = Boolean(value);
    if (!trailEnabled) clearTrail();
  }

  function update(dtSeconds, isWalking = walking) {
    if (disposed) return;
    setWalking(isWalking);
    if (paused || !(dtSeconds > 0) || !Number.isFinite(dtSeconds)) return;
    // Don't leave particles attached to a character that was hidden or removed.
    if (!root.parent) { clearTrail(); return; }
    for (let p = root; p; p = p.parent) {
      if (!p.visible) { clearTrail(); return; }
    }

    for (let i = active.length - 1; i >= 0; --i) {
      const slot = active[i];
      slot.age += dtSeconds;
      if (slot.age >= slot.duration) retire(i);
      else slot.mixer.update(dtSeconds);
    }

    // World can itself be a translated, rotated or rescaled game-layer group.
    // Snapshot the emitter parent, not the scale-zero mesh at frame zero.
    anchor.updateWorldMatrix(true, false);
    trail.updateWorldMatrix(true, false);
    snapshot.copy(trail.matrixWorld).invert().multiply(anchor.matrixWorld);
    const m = snapshot.elements;
    const x = m[12], y = m[13], z = m[14];
    const width = Math.hypot(m[0], m[1], m[2]); // Crown is one local unit wide.
    const jumped = hasLast && Math.hypot(x - lastX, y - lastY, z - lastZ) > teleportWidths * width;
    lastX = x; lastY = y; lastZ = z;
    hasLast = true;

    // A dropped frame, instant warp or pause must never emit a backlog.
    const moving = walking && width > 0 && dtSeconds <= 0.25 && !jumped && !skipSpawn;
    skipSpawn = false;
    blend += ((moving ? 1 : 0) - blend) * (1 - Math.exp(-dtSeconds / 0.14));
    if (blend < 1e-5) blend = 0;
    if (blend > 1 - 1e-5) blend = 1;
    idle.setEffectiveWeight(1 - blend);
    stride.setEffectiveWeight(blend);
    mixer.update(dtSeconds);

    if (!moving || !trailEnabled) {
      delay = 0; // Existing feathers still finish after walking stops.
      return;
    }
    delay -= dtSeconds;
    if (delay <= 0) {
      emit();
      delay = (0.75 + 0.5 * random()) / rate;
    }
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    clearTrail();
    for (const slot of pool) {
      slot.mixer.stopAllAction();
      slot.mixer.uncacheRoot(slot.feather);
    }
    mixer.stopAllAction();
    mixer.uncacheRoot(root);
    if (trail.parent) trail.parent.remove(trail);
    if (root.parent) root.parent.remove(root);
    // The loader / asset cache owns the shared GPU resources.
  }

  setHalo(options.halo ?? true);
  setTrail(options.trail ?? true);
  return { root, update, setWalking, setPaused, setHalo, setTrail, resetTrail, dispose };
}
