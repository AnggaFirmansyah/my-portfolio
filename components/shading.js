// All GLSL lives here. The look: warm light, saturated violet shadows, no grey anywhere.
import * as THREE from 'three';
import { SIZE, maskData } from '../lib/terrain.js';

const color = (hex) => new THREE.Color(hex);

// Uniforms shared by every material, so one tween changes the whole world.
export const shared = {
  uTime: { value: 0 },
  uSun: { value: color('#ffe9c9') },
  uShade: { value: color('#8a6cff') },
  uFog: { value: color('#ffb58a') },
  uFogRange: { value: new THREE.Vector2(58, 125) },
  uEdge: { value: color('#4fd8ff') },
  uNight: { value: 0 },
  uReveal: { value: 0 },
  uCenter: { value: new THREE.Vector2() },
  uFocus: { value: new THREE.Vector2() },
  uCar: { value: new THREE.Vector3() },
  uMask: { value: null },
};

export const times = [
  { name: 'day', sun: '#fff0d2', shade: '#8a62f5', fog: '#ffb98c', edge: '#4fd8ff', night: 0 },
  { name: 'sunset', sun: '#ff9d63', shade: '#7a3fc4', fog: '#ff7d72', edge: '#ffd34f', night: 0.3 },
  { name: 'night', sun: '#5560d8', shade: '#2b2388', fog: '#2a2470', edge: '#ff6ad5', night: 1 },
];

const noise = /* glsl */`
  float hash2(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float noise2(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash2(i), hash2(i + vec2(1, 0)), f.x), mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), f.x), f.y);
  }`;

const uniformsGlsl = /* glsl */`
  uniform float uTime, uNight, uReveal;
  uniform vec2 uCenter, uFocus, uFogRange;
  uniform vec3 uSun, uShade, uEdge, uFog, uCar;
  uniform sampler2D uMask;`;

const revealStart = /* glsl */`
  float edge = uReveal - distance(vWorld.xz, uCenter) + (noise2(vWorld.xz * 1.7) - 0.5) * 0.5;
  if (edge < 0.0) discard;`;
const revealEnd = /* glsl */`uEdge * (1.0 - smoothstep(0.0, 0.45, edge)) * 3.0`;

// Lambert supplies normals, instancing and shadow maps; we replace how light becomes colour.
function toonBase(name, params, { glow = 0, uniforms = {}, vertexHead = '', vertex = '', normalVertex = '', fragmentHead = '', albedo = '', normal = '' } = {}) {
  const m = new THREE.MeshLambertMaterial(params);
  m.customProgramCacheKey = () => `toon-${name}`; // variants differ in GLSL, not in function source
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared, uniforms, { uGlow: { value: glow } });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWorld;\n${uniformsGlsl}\n${noise}\n${vertexHead}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${normalVertex}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${vertex}`)
      .replace('#include <project_vertex>', /* glsl */`#include <project_vertex>
        vec4 toWorld = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          toWorld = instanceMatrix * toWorld;
        #endif
        vWorld = (modelMatrix * toWorld).xyz;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWorld;\nuniform float uGlow;\n${uniformsGlsl}\n${noise}\n${fragmentHead}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${revealStart}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${albedo}\ndiffuseColor.rgb = max(diffuseColor.rgb, vec3(0.004));`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>\n${normal}`)
      .replace('#include <opaque_fragment>', /* glsl */`
        vec3 al = diffuseColor.rgb;
        vec3 ratio = reflectedLight.directDiffuse * PI / al;
        float lit = smoothstep(0.02, 0.6, max(ratio.r, max(ratio.g, ratio.b)));
        vec3 worldNormal = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
        vec3 dark = al * uShade * 1.05 + uShade * 0.07;
        // Warm light bouncing off the ground onto sides and undersides.
        dark += al * uSun * vec3(0.32, 0.17, 0.1) * (1.0 - smoothstep(-0.3, 0.7, worldNormal.y)) * (1.0 - smoothstep(0.0, 3.0, vWorld.y));
        outgoingLight = mix(dark, al * uSun, lit);
        outgoingLight = mix(outgoingLight, al * (1.0 + uGlow * mix(0.7, 1.5, uNight)), min(uGlow * 1.3, 1.0));
        // Pools of lamp light, and one that travels with the truck.
        float pool = max(texture2D(uMask, vWorld.xz / ${SIZE}.0 + 0.5).a, 0.5 - smoothstep(1.0, 8.0, distance(vWorld, uCar)));
        outgoingLight += al * vec3(1.35, 0.66, 0.24) * max(pool * pool, 0.0) * uNight * (1.0 - smoothstep(2.5, 6.0, vWorld.y));
        outgoingLight += ${revealEnd};
        #include <opaque_fragment>`);
  };
  return m;
}

