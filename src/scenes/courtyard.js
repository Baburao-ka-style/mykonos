import * as THREE from 'three';
import { pavingCanvas } from '../paving.js';

/*
  The arrival. A whitewashed wall, the cobalt door, the T-shaped bougainvillea
  that stands in the middle of the real dining room, and the sea. Everything
  is procedural except the photo of the room waiting behind the door.
*/

const DOOR_X = 3.4;
const DOOR_W = 1.9;
const DOOR_H = 2.45;
const WALL_T = 0.6;

// One row per moment of the day. `h` runs 11 (11 AM) to 28 (4 AM).
const KEYS = [
  { h: 11,   top: '#1f6fca', mid: '#5fa9e6', hor: '#cfeaf6', sea: '#1272b4', far: '#63b4dc', key: '#fff3dd', keyI: 3.1, elev: 58, sunY: 46, sky: '#cfe6ff', gnd: '#d8c7b2', hemi: 1.5,  stars: 0,   lamp: 0 },
  { h: 16,   top: '#2a72c4', mid: '#79b1de', hor: '#ffe7bd', sea: '#1a6ba6', far: '#8fc0d4', key: '#ffe2ae', keyI: 3.2, elev: 34, sunY: 21, sky: '#d5e4fa', gnd: '#dcc3a0', hemi: 1.3,  stars: 0,   lamp: 0 },
  { h: 18.2, top: '#33459f', mid: '#d9668c', hor: '#ffb84f', sea: '#34407f', far: '#f39a68', key: '#ff9b54', keyI: 3.3, elev: 17, sunY: 5.4, sky: '#e2a6c4', gnd: '#c98a5c', hemi: 1.05, stars: 0,  lamp: 0.5 },
  { h: 19.3, top: '#161d5c', mid: '#7c4694', hor: '#ff8466', sea: '#1b2356', far: '#b4607c', key: '#c98ad0', keyI: 1.0, elev: 22, sunY: -2, sky: '#8f7fd0', gnd: '#6a4a6a', hemi: 0.85, stars: 0.4, lamp: 1 },
  { h: 21,   top: '#060a2b', mid: '#131c58', hor: '#33488f', sea: '#0a1238', far: '#27397a', key: '#9fb6ff', keyI: 0.75, elev: 38, sunY: -20, sky: '#5a6cc4', gnd: '#2c2a50', hemi: 0.62, stars: 1, lamp: 1.25 },
  { h: 28,   top: '#050822', mid: '#101748', hor: '#2c3a78', sea: '#080e2e', far: '#1f2d66', key: '#8fa6f5', keyI: 0.7, elev: 46, sunY: -30, sky: '#5262b4', gnd: '#26244a', hemi: 0.56, stars: 1, lamp: 1.25 },
];
const COLOR_KEYS = ['top', 'mid', 'hor', 'sea', 'far', 'key', 'sky', 'gnd'];
const PARSED = KEYS.map((k) => {
  const out = { ...k };
  COLOR_KEYS.forEach((c) => (out[c] = new THREE.Color(k[c])));
  return out;
});

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const rand = (a, b) => a + Math.random() * (b - a);

function bractGeometry(size) {
  // Three papery, folded petals. This is what reads as bougainvillea.
  const v = [];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const at = (x, y, z) => {
      const lean = 0.75;
      const yy = y * Math.cos(lean) - z * Math.sin(lean);
      const zz = y * Math.sin(lean) + z * Math.cos(lean);
      return [(x * Math.cos(a) + zz * Math.sin(a)) * size, yy * size, (-x * Math.sin(a) + zz * Math.cos(a)) * size];
    };
    const base = at(0, 0, 0), left = at(-0.46, 0.5, 0.16), tip = at(0, 1.05, 0.02), right = at(0.46, 0.5, 0.16);
    v.push(...base, ...left, ...tip, ...base, ...tip, ...right);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.computeVertexNormals();
  return g;
}

