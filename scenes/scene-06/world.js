// Sets for Episode 003 Scene 6 (The world is looking up) — screens +
// counter + wide sky. Three separate sets, cut between beats with a
// short fade to black in the overlay (ui.js); both cuts fall in VO
// pauses. All depictions are pixel-art RECONSTRUCTIONS: the screens
// show an abstract drawn night sky (never real footage, no readable
// real channel names), the vintage frame is a drawn sepia still.
import * as THREE from 'three';
import { PX, ramp, texOf, glow, mulberry, h2, cobbles } from './px.js';
import { mat, mesh, box, windowQuad } from './kit.js';
import { sky, stars, flick, particles } from './fx.js';
import { clamp, seg, ss, lerp } from '/core/lib.js';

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

// —— The drawn night sky every screen shows (same event, same sky) ——
function nightSkyCanvas() {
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

// —— Vintage 1940s frame: sepia drawn sky, small plane silhouette,
// film-sprocket border. Clearly a DRAWN still, never archive footage. ——
function vintageCanvas() {
  const P = new PX(160, 96);
  P.fill((x, y) => {
    const v = .2 + (1 - y / 96) * .35;
    let c = ramp(['#241a0c', '#4a3414', '#7a5c28', '#a8843f'])(v, x, y);
    const s = h2(x, y, 31);
    if (s > .993) c = '#f4e2b8';
    else if (s > .984) c = '#c9a86a';
    const dx = x - 99, dy = y - 34, d2 = dx * dx + dy * dy;   // the same flash, sepia
    if (d2 < 4) c = '#fff6dd';
    else if (d2 < 12) c = '#e8cf96';
    else if (d2 < 30) c = '#a8843f';
    return c;
  });
  // Small 1940s twin-prop silhouette, dark sepia, centre-left.
  P.poly([[52, 44], [58, 41], [86, 41], [92, 44], [86, 47], [58, 47]], '#1c130a');   // fuselage
  P.poly([[62, 36], [66, 36], [68, 42], [64, 42]], '#1c130a');   // wing up
  P.poly([[70, 48], [74, 48], [72, 54], [68, 54]], '#1c130a');   // wing down
  P.rect(88, 42, 6, 3, '#1c130a');   // tail
  // Film border + sprocket holes: reads as an old film frame, not footage.
  P.rect(0, 0, 160, 4, '#120c04'); P.rect(0, 92, 160, 4, '#120c04');
  P.rect(0, 0, 3, 96, '#120c04'); P.rect(157, 0, 3, 96, '#120c04');
  for (let x = 8; x < 152; x += 12) { P.rect(x, 1, 6, 2, '#3a2a10'); P.rect(x, 93, 6, 2, '#3a2a10'); }
  return P.done();
}

// One glowing screen (TV/phone): dark frame + emissive drawn sky + glow.
function makeScreen(skyTex, w, h, opts = {}) {
  const g = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: opts.frame ?? '#14181f', roughness: .7 });
  const frame = mesh(new THREE.BoxGeometry(w + .3, h + .3, .28), frameMat);
  frame.position.z = -.06; g.add(frame);
  const screenMat = new THREE.MeshStandardMaterial({
    map: skyTex, emissiveMap: skyTex, emissive: new THREE.Color(opts.emissive ?? '#bfd4ff'),
    emissiveIntensity: opts.ei ?? 1.4, roughness: .5,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), screenMat);
  screen.position.z = .1; g.add(screen);
  const gl = glow(opts.glow ?? '#7d9bd8', Math.max(w, h) * 1.5, .32);
  gl.position.z = -.3; g.add(gl);
  return { group: g, screenMat, glow: gl, base: opts.ei ?? 1.4 };
}

