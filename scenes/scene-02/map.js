// Sets for Episode 003 Scene 2 (What we know) — map + plaza + TV.
// Three separate sets, cut between beats with a short fade to black in
// the overlay (ui.js). All depictions are pixel-art RECONSTRUCTIONS.
// Map rule: Thailand landmass + marker ONLY — NO country borders.
import * as THREE from 'three';
import { PX, ramp, texOf, glow, mulberry, h2, rock, cobbles } from './px.js';
import { mat, mesh, box, windowQuad } from './kit.js';
import { sky, stars, flick } from './fx.js';
import { clamp, seg, ss, lerp, monotone } from '/core/lib.js';

// —— Camera keyframe easing (monotone poses, smoothstep per segment) ——
function camAt(CAM, t) {
  let i = 0;
  while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1], u = ss(seg(t, a.t, b.t));
  return {
    pos: [lerp(a.pos[0], b.pos[0], u), lerp(a.pos[1], b.pos[1], u), lerp(a.pos[2], b.pos[2], u)],
    look: [lerp(a.look[0], b.look[0], u), lerp(a.look[1], b.look[1], u), lerp(a.look[2], b.look[2], u)],
    fov: lerp(a.fov, b.fov, u),
  };
}
function applyCam(cam, C, _v) {
  cam.fov = C.fov; cam.updateProjectionMatrix();
  cam.position.set(C.pos[0], C.pos[1], C.pos[2]);
  cam.lookAt(_v.set(C.look[0], C.look[1], C.look[2]));
  cam.updateMatrixWorld();
}

// —— Stylised Thailand outline (normalised canvas coords, north at top) ——
// Deliberately schematic: a landmass shape only, no borders, no labels.
const THAI = [
  [0.40, 0.03], [0.52, 0.01], [0.62, 0.04], [0.66, 0.09], [0.60, 0.14],
  [0.68, 0.18], [0.70, 0.24], [0.64, 0.30], [0.58, 0.36], [0.56, 0.42],
  [0.52, 0.48], [0.50, 0.54], [0.47, 0.60], [0.44, 0.66], [0.40, 0.72],
  [0.33, 0.78], [0.26, 0.84], [0.20, 0.90], [0.15, 0.96], [0.11, 0.99],
  [0.18, 0.92], [0.24, 0.85], [0.30, 0.77], [0.34, 0.68], [0.36, 0.58],
  [0.33, 0.48], [0.30, 0.38], [0.32, 0.28], [0.35, 0.18], [0.36, 0.08],
];
function inPoly(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
    if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
  }
  return inside;
}
// Korat (northeast) in normalised coords — the marker sits here.
const KORAT = [0.60, 0.22];
const MAP_W = 16, MAP_H = 22;   // map plane metres (128:176 canvas aspect)

function mapCanvas() {
  const P = new PX(128, 176), LAND = ramp(['#12283f', '#16324e', '#1b3c5c', '#22486b']);
  P.fill((x, y) => {
    const nx = x / 128, ny = y / 176;
    if (!inPoly(nx, ny, THAI)) {
      // deep sea around the landmass
      const v = .25 + (h2(x >> 2, y >> 2, 11) - .5) * .25;
      return ramp(['#070d18', '#0a1424', '#0d1a2e'])(v, x, y);
    }
    // amber coastline: land pixels whose neighbour is sea
    const e = 3 / 128;
    if (!inPoly(nx + e, ny, THAI) || !inPoly(nx - e, ny, THAI) || !inPoly(nx, ny + e, THAI) || !inPoly(nx, ny - e, THAI)) return '#ffb020';
    const v = .35 + (h2(x >> 2, y >> 2, 4) - .5) * .4 + (h2(x, y, 9) - .5) * .15;
    return LAND(v, x, y);
  });
  return P.done();
}

function tableCanvas() {
  const P = new PX(128, 128), G = ramp(['#0a0e16', '#0d121c', '#111724', '#161d2a']);
  P.fill((x, y) => { const v = .3 + (h2(x >> 2, y >> 2, 4) - .5) * .5 + (h2(x, y, 9) - .5) * .18; return G(v, x, y); });
  return P.done();
}

