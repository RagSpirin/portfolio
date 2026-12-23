# lab/grey: 그레이박스 테마 2판. 처음 시안(lab/greybox)의 결(회색 격자, 기본 도형 그림, 미니맵)을 살리고 순서와 밀도, 마감을 다시 잡음.
_G = '../../'
_GN = [('projects', '프로젝트'), ('skills', '주요 역량'), ('career', '이력'), ('play', '플레이 스토리'), ('goal', '목표와 연락')]
class _Iso:
    def __init__(s, u=30):
        s.u = u; s.c, s.s = math.cos(math.radians(30)), math.sin(math.radians(30)); s.o = []
    def P(s, x, y, z): return ((x - y) * s.c * s.u, (x + y) * s.s * s.u - z * s.u)
    def pt(s, *a): return '%.1f,%.1f' % s.P(*a)
    def floor(s, w, d):
        s.o.append('<polygon fill="#eceef0" stroke="#1d2024" stroke-width="1.6" points="%s"/>' % ' '.join([s.pt(0, 0, 0), s.pt(w, 0, 0), s.pt(w, d, 0), s.pt(0, d, 0)]))
        g = ''.join('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/>' % (s.P(i, 0, 0) + s.P(i, d, 0)) for i in range(1, w)) + ''.join('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/>' % (s.P(0, j, 0) + s.P(w, j, 0)) for j in range(1, d))
        s.o.append('<g stroke="#c3c7cd" stroke-width="1">%s</g>' % g)
    def box(s, x, y, z, w, d, h, col='g'):
        top, left, right = dict(g=('#d5d8dc', '#aeb2b9', '#959aa2'), o=('#f58a3c', '#e06a1a', '#c45a12'), b=('#7fb0ff', '#4d86e8', '#3a6fcb'), w=('#ffffff', '#e4e6e9', '#cfd2d7'))[col]
        g = '<g stroke="#1d2024" stroke-width="1.6" stroke-linejoin="round">'
        g += '<polygon fill="%s" points="%s"/>' % (left, ' '.join([s.pt(x, y + d, z + h), s.pt(x + w, y + d, z + h), s.pt(x + w, y + d, z), s.pt(x, y + d, z)]))
        g += '<polygon fill="%s" points="%s"/>' % (right, ' '.join([s.pt(x + w, y, z + h), s.pt(x + w, y + d, z + h), s.pt(x + w, y + d, z), s.pt(x + w, y, z)]))
        g += '<polygon fill="%s" points="%s"/>' % (top, ' '.join([s.pt(x, y, z + h), s.pt(x + w, y, z + h), s.pt(x + w, y + d, z + h), s.pt(x, y + d, z + h)]))
        s.o.append(g + '</g>')
    def line(s, a, b, w=3, col='#1d2024', dash=''):
        s.o.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="%s"%s/>' % (s.P(*a) + s.P(*b) + (col, w, (' stroke-dasharray="%s"' % dash) if dash else '')))
    def flag(s, x, y, z, h=1.8):
        f0, f1 = s.P(x, y, z), s.P(x, y, z + h)
        s.o.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#1d2024" stroke-width="2.4"/><polygon fill="#f26a1b" stroke="#1d2024" stroke-width="1.6" points="%.1f,%.1f %.1f,%.1f %.1f,%.1f"/>' % (f0 + f1 + (f1[0], f1[1], f1[0] + 30, f1[1] + 10, f1[0], f1[1] + 22)))
    def label(s, x, y, z, t, up=34):
        px, py = s.P(x, y, z); w = len(t) * 15 + 22
        s.o.append('<g><line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#1d2024" stroke-width="1.4"/><rect x="%.1f" y="%.1f" width="%d" height="26" fill="#1d2024"/><text x="%.1f" y="%.1f" fill="#fff" font-size="14" font-weight="700" text-anchor="middle">%s</text></g>' % (px, py, px, py - up, px - w / 2, py - up - 26, w, px, py - up - 8, t))
    def svg(s, vb, cls, alt=''): return '<svg class="%s" viewBox="%s" %s>%s</svg>' % (cls, vb, ('role="img" aria-label="%s"' % alt) if alt else 'aria-hidden="true"', ''.join(s.o))