const cache = new Map();
export function toon(hex, { glow = 0, map = null, smooth = false } = {}) {
  const key = `${hex}|${glow}|${smooth}`;
  if (!map && cache.has(key)) return cache.get(key);
  const m = toonBase(`flat${map ? '-map' : ''}`, { color: hex, map, flatShading: !smooth }, { glow });
  if (!map) cache.set(key, m);
  return m;
}

export function makeMask(n = 384) {
  const t = new THREE.DataTexture(maskData(n), n, n);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  shared.uMask.value = t;
  return t;
}

export const groundMaterial = () => toonBase('ground', { color: '#ffffff' }, {
  albedo: /* glsl */`
    vec2 P = vWorld.xz;
    vec4 mk = texture2D(uMask, P / ${SIZE}.0 + 0.5);
    float shore = (mk.b - 0.5) * 16.0, n = noise2(P * 0.22), fine = noise2(P * 2.4);
    vec3 sand = mix(vec3(1.0, 0.44, 0.115), vec3(0.93, 0.33, 0.075), n) * (0.95 + fine * 0.1);
    // Paving stones: a tilted grid that fades in and out.
    vec2 q = mat2(0.82, 0.57, -0.57, 0.82) * P / 1.25, cell = floor(q), f = abs(fract(q) - 0.5);
    float slab = mk.g * smoothstep(0.38, 0.72, noise2(P * 0.17 + 9.0));
    sand *= mix(1.0, mix(0.93, 1.07, hash2(cell)), slab);
    sand *= 1.0 - 0.17 * slab * smoothstep(0.455, 0.485, max(f.x, f.y));
    float turf = smoothstep(0.25, 0.75, mk.r + (fine - 0.5) * 0.35);
    vec3 soil = mix(vec3(0.19, 0.12, 0.012), vec3(0.25, 0.17, 0.02), n);
    vec3 ground = mix(sand, soil, turf);
    ground = mix(ground, sand * vec3(0.55, 0.42, 0.62), 1.0 - smoothstep(-1.1, 0.5, shore));
    diffuseColor.rgb = ground;`,
});

