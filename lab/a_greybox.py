# A. 그레이박스: 그래픽보다 먼저 기본 도형으로 만들어 플레이해 보는 기획자
def _iso():
    u = 30; c, s = math.cos(math.radians(30)), math.sin(math.radians(30))
    P = lambda x, y, z: ((x - y) * c * u, (x + y) * s * u - z * u)
    out = []; pt = lambda *a: '%.1f,%.1f' % P(*a)
    def box(x, y, z, w, d, h, top='#d5d8dc', left='#aeb2b9', right='#959aa2', st='#1d2024'):
        g = '<g stroke="%s" stroke-width="1.6" stroke-linejoin="round">' % st
        g += '<polygon fill="%s" points="%s"/>' % (left, ' '.join([pt(x, y + d, z + h), pt(x + w, y + d, z + h), pt(x + w, y + d, z), pt(x, y + d, z)]))
        g += '<polygon fill="%s" points="%s"/>' % (right, ' '.join([pt(x + w, y, z + h), pt(x + w, y + d, z + h), pt(x + w, y + d, z), pt(x + w, y, z)]))
        g += '<polygon fill="%s" points="%s"/>' % (top, ' '.join([pt(x, y, z + h), pt(x + w, y, z + h), pt(x + w, y + d, z + h), pt(x, y + d, z + h)]))
        return g + '</g>'
    # 바닥 격자
    grid = ''.join('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/>' % (P(i, 0, 0) + P(i, 8, 0)) for i in range(0, 19)) + ''.join('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/>' % (P(0, j, 0) + P(18, j, 0)) for j in range(0, 9))
    out.append('<polygon fill="#eceef0" stroke="#1d2024" stroke-width="1.6" points="%s"/>' % ' '.join([pt(0, 0, 0), pt(18, 0, 0), pt(18, 8, 0), pt(0, 8, 0)]))
    out.append('<g stroke="#c3c7cd" stroke-width="1">%s</g>' % grid)
    def label(x, y, z, t, dy=-14):
        px, py = P(x, y, z); return '<g><line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#1d2024" stroke-width="1.4"/><rect x="%.1f" y="%.1f" width="%d" height="26" fill="#1d2024"/><text x="%.1f" y="%.1f" fill="#fff" font-size="14" font-weight="700" text-anchor="middle">%s</text></g>' % (px, py, px, py + dy - 20, px - (len(t) * 8 + 10), py + dy - 46, len(t) * 16 + 20, px, py + dy - 28, t)
    # 출발대, 외줄 기둥
    out.append(box(1, 2.5, 0, 2.6, 3, 1.6))
    out.append(box(3.9, 3.8, 0, .4, .4, 3.0, '#f58a3c', '#e06a1a', '#c45a12'))
    out.append(box(7.7, 3.8, 0, .4, .4, 3.0, '#f58a3c', '#e06a1a', '#c45a12'))
    a, b = P(4.1, 4, 3.0), P(7.9, 4, 3.0)
    out.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#1d2024" stroke-width="3"/>' % (a + b))
    # 중간 발판, 대포
    out.append(box(8.4, 2.5, 0, 2.6, 3, 1.6))
    out.append(box(10.0, 3.6, 1.6, .8, .8, .8, '#f58a3c', '#e06a1a', '#c45a12'))
    p0, p1, p2 = P(10.4, 4, 2.6), P(12.4, 4, 5.4), P(14.6, 4, 1.5)
    out.append('<path d="M%.1f %.1f Q%.1f %.1f %.1f %.1f" fill="none" stroke="#f26a1b" stroke-width="2.4" stroke-dasharray="7 7"/>' % (p0 + p1 + p2))
    # 트램펄린, 도착대, 깃발
    out.append(box(13.6, 3, 0, 2, 2, .5, '#7fb0ff', '#4d86e8', '#3a6fcb'))
    out.append(box(16, 2.5, 0, 1.8, 3, 2.2))
    f0, f1 = P(16.9, 4, 2.2), P(16.9, 4, 4.0)
    out.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#1d2024" stroke-width="2.4"/><polygon fill="#f26a1b" stroke="#1d2024" stroke-width="1.6" points="%.1f,%.1f %.1f,%.1f %.1f,%.1f"/>' % (f0 + f1 + (f1[0], f1[1]) + (f1[0] + 30, f1[1] + 10) + (f1[0], f1[1] + 22)))
    # 플레이어 캡슐
    cx, cy = P(2.3, 4, 1.6)
    out.append('<g class="cap"><ellipse cx="%.1f" cy="%.1f" rx="14" ry="6" fill="rgba(0,0,0,.22)"/><rect x="%.1f" y="%.1f" width="24" height="50" rx="12" fill="#fff" stroke="#1d2024" stroke-width="1.8"/><rect x="%.1f" y="%.1f" width="12" height="5" rx="2" fill="#1d2024"/></g>' % (cx, cy, cx - 12, cy - 50, cx - 1, cy - 38))
    out.append(label(6, 4, 3.0, '외줄타기') + label(10.4, 4, 2.4, '인간 대포', -40) + label(16.9, 4, 4.0, '탈출로', -6))
    return '<svg class="iso" viewBox="-215 -135 690 535" role="img" aria-label="커튼콜의 외줄타기, 인간 대포, 탈출로를 기본 도형으로 나타낸 그림">%s</svg>' % ''.join(out)