function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,226,160,1)');
  g.addColorStop(0.25, 'rgba(255,184,77,.5)');
  g.addColorStop(1, 'rgba(255,160,40,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function plasterBump() {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const x = c.getContext('2d');
  x.fillStyle = '#808080';
  x.fillRect(0, 0, s, s);
  for (let i = 0; i < 900; i++) {
    const l = 96 + Math.random() * 64;
    x.strokeStyle = `rgba(${l},${l},${l},.22)`;
    x.lineWidth = rand(2, 9);
    const px = Math.random() * s, py = Math.random() * s, a = rand(-0.6, 0.6);
    x.beginPath();
    x.moveTo(px, py);
    x.quadraticCurveTo(px + 14, py + a * 16, px + rand(16, 40), py + a * 34);
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(0.45, 0.45);
  return t;
}

export function createCourtyard(canvas, { roomSrc, logoSrc, focusY = 0.4, reduced = false } = {}) {
  const small = Math.min(window.innerWidth, window.innerHeight) < 560;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' });
  let quality = Math.min(window.devicePixelRatio || 1, small ? 1.75 : 1.6);
  renderer.setPixelRatio(quality);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 900);
  const uTime = { value: 0 };

  /* ---------- sky and sea ---------- */
  const env = {
    uTop: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uHor: { value: new THREE.Color() },
    uSea: { value: new THREE.Color() }, uFar: { value: new THREE.Color() },
    uSun: { value: new THREE.Vector3(0, 0.1, -1) }, uMoon: { value: new THREE.Vector3(-0.1, 0.34, -1).normalize() },
    uSunCol: { value: new THREE.Color() }, uStars: { value: 0 }, uTime,
  };

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(600, 48, 32),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: env,
      vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: /* glsl */ `
        varying vec3 vD;
        uniform vec3 uTop,uMid,uHor,uSun,uSunCol,uMoon; uniform float uStars,uTime;
        float hash(vec3 p){ return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55); }
        void main(){
          vec3 d = normalize(vD);
          float y = max(d.y, 0.);
          vec3 c = mix(uHor, uMid, smoothstep(0., .17, y));
          c = mix(c, uTop, smoothstep(.1, .5, y));
          float s = max(dot(d, normalize(uSun)), 0.);
          float low = smoothstep(-.08, .03, uSun.y);
          c += uSunCol * (pow(s, 420.) * .9 + pow(s, 60.) * .4 + pow(s, 9.) * .2) * low;
          c = mix(c, vec3(1., .8, .4), smoothstep(.99925, .9995, s));
          float m = max(dot(d, uMoon), 0.);
          c += vec3(.55,.65,1.) * pow(m, 500.) * .35 * uStars;
          float moon = smoothstep(.99972, .99982, m) * (1. - smoothstep(.99968, .9998, dot(d, normalize(uMoon + vec3(.011,.006,0.)))));
          c = mix(c, vec3(.96,.95,.88), moon * uStars);
          vec3 cell = floor(d * 150.);
          float h = hash(cell);
          vec3 f = fract(d * 150.) - .5;
          float star = step(.986, h) * smoothstep(.42, .0, length(f)) * 1.5 * smoothstep(.03, .3, d.y);
          c += star * uStars * (.65 + .35 * sin(uTime * 1.6 + h * 900.));
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }`,
    })
  );
  sky.renderOrder = -10;
  scene.add(sky);

  const sea = new THREE.Mesh(
    new THREE.PlaneGeometry(1200, 620).rotateX(-Math.PI / 2).translate(0, -1.3, -311.8),
    new THREE.ShaderMaterial({
      uniforms: env,
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: /* glsl */ `
        varying vec3 vW;
        uniform vec3 uSea,uFar,uSun,uSunCol,uMoon,uHor; uniform float uTime,uStars;
        float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.55); }
        float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
        float lane(vec3 dir, vec2 v, float w){ return smoothstep(1.-w, 1., dot(normalize(dir.xz), v)); }
        void main(){
          vec2 r = vW.xz - cameraPosition.xz; float dist = length(r); vec2 v = r / dist;
          float far = smoothstep(6., 170., dist);
          vec3 c = mix(uSea, uFar, far * .92);
          float k = 1. / (1. + dist * .02);
          float n = noise(vec2(vW.x * .55 * k, vW.z * 1.5 * k + uTime * .55));
          n = mix(n, noise(vec2(vW.x * 1.7 * k - uTime * .25, vW.z * 4.2 * k + uTime * .8)), .5);
          c += (n - .5) * .1 * (1. - far * .6);
          float sunLow = smoothstep(.75, .02, uSun.y) * smoothstep(-.05, .02, uSun.y);
          c += uSunCol * lane(uSun, v, .012) * smoothstep(.5, .72, n) * 1.25 * sunLow;
          c += uSunCol * lane(uSun, v, .05) * .22 * sunLow;
          c += vec3(.62,.72,1.) * lane(uMoon, v, .006) * smoothstep(.54, .76, n) * .6 * uStars;
          c = mix(c, uHor, smoothstep(240., 590., dist) * .55);
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }`,
    })
  );
  scene.add(sea);

  // Neighbouring islands on the horizon.
  const islandMat = new THREE.MeshBasicMaterial({ toneMapped: false });
  [[-92, 30, 7.5], [-58, 17, 4.2], [12, 26, 5]].forEach(([x, w, h], n) => {
    const s = new THREE.Shape();
    s.moveTo(-w, 0);
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      s.lineTo(-w + t * 2 * w, Math.sin(t * Math.PI) * h * (0.7 + 0.3 * Math.sin(t * 9 + n * 2)));
    }
    s.lineTo(w, 0);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), islandMat);
    m.position.set(x, -1.35, -270);
    scene.add(m);
  });

  /* ---------- light ---------- */
  const hemi = new THREE.HemisphereLight();
  const key = new THREE.DirectionalLight();
  key.castShadow = true;
  key.shadow.mapSize.setScalar(small ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -8, right: 9, top: 8, bottom: -5, near: 1, far: 40 });
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.03;
  key.shadow.radius = 3;
  key.target.position.set(2, 1.6, 0);
  scene.add(hemi, key, key.target);

  const porch = new THREE.PointLight('#ffb257', 0, 9, 1.7);
  porch.position.set(4.95, 2.5, 0.75);
  const festoon = new THREE.PointLight('#ffb257', 0, 13, 1.6);
  festoon.position.set(-1.4, 3.6, 2.6);
  scene.add(porch, festoon);

  /* ---------- materials ---------- */
  const bump = plasterBump();
  const lime = new THREE.MeshStandardMaterial({ color: '#f7f7f5', roughness: 0.96, bumpMap: bump, bumpScale: 1.4 });
  const cobalt = new THREE.MeshStandardMaterial({ color: '#1b50cc', roughness: 0.5, emissive: '#0a36c0', emissiveIntensity: 0.34 });
  const cobaltDeep = new THREE.MeshStandardMaterial({ color: '#143fa8', roughness: 0.6, emissive: '#0828a0', emissiveIntensity: 0.28 });
  const brass = new THREE.MeshStandardMaterial({ color: '#d9a441', roughness: 0.35, metalness: 0.75 });
  const warm = new THREE.MeshStandardMaterial({ color: '#ffd9a0', emissive: '#ffa63d', emissiveIntensity: 0.3 });
  const wood = new THREE.MeshStandardMaterial({ color: '#5b4436', roughness: 0.95 });

  const add = (geo, mat, x, y, z, parent = scene, cast = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  /* ---------- terrace ---------- */
  const pavingTex = new THREE.CanvasTexture(pavingCanvas(small ? 512 : 768, 7));
  pavingTex.colorSpace = THREE.SRGBColorSpace;
  pavingTex.wrapS = pavingTex.wrapT = THREE.RepeatWrapping;
  pavingTex.repeat.set(6, 4);
  pavingTex.anisotropy = 8;
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 17.6).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ map: pavingTex, roughness: 0.78, color: '#fff' })
  );
  floor.position.set(0, 0, 7);
  floor.receiveShadow = true;
  scene.add(floor);

  // Low parapet and the cobalt balustrade from the dining room.
  add(new THREE.BoxGeometry(13, 1.8, 0.42), lime, -5.7, -0.62, -1.55);
  add(new THREE.BoxGeometry(13, 0.09, 0.12), cobalt, -5.7, 0.98, -1.55);
  add(new THREE.BoxGeometry(13, 0.07, 0.08), cobalt, -5.7, 0.42, -1.55);
  const slats = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.58, 0.06), cobalt, 58);
  const mtx = new THREE.Matrix4();
  for (let i = 0; i < 58; i++) slats.setMatrixAt(i, mtx.makeTranslation(-12.1 + i * 0.222, 0.7, -1.55));
  slats.castShadow = true;
  scene.add(slats);

  /* ---------- wall ---------- */
  const wallShape = new THREE.Shape();
  wallShape.moveTo(0.8, 0);
  wallShape.lineTo(0.8, 4.35);
  wallShape.quadraticCurveTo(0.82, 4.8, 1.3, 4.82);
  wallShape.lineTo(11, 4.78);
  wallShape.lineTo(11, 0);
  // The doorway is cut into the outline; a hole touching the base leaves gaps.
  wallShape.lineTo(DOOR_X + DOOR_W / 2, 0);
  wallShape.lineTo(DOOR_X + DOOR_W / 2, DOOR_H);
  wallShape.absarc(DOOR_X, DOOR_H, DOOR_W / 2, 0, Math.PI, false);
  wallShape.lineTo(DOOR_X - DOOR_W / 2, 0);
  wallShape.closePath();

  const archPath = (Target, w, h, x0 = DOOR_X) => {
    const p = new Target();
    p.moveTo(x0 - w / 2, 0);
    p.lineTo(x0 - w / 2, h);
    p.absarc(x0, h, w / 2, Math.PI, 0, true);
    p.lineTo(x0 + w / 2, 0);
    p.closePath();
    return p;
  };

  // Irregular lit niches, as on the feature wall inside.
  const niches = [
    [[5.75, 2.85], [6.2, 3.02], [6.5, 2.78], [6.42, 2.4], [5.8, 2.4]],
    [[6.75, 3.05], [7.2, 2.95], [7.25, 2.5], [6.78, 2.46]],
    [[5.62, 2.15], [6.1, 2.18], [6.16, 1.72], [5.85, 1.6], [5.6, 1.74]],
    [[6.42, 2.16], [6.85, 2.24], [7.02, 1.96], [6.82, 1.62], [6.4, 1.66]],
    [[7.3, 2.2], [7.72, 2.1], [7.7, 1.66], [7.28, 1.6]],
    [[6.05, 1.36], [6.5, 1.4], [6.58, 1.0], [6.1, 0.96]],
  ];
  niches.forEach((pts) => wallShape.holes.push(new THREE.Path(pts.map(([x, y]) => new THREE.Vector2(x, y)))));

  const wall = new THREE.Mesh(
    new THREE.ExtrudeGeometry(wallShape, { depth: WALL_T - 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4, curveSegments: 28 }),
    lime
  );
  wall.position.z = -WALL_T + 0.05;
  wall.castShadow = wall.receiveShadow = true;
  scene.add(wall);

  const nicheBack = add(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshStandardMaterial({ color: '#ffe9c8', emissive: '#ffb04a', emissiveIntensity: 0.4 }), 6.65, 2.0, -0.42, scene, false);
  [[6.12, 2.5, '#b01252'], [7.0, 2.56, '#1746b4'], [5.88, 1.84, '#26303f'], [6.68, 1.76, '#2a8494'], [7.48, 1.74, '#b01252']].forEach(([x, y, c]) => {
    const pot = new THREE.LatheGeometry([[0, 0], [0.06, 0], [0.095, 0.08], [0.07, 0.17], [0.035, 0.21], [0.045, 0.26]].map((p) => new THREE.Vector2(...p)), 18);
    add(pot, new THREE.MeshStandardMaterial({ color: c, roughness: 0.4 }), x, y - 0.08, -0.2);
  });

  add(new THREE.BoxGeometry(0.4, 4.6, 5), lime, 1.02, 2.3, -3.05);
  // Upper storey, set back, with a shuttered window.
  add(new THREE.BoxGeometry(6, 2.6, 3), lime, 8.1, 5.6, -2.6);
  add(new THREE.BoxGeometry(0.62, 1.05, 0.08), cobaltDeep, 6.5, 5.75, -1.08);
  add(new THREE.BoxGeometry(0.62, 1.05, 0.08), cobalt, 7.16, 5.75, -1.08);
  // Doorstep
  add(new THREE.BoxGeometry(2.6, 0.12, 0.9), lime, DOOR_X, 0.04, 0.32);

  /* ---------- door ---------- */
  const doors = [];
  const leafW = DOOR_W / 2 - 0.05;
  [-1, 1].forEach((side) => {
    const pivot = new THREE.Group();
    pivot.position.set(DOOR_X + side * (DOOR_W / 2 - 0.04), 0.1, -0.36);
    const at = (x) => -side * x;
    const put = (geo, mat, x, y, z) => {
      const m = add(geo, mat, at(x), y, z, pivot);
      m.renderOrder = 5;
      return m;
    };
    put(new THREE.BoxGeometry(leafW, DOOR_H - 0.1, 0.07), cobalt, leafW / 2, (DOOR_H - 0.1) / 2, 0);
    [[0.46, 0.62], [1.18, 0.6], [1.9, 0.62]].forEach(([y, h]) => {
      put(new THREE.BoxGeometry(leafW - 0.22, h, 0.03), cobaltDeep, leafW / 2, y, 0.04);
      put(new THREE.BoxGeometry(leafW - 0.38, h - 0.16, 0.035), cobalt, leafW / 2, y, 0.055);
    });
    put(new THREE.CylinderGeometry(0.018, 0.018, 0.36, 12), brass, leafW - 0.09, 1.18, 0.11);
    put(new THREE.SphereGeometry(0.03, 14, 10), brass, leafW - 0.09, 1.38, 0.1);
    put(new THREE.SphereGeometry(0.03, 14, 10), brass, leafW - 0.09, 0.98, 0.1);
    scene.add(pivot);
    doors.push({ pivot, side });
  });

  // Fanlight above the door, fixed.
  const fan = new THREE.Group();
  fan.position.set(DOOR_X, DOOR_H, -0.36);
  const rim = DOOR_W / 2 - 0.02;
  const glass = add(new THREE.CircleGeometry(rim, 32, 0, Math.PI), warm, 0, 0, -0.02, fan, false);
  const rimMesh = add(new THREE.TorusGeometry(rim - 0.03, 0.055, 10, 40, Math.PI), cobalt, 0, 0, 0.02, fan);
  const sill = add(new THREE.BoxGeometry(DOOR_W, 0.1, 0.12), cobalt, 0, 0, 0.02, fan);
  const bars = [0.25, 0.5, 0.75].map((t) => {
    const a = t * Math.PI;
    const b = add(new THREE.BoxGeometry(rim, 0.045, 0.05), cobalt, (Math.cos(a) * rim) / 2, (Math.sin(a) * rim) / 2, 0.02, fan);
    b.rotation.z = a;
    return b;
  });
  [glass, rimMesh, sill, ...bars].forEach((m) => (m.renderOrder = 5));
  scene.add(fan);

  /* ---------- the real room, behind the door ----------
     A stencil keeps the photo inside the doorway until the camera has
     stepped through, so it can be sized to match the page's own image. */
  const mask = new THREE.Mesh(
    new THREE.ShapeGeometry(archPath(THREE.Shape, DOOR_W - 0.01, DOOR_H), 28),
    new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp })
  );
  mask.position.z = -WALL_T + 0.02;
  mask.renderOrder = 2;
  scene.add(mask);

  const roomMat = new THREE.MeshBasicMaterial({
    color: '#ffffff', toneMapped: false, depthTest: false, depthWrite: false,
    stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc,
  });
  let roomAspect = 1800 / 1553;
  new THREE.TextureLoader().load(roomSrc, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    roomAspect = t.image.width / t.image.height;
    roomMat.map = t;
    roomMat.needsUpdate = true;
    resize();
  });
  const room = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), roomMat);
  room.renderOrder = 3;
  scene.add(room);
  // Warm backdrop so an angled view through the doorway never shows sky.
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(90, 50), roomMat.clone());
  backdrop.material.color.set('#7a4c22');
  backdrop.position.set(DOOR_X, 2, -9.2);
  backdrop.renderOrder = 2.5;
  scene.add(backdrop);

  /* ---------- sign with the restaurant's logo ---------- */
  const signMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const sign = add(new THREE.CircleGeometry(0.36, 40), signMat, 5.66, 3.6, 0.1, scene, false);
  add(new THREE.CylinderGeometry(0.39, 0.39, 0.06, 40).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#f4f7fb' }), 5.66, 3.6, 0.05);
  new THREE.TextureLoader().load(logoSrc, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    signMat.map = t;
    signMat.needsUpdate = true;
  });

  // Wall lantern
  add(new THREE.BoxGeometry(0.05, 0.05, 0.28), brass, 4.95, 2.62, 0.14);
  add(new THREE.ConeGeometry(0.16, 0.16, 4).rotateY(Math.PI / 4), brass, 4.95, 2.58, 0.3);
  const lantern = add(new THREE.CylinderGeometry(0.08, 0.06, 0.22, 10), warm, 4.95, 2.4, 0.3, scene, false);

  /* ---------- pots and palm ---------- */
  const potGeo = new THREE.LatheGeometry([[0, 0], [0.22, 0], [0.31, 0.12], [0.34, 0.42], [0.3, 0.6], [0.27, 0.6], [0.25, 0.52], [0, 0.52]].map((p) => new THREE.Vector2(...p)), 36);
  add(potGeo, lime, 1.5, 0, 1.15);
  const palmPot = add(potGeo, cobalt, 5.75, 0, 1.0);
  palmPot.scale.setScalar(0.82);
  const palmMat = new THREE.MeshStandardMaterial({ color: '#3c7a45', roughness: 0.7, side: THREE.DoubleSide });
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * Math.PI * 2 + rand(-0.2, 0.2);
    const len = rand(0.9, 1.35);
    const lift = rand(0.6, 1.15);
    const verts = [];
    const N = 14;
    const spine = (t) => new THREE.Vector3(Math.cos(a) * len * t * 0.75, 0.5 + lift * Math.sin(t * 2.2), Math.sin(a) * len * t * 0.75);
    for (let s = 1; s < N; s++) {
      const p = spine(s / N);
      const q = spine((s + 0.32) / N);
      const w = 0.36 * Math.sin((s / N) * Math.PI * 0.9 + 0.2);
      [-1, 1].forEach((d) => {
        const ox = -Math.sin(a) * d * w, oz = Math.cos(a) * d * w;
        const tip = spine(Math.min(1, (s + 1.8) / N));
        verts.push(p.x, p.y, p.z, q.x, q.y, q.z, tip.x + ox, tip.y - 0.1, tip.z + oz);
      });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    g.computeVertexNormals();
    add(g, palmMat, 5.75, 0, 1.0);
  }

  /* ---------- bougainvillea ---------- */
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const trunk = new THREE.CatmullRomCurve3([V(1.5, 0.45, 1.15), V(1.42, 1.2, 1.12), V(1.62, 2.1, 1.02), V(1.62, 3.15, 0.92)]);
  const twist = new THREE.CatmullRomCurve3([V(1.56, 0.45, 1.1), V(1.66, 1.3, 1.16), V(1.45, 2.2, 1.0), V(1.7, 3.2, 0.9)]);
  const left = new THREE.CatmullRomCurve3([V(1.62, 2.95, 0.92), V(1.1, 3.72, 0.95), V(0.2, 4.05, 1.1), V(-0.7, 3.92, 1.2)]);
  const right = new THREE.CatmullRomCurve3([V(1.64, 3.0, 0.92), V(2.4, 3.88, 0.85), V(3.5, 4.18, 0.75), V(4.55, 4.12, 0.7)]);
  [[trunk, 0.06], [twist, 0.045], [left, 0.04], [right, 0.045]].forEach(([c, r]) => add(new THREE.TubeGeometry(c, 30, r, 7), wood, 0, 0, 0));

  const clumps = [];
  const along = (curve, n, t0, t1, spread) => {
    for (let i = 0; i < n; i++) {
      const t = t0 + (t1 - t0) * ((i + Math.random()) / n);
      const p = curve.getPoint(t);
      const s = spread * (0.7 + 0.5 * Math.sin(t * Math.PI));
      p.add(V(rand(-s, s) * 0.6, rand(-s * 0.75, s * 0.7), rand(-s * 0.7, s)));
      clumps.push([p, rand(0.13, 0.25)]);
    }
  };
  along(trunk, 26, 0.5, 1, 0.24);
  along(left, 58, 0.12, 1, 0.46);
  along(right, 86, 0.1, 1, 0.5);
  // Trailing sprays at the ends of the branches.
  [[-0.75, 3.8, 1.2], [-0.1, 3.85, 1.15], [4.5, 4.0, 0.72], [3.9, 4.0, 0.8], [2.2, 3.7, 0.95]].forEach(([x, y, z]) => {
    const n = 4 + ((Math.random() * 4) | 0);
    for (let i = 0; i < n; i++) clumps.push([V(x + rand(-0.12, 0.12), y - i * 0.15, z + rand(-0.08, 0.12)), 0.17 - i * 0.016]);
  });

  const COUNT = small ? 3600 : 6800;
  const petalMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.75, side: THREE.DoubleSide, emissive: '#a00a66', emissiveIntensity: 0.4 });
  petalMat.onBeforeCompile = (s) => {
    s.uniforms.uTime = uTime;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          float ph = instanceMatrix[3].x * 2.1 + instanceMatrix[3].y * 1.7;
          transformed.x += sin(uTime * 1.3 + ph) * .016;
          transformed.y += cos(uTime * 1.7 + ph * 1.3) * .012;
        #endif`);
  };
  const bracts = new THREE.InstancedMesh(bractGeometry(small ? 0.105 : 0.088), petalMat, COUNT);
  const tones = ['#c2185b', '#d4206a', '#a81250', '#e23f86', '#8f0f47', '#b8165a'].map((c) => new THREE.Color(c));
  const dummy = new THREE.Object3D();
  const up = V(0, 1, 0);
  const n = new THREE.Vector3();
  for (let i = 0; i < COUNT; i++) {
    const [c, r] = clumps[(Math.random() * clumps.length) | 0];
    n.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize();
    dummy.position.copy(c).addScaledVector(n, r * Math.cbrt(rand(0.25, 1)));
    n.y += 0.15;
    n.z += 0.35;
    dummy.quaternion.setFromUnitVectors(up, n.normalize());
    dummy.rotateY(rand(0, 6.28));
    dummy.scale.setScalar(rand(0.65, 1.2));
    dummy.updateMatrix();
    bracts.setMatrixAt(i, dummy.matrix);
    bracts.setColorAt(i, tones[(Math.random() * tones.length) | 0]);
  }
  bracts.castShadow = bracts.receiveShadow = true;
  bracts.frustumCulled = false;
  scene.add(bracts);

  const leafGeo = new THREE.BufferGeometry();
  leafGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -0.035, 0.06, 0.012, 0, 0.14, 0, 0, 0, 0, 0, 0.14, 0, 0.035, 0.06, 0.012], 3));
  leafGeo.computeVertexNormals();
  const leaves = new THREE.InstancedMesh(leafGeo, new THREE.MeshStandardMaterial({ color: '#3f7a3a', roughness: 0.8, side: THREE.DoubleSide }), 900);
  for (let i = 0; i < 900; i++) {
    const [c, r] = clumps[(Math.random() * clumps.length) | 0];
    dummy.position.copy(c).add(V(rand(-r, r), rand(-r, r), rand(-r, r)).multiplyScalar(1.15));
    dummy.rotation.set(rand(0, 6), rand(0, 6), rand(0, 6));
    dummy.scale.setScalar(rand(0.7, 1.3));
    dummy.updateMatrix();
    leaves.setMatrixAt(i, dummy.matrix);
  }
  leaves.castShadow = true;
  leaves.frustumCulled = false;
  scene.add(leaves);

  // Fallen petals on the paving.
  const fallen = new THREE.InstancedMesh(bractGeometry(0.06), petalMat, 130);
  for (let i = 0; i < 130; i++) {
    const a = rand(0, 6.28), d = Math.sqrt(Math.random()) * 2.9;
    dummy.position.set(1.8 + Math.cos(a) * d * 1.3, 0.015, 2 + Math.sin(a) * d * 0.8);
    dummy.rotation.set(rand(1.2, 1.9), rand(0, 6), 0);
    dummy.scale.setScalar(rand(0.6, 1.1));
    dummy.updateMatrix();
    fallen.setMatrixAt(i, dummy.matrix);
    fallen.setColorAt(i, tones[i % tones.length]);
  }
  fallen.receiveShadow = true;
  scene.add(fallen);

  // Petals in the air.
  const AIR = 90;
  const air = new THREE.InstancedMesh(bractGeometry(0.055), petalMat, AIR);
  air.frustumCulled = false;
  const drops = Array.from({ length: AIR }, (_, i) => ({
    p: V(0, -9, 0), v: V(0, 0, 0), r: V(rand(0, 6), rand(0, 6), rand(0, 6)), s: rand(0.7, 1.15), ph: rand(0, 6.28), idle: i < 26,
  }));
  const spawn = (d, force = 0) => {
    const [c] = clumps[(Math.random() * clumps.length) | 0];
    d.p.copy(c);
    d.v.set(rand(-0.25, 0.35) + force * rand(-1.1, 1.1), -rand(0.15, 0.3) + force * rand(0, 1.2), rand(0, 0.35) + force * rand(0, 1.5));
  };
  drops.forEach((d, i) => {
    air.setColorAt(i, tones[i % tones.length]);
    if (d.idle) { spawn(d); d.p.y = rand(0.2, 4); }
  });
  scene.add(air);

  /* ---------- string lights ---------- */
  const bulbPos = [];
  const wires = [
    [V(0.95, 4.75, 0.15), V(-8.2, 4.5, 0.4), 0.75, 17],
    [V(0.95, 4.72, 0.2), V(-6.6, 4.3, 5.2), 0.8, 17],
    [V(6.6, 4.75, 0.2), V(0.5, 5.0, 5.4), 0.6, 12],
  ];
  const wireMat = new THREE.LineBasicMaterial({ color: '#1b2036' });
  wires.forEach(([a, b, sag, count]) => {
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const p = a.clone().lerp(b, t);
      p.y -= Math.sin(t * Math.PI) * sag;
      pts.push(p);
    }
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat));
    for (let i = 1; i < count; i++) {
      const t = i / count;
      const p = a.clone().lerp(b, t);
      p.y -= Math.sin(t * Math.PI) * sag + 0.09;
      bulbPos.push(p);
    }
  });
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.048, 12, 10), warm, bulbPos.length);
  bulbPos.forEach((p, i) => bulbs.setMatrixAt(i, mtx.makeTranslation(p.x, p.y, p.z)));
  scene.add(bulbs);
  const haloMat = new THREE.PointsMaterial({ map: glowTexture(), size: 0.85, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
  const halos = new THREE.Points(new THREE.BufferGeometry().setFromPoints([...bulbPos, V(4.95, 2.4, 0.42)]), haloMat);
  halos.renderOrder = 6;
  scene.add(halos);

  /* ---------- time of day ---------- */
  let hour = 18.2;
  const mixc = (target, a, b, t) => target.copy(a).lerp(b, t);
  function applyHour() {
    let i = 0;
    while (i < PARSED.length - 2 && hour > PARSED[i + 1].h) i++;
    const a = PARSED[i], b = PARSED[i + 1];
    const t = Math.min(1, Math.max(0, (hour - a.h) / (b.h - a.h)));
    const num = (k) => a[k] + (b[k] - a[k]) * t;

    mixc(env.uTop.value, a.top, b.top, t);
    mixc(env.uMid.value, a.mid, b.mid, t);
    mixc(env.uHor.value, a.hor, b.hor, t);
    mixc(env.uSea.value, a.sea, b.sea, t);
    mixc(env.uFar.value, a.far, b.far, t);
    mixc(env.uSunCol.value, a.key, b.key, t);
    env.uStars.value = num('stars');
    const sy = THREE.MathUtils.degToRad(num('sunY'));
    env.uSun.value.set(sunAz, Math.tan(sy), -1).normalize();

    mixc(key.color, a.key, b.key, t);
    key.intensity = num('keyI');
    const el = THREE.MathUtils.degToRad(num('elev'));
    key.position.set(2 - Math.cos(el) * 10, 1.6 + Math.sin(el) * 14, Math.cos(el) * 9.5);
    mixc(hemi.color, a.sky, b.sky, t);
    mixc(hemi.groundColor, a.gnd, b.gnd, t);
    hemi.intensity = num('hemi');

    const lamp = num('lamp');
    porch.intensity = lamp * 13;
    festoon.intensity = lamp * 12;
    warm.emissiveIntensity = 0.25 + lamp * 2.1;
    nicheBack.material.emissiveIntensity = 0.12 + lamp * 1.1;
    haloMat.opacity = Math.min(1, lamp * 0.85);
    petalMat.emissiveIntensity = 0.42 - 0.2 * env.uStars.value;
    signMat.color.setScalar(0.85 + 0.15 * Math.min(1, lamp));
    islandMat.color.copy(env.uMid.value).lerp(env.uHor.value, 0.35).multiplyScalar(0.78);
    renderer.shadowMap.needsUpdate = true;
  }

  /* ---------- camera ---------- */
  let sunAz = -0.02;
  let posCurve, lookCurve;
  const END = V(DOOR_X, 1.72, -0.95);
  const ROOM_Z = -9;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let progress = 0;

  function resize() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const portrait = camera.aspect < 0.95;
    camera.fov = portrait ? 46 : 38;
    camera.updateProjectionMatrix();
    if (portrait) {
      posCurve = new THREE.CatmullRomCurve3([V(1.5, 2.5, 13.2), V(2.6, 2.2, 8.6), V(DOOR_X, 1.8, 4.2), END]);
      lookCurve = new THREE.CatmullRomCurve3([V(2.1, 3.55, 0), V(2.9, 2.5, 0), V(DOOR_X, 1.8, -2), V(DOOR_X, 1.72, ROOM_Z)]);
      sunAz = -0.135;
    } else {
      // Keep the door in frame on narrower desktop windows.
      const pull = Math.max(0, 1.75 - camera.aspect) * 5;
      posCurve = new THREE.CatmullRomCurve3([V(-1.35, 1.95, 10.1 + pull), V(1.7, 1.85, 7.2), V(DOOR_X, 1.75, 3.9), END]);
      lookCurve = new THREE.CatmullRomCurve3([V(-1.0, 2.36, 0), V(2.2, 2.1, 0), V(DOOR_X, 1.78, -2), V(DOOR_X, 1.72, ROOM_Z)]);
      sunAz = 0.085;
    }
    // Size the photo so the last frame equals `object-fit: cover`.
    const d = END.z - ROOM_Z;
    const vh = 2 * d * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const vw = vh * camera.aspect;
    const pw = Math.max(vw, vh * roomAspect);
    const ph = pw / roomAspect;
    room.scale.set(pw, ph, 1);
    room.position.set(DOOR_X, 1.72 + (ph - vh) * (focusY - 0.5), ROOM_Z);
    applyHour();
    render();
  }

  const look = new THREE.Vector3();
  function render() {
    if (!posCurve) return;
    const e = smooth(0, 1, progress) * 0.55 + progress * 0.45;
    posCurve.getPoint(e, camera.position);
    lookCurve.getPoint(e, look);
    const sway = 1 - smooth(0.2, 0.8, progress);
    camera.position.x += pointer.x * 0.34 * sway;
    camera.position.y += pointer.y * 0.16 * sway;
    camera.lookAt(look);

    const open = smooth(0.28, 0.72, progress);
    doors.forEach(({ pivot, side }) => (pivot.rotation.y = side * open * 1.78));
    roomMat.stencilWrite = camera.position.z > -WALL_T + 0.12;
    backdrop.material.stencilWrite = roomMat.stencilWrite;
    roomMat.color.setScalar(0.72 + 0.28 * open);
    renderer.render(scene, camera);
  }

  /* ---------- loop ---------- */
  // Lower the resolution in small steps if this device can't hold ~45 fps.
  // Gaps over 100 ms are a hidden or busy tab, so they don't count.
  let slow = 0, counted = 0;
  function watchSpeed(gap) {
    if (gap <= 0 || gap > 100) return;
    counted++;
    if (gap > 22) slow++;
    if (counted < 50) return;
    if (slow > 28 && quality > 0.7) {
      quality = Math.max(0.7, quality * 0.85);
      renderer.setPixelRatio(quality);
    }
    slow = counted = 0;
  }

  let raf = 0, last = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    watchSpeed(now - last);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    uTime.value += dt;
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);
    const airFade = Math.max(0.0001, 1 - smooth(0.3, 0.5, progress));
    drops.forEach((d, i) => {
      if (d.p.y < 0.02) {
        if (d.idle) spawn(d);
        else d.p.y = -9;
      }
      if (d.p.y > -5) {
        d.v.y += (-0.42 - d.v.y) * dt * 1.4;
        d.v.x += (Math.sin(uTime.value * 1.1 + d.ph) * 0.4 - d.v.x) * dt;
        d.v.z *= 1 - dt * 0.7;
        d.p.addScaledVector(d.v, dt);
        d.r.x += dt * 1.6;
        d.r.y += dt * 1.1;
      }
      dummy.position.copy(d.p);
      dummy.rotation.set(d.r.x, d.r.y, d.r.z);
      dummy.scale.setScalar(d.s * airFade);
      dummy.updateMatrix();
      air.setMatrixAt(i, dummy.matrix);
    });
    air.instanceMatrix.needsUpdate = true;
    render();
  }

  // Tap the tree to shake petals loose.
  const ray = new THREE.Raycaster();
  const treeBoxes = [
    new THREE.Box3(V(-1.3, 3.1, 0.2), V(5.2, 4.9, 1.8)),
    new THREE.Box3(V(1.1, 0.4, 0.6), V(2.1, 3.2, 1.6)),
  ];
  const hit = new THREE.Vector3();
  function overTree(nx, ny) {
    ray.setFromCamera({ x: nx, y: ny }, camera);
    return treeBoxes.some((b) => ray.ray.intersectBox(b, hit));
  }

  resize();
  return {
    resize,
    render,
    overTree,
    setHour(h) { hour = h; applyHour(); if (!raf) render(); },
    setProgress(p) { progress = p; if (!raf) render(); },
    setPointer(x, y) { pointer.tx = x; pointer.ty = y; },
    shake() { drops.forEach((d) => { if (!d.idle) spawn(d, 1); }); },
    start() { if (!raf && !reduced) { last = performance.now(); raf = requestAnimationFrame(frame); } },
    stop() { cancelAnimationFrame(raf); raf = 0; },
    info: () => renderer.info.render,
  };
}
