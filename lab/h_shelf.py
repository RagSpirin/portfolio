# lab/shelf: 실제 게임기 사진이 목차(선반)이고, 구역마다 그 게임기에서 내용이 실행되는 판. 두 장면 시안.
_P = '../../'
_SH = [('projects', '프로젝트', 'ps5', 'PlayStation 5', 204), ('skills', '주요 역량', 'fc', '패미컴', 100), ('career', '경력', 'ps2', 'PlayStation 2', 104),
       ('play', '플레이 스토리', 'sw', 'Nintendo Switch', 96), ('films', '영화', 'psp', 'PSP', 82), ('books', '책', 'ds', 'Nintendo DS', 98), ('goal', '목표', 'gb', '게임보이', 128)]
_LIVE = ('projects', 'play')
_cssS = BASE + '''
:root{--wall:#17171a;--floor:#1e1e22;--ink:#f3f1ec;--mut:#aeaca5;--ln:#2c2c31;--ac:#5b93ff}
body{background:var(--wall);color:var(--ink);font-size:17px;line-height:1.65}
.top{position:fixed;left:0;right:0;top:0;z-index:6;display:flex;align-items:center;gap:26px;height:64px;padding:0 max(44px,calc(50vw - 640px));font-size:15px;transition:background .2s}
body.past .top{background:var(--wall)}
.top b{font-size:17px;font-weight:700;opacity:0;transition:opacity .2s}body.past .top b{opacity:1}.top .sp{flex:1}
.top a{color:var(--mut);text-decoration:none;padding:4px 0}.top a:hover{color:var(--ink)}
.top a.ct{color:var(--ink);border:1px solid #4a4a50;padding:7px 14px;border-radius:3px}.top a.ct:hover{border-color:var(--ink)}
.mini{display:flex;align-items:flex-end;gap:20px;opacity:0;pointer-events:none;transition:opacity .2s}
body.past .mini{opacity:1;pointer-events:auto}
.mini button{border:0;background:none;padding:0 0 5px;opacity:.45;border-bottom:2px solid transparent;transition:opacity .15s}.mini button img{height:28px;width:auto;filter:brightness(1.25)}
.mini button:hover,.mini button.on{opacity:1}.mini button.on{border-bottom-color:var(--ac)}.mini button:disabled{cursor:default}
.hero{position:relative;height:max(100vh,820px);overflow:hidden}
.hero .fl{position:absolute;left:0;right:0;bottom:0;height:19%;background:var(--floor)}
.hero .mid{position:absolute;left:max(44px,calc(50vw - 640px));right:max(44px,calc(50vw - 640px));top:64px;bottom:19%;display:grid;grid-template-columns:1fr min(50%,calc((max(100vh,820px)*.81 - 64px - 345px)*16/9));gap:64px}
.who{align-self:start;padding-top:max(36px,7vh);max-width:400px}
h1{font-size:72px;line-height:1.05;letter-spacing:-.035em;font-weight:700}
h2{font-size:40px;line-height:1.15;letter-spacing:-.03em;font-weight:700}
h3{font-size:22px;line-height:1.35;font-weight:700}
.role{font-size:22px;font-weight:500;margin:14px 0 20px;letter-spacing:-.01em}.mut{color:var(--mut)}.sm{font-size:15px;line-height:1.6}
.tvw{padding-top:max(22px,4vh)}
.tv{position:relative}
.tv canvas{position:absolute;left:-12%;top:-14%;width:124%;height:128%;filter:blur(56px);opacity:.42;pointer-events:none}
.tv .scr{position:relative;aspect-ratio:16/9;background:#000;overflow:hidden;border-radius:4px;outline:1px solid rgba(255,255,255,.09)}
.tv .scr>*{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;max-width:none}
.tv .scr [hidden]{display:none}
.now{position:relative;margin-top:16px;display:grid;grid-template-columns:1fr auto;gap:10px 24px;align-items:center}
.tabs{grid-column:1/-1;display:flex;gap:24px;border-bottom:1px solid var(--ln)}
.tabs button{border:0;background:none;padding:7px 0;margin-bottom:-1px;font-size:15px;font-weight:600;color:var(--mut);border-bottom:2px solid transparent}
.tabs button[aria-pressed=true]{color:var(--ink);border-bottom-color:var(--ac)}.tabs button:hover{color:var(--ink)}
.now [hidden]{display:none}.now .tx p:first-child{line-height:1.5}
.go{border:0;background:var(--ink);color:#111;padding:11px 18px;border-radius:3px;font-size:15px;font-weight:700;white-space:nowrap}.go:hover{background:var(--ac);color:#fff}
.ln{font-weight:700;font-size:15px;text-underline-offset:5px}.ln:hover{color:var(--ac)}
.shelf{position:absolute;left:max(44px,calc(50vw - 640px));right:max(44px,calc(50vw - 640px));bottom:19%;display:flex;align-items:flex-end;justify-content:space-between;pointer-events:none}
.shelf button{pointer-events:auto;position:relative;border:0;background:none;padding:0;color:var(--mut);font-size:15px;font-weight:600;transition:opacity .2s,color .2s}
.shelf button i{display:block;position:relative;transform-origin:50% 100%;transition:transform .22s cubic-bezier(.2,.7,.2,1)}
.shelf button i::after{content:"";position:absolute;left:6%;right:6%;bottom:-5px;height:10px;border-radius:50%;background:#000;filter:blur(5px);opacity:.75;z-index:-1}
.shelf button img{display:block;width:auto;max-width:none;filter:brightness(1.18)}
.shelf button img.rf{position:absolute;left:0;top:100%;transform:scaleY(-1);opacity:.16;-webkit-mask-image:linear-gradient(to top,#000,transparent 30px);mask-image:linear-gradient(to top,#000,transparent 30px);pointer-events:none}
.shelf button span{position:absolute;left:50%;top:calc(100% + 44px);transform:translateX(-50%);white-space:nowrap}
.shelf:hover button{opacity:.38}.shelf button:hover{opacity:1;color:var(--ink)}.shelf button:hover i{transform:scale(1.14)}
.shelf button.on{color:var(--ink)}.shelf button.on span::after{content:"";position:absolute;left:0;right:0;bottom:-9px;height:2px;background:var(--ac)}
.shelf button[data-soon]{cursor:default}
.sc{min-height:100vh;padding:110px 44px 80px;display:flex;align-items:center}
.sc>.w{width:min(1280px,100%);margin:0 auto;display:grid;grid-template-columns:7fr 4fr;gap:64px;align-items:center}
#play{--ac:#ff5560}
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
@media(max-width:960px){.hero{height:auto;overflow:visible}.hero .fl{display:none}.hero .mid{position:static;display:block;padding:80px 18px 0}.shelf{position:static;overflow-x:auto;gap:28px;padding:40px 18px 70px;pointer-events:auto}.sc>.w{grid-template-columns:1fr;gap:36px}h1{font-size:54px}h2{font-size:32px}.top{padding:0 18px}.sc{padding-left:18px;padding-right:18px}.mini{display:none}}
'''
def _shelf_btns(mini):
    o = ''
    for sid, lab, im, dev, hgt in _SH:
        live = sid in _LIVE
        if mini: o += '<button type="button" %s title="%s" aria-label="%s"><img src="img/%s.webp" alt=""></button>' % ('data-go="%s"' % sid if live else 'disabled', e(lab), e(lab), im)
        else: o += '<button type="button" %s><i><img src="img/%s.webp" alt="%s" style="height:%dpx"><img class="rf" src="img/%s.webp" alt="" style="height:%dpx"></i><span>%s</span></button>' % ('data-go="%s"' % sid if live else 'data-soon', im, e(dev), hgt, im, hgt, e(lab))
    return o
