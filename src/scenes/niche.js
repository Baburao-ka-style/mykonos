import * as THREE from 'three';

/*
  The arched display niche from the dining room, rebuilt object for object:
  two stone faces and an embracing pair on top, three ring vases in the
  middle, two jugs and a bottle below. Each one opens a chapter of the menu.
*/

const V2 = (a) => a.map(([x, y]) => new THREE.Vector2(x, y));
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const mats = {
  stone: () => new THREE.MeshStandardMaterial({ color: '#a89c8c', roughness: 1 }),
  clay: () => new THREE.MeshStandardMaterial({ color: '#8f6a62', roughness: 0.8 }),
  red: () => new THREE.MeshPhysicalMaterial({ color: '#b0122f', roughness: 0.22, clearcoat: 0.8 }),
  black: () => new THREE.MeshPhysicalMaterial({ color: '#15161c', roughness: 0.2, clearcoat: 1 }),
  white: () => new THREE.MeshStandardMaterial({ color: '#efe9df', roughness: 0.75 }),
  blue: () => new THREE.MeshStandardMaterial({ color: '#1a3d9c', roughness: 0.62 }),
};

function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
}

function face(square) {
  const g = new THREE.Group();
  const mat = mats.stone();
  const s = new THREE.Shape();
  if (square) {
    s.moveTo(-0.2, 0);
    s.lineTo(0.22, 0);
    s.quadraticCurveTo(0.25, 0.25, 0.19, 0.38);
    s.quadraticCurveTo(0, 0.46, -0.17, 0.4);
    s.quadraticCurveTo(-0.25, 0.22, -0.2, 0);
  } else {
    s.moveTo(-0.14, 0);
    s.lineTo(0.14, 0);
    s.bezierCurveTo(0.32, 0.1, 0.29, 0.43, 0, 0.42);
    s.bezierCurveTo(-0.29, 0.43, -0.32, 0.1, -0.14, 0);
  }
  g.add(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.03, bevelSegments: 6, curveSegments: 24 }), mat, 0, 0.03, -0.06));
  const nose = mesh(new THREE.CylinderGeometry(0.014, 0.042, 0.17, 4), mat, 0, 0.23, 0.075);
  nose.rotation.set(0.12, Math.PI / 4, 0);
  g.add(nose);
  [-1, 1].forEach((d) => {
    const brow = new THREE.CatmullRomCurve3([V(d * 0.015, 0.31, 0.075), V(d * 0.08, 0.335, 0.072), V(d * 0.15, 0.31, 0.06)]);
    g.add(mesh(new THREE.TubeGeometry(brow, 14, 0.014, 6), mat));
    const eye = mesh(new THREE.SphereGeometry(0.02, 12, 8), mat, d * 0.085, 0.272, 0.062);
    eye.scale.set(1.5, 0.6, 0.6);
    g.add(eye);
  });
  const mouth = mesh(new THREE.TorusGeometry(0.026, 0.011, 8, 18), mat, 0, 0.115, 0.066);
  mouth.scale.y = 0.75;
  g.add(mouth);
  return g;
}

function embrace() {
  const g = new THREE.Group();
  const mat = mats.clay();
  [-1, 1].forEach((d) => {
    const body = new THREE.CatmullRomCurve3([
      V(d * 0.05, 0.02, 0), V(d * 0.12, 0.2, 0), V(d * 0.15, 0.36, 0), V(d * 0.05, 0.5, 0.02), V(d * 0.1, 0.62, 0),
    ]);
    g.add(mesh(new THREE.TubeGeometry(body, 40, 0.036, 12), mat));
    g.add(mesh(new THREE.SphereGeometry(0.05, 18, 14), mat, d * 0.045, 0.56, 0.035));
    const arm = new THREE.CatmullRomCurve3([
      V(d * 0.1, 0.6, 0), V(d * 0.135, 0.71, 0), V(d * 0.085, 0.785, 0), V(0, 0.735, 0),
    ]);
    g.add(mesh(new THREE.TubeGeometry(arm, 26, 0.02, 10), mat));
  });
  const heart = mesh(new THREE.SphereGeometry(0.036, 14, 10), mat, 0, 0.38, 0.01);
  heart.scale.y = 1.5;
  g.add(heart);
  g.add(mesh(new THREE.CylinderGeometry(0.13, 0.145, 0.035, 28), mat, 0, 0.017, 0));
  return g;
}

