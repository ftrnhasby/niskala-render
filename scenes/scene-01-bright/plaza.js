// Set S1 — Night stargazing plaza in Korat (Episode 003, Scene 1).
// Cold blue night sky with stars; a row of telescopes on tripods; a small
// crowd of anonymous pixel silhouettes looking up; warm lantern light at
// the plaza edge. At t≈8.0 a single warm light flashes in the sky — a
// pixel-art RECONSTRUCTION that blinks twice, brighter than any star.
// In beat 1c the sky darkens and small glowing phone screens light up one
// by one across the frame, like stars multiplying. In beat 1d the frame
// returns to the wide night sky with the single light small and still.
// One continuous shot: slow push-in, tracking the light, slow pull-back.
import * as THREE from 'three';
import { PX, ramp, texOf, glow, mulberry, h2 } from './px.js';
import { mat, mesh } from './kit.js';
import { sky, stars, flick } from './fx.js';
import { clamp, seg, ss, lerp, monotone } from '/core/lib.js';

// —— Flash level curve: single warm point, blinks twice, then holds small ——
// 0 before 7.9; blink 1 up 7.9-8.05, down to 0.12 by 8.4; blink 2 up to 0.8
// by 8.6, down to a steady 0.25 by 9.2; small and still (0.18) from 19.5.
function flashLevel(t) {
  if (t < 7.9) return 0;
  if (t < 8.05) return ss(seg(t, 7.9, 8.05));
  if (t < 8.4) return lerp(1, .12, ss(seg(t, 8.05, 8.4)));
  if (t < 8.6) return lerp(.12, .8, ss(seg(t, 8.4, 8.6)));
  if (t < 9.2) return lerp(.8, .25, ss(seg(t, 8.6, 9.2)));
  if (t < 19.5) return .25 * (.9 + .1 * Math.sin(t * 6));   // faint twinkle
  return lerp(.25, .18, ss(seg(t, 19.5, 20.5)));
}

// —— Camera keyframes (pos / look / fov), eased between beats ——
const CAM = [
  { t: 0,     pos: [-9, 7.5, 15.5], look: [0, 2.5, -3],   fov: 34 },
  { t: 7,     pos: [-6.5, 7, 13.5], look: [1, 8, -10],    fov: 32 },
  { t: 8.05,  pos: [-6, 7.5, 13],   look: [5, 14.5, -16], fov: 31 },
  { t: 12.8,  pos: [-4, 8, 12.5],   look: [5, 14, -16],   fov: 30 },
  { t: 18.5,  pos: [-7, 8.5, 15],   look: [1, 10, -12],   fov: 34 },
  { t: 21.82, pos: [-9, 9, 16.5],   look: [3, 13, -15],   fov: 36 },
];
function camAt(t) {
  let i = 0;
  while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1], u = ss(seg(t, a.t, b.t));
  return {
    pos: [lerp(a.pos[0], b.pos[0], u), lerp(a.pos[1], b.pos[1], u), lerp(a.pos[2], b.pos[2], u)],
    look: [lerp(a.look[0], b.look[0], u), lerp(a.look[1], b.look[1], u), lerp(a.look[2], b.look[2], u)],
    fov: lerp(a.fov, b.fov, u),
  };
}

// —— Pixel textures ——
function plazaCanvas() {
  const P = new PX(256, 256), G = ramp(['#252f42', '#2b364e', '#37455f', '#46587a']);
  P.fill((x, y) => {
    const v = .3 + (h2(x >> 2, y >> 2, 4) - .5) * .5 + (h2(x, y, 9) - .5) * .18;
    if (x % 32 < 1 || y % 32 < 1) return '#1a2233';   // faint stone joints
    return G(v, x, y);
  });
  return P.done();
}
function pavilionCanvas() {
  const P = new PX(128, 48);
  P.fill((x, y) => {
    if (y > 8 && y < 38 && x % 16 < 8 && ((x / 16) | 0) % 3 === 0) return '#ffbf60';  // lit amber windows
    if (y > 8 && y < 38 && x % 16 < 8) return '#2a2118';                              // dark windows
    return '#0d1119';
  });
  return P.done();
}