def _scene():
    i = _Iso(30); i.floor(18, 8)
    i.box(1, 2.5, 0, 2.6, 3, 1.6)
    i.box(3.9, 3.8, 0, .4, .4, 3.0, 'o'); i.box(7.7, 3.8, 0, .4, .4, 3.0, 'o'); i.line((4.1, 4, 3.0), (7.9, 4, 3.0))
    i.box(8.4, 2.5, 0, 2.6, 3, 1.6); i.box(10.0, 3.6, 1.6, .8, .8, .8, 'o')
    p0, p1, p2 = i.P(10.4, 4, 2.6), i.P(12.4, 4, 5.6), i.P(14.6, 4, .6)
    i.o.append('<path d="M%.1f %.1f Q%.1f %.1f %.1f %.1f" fill="none" stroke="#f26a1b" stroke-width="2.4" stroke-dasharray="7 7"/>' % (p0 + p1 + p2))
    i.box(13.6, 3, 0, 2, 2, .5, 'b'); i.box(16, 2.5, 0, 1.8, 3, 2.2); i.flag(17.3, 4, 2.2)
    i.label(6, 4, 3.0, '외줄타기'); i.label(10.4, 4, 2.4, '인간 대포', 60); i.label(14.6, 4, .5, '트램펄린', 30); i.label(17.3, 4, 4.0, '탈출로', 10)
    # 캡슐이 외줄, 대포, 트램펄린을 지나 깃발까지 가는 길
    q = lambda *a: '%.1f %.1f' % i.P(*a)
    path = 'M%s L%s L%s L%s L%s L%s L%s Q%s %s Q%s %s L%s' % (q(2.0, 4, 1.6), q(3.4, 4, 1.6), q(4.1, 4, 3.0), q(7.9, 4, 3.0), q(8.8, 4, 1.6), q(9.9, 4, 1.6), q(10.4, 4, 2.4), q(12.4, 4, 5.6), q(14.6, 4, .5), q(15.6, 4, 4.4), q(16.5, 4, 2.2), q(16.9, 4, 2.2))
    i.o.append('<g><ellipse cx="0" cy="0" rx="13" ry="5" fill="rgba(0,0,0,.2)"/><rect x="-12" y="-50" width="24" height="50" rx="12" fill="#fff" stroke="#1d2024" stroke-width="1.8"/><rect x="0" y="-38" width="11" height="5" rx="2" fill="#1d2024"/><animateMotion dur="11s" repeatCount="indefinite" calcMode="linear" keyPoints="0;0;.07;.12;.36;.43;.5;.54;.72;.86;.9;1;1" keyTimes="0;.06;.13;.18;.42;.48;.53;.6;.72;.82;.86;.9;1" path="%s"/></g>' % path)
    return i.svg('-215 -150 690 550', 'iso', '커튼콜의 외줄타기, 인간 대포, 트램펄린, 탈출로를 기본 도형으로 세운 그림')
def _mini(kind):
    i = _Iso(13)
    if kind == 'projects': i.box(0, 0, 0, 3, 3, 1.2); i.box(.4, .4, 1.2, 1.4, 1.4, 1.2, 'o'); i.flag(2.4, 2.4, 1.2, 2.4)
    if kind == 'skills':
        for k in range(5): i.box(k * .9, 0, 0, .9, 2.4, .6 + k * .6, 'o' if k == 4 else 'g')
    if kind == 'career':
        for k in range(4): i.box(k * 1.1, 0, 0, 1.1, 2.2, .5 * (k + 1), 'o' if k == 3 else 'g')
    if kind == 'play': i.box(0, 0, 0, 3.6, 2.2, .7); i.box(.5, .7, .7, .8, .8, .35, 'w'); i.box(2.3, .7, .7, .8, .8, .35, 'o')
    if kind == 'goal': i.box(0, 0, 0, 3, 3, .6); i.box(.7, .7, .6, 1.6, 1.6, .6); i.box(1.1, 1.1, 1.2, .8, .8, 1.4, 'o')
    return i.svg('-48 -52 96 104', 'mi')
