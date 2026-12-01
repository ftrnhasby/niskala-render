// Set for Episode 003 Scene 10 (End card / CTA) — lantern boat on a calm
// night sea, giant moon, seven small lights in a row on the water (the
// seven signals). ONE set, ONE continuous shot: slow push-in toward the
// boat (0-5.6 s), then hold for the end card (5.6-8.21 s). All depictions
// are pixel-art RECONSTRUCTIONS, never real footage; the boat echoes the
// channel's thumbnail imagery (lantern boat, giant moon).
import * as THREE from 'three';
import { PX, ramp, texOf, glow, mulberry, h2, woodPlanks } from './px.js';
import { mat, mesh, box } from './kit.js';
import { sky, stars, sea, flick } from './fx.js';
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

// —— Paper lantern: warm emissive sphere + glow sprite ——
function makeLantern(x, y, z, r = .3) {
  const g = new THREE.Group();
  const lampMat = new THREE.MeshStandardMaterial({
    color: '#3a2408', emissive: '#ffb020', emissiveIntensity: 2.6, roughness: .6,
  });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), lampMat);
  lamp.scale.y = 1.15; g.add(lamp);
  // Ribbed paper-lantern bands, drawn dark over the glow.
  const bandMat = new THREE.MeshStandardMaterial({ color: '#7a4a10', emissive: '#c07a20', emissiveIntensity: .8, roughness: .6 });
  for (const dy of [-.12, 0, .12]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(r * .98, r * .07, 6, 14), bandMat);
    band.rotation.x = Math.PI / 2; band.position.y = dy * r * 3; g.add(band);
  }
  const gl = glow('#ffb45e', r * 7, .5);
  g.add(gl);
  g.position.set(x, y, z);
  return { group: g, lampMat, glow: gl, base: 2.6 };
}

// —— The lantern boat (broadside to camera, hull along x) ——
function makeBoat() {
  const g = new THREE.Group();
  const hullMat = mat(woodPlanks(128, 64, { seed: 4, cols: ['#3a2a18', '#4a3820', '#2e2113', '#54402a'] }));
  const darkWood = new THREE.MeshStandardMaterial({ color: '#241a10', roughness: .9 });
  // Hull: long low box + raised bow/stern wedges.
  const hull = box(3.6, .55, 1.3, hullMat); hull.position.set(0, .28, 0); g.add(hull);
  const bow = box(1.0, .5, 1.2, hullMat);
  bow.position.set(1.95, .42, 0); bow.rotation.z = -.38; g.add(bow);
  const stern = box(.8, .5, 1.2, hullMat);
  stern.position.set(-1.9, .4, 0); stern.rotation.z = .3; g.add(stern);
  // Deck + low gunwale rails.
  const deck = box(3.3, .08, 1.1, darkWood); deck.position.set(0, .58, 0); g.add(deck);
  const railF = box(3.4, .12, .08, darkWood); railF.position.set(0, .68, .62); g.add(railF);
  const railB = box(3.4, .12, .08, darkWood); railB.position.set(0, .68, -.62); g.add(railB);
  // Mast + small furled sail bundle.
  const mastMat = new THREE.MeshStandardMaterial({ color: '#2e2113', roughness: .9 });
  const mast = mesh(new THREE.CylinderGeometry(.06, .09, 2.9, 8), mastMat);
  mast.position.set(.3, 2.0, 0); g.add(mast);
  // No sail: a bare mast with lanterns reads cleanly as a lantern boat
  // (a furled-sail bundle rendered as a pale plank across the mast).
  // Stern pole for the rear lantern.
  const pole = mesh(new THREE.CylinderGeometry(.05, .07, 1.5, 8), mastMat);
  pole.position.set(-1.55, 1.3, 0); g.add(pole);
  // Three paper lanterns: mast top, stern pole, bow.
  const lanterns = [
    makeLantern(.3, 3.35, 0, .3),
    makeLantern(-1.55, 2.15, 0, .26),
    makeLantern(1.55, 1.05, .3, .22),
  ];
  for (const L of lanterns) g.add(L.group);
  // Warm practical light from the lanterns.
  const lampLight = new THREE.PointLight('#ffb45e', 3.2, 12, 1.8);
  lampLight.position.set(0, 2.2, 1.2); g.add(lampLight);
  g.position.set(0, 0, -6);
  return { group: g, lanterns, lampLight };
}