export function buildPlaza() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#101a2c', .018);
  const R = mulberry(11);
  let tiltC = .45;

  // —— Sky dome + stars ——
  const SK = sky({ top: '#0a1020', mid: '#16294d', hor: '#243a63', moonI: 1.0 });
  scene.add(SK.mesh);
  const ST = stars(500, 9, { px: 3 }); scene.add(ST);

  // —— Light: dim blue moonlight (casts shadows) + cool skylight ——
  // Night scene, but it must still READ (skill §9: raise mid-tones ~2x).
  const moon = new THREE.DirectionalLight('#7a94c8', 2.2); moon.position.set(-10, 22, 8); moon.target.position.set(0, 0, 0);
  moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -30, right: 30, top: 20, bottom: -20, near: 1, far: 80 }); moon.shadow.bias = -.0008; moon.shadow.normalBias = .03;
  scene.add(moon, moon.target);
  const hemi = new THREE.HemisphereLight('#4a6a9a', '#141a26', 2.6); scene.add(hemi);

  // —— Plaza ground ——
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), new THREE.MeshStandardMaterial({ map: texOf(plazaCanvas()), roughness: .95 }));
  gnd.rotation.x = -Math.PI / 2; gnd.position.set(0, 0, -4); gnd.receiveShadow = true; scene.add(gnd);

  // —— Telescopes: 7 in a row, tripods + tubes tilted up at the sky ——
  const darkMetal = new THREE.MeshStandardMaterial({ color: '#1a2029', roughness: .6, metalness: .3 });
  const tubeMat = new THREE.MeshStandardMaterial({ color: '#232c3a', roughness: .5, metalness: .4 });
  const legGeo = new THREE.CylinderGeometry(.035, .035, 1.15, 6);
  const tubeGeo = new THREE.CylinderGeometry(.16, .19, 1.9, 10);
  const up = new THREE.Vector3(0, 1, 0);
  function makeTelescope(x, z, tilt, yaw) {
    const g = new THREE.Group();
    const top = new THREE.Vector3(0, 1.05, 0);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + .5;
      const foot = new THREE.Vector3(Math.cos(a) * .42, 0, Math.sin(a) * .42);
      const dir = foot.clone().sub(top).normalize();
      const leg = new THREE.Mesh(legGeo, darkMetal);
      leg.position.copy(top).add(foot).multiplyScalar(.5);
      leg.quaternion.setFromUnitVectors(up, dir.clone().negate());
      leg.castShadow = true; g.add(leg);
    }
    const tube = new THREE.Mesh(tubeGeo, tubeMat);
    tube.position.set(0, 1.55, 0); tube.rotation.order = 'YXZ'; tube.rotation.y = yaw; tube.rotation.x = -tilt;
    tube.castShadow = true; g.add(tube);
    const mount = new THREE.Mesh(new THREE.BoxGeometry(.3, .22, .3), darkMetal);
    mount.position.set(0, 1.05, 0); g.add(mount);
    g.position.set(x, 0, z); scene.add(g);
    return g;
  }
  const telescopes = [];
  for (let i = 0; i < 7; i++) {
    telescopes.push(makeTelescope(-12 + i * 4, -3 + (i % 2) * 1.2, .85 + (R() - .5) * .15, (R() - .5) * .3));
  }

  // —— Crowd: 14 anonymous silhouettes looking up ——
  const silMat = new THREE.MeshStandardMaterial({ color: '#2a3346', roughness: 1 });
  const silMat2 = new THREE.MeshStandardMaterial({ color: '#333d52', roughness: 1 });
  const heads = [];
  const crowd = new THREE.Group();
  for (let i = 0; i < 14; i++) {
    const x = -10 + i * 1.55 + (R() - .5) * .7;
    const z = 1.5 + (i % 3) * 1.3 + (R() - .5) * .5;
    const h = .95 + R() * .35;
    const person = new THREE.Group();
    const body = mesh(new THREE.BoxGeometry(.5, h, .32), i % 2 ? silMat : silMat2);
    body.position.set(0, h / 2, 0); person.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.17, 8, 8), i % 2 ? silMat : silMat2);
    head.position.set(0, h + .17, 0); head.castShadow = true; person.add(head);
    person.position.set(x, 0, z);
    person.rotation.y = (R() - .5) * .4;   // mostly facing the sky / telescopes (-z)
    crowd.add(person); heads.push(head);
  }
  scene.add(crowd);

  // —— Warm lantern posts at the plaza edge ——
  const lanternGlow = [];
  const postMat = new THREE.MeshStandardMaterial({ color: '#14100a', roughness: .9 });
  for (const [x, z] of [[-14, 0], [14, 0], [-13, -7], [13, -7]]) {
    const post = mesh(new THREE.BoxGeometry(.14, 2.4, .14), postMat);
    post.position.set(x, 0, z); scene.add(post);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(.34, .4, .34),
      new THREE.MeshStandardMaterial({ color: '#201408', emissive: '#ffb020', emissiveIntensity: 2.2, roughness: .6 }));
    lamp.position.set(x, 2.55, z); scene.add(lamp);
    const gl = glow('#ffb020', 1.6, .35); gl.position.set(x, 2.55, z); scene.add(gl); lanternGlow.push(gl);
  }
  const lantLightL = new THREE.PointLight('#ffb020', 10, 20, 1.5); lantLightL.position.set(-13.5, 2.6, -3); scene.add(lantLightL);
  const lantLightR = new THREE.PointLight('#ffb020', 10, 20, 1.5); lantLightR.position.set(13.5, 2.6, -3); scene.add(lantLightR);
  const fill = new THREE.PointLight('#8fa6e0', 7.0, 14, 2); fill.position.set(0, 3.5, 8); scene.add(fill);   // cool front fill

  // —— Low pavilion blocks at the back (depth, amber windows) ——
  const pavTex = texOf(pavilionCanvas());
  const pavMat = new THREE.MeshStandardMaterial({ map: pavTex, emissiveMap: pavTex, emissive: new THREE.Color('#ffbf60'), emissiveIntensity: .35, roughness: .9 });
  const pav1 = mesh(new THREE.BoxGeometry(9, 2.6, 3.5), pavMat); pav1.position.set(-14, 1.3, -12); pav1.castShadow = true; scene.add(pav1);
  const pav2 = mesh(new THREE.BoxGeometry(7, 2.2, 3), pavMat); pav2.position.set(13, 1.1, -12.5); pav2.castShadow = true; scene.add(pav2);

  // —— The flash: one warm point in the sky (reconstruction) ——
  const FLASH_POS = new THREE.Vector3(5, 15, -16);
  const flashCore = new THREE.Mesh(new THREE.SphereGeometry(.28, 10, 10),
    new THREE.MeshStandardMaterial({ color: '#111111', emissive: '#ffd9a0', emissiveIntensity: .2 }));
  flashCore.position.copy(FLASH_POS); scene.add(flashCore);
  const flashGlow = glow('#ffcf7a', 7, 0); flashGlow.position.copy(FLASH_POS); scene.add(flashGlow);
  const flashLight = new THREE.PointLight('#ffcf7a', 0, 60, 1.2); flashLight.position.copy(FLASH_POS); scene.add(flashLight);

  // —— Phone screens (beat 1c): glowing rectangles, lighting up one by one ——
  const N_PH = 22;
  const phones = [];
  const phoneGeo = new THREE.PlaneGeometry(.55, .85);
  for (let i = 0; i < N_PH; i++) {
    const a = R() * Math.PI * 2, r = 3 + R() * 9;
    const base = new THREE.Vector3(2 + Math.cos(a) * r, 9 + Math.sin(a) * 5.5, -13 - R() * 4);
    const m = new THREE.Mesh(phoneGeo, new THREE.MeshBasicMaterial({ color: '#e8f2ff', transparent: true, opacity: 0, side: THREE.DoubleSide, fog: false }));
    m.position.copy(base); m.renderOrder = 5; scene.add(m);
    phones.push({ mesh: m, base, on: 12.8 + i * .17, dir: base.clone().sub(new THREE.Vector3(2, 10, -14)).normalize() });
  }

  const _v = new THREE.Vector3(), _w = new THREE.Vector3();
  function update(t, shot, cam, post, renderer) {
    // —— Flash ——
    const fl = flashLevel(t);
    flashCore.material.emissiveIntensity = .2 + 7 * fl;
    flashCore.scale.setScalar(1 + 2.2 * fl);
    flashGlow.material.opacity = .95 * fl;
    flashGlow.scale.setScalar(.6 + 1.6 * fl);
    flashLight.intensity = 55 * fl;

    // —— Crowd heads turn toward the flash (8.0-8.8 s) ——
    const turn = ss(seg(t, 8.0, 8.8));
    for (const h of heads) { h.rotation.x = -.28 * turn; h.rotation.y = .3 * turn; }

    // —— Beat 1c: sky darkens, phones light up one by one and drift outward ——
    const dark = ss(seg(t, 12.8, 13.8)) * (1 - ss(seg(t, 18.5, 19.5)));
    SK.u.k.value = 1 - .35 * dark;
    ST.material.uniforms.k.value = 1 - .5 * dark;
    hemi.intensity = 2.6 * (1 - .3 * dark);
    moon.intensity = 2.2 * (1 - .25 * dark);
    for (const p of phones) {
      const on = ss(seg(t, p.on, p.on + .5));
      const off = ss(seg(t, 18.5, 19.3));
      p.mesh.material.opacity = .95 * on * (1 - off);
      const drift = ss(seg(t, 12.8, 18.5)) * 2.2;
      p.mesh.position.copy(p.base).addScaledVector(p.dir, drift);
      p.mesh.lookAt(cam.position);
    }

    // —— Lantern flicker ——
    const fk = flick(t, 3);
    lantLightL.intensity = 10 * (0.9 + .1 * fk);
    lantLightR.intensity = 10 * (0.9 + .1 * flick(t, 7));

    // —— Camera: eased keyframe poses ——
    const C = camAt(t);
    cam.fov = C.fov; cam.updateProjectionMatrix();
    cam.position.set(C.pos[0], C.pos[1], C.pos[2]);
    cam.lookAt(_v.set(C.look[0], C.look[1], C.look[2]));

    // —— Front fill follows the camera side ——
    fill.position.set(cam.position.x * .4, 4, cam.position.z * .4);

    // —— Sky, fog, atmosphere ——
    ST.material.uniforms.t.value = t;
    scene.fog.density = .018;

    // —— Post: focus on the look target; tilt band follows it ——
    const focusPt = _w.set(C.look[0], C.look[1], C.look[2]);
    renderer.toneMappingExposure = 1.55;
    post.bloom.strength = .55; post.bloom.threshold = .85;
    const V = post.vig.uniforms; V.amt.value = .25; V.warm.value = .12; V.sat.value = 1.05;
    post.dof.focus = cam.position.distanceTo(focusPt); post.dof.aper = 220; post.dof.maxCoc = 18;
    // Fade to black in the last 0.4 s (video only — the audio tail is the
    // music bed going quiet, NOT a narration cut).
    V.fade.value = 1 - ss(seg(t, 21.42, 21.82));

    cam.updateMatrixWorld();
    tiltC = clamp(_w.copy(focusPt).project(cam).y * .5 + .5, .2, .8);
  }
  return { scene, update, get tiltC() { return tiltC; } };
}
