'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { stepCar, collide, stepProp, WORLD_RADIUS } from '../lib/drive.js';
import { meta, places } from '../lib/projects.js';
import { SIZE, grassAt, heightAt, lakes, lamps, lanterns, pitch, shoreAt } from '../lib/terrain.js';
import { guess, levels, nextDown, saved } from '../lib/quality.js';
import { TiltShift, foliageMaterial, groundMaterial, leafCluster, makeGrass, makeLeaves, makeMask, shared, times, toon, voidMaterial, waterMaterial } from './shading';
import { boardTexture, crown, makeBall, makeBench, makeBoard, makeCar, makeCrate, makeFence, makeGoal, makeLamp, makeLantern, makeWord, markerTexture, trunkGeometry } from './props';
import { buildStation } from './stations';

const colorOf = (id) => meta[id]?.color ?? (id === 'contact' ? '#ff5d6c' : '#5fd8ff');
const START = { x: 0, z: 6 };

const meshesIn = (root) => { const list = []; root.traverse((o) => { if (o.isMesh) list.push(o); }); return list; };

// One draw call per material for meshes that never move apart from each other.
function mergeStatic(root, meshes = meshesIn(root)) {
  const byMaterial = new Map();
  root.updateMatrixWorld(true);
  meshes.forEach((o) => {
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.deleteAttribute('uv');
    g.applyMatrix4(o.matrixWorld);
    byMaterial.set(o.material, [...(byMaterial.get(o.material) ?? []), g]);
  });
  const out = new THREE.Group();
  for (const [material, list] of byMaterial) {
    const mesh = new THREE.Mesh(mergeGeometries(list), material);
    mesh.castShadow = mesh.receiveShadow = true;
    out.add(mesh);
  }
  meshes.forEach((o) => o.removeFromParent());
  return out;
}

// Plays a station's animation to find the parts that never move, then merges those.
function mergeStill({ group, tick }) {
  const meshes = meshesIn(group), poses = [0.7, 1.9, 3.3, 5.2, 8.1].map((t) => { tick?.(t); group.updateMatrixWorld(true); return meshes.map((m) => m.matrixWorld.elements.join()); });
  group.add(mergeStatic(group, meshes.filter((m, i) => !m.children.length && poses.every((p) => p[i] === poses[0][i]))));
}

function blobTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d'), fade = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  fade.addColorStop(0, '#fff'); fade.addColorStop(0.55, '#aaa'); fade.addColorStop(1, '#000');
  g.fillStyle = fade; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export default function World({ input, api, names, onNear, onGoal, onFlat }) {
  const canvasRef = useRef(null);
  const live = useRef({});
  live.current = { onNear, onGoal, onFlat };

  useEffect(() => {
    const small = innerWidth < 700, chosen = saved();
    let renderer, auto = chosen === 'auto', level, gpuName, frames = 0, spent = 0;
    try {
      // Read the chip's name from a throwaway context: antialiasing must be decided before the real one exists.
      const probe = document.createElement('canvas').getContext('webgl2', { powerPreference: 'high-performance' });
      const info = probe.getExtension('WEBGL_debug_renderer_info');
      gpuName = probe.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : probe.RENDERER);
      level = auto ? guess(gpuName, { phone: small, memory: navigator.deviceMemory }) : chosen;
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      if (!level) throw new Error('software rendering');
      renderer = new THREE.WebGLRenderer({ canvas: canvasRef.current, antialias: small && level === 'low', powerPreference: 'high-performance' });
    } catch { live.current.onFlat(); return; } // no usable graphics: the map still opens every project
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.NeutralToneMapping;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0b0716');
    scene.fog = new THREE.Fog('#ffffff', 58, 125);
    scene.fog.color = shared.uFog.value;
    const sun = new THREE.DirectionalLight('#ffffff', 1); // its colour lives in the shader
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.04;
    Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, far: 120 });
    scene.add(sun, sun.target);
    const camera = new THREE.PerspectiveCamera(34, 1, 1, 300);

    // Island, water and the void outside the reveal circle.
    const mask = makeMask(level === 'high' ? 384 : 256);
    const flatPlane = (size, segments, material, y) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size, segments, segments).rotateX(-Math.PI / 2), material);
      m.position.y = y;
      scene.add(m);
      return m;
    };
    const ground = flatPlane(SIZE, 220, groundMaterial(), 0), at = ground.geometry.attributes.position;
    for (let i = 0; i < at.count; i++) at.setY(i, heightAt(at.getX(i), at.getZ(i)));
    ground.geometry.computeVertexNormals();
    ground.receiveShadow = true;
    flatPlane(700, 1, waterMaterial(), -0.25);
    const outside = flatPlane(700, 1, voidMaterial(), -2.2);
    const lawn = makeGrass(small ? 45000 : 120000, 48), flying = makeLeaves(small ? 60 : 160, 30);
    scene.add(lawn, flying);

    // Places.
    const solids = lakes.map((l) => ({ x: l.x, z: l.z, r: l.r - 2.2 })), stations = [];
    const markerMap = markerTexture(), still = new THREE.Group();
    for (const { id, x, z } of places) {
      const group = new THREE.Group(), board = makeBoard(), station = buildStation(id);
      mergeStill(station);
      group.position.set(x, 0, z);
      board.group.position.set(x, 0, z - 5.4);
      still.add(board.group);
      board.face.position.z -= 5.4;
      station.group.position.z = -1.2;
      const marker = new THREE.Sprite(new THREE.SpriteMaterial({ map: markerMap, toneMapped: false, depthTest: false }));
      marker.position.set(0, 1.4, 3.6);
      group.add(board.face, station.group, marker);
      scene.add(group);
      solids.push({ x, z: z - 1.2, r: 3.3 }, ...[-4.5, 0, 4.5].map((dx) => ({ x: x + dx, z: z - 5.4, r: 0.6 })));
      stations.push({ id, x, z, group, marker, face: board.face, tick: station.tick });
    }
    let boardJob = 0;
    api.current.setNames = async (map) => {
      const job = ++boardJob, family = getComputedStyle(document.documentElement).getPropertyValue('--font-display') || 'sans-serif';
      await Promise.all([document.fonts.load(`700 100px ${family}`), document.fonts.load('800 50px Raleway')]).catch(() => {});
      if (job !== boardJob) return; // language switched again, or unmounted
      stations.forEach(({ id, face }, i) => { face.material.map.dispose(); face.material.map = boardTexture(String(i + 1), map[id], colorOf(id), family); });
    };
    api.current.setNames(names);

    // Street furniture, merged.
    const put = (object, x, z, turn = 0, r = 0.5) => { object.position.set(x, 0, z); object.rotation.y = turn; still.add(object); solids.push({ x, z, r }); };
    lamps.forEach((l, i) => put(makeLamp(), l.x, l.z, i));
    lanterns.forEach((l, i) => put(makeLantern(), l.x, l.z, i % 2 ? 0.3 : -0.3));
    for (const a of [78, 102, 138, 162, 198, 222, 258, 282, 318]) { const r = a * Math.PI / 180, x = Math.sin(r) * 13.4, z = -Math.cos(r) * 13.4; put(makeBench(), x, z, Math.atan2(-x, -z), 1); }
    for (const l of lakes) for (const s of [-0.055, 0.055]) { const a = Math.atan2(l.x, l.z) + s, x = Math.sin(a) * 37.4, z = Math.cos(a) * 37.4; put(makeFence(), x, z, Math.atan2(-x, -z), 0.8); }
    const goal = makeGoal();
    goal.position.set(pitch.x, 0, pitch.z - 4.6);
    still.add(goal);
    for (const s of [-1, 1]) solids.push({ x: pitch.x + s * 2.6, z: pitch.z - 4.6, r: 0.2 });
    scene.add(mergeStatic(still));

    // Plants and stones: a fixed seed, so the island is the same on every visit.
    let seed = 11;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const spots = [];
    const scatter = (count, gap, ok) => {
      const found = [];
      for (let tries = 0; found.length < count && tries < count * 40; tries++) {
        const a = random() * Math.PI * 2, d = 12 + Math.sqrt(random()) * 72, x = Math.sin(a) * d, z = Math.cos(a) * d;
        if (!ok(x, z) || spots.some((s) => Math.hypot(s.x - x, s.z - z) < gap + s.gap)) continue;
        const spot = { x, z, gap, s: 0.8 + random() * 0.55, turn: random() * 7 };
        spots.push(spot); found.push(spot);
      }
      return found;
    };
    for (const l of [...lamps, ...lanterns]) spots.push({ ...l, gap: 1 });
    const leafy = (x, z) => grassAt(x, z) > 0.95 && Math.hypot(x, z) > 16;
    const trees = scatter(small ? 60 : 85, 2, leafy), bushes = scatter(small ? 70 : 130, 1, leafy);
    const stones = scatter(150, 0.3, (x, z) => shoreAt(x, z) > 1.5 && places.every((p) => Math.hypot(x - p.x, z - p.z) > 8));
    const dummy = new THREE.Object3D(), tint = new THREE.Color(), palette = ['#ff6f83', '#ff6f83', '#ffb52b', '#f2452e', '#ff8a3a'];
    const instanced = (geometry, material, items) => { // items: [x, y, z, scale, turn, colour?]
      const m = new THREE.InstancedMesh(geometry, material, items.length);
      items.forEach(([x, y, z, s, turn, colour], i) => {
        dummy.position.set(x, y, z); dummy.scale.setScalar(s); dummy.rotation.y = turn; dummy.updateMatrix();
        m.setMatrixAt(i, dummy.matrix);
        if (colour) m.setColorAt(i, tint.set(colour).offsetHSL((random() - 0.5) * 0.025, 0, (random() - 0.5) * 0.06));
      });
      m.castShadow = m.receiveShadow = true;
      m.frustumCulled = false;
      scene.add(m);
      return m;
    };
    instanced(trunkGeometry(), toon('#7a4a66'), trees.map((t) => [t.x, 0, t.z, t.s, t.turn]));
    const foliage = instanced(leafCluster(small ? 60 : 90), foliageMaterial(), [
      ...trees.flatMap((t) => { const colour = palette[Math.floor(random() * palette.length)], c = Math.cos(t.turn), s = Math.sin(t.turn); return crown.map(([x, y, z, r]) => [t.x + (x * c + z * s) * t.s, y * t.s, t.z + (z * c - x * s) * t.s, r * t.s, random() * 7, colour]); }),
      ...bushes.map((b) => [b.x, 0.55 * b.s, b.z, b.s * 1.1, b.turn, random() < 0.7 ? '#e8b92f' : '#ff8a5c']),
    ]);
    instanced(new THREE.DodecahedronGeometry(0.36).scale(1.2, 0.7, 1), toon('#ffdcd6'), stones.map((s) => [s.x, 0.08, s.z, s.s, s.turn]));
    trees.forEach((t) => solids.push({ x: t.x, z: t.z, r: 0.45 * t.s }));

    // Things the truck can knock around.
    const props = [];
    const prop = (object, x, z, shape, r, turn = 0) => {
      object.position.set(x, shape.ball ?? shape.half.y, z);
      object.rotation.y = turn;
      scene.add(object);
      props.push({ ...shape, r, object, p: object.position, q: object.quaternion, home: object.position.clone(), turn, v: new THREE.Vector3(), spin: new THREE.Vector3(), awake: false });
    };
    const word = (text, scale, z) => makeWord(text, scale).forEach(({ mesh, x }) => {
      mesh.geometry.computeBoundingBox();
      const half = mesh.geometry.boundingBox.getSize(new THREE.Vector3()).divideScalar(2);
      prop(mesh, x, z, { half }, Math.max(half.x, 0.6));
    });
    word('ANGGA', small ? 0.42 : 0.62, small ? -5.4 : -7.4); // phones are narrow
    word('FIRMANSYAH', small ? 0.27 : 0.4, -3);
    for (const [x, z, turn] of [[8.2, 3.4, 0.2], [9.3, 4.9, 0.9], [7.4, 5.2, 1.3], [-9, 2, 0.4], [-8, 3.6, 1], [16, 12, 0.5], [-20, -13, 0.2], [30, 6, 0.8], [-29, 22, 0.3], [4, 60, 0.5], [-3, 59, 1.1]]) prop(makeCrate(), x, z, { half: new THREE.Vector3(0.6, 0.6, 0.6) }, 0.75, turn);
    prop(makeBall(), pitch.x, pitch.z + 1.5, { ball: 0.75 }, 0.75);
    const football = props.at(-1);
    const resetProp = (o) => { o.p.copy(o.home); o.q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), o.turn); o.v.set(0, 0, 0); o.spin.set(0, 0, 0); o.awake = false; };

    const { car, body, wheels } = makeCar();
    for (const part of [body, ...wheels.map((w) => w.wheel)]) part.add(mergeStatic(part));
    scene.add(car);

    // Soft dark spots that stand in for real shadows on the low level.
    const blobGeometry = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), blobMaterial = new THREE.MeshBasicMaterial({ color: '#4a1550', alphaMap: blobTexture(), transparent: true, opacity: 0.75, depthWrite: false });
    const blobs = instanced(blobGeometry, blobMaterial, solids.slice(lakes.length).map((s) => [s.x + 0.3, 0.05, s.z - 0.2, s.r * 1.3 + 0.6, 0]));
    const carBlob = new THREE.Mesh(blobGeometry, blobMaterial);
    carBlob.scale.set(2.5, 1, 3.4);
    carBlob.position.y = 0.07;
    car.add(carBlob);
    for (const b of [blobs, carBlob]) { b.castShadow = b.receiveShadow = false; b.renderOrder = 1; }
    const state = { ...START, heading: Math.PI, speed: 0 };
    api.current.car = state;
    const aim = new THREE.Vector3(), aim2 = new THREE.Vector3(), focus = new THREE.Vector3(state.x, 0, state.z), view = { zoom: 1, intro: 0.7 };

    // GSAP drives the shader uniforms: the reveal circle and the time of day.
    const { uReveal, uCenter } = shared, far = () => 70 * view.zoom * (camera.aspect < 1 ? 1.8 : 1);
    let started = false, ready = false, gone = false, trip;
    const openWorld = (duration) => gsap.to(uReveal, { value: far(), duration, ease: 'power2.in', overwrite: true, onComplete: () => { uReveal.value = 1000; } });
    uReveal.value = 0;
    uCenter.value.set(state.x, state.z);
    api.current.start = () => {
      if (started) return;
      started = true;
      if (!ready) return; // opens as soon as the shaders are compiled
      openWorld(1.9);
      gsap.to(view, { intro: 1, duration: 2.4, ease: 'power3.inOut' });
      gsap.fromTo(body.position, { y: 0.9 }, { y: 0, duration: 1, ease: 'bounce.out' });
    };
    api.current.go = (id, arrived) => {
      const p = places.find((q) => q.id === id);
      if (!ready) return arrived?.();
      api.current.start();
      trip?.kill();
      uCenter.value.set(state.x, state.z);
      trip = gsap.timeline()
        .fromTo(uReveal, { value: Math.min(uReveal.value, far() * 0.6) }, { value: 0, duration: 0.6, ease: 'power2.out', overwrite: true })
        .add(() => {
          Object.assign(state, p ? { x: p.x, z: p.z + 6.4 } : START, { heading: Math.PI, speed: 0 });
          if (!p) props.forEach(resetProp);
          focus.set(state.x, 0, state.z);
          uCenter.value.set(state.x, state.z);
          openWorld(1.3);
          arrived?.();
        });
    };
    const setEra = (next, duration) => {
      const { sun: s, shade, fog, edge, night } = times[next], to = (uniform, hex) => { const { r, g, b } = new THREE.Color(hex); gsap.to(uniform.value, { r, g, b, duration, ease: 'sine.inOut', overwrite: true }); };
      to(shared.uSun, s); to(shared.uShade, shade); to(shared.uFog, fog); to(shared.uEdge, edge);
      gsap.to(shared.uNight, { value: night, duration, ease: 'sine.inOut', overwrite: true });
    };
    setEra(0, 0);
    api.current.setEra = (i) => setEra(i, 2.5);

    let q, scale = 1;
    const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType }));
    const tilt = new ShaderPass(TiltShift);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.28, 0.5, 1));
    composer.addPass(tilt);
    composer.addPass(new OutputPass());
    const resize = () => {
      const w = innerWidth, h = innerHeight, ratio = Math.min(devicePixelRatio, small ? q.phoneRatio : q.ratio) * scale;
      renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
      if (q.post) { composer.setPixelRatio(ratio); composer.setSize(w, h); }
      else composer.setSize(1, 1);
      tilt.uniforms.uPixel.value.set(1 / w, 1 / h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const applyLevel = (name) => {
      level = name;
      q = levels[name];
      // The scene is always drawn into the second buffer, so only that one needs antialiasing.
      composer.renderTarget2.samples = small ? Math.min(q.samples, 2) : q.samples;
      composer.renderTarget2.dispose();
      sun.castShadow = q.shadow > 0;
      sun.shadow.mapSize.setScalar(small ? Math.min(q.shadow, 1024) || 1 : q.shadow || 1);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
      renderer.shadowMap.autoUpdate = false;
      lawn.userData.thin(small ? q.grass * 0.375 : q.grass, small ? 34 : q.reach);
      flying.geometry.instanceCount = small ? q.flying * 0.375 : q.flying;
      foliage.geometry.setDrawRange(0, Math.round((foliage.geometry.index.count / 6) * q.cards) * 6);
      carBlob.visible = !q.shadow;
      resize();
      frames = -20; spent = 0; // let the switch settle before measuring again
    };
    applyLevel(level);
    api.current.setQuality = (name) => {
      auto = name === 'auto';
      scale = 1;
      applyLevel(auto ? guess(gpuName, { phone: small, memory: navigator.deviceMemory }) ?? 'low' : name);
    };
    addEventListener('resize', resize);
    const canvas = canvasRef.current;
    const wheel = (e) => { view.zoom = THREE.MathUtils.clamp(view.zoom + e.deltaY * 0.0008, 0.6, 1.5); };
    canvas.addEventListener('wheel', wheel, { passive: true });

    let near = null, scored = false, shiftX = 0, shiftY = 0, last = 0, count = 0;
    const idle = {}, timer = new THREE.Timer();
    const loop = (now) => {
      if (q.fps) { // steady cap: carry the remainder over, so any refresh rate averages out right
        const step = 1000 / q.fps;
        if (now - last < step - 1) return;
        last = Math.max(last + step, now - step);
      }
      timer.update(now);
      const raw = timer.getDelta(), dt = Math.min(raw, 0.05);
      const time = (shared.uTime.value += dt);
      // Every two seconds: publish the frame rate and, on Auto, step down if it is too slow.
      if (started && raw < 0.5 && ++frames > 0 && (spent += raw) > 2) {
        const ms = (spent / frames) * 1000;
        api.current.stats = { fps: Math.round(1000 / ms), level, width: canvas.width, height: canvas.height };
        frames = spent = 0;
        if (auto && ms > q.slow) {
          if (nextDown[level]) applyLevel(nextDown[level]);
          else if (scale > 0.65) { scale -= 0.15; resize(); }
        }
      }

      const controls = started && !api.current.paused ? input.current : idle, steer = controls.steer ?? 0;
      const fx = state.x, fz = state.z, before = state.speed;
      stepCar(state, controls, dt);
      collide(state, solids);
      car.position.set(state.x, heightAt(state.x, state.z), state.z);
      car.rotation.y = state.heading;
      const ease = Math.min(1, dt * 8);
      body.rotation.z += (steer * state.speed * 0.007 - body.rotation.z) * ease;
      body.rotation.x += (THREE.MathUtils.clamp((before - state.speed) / Math.max(dt, 0.001) * 0.003, -0.08, 0.08) - body.rotation.x) * ease;
      const rolled = Math.hypot(state.x - fx, state.z - fz) * Math.sign(state.speed);
      for (const w of wheels) { w.wheel.rotation.x += rolled / 0.6; if (w.front) w.pivot.rotation.y += (-steer * 0.5 - w.pivot.rotation.y) * ease; }

      for (const o of props) {
        const dx = o.p.x - state.x, dz = o.p.z - state.z, d = Math.hypot(dx, dz) || 1;
        if (d < o.r + 1.4 && o.p.y < 2.6 && Math.abs(state.speed) > 0.5) {
          const force = Math.abs(state.speed) * (o.ball ? 1.15 : 0.75) + 2;
          o.v.set((dx / d) * force, (o.ball ? 1 : 2) + force * 0.2, (dz / d) * force);
          o.spin.set(dz, (dx - dz) * 0.3, -dx).multiplyScalar(2.6 / d);
          o.awake = true;
          state.speed *= 0.95;
        }
        stepProp(o, heightAt, dt);
        if (Math.hypot(o.p.x, o.p.z) > WORLD_RADIUS + 6 || shoreAt(o.p.x, o.p.z) < -1.5) resetProp(o); // fell in the water
      }
      const inGoal = Math.abs(football.p.x - pitch.x) < 2.5 && football.p.z < pitch.z - 4.8 && football.p.z > pitch.z - 7 && football.p.y < 2.6;
      if (inGoal && !scored) { live.current.onGoal(); gsap.delayedCall(1.6, () => { resetProp(football); scored = false; }); scored = true; }

      let found = null;
      for (const s of stations) {
        const d = Math.hypot(state.x - s.x, state.z - s.z);
        if (d < 8.5) found = s.id;
        s.group.visible = d < 75 * view.zoom && d - 9 < uReveal.value;
        s.marker.position.y = 1.5 + Math.sin(time * 2.4 + s.x) * 0.12;
        if (d < 50) s.tick?.(time);
      }
      if (started && found !== near) {
        for (const s of stations) if (s.id === found || s.id === near) { const k = s.id === found ? 1.7 : 1; gsap.to(s.marker.scale, { x: k, y: k, duration: 0.5, ease: 'back.out(3)', overwrite: true }); }
        near = found;
        live.current.onNear(found);
      }

      const spot = stations.find((s) => s.id === near); // at a place, frame its billboard too
      aim.copy(car.position);
      if (spot) aim.lerp(aim2.set(spot.x, 0, spot.z), 0.55);
      focus.lerp(aim, 1 - Math.exp(-dt * 4));
      const k = view.zoom * view.intro * (camera.aspect < 1 ? 1.8 : 1);
      camera.position.set(focus.x + (camera.aspect < 1 ? 3 : 8) * k, 16.5 * k, focus.z + 21 * k);
      camera.lookAt(focus.x, 1.2, focus.z - 1.5);
      // Keep the place in view beside the panel (right of it on desktop, above it on phones).
      const wide = innerWidth > 700, open = api.current.reading, slide = Math.min(1, dt * 6);
      shiftX += ((open && wide ? Math.min(600, innerWidth) / 2 : 0) - shiftX) * slide;
      shiftY += ((open && !wide ? innerHeight * 0.35 : 0) - shiftY) * slide;
      camera.setViewOffset(innerWidth, innerHeight, shiftX, shiftY, innerWidth, innerHeight);
      shared.uFogRange.value.set(50 * k, 120 * k);
      scene.fog.near = 50 * k; scene.fog.far = 120 * k;
      shared.uFocus.value.set(focus.x, focus.z - 6 * k);
      shared.uCar.value.copy(car.position);
      outside.visible = uReveal.value < 500;
      sun.position.set(focus.x - 22, 30, focus.z + 16);
      sun.target.position.copy(focus);
      blobs.visible = !q.shadow && uReveal.value > 300;
      renderer.shadowMap.needsUpdate = q.shadow > 0 && count++ % q.every === 0;
      if (q.post) composer.render(dt);
      else renderer.render(scene, camera);
    };
    // Compile in the background, against the target we draw to, so the page never freezes.
    renderer.setRenderTarget(q.post ? composer.renderTarget2 : null);
    renderer.compileAsync(scene, camera).catch(() => {}).then(() => {
      if (gone) return;
      ready = true;
      renderer.setAnimationLoop(loop);
      if (started) { started = false; api.current.start(); }
      else gsap.to(uReveal, { value: small ? 5 : 7, duration: 1.4, ease: 'elastic.out(1, 0.6)' });
    });
    renderer.setRenderTarget(null);

    return () => {
      gone = true;
      boardJob++;
      renderer.setAnimationLoop(null);
      trip?.kill();
      gsap.killTweensOf([view, ...Object.values(shared), ...Object.values(shared).map((u) => u.value)].filter((v) => v && typeof v === 'object'));
      removeEventListener('resize', resize);
      canvas.removeEventListener('wheel', wheel);
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.alphaMap?.dispose(); o.material?.dispose?.(); });
      mask.dispose();
      composer.dispose();
      renderer.dispose();
    };
  }, []);

  useEffect(() => { api.current.setNames?.(names); }, [names, api]);

  return <canvas ref={canvasRef} className="world" aria-label="3D island. Drive with arrow keys or WASD." />;
}
