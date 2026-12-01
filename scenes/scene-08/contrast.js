// Set S8 — Contrast wall (Episode 003, Scene 8).
// One wide wall, split in two, facing the camera — a comparison made
// physical. LEFT: a jittering handheld phone view of the night sky with
// ONE flash (Korat reconstruction, labelled). RIGHT: three small panels
// that light up in beat 8b — a radar sweep, a FLIR frame (a drawn
// RECONSTRUCTION, never presented as real footage), a pilot silhouette.
// CENTRE (8c): a balance scale, tipping toward the right (evidence) —
// kept LIT so the transition never reads as a black frame (Scene 4
// lesson: the 4d transition dipped to near-black for ~0.8 s because the
// sky dimmed while a dark board faded in). CENTRE (8d): a checklist of
// three items lighting up one by one, each with an EMPTY box (not yet
// checked): SECOND WITNESS / RECORDED TRACK / SATELLITE + FLIGHT CHECK.
// One continuous shot: locked frontal, slow push-in. All depictions are
// pixel-art RECONSTRUCTIONS, never real footage. The comparison is an
// editorial argument, not a new factual claim.
import * as THREE from 'three';
import { PX, ramp, texOf, glow, mulberry } from './px.js';
import { mesh } from './kit.js';
import { clamp, seg, ss, lerp } from '/core/lib.js';

