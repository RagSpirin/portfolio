# lab/play: 게임기가 화면 안에 놓인 물건으로 보이고, 그 화면에서 내용이 실행되는 판 (세 장면 시안)
_P = '../../'
_cssP = BASE + '''
:root{--ink:#17171a;--mut:#63625d;--ac:#1f4fd8}
body{background:#e7e6e2;color:var(--ink);font-size:18px;line-height:1.65}
.top{position:fixed;left:0;right:0;top:0;z-index:5;display:flex;align-items:center;gap:28px;padding:18px 40px;background:#e7e6e2;font-size:15px}
.top b{font-size:18px;margin-right:auto}.top b span{font-weight:400;color:var(--mut);margin-left:10px;font-size:15px}
.top button,.top a{border:0;background:none;padding:4px 0;color:var(--mut);text-decoration:none;border-bottom:2px solid transparent}
.top button.on{color:var(--ink);border-bottom-color:var(--ink)}.top button:hover,.top a:hover{color:var(--ink)}
.sc{min-height:100vh;padding:92px 40px 64px;display:flex;align-items:center}
.sc>.w{width:min(1240px,100%);margin:0 auto;display:grid;gap:70px;align-items:center}
#projects>.w{grid-template-columns:4fr 7fr}
#skills>.w{grid-template-columns:5fr 5fr}
#play>.w{grid-template-columns:4fr 7fr}
#skills{--ac:#0b7a5c}#play{--ac:#d6132c}
h1{font-size:80px;line-height:1;letter-spacing:-.04em;font-weight:800}
h2{font-size:44px;line-height:1.15;letter-spacing:-.03em;font-weight:800;margin-bottom:18px}
h3{font-size:24px;line-height:1.35;font-weight:700;margin-bottom:10px}
.role{font-size:24px;font-weight:600;margin:14px 0 26px}
.mut{color:var(--mut)}.sm{font-size:15px;line-height:1.6}
.dev{position:relative}.dev>img{width:100%;height:auto}
.scr{position:absolute;background:#000;overflow:hidden}
.scr img,.scr video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;max-width:none;transition:opacity .18s}
.scr [hidden]{display:none}
.ps .scr{left:20.35%;top:16.5%;width:64.45%;height:52.75%}
.ds .scr.up{left:33.3%;top:16.1%;width:33.3%;height:24%}
.ds .scr.dn{left:33.3%;top:52.8%;width:33.3%;height:24%;display:grid;background:#101012}
.sw .scr{left:23.6%;top:23.6%;width:52.7%;height:46.2%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:#0d0d0f}
.tabs{display:flex;gap:26px;margin:6px 0 22px;border-bottom:2px solid #cfcdc7}
.tabs button{border:0;background:none;padding:10px 0;margin-bottom:-2px;font-weight:700;color:var(--mut);border-bottom:2px solid transparent}
.tabs button[aria-pressed=true]{color:var(--ink);border-bottom-color:var(--ac)}.tabs button:hover{color:var(--ink)}
.acts{display:flex;gap:22px;align-items:center;margin-top:22px}
.go{border:0;background:var(--ink);color:#fff;padding:13px 22px;border-radius:3px;font-weight:700}.go:hover{background:var(--ac)}
.ln{font-weight:700;text-underline-offset:5px}.ln:hover{color:var(--ac)}
.info{margin-top:26px}.info [hidden]{display:none}
.ds .dn button{border:0;background:none;color:#b9b8b3;font-size:clamp(11px,1.02vw,15px);font-weight:600;text-align:left;padding:0 9%;border-bottom:1px solid #2a2a2e}
.ds .dn button:last-child{border-bottom:0}.ds .dn button:hover{color:#fff}
.ds .dn button[aria-pressed=true]{background:#f2f1ed;color:#111}
.pts li{position:relative;padding-left:18px;margin-top:10px}.pts li::before{content:"";position:absolute;left:0;top:.7em;width:7px;height:2px;background:var(--ac)}
.cv{display:flex;gap:1.6%;width:96%;justify-content:center}
.cv button{border:0;padding:0;background:none;flex:1;aspect-ratio:2/3;position:relative;opacity:.45;transition:opacity .15s,transform .15s}
.cv button img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.cv button:hover{opacity:.8}.cv button[aria-pressed=true]{opacity:1;transform:scale(1.12);outline:2px solid #fff;outline-offset:2px;z-index:1}
.sw .nm{color:#fff;font-size:clamp(11px,1vw,15px);font-weight:600}
.keys{font-size:15px;color:var(--ac);font-weight:700;margin-bottom:8px}
:focus-visible{outline:2px solid var(--ac);outline-offset:3px}
@media(max-width:900px){.sc>.w{grid-template-columns:1fr!important;gap:36px}h1{font-size:56px}h2{font-size:34px}.top{gap:14px;padding:14px 18px}.top button{display:none}.sc{padding:100px 18px 70px}}
'''
def _play_page():
    b = '<header class="top"><b>%s<span>%s</span></b>' % (e(NAME), e(ROLE))
    b += ''.join('<button type="button" data-go="%s">%s</button>' % x for x in [('projects', '프로젝트'), ('skills', '주요 역량'), ('play', '플레이 스토리')])
    b += '<a href="%spdf/joo-hyungrak-portfolio-landscape.pdf" download>PDF 받기</a></header>' % _P
    # 1 프로젝트: 거치형 게임기와 TV
    b += '<section class="sc" id="projects"><div class="w"><div><h1>%s</h1><p class="role">%s</p><p class="mut">%s</p></div><div>' % (e(NAME), e(ROLE), e(ONE))
    b += '<div class="dev ps" data-sel><img src="img/ps.png" alt="거치형 게임기와 TV" width="1536" height="1024"><div class="scr">'
    for i, p in enumerate(PR):
        if p['v']: b += '<video src="%s%s" poster="%s%s" muted loop playsinline preload="%s"%s></video>' % (_P, p['v'], _P, p['img'], 'auto' if i == 0 else 'none', '' if i == 0 else ' hidden')
        else: b += '<img src="%s%s" alt=""%s>' % (_P, p['img'], '' if i == 0 else ' hidden')
    b += '</div></div><div class="info"><div class="tabs">%s</div>' % ''.join('<button type="button" data-i="%d" aria-pressed="%s">%s</button>' % (i, 'true' if i == 0 else 'false', e(p['t'])) for i, p in enumerate(PR))
    for i, p in enumerate(PR):
        m = dict(p['meta']); role = m.get('팀 구성 / 역할', ''); per = m.get('개발 기간') or m.get('활동 기간', '')
        b += '<div data-p%s><p>%s</p><p class="sm mut" style="margin-top:8px">%s<br>%s</p><div class="acts">' % ('' if i == 0 else ' hidden', e(p['d']), e(per), e(role))
        if p['v']: b += '<button type="button" class="go" data-v="%s%s">소리 켜고 영상 보기</button>' % (_P, p['v'])
        b += '<a class="ln" href="%s%s">%s</a></div></div>' % (_P, p['link'], e(p['ll']))
    b += '</div></div></div></section>'
    # 2 주요 역량: 두 화면 휴대용
    b += '<section class="sc" id="skills"><div class="w"><div class="dev ds"><img src="img/ds.png" alt="두 화면 휴대용 게임기" width="1024" height="1024"><div class="scr up">'
    b += ''.join('<img src="%s%s" alt=""%s>' % (_P, s[3][-1], '' if i == 0 else ' hidden') for i, s in enumerate(SK))
    b += '</div><div class="scr dn">%s</div></div><div><h2>주요 역량</h2><p class="mut sm" style="margin-bottom:30px">게임기 아래 화면에서 고르면 위 화면에 근거 장면이 나옵니다.</p>' % ''.join('<button type="button" data-i="%d" aria-pressed="%s">%s</button>' % (i, 'true' if i == 0 else 'false', e(s[0])) for i, s in enumerate(SK))
    for i, s in enumerate(SK):
        b += '<div data-p%s><h3>%s</h3><p>%s</p>%s<p class="sm mut" style="margin-top:18px">위 화면: %s</p></div>' % ('' if i == 0 else ' hidden', e(s[0]), e(s[1]), ul(s[2][:3], 'pts mut'), e(s[4]))
    b += '</div></div></section>'
    # 3 플레이 스토리: 휴대 겸용 게임기
    b += '<section class="sc" id="play"><div class="w"><div><h2>플레이 스토리</h2><p class="mut" style="margin-bottom:30px">%s</p>' % e(PLAY_T)
    for i, g in enumerate(P_GAMES):
        b += '<div data-p%s><h3>%s</h3><p class="keys">%s</p><p>%s</p></div>' % ('' if i == 0 else ' hidden', e(g['name']), e(', '.join(g['keys'])), e(g['note']))
    b += '</div><div class="dev sw"><img src="img/sw.png" alt="휴대 겸용 게임기" width="1536" height="1024"><div class="scr"><div class="cv">'
    b += ''.join('<button type="button" data-i="%d" aria-pressed="%s" aria-label="%s"><img src="%s%s" alt=""></button>' % (i, 'true' if i == 0 else 'false', e(g['name']), _P, g['img']) for i, g in enumerate(P_GAMES))
    b += '</div><p class="nm">%s</p></div></div></div></section>' % e(P_GAMES[0]['name'])
    js = '''<script>
document.querySelectorAll('.sc').forEach(sc=>{const bs=[...sc.querySelectorAll('[data-i]')],ps=[...sc.querySelectorAll('[data-p]')],sh=[...sc.querySelectorAll('.ps .scr>*,.ds .up>*')],nm=sc.querySelector('.nm');
const set=i=>{bs.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));ps.forEach((p,k)=>p.hidden=k!==i);sh.forEach((m,k)=>{m.hidden=k!==i;if(m.tagName==='VIDEO'){k===i?m.play().catch(()=>{}):m.pause()}});if(nm)nm.textContent=bs[i].getAttribute('aria-label')};
bs.forEach((b,i)=>b.onclick=()=>set(i));set(0)});
</script>'''
    return page('주형락 포트폴리오 시안', '<style>%s</style>' % _cssP, b + js)
write('play', _play_page())