def _shelf_page():
    b = '<header class="top"><b>%s</b><div class="mini">%s</div><span class="sp"></span><a href="%spdf/joo-hyungrak-portfolio-landscape.pdf" download>PDF 받기</a><a class="ct" href="mailto:%s">연락하기</a></header>' % (e(NAME), _shelf_btns(True), _P, e(mail))
    b += '<section class="hero" id="projects"><div class="fl"></div><div class="mid"><div class="who"><h1>%s</h1><p class="role">%s</p><p class="mut">%s</p></div><div class="tvw">' % (e(NAME), e(ROLE), e(ONE))
    b += '<div class="tv"><div class="scr">'
    for i, p in enumerate(PR):
        if p['v']: b += '<video src="%s%s" poster="%s%s" muted loop playsinline preload="%s"%s></video>' % (_P, p['v'], _P, p['img'], 'auto' if i == 0 else 'none', '' if i == 0 else ' hidden')
        else: b += '<img src="%s%s" alt=""%s>' % (_P, p['img'], '' if i == 0 else ' hidden')
    b += '</div></div><div class="now"><div class="tabs">%s</div>' % ''.join('<button type="button" data-i="%d" aria-pressed="%s">%s</button>' % (i, 'true' if i == 0 else 'false', e(p['t'])) for i, p in enumerate(PR))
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