// Blades live in a square that wraps around the camera, so a fixed count covers the whole island.
export function makeGrass(count, half) {
  const position = new Float32Array(count * 9), normal = new Int8Array(count * 9), blade = new Float32Array(count * 9);
  for (let i = 0; i < count; i++) {
    const x = Math.random() * half * 2, z = Math.random() * half * 2, r = Math.random();
    position.set([-1, 0, 0, 1, 0, 0, 0, 1, 0], i * 9);
    normal.set([0, 127, 0, 0, 127, 0, 0, 127, 0], i * 9);
    blade.set([x, z, r, x, z, r, x, z, r], i * 9);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(position, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(normal, 3, true));
  g.setAttribute('aBlade', new THREE.BufferAttribute(blade, 3));
  const uHalf = { value: half };
  const material = toonBase('grass', { color: '#ffffff', side: THREE.DoubleSide }, {
    uniforms: { uHalf },
    vertexHead: 'attribute vec3 aBlade; uniform float uHalf; varying float vTip; varying float vTint;',
    vertex: /* glsl */`
      vec2 b = mod(aBlade.xy - uFocus + uHalf, uHalf * 2.0) - uHalf + uFocus;
      float turf = texture2D(uMask, b / ${SIZE}.0 + 0.5).r;
      float tall = (0.65 + aBlade.z * 0.75) * smoothstep(0.3, 0.85, turf) * (1.0 - smoothstep(uHalf * 0.8, uHalf, distance(b, uFocus)));
      vec2 away = b - uCar.xz;
      float press = 1.0 - smoothstep(1.0, 2.6, length(away));
      float gust = noise2(b * 0.09 - uTime * 0.55);
      vec2 lean = vec2(0.35, 0.2) * (gust - 0.25) + (aBlade.z - 0.5) * 0.35 + normalize(away + 0.001) * press * 0.9;
      vec3 right = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0]));
      transformed = vec3(b.x, 0.0, b.y) + right * position.x * 0.17 * step(0.05, tall);
      transformed += vec3(lean.x, 1.0 - press * 0.65, lean.y) * position.y * tall;
      vTip = position.y; vTint = noise2(b * 0.11) + gust * 0.35;`,
    fragmentHead: 'varying float vTip; varying float vTint;',
    albedo: /* glsl */`diffuseColor.rgb = mix(vec3(0.2, 0.125, 0.012), mix(vec3(0.44, 0.36, 0.03), vec3(0.74, 0.52, 0.045), vTint), vTip);`,
    normal: 'normal = normalize(vNormal);',
  });
  const mesh = new THREE.Mesh(g, material);
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  // Blades are in random order, so drawing fewer thins the lawn evenly.
  mesh.userData.thin = (blades, reach) => { g.setDrawRange(0, Math.min(blades, count) * 3); uHalf.value = reach; };
  return mesh;
}

// Leaves blowing past, wrapped around the camera the same way.
export function makeLeaves(count, half) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.13, 0, -0.09, 0.13, 0, -0.09, 0.13, 0, 0.09, -0.13, 0, 0.09], 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setIndex([0, 2, 1, 0, 3, 2]);
  g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(Float32Array.from({ length: count * 4 }, () => Math.random()), 4));
  g.instanceCount = count;
  const mesh = new THREE.Mesh(g, toonBase('leaves', { color: '#ffffff', side: THREE.DoubleSide }, {
    uniforms: { uHalf: { value: half } },
    vertexHead: 'attribute vec4 aSeed; uniform float uHalf; varying float vKind;',
    vertex: /* glsl */`
      float fall = max(fract(aSeed.z + uTime * 0.05 * (0.6 + aSeed.w)) * 1.6 - 0.6, 0.0); // rests, then flies
      vec2 l = aSeed.xy * uHalf * 2.0 + vec2(1.6, 0.9) * uTime * 0.35;
      l = mod(l - uFocus + uHalf, uHalf * 2.0) - uHalf + uFocus;
      float a = aSeed.w * 6.28 + fall * 14.0, t = fall * 9.0;
      vec3 p = vec3(position.x * cos(a) - position.z * sin(a), 0.0, position.x * sin(a) + position.z * cos(a));
      p.y = p.x * sin(t) * min(fall * 6.0, 1.0);
      transformed = p + vec3(l.x, 0.06 + sin(fall * 3.1416) * (1.0 + aSeed.w * 3.0), l.y);
      vKind = aSeed.w;`,
    fragmentHead: 'varying float vKind;',
    albedo: 'diffuseColor.rgb = mix(vec3(0.75, 0.07, 0.03), vec3(1.0, 0.2, 0.18), vKind);',
    normal: 'normal = normalize(vNormal);',
  }));
  mesh.frustumCulled = false;
  return mesh;
}

// A ball of leaf cards whose normals point outwards, so it shades like one soft volume.
export function leafCluster(cards = 80) {
  const position = [], normal = [], uv = [], index = [];
  const p = new THREE.Vector3(), q = new THREE.Quaternion(), v = new THREE.Vector3();
  for (let i = 0; i < cards; i++) {
    const y = 1 - (2 * (i + 0.5)) / cards, a = i * 2.39996, r = Math.sqrt(1 - y * y), radius = 0.62 + Math.random() * 0.34;
    p.set(Math.cos(a) * r, y, Math.sin(a) * r);
    q.setFromEuler(new THREE.Euler(Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28));
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      v.set(x * 0.4, z * 0.4, 0).applyQuaternion(q).addScaledVector(p, radius);
      position.push(v.x, v.y, v.z); normal.push(p.x, p.y, p.z); uv.push((x + 1) / 2, (z + 1) / 2);
    }
    const k = ((i * 37) % cards) * 4; // shuffled, so drawing fewer cards thins the ball evenly
    index.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  return g;
}

export function foliageMaterial() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#fff';
  for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 12 * Math.sqrt(i); g.beginPath(); g.ellipse(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 12, 7.5, a * 1.7, 0, 7); g.fill(); }
  const alphaMap = new THREE.CanvasTexture(c);
  alphaMap.generateMipmaps = false; // smaller mips would erase the leaves
  alphaMap.minFilter = THREE.LinearFilter;
  return toonBase('foliage', { color: '#ffffff', alphaMap, alphaTest: 0.4, side: THREE.DoubleSide }, {
    vertex: /* glsl */`
      #ifdef USE_INSTANCING
        vec3 root = instanceMatrix[3].xyz;
        float sway = noise2(root.xz * 0.09 - uTime * 0.55);
        transformed.xz += (sway - 0.4) * 0.22 + sin(uTime * 3.0 + position.y * 5.0 + root.x) * 0.018;
      #endif`,
    normal: 'normal = normalize(vNormal);',
    // Dissolve leaves standing between the camera and the car.
    albedo: /* glsl */`
      vec3 ray = uCar + vec3(0.0, 1.0, 0.0) - cameraPosition;
      float along = dot(vWorld - cameraPosition, normalize(ray));
      float off = length(vWorld - cameraPosition - normalize(ray) * along);
      if (along < length(ray) - 1.5 && hash2(floor(gl_FragCoord.xy / 2.0)) > smoothstep(1.8, 4.2, off)) discard;`,
  });
}