function makeTelescope(x, z, tilt) {
  const g = new THREE.Group();
  const darkMat = new THREE.MeshStandardMaterial({ color: '#2c3444', roughness: .6, metalness: .2 });
  const tubeMat = new THREE.MeshStandardMaterial({ color: '#55648a', roughness: .55, metalness: .25 });
  const amberMat = new THREE.MeshStandardMaterial({ color: '#201408', emissive: '#ffb020', emissiveIntensity: 2.0, roughness: .5 });
  const base = mesh(new THREE.BoxGeometry(.8, .16, .8), darkMat); base.position.y = .08; g.add(base);
  const mount = mesh(new THREE.CylinderGeometry(.1, .24, 1.2, 10), darkMat); mount.position.y = .75; g.add(mount);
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

// ================= 6a — SCREENS =================
export function buildScreens() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#0a1424', .016);
  let tiltC = .45;
  const SK = sky({ top: '#04070f', mid: '#0c1830', hor: '#1a2c50', moonI: .8 });
  scene.add(SK.mesh);
  const ST = stars(400, 9); scene.add(ST);

  const moon = new THREE.DirectionalLight('#8aa0cc', 1.5);
  moon.position.set(-8, 24, 10); moon.target.position.set(0, 0, 0);
  moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -30, right: 30, top: 20, bottom: -20, near: 1, far: 80 });
  moon.shadow.bias = -.0008; moon.shadow.normalBias = .03;
  scene.add(moon, moon.target);
  const hemi = new THREE.HemisphereLight('#3a5480', '#0a0d12', 1.8); scene.add(hemi);

  // Rooftop skyline the screens stand on: dark slabs + warm windows.
  const groundMat = mat(cobbles(128, 128, { seed: 5, cols: ['#10141d', '#141926', '#1a2030', '#202838'] }));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 50), groundMat);
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -6); ground.receiveShadow = true; scene.add(ground);
  const roofMat = new THREE.MeshStandardMaterial({ color: '#161c28', roughness: .9 });
  const roofMat2 = new THREE.MeshStandardMaterial({ color: '#1c2333', roughness: .9 });
  const roofs = [
    { x: -15, z: -4, w: 6, h: 1.2, d: 5 }, { x: -9.5, z: -2.5, w: 6.5, h: 2.0, d: 5 },
    { x: -4, z: -5.5, w: 5, h: 0.8, d: 5 }, { x: 1.5, z: -3, w: 7, h: 1.6, d: 5 },
    { x: 7, z: -5, w: 5, h: 1.0, d: 5 }, { x: 12.5, z: -3.5, w: 6, h: 2.2, d: 5 },
  ];
  for (const r of roofs) {
    const b = box(r.w, r.h, r.d, r.x % 2 ? roofMat : roofMat2);
    b.position.set(r.x, 0, r.z); scene.add(b);
    const wq = windowQuad(.8, 1.0); wq.position.set(r.x - 1.2, r.h * .55, r.z + r.d / 2 + .02); scene.add(wq);
    const wq2 = windowQuad(.8, 1.0); wq2.position.set(r.x + 1.2, r.h * .55, r.z + r.d / 2 + .02); scene.add(wq2);
  }
  // Antennas on two rooftops, thin masts with a faint red tip.
  const antMat = new THREE.MeshStandardMaterial({ color: '#0e1218', roughness: .8 });
  const tipMat = new THREE.MeshStandardMaterial({ color: '#200505', emissive: '#ff4030', emissiveIntensity: 1.6 });
  for (const [ax, az, ah] of [[-12, -4, 3.4], [4.5, -3, 3.0]]) {
    const m = mesh(new THREE.CylinderGeometry(.05, .07, 2.4, 6), antMat);
    m.position.set(ax, ah + 1.2, az); scene.add(m);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), tipMat);
    tip.position.set(ax, ah + 2.45, az); scene.add(tip);
  }

  // The row of glowing screens — each showing the same drawn night sky.
  const skyTex = texOf(nightSkyCanvas());
  const sepiaTex = texOf(vintageCanvas());
  const screens = [];
  const defs = [
    { x: -15, z: -4, w: 4.2, base: 1.2 },
    { x: -9.5, z: -2.5, w: 3.4, base: 2.0 },
    { x: -4, z: -5.5, w: 4.6, base: 0.8, vintage: true },
    { x: 1.5, z: -3, w: 5.0, base: 1.6 },
    { x: 7, z: -5, w: 3.6, base: 1.0 },
    { x: 12.5, z: -3.5, w: 4.4, base: 2.2 },
  ];
  for (const d of defs) {
    const h = d.w * .625;
    const s = d.vintage
      ? makeScreen(sepiaTex, d.w, h, { frame: '#6b5322', emissive: '#e8c890', ei: 1.2, glow: '#d8a860' })
      : makeScreen(skyTex, d.w, h);
    s.group.position.set(d.x, d.base + h / 2 + .35, d.z);
    scene.add(s.group); screens.push(s);
  }
  // One phone, portrait, standing on the rooftop at x=4.5 — "TVs and phones".
  const phone = makeScreen(skyTex, 1.3, 2.2);
  phone.group.position.set(4.6, 1.6 + 1.45, -1.2);
  scene.add(phone.group); screens.push(phone);

  // Cool practical light from the screens themselves.
  const screenLight = new THREE.PointLight('#9db8e8', 3, 16, 1.8);
  screenLight.position.set(-4, 3.5, 1); scene.add(screenLight);
  const screenLight2 = new THREE.PointLight('#9db8e8', 2.5, 14, 1.8);
  screenLight2.position.set(9, 3.5, 1); scene.add(screenLight2);

  const CAM = [
    { t: 0,   pos: [-13, 4.2, 10.5], look: [-6, 2.4, -3], fov: 34 },
    { t: 8.2, pos: [9, 4.2, 10.5],   look: [5, 2.4, -3],  fov: 34 },
  ];
  const _v = new THREE.Vector3(), _w = new THREE.Vector3();
  function update(t, shot, cam, post, renderer) {
    const C = camAt(CAM, t); applyCam(cam, C, _v);
    // Screens breathe very gently (flicker ~±4%) — alive, not static.
    for (let i = 0; i < screens.length; i++) {
      const f = 0.96 + .04 * flick(t, i * 3);
      screens[i].screenMat.emissiveIntensity = screens[i].base * f;
      screens[i].glow.material.opacity = .32 * f;
    }
    screenLight.intensity = 3 * (0.9 + .1 * flick(t, 1));
    screenLight2.intensity = 2.5 * (0.9 + .1 * flick(t, 5));
    ST.material.uniforms.t.value = t;
    renderer.toneMappingExposure = 1.5;   // lift the night city (skill §9)
    const focusPt = _w.set(C.look[0], C.look[1], C.look[2]);
    post.dof.focus = cam.position.distanceTo(focusPt); post.dof.aper = 380; post.dof.maxCoc = 24;
    cam.updateMatrixWorld();
    tiltC = clamp(_w.copy(focusPt).project(cam).y * .5 + .5, .2, .8);
  }
  return { scene, update, get tiltC() { return tiltC; } };
}