// ================= 10 — BOAT (the whole scene) =================
export function buildBoat() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#0a1424', .012);
  let tiltC = .45;
  const SK = sky({ top: '#04070f', mid: '#0c1830', hor: '#1a2c50', moonI: .7, moonDir: new THREE.Vector3(-.19, .14, -1) });
  scene.add(SK.mesh);
  const ST = stars(700, 5, { px: 3 }); scene.add(ST);

  // Giant moon: bright disc + halo, upper-left, far out over the sea.
  // Kept fully inside the frame at every camera key (t=0-8.21).
  const moonPos = new THREE.Vector3(-22, 16, -110);
  const moonMat = new THREE.MeshBasicMaterial({ color: '#f2ecd8', fog: false });
  const moonDisc = new THREE.Mesh(new THREE.CircleGeometry(9, 32), moonMat);
  moonDisc.position.copy(moonPos); moonDisc.lookAt(0, 3, 14); scene.add(moonDisc);
  const moonGlow = glow('#dfe8ff', 40, .35);
  moonGlow.position.copy(moonPos); scene.add(moonGlow);
  // A few darker pixel patches on the moon face (drawn, not a photo).
  const patchMat = new THREE.MeshBasicMaterial({ color: '#d8d0b4', fog: false });
  for (const [px, py, pr] of [[-3, 2.5, 1.8], [2.5, -1.5, 1.3], [1, 4, 1.1], [-1.5, -4, 1.5]]) {
    const p = new THREE.Mesh(new THREE.CircleGeometry(pr, 12), patchMat);
    p.position.set(px, py, .1); moonDisc.add(p);
  }

  // Lights.
  const moon = new THREE.DirectionalLight('#8aa0cc', 1.6);
  moon.position.set(-8, 24, 10); moon.target.position.set(0, 0, -6);
  moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -30, right: 30, top: 20, bottom: -20, near: 1, far: 80 });
  moon.shadow.bias = -.0008; moon.shadow.normalBias = .03;
  scene.add(moon, moon.target);
  const hemi = new THREE.HemisphereLight('#3a5480', '#0a0d12', 1.8); scene.add(hemi);
  // Soft fill from the camera side: the boat's camera-facing side needs
  // its own light or it crushes to black against the dark sea (Scene 6
  // sky lesson — same fix, directional, no decay).
  const camFill = new THREE.DirectionalLight('#a8bce0', 1.0);
  camFill.position.set(2, 8, 14); camFill.target.position.set(0, 1, -6);
  scene.add(camFill, camFill.target);

  // Calm night sea (calm=1: ripples damped, long moon streak).
  const SEA = sea(600, { calm: 1, deep: '#050c18', shallow: '#10243c', crest: '#3a6286', ppm: 10 });
  SEA.mesh.position.set(0, 0, -6);
  SEA.u.fogColor.value.set('#0a1424'); SEA.u.fogDensity.value = .012; SEA.u.bright.value = 1.0;
  scene.add(SEA.mesh);

  // Distant low ridge silhouettes along the horizon, far behind the boat.
  const ridgeMat = new THREE.MeshStandardMaterial({ color: '#0b0f16', roughness: 1 });
  for (const [rx, rz, rw, rh] of [[-22, -48, 20, 2.2], [6, -52, 26, 2.8], [28, -48, 16, 1.8]]) {
    const r = box(rw, rh, 4, ridgeMat); r.position.set(rx, 0, rz); scene.add(r);
  }

  // The boat.
  const boat = makeBoat();
  scene.add(boat.group);

  // The seven signals: seven distinct glowing points in a row on the
  // water, in front of the boat (between camera and hull), x -5..+5.
  // Row kept narrow enough that all seven stay inside the frame at
  // every camera key (at t=3 the frame half-width at the row is ~6.9 m).
  const signalLights = [];
  const signalGlows = [];
  const seaLights = [];
  for (let i = 0; i < 7; i++) {
    const x = -5 + i * (10 / 6), z = -2.0;
    const dotMat = new THREE.MeshStandardMaterial({
      color: '#201408', emissive: '#ffd9a0', emissiveIntensity: 3.0, roughness: .5,
    });
    const dot = new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), dotMat);
    dot.position.set(x, .14, z); scene.add(dot);
    const gl = glow('#ffd9a0', 1.6, .55);
    gl.position.set(x, .14, z); scene.add(gl);
    signalLights.push(dotMat); signalGlows.push(gl);
    seaLights.push({ p: new THREE.Vector3(x, .5, z), c: new THREE.Color('#ffd9a0'), i: .55 });
  }
  // Moon streak on the water is the 8th (last) sea light.
  seaLights.push({ p: moonPos.clone(), c: new THREE.Color('#dfe8ff'), i: 1.1 });
  SEA.setLights(seaLights);

  const CAM = [
    { t: 0,    pos: [0, 3.4, 13],  look: [0, 1.6, -6], fov: 34 },
    { t: 5.6,  pos: [0, 3.0, 9.5], look: [0, 1.6, -6], fov: 32 },
    { t: 8.21, pos: [0, 3.0, 9.5], look: [0, 1.6, -6], fov: 32 },
  ];
  const _v = new THREE.Vector3(), _w = new THREE.Vector3();
  function update(t, shot, cam, post, renderer) {
    const C = camAt(CAM, t); applyCam(cam, C, _v);
    // Boat bobs very gently on the calm sea; lanterns breathe ~±5%.
    boat.group.position.y = .04 * Math.sin(t * 1.1);
    boat.group.rotation.z = .012 * Math.sin(t * .9);
    for (let i = 0; i < boat.lanterns.length; i++) {
      const f = 0.95 + .05 * flick(t, i * 3);
      boat.lanterns[i].lampMat.emissiveIntensity = boat.lanterns[i].base * f;
      boat.lanterns[i].glow.material.opacity = .5 * f;
    }
    boat.lampLight.intensity = 3.2 * (0.92 + .08 * flick(t, 1));
    // The seven signal lights pulse gently, out of phase — each stays a
    // distinct point; the pulse never turns one off.
    for (let i = 0; i < 7; i++) {
      const f = .85 + .15 * Math.sin(t * 1.6 + i * 1.1);
      signalLights[i].emissiveIntensity = 3.0 * f;
      signalGlows[i].material.opacity = .55 * f;
    }
    SEA.u.t.value = t;
    SEA.u.camPos.value.copy(cam.position);
    ST.material.uniforms.t.value = t;
    renderer.toneMappingExposure = 1.5;   // lift the night sea (skill §9)
    const focusPt = _w.set(C.look[0], C.look[1], C.look[2]);
    post.dof.focus = cam.position.distanceTo(focusPt); post.dof.aper = 380; post.dof.maxCoc = 24;
    cam.updateMatrixWorld();
    tiltC = clamp(_w.copy(focusPt).project(cam).y * .5 + .5, .2, .8);
  }
  return { scene, update, get tiltC() { return tiltC; } };
}