// —— Camera keyframes (pos / look / fov), eased between beats ——
// Locked frontal on the wall; a slow push-in carries 8a -> 8d.
const CAM = [
  { t: 0,     pos: [0, 11, 16],   look: [0, 11, -22], fov: 36 },
  { t: 5.6,   pos: [0, 11, 15],   look: [0, 11, -22], fov: 35 },
  { t: 13,    pos: [0, 11, 13.5], look: [0, 11, -22], fov: 33.5 },
  { t: 16.2,  pos: [0, 11, 12.5], look: [0, 11, -22], fov: 32.5 },
  { t: 26.22, pos: [0, 11, 10.5], look: [0, 11, -22], fov: 32 },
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
function wallCanvas() {
  const P = new PX(256, 128), G = ramp(['#0a0f1c', '#0d1424', '#111a2c', '#0e1626']);
  P.fill((x, y) => {
    if (x % 64 < 1) return '#070b12';   // faint vertical panel seams
    const v = .35 + (Math.sin(x * .31) * .5 + .5) * .12 + (Math.sin(y * .53) * .5 + .5) * .1;
    return G(v, x, y);
  });
  return P.done();
}
function phoneScreenCanvas() {
  // Portrait phone view of a night sky: gradient, stars, a dark horizon,
  // a red REC dot, and a small RECONSTRUCTION tag. The flash itself is a
  // 3D glow in front of the screen (animated in update).
  const c = document.createElement('canvas'); c.width = 192; c.height = 288;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 288);
  gr.addColorStop(0, '#0a1226'); gr.addColorStop(.55, '#16233f'); gr.addColorStop(1, '#05070d');
  g.fillStyle = gr; g.fillRect(0, 0, 192, 288);
  const R = mulberry(11);
  for (let i = 0; i < 46; i++) {
    const x = R() * 192, y = R() * 200, r = .6 + R() * 1.2;
    g.fillStyle = R() > .7 ? '#cfe0ff' : '#ffffff';
    g.globalAlpha = .35 + R() * .6; g.fillRect(x, y, r, r);
  }
  g.globalAlpha = 1;
  g.fillStyle = '#04060a';
  g.beginPath(); g.moveTo(0, 288); g.lineTo(0, 252);
  g.quadraticCurveTo(50, 238, 96, 250); g.quadraticCurveTo(150, 262, 192, 246);
  g.lineTo(192, 288); g.closePath(); g.fill();
  // REC dot + label, top-left; RECONSTRUCTION tag, bottom.
  g.fillStyle = '#ff5040'; g.beginPath(); g.arc(16, 18, 5, 0, Math.PI * 2); g.fill();
  g.font = 'bold 15px sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillStyle = '#ff5040'; g.fillText('REC', 27, 18);
  g.font = 'bold 12px sans-serif'; g.textAlign = 'center';
  g.fillStyle = '#c8d4e8'; g.fillText('R E C O N S T R U C T I O N', 96, 274);
  return c;
}
function panelCanvasBase(c, bg, border) {
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 256, 112);
  g.strokeStyle = border; g.lineWidth = 3; g.strokeRect(2, 2, 252, 108);
  return g;
}
function drawRadarTex(c) {
  const g = panelCanvasBase(c, '#03130a', '#2a5a3a');
  g.strokeStyle = '#1e6a34'; g.lineWidth = 2;
  for (const r of [20, 36, 50]) { g.beginPath(); g.arc(128, 58, r, 0, Math.PI * 2); g.stroke(); }
  g.beginPath(); g.moveTo(128, 6); g.lineTo(128, 110); g.moveTo(76, 58); g.lineTo(180, 58); g.stroke();
  g.font = '700 30px Cinzel'; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillStyle = '#7dff9a'; g.fillText('RADAR', 12, 20);
}
function drawFlirTex(c) {
  const g = panelCanvasBase(c, '#0b1512', '#2a4a3a');
  const gr = g.createLinearGradient(0, 0, 0, 112);
  gr.addColorStop(0, '#0e1a16'); gr.addColorStop(1, '#0a120f');
  g.fillStyle = gr; g.fillRect(3, 3, 250, 106);
  g.strokeStyle = '#3a5a4a'; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(128, 14); g.lineTo(128, 98); g.moveTo(86, 56); g.lineTo(170, 56); g.stroke();
  g.strokeStyle = '#3a5a4a'; g.lineWidth = 2;
  g.strokeRect(104, 34, 48, 44);   // crosshair box around the target
  g.font = '700 30px Cinzel'; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillStyle = '#cfe8d8'; g.fillText('FLIR', 12, 20);
  g.font = '700 12px Cinzel'; g.textAlign = 'right';
  g.fillStyle = '#8aa898'; g.fillText('RECONSTRUCTION', 244, 100);
}
function drawPilotTex(c) {
  const g = panelCanvasBase(c, '#101623', '#3a4a6a');
  const gr = g.createLinearGradient(0, 0, 0, 112);
  gr.addColorStop(0, '#121a2a'); gr.addColorStop(1, '#0c111d');
  g.fillStyle = gr; g.fillRect(3, 3, 250, 106);
  // Faint console dots along the bottom (a cockpit hint, nothing more).
  for (let i = 0; i < 9; i++) {
    g.fillStyle = i % 3 === 0 ? '#3a5a2a' : '#2a3a55';
    g.fillRect(14 + i * 26, 96, 10, 6);
  }
  g.font = '700 30px Cinzel'; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillStyle = '#d8e2f2'; g.fillText('PILOT', 12, 20);
}
function labelTexture(text, cw, fontPx) {
  // Cinzel gold label, drawn lazily in update() (fonts load after build).
  const c = document.createElement('canvas'); c.width = cw; c.height = 96;
  const g = c.getContext('2d');
  g.font = `700 ${fontPx}px Cinzel`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(255,190,100,.65)'; g.shadowBlur = 16;
  g.fillStyle = '#ffd9a0'; g.fillText(text, cw / 2, 50); g.fillText(text, cw / 2, 50);
  return texOf(c);
}

