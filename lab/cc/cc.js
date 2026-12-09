// lab/cc 양옆: 왼쪽에는 지금 읽는 장과 진행(장 이름, n / N, 막대), 오른쪽에는 홈에서 완성된 캐릭터가 서서 장이 바뀔 때마다 반응한다.
// 배경(lab/home/bg.js)의 빛과 파티클 색은 장을 지날수록 바뀐다(window.pfStage).
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const root = document.documentElement; root.classList.add('ccx');
const CH = [['lead', '담당 범위'], ['origin', '기획의 출발'], ['overview', '게임 진행 구조'], ['stage-wire', '공연에서 탈출까지'], ['case-tightrope', '외줄타기'], ['case-cannon', '인간 대포'], ['case-route', '탈출로'], ['team-log', '팀장으로서 정한 개발 순서'], ['documents', '기획서 원문']]
  .map(([id, nm]) => [document.getElementById(id), nm]).filter(c => c[0]);
const lab = document.querySelector('.chp'), lB = lab.querySelector('b'), lS = lab.querySelector('span'), lU = lab.querySelector('u');
let cur = -1;
// 장을 지난 만큼 배경 단계(0~4): 외줄타기, 인간 대포, 탈출로, 팀 운영
window.pfStage = () => { const k = cur; return k < 4 ? 0 : Math.min(4, k - 3); };
const readCh = () => { const y = innerHeight * .45; let k = -1; CH.forEach(([el], i) => { if (el.getBoundingClientRect().top < y) k = i; });
  const top = document.querySelector('.cover'); root.classList.toggle('in', !!top && top.getBoundingClientRect().bottom < innerHeight * .5);
  if (k !== cur) { const was = cur; cur = k; if (k >= 0) { lB.textContent = CH[k][1]; lS.textContent = (k + 1) + ' / ' + CH.length; lU.style.width = ((k + 1) / CH.length * 100) + '%'; lab.classList.remove('nw'); void lab.offsetWidth; lab.classList.add('nw'); if (was >= -1) hop = 1; } } };
addEventListener('scroll', readCh, {passive: true}); readCh();

const cv = document.getElementById('fg');
let hop = 0;
if (cv && innerWidth > 1100) {
  const R = new T.WebGLRenderer({canvas: cv, antialias: true, alpha: true}); R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 100);
  const hemi = new T.HemisphereLight(0xffffff, 0x30344a, 1.0), key = new T.DirectionalLight(0xffffff, 1.6); key.position.set(3, 6, 5);
  const rim = new T.PointLight(0x4fd2ff, 40, 30); rim.position.set(-2.5, 3, -3); scene.add(hemi, key, rim);
  const W = new T.Group(); scene.add(W);
  const base = new T.Mesh(new T.CylinderGeometry(.95, 1.05, .1, 48), new T.MeshStandardMaterial({color: 0x232634, roughness: .8})); base.position.y = -.05; W.add(base);
  const ring = new T.Mesh(new T.TorusGeometry(1.02, .025, 8, 64), new T.MeshBasicMaterial({color: 0xff9a3d, transparent: true, opacity: .8})); ring.rotation.x = Math.PI / 2; ring.position.y = .02; W.add(ring);
  let fig = null; new GLTFLoader().load(new URL('../home/char/st4.glb', import.meta.url).href, g => { fig = g.scene; W.add(fig); });
  let w = 0, h = 0, last = 0;
  const size = () => { const a = cv.clientWidth, b = cv.clientHeight; if (a !== w || b !== h) { w = a; h = b; R.setSize(a, b, false); cam.aspect = a / b; cam.updateProjectionMatrix(); const tv = Math.tan(cam.fov * Math.PI / 360), d = Math.max(2.6 / 2 / (tv * cam.aspect), 3.4 / 2 / tv); cam.position.set(0, 1.7, d); cam.lookAt(0, 1.4, 0); } };
  function loop(ms) { requestAnimationFrame(loop); if (document.hidden) return; const t = ms / 1000, dt = Math.min(.05, t - last); last = t; size();
    const ga = getComputedStyle(root).getPropertyValue('--ga').trim(); if (ga) { rim.color.set(ga); ring.material.color.lerp(new T.Color(ga), .05); }
    hop = Math.max(0, hop - dt * 1.4); const up = Math.sin(hop * Math.PI);
    W.position.y = Math.sin(t * 1.3) * .03 + up * .35; W.rotation.y = Math.sin(t * .45) * .5 + (1 - hop) * 0 + hop * Math.PI * 2 * (1 - hop) * .5 - .25;
    rim.intensity = 30 + up * 160; R.render(scene, cam); }
  requestAnimationFrame(loop);
}