_css = BASE + '''
:root{--ink:#1d2024;--bg:#e4e6e9;--slab:#c9ccd1;--slab2:#aeb2b9;--or:#f26a1b;--bl:#2f7bff}
body{background:linear-gradient(rgba(29,32,36,.09) 1px,transparent 1px) 0 0/160px 160px,linear-gradient(90deg,rgba(29,32,36,.09) 1px,transparent 1px) 0 0/160px 160px,linear-gradient(rgba(29,32,36,.045) 1px,transparent 1px) 0 0/32px 32px,linear-gradient(90deg,rgba(29,32,36,.045) 1px,transparent 1px) 0 0/32px 32px,var(--bg);color:var(--ink);font-size:17px;line-height:1.65}
.top{position:fixed;inset:0 0 auto 0;z-index:20;height:52px;background:var(--ink);color:#e8eaed;display:flex;align-items:center;gap:18px;padding:0 24px;font-size:15px;font-weight:600}
.top b{font-weight:800;color:#fff}.top span{color:#9da2aa}.top i{flex:1}
.btn{display:inline-flex;align-items:center;gap:9px;padding:11px 18px;background:#fff;color:var(--ink);border:2px solid var(--ink);box-shadow:0 5px 0 var(--slab2),0 5px 0 2px var(--ink);font-weight:700;font-size:16px;text-decoration:none;transition:transform .08s,box-shadow .08s}
.btn:hover{background:#fff3ea}.btn:active{transform:translateY(4px);box-shadow:0 1px 0 var(--slab2),0 1px 0 2px var(--ink)}
.btn.k{background:var(--or);color:#fff}.btn.k:hover{background:#ff7d33}
.btn:focus-visible{outline:3px solid var(--bl);outline-offset:3px}
.top .btn{padding:6px 14px;font-size:14px;box-shadow:none;border-color:#fff}
.btn svg{width:14px;height:14px}
/* 미니맵 */
.map{position:fixed;left:24px;top:92px;z-index:10;width:196px;background:#fff;border:2px solid var(--ink);padding:14px 14px 16px}
.map p{font-size:13px;font-weight:800;margin-bottom:12px;display:flex;justify-content:space-between}.map p span{color:#7b8089;font-weight:600}
.map ol{margin:0;padding:0;list-style:none;display:grid;gap:14px;position:relative}
.map ol::before{content:"";position:absolute;left:26px;top:10px;bottom:10px;width:10px;background:var(--slab);border-inline:2px solid var(--ink)}
.map button{all:unset;cursor:pointer;position:relative;display:block;box-sizing:border-box;border:2px solid var(--ink);background:var(--slab);padding:9px 10px 9px 12px;font-size:14px;font-weight:700}
.map li:nth-child(odd) button{width:150px}.map li:nth-child(even) button{width:126px;margin-left:38px}.map li:nth-child(3) button{width:164px;padding-block:16px}
.map button:hover{background:#dfe2e6}.map button.on{background:var(--or);color:#fff}
.map button.on::after{content:"";position:absolute;right:8px;top:50%;width:10px;height:18px;margin-top:-9px;border-radius:6px;background:#fff;border:2px solid var(--ink)}
.map button:focus-visible{outline:3px solid var(--bl);outline-offset:2px}
main{margin-left:max(250px,calc(50% - 590px));max-width:1180px;padding:52px 48px 120px 20px}
/* 첫 화면 */
.hero{display:grid;grid-template-columns:minmax(0,9fr) minmax(0,11fr);gap:10px;align-items:center;padding:56px 0 40px}
.hero .role{font-size:21px;font-weight:700;color:var(--or)}
.hero h1{font-size:112px;line-height:1;font-weight:800;letter-spacing:-.06em;margin:10px 0 22px}
.hero .one{font-size:19px;line-height:1.7;max-width:26em}
.hero .acts{display:flex;gap:14px;flex-wrap:wrap;margin-top:30px}
.iso{width:112%;margin-left:-6%;height:auto;overflow:visible}.me{display:flex;align-items:center;gap:16px}.me img{width:84px;height:84px;object-fit:cover;object-position:50% 12%;border:2px solid var(--ink);box-shadow:0 5px 0 var(--slab2),0 5px 0 2px var(--ink)}.iso text{font-family:inherit}
.cap{animation:bob 2.4s ease-in-out infinite!important}@keyframes bob{50%{transform:translateY(-7px)}}
/* 구역 */
section{padding-top:84px;scroll-margin-top:20px}
h2{font-size:46px;line-height:1.15;font-weight:800;letter-spacing:-.045em}
.dim{height:18px;margin:14px 0 34px;border-inline:2px solid var(--ink);background:linear-gradient(var(--ink),var(--ink)) 0 50%/100% 2px no-repeat}
.blk{position:relative;background:#fff;border:2px solid var(--ink);box-shadow:0 8px 0 var(--slab2),0 8px 0 2px var(--ink);margin-bottom:34px}
.blk::before{content:"";position:absolute;inset:-7px;pointer-events:none;opacity:0;transition:opacity .12s;background:linear-gradient(var(--bl),var(--bl)) 0 0/12px 12px no-repeat,linear-gradient(var(--bl),var(--bl)) 100% 0/12px 12px no-repeat,linear-gradient(var(--bl),var(--bl)) 0 100%/12px 12px no-repeat,linear-gradient(var(--bl),var(--bl)) 100% 100%/12px 12px no-repeat;outline:1.5px dashed var(--bl);outline-offset:-6px}
.blk:hover::before{opacity:1}
/* 개인 이력 */
.car{display:grid;grid-template-columns:120px 1fr;gap:0}
.car>div{display:contents}.car dt,.car dd{padding:20px 24px;border-top:2px solid var(--ink)}.car>div:first-child dt,.car>div:first-child dd{border-top:0}
.car dt{font-weight:800;background:var(--slab);border-right:2px solid var(--ink)}
.car h3{font-size:22px;font-weight:800;letter-spacing:-.03em;display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline}.car h3 small{font-size:15px;font-weight:600;color:#5d626b}.car h3 time{font-size:14px;font-weight:600;color:#5d626b;margin-left:auto}
.car ul{margin-top:8px}.car li,.sk li,.duty li{position:relative;padding-left:18px}.car li::before,.sk li::before,.duty li::before{content:"";position:absolute;left:0;top:.62em;width:8px;height:8px;background:var(--or)}
.car a{display:inline-block;margin-top:10px;font-weight:700}
/* 주요 역량 */
.sk{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.sk .tx{padding:28px 30px}.sk h3{font-size:28px;font-weight:800;letter-spacing:-.04em}.sk .ln{font-size:18px;font-weight:600;margin:8px 0 18px;color:#3b4048}
.sk ul{display:grid;gap:9px;font-size:16px}
.sk figure{margin:0;border-left:2px solid var(--ink);background:repeating-conic-gradient(#d5d8dc 0 25%,#c5c9ce 0 50%) 0 0/40px 40px;display:grid;align-content:center;padding:22px}
.sk .im{display:grid;gap:10px;grid-auto-flow:column;grid-auto-columns:1fr}.sk .im img{width:100%;aspect-ratio:4/3;object-fit:cover;border:2px solid var(--ink);background:#fff}.sk .im.one img{aspect-ratio:16/9}.sk .im img[src$=".png"]{object-fit:contain}
.sk figcaption{font-size:14px;line-height:1.5;margin-top:12px;background:#fff;border:2px solid var(--ink);padding:8px 12px}
/* 프로젝트 */
.pj .hd{display:grid;grid-template-columns:minmax(0,11fr) minmax(0,10fr)}
.pj .shot{position:relative;border-right:2px solid var(--ink);background:#111;min-height:340px}.pj .shot img{width:100%;height:100%;object-fit:cover;position:absolute;inset:0}
.pj .shot .btn{position:absolute;left:20px;bottom:24px}
.pj .info{padding:28px 30px}.pj h3{font-size:36px;font-weight:800;letter-spacing:-.045em;line-height:1.15}.pj .sub{font-weight:700;color:var(--or);margin-top:4px}.pj .d{margin:12px 0 16px}
.pj dl{display:grid;grid-template-columns:auto 1fr;gap:6px 18px;font-size:15px;border-top:2px solid var(--ink);padding-top:14px}.pj dt{font-weight:800}
.pj .acts{margin-top:20px}
.duty{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border-top:2px solid var(--ink)}
.duty div{padding:20px 30px 22px;border-top:2px solid var(--ink)}.duty div:nth-child(-n+2){border-top:0}.duty div:nth-child(odd){border-right:2px solid var(--ink)}
.duty h4{font-size:17px;font-weight:800;margin-bottom:8px}.duty ul{display:grid;gap:6px;font-size:15.5px}
/* 플레이 스토리 */
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:18px;margin-bottom:34px}
.stats .blk{margin:0;padding:18px 20px 20px}.stats small{display:block;font-size:14px;font-weight:700;color:#5d626b}.stats b{display:block;font-size:44px;line-height:1.1;font-weight:800;letter-spacing:-.04em;margin-top:6px;font-variant-numeric:tabular-nums}.stats b i{font-style:normal;font-size:18px;font-weight:700;margin-left:4px;letter-spacing:0}
.story{padding:28px 30px;display:grid;grid-template-columns:200px 1fr;gap:24px}.story h3{font-size:26px;font-weight:800;letter-spacing:-.04em}.story small{display:block;font-size:15px;font-weight:700;color:var(--or)}
.covers{display:grid;grid-template-columns:repeat(6,1fr);gap:18px}
.covers li{display:grid;grid-template-rows:auto 1fr}.covers img{width:100%;aspect-ratio:2/3;object-fit:cover;border:2px solid var(--ink)}
.covers div{background:var(--slab);border:2px solid var(--ink);border-top:0;box-shadow:0 8px 0 var(--slab2),0 8px 0 2px var(--ink);padding:10px 12px 12px}.covers b{display:block;font-size:15px;line-height:1.35}.covers span{font-size:14px;font-weight:700;color:#b44708}
/* 목표 */
.goal{background:var(--ink);color:#fff;padding:44px 40px;border:2px solid var(--ink);box-shadow:0 8px 0 var(--or)}
.goal p{font-size:32px;line-height:1.45;font-weight:800;letter-spacing:-.04em;max-width:22em}
.ct{display:flex;gap:40px;margin-top:44px;font-size:20px;font-weight:700}.ct small{display:block;font-size:14px;color:#5d626b}

/* 도구 */
.tools{display:grid;grid-template-columns:repeat(3,1fr);margin-top:34px}.tools div{padding:18px 22px 20px;border-top:2px solid var(--ink);border-left:2px solid var(--ink)}.tools div:nth-child(-n+3){border-top:0}.tools div:nth-child(3n+1){border-left:0}
.tools h4{font-size:15px;font-weight:800;margin-bottom:10px}.tools ul{display:flex;flex-wrap:wrap;gap:8px}.tools li{display:flex;align-items:center;gap:7px;font-size:14.5px;font-weight:600;padding:5px 10px 5px 8px;background:var(--bg);border:1.5px solid var(--ink)}.tools img{width:18px;height:18px;object-fit:contain}
.h3{font-size:24px;font-weight:800;letter-spacing:-.03em;margin:46px 0 18px;display:flex;align-items:center;gap:12px}.h3::before{content:"";width:16px;height:16px;background:var(--or);border:2px solid var(--ink)}
/* 분석서 */
.ax{display:grid;grid-template-columns:minmax(0,9fr) minmax(0,11fr)}.ax .shot{position:relative;border-right:2px solid var(--ink);min-height:320px;background:#111}.ax .shot img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ax .info{padding:28px 30px}.ax h3{font-size:30px;font-weight:800;letter-spacing:-.04em;line-height:1.2}.ax h3 small{display:block;font-size:16px;color:var(--or);font-weight:700;letter-spacing:0;margin-top:4px}.ax .d{margin:12px 0 14px}
.ax dl{display:grid;grid-template-columns:76px 1fr;gap:8px 16px;font-size:15.5px;border-top:2px solid var(--ink);padding-top:14px;margin-bottom:20px}.ax dt{font-weight:800}.ax li{position:relative;padding-left:16px}.ax li::before{content:"";position:absolute;left:0;top:.62em;width:7px;height:7px;background:var(--or)}
/* 작품 선반 */
.shelf .row{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:16px}
.shelf .row button{all:unset;cursor:pointer;display:grid;grid-template-rows:auto 1fr;position:relative}
.shelf .row img{width:100%;aspect-ratio:2/3;object-fit:cover;border:2px solid var(--ink);background:#fff}
.shelf .row span{display:block;background:var(--slab);border:2px solid var(--ink);border-top:0;box-shadow:0 8px 0 var(--slab2),0 8px 0 2px var(--ink);padding:9px 11px 11px}.shelf .row b{display:block;font-size:14.5px;line-height:1.35}.shelf .row i{font-style:normal;font-size:13.5px;font-weight:700;color:#b44708}
.shelf .row button:hover span{background:#dfe2e6}
.shelf .row button[aria-pressed=true] span{background:var(--or);color:#fff}.shelf .row button[aria-pressed=true] i{color:#fff}
.shelf .row button[aria-pressed=true]::after{content:"";position:absolute;left:50%;bottom:-27px;margin-left:-9px;width:14px;height:14px;background:#fff;border-left:2px solid var(--ink);border-top:2px solid var(--ink);transform:rotate(45deg);z-index:2}
.shelf .row button:focus-visible{outline:3px solid var(--bl);outline-offset:3px}
.shelf .hint{font-size:14.5px;font-weight:700;color:#5d626b;margin:0 0 12px}
.note{margin-top:30px;padding:26px 30px 28px;display:grid;grid-template-columns:240px 1fr;gap:30px}.note h4{font-size:24px;font-weight:800;letter-spacing:-.035em;line-height:1.25}.note .by{font-size:15px;font-weight:600;color:#5d626b;margin-top:2px}.note .ab{font-size:15px;line-height:1.55;margin-top:12px}.note .keys{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}.note .keys li{font-size:13.5px;font-weight:700;padding:2px 9px;border:1.5px solid var(--ink);background:var(--bg)}.note a{display:inline-block;margin-top:12px;font-weight:700;font-size:15px}
.note[hidden]{display:none}
.rec{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:30px;align-items:center;padding:26px 30px}.rec h3{font-size:26px;font-weight:800;letter-spacing:-.04em}.rec h3 small{display:block;font-size:15px;font-weight:700;color:var(--or);letter-spacing:0}.rec p{margin-top:8px}
.rec .nums{display:flex;gap:26px;text-align:right}.rec .nums small{display:block;font-size:14px;font-weight:700;color:#5d626b}.rec .nums b{font-size:44px;line-height:1.1;font-weight:800;letter-spacing:-.04em}.rec .nums b i{font-style:normal;font-size:17px;margin-left:3px}.rec .nums a{display:block;font-size:14px;font-weight:700;margin-top:4px}
.goty{display:grid;grid-template-columns:repeat(6,1fr);gap:14px;margin-top:20px}.goty img{width:100%;aspect-ratio:3/2;object-fit:cover;border:2px solid var(--ink)}.goty small{display:block;font-size:13px;font-weight:800;color:#b44708;margin-top:8px}.goty b{font-size:14px;line-height:1.35;display:block}
.sub{font-size:15px;font-weight:700;color:#5d626b;margin-top:44px}
@media(max-width:820px){.tools{grid-template-columns:1fr}.tools div{border-left:0!important;border-top:2px solid var(--ink)!important}.ax,.note,.rec{grid-template-columns:1fr}.shelf .row{grid-template-columns:repeat(3,1fr)}.goty{grid-template-columns:repeat(3,1fr)}}
@media(max-width:1180px){.map{display:none}main{margin-left:0;padding-left:28px;padding-right:28px}.hero h1{font-size:84px}}
@media(max-width:820px){.hero,.sk,.pj .hd,.duty,.story{grid-template-columns:1fr}.sk figure,.pj .shot{border:0;border-top:2px solid var(--ink)}.duty div{border-right:0!important;border-top:2px solid var(--ink)!important}.stats{grid-template-columns:repeat(2,1fr)}.covers{grid-template-columns:repeat(3,1fr)}.car{grid-template-columns:1fr}.car dt{border-right:0}h2{font-size:36px}}
'''
_play = '<svg viewBox="0 0 14 14"><path d="M2 1l11 6-11 6z" fill="currentColor"/></svg>'

