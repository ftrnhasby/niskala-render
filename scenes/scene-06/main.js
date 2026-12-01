// Niskala Episode 003 — Scene 6 (The world is looking up), 19.12 s, 720p 24fps.
// THREE sets, cut between beats with a short fade to black in the overlay:
// screens (0-8.2 s) → counter (8.2-14.8 s) → sky (14.8-19.12 s). Each set
// is one continuous shot with eased camera keyframes (smoothstep per
// segment — calm, deliberate moves, no jumps).
import * as THREE from 'three';
import { makePost } from './post_ts.js';   // local copy, adds a tilt-shift term (enabled with ?tilt=1)
import { DUR, SHOTS, shotAt } from './story.js';
import { buildScreens, buildCounter, buildSky } from './world.js';
import { drawOverlay, overlayReady } from './ui.js';

const W = 1280, H = 720, Q = new URLSearchParams(location.search);
const SS = +(Q.get('ss') ?? 2);
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.25;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(32, W / H, .3, 2000);
const sets = { screens: buildScreens(), counter: buildCounter(), sky: buildSky() };
const SET_OF = { screens: 'screens', counter: 'counter', sky: 'sky' };
const post = makePost(renderer, sets.screens.scene, camera, W, H, { ssaa: SS });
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
    if (TILT) { post.dof.tiltAmt = 17; post.dof.tiltC = S.tiltC ?? .45; post.dof.tiltW = .075; post.dof.tiltF = .3; post.dof.maxCoc = Math.max(post.dof.maxCoc, 24); V.sat.value *= 1.16; V.contrast.value = .28; }
    if (Q.has('nodof')) post.dof.maxCoc = 0;
    post.composer.render();
  } else { renderer.setRenderTarget(null); renderer.setClearColor('#000'); renderer.clear(); }
  drawOverlay(t, shot);
};
window.READY = true;