// ================= 6b — COUNTER =================
export function buildCounter() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#05070c', .015);
  let tiltC = .5;
  const SK = sky({ top: '#03050a', mid: '#081020', hor: '#12203c', moonI: .5 });
  scene.add(SK.mesh);
  const ST = stars(500, 7); scene.add(ST);
  const hemi = new THREE.HemisphereLight('#22344f', '#030405', 1.2); scene.add(hemi);

  // One big screen, growing from 0.55× to full size over 8.2–11 s.
  const skyTex = texOf(nightSkyCanvas());
  const big = makeScreen(skyTex, 10, 6.2, { glow: '#8fb0e8' });
  const bigGroup = new THREE.Group();
  bigGroup.add(big.group);
  bigGroup.position.set(0, 2.4, 0);
  scene.add(bigGroup);
  const screenLight = new THREE.PointLight('#9db8e8', 4, 18, 1.8);
  screenLight.position.set(0, 2.4, 4); scene.add(screenLight);

  // Light-dots multiplying around the big screen like stars (deterministic,
  // seeded positions; count grows 8 → 90 over 8.6–13.5 s).
  const R = mulberry(7), dots = [];
  for (let i = 0; i < 90; i++) {
    const a = R() * Math.PI * 2, rx = 6.2 + R() * 3.2, ry = 3.6 + R() * 1.8;
    dots.push({ x: Math.cos(a) * rx, y: 2.4 + Math.sin(a) * ry, z: -.6 + R() * 1.2, warm: R() < .66, ph: R() * 10, s: .5 + R() * .9 });
  }
  const pts = particles(90, (i, t, tmp) => {
    const d = dots[i];
    const n = Math.floor(lerp(8, 90, ss(seg(t, 8.6, 13.5))));
    tmp.x = d.x; tmp.y = d.y; tmp.z = d.z;
    tmp.a = i < n ? (.55 + .45 * Math.sin(t * 2 + d.ph)) : 0;
    tmp.s = d.s;
    if (d.warm) { tmp.r = 1; tmp.g = .78; tmp.b = .4; }
    else { tmp.r = .8; tmp.g = .88; tmp.b = 1; }
  });
  scene.add(pts);

  const CAM = [
    { t: 8.2,  pos: [0, 2.6, 14], look: [0, 2.4, 0], fov: 36 },
    { t: 14.8, pos: [0, 2.3, 10], look: [0, 2.4, 0], fov: 32 },
  ];
  const _v = new THREE.Vector3(), _w = new THREE.Vector3();
  function update(t, shot, cam, post, renderer) {
    const C = camAt(CAM, t); applyCam(cam, C, _v);
    const g = .55 + .45 * ss(seg(t, 8.2, 11));
    bigGroup.scale.setScalar(g);
    big.screenMat.emissiveIntensity = 1.4 * (0.96 + .04 * flick(t, 2));
    big.glow.material.opacity = .32 * g;
    screenLight.intensity = 4 * g * (0.9 + .1 * flick(t, 1));
    pts.userData.update(t);
    ST.material.uniforms.t.value = t;
    renderer.toneMappingExposure = 1.35;
    const focusPt = _w.set(C.look[0], C.look[1], C.look[2]);
    post.dof.focus = cam.position.distanceTo(focusPt); post.dof.aper = 380; post.dof.maxCoc = 24;
    cam.updateMatrixWorld();
    tiltC = clamp(_w.copy(focusPt).project(cam).y * .5 + .5, .2, .8);
  }
  return { scene, update, get tiltC() { return tiltC; } };
}