function ring(mat, R, r) {
  const g = new THREE.Group();
  const t = mesh(new THREE.TorusGeometry(R, r, 22, 56), mat, 0, R + r, 0);
  t.scale.z = 0.95;
  g.add(t);
  g.add(mesh(new THREE.LatheGeometry(V2([[r * 0.5, 0], [r * 0.36, 0.06], [r * 0.42, 0.12], [r * 0.55, 0.135], [r * 0.3, 0.13]]), 24), mat, 0, 2 * (R + r) - 0.03, 0));
  g.add(mesh(new THREE.CylinderGeometry(r * 0.8, r * 0.95, 0.03, 24), mat, 0, 0.015, 0));
  return g;
}

function jug(mat) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.LatheGeometry(V2([[0, 0], [0.13, 0], [0.155, 0.03], [0.165, 0.17], [0.15, 0.28], [0.09, 0.37], [0.068, 0.42], [0.075, 0.5], [0.088, 0.515], [0.06, 0.51], [0.05, 0.42]]), 40), mat));
  const h = new THREE.CatmullRomCurve3([V(-0.07, 0.48, 0), V(-0.155, 0.49, 0), V(-0.185, 0.4, 0), V(-0.14, 0.29, 0)]);
  g.add(mesh(new THREE.TubeGeometry(h, 24, 0.018, 10), mat));
  return g;
}

function bottle() {
  const mat = mats.blue();
  const g = new THREE.Group();
  g.add(mesh(new THREE.LatheGeometry(V2([[0, 0], [0.15, 0], [0.165, 0.02], [0.168, 0.46], [0.155, 0.53], [0.08, 0.59], [0.066, 0.62], [0.07, 0.68], [0.082, 0.69], [0.055, 0.685], [0.05, 0.6]]), 44), mat));
  return g;
}

