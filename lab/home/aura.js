// lab/home 뒤 배경 빛(형락 님 12/11 21:40 참고 그림: 어두운 남색 바탕에 분홍, 노랑, 청록 빛이 흐릿하게 번지고, 뒤에서 파동처럼 퍼짐).
// 화면 전체 한 장의 셰이더: 빛 덩어리 넷이 천천히 흘러 다니고, 물건을 받거나 구역이 바뀌거나 물건을 누르면 그 자리에서 빛의 물결(파동)이 퍼진다.
// 다른 스크립트는 window.pfAura.wave(x, y, 색, 세기) 또는 'pf:wave' 이벤트(detail {x, y, c, s})로 파동을 부른다. x, y 는 화면 픽셀.
// 주소 ?aura=0 이면 끈다(예전 보랏빛 판).
(() => {
  const root = document.documentElement;
  const ambient = window.pfAmbient;
  if (new URLSearchParams(location.search).get('aura') === '0' || root.dataset.tone !== 'glass') return;
  const cv = document.createElement('canvas'); cv.id = 'au'; cv.setAttribute('aria-hidden', 'true');
  const bg = document.getElementById('bg'); (bg ? bg.parentNode : document.body).insertBefore(cv, bg || document.body.firstChild);
  const gl = cv.getContext('webgl', {antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: false});
  if (!gl) { cv.remove(); return; }
  const NW = 10;
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;
uniform vec2 R;uniform float T,SC,K;uniform vec3 C0,C1,C2,C3,BA,BB;uniform vec4 W[${NW}];uniform vec3 WC[${NW}];
float g(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;return exp(-dot(d,d));}
void main(){
  vec2 uv=gl_FragCoord.xy/R;float as=R.x/R.y;vec2 p=vec2(uv.x*as,uv.y);
  vec2 q=p;vec3 add=vec3(0.);float lift=0.;
  for(int i=0;i<${NW};i++){
    float age=T-W[i].z;if(age<0.||age>4.2||W[i].w<=0.)continue;
    vec2 c=vec2(W[i].x*as,W[i].y);vec2 dv=p-c;float d=length(dv);
    float r=age*(.42+.22*W[i].w),wd=.05+age*.05,fade=exp(-age*1.05)*W[i].w;
    float radiusDelta=(d-r)/wd;
    float ring=exp(-radiusDelta*radiusDelta)*fade;
    float trail=(1.-smoothstep(r-.35,r,d))*smoothstep(0.,.25,d)*fade*.35;
    q+=dv/(d+.001)*ring*.05;
    add+=WC[i]*(ring*.42+trail*.12)+WC[i]*exp(-d*d/(.004+age*.02))*exp(-age*3.)*.5*W[i].w;
    lift+=ring*.9+trail*.4;
  }
  float t=T*.045*${ambient.rate},s=SC;
  vec2 cP=vec2(as*(.26+.07*sin(t*1.3+s*.9)),.42+.09*cos(t*1.1)-.04*sin(s*.7));
  vec2 cY=vec2(as*(.52+.06*cos(t*1.0+s*.6)),.46+.08*sin(t*.9+1.3));
  vec2 cT=vec2(as*(.56+.10*sin(t*.7+2.)+.05*sin(s*.5)),.86+.06*cos(t*1.2));
  vec2 cB=vec2(as*(.12+.05*cos(t*.8)),.18+.08*sin(t*.6+s*.4));
  vec3 col=mix(BA,BB,clamp(uv.x*.75+(1.-uv.y)*.35,0.,1.));
  col=mix(col,C3,g(q,cB,vec2(.55,.45))*.75);
  col=mix(col,C2,g(q,cT,vec2(.75,.32))*.8);
  col=mix(col,C0,g(q,cP,vec2(.42,.38))*.8);
  col=mix(col,C1,g(q,cY,vec2(.40,.34))*.74);
  col=mix(col,C2*.75,g(q,vec2(as*.85,.5),vec2(.35,.5))*.35);
  col*=1.+lift*.55+K*.35;col+=add;
  float v=length((uv-vec2(.5,.48))*vec2(as*.85,1.));col*=mix(1.,.55,smoothstep(.45,1.15,v));
  col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;
  gl_FragColor=vec4(col,1.);
}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), uR = U('R'), uT = U('T'), uS = U('SC'), uK = U('K'), uW = U('W'), uWC = U('WC'), uC = ['C0', 'C1', 'C2', 'C3', 'BA', 'BB'].map(U);
  // 색: [분홍, 노랑, 청록, 파랑, 바탕 왼위, 바탕 오른아래]. 구역(data-st 0~4)마다 조금씩 기운다: 0 참고 그림 그대로, 1 노랑이 밝게, 2 분홍과 보라(게임), 3 따뜻한 주황(영화와 책), 4 다 밝게(완성)
  const hx = c => [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255];
  const PAL = [
    [0xb4637f, 0xd2c88a, 0x1c6f73, 0x1b3a86, 0x0c1a3e, 0x070d22],
    [0xb06a86, 0xe0d48c, 0x1f7a78, 0x1b3d8c, 0x0c1b40, 0x070d22],
    [0xc0558f, 0xd8b98e, 0x2a5f8a, 0x3a2f8e, 0x0f1640, 0x090b24],
    [0xc8637a, 0xe2b77a, 0x1d6670, 0x24357e, 0x10183a, 0x0a0c20],
    [0xd06f8e, 0xeed99a, 0x23888a, 0x2a4ea0, 0x0f1f48, 0x081026]].map(p => p.map(hx));
  const cur = PAL[0].map(c => c.slice());
  const WV = new Float32Array(NW * 4), WCv = new Float32Array(NW * 3); let wi = 0, t = 0, K = 0;
  const col3 = c => { if (typeof c === 'number') return hx(c); if (Array.isArray(c)) return c; const m = /^#?([0-9a-f]{6})$/i.exec(String(c || '').trim()); return m ? hx(parseInt(m[1], 16)) : [1, .9, .7]; };
  const wave = (x, y, c, s = 1) => {
    if (root.dataset.motion === 'off') return;
    const i = wi++ % NW; WV[i * 4] = x / innerWidth; WV[i * 4 + 1] = 1 - y / innerHeight; WV[i * 4 + 2] = t; WV[i * 4 + 3] = Math.max(.1, Math.min(1.6, s));
    const k = col3(c); WCv.set(k.map(v => Math.min(1, v * .9 + .08)), i * 3); K = Math.min(1, K + .25 * s); };
  window.pfAura = {wave};
  addEventListener('pf:wave', e => { const d = e.detail || {}; if (d.x != null) wave(d.x, d.y, d.c, d.s); });
  // 물건을 누르면 그 자리에서(물건 칸, 표지, 역량 카드, 장비 칸)
  addEventListener('pointerdown', e => { const el = e.target.closest && e.target.closest('.ob, .cv > *, .sk, #eqw li.f'); if (el) wave(e.clientX, e.clientY, getComputedStyle(root).getPropertyValue('--ga').trim() || 0xd2c88a, .7); }, {passive: true});
  let w = 0, h = 0; const SCL = .5;
  const size = () => { const a = Math.max(2, Math.round(innerWidth * SCL)), b = Math.max(2, Math.round(innerHeight * SCL)); if (a !== w || b !== h) { w = a; h = b; cv.width = a; cv.height = b; gl.viewport(0, 0, a, b); } };
  // 배경 파동의 발생 간격만 늘리고 장면 전환 때 물결이 퍼지는 시간은 유지한다.
  let nextAmb = 2.5, stP = null;
  const SRC = [[.30, .58, 0], [.52, .54, 1], [.56, .14, 2], [.12, .82, 3]];
  ambient.add((ms, dt, moving) => {
    if (!root.classList.contains('au')) root.classList.add('au');
    size(); t = ms / 1000;
    const st = Math.max(0, Math.min(4, +(root.dataset.st || 0))); if (stP !== null && st > stP) wave(innerWidth * .5, innerHeight * .52, PAL[st][1], 1.5); stP = st;
    const mix = moving ? 1 - Math.exp(-1.2 * dt) : 1;
    cur.forEach((c, i) => { for (let j = 0; j < 3; j++) c[j] += (PAL[st][i][j] - c[j]) * mix; });
    const drift = t * ambient.rate;
    if (drift > nextAmb) { nextAmb = drift + 7 + Math.random() * 3; const s = SRC[Math.floor(Math.random() * SRC.length)]; wave(innerWidth * s[0], innerHeight * s[1], cur[s[2]], .45); }
    K = Math.max(0, K - dt * .72);
    gl.uniform2f(uR, w, h); gl.uniform1f(uT, t); gl.uniform1f(uS, scrollY / Math.max(1, innerHeight)); gl.uniform1f(uK, K);
    uC.forEach((u, i) => gl.uniform3fv(u, cur[i])); gl.uniform4fv(uW, WV); gl.uniform3fv(uWC, WCv);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  });
})();