const plainVertex = /* glsl */`
  varying vec3 vWorld; varying float vDepth;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    vec4 mv = viewMatrix * w;
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }`;
const plain = (body, extra = {}) => new THREE.ShaderMaterial({ uniforms: shared, vertexShader: plainVertex, fragmentShader: `varying vec3 vWorld; varying float vDepth;\n${uniformsGlsl}\n${noise}\nvoid main() {\n${body}\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`, ...extra });

export const waterMaterial = () => plain(/* glsl */`
  ${revealStart}
  vec2 P = vWorld.xz;
  float depth = -(texture2D(uMask, P / ${SIZE}.0 + 0.5).b - 0.5) * 16.0 - 0.9;
  float n = noise2(P * 0.5 + uTime * 0.12), wide = noise2(P * 0.16 - uTime * 0.05);
  vec3 col = mix(vec3(0.09, 0.52, 0.42), vec3(0.015, 0.17, 0.23), smoothstep(0.0, 3.2, depth + n * 0.8));
  col = mix(col, vec3(0.012, 0.055, 0.13), smoothstep(3.0, 7.0, depth + wide * 2.0));
  col *= mix(vec3(1.0), uSun, 0.7) * mix(1.0, 0.65, uNight);
  // Shore line, then thin broken crests rolling in towards it.
  float foam = 1.0 - smoothstep(0.22, 0.3, depth + n * 0.35 + sin(uTime * 1.1 + wide * 9.0) * 0.12);
  float crest = fract(depth * 0.34 + uTime * 0.13 + wide * 0.8);
  foam = max(foam, (1.0 - smoothstep(0.05, 0.075, crest)) * step(0.5, noise2(P * 0.42 + 4.0)) * (1.0 - smoothstep(5.0, 7.0, depth)));
  float glint = smoothstep(0.965, 0.985, noise2(P * vec2(0.5, 2.6) + uTime * 0.25));
  col = mix(col, vec3(1.0, 0.92, 0.86) * mix(vec3(1.0), uSun, 0.6), clamp(foam + glint * 0.6, 0.0, 1.0));
  col = mix(col, uFog, smoothstep(uFogRange.x, uFogRange.y, vDepth));
  gl_FragColor = vec4(col + ${revealEnd}, 1.0);`);

// What you see outside the reveal circle: a dark blueprint of rings and ticks.
export const voidMaterial = () => plain(/* glsl */`
  float d = distance(vWorld.xz, uCenter);
  vec2 g = abs(fract(vWorld.xz / 4.0) - 0.5) * 4.0;
  float dots = 1.0 - smoothstep(0.07, 0.12, length(g));
  float rings = 1.0 - smoothstep(0.03, 0.09, abs(fract(d / 14.0 - uTime * 0.05) - 0.5) * 14.0);
  vec3 col = vec3(0.011, 0.007, 0.026) + vec3(0.22, 0.07, 0.5) * dots * 0.8 + vec3(0.12, 0.04, 0.3) * rings * 0.6;
  col += uEdge * 0.35 * exp(-max(d - uReveal, 0.0) * 0.32) * step(0.5, uReveal);
  gl_FragColor = vec4(col, 1.0);`);

// Miniature-photo blur towards the top and bottom, plus a soft vignette.
export const TiltShift = {
  uniforms: { tDiffuse: { value: null }, uPixel: { value: new THREE.Vector2(1, 1) }, uStrength: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform vec2 uPixel; uniform float uStrength; varying vec2 vUv;
    void main() {
      float away = smoothstep(0.34, 0.56, abs(vUv.y - 0.5)) * uStrength;
      vec3 sum = texture2D(tDiffuse, vUv).rgb; float total = 1.0;
      if (away > 0.01) for (int i = 1; i < 20; i++) {
        float a = float(i) * 2.39996, r = sqrt(float(i) / 20.0) * 7.0 * away;
        sum += texture2D(tDiffuse, vUv + vec2(cos(a), sin(a)) * r * uPixel).rgb; total += 1.0;
      }
      vec3 col = sum / total;
      col *= 1.0 - 0.28 * smoothstep(0.45, 0.95, length((vUv - 0.5) * vec2(1.15, 1.0)));
      gl_FragColor = vec4(col, 1.0);
    }`,
};