function nightSkyCanvas() {
  // Pixel night sky for the TV screen: dark blue, scattered stars, one
  // bright flash dot (the reconstructed light). Drawn, not footage.
  const P = new PX(160, 96);
  P.fill((x, y) => {
    const v = .25 + (1 - y / 96) * .3;
    let c = ramp(['#060a16', '#0a1226', '#101c38', '#16264a'])(v, x, y);
    const s = h2(x, y, 21);
    if (s > .992) c = '#dfe8ff';
    else if (s > .982) c = '#8fa6d8';
    const dx = x - 99, dy = y - 34, d2 = dx * dx + dy * dy;   // the flash
    if (d2 < 4) c = '#ffffff';
    else if (d2 < 12) c = '#cfe0ff';
    else if (d2 < 30) c = '#6f87c0';
    return c;
  });
  return P.done();
}

// ================= 2a — MAP =================
export function buildMap() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#0a1224', .012);
  let tiltC = .5;
  const SK = sky({ top: '#05080f', mid: '#0c1628', hor: '#182a48', moonI: .6 });
  scene.add(SK.mesh);
  const ST = stars(300, 9); scene.add(ST);

  const moon = new THREE.DirectionalLight('#7a94c8', 1.2);
  moon.position.set(-10, 22, 8); moon.target.position.set(0, 0, 0);
  moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024);
  Object.assign(moon.shadow.camera, { left: -25, right: 25, top: 20, bottom: -20, near: 1, far: 80 });
  moon.shadow.bias = -.0008; moon.shadow.normalBias = .03;
  scene.add(moon, moon.target);
  const hemi = new THREE.HemisphereLight('#2a4066', '#05070a', 1.2); scene.add(hemi);

  // Dark table the map diorama sits on.
  const table = new THREE.Mesh(new THREE.PlaneGeometry(80, 60),
    new THREE.MeshStandardMaterial({ map: texOf(tableCanvas()), roughness: .95 }));
  table.rotation.x = -Math.PI / 2; table.position.set(0, 0, -2); table.receiveShadow = true; scene.add(table);

  // The map itself: landmass plane, slightly raised.
  const mapMat = new THREE.MeshStandardMaterial({ map: texOf(mapCanvas()), roughness: .9 });
  const mapPlane = new THREE.Mesh(new THREE.PlaneGeometry(MAP_W, MAP_H), mapMat);
  mapPlane.rotation.x = -Math.PI / 2; mapPlane.position.set(0, .06, 0); mapPlane.receiveShadow = true; scene.add(mapPlane);

  // Korat marker: amber dot + glow + expanding pulse ring, flat on the map.
  const kx = (KORAT[0] - .5) * MAP_W, kz = (KORAT[1] - .5) * MAP_H;
  const markerMat = new THREE.MeshStandardMaterial({ color: '#201408', emissive: '#ffb020', emissiveIntensity: 3, roughness: .5 });
  const dot = new THREE.Mesh(new THREE.SphereGeometry(.22, 10, 8), markerMat);
  dot.position.set(kx, .28, kz); scene.add(dot);
  const dotGlow = glow('#ffb020', 2.2, .9); dotGlow.position.set(kx, .35, kz); scene.add(dotGlow);
  const ring = new THREE.Mesh(new THREE.RingGeometry(.42, .55, 48),
    new THREE.MeshBasicMaterial({ color: '#ffc05a', transparent: true, opacity: .8, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(kx, .12, kz); scene.add(ring);
  const markerLight = new THREE.PointLight('#ffb020', 4, 12, 1.5);
  markerLight.position.set(kx, 2.2, kz); scene.add(markerLight);

  const CAM = [
    { t: 0,   pos: [0, 26, 9],   look: [0, 0, -1],    fov: 36 },
    { t: 6.8, pos: [0.8, 20, 4], look: [kx, 0, kz],   fov: 32 },
  ];
  const _v = new THREE.Vector3(), _w = new THREE.Vector3();
  function update(t, shot, cam, post, renderer) {
    const C = camAt(CAM, t); applyCam(cam, C, _v);
    // Pulse ring: expands and fades, one cycle every ~1.4 s.
    const ph = (t * 0.7) % 1;
    ring.scale.setScalar(.6 + ph * 1.6);
    ring.material.opacity = .85 * (1 - ph);
    const pulse = 1 + .25 * Math.sin(t * 4.4);
    markerMat.emissiveIntensity = 3 * pulse;
    dotGlow.material.opacity = .9 * pulse;
    markerLight.intensity = 4 * (0.85 + .15 * flick(t, 2));
    ST.material.uniforms.t.value = t;
    const focusPt = _w.set(C.look[0], C.look[1], C.look[2]);
    post.dof.focus = cam.position.distanceTo(focusPt); post.dof.aper = 380; post.dof.maxCoc = 24;
    cam.updateMatrixWorld();
    tiltC = clamp(_w.copy(focusPt).project(cam).y * .5 + .5, .2, .8);
  }
  return { scene, update, get tiltC() { return tiltC; } };
}

// ================= 2b — PLAZA =================
function makeTelescope(x, z, tilt) {
  const g = new THREE.Group();
  const darkMat = new THREE.MeshStandardMaterial({ color: '#2c3648', roughness: .6, metalness: .2 });
  const tubeMat = new THREE.MeshStandardMaterial({ color: '#4a5a74', roughness: .55, metalness: .25 });
  const amberMat = new THREE.MeshStandardMaterial({ color: '#201408', emissive: '#ffb020', emissiveIntensity: 2.2, roughness: .5 });
  const base = mesh(new THREE.BoxGeometry(.8, .16, .8), darkMat); base.position.y = .08; g.add(base);
  const mount = mesh(new THREE.CylinderGeometry(.1, .24, 1.2, 10), darkMat); mount.position.y = .75; g.add(mount);
  // Tube points up and away from camera (toward -z).
  const dir = new THREE.Vector3(0, Math.cos(tilt), -Math.sin(tilt));
  const tube = mesh(new THREE.CylinderGeometry(.26, .32, 2.6, 12), tubeMat);
  tube.rotation.x = -tilt;
  tube.position.set(0, 1.35 + 1.3 * dir.y, 1.3 * dir.z); g.add(tube);
  const rim = mesh(new THREE.CylinderGeometry(.29, .29, .1, 12), amberMat);
  rim.rotation.x = -tilt;
  rim.position.set(0, 1.35 + 2.6 * dir.y, 2.6 * dir.z); g.add(rim);
  g.position.set(x, 0, z);
  return g;
}
function makeVisitor() {
  const g = new THREE.Group();
  const cloth = new THREE.MeshStandardMaterial({ color: '#2e3a52', roughness: .9 });
  const body = box(.5, 1.15, .32, cloth); body.position.y = 0; g.add(body);
  const head = mesh(new THREE.SphereGeometry(.22, 10, 8), cloth); head.position.y = 1.38; g.add(head);
  return g;
}

export function buildPlaza() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#0a1424', .02);
  let tiltC = .45;
  const SK = sky({ top: '#04070f', mid: '#0c1830', hor: '#1a2c50', moonI: .8 });
  scene.add(SK.mesh);
  const ST = stars(600, 5, { px: 4 }); scene.add(ST);

  const moon = new THREE.DirectionalLight('#8aa0cc', 1.9);
  moon.position.set(-8, 24, 10); moon.target.position.set(0, 0, 0);
  moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -30, right: 30, top: 20, bottom: -20, near: 1, far: 80 });
  moon.shadow.bias = -.0008; moon.shadow.normalBias = .03;
  scene.add(moon, moon.target);
  const hemi = new THREE.HemisphereLight('#3a5480', '#0a0d12', 2.2); scene.add(hemi);

  // Terrace floor: dark stone tiles, lifted so the diorama reads at night.
  const floorMat = mat(cobbles(128, 128, { seed: 5, cols: ['#1a2029', '#202634', '#272e3e', '#303a4c'] }));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(70, 44), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -4); floor.receiveShadow = true; scene.add(floor);

  // Observatory dome silhouette (back left) with warm windows.
  const domeMat = new THREE.MeshStandardMaterial({ color: '#141a26', roughness: .9 });
  const domeBase = box(7, 3, 5, domeMat); domeBase.position.set(-14, 0, -10); scene.add(domeBase);
  const dome = mesh(new THREE.SphereGeometry(3.2, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
  dome.position.set(-14, 3, -10); scene.add(dome);
  for (const wx of [-16.5, -14, -11.5]) {
    const wq = windowQuad(.9, 1.2); wq.position.set(wx, 1.3, -7.44); scene.add(wq);
  }
  const slit = mesh(new THREE.BoxGeometry(.5, 2.2, .1),
    new THREE.MeshStandardMaterial({ color: '#201408', emissive: '#ffc05a', emissiveIntensity: 1.6 }));
  slit.position.set(-14, 4.6, -7.05); scene.add(slit);

  // Telescope row along the terrace, all pointed at the sky.
  const scopes = [];
  for (let i = 0; i < 5; i++) {
    const sc = makeTelescope(-10 + i * 5, -2, .85 + (i % 2) * .08);
    scene.add(sc); scopes.push(sc);
  }

  // Lantern posts: warm practical light.
  const lanternLight = new THREE.PointLight('#ffb020', 8, 18, 1.5);
  lanternLight.position.set(0, 3, 2); scene.add(lanternLight);
  const lanternLight2 = new THREE.PointLight('#ffb020', 4, 14, 1.5);
  lanternLight2.position.set(-9, 3, 1); scene.add(lanternLight2);
  const lampMat = new THREE.MeshStandardMaterial({ color: '#201408', emissive: '#ffb020', emissiveIntensity: 2.4, roughness: .5 });
  for (const lx of [-12, 0, 12]) {
    const post = mesh(new THREE.CylinderGeometry(.07, .09, 2.2, 8),
      new THREE.MeshStandardMaterial({ color: '#1c222e', roughness: .8 }));
    post.position.set(lx, 1.1, 2); scene.add(post);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(.22, 10, 8), lampMat);
    lamp.position.set(lx, 2.35, 2); scene.add(lamp);
    const lg = glow('#ffb020', 1.6, .7); lg.position.set(lx, 2.35, 2); scene.add(lg);
  }
  const fill = new THREE.PointLight('#8fa6e0', 3.0, 14, 2); scene.add(fill);

  // Visitors' silhouettes drifting slowly between the telescopes.
  const v1x = monotone([[6.8, -7.5], [11, -5], [15.4, -3]]);
  const v2x = monotone([[6.8, 3], [11, 5], [15.4, 7.5]]);
  const v1 = makeVisitor(); v1.position.set(-7.5, 0, .8); scene.add(v1);
  const v2 = makeVisitor(); v2.position.set(3, 0, 1.2); scene.add(v2);
  const v3 = makeVisitor(); v3.position.set(-2.5, 0, -0.5); scene.add(v3);

  const CAM = [
    { t: 6.8,  pos: [-13, 5.2, 12],   look: [-6, 2.4, -2],   fov: 33 },
    { t: 11,   pos: [-3, 5.5, 12.5],  look: [0, 2.5, -2.5],  fov: 33 },
    { t: 15.4, pos: [8, 5.2, 12],     look: [4, 2.4, -2.5],  fov: 33 },
  ];
  const _v = new THREE.Vector3(), _w = new THREE.Vector3();
  function update(t, shot, cam, post, renderer) {
    const C = camAt(CAM, t); applyCam(cam, C, _v);
    v1.position.x = v1x(t);
    v2.position.x = v2x(t);
    v3.position.x = -2.5 + .3 * Math.sin(t * .5);   // idle sway
    v3.rotation.y = .4 * Math.sin(t * .3);
    lanternLight.intensity = 8 * (0.9 + .1 * flick(t, 1));
    lanternLight2.intensity = 4 * (0.9 + .1 * flick(t, 4));
    fill.position.set(C.pos[0], 3, 8);
    ST.material.uniforms.t.value = t;
    ST.material.uniforms.k.value = 1.6;
    renderer.toneMappingExposure = 1.6;   // lift the night plaza (skill §9: dark scenes must read)
    const focusPt = _w.set(C.look[0], C.look[1], C.look[2]);
    post.dof.focus = cam.position.distanceTo(focusPt); post.dof.aper = 380; post.dof.maxCoc = 24;
    cam.updateMatrixWorld();
    tiltC = clamp(_w.copy(focusPt).project(cam).y * .5 + .5, .2, .8);
  }
  return { scene, update, get tiltC() { return tiltC; } };
}