def _shelf(items, hint):
    row = ''.join('<button type="button" data-i="%d" aria-pressed="false"><img src="%s%s" alt="" loading="lazy"><span><b>%s</b><i>%s</i></span></button>' % (i, A, x['img'], e(x['name']), e(x['aspect'])) for i, x in enumerate(items))
    notes = ''.join('<div class="blk note" hidden><div><h4>%s</h4>%s<p class="ab">%s</p><ul class="keys">%s</ul>%s</div><p>%s</p></div>' % (e(x['name']), ('<p class="by">%s</p>' % e(x['by'])) if x['by'] else '', e(x['about']), ''.join('<li>%s</li>' % e(k) for k in x['keys']), ('<a href="%s" target="_blank" rel="noopener">작품 정보 보기</a>' % x['href']) if x['href'] else '', e(x['note'])) for x in items)
    return '<div class="shelf" style="--n:%d"><p class="hint">%s</p><div class="row">%s</div>%s</div>' % (len(items), hint, row, notes)
def _a():
    b = '<header class="top"><b>%s</b><span>게임 기획자 포트폴리오</span><i></i><button class="btn" data-go="contact">연락하기</button></header>' % NAME
    b += '<nav class="map" aria-label="구역 이동"><p>미니맵<span>현재 위치</span></p><ol>%s</ol></nav>' % ''.join('<li><button type="button" data-go="%s">%s</button></li>' % s for s in SEC7)
    b += '<main><div class="hero"><div><div class="me"><img src="../../assets/joo-portrait.webp" alt="주형락"><p class="role">%s</p></div><h1>%s</h1><p class="one">%s</p><div class="acts"><button class="btn k" data-v="%s%s">%s 커튼콜 플레이 영상</button><button class="btn" data-go="projects">프로젝트 보기</button></div></div>%s</div>' % (ROLE, NAME, e(ONE), A, PR[0]['v'], _play, _iso())
    b += '<section id="career"><h2>개인 이력</h2><div class="dim"></div><dl class="blk car">%s</dl></section>' % ''.join('<div><dt>%s</dt><dd><h3>%s<small>%s</small><time>%s</time></h3>%s%s</dd></div>' % (k, e(o), e(r), t, ul(li), ('<a href="%s%s">%s 보기</a>' % (A, l[1], l[0])) if l else '') for k, o, r, t, li, l in CAREER)
    b = b.replace('</dl></section>', '</dl><h3 class="h3">활용 가능한 도구</h3><div class="blk tools">%s</div></section>' % ''.join('<div><h4>%s</h4><ul>%s</ul></div>' % (c, ''.join('<li><img src="%sassets/skills/%s" alt="">%s</li>' % (A, f, n) for n, f in it)) for c, it in TOOLS))
    b += '<section id="skills"><h2>주요 역량</h2><div class="dim"></div>%s</section>' % ''.join('<article class="blk sk"><div class="tx"><h3>%s</h3><p class="ln">%s</p>%s</div><figure><div class="im%s">%s</div><figcaption>%s</figcaption></figure></article>' % (n, e(l), ul(bl), ' one' if len(im) == 1 else '', ''.join('<img src="%s%s" alt="" loading="lazy">' % (A, i) for i in im), e(cp)) for n, l, bl, im, cp in SK)
    pj = ''
    for p in PR:
        pj += '<article class="blk pj"><div class="hd"><div class="shot"><img src="%s%s" alt="" loading="lazy">%s</div><div class="info"><h3>%s</h3><p class="sub">%s</p><p class="d">%s</p><dl>%s</dl><div class="acts"><a class="btn" href="%s%s">%s</a></div></div></div><div class="duty">%s</div></article>' % (A, p['img'], ('<button class="btn k" data-v="%s%s">%s 플레이 영상</button>' % (A, p['v'], _play)) if p['v'] else '', e(p['t']), e(p['s']), e(p['d']), ''.join('<dt>%s</dt><dd>%s</dd>' % m for m in p['meta']), A, p['link'], p['ll'], ''.join('<div><h4>%s</h4>%s</div>' % (h, ul(li)) for h, li in p['duty']))
    pj += '<h3 class="h3">분석서</h3><article class="blk ax"><div class="shot"><img src="%s%s" alt="" loading="lazy"></div><div class="info"><h3>%s<small>%s</small></h3><p class="d">%s</p><dl>%s</dl><a class="btn" href="%s%s">문서 보기</a></div></article>' % (A, AXE['img'], AXE['t'], AXE['s'], AXE['d'], ''.join('<dt>%s</dt><dd>%s</dd>' % (k, ul(v) if len(v) > 1 else e(v[0])) for k, v in AXE['rows']), A, AXE['link'])
    b += '<section id="projects"><h2>프로젝트</h2><div class="dim"></div>%s</section>' % pj
    b += '<section id="play"><h2>플레이 스토리</h2><div class="dim"></div><div class="stats"><div class="blk"><small>Steam 누적 플레이 시간</small><b>약 5,461<i>시간</i></b></div><div class="blk"><small>Steam 라이브러리 게임</small><b>501<i>개</i></b></div><div class="blk"><small>PlayStation (PS2, PS4, PS5)</small><b>50<i>개 이상</i></b></div><div class="blk"><small>닌텐도와 고전 콘솔 게임</small><b>40<i>개 이상</i></b></div></div><div class="blk story"><h3><small>게임은 저에게</small>%s</h3><p>%s</p></div><h3 class="h3">기획의 밑거름이 된 게임</h3>%s</section>' % (PLAY_H, e(PLAY_T), _shelf(P_GAMES, '표지를 누르면 그 게임에서 배운 것이 아래에 펼쳐집니다.'))
    b += '<section id="films"><h2>감상한 영화와 시리즈</h2><div class="dim"></div><div class="blk rec"><div><h3><small>영화와 시리즈는 저에게</small>이야기 공부</h3><p>%s</p></div><div class="nums"><div><small>영화</small><b>814<i>편</i></b></div><div><small>시리즈</small><b>93<i>편</i></b><a href="https://pedia.watcha.com/ko/users/6NW5QGZQwq1Yo" target="_blank" rel="noopener">왓챠피디아에서 보기</a></div></div></div><h3 class="h3">이야기와 상상력을 키운 영화와 시리즈</h3>%s</section>' % (e(FILM_T), _shelf(P_FILMS, '포스터를 누르면 글이 아래에 펼쳐집니다.'))
    b += '<section id="books"><h2>읽은 책</h2><div class="dim"></div><div class="blk rec"><div><h3><small>책은 저에게</small>나와 대화하는 시간</h3><p>%s</p></div></div><h3 class="h3">기획에 영향을 준 책</h3>%s</section>' % (e(BOOK_T), _shelf(P_BOOKS, '표지를 누르면 글이 아래에 펼쳐집니다.'))
    b += '<section id="goal"><h2>앞으로의 목표</h2><div class="dim"></div><div class="goal"><p>%s</p></div><p class="sub">그 무대에 먼저 선 게임들, 더 게임 어워드 ‘올해의 게임’ 수상작</p><ul class="goty">%s</ul><div class="ct" id="contact"><div><small>이메일</small><a href="mailto:%s">%s</a></div><div><small>전화</small>%s</div></div></section></main>' % (GOAL, ''.join('<li><img src="%sassets/play-records/%s.webp" alt="" loading="lazy"><small>%s 올해의 게임</small><b>%s</b></li>' % (A, c, y, n) for y, n, c in GOTY), mail, mail, tel)
    write('greybox', page('주형락 포트폴리오, 그레이박스 시안', '<style>%s</style>' % _css, b))
_a()