export function buildContrast() {
  const scene = new THREE.Scene();
  const R = mulberry(23);
  let tiltC = .5;
  let tiltAmt = 10;   // eased to 6 during 8c/8d so the checklist labels stay readable

  // —— Light: dim blue moonlight + cool skylight + front fill ——
  // Night scene, but it must still READ (skill §9: raise mid-tones ~2x).
  // The wall and panels are MeshBasic (unlit, always readable); the
  // lights serve the 3D objects (phone frame, bust, scale).
  const moon = new THREE.DirectionalLight('#7a94c8', 1.4); moon.position.set(-10, 22, 8); moon.target.position.set(0, 0, 0);
  moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -30, right: 30, top: 20, bottom: -20, near: 1, far: 80 }); moon.shadow.bias = -.0008; moon.shadow.normalBias = .03;
  scene.add(moon, moon.target);
  const hemi = new THREE.HemisphereLight('#2a4066', '#05070a', 1.9); scene.add(hemi);
  const fill = new THREE.PointLight('#8fa6e0', 4.0, 30, 2); fill.position.set(0, 12, -6); scene.add(fill);

  // —— The wall (fills the frame at every camera pose) ——
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(64, 32),
    new THREE.MeshBasicMaterial({ map: texOf(wallCanvas()), fog: false }));
  wall.position.set(0, 11, -22.5); scene.add(wall);

  // —— Centre divider between the two halves (dims with the panels) ——
  const divMat = new THREE.MeshBasicMaterial({ color: '#8a6a2a', transparent: true, opacity: .5, fog: false });
  const divider = new THREE.Mesh(new THREE.BoxGeometry(.12, 24, .05), divMat);
  divider.position.set(0, 11, -22.2); scene.add(divider);

  // —— LEFT: the handheld phone (8a hero) ——
  const phone = new THREE.Group();
  const phoneBase = { x: -10, y: 12, z: -22 };
  const frameMat = new THREE.MeshStandardMaterial({ color: '#0a0d12', roughness: .6, transparent: true });
  const frame = mesh(new THREE.BoxGeometry(11.6, 16.6, .5), frameMat); phone.add(frame);
  const screenMat = new THREE.MeshBasicMaterial({ map: texOf(phoneScreenCanvas()), transparent: true, fog: false });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 15.4), screenMat);
  screen.position.set(0, 0, .3); phone.add(screen);
  // The single flash: a white core + glow in front of the screen, plus a
  // point light that punches through the dim. Flash at t=2.60.
  const flashCoreMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, fog: false });
  const flashCore = new THREE.Mesh(new THREE.SphereGeometry(.4, 10, 10), flashCoreMat);
  flashCore.position.set(1, 2, .9); phone.add(flashCore);
  const flashGlow = glow('#ffffff', 9, 0); flashGlow.position.set(1, 2, .9); phone.add(flashGlow);
  const flashLight = new THREE.PointLight('#e8f0ff', 0, 18, 1.5); flashLight.position.set(1, 2, 1.5); phone.add(flashLight);
  phone.position.set(phoneBase.x, phoneBase.y, phoneBase.z); scene.add(phone);
  const phoneFade = [frameMat, screenMat];   // opacity scaled by the left-panel dim

  // —— RIGHT: the dark half at t=0 (a faint empty backing that fades as
  // the three panels light up) ——
  const darkHalfMat = new THREE.MeshBasicMaterial({ color: '#060a13', transparent: true, opacity: .85, fog: false });
  const darkHalf = new THREE.Mesh(new THREE.PlaneGeometry(28, 24), darkHalfMat);
  darkHalf.position.set(10, 11, -22.2); scene.add(darkHalf);

  // —— RIGHT: three small panels (radar / FLIR / pilot) ——
  // Panel textures are drawn lazily on the first update() (Cinzel must be
  // loaded by then — update only runs after overlayReady).
  function makePanel(x, y, drawFn) {
    const g = new THREE.Group();
    const c = document.createElement('canvas'); c.width = 256; c.height = 112;
    const tex = texOf(c);
    const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, fog: false });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(13, 5.7), m);
    g.add(p);
    g.position.set(x, y, -22); scene.add(g);
    return { g, mat: m, canvas: c, drawFn, drawn: false };
  }
  const radar = makePanel(10, 19.5, drawRadarTex);
  const flir = makePanel(10, 13, drawFlirTex);
  const pilot = makePanel(10, 6.5, drawPilotTex);
  const panels = [radar, flir, pilot];

  // Radar sweep: a rotating arm + three blips that flare as the sweep
  // passes them. All children of the radar panel group (local coords).
  const sweepGeo = new THREE.BoxGeometry(2.6, .14, .05); sweepGeo.translate(1.3, 0, 0);
  const sweepMat = new THREE.MeshBasicMaterial({ color: '#7dff9a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const sweep = new THREE.Mesh(sweepGeo, sweepMat); sweep.position.set(0, 0, .12); radar.g.add(sweep);
  const blips = [];
  for (const [ang, r] of [[.7, 1.2], [2.4, 2.0], [4.5, 2.4]]) {
    const m = new THREE.MeshBasicMaterial({ color: '#a5ffb8', transparent: true, opacity: 0, fog: false });
    const b = new THREE.Mesh(new THREE.CircleGeometry(.24, 12), m);
    b.position.set(Math.cos(ang) * r, Math.sin(ang) * r + .1, .15); radar.g.add(b);
    blips.push({ mat: m, ang });
  }

  // FLIR frame: a white Tic Tac oval (drawn reconstruction) bobbing
  // gently inside the crosshair, with a soft glow.
  const flirBlobMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, fog: false });
  const flirBlob = new THREE.Mesh(new THREE.CircleGeometry(1, 24), flirBlobMat);
  flirBlob.scale.set(1.7, .7, 1); flirBlob.position.set(0, -.2, .15); flir.g.add(flirBlob);
  const flirGlow = glow('#e8ffe8', 3, 0); flirGlow.position.set(0, -.2, .2); flir.g.add(flirGlow);

  // Pilot silhouette: a dark bust (head + shoulders + visor strip) in
  // front of the warm panel, with a faint amber glow behind the head.
  const bustMats = [];
  function bustPart(geo, m, x, y, z) {
    const p = new THREE.Mesh(geo, m); p.position.set(x, y, z); pilot.g.add(p); bustMats.push(m); return p;
  }
  const bustMat = new THREE.MeshStandardMaterial({ color: '#05070c', roughness: .9, transparent: true, opacity: 0 });
  bustPart(new THREE.SphereGeometry(1.05, 16, 12), bustMat, 0, .4, .3);
  bustPart(new THREE.BoxGeometry(3.6, 1.6, .7), bustMat, 0, -1.3, .3);
  const visorMat = new THREE.MeshBasicMaterial({ color: '#bcd8ff', transparent: true, opacity: 0, fog: false });
  const visor = new THREE.Mesh(new THREE.BoxGeometry(1.5, .32, .12), visorMat);
  visor.position.set(0, .55, .35); pilot.g.add(visor);
  const bustGlow = glow('#ffb020', 3.5, 0); bustGlow.position.set(0, .6, .1); pilot.g.add(bustGlow);

  // —— CENTRE (8c): the balance scale, tipping toward the right ——
  // Beam rotates; pans hang vertically from the beam ends (positions
  // recomputed from the tilt each frame). Left pan holds ONE small dot
  // (one video); right pan holds THREE small dots (radar / camera /
  // pilot) — the heavier side. Warm light keeps the scale LIT through
  // the transition (Scene 4 lesson: no dark-on-dark cut).
  const scale = new THREE.Group();
  const scaleMats = [];
  function scalePart(geo, m, x, y, z) {
    const p = mesh(geo, m); p.position.set(x, y, z); scale.add(p); scaleMats.push(m); return p;
  }
  const brassMat = new THREE.MeshStandardMaterial({ color: '#8a6a2a', metalness: .6, roughness: .45, transparent: true, opacity: 0 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: '#2a2f38', metalness: .4, roughness: .6, transparent: true, opacity: 0 });
  scalePart(new THREE.BoxGeometry(.5, 8, .5), brassMat, 0, 3.5, 0);            // post (base y=-.5 .. top 7.5, group at y=7)
  scalePart(new THREE.BoxGeometry(2.4, .35, 2.4), darkMetalMat, 0, -.35, 0);  // base
  const beam = scalePart(new THREE.BoxGeometry(12, .4, .4), brassMat, 0, 7.5, 0);
  const beamTipMat = new THREE.MeshStandardMaterial({ color: '#ffc05a', emissive: '#ffc05a', emissiveIntensity: .8, transparent: true, opacity: 0 });
  const tip = scalePart(new THREE.SphereGeometry(.32, 10, 10), beamTipMat, 0, 8.15, 0);
  // Pan assemblies (kept level; positioned from the beam angle in update).
  function makePan() {
    const g = new THREE.Group();
    const stringMat = new THREE.MeshBasicMaterial({ color: '#c8b080', transparent: true, opacity: 0, fog: false });
    for (const dx of [-.9, 0, .9]) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(.06, 2.2, .06), stringMat);
      s.position.set(dx, -1.1, 0); g.add(s);
    }
    const panMat = new THREE.MeshStandardMaterial({ color: '#8a6a2a', metalness: .5, roughness: .5, transparent: true, opacity: 0, side: THREE.DoubleSide });
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.1, .25, 16, 1, true), panMat);
    pan.position.set(0, -2.2, 0); g.add(pan);
    const panBottom = new THREE.Mesh(new THREE.CircleGeometry(1.1, 16), new THREE.MeshStandardMaterial({ color: '#8a6a2a', metalness: .5, roughness: .5, transparent: true, opacity: 0 }));
    panBottom.rotation.x = -Math.PI / 2; panBottom.position.set(0, -2.32, 0); g.add(panBottom);
    scene.add(g);
    return { g, mats: [stringMat, panMat, panBottom.material] };
  }
  const panL = makePan(), panR = makePan();
  const dotMats = [];
  function panDot(pan, x, col) {
    const m = new THREE.MeshStandardMaterial({ color: '#111111', emissive: col, emissiveIntensity: 2.2, transparent: true, opacity: 0 });
    const d = new THREE.Mesh(new THREE.SphereGeometry(.34, 10, 10), m);
    d.position.set(x, -1.95, 0); pan.g.add(d); dotMats.push(m);
  }
  panDot(panL, 0, '#ffd9a0');                       // one video
  panDot(panR, -.7, '#7dff9a');                     // radar
  panDot(panR, 0, '#ffffff');                       // camera
  panDot(panR, .7, '#ffb020');                      // pilot
  scale.position.set(0, 7, -21); scene.add(scale);
  const scaleLight = new THREE.PointLight('#ffc070', 0, 16, 1.5); scaleLight.position.set(0, 13, -17.5); scene.add(scaleLight);

  // —— CENTRE (8d): the checklist board ——
  // Three rows; each row lights up in turn, but every box stays EMPTY
  // (unchecked) — that is the point: Korat does not have these yet.
  const board = new THREE.Group();
  const boardMat = new THREE.MeshBasicMaterial({ color: '#0d1526', transparent: true, opacity: 0, fog: false });
  const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(30, 18), boardMat);
  board.add(boardMesh);
  const frameMatB = new THREE.MeshBasicMaterial({ color: '#8a6a2a', transparent: true, opacity: 0, fog: false });
  const frameT = new THREE.Mesh(new THREE.BoxGeometry(30, .3, .1), frameMatB); frameT.position.set(0, 9, 0); board.add(frameT);
  const frameB = frameT.clone(); frameB.position.y = -9; board.add(frameB);
  board.position.set(0, 11, -21.5); scene.add(board);
  const rows = [];
  const rowDefs = [
    { text: 'SECOND WITNESS', y: 5.5, t: 18.00, cw: 640, fontPx: 60, pw: 16 },
    { text: 'RECORDED TRACK', y: .5, t: 21.00, cw: 640, fontPx: 60, pw: 16 },
    { text: 'SATELLITE + FLIGHT CHECK', y: -4.5, t: 23.50, cw: 1024, fontPx: 56, pw: 22 },
  ];
  for (const rd of rowDefs) {
    // Empty box: four thin gold bars + a faint dark fill (an outline only —
    // NO checkmark, ever).
    const boxMat = new THREE.MeshBasicMaterial({ color: '#ffc05a', transparent: true, opacity: 0, fog: false });
    const boxFillMat = new THREE.MeshBasicMaterial({ color: '#060a12', transparent: true, opacity: 0, fog: false });
    const bx = -11.5;
    const mkBar = (w, h, x, y) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, .1), boxMat);
      b.position.set(x, y, .15); board.add(b);
    };
    mkBar(2.4, .22, bx, rd.y + 1.09); mkBar(2.4, .22, bx, rd.y - 1.09);
    mkBar(.22, 2.4, bx - 1.09, rd.y); mkBar(.22, 2.4, bx + 1.09, rd.y);
    const boxFill = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), boxFillMat);
    boxFill.position.set(bx, rd.y, .12); board.add(boxFill);
    // Highlight bar behind the row (lights up with the item).
    const barMat = new THREE.MeshBasicMaterial({ color: '#ffc05a', transparent: true, opacity: 0, fog: false });
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(27, 3.4), barMat);
    bar.position.set(.5, rd.y, .05); board.add(bar);
    // Label (Cinzel gold, drawn lazily like Scene 4).
    const labMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, fog: false, depthWrite: false });
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(rd.pw, rd.pw * 96 / rd.cw), labMat);
    lab.position.set(.5, rd.y, .25); board.add(lab);
    rows.push({ ...rd, boxMat, boxFillMat, barMat, labMat, lab, done: false });
  }

  const _v = new THREE.Vector3(), _w = new THREE.Vector3();
  function update(t, shot, cam, post, renderer) {
    // —— Lazy panel textures + checklist labels (fonts loaded by now) ——
    for (const p of panels) {
      if (!p.drawn) { p.drawFn(p.canvas); p.mat.map.needsUpdate = true; p.drawn = true; }
    }
    for (const r of rows) {
      if (!r.done) { r.labMat.map = labelTexture(r.text, r.cw, r.fontPx); r.labMat.needsUpdate = true; r.done = true; }
    }

    // —— Beat envelopes ——
    const rightIn = ss(seg(t, 5.6, 6.5));                    // right panels light up
    const dim8c = ss(seg(t, 13.0, 13.5));                    // both halves dim for the scale
    const scaleK = ss(seg(t, 13.0, 13.6)) * (1 - ss(seg(t, 16.2, 17.0)));
    const boardK = ss(seg(t, 16.2, 17.0));                   // checklist board fades in
    const leftK = 1 - .45 * ss(seg(t, 5.6, 6.5)) - .4 * dim8c;   // left panel dims, never to black
    const rightK = rightIn * (1 - .88 * dim8c);              // right panels dim to .12, never to black
    darkHalfMat.opacity = .85 * (1 - rightIn);
    divMat.opacity = .5 * (1 - .8 * dim8c);

    // —— LEFT: handheld phone — jitter while it is the hero ——
    const jit = 1 - .6 * ss(seg(t, 5.6, 6.5)) - .4 * dim8c;
    const jx = .45 * jit * (Math.sin(t * 11.3) * .6 + Math.sin(t * 23.7 + 1.7) * .4);
    const jy = .4 * jit * (Math.sin(t * 9.1 + .6) * .6 + Math.sin(t * 19.3 + 2.2) * .4);
    phone.position.set(phoneBase.x + jx, phoneBase.y + jy, phoneBase.z);
    phone.rotation.z = .02 * jit * Math.sin(t * 7.7);
    for (const m of phoneFade) m.opacity = leftK;
    // The single flash at t=2.60: fast rise, ~0.25 s decay.
    let fl = 0;
    if (t >= 2.60) { const dt = t - 2.60; fl = dt < .08 ? dt / .08 : Math.exp(-(dt - .08) / .22); }
    fl = clamp(fl, 0, 1) * leftK;
    flashCoreMat.opacity = .95 * fl;
    flashCore.scale.setScalar(1 + 1.5 * fl);
    flashGlow.material.opacity = .9 * fl;
    flashLight.intensity = 10 * fl;
    screenMat.color.setScalar(1 + .9 * fl);

    // —— RIGHT: radar sweep + blips, FLIR blob, pilot bust ——
    for (const p of panels) p.mat.opacity = rightK;
    const sweepAng = -t * 1.2;
    sweep.rotation.z = sweepAng;
    sweepMat.opacity = .85 * rightK;
    for (const b of blips) {
      let rel = (b.ang - sweepAng) % (Math.PI * 2); if (rel < 0) rel += Math.PI * 2;
      b.mat.opacity = rightK * (rel < 1.5 ? 1 - rel / 1.5 : .06);
    }
    flirBlob.position.y = -.2 + .15 * Math.sin(t * .8);
    flirBlobMat.opacity = rightK;
    flirGlow.material.opacity = .5 * rightK;
    for (const m of bustMats) m.opacity = rightK;
    visorMat.opacity = rightK;
    bustGlow.material.opacity = .3 * rightK;

    // —— CENTRE (8c): the scale tips toward the right ——
    const tipA = -.16 * ss(seg(t, 13.5, 15.5));   // negative = right side down
    beam.rotation.z = tipA;
    tip.position.set(0, 8.15, 0);
    const cosA = Math.cos(tipA), sinA = Math.sin(tipA);
    // Beam ends (beam centre is local (0, 7.5), group at y=7, z=-21).
    const endL = { x: -6 * cosA, y: 7.5 - 6 * sinA };
    const endR = { x: 6 * cosA, y: 7.5 + 6 * sinA };
    panL.g.position.set(endL.x, 7 + endL.y, -21);
    panR.g.position.set(endR.x, 7 + endR.y, -21);
    for (const m of scaleMats) m.opacity = scaleK;
    for (const p of [panL, panR]) for (const m of p.mats) m.opacity = scaleK;
    for (const m of dotMats) m.opacity = scaleK;
    beamTipMat.opacity = scaleK;
    scaleLight.intensity = 7 * scaleK * (0.95 + .05 * Math.sin(t * 2.1));

    // —— CENTRE (8d): the checklist lights up one item at a time ——
    boardMat.opacity = boardK;
    frameMatB.opacity = .9 * boardK;
    for (const r of rows) {
      const lit = ss(seg(t, r.t, r.t + .5));
      r.labMat.opacity = boardK * (.3 + .7 * lit);
      r.boxMat.opacity = boardK * (.45 + .55 * lit);
      r.boxFillMat.opacity = boardK * .12;
      r.barMat.opacity = boardK * .16 * lit;
    }

    // —— Camera: eased keyframe poses ——
    const C = camAt(t);
    cam.fov = C.fov; cam.updateProjectionMatrix();
    cam.position.set(C.pos[0], C.pos[1], C.pos[2]);
    cam.lookAt(_v.set(C.look[0], C.look[1], C.look[2]));

    // —— Front fill follows the camera side ——
    fill.position.set(cam.position.x * .4, 12, cam.position.z * .4);

    // —— Post: focus on the look target; tilt band follows it ——
    const focusPt = _w.set(C.look[0], C.look[1], C.look[2]);
    tiltAmt = 10 - 4 * ss(seg(t, 5.6, 9.0));   // soften tilt from 8b on, so the panel + checklist labels stay readable
    renderer.toneMappingExposure = 1.25;
    post.bloom.strength = .55; post.bloom.threshold = .85;
    const V = post.vig.uniforms; V.amt.value = .66; V.warm.value = .12; V.sat.value = 1.05;
    post.dof.focus = cam.position.distanceTo(focusPt); post.dof.aper = 220; post.dof.maxCoc = 18;
    V.fade.value = 1;

    cam.updateMatrixWorld();
    tiltC = clamp(_w.copy(focusPt).project(cam).y * .5 + .5, .2, .8);
  }
  return { scene, update, get tiltC() { return tiltC; }, get tiltAmt() { return tiltAmt; } };
}