_cssG = BASE + '''
:root{--ink:#1d2024;--bg:#e4e6e9;--slab:#c9ccd1;--slab2:#aeb2b9;--or:#f26a1b;--ord:#b44708;--bl:#2f7bff;--mut:#5a5f68;--ln:#c3c7cd}
html{scroll-padding-top:72px}
body{background:linear-gradient(rgba(29,32,36,.09) 1px,transparent 1px) 0 0/160px 160px,linear-gradient(90deg,rgba(29,32,36,.09) 1px,transparent 1px) 0 0/160px 160px,linear-gradient(rgba(29,32,36,.045) 1px,transparent 1px) 0 0/32px 32px,linear-gradient(90deg,rgba(29,32,36,.045) 1px,transparent 1px) 0 0/32px 32px,var(--bg);color:var(--ink);font-size:17px;line-height:1.68}
.top{position:fixed;inset:0 0 auto 0;z-index:20;height:52px;background:var(--ink);color:#fff;display:flex;align-items:center;gap:10px;padding:0 24px;font-size:15px}
.top b{font-weight:800;margin-right:8px}.top span{color:#9da2aa}.top i{flex:1}
.btn{display:inline-flex;align-items:center;gap:9px;padding:11px 18px;background:#fff;color:var(--ink);border:2px solid var(--ink);box-shadow:0 5px 0 var(--slab2),0 5px 0 2px var(--ink);font-weight:700;font-size:15px;line-height:1.4;text-decoration:none;transition:transform .08s,box-shadow .08s,background-color .12s}
.btn:hover{background:#fff1e6}.btn:active{transform:translateY(4px);box-shadow:0 1px 0 var(--slab2),0 1px 0 2px var(--ink)}
.btn.k{background:var(--or);color:#fff}.btn.k:hover{background:#ff7d33}
.btn svg{width:13px;height:13px}
.top .btn{padding:5px 13px;box-shadow:none;border-color:#fff;background:none;color:#fff}.top .btn:hover{background:#fff;color:var(--ink)}.top .btn.k{background:var(--or);border-color:var(--or)}.top .btn.k:hover{background:#ff7d33;color:#fff}
:focus-visible{outline:3px solid var(--bl);outline-offset:3px}
.map{position:fixed;left:24px;top:92px;z-index:10;width:188px;background:#fff;border:2px solid var(--ink);padding:14px 14px 18px}
.map p{font-size:13px;font-weight:800;margin-bottom:12px}
.map ol{margin:0;padding:0;list-style:none;display:grid;gap:14px;position:relative}
.map ol::before{content:"";position:absolute;left:26px;top:10px;bottom:10px;width:10px;background:var(--slab);border-inline:2px solid var(--ink)}
.map button{all:unset;cursor:pointer;position:relative;display:block;box-sizing:border-box;border:2px solid var(--ink);background:var(--slab);padding:9px 10px 9px 12px;font-size:15px;line-height:1.4;font-weight:700;transition:background-color .12s,transform .12s}
.map li:nth-child(odd) button{width:150px}.map li:nth-child(even) button{width:118px;margin-left:38px}.map li:first-child button{padding-block:16px}
.map button:hover{background:#fff;transform:translateX(3px)}.map button.on{background:var(--or);color:#fff}
.map button.on::after{content:"";position:absolute;right:8px;top:50%;width:10px;height:18px;margin-top:-9px;border-radius:6px;background:#fff;border:2px solid var(--ink)}
main{margin-left:max(244px,calc(50% - 590px));max-width:1180px;padding:52px 48px 110px 20px}
.hero{display:grid;grid-template-columns:minmax(0,9fr) minmax(0,11fr);gap:10px;align-items:center;min-height:calc(100vh - 52px);padding:20px 0 60px}
.me{display:flex;align-items:center;gap:16px}.me img{width:76px;height:76px;object-fit:cover;object-position:50% 12%;border:2px solid var(--ink);box-shadow:0 5px 0 var(--slab2),0 5px 0 2px var(--ink)}
.hero .role{font-size:22px;font-weight:700;color:var(--ord)}
.hero h1{font-size:112px;line-height:1;font-weight:800;letter-spacing:-.06em;margin:14px 0 22px}
.hero .one{max-width:27em}
.acts{display:flex;gap:14px;flex-wrap:wrap;margin-top:30px}
.iso{width:112%;margin-left:-6%;height:auto;overflow:visible}.iso text{font-family:inherit}
section{padding-top:110px}
.sh{display:flex;align-items:flex-end;gap:16px}
.sh .mi{width:72px;height:78px;flex:none;margin-bottom:-4px}
h2{font-size:56px;line-height:1.1;font-weight:800;letter-spacing:-.05em}
.sh p{margin-left:auto;font-size:15px;color:var(--mut);padding-bottom:6px;text-align:right;max-width:340px;line-height:1.5}
.dim{height:16px;margin:16px 0 36px;border-inline:2px solid var(--ink);background:linear-gradient(var(--ink),var(--ink)) 0 50%/100% 2px no-repeat}
.blk{position:relative;background:#fff;border:2px solid var(--ink);box-shadow:0 8px 0 var(--slab2),0 8px 0 2px var(--ink)}
.sel0{position:relative}
.sel0::before{content:"";position:absolute;inset:-8px;pointer-events:none;opacity:0;transition:opacity .12s;background:linear-gradient(var(--bl),var(--bl)) 0 0/10px 10px no-repeat,linear-gradient(var(--bl),var(--bl)) 100% 0/10px 10px no-repeat,linear-gradient(var(--bl),var(--bl)) 0 100%/10px 10px no-repeat,linear-gradient(var(--bl),var(--bl)) 100% 100%/10px 10px no-repeat;outline:1.5px dashed var(--bl);outline-offset:-5px;z-index:4}
.sel0:hover::before{opacity:1}
.tag{display:inline-block;font-size:13px;font-weight:700;line-height:1.4;padding:3px 9px;background:var(--ink);color:#fff}
.chips{display:flex;flex-wrap:wrap;gap:7px}.chips span,.chips li{font-size:13px;font-weight:600;line-height:1.4;padding:3px 9px;border:1.5px solid var(--ink);background:var(--bg);display:flex;align-items:center;gap:6px}.chips img{width:16px;height:16px;object-fit:contain}
.pts{display:grid;gap:7px;font-size:15px;line-height:1.6}.pts li{position:relative;padding-left:17px}.pts li::before{content:"";position:absolute;left:0;top:.6em;width:7px;height:7px;background:var(--or)}
/* 프로젝트 */
.big{display:grid;grid-template-columns:minmax(0,13fr) minmax(0,9fr)}
.shot{position:relative;background:#111;overflow:hidden}
.shot img,.shot video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;max-width:none}
.shot .btn{position:absolute;left:18px;bottom:22px;z-index:3}
.big .shot{border-right:2px solid var(--ink);min-height:400px}
.big .info{padding:30px 32px 28px;display:flex;flex-direction:column}
.r1{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px 10px;font-size:13px;font-weight:600;color:var(--mut)}
h3{font-size:34px;line-height:1.2;font-weight:800;letter-spacing:-.045em}
.info h3{margin-top:14px}.info h3 a{text-decoration:none}.info h3 a::after{content:"";position:absolute;inset:0;z-index:2}
.info .d{font-size:15px;line-height:1.6;margin-top:8px}
.rl{margin-top:16px;border:2px solid var(--ink);background:var(--bg);padding:10px 14px}
.rl small{display:block;font-size:13px;font-weight:800;color:var(--ord)}.rl b{display:block;font-size:15px;line-height:1.5}
.info .chips{margin-top:14px}
.x{position:relative;z-index:3;align-self:flex-start;margin-top:12px;font-size:15px;font-weight:700;text-underline-offset:5px}
.ft{margin-top:auto;padding-top:18px}.ft div{border-top:2px solid var(--ink);padding-top:12px;display:flex;justify-content:space-between;font-size:15px;font-weight:700}.ft span{color:var(--mut);font-weight:600}
.ft b::after{content:"";display:inline-block;width:8px;height:8px;border-right:2.5px solid var(--or);border-top:2.5px solid var(--or);transform:rotate(45deg);margin-left:8px;transition:transform .15s}
.blk:hover .ft b::after{transform:translateX(5px) rotate(45deg)}
.duty{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-top:2px solid var(--ink)}
.duty div{padding:20px 22px 24px;border-left:1px solid var(--ln)}.duty div:first-child{border-left:0}
.duty h4{font-size:15px;font-weight:800;margin-bottom:8px}.duty .pts{font-size:13px}
.three{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;margin-top:36px}
.three .blk{display:flex;flex-direction:column;transition:transform .15s,box-shadow .15s}
.three .blk:hover,.big:hover{transform:translateY(-3px);box-shadow:0 11px 0 var(--slab2),0 11px 0 2px var(--ink)}
.big{transition:transform .15s,box-shadow .15s}
.three .shot{aspect-ratio:16/10;border-bottom:2px solid var(--ink)}
.three .info{padding:22px 24px 22px;display:flex;flex-direction:column;flex:1}.three h3{font-size:22px;letter-spacing:-.03em;line-height:1.3}
/* 주요 역량 */
.sk{border-top:2px solid var(--ink)}.sk:first-child{border-top:0}
.sk>button{all:unset;cursor:pointer;box-sizing:border-box;width:100%;display:grid;grid-template-columns:230px 1fr 34px;gap:24px;align-items:center;padding:20px 26px;transition:background-color .12s}
.sk>button:hover{background:#fff1e6}
.sk>button b{font-size:22px;font-weight:800;letter-spacing:-.03em;line-height:1.3}.sk>button span{font-size:15px;line-height:1.55;color:#3b4048}
.sk>button i{width:30px;height:30px;border:2px solid var(--ink);background:var(--slab);position:relative}
.sk>button i::before,.sk>button i::after{content:"";position:absolute;left:50%;top:50%;width:12px;height:2.5px;margin:-1.25px 0 0 -6px;background:var(--ink)}.sk>button i::after{transform:rotate(90deg)}
.sk.op>button{background:var(--bg)}.sk.op>button i{background:var(--or)}.sk.op>button i::before{background:#fff}.sk.op>button i::after{display:none}
.sk .bd{display:none;grid-template-columns:minmax(0,1fr) minmax(0,1fr);border-top:1px solid var(--ln)}.sk.op .bd{display:grid}
.sk .bd .pts{padding:26px 30px 28px;align-content:start}
.sk figure{margin:0;border-left:2px solid var(--ink);background:repeating-conic-gradient(#d5d8dc 0 25%,#c5c9ce 0 50%) 0 0/40px 40px;display:grid;align-content:center;padding:20px}
.sk .im{display:grid;gap:10px;grid-auto-flow:column;grid-auto-columns:1fr}.sk .im img{width:100%;aspect-ratio:4/3;object-fit:cover;border:2px solid var(--ink);background:#fff}.sk .im.one img{aspect-ratio:16/9}.sk .im img[src$=".png"]{object-fit:contain}
.sk figcaption{font-size:13px;line-height:1.5;margin-top:10px;background:#fff;border:2px solid var(--ink);padding:7px 11px}
/* 이력 */
.car{display:grid;grid-template-columns:150px 1fr}
.car>div{display:contents}.car dt,.car dd{padding:22px 26px;border-top:2px solid var(--ink)}.car>div:first-child dt,.car>div:first-child dd{border-top:0}
.car dt{font-weight:800;font-size:15px;background:var(--slab);border-right:2px solid var(--ink)}.car dt time{display:block;font-size:13px;font-weight:600;color:#3b4048;margin-top:4px;line-height:1.5}
.car h3{font-size:22px;letter-spacing:-.03em;line-height:1.35;display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline}.car h3 small{font-size:15px;font-weight:600;color:var(--mut);letter-spacing:0}
.car .pts{margin-top:8px}.car a{display:inline-block;margin-top:12px;font-size:15px;font-weight:700;text-underline-offset:5px}
.tools{display:grid;grid-template-columns:repeat(3,1fr);margin-top:36px}.tools>div{padding:18px 22px 22px;border-top:1px solid var(--ln);border-left:1px solid var(--ln)}.tools>div:nth-child(-n+3){border-top:0}.tools>div:nth-child(3n+1){border-left:0}
.tools h4{font-size:13px;font-weight:800;color:var(--mut);margin-bottom:10px}
/* 플레이 스토리 */
.stats{display:grid;grid-template-columns:repeat(4,1fr)}
.stats div{padding:20px 24px 22px;border-left:1px solid var(--ln)}.stats div:first-child{border-left:0}
.stats small{display:block;font-size:13px;font-weight:700;color:var(--mut)}.stats b{display:block;font-size:34px;line-height:1.2;font-weight:800;letter-spacing:-.04em;margin-top:4px;font-variant-numeric:tabular-nums}
.story{border-top:2px solid var(--ink);padding:26px 30px 30px;font-size:17px;max-width:none}
.sub3{margin-top:70px}
.sub3 h3{font-size:22px;letter-spacing:-.03em;display:flex;align-items:center;gap:12px}.sub3 h3::before{content:"";width:14px;height:14px;background:var(--or);border:2px solid var(--ink)}
.sub3>p{font-size:15px;line-height:1.65;color:#3b4048;margin-top:10px;max-width:760px}.sub3>p a{font-weight:700;text-underline-offset:5px}
.cv{display:flex;gap:16px;margin-top:24px}
.cv button{all:unset;cursor:pointer;flex:1;aspect-ratio:2/3;position:relative;border:2px solid var(--ink);background:#fff;transform-origin:50% 100%;transition:transform .22s cubic-bezier(.2,.8,.2,1),opacity .15s,box-shadow .15s}
.cv button img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.cv:hover button{opacity:.45}.cv button:hover{opacity:1;transform:scale(1.09);z-index:2;box-shadow:0 6px 0 var(--slab2),0 6px 0 2px var(--ink)}
.cv button[aria-pressed=true]{opacity:1;box-shadow:0 7px 0 var(--or),0 7px 0 2px var(--ink)}
.note{margin-top:36px;display:grid;grid-template-columns:260px 1fr}.note[hidden]{display:none}
.note>div{padding:24px 26px;background:var(--bg);border-right:2px solid var(--ink)}.note h4{font-size:22px;font-weight:800;letter-spacing:-.03em;line-height:1.3}.note .by{font-size:13px;font-weight:600;color:var(--mut);margin-top:4px}.note .chips{margin-top:12px}.note .chips span{background:#fff}
.note p.t{padding:24px 30px 28px;font-size:15px;line-height:1.75}
/* 목표와 연락 */
.goal{background:var(--ink);color:#fff;padding:46px 44px 50px;border:2px solid var(--ink);box-shadow:0 8px 0 var(--or),0 8px 0 2px var(--ink)}
.goal p{font-size:34px;line-height:1.42;font-weight:800;letter-spacing:-.04em;max-width:22em}
.goty{display:grid;grid-template-columns:repeat(6,1fr);gap:14px;margin-top:44px}.goty img{width:100%;aspect-ratio:3/2;object-fit:cover;border:2px solid var(--ink)}.goty small{display:block;font-size:13px;font-weight:800;color:var(--ord);margin-top:8px}.goty b{font-size:13px;line-height:1.4;display:block}
.ct{margin-top:70px;display:grid;grid-template-columns:1fr 1fr auto}
.ct>*{padding:22px 26px 24px;border-left:2px solid var(--ink)}.ct>*:first-child{border-left:0}
.ct button{all:unset;cursor:pointer;box-sizing:border-box;padding:22px 26px 24px;border-left:2px solid var(--ink);transition:background-color .12s}.ct button:first-child{border-left:0}.ct button:hover{background:#fff1e6}
.ct small{display:block;font-size:13px;font-weight:700;color:var(--mut)}.ct b{display:block;font-size:22px;font-weight:800;letter-spacing:-.02em;line-height:1.4}
.ct .pdf{display:flex;gap:12px;align-items:center;background:var(--bg)}
.cred{margin-top:60px;font-size:13px;color:var(--mut)}
.vd{border:2px solid var(--ink)}
@media(max-width:1240px){.map{display:none}main{margin-left:auto;margin-right:auto;padding-left:32px;padding-right:32px}.duty{grid-template-columns:repeat(2,1fr)}.duty div:nth-child(3){border-left:0}.duty div:nth-child(n+3){border-top:1px solid var(--ln)}}
@media(max-width:900px){.hero h1{font-size:84px}.three{grid-template-columns:1fr 1fr}.big{grid-template-columns:1fr}.big .shot{min-height:0;aspect-ratio:16/9;border-right:0;border-bottom:2px solid var(--ink)}.sk>button{grid-template-columns:170px 1fr 34px}.ct{grid-template-columns:1fr 1fr}.ct .pdf{grid-column:1/-1;border-left:0;border-top:2px solid var(--ink)}}
@media(max-width:720px){main{padding-left:18px;padding-right:18px}.top span{display:none}.hero{grid-template-columns:1fr;min-height:0;padding-top:36px}.hero h1{font-size:72px}.iso{width:100%;margin:10px 0 0}section{padding-top:80px}h2{font-size:34px}.sh .mi{width:52px;height:56px}.sh p{display:none}.three,.duty,.stats,.tools,.note,.ct{grid-template-columns:1fr}.duty div,.stats div,.tools>div{border-left:0!important;border-top:1px solid var(--ln)!important}.duty div:first-child,.stats div:first-child,.tools>div:first-child{border-top:0!important}.sk>button{grid-template-columns:1fr 34px;gap:6px 14px;padding:16px 18px}.sk>button span{grid-column:1;grid-row:2}.sk>button i{grid-row:1/3;grid-column:2}.sk .bd{grid-template-columns:1fr}.sk figure{border-left:0;border-top:2px solid var(--ink)}.car{grid-template-columns:1fr}.car dt{border-right:0;padding-bottom:10px}.car dd{border-top:0!important;padding-top:14px}.note>div{border-right:0;border-bottom:2px solid var(--ink)}.goal{padding:30px 24px}.goal p{font-size:22px}.goty{grid-template-columns:repeat(3,1fr)}.cv{gap:8px}.ct>*,.ct button{border-left:0;border-top:2px solid var(--ink)}.ct>*:first-child{border-top:0}.ct b{font-size:17px}h3{font-size:22px}}
'''
_gplay = '<svg viewBox="0 0 14 14"><path d="M2 1l11 6-11 6z" fill="currentColor"/></svg>'
def _gsel(items):
    o = '<div class="sel"><div class="cv">%s</div>' % ''.join('<button type="button" data-i="%d" aria-pressed="%s" aria-label="%s"><img src="%s%s" alt="" loading="lazy"></button>' % (i, 'true' if i == 0 else 'false', e(g['name']), _G, g['img']) for i, g in enumerate(items))
    for i, g in enumerate(items):
        o += '<div class="blk note" data-p%s><div><h4>%s</h4>%s<div class="chips">%s</div></div><p class="t">%s</p></div>' % ('' if i == 0 else ' hidden', e(g['name']), ('<p class="by">%s</p>' % e(g['by'])) if g.get('by') else '', ''.join('<span>%s</span>' % e(k) for k in g['keys']), e(g['note']))
    return o + '</div>'
