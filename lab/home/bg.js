// lab/home 배경: 게임과 영화를 떠올리게 하는 물체가 양옆에서 조금씩 떠다닌다(형락 님 12/11 14:09). 주소 ?bg=pile 이면 예전 쌓기 판(물리, cannon-es).
// 구역이 하나 완성될 때마다 빛과 파티클 색이 바뀌고 물체가 한 번 살짝 떠오른다.
import * as T from 'three';
import {webgl} from './webgl.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const cv = document.getElementById('bg');
const PILE = new URLSearchParams(location.search).get('bg') === 'pile';
if (cv && webgl) {
  const C = PILE ? await import('https://cdn.jsdelivr.net/npm/cannon-es@0.20.0/+esm') : null;
  const ambient = window.pfAmbient;
  const R = new T.WebGLRenderer({canvas: cv, antialias: true, alpha: true});
  // glass.css already softens this layer, so subpixel supersampling is unnecessary.
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 1, 1600 / Math.max(innerWidth, innerHeight)));
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(46, 1, .1, 80); cam.position.set(0, 0, 9);
  // 밝은 테마(:root.lt): 안개는 바탕색으로, 빛은 고르게, 파티클은 진한 색으로(옅은 색은 밝은 바탕에 묻힌다)
  const LT = document.documentElement.classList.contains('lt');
  // 색감 시안(tone.css, 주소 ?tone=): 안개를 바탕색에 맞춘다. dusk 는 스크롤에 따라 하늘색이 바뀌므로 매 프레임 그 자리의 색으로
  const TN_ = document.documentElement.dataset.tone || '', TONE = LT || /^(night|glass)$/.test(TN_) ? TN_ : '', FOGT = {amb: 0xe1e4eb, desk: 0xc3c9d4, plum: 0x17131f, sheet: 0x17131f, halo: 0x17131f, night: 0x17131f, glass: 0x17131f, frost: 0x17131f}, DKO = /^(plum|sheet|halo|night|glass|frost)$/.test(TONE); // 바깥이 어두운 보라 판(plum, sheet, halo, night): 안개는 어둡게, 빛 알갱이는 밝은 색으로
  const DUSK = [[0, 0xd3dfee], [.16, 0xe6edf5], [.36, 0xf1eee8], [.56, 0xf1e0d0], [.72, 0xe3c3bd], [.86, 0x9a8fae], [.95, 0x3d4366], [1, 0x262a44]].map(([k, c]) => [k, new T.Color(c)]);
  scene.fog = new T.Fog(FOGT[TONE] ?? (LT ? 0xeceef2 : 0x0b0c12), LT && !DKO ? 11 : 9, 30);
  // 단계별 색: [빛 하나, 빛 둘, 파티클]
  // 하위 페이지(body data-kit)는 페이지 주제의 색으로: 커튼콜 붉은 막과 금빛, 핀볼 청록과 분홍, G'olem 초록 돌, 학생회장 호박색과 파랑, QA 연두와 빨강, 분석서 얼음 파랑, Studio OS 보라와 청록, AI 활용 노랑과 파랑, 맵 제작 초록과 주황
  const KIT = document.body.dataset.kit || '';
  const KPAL = {
    cc: [[0xd8283a, 0x7a2bff, 0xffc9b0], [0xff4d4d, 0xe0aa3e, 0xffd9a8], [0xe0aa3e, 0xd8283a, 0xffe6b0], [0x34d28c, 0xd8283a, 0xc8f5dc], [0xffd34f, 0xff3d6a, 0xfff0c0]],
    pinball: [[0x2ad4c8, 0xff5fa2, 0xbff7f2], [0xff5fa2, 0x2ad4c8, 0xffd0e6], [0xffd34f, 0xff5fa2, 0xfff0b0], [0x4fd2ff, 0x8a5bff, 0xcfe9ff], [0xff9a3d, 0x2ad4c8, 0xffe0b8]],
    golem: [[0x34d28c, 0x6674ff, 0xb6f5d6], [0x4fe3a1, 0x2aa7ff, 0xc8fbe2], [0x9fe870, 0x34d28c, 0xe0ffd0], [0xa9b0c4, 0x34d28c, 0xdfe6ea], [0xffd34f, 0x34d28c, 0xfff0b8]],
    council: [[0x3d6bff, 0xffb03a, 0xcfe0ff], [0xffb03a, 0x3d6bff, 0xffe2b0], [0xff5fa2, 0xffb03a, 0xffd0e6], [0x4fd2ff, 0xffb03a, 0xcfeeff], [0xffd34f, 0x3d6bff, 0xfff0b8]],
    qa: [[0x9aff6a, 0x3d6bff, 0xe0ffd0], [0xff5b5b, 0x9aff6a, 0xffd0d0], [0xffd34f, 0x9aff6a, 0xfff0b8], [0x4fd2ff, 0x9aff6a, 0xcfeeff], [0x9aff6a, 0xff5b5b, 0xe8ffd8]],
    axe: [[0x6fb6ff, 0x9fe8ff, 0xdff6ff], [0x9fe8ff, 0x3d6bff, 0xe8faff], [0xd8f4ff, 0x6fb6ff, 0xffffff], [0x6fb6ff, 0xff6a3d, 0xdff6ff], [0x9fe8ff, 0xff6a3d, 0xffffff]],
    studio: [[0x8a6bff, 0x4fd2c0, 0xdcd4ff], [0x4fd2c0, 0x8a6bff, 0xc8f5ec], [0xffa24a, 0x8a6bff, 0xffe6b0], [0x6f8bff, 0x4fd2c0, 0xd5deff], [0xb79cff, 0xffa24a, 0xe9e0ff]],
    ai: [[0xe6dc6a, 0x6fb7ff, 0xfff6c0], [0x6fb7ff, 0xe6dc6a, 0xd5e8ff], [0xffb24a, 0xe6dc6a, 0xffe6b0], [0x8fe0a8, 0x6fb7ff, 0xd8f7e0], [0xfff08a, 0x6fb7ff, 0xfffbe0]],
    map: [[0x7fd88f, 0xf0a35a, 0xd6f5d0], [0xf0a35a, 0x5fa8ff, 0xffe2c0], [0x5fa8ff, 0x7fd88f, 0xd0e4ff], [0x7fd88f, 0x5fa8ff, 0xd6f5d0], [0xc6f0b6, 0xf0a35a, 0xf0ffe8]],
  };
  if (TONE && !KIT) KPAL._t = [[0x4d6bff, 0x9a6bff, 0x9fb6ff], [0x2ec4e6, 0x4d6bff, 0xbfe9ff], [0x2fc98a, 0x2a9dff, 0xb6f5d6], [0xff8a3d, 0xff4f7a, 0xffd9a8], [0xffb52e, 0x8a5bff, 0xffe6b0]];
  const PAL = (KPAL[KIT || (TONE ? '_t' : '')] || [[0x3d6bff, 0x8a5bff, 0x9fb6ff], [0x4fd2ff, 0x3d6bff, 0xbfe9ff], [0xa9b0c4, 0x6674ff, 0xd9dcea], [0x34d28c, 0x2aa7ff, 0xb6f5d6], [0xff9a3d, 0xff3d6a, 0xffd9a8]]).map(p => p.map(c => new T.Color(c)));
  const amb = new T.AmbientLight(0xffffff, LT ? 1.05 : .22), la = new T.PointLight(0xffffff, 260, 60), lb = new T.PointLight(0xffffff, 220, 60); la.position.set(-9, 5, 2); lb.position.set(9, -4, 0); scene.add(amb, la, lb);
  const M = () => new T.MeshStandardMaterial({color: 0xe8eaf2, roughness: .5, metalness: .1, emissive: 0x8a93c0, emissiveIntensity: .38});
  const box = (w, h, d) => new T.Mesh(new T.BoxGeometry(w, h, d), M()), cyl = (r, h, s = 28) => new T.Mesh(new T.CylinderGeometry(r, r, h, s), M());
  const put = (o, x, y, z) => { o.position.set(x, y, z); return o; };
  const lit = (o, c, e = 0, k = 0) => { o.material = new T.MeshStandardMaterial({color: c, roughness: .45, emissive: e, emissiveIntensity: k}); return o; };
  // 물체: 십자 단추, 패드, 조이스틱, 주사위, 영화 릴, 슬레이트, 고리, 뿔, 책
  const mk = [
    () => { const g = new T.Group(); g.add(box(1.5, .5, .32), box(.5, 1.5, .32)); return g; },
    () => { const g = new T.Group(), b = new T.Mesh(new T.CapsuleGeometry(.48, 1.3, 8, 20), M()); b.rotation.z = Math.PI / 2; g.add(b, put(cyl(.17, .16), -.6, .1, .44), put(cyl(.17, .16), .6, .1, .44)); g.children.slice(1).forEach(c => c.rotation.x = Math.PI / 2); return g; },
    () => { const g = new T.Group(); g.add(cyl(.62, .22), put(cyl(.07, .85, 12), 0, .5, 0), put(new T.Mesh(new T.SphereGeometry(.24, 24, 16), M()), 0, 1, 0)); return g; },
    () => { const g = new T.Group(); g.add(box(1, 1, 1)); [[0, 0, .51], [.26, .26, .51], [-.26, -.26, .51]].forEach(p => g.add(put(new T.Mesh(new T.SphereGeometry(.09, 12, 8), new T.MeshStandardMaterial({color: 0x15161c})), ...p))); return g; },
    () => { const g = new T.Group(), a = cyl(.95, .1, 40), b = cyl(.95, .1, 40); a.position.y = .16; b.position.y = -.16; g.add(a, b, cyl(.3, .42)); g.rotation.x = Math.PI / 2; const w = new T.Group(); w.add(g); return w; },
    () => { const g = new T.Group(), t = box(1.6, .22, .08); t.position.set(-.05, .68, 0); t.rotation.z = .28; g.add(box(1.6, 1, .08), t); return g; },
    () => new T.Mesh(new T.TorusGeometry(.7, .2, 16, 40), M()),
    () => new T.Mesh(new T.ConeGeometry(.6, 1.2, 4), M()),
    () => { const g = new T.Group(); g.add(box(1.1, 1.5, .22), put(box(1.02, 1.42, .2), .05, 0, 0)); return g; },
    // 휴대용 게임기: 가운데 화면, 양옆 손잡이에 십자 단추와 단추 넷
    () => { const g = new T.Group(); g.add(box(1.5, 1, .14), put(lit(box(1.36, .86, .02), 0x2a3350, 0x3d6bff, .5), 0, 0, .075));
      [-1, 1].forEach(sd => { const h = new T.Mesh(new T.CapsuleGeometry(.5, .0, 6, 16), M()); h.scale.set(.9, 1, .16); const side = put(box(.55, 1, .14), sd * 1.02, 0, 0); g.add(side, put(h, sd * 1.3, 0, 0)); });
      g.add(put(lit(box(.3, .09, .06), 0x15161c), -1.12, .1, .09), put(lit(box(.09, .3, .06), 0x15161c), -1.12, .1, .09), put(cyl(.1, .08, 16), -1.1, -.28, .08));
      [[0, .13, 0xff5b5b], [.13, 0, 0x4fd2ff], [0, -.13, 0xffd24a], [-.13, 0, 0x34d28c]].forEach(([x, y, c]) => { const b = lit(cyl(.055, .06, 14), c, c, .7); b.rotation.x = Math.PI / 2; g.add(put(b, 1.12 + x, .12 + y, .09)); });
      g.children[6].rotation.x = Math.PI / 2; return g; },
    // 거치형 게임기와 패드
    () => { const g = new T.Group(); g.add(box(1.9, .34, 1.4), put(lit(box(1.9, .03, 1.4), 0x15161c), 0, 0, 0), put(lit(box(.9, .03, .02), 0x9fb6ff, 0x9fb6ff, 1.2), -.3, .06, .71), put(lit(cyl(.05, .02, 12), 0x34d28c, 0x34d28c, 1.5), .7, .06, .71));
      g.children[3].rotation.x = Math.PI / 2; return g; },
    // 카트리지
    () => { const g = new T.Group(); g.add(box(1.1, 1.25, .2), put(box(.8, .16, .2), 0, -.7, 0), put(lit(box(.84, .7, .02), 0xff9a3d, 0xff9a3d, .35), 0, .12, .11), put(lit(box(.84, .1, .02), 0x15161c), 0, -.36, .11)); return g; },
    // 디스크
    () => { const g = new T.Group(), d = new T.Mesh(new T.RingGeometry(.2, .9, 48), new T.MeshStandardMaterial({color: 0xcfd6ff, roughness: .18, metalness: .9, side: T.DoubleSide})), c = new T.Mesh(new T.RingGeometry(.09, .2, 32), new T.MeshStandardMaterial({color: 0x30344a, side: T.DoubleSide})); g.add(d, c); return g; },
    // 손에 드는 옛 게임기: 세로 몸체, 화면, 십자 단추, 단추 둘
    () => { const g = new T.Group(); g.add(box(1.05, 1.7, .22), put(lit(box(.8, .66, .02), 0x1d2a22, 0x34d28c, .45), 0, .38, .12), put(lit(box(.3, .09, .05), 0x15161c), -.24, -.3, .12), put(lit(box(.09, .3, .05), 0x15161c), -.24, -.3, .12));
      [[.2, -.36], [.38, -.24]].forEach(([x, y]) => { const b = lit(cyl(.075, .06, 14), 0xff5b8a, 0xff5b8a, .5); b.rotation.x = Math.PI / 2; g.add(put(b, x, y, .12)); }); return g; },
  ];
  // 떠 있는 것은 직접 플레이하고 본 것들: 게임 표지, 영화 포스터, 책 표지, 올해의 게임 장면
  const objs = []; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const TL = new T.TextureLoader(), pics = [...document.querySelectorAll(document.body.dataset.pics || '#play .cv img, #media .cv img, .goty img')].slice(0, document.body.dataset.pics ? 10 : 14).map(im => [im.getAttribute('src') || im.getAttribute('poster'), !!im.closest('.goty, .sequence, .reel-grid, .doc-thumb' + (document.body.dataset.wide ? ', ' + document.body.dataset.wide : ''))]).filter(p => p[0]);
  const edge = new T.MeshStandardMaterial({color: 0x20222c, roughness: .8});
  pics.forEach(([src, wide], i) => { const w = wide ? 2.4 : 1.5, h = wide ? 1.35 : 2.25, tex = TL.load(src, ambient.request); tex.colorSpace = T.SRGBColorSpace;
    const face = new T.MeshStandardMaterial({map: tex, roughness: .6, metalness: 0, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .32});
    const o = new T.Mesh(new T.BoxGeometry(w, h, .06), [edge, edge, edge, edge, face, edge]);
    const side = i % 2 ? 1 : -1, x = side * (4.4 + rnd() * 7.5), y = (rnd() - .5) * 15, z = -2.5 - rnd() * 14; o.position.set(x, y, z); o.rotation.set((rnd() - .5) * .5, (rnd() - .5) * 1.1 - side * .35, (rnd() - .5) * .35); o.scale.setScalar(.62 + rnd() * .28);
    scene.add(o); objs.push({o, y, x, ph: rnd() * 6, sp: .1 + rnd() * .16, rx: 0, ry: (rnd() - .5) * .12, r0: o.rotation.y}); });
  // 표지 사이로 게임기와 물체가 날아다닌다: 기기마다 한 번만 배치하고 표지는 양쪽으로 나눈다
  // 실제 게임기 13종을 직접 모델링(items/consoles.glb 의 c0 ~ c12, src/consoles_build.py): 게임보이, GBA, 패미컴, NES 패드, 슈퍼 패미컴 패드, PS2, 듀얼쇼크 2, 메가드라이브, PS5, 스위치, DS Lite, 듀얼센스, Wii 리모컨. 번호 100 + i. 오기 전에는 같은 크기의 보이지 않는 상자.
  const CON = [[1.29, 2.05, .36], [2.6, 1.3, .34], [2.4, .75, 1.87], [2.02, .9, .22], [2.4, 1.1, .3], [2.55, .6, 1.9], [2.1, 1.5, .46], [2.45, .6, 1.6], [1.75, 2.8, .65], [2.9, 1.14, .3], [1.7, 2, .6], [2.2, 1.5, .46], [.62, 2.5, .42]];
  const FLAT = new Set([102, 105, 107]), HID = new T.MeshBasicMaterial({visible: false});
  CON.forEach(([w, h, d], i) => mk[100 + i] = () => new T.Mesh(new T.BoxGeometry(w, h, d), HID));
  const FIG = new URLSearchParams(location.search).get('fig') !== '0';
  // 하위 페이지: 그 페이지 주제의 물체 열둘(lab/sub/kits/<페이지>.glb 의 b0 ~ b11, 번호 200 + i)을 두 바퀴
  if (KIT) for (let i = 0; i < 12; i++) mk[200 + i] = () => new T.Mesh(new T.BoxGeometry(1.3, 1.3, 1.3), HID);
  const ORD = KIT ? [200, 205, 201, 206, 202, 207, 203, 208, 204, 209, 210, 211, 205, 200, 207, 202, 209, 204, 211, 201, 203, 206] : FIG ? [109, 108, 4, 106, 111, 100, 102, 5, 110, 103, 104, 105, 107, 101, 12, 112] : [9, 1, 10, 4, 13, 2, 11, 5, 12, 0, 9, 3, 13, 6, 10, 8, 12, 1, 11, 4, 7, 2];
  ORD.forEach((k, i) => { const o = mk[k](), side = i % 2 ? 1 : -1, big = k >= 9, x = side * (3.6 + rnd() * 8), y = (rnd() - .5) * 17, z = -1 - rnd() * 9; o.position.set(x, y, z); o.rotation.set((rnd() - .5) * .9 + (k === 10 || FLAT.has(k) ? .7 : 0), (rnd() - .5) * 1.0 - side * .3, (rnd() - .5) * (k >= 100 ? .5 : .8)); o.scale.setScalar(k >= 100 ? .6 + rnd() * .3 : (big ? .72 : .45) + rnd() * .35);
    scene.add(o); objs.push({o, k, y, x, ph: rnd() * 6, sp: .16 + rnd() * .26, rx: 0, ry: 0, r0: o.rotation.y, fly: .8 + rnd() * 1.1}); });
  // 같은 물체를 한 벌 더(형락 님 12/11 "양옆에서 계속 쌓이게": 계속 떨어뜨릴 몫). 표지는 복제, 게임기와 물체는 같은 번호로 새로 만든다(glb 가 오면 함께 바뀜)
  if (PILE) objs.slice().forEach(b => { const o = b.k === undefined ? b.o.clone() : mk[b.k](); o.rotation.set((rnd() - .5) * 1.2, (rnd() - .5) * 1.2, (rnd() - .5) * .8); o.scale.copy(b.o.scale).multiplyScalar(.9 + rnd() * .2); scene.add(o); objs.push(Object.assign({}, b, {o})); });
  // A broad softbox reflected in the bevels and a narrower one in glass.
  // Matching reflection directions across devices avoids per-model HDR textures.
  function hardwareFinish(mat) {
    const display = mat.name === 'Display';
    mat.roughness = display ? .19 : .42;
    mat.metalness = display ? .12 : .075;
    if (display) mat.emissive.setHex(0x101d35);
    mat.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
        vec3 eye = normalize(vViewPosition);
        vec3 ray = reflect(-eye, normal);
        float grazing = 1.0 - clamp(dot(normal, eye), 0., 1.);
        float softbox = abs(dot(ray, vec3(.38,.92,0.))-.46);
        float windowLight = (1.-smoothstep(.015,.22,softbox))*max(0.,ray.z);
        vec3 rim = mix(vec3(.17,.28,.55),vec3(.44,.23,.14),ray.x*.5+.5);
        outgoingLight += rim*(.39*grazing*grazing);
        outgoingLight += vec3(.092,.123,.175)*windowLight*(1.-roughnessFactor*1.95);
        #include <opaque_fragment>
      `);
    };
  }
  // Blender로 만든 같은 물체(items/bgkit.glb 의 k0 ~ k13)가 오면 모양만 바꾼다. 크기와 자리, 움직임은 그대로.
  const swap = async (url, pre, off) => {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const asset = await (KIT ? ambient.kit(loader, url) : loader.loadAsync(url));
    // The assembly retains its original materials. Only the background needs extra emission.
    const g = {scene:asset.scene.clone()};
    const materials = new Map();
    g.scene.traverse(m => {
      if (!m.isMesh || !m.material?.emissive) return;
      if (!materials.has(m.material)) materials.set(m.material, m.material.clone());
      m.material = materials.get(m.material);
    });
    // White emission washes out vertex colors. Keep only the screen glow.
    const tuned = new Set();
    g.scene.traverse(m => {
      const mat = m.material;
      if (!m.isMesh || !mat?.emissive || tuned.has(mat)) return;
      tuned.add(mat);
      if (pre === 'c') {
        hardwareFinish(mat);
      } else if (!mat.emissive.getHex()) {
        mat.emissive.copy(mat.color).multiplyScalar(.28);
        mat.emissiveIntensity = 1;
      }
    });
    const HIDE = new T.MeshBasicMaterial({visible: false});
    objs.forEach(b => { if (b.k === undefined || (b.k >= 100) !== !!off) return; const n = g.scene.getObjectByName(pre + (b.k - off)); if (!n) return; const c = n.clone(); c.position.set(0, 0, 0);
      if (KIT) { const box = new T.Box3().setFromObject(c), sz = box.getSize(new T.Vector3()); b.span = Math.max(sz.x, sz.y, sz.z);
        // Half width on screen at the widest turn of the sway, relative to the span.
        b.reach = (sz.x + sz.y*.36 + sz.z*.56) / b.span * .5; c.position.sub(box.getCenter(new T.Vector3())); }
      if (b.o.isMesh) b.o.material = HIDE; else [...b.o.children].forEach(x => b.o.remove(x)); b.o.add(c); });
    ambient.request();
  };
  if (KIT) swap(new URL('../sub/kits/' + KIT + '.glb', import.meta.url).href, 'b', 200)
    .catch(error => console.warn('배경 소품을 불러오지 못했습니다.', error));
  else if (FIG) { swap(new URL('items/bgkit.glb', import.meta.url).href, 'k', 0); swap(new URL('items/consoles.glb', import.meta.url).href, 'c', 100); }
  // 쌓기 판(주소 ?bg=pile): 12/11 13시 "양옆에서 계속 쌓이게" 판. 기본은 아래의 떠다니기(형락 님 12/11 14:09 "뒤에 조금씩 떠다니는게 낫겠다")
  const PH = PILE ? (() => { let dst = -1;
    // 물리 세계: 바닥(화면 아래 끝), 양옆 벽(화면 가장자리), 앞뒤 벽 사이의 얕은 상자에 쌓인다
    const PW = new C.World({gravity: new C.Vec3(0, -16, 0), allowSleep: true}); PW.broadphase = new C.SAPBroadphase(PW); PW.solver.iterations = 12;
    PW.defaultContactMaterial.friction = .5; PW.defaultContactMaterial.restitution = .12; PW.defaultContactMaterial.contactEquationStiffness = 5e6;
    const Z0 = -1.4, Z1 = -4.6, WL = [[0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]].map(n => { const b = new C.Body({mass: 0, shape: new C.Plane()}); b.quaternion.setFromVectors(new C.Vec3(0, 0, 1), new C.Vec3(...n)); PW.addBody(b); return b; });
    // 가운데 낮은 등성이(마찰 거의 없음): 가운데 떨어진 것은 양옆으로 미끄러져 쌓여 글 단 뒤가 덜 붐빈다
    const OM = new C.Material('o'), RM = new C.Material('r'); PW.addContactMaterial(new C.ContactMaterial(RM, OM, {friction: .03, restitution: .08}));
    const RG = [-1, 1].map(() => { const b = new C.Body({mass: 0, material: RM}); b.addShape(new C.Box(new C.Vec3(1, .12, (Z0 - Z1) / 2 + .2))); PW.addBody(b); return b; });
    let FY = -4, HW = 7, TOP = 4; const walls = () => { const tv = Math.tan(cam.fov * Math.PI / 360), D = 9 - Z0; FY = -D * tv * 1.02; HW = D * tv * cam.aspect * .98; TOP = D * tv;
      WL[0].position.set(0, FY, 0); WL[1].position.set(-HW, 0, 0); WL[2].position.set(HW, 0, 0); WL[3].position.set(0, 0, Z1); WL[4].position.set(0, 0, Z0);
      const a = Math.min(HW * .5, 5), h = Math.min(1.1, a * .26), L = Math.hypot(a, h), th = Math.atan2(h, a);
      RG.forEach((b, i) => { const sd = i ? 1 : -1; b.shapes[0].halfExtents.set(L / 2, .12, (Z0 - Z1) / 2 + .2); b.shapes[0].updateConvexPolyhedronRepresentation(); b.shapes[0].updateBoundingSphereRadius(); b.updateBoundingRadius(); b.updateAABB && b.updateAABB();
        b.position.set(sd * a / 2, FY + h / 2 - .12 / Math.cos(th), (Z0 + Z1) / 2); b.quaternion.setFromEuler(0, 0, -sd * th); }); };
    // 물체마다 겉 상자 하나(돌림 없이 잰 크기와 가운데)
    objs.forEach(b => { const r0 = b.o.rotation.clone(); b.o.rotation.set(0, 0, 0); b.o.updateMatrixWorld(true); const bx = new T.Box3().setFromObject(b.o), sz = bx.getSize(new T.Vector3()), c = bx.getCenter(new T.Vector3()).sub(b.o.position); b.o.rotation.copy(r0);
      const he = new C.Vec3(Math.max(.07, sz.x / 2), Math.max(.07, sz.y / 2), Math.max(.07, sz.z / 2)), body = new C.Body({mass: .6 + he.x * he.y * he.z * 2.5, linearDamping: .08, angularDamping: .25, sleepSpeedLimit: .3, sleepTimeLimit: .7, material: OM});
      body.addShape(new C.Box(he), new C.Vec3(c.x, c.y, c.z)); b.body = body; b.in = 0; b.o.visible = false; });
    // 떨어지는 순서: 표지와 물체를 섞어서. 처음 한 무더기 뒤에는 양옆(글 단 밖 여백)에서 번갈아 하나씩 계속 떨어진다(형락 님 12/11 "뒤에 배경에서 오브젝트들이 양옆에서 계속 쌓이게").
    // 구역이 완성될 때마다 몇 개 더. 화면에 쌓인 것이 LIVE 개를 넘으면 가장 오래된 것부터 작아져 사라지고 줄 끝으로 돌아간다(계속 떨어지되 너무 높이 쌓이지 않게)
    const SEQ = []; { const P = objs.filter(b => b.k === undefined), O = objs.filter(b => b.k !== undefined); while (P.length || O.length) { if (O.length) SEQ.push(O.shift()); if (P.length) SEQ.push(P.shift()); if (O.length) SEQ.push(O.shift()); } }
    const Q = SEQ.slice(), B0 = 10, DRIP = .85, LIVE = KIT ? 30 : 40; let live = [], sd = 1, nextT = 0;
    objs.forEach(b => { b.s0 = b.o.scale.x; });
    const spawn = (k = 0) => { const b = Q.shift(); if (!b) return; const bd = b.body; sd = -sd;
      const xs = Math.min(HW * .8, HW * 540 / Math.max(600, innerWidth / 2)), span = Math.max(.5, HW - .9 - xs);
      bd.position.set(sd * (xs + rnd() * span), TOP + 1.2 + k * 1.1, Z1 + .7 + rnd() * (Z0 - Z1 - 1.4)); bd.quaternion.setFromEuler(rnd() * 6.3, rnd() * 6.3, rnd() * 6.3);
      bd.velocity.set(-sd * (.3 + rnd() * .8), -3, 0); bd.angularVelocity.set((rnd() - .5) * 4, (rnd() - .5) * 4, (rnd() - .5) * 4); PW.addBody(bd); bd.wakeUp(); b.in = 1; b.out = 0; b.o.visible = true; b.o.scale.setScalar(b.s0); live.push(b); };
    const tickDrop = t => { if (t > nextT) { nextT = t + DRIP; if (live.filter(b => !b.out).length >= LIVE) { const b = live.find(x => !x.out); if (b) b.out = t; } spawn(); }
      live.forEach(b => { if (!b.out) return; const s = 1 - (t - b.out) / .45; if (s > 0) { b.o.scale.setScalar(b.s0 * s); return; } PW.removeBody(b.body); b.in = 0; b.o.visible = false; b.o.scale.setScalar(b.s0); b.gone = 1; Q.push(b); });
      if (live.some(b => b.gone)) live = live.filter(b => { if (!b.gone) return true; b.gone = 0; return false; }); };
    // 마우스: 여백(글 단 밖)에서 움직이면 보이지 않는 공이 쌓인 물체를 밀어낸다
    const hand = new C.Body({mass: 0, type: C.Body.KINEMATIC, shape: new C.Sphere(.8)}); hand.position.set(0, 40, -3.4); PW.addBody(hand); let hx = 0, hy = 40, hOn = 0;
    addEventListener('pointermove', e => { const m = Math.abs(e.clientX - innerWidth / 2) > 540; hOn = m ? 1 : 0; if (!m) return; const v = new T.Vector3(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1, .5).unproject(cam).sub(cam.position).normalize(), d = (-3.4 - cam.position.z) / v.z; hx = cam.position.x + v.x * d; hy = cam.position.y + v.y * d; }, {passive: true});
    const step = (t, dt, st) => {
      if (st !== dst) { if (st > dst && dst >= 0) { PW.bodies.forEach(bd => { if (bd.type === C.Body.DYNAMIC) { bd.wakeUp(); bd.applyImpulse(new C.Vec3((rnd() - .5) * 1.5, (2 + rnd() * 2.5) * bd.mass, (rnd() - .5) * 1.5)); } }); for (let k = 0; k < 4; k++) spawn(k); }
        if (dst < 0) for (let k = 0; k < B0; k++) spawn(k); dst = Math.max(dst, st); nextT = t + DRIP; }
      tickDrop(t);
      const tx = hOn ? hx : hand.position.x, ty = hOn ? hy : 40; hand.velocity.set(Math.max(-30, Math.min(30, (tx - hand.position.x) * 14)), Math.max(-30, Math.min(30, (ty - hand.position.y) * 14)), 0); if (Math.abs(ty - hand.position.y) > 8) { hand.position.set(tx, ty, -3.4); hand.velocity.set(0, 0, 0); }
      PW.step(1 / 60, dt, 4);
      objs.forEach(b => { if (!b.in) return; const p = b.body.position; if (p.y < FY - 3 || Math.abs(p.x) > HW + 3) { p.set((rnd() * 2 - 1) * (HW - 1.3), TOP + 2, (Z0 + Z1) / 2); b.body.velocity.set(0, 0, 0); } b.o.position.copy(p); b.o.quaternion.copy(b.body.quaternion); });
    };
    return {walls, step}; })() : null;
  const root = document.documentElement;
  // Screen-space lanes. Keep a common scroll rate so the gap between two
  // objects survives long articles and reverse scrolling. Alternating inside
  // and outside slots keeps the central text column clear.
  // 하위 페이지(KIT)도 같은 길을 쓴다. 물체만 그 페이지의 소품이다.
  const lanes = !PILE && FIG ? (() => {
    const slots = [];
    const covers = KIT ? [] : objs.filter(b=>b.k===undefined);
    if (KIT) objs.forEach(b=>{ if(b.k===undefined) b.o.visible=false; });
    const devices = objs.filter(b=>b.k!==undefined);
    for (let i=0; i<devices.length; i++) {
      const side = i%2 ? 1 : -1, row = (KIT ? 1 : 2)*Math.floor(i/2);
      slots.push({b:devices[i], side, row});
      if (covers[i]) slots.push({b:covers[i], side, row:row+1});
    }
    // Leave the last cover slot empty rather than placing the last hardware
    // back-to-back with the first when the ribbon wraps.
    const period = KIT ? Math.ceil(devices.length/2) : devices.length;
    const half = Math.tan(T.MathUtils.degToRad(cam.fov*.5));
    const neutral = new T.DirectionalLight(0xffead3, 2.05);
    neutral.position.set(-4, 6, 7);
    const edge=new T.DirectionalLight(0x95c4ff,2.25);
    edge.position.set(5,4,-4);
    const fill=new T.HemisphereLight(0xb2cbff,0x865376,.62);
    scene.add(neutral,edge,fill);
    scene.fog.near=9.6;
    scene.fog.far=20;
    scene.fog.color.setHex(0x141931);
    R.toneMapping=T.ACESFilmicToneMapping;
    R.toneMappingExposure=1.04;
    slots.forEach(({b,row,side})=>{
      const isDevice = b.k>=100;
      b.o.rotation.set(FLAT.has(b.k) ? .68 : .14, -side*.22, side*(row%4<2 ? -.25 : .22));
      b.depth = isDevice ? 10.7+(row%3)*.89 : 14.8+(row%3)*.64;
      b.span = KIT ? b.span || 1.3 : isDevice ? Math.max(...CON[b.k-100]) :
        new T.Box3().setFromObject(b.o).getSize(new T.Vector3()).length() / b.o.scale.x;
    });
    // Keep the consoles inside the space on either side of the content column.
    const column = KIT ? document.querySelector('main') : document.getElementById('skills');
    let leftSpace, rightSpace, leftEdge, rightEdge, scrollbar, tocBox=null;
    function measure() {
      const col=column?.getBoundingClientRect(),width=document.documentElement.clientWidth;
      // The left table of contents shares the left gutter; consoles shrink while they pass behind it.
      const t=document.querySelector('nav.toc,nav.u-toc')?.getBoundingClientRect();
      tocBox=t&&t.width>0&&t.height>0?{top:t.top,bottom:t.bottom,left:t.left,right:t.right}:null;
      const pad=Math.min(34,innerWidth*.02);
      scrollbar=innerWidth-width;
      leftSpace=Math.max(0,(col?.left??width*.15)-pad);
      rightSpace=Math.max(0,width-(col?.right??width*.85)-pad);
      leftEdge=leftSpace+pad;rightEdge=rightSpace+pad;
    }
    measure();
    setTimeout(measure,1200);
    if(column) new ResizeObserver(measure).observe(column);
    addEventListener('resize', measure);
    return (time,scroll,kick,amount)=>{
      const w = innerWidth, h = innerHeight;
      const narrow = w < 750, pitch = h / (narrow ? 4.35 : 5.48);
      const outside = w*(narrow ? .17 : .125);
      // Each side has its own current. All rows on the same side travel
      // together, leaving room for a small independent bob in each slot.
      const left = time*.35 + scroll;
      const right = time*.306 + scroll;
      neutral.position.x=-4+Math.sin(time*.94)*1.2;
      edge.position.y=4+Math.sin(time*1.23)*1.1;
      // The far field trails the consoles by at most 5% of one slot, even on a deep link.
      const lag = Math.tanh(scrollLag*3.)*.05;
      const rise = amount*Math.sin(kick*Math.PI)*.065;
      for (const {b,side,row} of slots) {
        const model = b.o, drift = (side<0 ? left : right) + rise;
        const phase = time*(2.05 + b.sp*2.1) + b.ph;
        const bob = Math.sin(phase)*amount;
        const sway = Math.cos(phase*.76 + row)*amount;
        const near = b.k>=100;
        const parallax = amount*(near ? 1 : .48);
        const y = ((row + (narrow ? .65 : .96) + (side>0 ? .09 : 0) - drift + 1) % period + period) % period - 1;
        model.visible = y > -.84 && y < h/pitch+.84;
        if (!model.visible) continue;
        // Account for the left navigation rail when framing the two streams.
        const space=side<0 ? leftSpace : rightSpace;
        const band=w>1100 ? space : Math.max(space,outside);
        // One-column project pages fill the screen, so the props peek in from the outer edge
        // and stop before the text. The gutter there is only 5% of the width.
        const peek=KIT && w<=1100, edgeGap=side<0 ? leftEdge : rightEdge;
        const size=peek ? Math.min(104,pitch*.6,edgeGap*2.5) : Math.min(154,pitch*.75,band*(w>1100 ? .83 : .64));
        const gutter=side>0?scrollbar:0;
        const top=(y + (near ? .078 : .056)*bob + sy*.22*parallax + (near ? -lag : lag)*.5)*pitch;
        // Keep the curved path in its gutter, including on small laptops.
        const room=Math.min(size*.24, Math.max(0,band-size*(near ? 1.09 : .77))*.5);
        const drawn=size*(KIT ? row%2 ? .54 : .82 : near ? 1 : .74);
        const inset=peek ? gutter+edgeGap-3-drawn*(b.reach||.7)-1.5*(1+sway) : gutter+band*.5+room*(sway*.55+sx*.6*side*parallax);
        let x = w*.5-inset;
        const depth = b.depth + .46*Math.sin(phase*.76+row)*amount;
        const unit = 2*depth*half/h;
        let shrink=1;
        if(side<0&&tocBox&&w*.5-x<tocBox.right+size*.5){
          const gap=Math.max(tocBox.top-top-size*.5,top-size*.5-tocBox.bottom,0);
          const f=Math.min(1,gap/(size*.6));
          shrink=.32+.68*f*f*(3-2*f);
          // Beside the list the prop slides into the space left of it, so it never sits on a menu item.
          const clear=tocBox.left-6-drawn*shrink*(b.reach||.7), now=w*.5-x;
          const beside=1-Math.min(1,gap/(size*.22));
          if(now>clear) x=w*.5-(now+(clear-now)*beside*beside*(3-2*beside));
        }
        model.scale.setScalar(unit*drawn*(b.depth/depth)/b.span*shrink);
        model.position.set(side*x*unit, (h*.5-top)*unit, -depth);
        model.position.applyQuaternion(cam.quaternion).add(cam.position);
        model.rotation.x = (FLAT.has(b.k) ? .68 : .14) + .14*bob;
        model.rotation.y = -side*.224 + .28*sway + lag*side + .26*sx*parallax;
        model.rotation.z = side*(row%4<2 ? -.25 : .22) + bob*.12;
      }
    };
  })() : null;
  // 떠다니기(기본): 양옆에서 천천히 오르내리고 살짝 흔들린다. 서로 가까워지면 옆과 앞뒤로 비켜 간다. 구역이 완성되면 한 번 살짝 떠오른다
  const FL = (PILE || lanes) ? null : (() => {
    objs.forEach(b => { b.z = b.o.position.z; b.roll = b.o.rotation.z; b.ox = 0; b.oz = 0; b.px = b.x; b.py = b.y; b.r = new T.Box3().setFromObject(b.o).getSize(new T.Vector3()).length() * .5; });
    return (t, dt, sc, kick) => {
      objs.forEach(b => {
        const phase = t * (1.38 + b.sp*2.5) + b.ph;
        const yy = b.y + Math.sin(phase)*.30 + (b.fly ? t*.15 : 0) + sc*(.15+b.sp*.56) + kick*kick*.18;
        b.py = ((yy + 9) % 18 + 18) % 18 - 9;
        b.px = b.x + Math.cos(phase*.73)*(b.fly ? b.fly*.34 : .17);
        b.o.rotation.z = b.roll + Math.sin(phase*.8)*.11;
        if (b.r0 !== undefined) b.o.rotation.y = b.r0 + Math.sin(phase)*(b.fly ? .32 : .18);
        else { b.o.rotation.x += b.rx*dt*.45; b.o.rotation.y += b.ry*dt*.45; }
      });
      for (let i = 0; i < objs.length; i++) { const A = objs[i]; for (let j = i + 1; j < objs.length; j++) { const B = objs[j], dx = (A.px + A.ox) - (B.px + B.ox), dy = A.py - B.py, dz = (A.z + A.oz) - (B.z + B.oz), R_ = A.r + B.r, d2 = dx * dx + dy * dy + dz * dz;
          if (d2 < R_ * R_) { const d = Math.sqrt(d2) || .001, h = Math.hypot(dx, dz) || .001, k = (R_ - d) * Math.min(1, dt * 6) * .5, ux = h < .01 ? (i % 2 ? 1 : -1) : dx / h, uz = h < .01 ? 0 : dz / h; A.ox += ux * k; A.oz += uz * k; B.ox -= ux * k; B.oz -= uz * k; } } }
      objs.forEach(b => { const f = 1 - Math.min(1, dt * .25); b.ox *= f; b.oz *= f; b.o.position.set(b.px + b.ox, b.py, b.z + b.oz); });
    };
  })();
  const N = 520, pg = new T.BufferGeometry(), pa = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pa[i * 3] = (rnd() - .5) * 34; pa[i * 3 + 1] = (rnd() - .5) * 22; pa[i * 3 + 2] = -18 + rnd() * 24; } pg.setAttribute('position', new T.BufferAttribute(pa, 3));
  const pm = new T.PointsMaterial({color: 0x9fb6ff, size: .07, transparent: true, opacity: LT && !DKO ? .5 : .75, sizeAttenuation: true}), pts = new T.Points(pg, pm); scene.add(pts);
  // Drift particles at independent speeds on the GPU. Soft, irregular glints
  // follow the same pausable clock, with no per-frame geometry upload.
  const dustTime = {value:0};
  pm.depthWrite=false;
  pm.onBeforeCompile=shader=>{
    shader.uniforms.dustTime = dustTime;
    shader.vertexShader='uniform float dustTime; varying float glint;\n'+shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      float phase = position.x*1.36 + position.z;
      float speed = .62 + .34*sin(phase);
      transformed.y = mod(position.y+11.+dustTime*speed,22.)-11.;
      transformed.x += .42*sin(phase+dustTime*.92);
      glint = .67 + .33*cos(phase+dustTime*(2.+speed));
    `);
    shader.fragmentShader='varying float glint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>', `
      float dust = max(0.,1.-2.*length(gl_PointCoord-.5));
      diffuseColor.a *= smoothstep(.0,.86,dust)*glint;
      #include <opaque_fragment>
    `);
  };
  const size = () => { const w = innerWidth, h = innerHeight;
    if (!PH && !lanes && (KIT || document.documentElement.classList.contains('orbit'))) {
      const ratio=Math.min(1,w/h/1.32);
      objs.forEach((b,i)=>{
        b.initialScale??=b.o.scale.x;
        b.initialX??=b.x;
        b.x=b.initialX*ratio;
        b.o.scale.setScalar(b.initialScale*Math.pow(ratio,.72));
        b.o.visible=ratio>.72 || i%3!==1;
      });
    }
    R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (PH) PH.walls(); }; addEventListener('resize', size); size();
  let mx = 0, my = 0, sx = 0, sy = 0;
  const pointerGain = .4;
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || root.dataset.motion === 'off') return;
    mx = (e.clientX / innerWidth - .5) * pointerGain;
    my = (e.clientY / innerHeight - .5) * pointerGain;
  }, {passive: true});
  document.addEventListener('pointerleave', () => { mx = my = 0; });
  const cur = PAL[0].map(c => c.clone()); let st = 0, kick = 0, pst = 0;
  // Integrate time instead of deriving it from the absolute frame timestamp.
  // Dragging, scrolling or changing motion preferences while paused must not
  // move the props or cause them to jump on the first frame after resume.
  let t = 0, amount = root.dataset.motion === 'off' ? 0 : 1;
  let oldScroll = scrollY, sc = oldScroll / innerHeight;
  let scrollLag = 0, oldHeight = innerHeight;
  let prevA, prevB;
  ambient.add((ms, dt, playing) => {
    if (!playing) dt = 0;
    amount += (1-amount)*Math.min(1,dt*3);
    // Props on the home and project pages share a slower clock than the light field.
    const driftDelta = dt * ambient.rate * .78;
    t += driftDelta * amount;
    if (playing && dt && oldHeight===innerHeight) {
      const change=(scrollY-oldScroll)/Math.max(innerHeight,1);
      scrollLag += change;
      const follow = scrollLag*(1-Math.exp(-dt*8));
      sc += follow;
      scrollLag -= follow;
    } else scrollLag=0;
    oldScroll = scrollY;
    oldHeight = innerHeight;
    st = Math.min(4, window.pfStage ? window.pfStage() : document.querySelectorAll('.main .sec.gone').length);
    if (st !== pst) {
      if (playing && kick === 0) kick = 1;
      pst = st;
      root.dataset.st = st;
    }
    kick = Math.max(0, kick - dt * .9);
    cur.forEach((c, i) => c.lerp(PAL[st][i], playing ? Math.min(1, dt * 1.4) : 1)); la.color.copy(cur[0]); lb.color.copy(cur[1]); pm.color.copy(LT && !DKO ? cur[0] : cur[2]);
    la.intensity = (lanes ? 123 : LT ? DKO ? 230 : 150 : 260) + kick*46;
    lb.intensity = (lanes ? 92 : LT ? DKO ? 200 : 130 : 220) + kick*40;
    pm.size = .09 + kick*.012;
    const a = cur[0].getHexString(), b = cur[1].getHexString();
    if (prevA !== a) root.style.setProperty('--ga', '#' + (prevA = a));
    if (prevB !== b) root.style.setProperty('--gb', '#' + (prevB = b));
    const followPointer = 1-Math.exp(-dt*4.8);
    sx += (mx-sx)*followPointer;
    sy += (my-sy)*followPointer;
    const active=root.classList.contains('orbit');
    cam.position.set(sx * (active?1.55:.5)*amount, -sy * (active?.98:.3)*amount, 9);
    cam.lookAt(sx * (active?.78:.15)*amount, -sy * (active?.49:.1)*amount, 0);
    if (PH) PH.step(t, driftDelta, st);
    else if (lanes) lanes(t, sc, kick, amount);
    else FL(t, driftDelta, sc, kick);
    if (TONE === 'dusk') { const H = document.documentElement.scrollHeight, f = Math.min(1, Math.max(0, (scrollY + innerHeight * .75) / H)); let k = 1; while (k < DUSK.length - 1 && DUSK[k][0] < f) k++; const [a, ca] = DUSK[k - 1], [b, cb] = DUSK[k]; scene.fog.color.copy(ca).lerp(cb, (f - a) / Math.max(1e-3, b - a)); }
    dustTime.value=t;
    pts.rotation.y = Math.sin(t*.18)*.12 + sx*.1; pts.position.y = 1.35*Math.sin(sc*.41);
    R.render(scene, cam);
  });
}
