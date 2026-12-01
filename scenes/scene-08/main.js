// Niskala Episode 003 — Scene 8 (Contrast), 26.22 s, 720p 24fps.
// ONE set (the contrast wall: shaky phone view left, radar / FLIR / pilot
// panels right, balance scale centre, checklist centre), ONE continuous
// shot: locked frontal, slow push-in, camera eased between keyframe poses
// at the beat boundaries (smoothstep per segment — calm, deliberate
// moves, no jumps). The left panel jitters like a handheld phone; the
// right panels light up one beat later; the scale tips toward the
// evidence; the checklist lights up one item at a time, boxes empty.
import * as THREE from 'three';
import { makePost } from './post_ts.js';   // local copy, adds a tilt-shift term (enabled with ?tilt=1)
import { DUR, SHOTS, shotAt } from './story.js';
import { buildContrast } from './contrast.js';
import { drawOverlay, overlayReady } from './ui.js';

const W = 1280, H = 720, Q = new URLSearchParams(location.search);
const SS = +(Q.get('ss') ?? 2);
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.25;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(32, W / H, .3, 2000);
const sets = { contrast: buildContrast() };
const SET_OF = { contrast: 'contrast' };
const post = makePost(renderer, sets.contrast.scene, camera, W, H, { ssaa: SS });
post.bloom.strength = .55; post.bloom.radius = .75; post.bloom.threshold = .85;
const V = post.vig.uniforms; V.amt.value = .62; V.warm.value = .1; V.contrast.value = .2; V.sat.value = 1.05;
if (Q.has('nobloom')) post.bloom.enabled = false;
if (Q.has('nodof')) post.dof.maxCoc = 0;
renderer.domElement.style.width = W + 'px'; renderer.domElement.style.height = H + 'px';
await overlayReady();

const TILT = Q.has('tilt');
window.DUR = DUR;
window.render = t => {
  const shot = shotAt(t), sid = SET_OF[shot.id];
  if (sid && sets[sid]) {
    const S = sets[sid]; post.dof.scene = S.scene; if (post.dof.ao) post.dof.ao.scene = S.scene;
    post.vig.uniforms.fade.value = 1; post.bloom.strength = .55; post.bloom.threshold = .85; renderer.toneMappingExposure = 1.25;
    V.warm.value = .1; V.sat.value = 1.05; V.amt.value = .62;
    S.update(t, shot, camera, post, renderer);
    if (TILT) { post.dof.tiltAmt = S.tiltAmt ?? 13; post.dof.tiltC = S.tiltC ?? .45; post.dof.tiltW = .11; post.dof.tiltF = .3; post.dof.maxCoc = Math.max(post.dof.maxCoc, 18); V.sat.value *= 1.16; V.contrast.value = .28; }
    if (Q.has('nodof')) post.dof.maxCoc = 0;
    post.composer.render();
  } else { renderer.setRenderTarget(null); renderer.setClearColor('#000'); renderer.clear(); }
  drawOverlay(t, shot);
};
window.READY = true;