// ================= 2c + 2d — TV =================
export function buildTV() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#05070c', .015);
  let tiltC = .5;
  const SK = sky({ top: '#03050a', mid: '#081020', hor: '#12203c', moonI: .4 });
  scene.add(SK.mesh);

  const hemi = new THREE.HemisphereLight('#22344f', '#030405', 1.1); scene.add(hemi);
  const screenLight = new THREE.PointLight('#9db8e8', 3, 10, 1.8);
  screenLight.position.set(0, .5, 2.5); scene.add(screenLight);

  const skyTex = texOf(nightSkyCanvas());
  const tvGroup = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: '#14181f', roughness: .7 });
  const frame = mesh(new THREE.BoxGeometry(5.6, 3.6, .35), frameMat);
  frame.position.set(0, .2, 0); tvGroup.add(frame);
  const screenMat = new THREE.MeshStandardMaterial({
    map: skyTex, emissiveMap: skyTex, emissive: new THREE.Color('#bfd4ff'),
    emissiveIntensity: 1.4, roughness: .5,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 3.0), screenMat);
  screen.position.set(0, .2, .19); tvGroup.add(screen);
  // The single flashing light inside the screen (reconstruction).
  const flashMat = new THREE.MeshStandardMaterial({ color: '#111111', emissive: '#ffffff', emissiveIntensity: 3 });
  const flash = new THREE.Mesh(new THREE.SphereGeometry(.11, 10, 8), flashMat);
  flash.position.set(.6, .65, .32); tvGroup.add(flash);
  const flashGlow = glow('#dfe8ff', 1.3, .9); flashGlow.position.set(.6, .65, .4); tvGroup.add(flashGlow);
  const tvGlow = glow('#7d9bd8', 5.5, .35); tvGlow.position.set(0, .2, -.4); tvGroup.add(tvGlow);
  scene.add(tvGroup);
  const tvMats = [];
  tvGroup.traverse(o => { if (o.isMesh) { o.material.transparent = true; tvMats.push(o.material); } });
  const tvGlows = [flashGlow, tvGlow];

  // Frozen frame for beat 2d: the same sky, small in a dark field.
  const frozen = new THREE.Group();
  const frozenMat = new THREE.MeshStandardMaterial({
    map: skyTex, emissiveMap: skyTex, emissive: new THREE.Color('#bfd4ff'),
    emissiveIntensity: 1.1, roughness: .6, transparent: true, opacity: 0,
  });
  const frozenPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.05), frozenMat);
  frozen.add(frozenPlane);
  const frozenDotMat = new THREE.MeshStandardMaterial({ color: '#111111', emissive: '#ffffff', emissiveIntensity: 2.2, transparent: true, opacity: 0 });
  const frozenDot = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 8), frozenDotMat);
  frozenDot.position.set(.2, .16, .06); frozen.add(frozenDot);
  const frozenGlow = glow('#dfe8ff', .7, .8); frozenGlow.position.set(.2, .16, .1); frozenGlow.material.opacity = 0; frozen.add(frozenGlow);
  frozen.position.set(0, .2, .6);
  frozen.visible = false;
  scene.add(frozen);

  const CAM = [
    { t: 15.4,  pos: [0, .4, 10],    look: [0, .2, 0], fov: 34 },
    { t: 19.0,  pos: [0, .4, 8],     look: [0, .2, 0], fov: 34 },
    { t: 22.98, pos: [0, .6, 10.5],  look: [0, .2, 0], fov: 34 },
  ];
  const _v = new THREE.Vector3(), _w = new THREE.Vector3();
  function update(t, shot, cam, post, renderer) {
    const C = camAt(CAM, t); applyCam(cam, C, _v);
    // Flash blinks inside the screen during 2c; frozen steady in 2d.
    const blink = Math.sin(t * 6.5) > 0 ? 1 : .12;
    const flashOn = t < 19.0 ? blink : .55;
    flashMat.emissiveIntensity = 3 * flashOn;
    flashGlow.material.opacity = .9 * flashOn;
    screenLight.intensity = 3 * (0.7 + .3 * flashOn);
    // Beat 2d: the TV fades out, the frozen frame fades in.
    const tvFade = 1 - ss(seg(t, 19.0, 19.8));
    for (const m of tvMats) m.opacity = tvFade;
    for (const g of tvGlows) g.material.opacity = (g === flashGlow ? .9 * flashOn : .35) * tvFade;
    screenLight.intensity *= tvFade;
    const frIn = ss(seg(t, 19.0, 19.3));
    frozen.visible = t >= 19.0;
    frozenMat.opacity = frIn;
    frozenDotMat.opacity = frIn;
    frozenGlow.material.opacity = .8 * frIn;
    frozen.scale.setScalar(.92 + .08 * frIn);
    const focusPt = _w.set(C.look[0], C.look[1], C.look[2]);
    post.dof.focus = cam.position.distanceTo(focusPt); post.dof.aper = 380; post.dof.maxCoc = 24;
    cam.updateMatrixWorld();
    tiltC = clamp(_w.copy(focusPt).project(cam).y * .5 + .5, .2, .8);
  }
  return { scene, update, get tiltC() { return tiltC; } };
}
