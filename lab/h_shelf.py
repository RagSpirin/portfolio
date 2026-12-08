# lab/shelf: 실제 게임기 사진이 목차(선반)이고, 구역마다 그 게임기에서 내용이 실행되는 판. 두 장면 시안.
_P = '../../'
_SH = [('projects', '프로젝트', 'ps5', 'PlayStation 5', 104), ('skills', '주요 역량', 'fc', '패미컴', 62), ('career', '경력', 'ps2', 'PlayStation 2', 62),
       ('play', '플레이 스토리', 'sw', 'Nintendo Switch', 62), ('films', '영화', 'psp', 'PSP', 58), ('books', '책', 'ds', 'Nintendo DS', 70), ('goal', '목표', 'gb', '게임보이', 88)]
_LIVE = ('projects', 'play')
_cssS = BASE + '''
:root{--bg:#0c0c0e;--ink:#f1efea;--mut:#98968f;--ln:#26262a;--ac:#4d8dff}
body{background:var(--bg);color:var(--ink);font-size:18px;line-height:1.65}
.top{position:fixed;left:0;right:0;top:0;z-index:6;display:flex;align-items:center;gap:26px;height:64px;padding:0 44px;background:var(--bg);font-size:15px}
.top b{font-size:18px}.top .sp{flex:1}
.top a,.top .tb{border:0;background:none;color:var(--mut);text-decoration:none;padding:4px 0}.top a:hover,.top .tb:hover{color:var(--ink)}
.mini{display:flex;align-items:flex-end;gap:22px;opacity:0;pointer-events:none;transition:opacity .2s}
body.past .mini{opacity:1;pointer-events:auto}
.mini button{border:0;background:none;padding:0;opacity:.38;transition:opacity .15s}.mini button img{height:30px;width:auto}
.mini button:hover,.mini button.on{opacity:1}.mini button.on{border-bottom:2px solid var(--ac);padding-bottom:4px}
.hero{min-height:100vh;padding:64px 44px 0;display:flex;flex-direction:column}
.hero .mid{flex:1;width:min(1280px,100%);margin:0 auto;display:grid;grid-template-columns:4fr 7fr;gap:72px;align-items:center;padding:28px 0}
h1{font-size:96px;line-height:1;letter-spacing:-.045em;font-weight:800}
h2{font-size:44px;line-height:1.15;letter-spacing:-.03em;font-weight:800}
h3{font-size:24px;line-height:1.35;font-weight:700}
.role{font-size:24px;font-weight:600;margin:16px 0 22px}.mut{color:var(--mut)}.sm{font-size:15px;line-height:1.6}
.tv{position:relative;margin-left:13%}
.tv .scr{position:relative;aspect-ratio:16/9;background:#000;overflow:hidden;outline:1px solid var(--ln)}
.tv .scr>*{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;max-width:none;border:0;padding:0;background:none}
.tv .scr [hidden]{display:none}
.tv .con{position:absolute;left:-17%;bottom:-6%;height:82%;width:auto;max-width:none;z-index:2;pointer-events:none}
.now{margin:22px 0 0 13%;display:grid;grid-template-columns:1fr auto;gap:8px 28px;align-items:start}
.tabs{grid-column:1/-1;display:flex;gap:26px;border-bottom:1px solid var(--ln)}
.tabs button{border:0;background:none;padding:8px 0;margin-bottom:-1px;font-weight:700;color:var(--mut);border-bottom:2px solid transparent}
.tabs button[aria-pressed=true]{color:var(--ink);border-bottom-color:var(--ac)}.tabs button:hover{color:var(--ink)}
.now [hidden]{display:none}.now .tx{padding-top:8px}
.go{border:0;background:var(--ink);color:#111;padding:12px 20px;border-radius:3px;font-weight:700;margin-top:10px;white-space:nowrap}.go:hover{background:var(--ac);color:#fff}
.ln{font-weight:700;text-underline-offset:5px}.ln:hover{color:var(--ac)}
.shelf{width:min(1280px,100%);margin:0 auto;border-top:1px solid var(--ln);display:flex;align-items:flex-end;justify-content:space-between;padding:26px 8px 30px}
.shelf button{border:0;background:none;padding:0;color:var(--mut);font-size:15px;font-weight:600;display:flex;flex-direction:column;align-items:center;gap:12px;transition:opacity .18s,transform .18s,color .18s;transform-origin:50% 100%}
.shelf button img{width:auto;max-width:none}
.shelf:hover button{opacity:.32}.shelf button:hover{opacity:1;transform:scale(1.16);color:var(--ink)}
.shelf button.on{color:var(--ink)}.shelf button small{font-size:15px;font-weight:400;display:block;color:var(--mut)}
.sc{min-height:100vh;padding:110px 44px 80px;display:flex;align-items:center;border-top:1px solid var(--ln)}
.sc>.w{width:min(1280px,100%);margin:0 auto;display:grid;grid-template-columns:7fr 4fr;gap:64px;align-items:center}
#play{--ac:#ff4b55}
.pv{position:relative;width:100%}.pv .in{position:absolute;left:0;top:0;width:1600px;height:864px;transform-origin:0 0;transform:scale(var(--k,.5))}
.pv .in>img{width:1600px;height:864px;max-width:none}
.pv .gl{position:absolute;left:0;top:0;width:640px;height:360px;transform-origin:0 0;transform:matrix3d(1.3521234,0.17741567,0,-4.6867906e-05,-0.13252273,1.4384088,0,1.325278e-05,0,0,1,0,351.88983,106.12712,0,1);background:#08080a;display:flex;flex-direction:column;justify-content:center;gap:20px;padding:0 26px}
.cv{display:flex;gap:12px}
.cv button{border:0;padding:0;background:none;flex:1;aspect-ratio:2/3;position:relative;opacity:.4;transition:opacity .15s,transform .15s}
.cv button img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.cv button:hover{opacity:.85}.cv button[aria-pressed=true]{opacity:1;transform:scale(1.14);outline:3px solid #fff;outline-offset:2px;z-index:1}
.gl .nm{color:#fff;font-size:22px;font-weight:700;line-height:1.2}.gl .nm span{display:block;font-size:15px;font-weight:500;color:#aaa;margin-top:4px}
.keys{font-size:15px;color:var(--ac);font-weight:700;margin:6px 0 12px}
.sc [data-p][hidden]{display:none}
.cred{padding:26px 44px 40px;border-top:1px solid var(--ln);font-size:15px;color:var(--mut)}
:focus-visible{outline:2px solid var(--ac);outline-offset:3px}
@media(max-width:960px){.hero .mid,.sc>.w{grid-template-columns:1fr;gap:36px}h1{font-size:60px}h2{font-size:34px}.shelf{overflow-x:auto;gap:26px}.top{padding:0 18px}.hero,.sc{padding-left:18px;padding-right:18px}.mini{display:none}}
'''
def _shelf_btns(mini):
    o = ''
    for sid, lab, im, dev, hgt in _SH:
        live = sid in _LIVE
        if mini: o += '<button type="button" %s title="%s" aria-label="%s"><img src="img/%s.webp" alt=""></button>' % ('data-go="%s"' % sid if live else 'disabled', e(lab), e(lab), im)
        else: o += '<button type="button" %s><img src="img/%s.webp" alt="%s" style="height:%dpx">%s</button>' % ('data-go="%s"' % sid if live else 'data-soon', im, e(dev), hgt, e(lab))
    return o
