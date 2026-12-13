// Low resolution light field shared by the home and project pages.
// Pointer waves are measured in viewport pixels. Project colours affect the reflected light only.
(() => {
  const root = document.documentElement;
  const ambient = window.pfAmbient;
  if (new URLSearchParams(location.search).get('aura') === '0' || root.dataset.tone !== 'glass') return;
  const cv = document.createElement('canvas'); cv.id = 'au'; cv.setAttribute('aria-hidden', 'true');
  const bg = document.getElementById('bg'); (bg ? bg.parentNode : document.body).insertBefore(cv, bg || document.body.firstChild);
  const gl = cv.getContext('webgl', {antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: false});
  if (!gl) { cv.remove(); return; }
  const NW = 4;
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;
uniform vec2 R;uniform float T,SC,K;uniform vec3 C0,C1,C2,C3,BA,BB,ACC,POINTER;uniform vec4 W[${NW}];uniform vec3 WC[${NW}];
float g(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;return exp(-dot(d,d));}
// Each sheet catches a narrow highlight against a much wider, feathered edge.
float sheet(float d){
  return exp(-abs(d)*13.)*.46+exp(-abs(d)*55.)*.30+exp(-abs(d)*177.)*.24;
}
void main(){
  vec2 uv=gl_FragCoord.xy/R;float as=R.x/R.y;vec2 p=vec2(uv.x*as,uv.y);
  vec2 delta=p-vec2(POINTER.x*as,POINTER.y);
  float pool=POINTER.z*exp(-dot(delta,delta)*7.);
  vec2 q=p+delta*pool*.24;
  vec3 add=mix(vec3(.42,.55,1.),ACC,.57)*pool*.17;
  float lift=0.;
  for(int i=0;i<${NW};i++){
    float age=T-W[i].z;if(age<0.||age>4.2||W[i].w<=0.)continue;
    vec2 c=vec2(W[i].x*as,W[i].y);vec2 dv=p-c;float d=length(dv);
    float r=age*(.48+.34*W[i].w),wd=.032+age*.062,fade=exp(-age*1.48)*W[i].w;
    float radiusDelta=(d-r)/wd;
    float ring=exp(-radiusDelta*radiusDelta)*fade;
    float trail=(1.-smoothstep(r-.35,r,d))*smoothstep(0.,.25,d)*fade*.35;
    q+=dv/(d+.001)*ring*.038;
    add+=WC[i]*(ring*.22+trail*.09)+WC[i]*exp(-d*d/(.004+age*.02))*exp(-age*3.)*.22*W[i].w;
    lift+=ring*.9+trail*.4;
  }
  float t=T*.105,s=SC;
  // Keep circular waves in physical screen space and fit the light field to the viewport.
  vec2 f=vec2(q.x/as,q.y);
  float edge=smoothstep(.125,.57,abs(f.x-.53));
  float arc=.865-.27*cos(f.x*4.85+t*1.16+.36*s)+.078*sin(f.x*8.1-t*1.6);
  float valley=.215+.202*sin(f.x*4.-t*1.18+.23*s)-.09*cos(f.x*7.9+t);
  float drift=.062*sin(5.*f.y+t*2.1+s*.33);
  f.x+=drift;
  f.y+=.054*sin(f.x*5.+t*1.8-s*.18);
  vec2 cP=vec2(.22+.072*sin(t*1.3+s*.9),.47+.08*cos(t*1.1)-.04*sin(s*.7));
  vec2 cY=vec2(.54+.072*cos(t+s*.6),.67+.07*sin(t*.9+1.3));
  vec2 cT=vec2(.65+.095*sin(t*.7+2.)+.044*sin(s*.5),.945+.054*cos(t*1.2));
  vec2 cB=vec2(.118+.038*cos(t*.8),.165+.07*sin(t*.6+s*.4));
  vec3 col=mix(BA,BB,clamp(uv.x*.72+(1.-uv.y)*.38,0.,1.));
  col=mix(col,C3,g(f,cB,vec2(.37,.415))*.8);
  col=mix(col,C2,g(f,cT,vec2(.436,.285))*.72);
  col=mix(col,mix(C0,ACC,.21),g(f,cP,vec2(.249,.324))*.70);
  col=mix(col,mix(C1,ACC,.36),g(f,cY,vec2(.26,.265))*.68);
  col=mix(col,C2*.72,g(f,vec2(.92,.44),vec2(.24,.465))*.42);
  // The project reflection wraps the far edge of the screen and the upper ribbon.
  float rim=sheet(q.y-arc);
  float silk=sheet(q.y-valley);
  // Light runs along two folded edges, with the brightest streaks in the margins.
  float sweep=.5+.5*cos(uv.x*6.4-T*.68+.4*s);
  float fold=.021+.06*sin(uv.x*5.6+t*2.4);
  float bright=.17+.83*edge;
  col+=mix(vec3(.42,.68,1.),ACC,.53)*(rim*(.25+.25*sweep)
    +sheet(q.y-arc+fold)*.14)*bright;
  col+=mix(vec3(.42,.38,1.),C0,.30)*silk*(.45-.18*sweep)*bright;
  col+=vec3(.55,.65,1.)*sheet(q.y-valley-fold-.08*drift)*edge*.18;
  col+=ACC*g(f,vec2(.935,.58+.23*sin(t*2.)),vec2(.19,.32))*(.22+.15*K);
  col*=1.+lift*.26+K*.115;col+=add;
  vec2 v=(uv-vec2(.505,.53))*vec2(1.2,1.);
  col*=mix(1.,.60,smoothstep(.26,.78,length(v)));
  // Shoulder for white text. Keep the same hue as light builds up.
  float lum=dot(col,vec3(.2126,.7152,.0722));
  col/=1.+max(0.,lum-.33)*2.9;
  // Fixed dither prevents low-contrast gradients banding without temporal shimmer.
  float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  col+=(noise-.5)*.016;
  gl_FragColor=vec4(col,1.);
}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { cv.remove(); return; }
  gl.useProgram(pr);
  const bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), uR = U('R'), uT = U('T'), uS = U('SC'), uK = U('K'), uAccent = U('ACC'), uW = U('W'), uWC = U('WC'), uC = ['C0', 'C1', 'C2', 'C3', 'BA', 'BB'].map(U);
  // Peach, amber, sky, violet, midnight blue and ink. Stages follow the reading order.
  const hx = c => [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255];
  const PAL = [
    [0xb45996, 0xd2a270, 0x467ebd, 0x373b94, 0x141b47, 0x070e23],
    [0xb06a86, 0xdcb47b, 0x407fac, 0x383b88, 0x0c1b40, 0x070d22],
    [0xc0558f, 0xd8a67e, 0x466cc3, 0x4d399f, 0x12193e, 0x090b24],
    [0xc8637a, 0xe2b77a, 0x4e699e, 0x38397e, 0x10183a, 0x0a0c20],
    [0xc56f8e, 0xe0b69a, 0x4484ad, 0x3d51a0, 0x0f1f48, 0x081026]].map(p => p.map(hx));
  const cur = PAL[0].map(c => c.slice()), uPointer = U('POINTER');
  let targetX=.5, targetY=.5, px=.5, py=.5, intensity=0, over=false;
  addEventListener('pointermove', e=>{
    if (e.pointerType==='touch' || root.dataset.motion==='off') return;
    targetX=e.clientX/innerWidth;
    targetY=1-e.clientY/innerHeight;
    if (!over && intensity<.01) { px=targetX; py=targetY; }
    over=true;
  }, {passive:true});
  const leave=()=>{over=false;};
  root.addEventListener('pointerleave',leave);
  addEventListener('blur',leave);
  document.addEventListener('visibilitychange',leave);
  const WV = new Float32Array(NW * 4), WCv = new Float32Array(NW * 3); let wi = 0, t = 0, K = 0;
  const col3 = c => { if (typeof c === 'number') return hx(c); if (Array.isArray(c)) return c; const m = /^#?([0-9a-f]{6})$/i.exec(String(c || '').trim()); return m ? hx(parseInt(m[1], 16)) : [1, .9, .7]; };
  const kitColours = {cc:0xf78a66,pinball:0xed79cb,golem:0xffae60,axe:0x7bd7ff,qa:0x86e4bd,council:0x689cff};
  let tint = hx(kitColours[document.body.dataset.kit] || 0xe88774);
  const reflected = tint.slice();
  addEventListener('folio:palette', ({detail}) => {
    const value = detail?.color;
    if(typeof value !== 'string' || !/^#([a-f\d]{3}|[a-f\d]{6})$/i.test(value))return;
    tint = col3(value.length === 4 ? value.replace(/[^#]/g, digit => digit + digit) : value);
    ambient.request();
  });
  const wave = (x, y, c, s = 1) => {
    if (root.dataset.motion === 'off') return;
    const i = wi++ % NW; WV[i * 4] = x / innerWidth; WV[i * 4 + 1] = 1 - y / innerHeight; WV[i * 4 + 2] = t; WV[i * 4 + 3] = Math.max(.1, Math.min(1.6, s));
    const k = col3(c); WCv.set(k.map(v => Math.min(1, v * .9 + .08)), i * 3); K = Math.min(1, K + .25 * s); };
  window.pfAura = {wave};
  addEventListener('pf:wave', e => { const d = e.detail || {}; if (d.x != null) wave(d.x, d.y, d.c, d.s); });
  addEventListener('folio:pulse', ({detail})=>wave(detail.x,detail.y,detail.color,1.32));
  let w = 0, h = 0;
  // Spend a little more resolution on phones and cap the cost on ultrawide screens.
  const size = () => {
    const scale = Math.min(innerWidth < 760 ? .75 : .54, Math.sqrt(675000/Math.max(1,innerWidth*innerHeight)));
    const a = Math.max(2, Math.round(innerWidth * scale));
    const b = Math.max(2, Math.round(innerHeight * scale));
    if (a !== w || b !== h) {
      w = a; h = b; cv.width = a; cv.height = b; gl.viewport(0, 0, a, b);
    }
  };
  let scrollPhase = 0, lastScroll = scrollY, lastHeight = innerHeight;
  let nextAmb = 2.5, stP = null;
  const SRC = [[.30, .58, 0], [.52, .54, 1], [.56, .14, 2], [.12, .82, 3]];
  ambient.add((_ms, dt, moving) => {
    if (!root.classList.contains('au')) root.classList.add('au');
    size();
    t += dt;
    if (moving && dt && innerHeight===lastHeight)
      scrollPhase += (scrollY-lastScroll)/Math.max(innerHeight,1);
    lastHeight=innerHeight; lastScroll=scrollY;
    if (!moving) { WV.fill(0); K=0; over=false; intensity=0; }
    const pull=1-Math.exp(-dt*5);
    px+=(targetX-px)*pull; py+=(targetY-py)*pull;
    intensity+=((over?1:0)-intensity)*pull;
    gl.uniform3f(uPointer,px,py,intensity);
    for(let i=0;i<3;i++)reflected[i]+=(tint[i]-reflected[i])*(moving ? 1-Math.exp(-2.8*dt) : 1);
    gl.uniform3fv(uAccent,reflected);
    const st = Math.max(0, Math.min(4, +(root.dataset.st || 0))); if (stP !== null && st > stP) wave(innerWidth * .5, innerHeight * .52, PAL[st][1], .58); stP = st;
    const mix = moving ? 1 - Math.exp(-1.2 * dt) : 1;
    cur.forEach((c, i) => { for (let j = 0; j < 3; j++) c[j] += (PAL[st][i][j] - c[j]) * mix; });
    const drift = t * ambient.rate;
    if (drift > nextAmb) { nextAmb = drift + 7 + Math.random() * 3; const s = SRC[Math.floor(Math.random() * SRC.length)]; wave(innerWidth * s[0], innerHeight * s[1], cur[s[2]], .45); }
    K = Math.max(0, K - dt * .72);
    gl.uniform2f(uR, w, h); gl.uniform1f(uT, t); gl.uniform1f(uS, scrollPhase); gl.uniform1f(uK, K);
    uC.forEach((u, i) => gl.uniform3fv(u, cur[i])); gl.uniform4fv(uW, WV); gl.uniform3fv(uWC, WCv);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  });
})();