// ================= 6c — SKY =================
export function buildSky() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#0a1424', .02);
  let tiltC = .45;
  const SK = sky({ top: '#04070f', mid: '#0c1830', hor: '#1a2c50', moonI: .9 });
  scene.add(SK.mesh);
  const ST = stars(900, 5, { px: 3 }); scene.add(ST);

  const moon = new THREE.DirectionalLight('#8aa0cc', 1.8);
  moon.position.set(-8, 24, 10); moon.target.position.set(0, 0, 0);
  moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -30, right: 30, top: 20, bottom: -20, near: 1, far: 80 });
  moon.shadow.bias = -.0008; moon.shadow.normalBias = .03;
  scene.add(moon, moon.target);
  const hemi = new THREE.HemisphereLight('#3a5480', '#0a0d12', 1.8); scene.add(hemi);
  // Soft fill from the camera side: the telescope tubes point away from
  // the moon, so their camera-facing sides need their own light or they
  // crush to black against the dark ground (first stills round).
  const camFill = new THREE.DirectionalLight('#a8bce0', 1.0);
  camFill.position.set(2, 8, 14); camFill.target.position.set(0, 2, -4);
  scene.add(camFill, camFill.target);

  // Dark ground + low ridge silhouettes along the horizon.
  const groundMat = mat(cobbles(128, 128, { seed: 9, cols: ['#0d1119', '#11151f', '#151a26', '#1a2029'] }));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 50), groundMat);
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -6); ground.receiveShadow = true; scene.add(ground);
  // Low ridge silhouettes FAR behind the telescopes, so the telescope
  // tubes silhouette against the sky — not against a black ridge.
  const ridgeMat = new THREE.MeshStandardMaterial({ color: '#0b0f16', roughness: 1 });
  for (const [rx, rz, rw, rh] of [[-18, -20, 14, 1.2], [-4, -22, 18, 1.5], [12, -20, 12, 1.0], [22, -21, 10, 1.3]]) {
    const r = box(rw, rh, 4, ridgeMat); r.position.set(rx, 0, rz); scene.add(r);
  }

  // Telescopes pointed up along the horizon — the world looking up.
  const scopes = [];
  for (let i = 0; i < 6; i++) {
    const sc = makeTelescope(-15 + i * 6, -4, .85 + (i % 2) * .1);
    scene.add(sc); scopes.push(sc);
  }
  const fill = new THREE.PointLight('#8fa6e0', 2.5, 16, 2);
  fill.position.set(0, 3, 6); scene.add(fill);

  const CAM = [
    { t: 14.8,  pos: [0, 3.4, 8],  look: [0, 4.2, -6], fov: 30 },
    { t: 19.12, pos: [0, 6, 15],   look: [0, 5, -8],   fov: 36 },
  ];
  const _v = new THREE.Vector3(), _w = new THREE.Vector3();
  function update(t, shot, cam, post, renderer) {
    const C = camAt(CAM, t); applyCam(cam, C, _v);
    fill.position.set(C.pos[0], 3, 6);
    ST.material.uniforms.t.value = t;
    ST.material.uniforms.k.value = 1.4;
    renderer.toneMappingExposure = 1.6;   // lift the night sky (skill §9)
    const focusPt = _w.set(C.look[0], C.look[1], C.look[2]);
    post.dof.focus = cam.position.distanceTo(focusPt); post.dof.aper = 380; post.dof.maxCoc = 24;
    cam.updateMatrixWorld();
    tiltC = clamp(_w.copy(focusPt).project(cam).y * .5 + .5, .2, .8);
  }
  return { scene, update, get tiltC() { return tiltC; } };
}