def _shelf_page():
    b = '<header class="top"><b>%s</b><div class="mini">%s</div><span class="sp"></span><a href="%spdf/joo-hyungrak-portfolio-landscape.pdf" download>PDF 받기</a><a href="mailto:%s">연락하기</a></header>' % (e(NAME), _shelf_btns(True), _P, e(mail))
    b += '<section class="hero" id="projects"><div class="mid"><div><h1>%s</h1><p class="role">%s</p><p class="mut">%s</p></div><div>' % (e(NAME), e(ROLE), e(ONE))
    b += '<div class="tv"><div class="scr">'
    for i, p in enumerate(PR):
        if p['v']: b += '<video src="%s%s" poster="%s%s" muted loop playsinline preload="%s"%s></video>' % (_P, p['v'], _P, p['img'], 'auto' if i == 0 else 'none', '' if i == 0 else ' hidden')
        else: b += '<img src="%s%s" alt=""%s>' % (_P, p['img'], '' if i == 0 else ' hidden')
    b += '</div><img class="con" src="img/ps5.webp" alt="PlayStation 5와 패드"></div><div class="now"><div class="tabs">%s</div>' % ''.join('<button type="button" data-i="%d" aria-pressed="%s">%s</button>' % (i, 'true' if i == 0 else 'false', e(p['t'])) for i, p in enumerate(PR))
    for i, p in enumerate(PR):
        m = dict(p['meta']); role = m.get('팀 구성 / 역할', '')
        b += '<div class="tx" data-p%s><p>%s</p><p class="sm mut">%s</p></div>' % ('' if i == 0 else ' hidden', e(p['d']), e(role))
        b += '<div data-p%s>%s</div>' % ('' if i == 0 else ' hidden', ('<button type="button" class="go" data-v="%s%s">소리 켜고 영상 보기</button>' % (_P, p['v'])) if p['v'] else ('<a class="ln" href="%s%s">%s</a>' % (_P, p['link'], e(p['ll']))))
    b += '</div></div></div><nav class="shelf" aria-label="구역 이동">%s</nav></section>' % _shelf_btns(False)
    b += '<section class="sc" id="play"><div class="w"><div class="pv"><div class="in"><img src="img/sw.webp" alt="Nintendo Switch"><div class="gl"><div class="cv">'
    b += ''.join('<button type="button" data-i="%d" aria-pressed="%s" aria-label="%s"><img src="%s%s" alt=""></button>' % (i, 'true' if i == 0 else 'false', e(g['name']), _P, g['img']) for i, g in enumerate(P_GAMES))
    b += '</div><p class="nm"><b>%s</b><span>%s</span></p></div></div></div><div><h2>플레이 스토리</h2><p class="mut sm" style="margin:14px 0 30px">게임기 화면에서 표지를 고르면 그 게임 이야기가 나옵니다.</p>' % (e(P_GAMES[0]['name']), e(', '.join(P_GAMES[0]['keys'])))
    for i, g in enumerate(P_GAMES):
        b += '<div data-p data-keys="%s"%s><h3>%s</h3><p class="keys">%s</p><p>%s</p></div>' % (e(', '.join(g['keys'])), '' if i == 0 else ' hidden', e(g['name']), e(', '.join(g['keys'])), e(g['note']))
    b += '</div></div></section>'
    b += '<footer class="cred">게임기 사진: Evan Amos (퍼블릭 도메인), PlayStation 5 사진: Osh33m 촬영, Soberian 보정 (CC BY-SA 4.0). 출처 위키미디어 공용. 이 시안에는 프로젝트와 플레이 스토리 두 구역만 있습니다.</footer>'
    js = '''<script>
document.querySelectorAll('.hero,.sc').forEach(sc=>{const bs=[...sc.querySelectorAll('[data-i]')];if(!bs.length)return;const ps=[...sc.querySelectorAll('[data-p]')],n=bs.length,sh=[...sc.querySelectorAll('.tv .scr>*')],nm=sc.querySelector('.nm');
const set=i=>{bs.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));ps.forEach((p,k)=>p.hidden=(ps.length===n?k:Math.floor(k/2))!==i);sh.forEach((m,k)=>{m.hidden=k!==i;if(m.tagName==='VIDEO'){k===i?m.play().catch(()=>{}):m.pause()}});
if(nm){nm.firstChild.textContent=bs[i].getAttribute('aria-label');nm.lastChild.textContent=ps[i].dataset.keys}};
bs.forEach((b,i)=>b.onclick=()=>set(i));set(0)});
const pv=document.querySelector('.pv'),fit=()=>{const k=pv.clientWidth/1600;pv.style.setProperty('--k',k);pv.style.height=864*k+'px'};fit();addEventListener('resize',fit);
const sh=document.querySelector('.shelf');new IntersectionObserver(e=>document.body.classList.toggle('past',!e[0].isIntersecting)).observe(sh);
window.onCur=c=>document.querySelectorAll('.mini button,.shelf button').forEach(b=>b.classList.toggle('on',b.dataset.go===(c||'projects')));window.onCur(document.body.dataset.cur);
</script>'''
    return page('주형락 포트폴리오 시안', '<style>%s</style>' % _cssS, b + js)
write('shelf', _shelf_page())