def _gsh(id_, t, p): return '<div class="sh">%s<h2>%s</h2><p>%s</p></div><div class="dim"></div>' % (_mini(id_), e(t), e(p))
def _gcard(p):
    team, role = p['meta'][2][1].split(' / ', 1)
    if p['v']: m = '<video src="%s%s" poster="%s%s" muted loop playsinline preload="none" data-auto></video><button type="button" class="btn k" data-v="%s%s">%s 영상 보기</button>' % (_G, p['v'], _G, p['img'], _G, p['v'], _gplay)
    else: m = '<img src="%s%s" alt="" loading="lazy">' % (_G, p['img'])
    x = ''
    if p['t'] == '커튼콜': x = '<a class="x" href="https://drive.google.com/drive/folders/1nY7pFpd959c3cjdBxQ5fDnqlyLNOH_pG" target="_blank" rel="noopener">기획서 원본 보기</a>'
    if p['t'].startswith('DOLL'): x = '<a class="x" href="https://youtu.be/BcirzU4BLig" target="_blank" rel="noopener">유튜브에서 보기</a>'
    big = p['t'] == '커튼콜'
    duty = ('<div class="duty">%s</div>' % ''.join('<div><h4>%s</h4>%s</div>' % (e(h), ul(li, 'pts')) for h, li in p['duty'])) if big else ''
    chips = '' if big else '<div class="chips">%s</div>' % ''.join('<span>%s</span>' % e(h) for h, _ in p['duty'])
    return '<article class="blk sel0%s"><div class="shot">%s</div><div class="info"><div class="r1"><span class="tag">%s</span><span>%s</span></div><h3><a href="%s%s">%s</a></h3><p class="d">%s</p><div class="rl"><small>맡은 역할</small><b>%s</b></div>%s%s<div class="ft"><div><span>%s</span><b>자세히 보기</b></div></div></div>%s</article>' % (' big' if big else '', m, e(p['s']), e(p['meta'][0][1]), _G, p['link'], e(p['t']), e(p['d']), e(role), chips, x, e(team), duty)
