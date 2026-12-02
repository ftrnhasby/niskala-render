// Niskala Episode 003 — Scene 1 (Hook), 21.82 s, 720p 24fps.
// ONE set (S1 night stargazing plaza in Korat), ONE continuous shot: the camera
// eases between keyframe poses at the beat boundaries (smoothstep per
// segment — calm, deliberate moves, no jumps). The crowd looks up, one light
// flashes in the sky, phone screens multiply, and the question stands alone.
import * as THREE from 'three';
import { makePost } from './post_ts.js';   // local copy, adds a tilt-shift term (enabled with ?tilt=1)
import { DUR, SHOTS, shotAt } from './story.js';
import { buildPlaza } from './plaza.js';
import { drawOverlay, overlayReady } from './ui.js';

const W = 1280, H = 720, Q = new URLSearchParams(location.search);
const SS = +(Q.get('ss') ?? 2);
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.55;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(32, W / H, .3, 2000);
const sets = { plaza: buildPlaza() };
const SET_OF = { plaza: 'plaza' };
const post = makePost(renderer, sets.plaza.scene, camera, W, H, { ssaa: SS });
post.bloom.strength = .55; post.bloom.radius = .75; post.bloom.threshold = .85;
const V = post.vig.uniforms; V.amt.value = .25; V.warm.value = .1; V.contrast.value = .1; V.sat.value = 1.05;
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
    post.vig.uniforms.fade.value = 1; post.bloom.strength = .55; post.bloom.threshold = .85; renderer.toneMappingExposure = 1.55;
    V.warm.value = .1; V.sat.value = 1.05; V.amt.value = .25; V.contrast.value = .1;
    S.update(t, shot, camera, post, renderer);
    if (TILT) { post.dof.tiltAmt = 13; post.dof.tiltC = S.tiltC ?? .45; post.dof.tiltW = .11; post.dof.tiltF = .3; post.dof.maxCoc = Math.max(post.dof.maxCoc, 18); V.sat.value *= 1.16; V.contrast.value = .12; }
    if (Q.has('nodof')) post.dof.maxCoc = 0;
    post.composer.render();
  } else { renderer.setRenderTarget(null); renderer.setClearColor('#000'); renderer.clear(); }
  drawOverlay(t, shot);
};
window.READY = true;