export function createNiche(canvas, { onPick, onHover, reduced = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 30);

  const plaster = new THREE.MeshStandardMaterial({ color: '#fdf4ea', roughness: 1 });
  const inner = new THREE.MeshStandardMaterial({ color: '#f6e8d6', roughness: 1 });

  const W = 1.24; // half width of the niche
  const SPRING = 1.95; // where the arch begins
  const DEPTH = 0.62;

  const outline = new THREE.Shape();
  outline.moveTo(-4, -2);
  outline.lineTo(4, -2);
  outline.lineTo(4, 5.4);
  outline.lineTo(-4, 5.4);
  outline.closePath();
  const hole = new THREE.Path();
  hole.moveTo(-W, 0);
  hole.lineTo(-W, SPRING);
  hole.absarc(0, SPRING, W, Math.PI, 0, true);
  hole.lineTo(W, 0);
  hole.closePath();
  outline.holes.push(hole);
  const wall = mesh(new THREE.ExtrudeGeometry(outline, { depth: DEPTH, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 5, curveSegments: 48 }), plaster, 0, 0, -DEPTH);
  scene.add(wall);
  scene.add(mesh(new THREE.PlaneGeometry(3, 4), inner, 0, 1.6, -DEPTH + 0.03));

  const levels = [0.08, 1.0, 1.95];
  levels.forEach((y, i) => scene.add(mesh(new THREE.BoxGeometry(W * 2, i ? 0.07 : 0.16, DEPTH + (i ? -0.04 : 0.06)), plaster, 0, y - (i ? 0.035 : 0.08), -DEPTH / 2)));

  scene.add(new THREE.HemisphereLight('#ffffff', '#f0dcc4', 1.75));
  const keyLight = new THREE.DirectionalLight('#fff4e6', 1.75);
  keyLight.position.set(-2.4, 5, 5);
  keyLight.target.position.set(0, 1.5, -0.3);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.setScalar(1024);
  Object.assign(keyLight.shadow.camera, { left: -2.6, right: 2.6, top: 2.8, bottom: -2.8, near: 1, far: 12 });
  keyLight.shadow.bias = -0.0006;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight, keyLight.target);
  [[0, 3.02], [0, 1.82], [0, 0.88]].forEach(([x, y]) => {
    const l = new THREE.PointLight('#ffba66', 0.75, 1.9, 1.7);
    l.position.set(x, y, -0.2);
    scene.add(l);
  });
  const spot = new THREE.PointLight('#ffc476', 0, 1.6, 1.6);
  scene.add(spot);

  // Order matches the menu chapters: top, middle, then bottom shelf.
  const builders = [
    [() => face(false), -0.68, 2], [embrace, 0, 2], [() => face(true), 0.68, 2],
    [() => ring(mats.red(), 0.13, 0.078), -0.76, 1], [() => ring(mats.black(), 0.19, 0.1), 0, 1], [() => ring(mats.white(), 0.125, 0.066), 0.76, 1],
    [() => jug(mats.blue()), -0.74, 0], [bottle, 0, 0], [() => jug(mats.white()), 0.74, 0],
  ];
  const items = builders.map(([make, x, level], i) => {
    const object = make();
    if (level < 2) object.scale.setScalar(level === 1 ? 1.15 : 1.12);
    object.position.set(x, levels[level], -0.3);
    object.traverse((o) => (o.userData.index = i));
    scene.add(object);

    // A generous invisible target so small objects are easy to tap.
    const target = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.84, 0.4), new THREE.MeshBasicMaterial({ visible: false }));
    target.position.set(x, levels[level] + 0.4, -0.2);
    target.userData.index = i;
    scene.add(target);
    return { object, target, x, y: levels[level], spin: 0, lift: 0, spinTo: 0 };
  });

  let active = 0, hover = -1;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const ray = new THREE.Raycaster();

  function pick(e) {
    const r = canvas.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);
    pointer.tx = nx;
    pointer.ty = ny;
    ray.setFromCamera({ x: nx, y: ny }, camera);
    const hits = ray.intersectObjects(items.map((i) => i.target));
    return hits.length ? hits[0].object.userData.index : -1;
  }
  canvas.addEventListener('pointermove', (e) => {
    const i = pick(e);
    if (i !== hover) {
      hover = i;
      canvas.style.cursor = i < 0 ? '' : 'pointer';
      onHover?.(i);
    }
  });
  canvas.addEventListener('pointerleave', () => {
    hover = -1;
    pointer.tx = pointer.ty = 0;
    onHover?.(-1);
  });
  canvas.addEventListener('click', (e) => {
    const i = pick(e);
    if (i >= 0) onPick?.(i);
  });

  function resize() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    draw(0.016, true);
  }

  function draw(dt, snap = false) {
    const k = snap ? 1 : Math.min(1, dt * 6);
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);
    items.forEach((it, i) => {
      const on = i === active ? 1 : i === hover ? 0.55 : 0;
      it.lift += (on - it.lift) * k;
      it.spin += (it.spinTo - it.spin) * (snap ? 1 : Math.min(1, dt * 3.2));
      it.object.position.y = it.y + it.lift * 0.05;
      it.object.position.z = -0.3 + it.lift * 0.16;
      it.object.rotation.y = it.spin + pointer.x * 0.35 * it.lift;
    });
    const a = items[active];
    spot.position.lerp(V(a.x, a.y + 0.5, 0.32), k);
    spot.intensity += (1.5 - spot.intensity) * k;

    // Frame the whole arch whatever the canvas proportions.
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = Math.max(3.62 / (2 * t), 2.86 / (2 * t * camera.aspect));
    camera.position.set(pointer.x * 0.5, 1.62 + pointer.y * 0.24, dist);
    camera.lookAt(0, 1.58, -0.2);
    renderer.render(scene, camera);
  }

  let raf = 0, last = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    draw(dt);
  }

  resize();
  return {
    resize,
    select(i) {
      if (i !== active) items[i].spinTo += Math.PI * 2;
      active = i;
      if (reduced) draw(0.016, true);
    },
    hover(i) { hover = i; },
    start() { if (!raf && !reduced) { last = performance.now(); raf = requestAnimationFrame(frame); } },
    stop() { cancelAnimationFrame(raf); raf = 0; },
  };
}