def _grey_page():
    PDF_L, PDF_P = _G + 'pdf/joo-hyungrak-portfolio-landscape.pdf', _G + 'pdf/joo-hyungrak-portfolio-portrait.pdf'
    b = '<header class="top"><b>%s</b><span>게임 기획자 포트폴리오</span><i></i><a class="btn" href="%s" download>PDF 받기</a><button type="button" class="btn k" data-go="goal">연락하기</button></header>' % (e(NAME), PDF_L)
    b += '<nav class="map" aria-label="구역 이동"><p>미니맵</p><ol>%s</ol></nav>' % ''.join('<li><button type="button" data-go="%s">%s</button></li>' % x for x in _GN)
    b += '<main><div class="hero"><div><div class="me"><img src="%sassets/joo-portrait.webp" alt="주형락 사진"><p class="role">%s</p></div><h1>%s</h1><p class="one">%s</p><div class="acts"><button type="button" class="btn k" data-v="%s%s">%s 커튼콜 플레이 영상</button><button type="button" class="btn" data-go="projects">프로젝트 보기</button></div></div>%s</div>' % (_G, e(ROLE), e(NAME), e(ONE), _G, PR[0]['v'], _gplay, _scene())
    # 프로젝트
    b += '<section id="projects">%s%s<div class="three">%s%s' % (_gsh('projects', '프로젝트', '칸을 누르면 기획 의도와 과정을 볼 수 있습니다.'), _gcard(PR[0]), _gcard(PR[1]), _gcard(PR[2]))
    b += '<article class="blk sel0"><div class="shot"><img src="%s%s" alt="" loading="lazy"></div><div class="info"><div class="r1"><span class="tag">분석서</span><span>%s</span></div><h3><a href="%s%s">%s</a></h3><p class="d">%s</p><div class="rl"><small>찾은 것</small><b>%s</b></div><div class="chips">%s</div><div class="ft"><div><span>개인</span><b>자세히 보기</b></div></div></div></article></div></section>' % (_G, AXE['img'], e(AXE['s']), _G, AXE['link'], e(AXE['t']), e(AXE['d']), e(AXE['rows'][2][1][2]), ''.join('<span>%s</span>' % x for x in ['조준 보조', '투척과 회수', '구현 순서']))
    # 주요 역량
    b += '<section id="skills">%s<div class="blk">' % _gsh('skills', '주요 역량', '줄을 누르면 근거가 된 경험과 화면이 펼쳐집니다.')
    for i, (n, l, bl, im, cp) in enumerate(SK):
        b += '<div class="sk%s"><button type="button" aria-expanded="%s"><b>%s</b><span>%s</span><i></i></button><div class="bd">%s<figure><div class="im%s">%s</div><figcaption>%s</figcaption></figure></div></div>' % (' op' if i == 0 else '', 'true' if i == 0 else 'false', e(n), e(l), ul(bl, 'pts'), ' one' if len(im) == 1 else '', ''.join('<img src="%s%s" alt="" loading="lazy">' % (_G, x) for x in im), e(cp))
    b += '</div></section>'
    # 이력
    b += '<section id="career">%s<dl class="blk car">' % _gsh('career', '이력', '실무 경력, 교육, 학력 순서입니다.')
    for k, o, r, t, li, l in CAREER:
        b += '<div><dt>%s<time>%s</time></dt><dd><h3>%s<small>%s</small></h3>%s%s</dd></div>' % (e(k), e(t.replace(' — ', ' – ')), e(o), e(r), ul(li, 'pts'), ('<a href="%s%s">%s 보기</a>' % (_G, l[1], e(l[0]))) if l else '')
    b += '</dl><div class="blk tools">%s</div></section>' % ''.join('<div><h4>%s</h4><ul class="chips">%s</ul></div>' % (e(c), ''.join('<li><img src="%sassets/skills/%s" alt="">%s</li>' % (_G, f, e(n)) for n, f in it)) for c, it in TOOLS)
    # 플레이 스토리
    b += '<section id="play">%s<div class="blk"><div class="stats"><div><small>Steam 누적 플레이</small><b>약 5,461시간</b></div><div><small>Steam 라이브러리</small><b>501개</b></div><div><small>PlayStation (PS2, PS4, PS5)</small><b>50개 이상</b></div><div><small>닌텐도와 고전 콘솔</small><b>40개 이상</b></div></div><p class="story">%s</p></div>' % (_gsh('play', '플레이 스토리', '표지를 누르면 그 작품에서 배운 것이 아래에 나옵니다.'), e(PLAY_T))
    b += '<div class="sub3"><h3>기획의 밑거름이 된 게임</h3>%s</div>' % _gsel(P_GAMES)
    b += '<div class="sub3"><h3>이야기와 상상력을 키운 영화와 시리즈</h3><p>%s</p><p>영화 814편, 시리즈 93편. <a href="https://pedia.watcha.com/ko/users/6NW5QGZQwq1Yo" target="_blank" rel="noopener">왓챠피디아에서 보기</a></p>%s</div>' % (e(FILM_T), _gsel(P_FILMS))
    b += '<div class="sub3"><h3>기획에 영향을 준 책</h3><p>%s</p>%s</div></section>' % (e(BOOK_T), _gsel(P_BOOKS))
    # 목표와 연락
    b += '<section id="goal">%s<div class="goal"><p>%s</p></div><ul class="goty">%s</ul>' % (_gsh('goal', '목표와 연락', '그 무대에 먼저 선 올해의 게임 수상작 여섯 편입니다.'), e(GOAL), ''.join('<li><img src="%sassets/play-records/%s.webp" alt="" loading="lazy"><small>%s 올해의 게임</small><b>%s</b></li>' % (_G, c, y, e(n)) for y, n, c in GOTY))
    b += '<div class="blk ct"><button type="button" data-copy="%s"><small>이메일, 누르면 복사</small><b>%s</b></button><button type="button" data-copy="%s"><small>전화, 누르면 복사</small><b>%s</b></button><div class="pdf"><a class="btn" href="%s" download>PDF 가로</a><a class="btn" href="%s" download>PDF 세로</a></div></div></section></main>' % (mail, mail, tel, tel, PDF_L, PDF_P)
    js = '''<script>
document.querySelectorAll('.sel').forEach(s=>{const bs=[...s.querySelectorAll('[data-i]')],ps=[...s.querySelectorAll('[data-p]')];const set=i=>{bs.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));ps.forEach((p,k)=>p.hidden=k!==i)};bs.forEach((b,i)=>b.onclick=()=>set(i))});
document.querySelectorAll('.sk>button').forEach(b=>b.onclick=()=>{const it=b.parentNode,op=it.classList.contains('op');document.querySelectorAll('.sk').forEach(x=>{x.classList.remove('op');x.firstChild.setAttribute('aria-expanded','false')});if(!op){it.classList.add('op');b.setAttribute('aria-expanded','true')}});
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(b.dataset.copy).then(()=>{const s=b.querySelector('small'),t=s.textContent;s.textContent='복사했습니다';setTimeout(()=>s.textContent=t,1500)})});
const vio=new IntersectionObserver(es=>es.forEach(x=>{x.isIntersecting?x.target.play().catch(()=>{}):x.target.pause()}),{threshold:.5});document.querySelectorAll('video[data-auto]').forEach(v=>vio.observe(v));
</script>'''
    return page('주형락, 게임 기획자 포트폴리오', '<style>%s</style>' % _cssG, b + js)
write('grey', _grey_page())
