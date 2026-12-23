exec(open(os.path.join(ROOT, 'd_live.py'), encoding='utf-8').read())
# D. 재디자인 홈(12/8): 그레이박스 테마 + 팀장님 피드백 순서(영상 먼저, 프로젝트 먼저, 타임라인, 연락, PDF)
_css2 = _css + '''
.top{gap:12px}.top .btn.g{background:transparent;color:#fff}.top .btn.g:hover{background:#33383f}.top .btn.k{border-color:var(--or)}
.map li:nth-child(3) button{width:150px;padding-block:9px}.map li:nth-child(1) button{width:164px;padding-block:16px}
/* 첫 화면: 왼쪽 소개, 오른쪽 플레이 화면 */
.hero{grid-template-columns:minmax(0,5fr) minmax(0,8fr);gap:44px;padding:44px 0 0;align-items:center}
.hero h1{font-size:96px}.hero .one{font-size:18px}
.view{margin:0}.view .bar{display:flex;align-items:center;gap:10px;padding:9px 14px;border-bottom:2px solid var(--ink);background:var(--slab);font-size:14.5px;font-weight:600}.view .bar b{font-weight:800;color:var(--cc)}.view .bar i{margin-left:auto;display:flex;gap:6px}.view .bar i::before,.view .bar i::after{content:"";width:12px;height:12px;border:2px solid var(--ink);background:#fff}.view .bar i::after{background:var(--or)}
.scr{position:relative;display:block;width:100%;aspect-ratio:16/9;background:#111;border:0;padding:0;overflow:hidden}.scr video,.scr img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.scr .pl{position:absolute;left:18px;bottom:22px;pointer-events:none}.scr:hover .pl{background:#ff7d33}
:root{--cc:#c4162a;--pb:#6b3fd4;--gl:#1f8a4c}
/* 강점 네 칸 */
.brag{display:grid;grid-template-columns:repeat(4,1fr);gap:18px;margin-top:44px}
.brag button{all:unset;cursor:pointer;box-sizing:border-box;display:block;position:relative;background:#fff;border:2px solid var(--ink);box-shadow:0 8px 0 var(--slab2),0 8px 0 2px var(--ink);padding:16px 18px 44px;transition:transform .08s,box-shadow .08s}
.brag button:hover{background:#fff3ea}.brag button:active{transform:translateY(6px);box-shadow:0 2px 0 var(--slab2),0 2px 0 2px var(--ink)}.brag button:focus-visible{outline:3px solid var(--bl);outline-offset:3px}
.brag b{display:block;font-size:34px;line-height:1.15;font-weight:800;letter-spacing:-.04em;font-variant-numeric:tabular-nums}.brag b i{font-style:normal;font-size:17px;letter-spacing:0;margin-left:3px}
.brag span{display:block;font-size:15px;line-height:1.5;font-weight:600;margin-top:6px;color:#3b4048}
.brag em{position:absolute;left:0;right:0;bottom:0;font-style:normal;font-size:13.5px;font-weight:800;padding:6px 18px;border-top:2px solid var(--ink);background:var(--slab);display:flex;justify-content:space-between}.brag button:hover em{background:var(--or);color:#fff}
/* 프로젝트 */
.pj{--c:var(--or)}.pj::after{content:"";position:absolute;left:-2px;right:-2px;top:-2px;height:10px;background:var(--c);border:2px solid var(--ink)}
.pj .hd{padding-top:8px}.pj h3{color:var(--c)}.pj .sub{color:var(--ink)}
.pj .shot{display:block;border:0;border-right:2px solid var(--ink);padding:0;width:100%}.pj button.shot .btn{pointer-events:none}.pj button.shot:hover .btn{background:#ff7d33}
.pj .acts{display:flex;gap:12px;flex-wrap:wrap}
.ax{position:relative}
/* 타임라인 */
.tl{position:relative;display:grid;gap:26px;padding:0;margin:0;list-style:none}
.tl li{display:grid;grid-template-columns:150px 40px 1fr;align-items:start;position:relative}
.tl .when{padding-top:22px;font-weight:800;font-size:15px;line-height:1.4;text-align:right}.tl .when small{display:block;font-size:13.5px;font-weight:700;color:#5d626b}
.tl .nd{position:relative;align-self:stretch}.tl .nd::before{content:"";position:absolute;left:13px;top:22px;width:14px;height:14px;background:var(--or);border:2px solid var(--ink);z-index:1}
.tl .nd::after{content:"";position:absolute;left:19px;top:38px;bottom:-36px;width:2px;background:var(--ink)}
.tl li:last-child .nd::after{display:none}
.tl .nd i{position:absolute;left:14px;bottom:-38px;width:12px;height:12px;border-right:2px solid var(--ink);border-bottom:2px solid var(--ink);transform:rotate(45deg)}.tl li:last-child .nd i{display:none}
.tl .blk{margin:0;padding:18px 24px 20px}.tl h3{font-size:22px;font-weight:800;letter-spacing:-.03em;display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline}.tl h3 small{font-size:15px;font-weight:600;color:#5d626b}
.tl ul{margin-top:8px;display:grid;gap:4px;font-size:16px}.tl ul li{display:block;position:relative;padding-left:18px}.tl ul li::before{content:"";position:absolute;left:0;top:.62em;width:8px;height:8px;background:var(--or)}
.tl .blk>a{display:inline-block;margin-top:12px}
/* 눌러 보라는 표시 */
.shelf .hint{display:flex;align-items:center;gap:10px;font-size:15.5px;color:var(--ink)}.shelf .hint::before{content:"";width:12px;height:12px;background:var(--or);border:2px solid var(--ink);animation:blink 1.1s steps(2,jump-none) infinite!important}@keyframes blink{50%{background:#fff}}
.shelf .row button::before{content:"+";position:absolute;right:8px;top:8px;z-index:1;width:26px;height:26px;display:grid;place-items:center;font-weight:800;font-size:18px;line-height:1;background:#fff;border:2px solid var(--ink);box-shadow:0 3px 0 var(--ink)}
.shelf .row button[aria-pressed=true]::before{content:"";background:var(--or)}
.shelf .row button:hover img{outline:3px solid var(--bl);outline-offset:2px}
/* 목표와 연락 */
.end{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:34px;align-items:center}.end .iso{width:100%;margin:0}
.ctb{margin-top:40px;display:grid;grid-template-columns:1fr 1fr auto;align-items:stretch}.ctb>div{padding:20px 26px;border-right:2px solid var(--ink)}.ctb small{display:block;font-size:14px;font-weight:700;color:#5d626b}.ctb>div>a{font-size:22px;font-weight:800;letter-spacing:-.02em;text-decoration:none}
.ctb .pd{border-right:0;display:flex;gap:12px;align-items:center;background:var(--slab)}
.cd{border:2px solid var(--ink);padding:0;width:min(460px,92vw);box-shadow:0 8px 0 var(--slab2),0 8px 0 2px var(--ink);color:var(--ink)}.cd::backdrop{background:rgba(29,32,36,.6)}
.cd h3{font-size:20px;font-weight:800;padding:14px 20px;background:var(--ink);color:#fff;display:flex;justify-content:space-between;align-items:center}.cd h3 button{all:unset;cursor:pointer;font-size:14px;font-weight:700;padding:4px 10px;border:2px solid #fff}
.cd dl{padding:8px 20px 20px}.cd dl div{display:grid;grid-template-columns:1fr auto;gap:4px 14px;align-items:center;padding:14px 0;border-bottom:2px solid var(--slab)}.cd dl div:last-child{border:0}.cd dt{grid-column:1/-1;font-size:14px;font-weight:700;color:#5d626b}.cd dd{font-size:21px;font-weight:800}.cd dd a{text-decoration:none}.cd .btn{padding:7px 12px;font-size:14px;box-shadow:0 3px 0 var(--ink)}
@media(max-width:1180px){.hero h1{font-size:76px}}
@media(max-width:820px){.hero,.end,.ctb{grid-template-columns:1fr}.brag{grid-template-columns:1fr 1fr}.tl li{grid-template-columns:0 34px 1fr}.tl .when{display:none}.ctb>div{border-right:0;border-bottom:2px solid var(--ink)}.top span,.top .g{display:none}}
'''
SEC_D = [('projects', '프로젝트'), ('skills', '주요 역량'), ('career', '경력과 교육'), ('play', '플레이 스토리'), ('films', '영화와 시리즈'), ('books', '책'), ('goal', '목표와 연락')]
TL = [CAREER[1], CAREER[0], CAREER[2], CAREER[3]]
BRAG = [('3<i>회 모두 팀장</i>', '팀 프로젝트 세 번을 전부 팀장으로 이끌고 디벨로켓 공로상 수상', 'career', '이력 보기'),
        ('3 → 11<i>명</i>', '다시 하고 싶다는 응답. 첫 테스트 11명 중 3명에서 마지막 테스트 12명 중 11명으로', 'skills', '근거 보기'),
        ('1,800<i>명</i>', '학생회장으로 2박 3일 신입생 행사를 기획하고 총괄, 총장 공로상 수상', 'career', '이력 보기'),
        ('5,461<i>시간</i>', 'Steam 게임 501개. NES부터 PS5까지 플레이한 기록', 'play', '플레이 스토리 보기')]
PCOL = ['var(--cc)', 'var(--pb)', 'var(--gl)']
_dl = '<svg viewBox="0 0 14 14"><path d="M7 1v8M3 6l4 4 4-4M1 13h12" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
def _d():
    PDF_L, PDF_P = A + 'pdf/joo-hyungrak-portfolio-landscape.pdf', A + 'pdf/joo-hyungrak-portfolio-portrait.pdf'
    b = '<header class="top"><b>%s</b><span>게임 기획자 포트폴리오</span><i></i><a class="btn g" href="%s" download>%s PDF 가로</a><a class="btn g" href="%s" download>%s PDF 세로</a><button class="btn k" data-contact>연락하기</button></header>' % (NAME, PDF_L, _dl, PDF_P, _dl)
    b += '<nav class="map" aria-label="구역 이동"><p>미니맵<span>누르면 이동</span></p><ol>%s</ol></nav>' % ''.join('<li><button type="button" data-go="%s">%s</button></li>' % s for s in SEC_D)
    p0 = PR[0]
    b += '<main><div class="hero"><div><div class="me"><img src="../../assets/joo-portrait.webp" alt="주형락"><p class="role">%s</p></div><h1>%s</h1><p class="one">%s</p><div class="acts"><button class="btn" data-go="projects">프로젝트 보기</button><button class="btn" data-contact>연락하기</button></div></div>' % (ROLE, NAME, e(ONE))
    b += '<div class="blk view"><div class="bar"><b>커튼콜</b>직접 원안을 내고 팀장으로 만든 협동 서커스 탈출 게임<i></i></div><button type="button" class="scr" data-v="%s%s" aria-label="커튼콜 플레이 영상 보기"><video autoplay muted loop playsinline preload="metadata" poster="%s%s" src="%s%s"></video><span class="btn k pl">%s 소리 켜고 처음부터 보기</span></button></div></div>' % (A, p0['v'], A, p0['img'], A, p0['v'], _play)
    b += '<div class="brag">%s</div>' % ''.join('<button type="button" data-go="%s"><b>%s</b><span>%s</span><em>%s<i>↓</i></em></button>' % (g, n, e(t), l) for n, t, g, l in BRAG)
    pj = ''
    for k, p in enumerate(PR):
        shot = ('<button type="button" class="shot" data-v="%s%s" aria-label="%s 플레이 영상 보기"><img src="%s%s" alt="" loading="lazy"><span class="btn k">%s 플레이 영상 보기</span></button>' % (A, p['v'], e(p['t']), A, p['img'], _play)) if p['v'] else '<div class="shot"><img src="%s%s" alt="" loading="lazy"></div>' % (A, p['img'])
        extra = '<a class="btn" href="https://youtu.be/BcirzU4BLig" target="_blank" rel="noopener">유튜브에서 보기</a>' if p['t'].startswith('DOLL') else ''
        pj += '<article class="blk pj" style="--c:%s"><div class="hd">%s<div class="info"><h3>%s</h3><p class="sub">%s</p><p class="d">%s</p><dl>%s</dl><div class="acts"><a class="btn" href="%s%s">%s</a>%s</div></div></div><div class="duty">%s</div></article>' % (PCOL[k], shot, e(p['t']), e(p['s']), e(p['d']), ''.join('<dt>%s</dt><dd>%s</dd>' % m for m in p['meta']), A, p['link'], p['ll'], extra, ''.join('<div><h4>%s</h4>%s</div>' % (h, ul(li)) for h, li in p['duty']))
    pj += '<h3 class="h3">분석서</h3><article class="blk ax"><div class="shot"><img src="%s%s" alt="" loading="lazy"></div><div class="info"><h3>%s<small>%s</small></h3><p class="d">%s</p><dl>%s</dl><a class="btn" href="%s%s">분석서 읽기</a></div></article>' % (A, AXE['img'], AXE['t'], AXE['s'], AXE['d'], ''.join('<dt>%s</dt><dd>%s</dd>' % (k, ul(v) if len(v) > 1 else e(v[0])) for k, v in AXE['rows']), A, AXE['link'])
    b += '<section id="projects"><h2>프로젝트</h2><div class="dim"></div>%s</section>' % pj
    b += '<section id="skills"><h2>주요 역량</h2><div class="dim"></div>%s</section>' % ''.join('<article class="blk sk"><div class="tx"><h3>%s</h3><p class="ln">%s</p>%s</div><figure><div class="im%s">%s</div><figcaption>%s</figcaption></figure></article>' % (n, e(l), ul(bl), ' one' if len(im) == 1 else '', ''.join('<img src="%s%s" alt="" loading="lazy">' % (A, i) for i in im), e(cp)) for n, l, bl, im, cp in SK)
    tl = ''.join('<li><p class="when">%s<small>%s</small></p><div class="nd"><i></i></div><div class="blk"><h3>%s<small>%s</small></h3>%s%s</div></li>' % (t.replace(' — ', ' – ') or '2026.02 졸업', k, e(o), e(r.replace(', 2026.02 졸업', '')), ul(li), ('<a class="btn" href="%s%s">%s 보기</a>' % (A, l[1], l[0])) if l else '') for k, o, r, t, li, l in TL)
    b += '<section id="career"><h2>경력, 경험, 교육</h2><div class="dim"></div><ol class="tl">%s</ol><h3 class="h3">활용 가능한 도구</h3><div class="blk tools">%s</div></section>' % (tl, ''.join('<div><h4>%s</h4><ul>%s</ul></div>' % (c, ''.join('<li><img src="%sassets/skills/%s" alt="">%s</li>' % (A, f, n) for n, f in it)) for c, it in TOOLS))
    b += '<section id="play"><h2>플레이 스토리</h2><div class="dim"></div><div class="stats"><div class="blk"><small>Steam 누적 플레이 시간</small><b>약 5,461<i>시간</i></b></div><div class="blk"><small>Steam 라이브러리 게임</small><b>501<i>개</i></b></div><div class="blk"><small>PlayStation (PS2, PS4, PS5)</small><b>50<i>개 이상</i></b></div><div class="blk"><small>닌텐도와 고전 콘솔 게임</small><b>40<i>개 이상</i></b></div></div><div class="blk story"><h3><small>게임은 저에게</small>%s</h3><p>%s</p></div><h3 class="h3">기획의 밑거름이 된 게임</h3>%s</section>' % (PLAY_H, e(PLAY_T), _shelf(P_GAMES, '표지를 눌러 보세요. 그 게임에서 배운 것이 아래에 펼쳐집니다.'))
    b += '<section id="films"><h2>감상한 영화와 시리즈</h2><div class="dim"></div><div class="blk rec"><div><h3><small>영화와 시리즈는 저에게</small>이야기 공부</h3><p>%s</p></div><div class="nums"><div><small>영화</small><b>814<i>편</i></b></div><div><small>시리즈</small><b>93<i>편</i></b><a href="https://pedia.watcha.com/ko/users/6NW5QGZQwq1Yo" target="_blank" rel="noopener">왓챠피디아에서 보기</a></div></div></div><h3 class="h3">이야기와 상상력을 키운 영화와 시리즈</h3>%s</section>' % (e(FILM_T), _shelf(P_FILMS, '포스터를 눌러 보세요. 글이 아래에 펼쳐집니다.'))
    b += '<section id="books"><h2>읽은 책</h2><div class="dim"></div><div class="blk rec"><div><h3><small>책은 저에게</small>나와 대화하는 시간</h3><p>%s</p></div></div><h3 class="h3">기획에 영향을 준 책</h3>%s</section>' % (e(BOOK_T), _shelf(P_BOOKS, '표지를 눌러 보세요. 글이 아래에 펼쳐집니다.'))
    b += '<section id="goal"><h2>앞으로의 목표</h2><div class="dim"></div><div class="end"><div class="goal"><p>%s</p></div>%s</div><p class="sub">그 무대에 먼저 선 게임들, 더 게임 어워드 ‘올해의 게임’ 수상작</p><ul class="goty">%s</ul>' % (GOAL, _iso(), ''.join('<li><img src="%sassets/play-records/%s.webp" alt="" loading="lazy"><small>%s 올해의 게임</small><b>%s</b></li>' % (A, c, y, n) for y, n, c in GOTY))
    b += '<div class="blk ctb" id="contact"><div><small>전화</small><a href="tel:%s">%s</a></div><div><small>이메일</small><a href="mailto:%s">%s</a></div><div class="pd"><a class="btn" href="%s" download>%s PDF 가로</a><a class="btn" href="%s" download>%s PDF 세로</a></div></div></section></main>' % (tel.replace('-', ''), tel, mail, mail, PDF_L, _dl, PDF_P, _dl)
    b += '<dialog class="cd"><h3>연락하기<button type="button" data-cx>닫기</button></h3><dl><div><dt>전화</dt><dd><a href="tel:%s">%s</a></dd><button type="button" class="btn" data-copy="%s">복사</button></div><div><dt>이메일</dt><dd><a href="mailto:%s">%s</a></dd><button type="button" class="btn" data-copy="%s">복사</button></div></dl></dialog>' % (tel.replace('-', ''), tel, tel, mail, mail, mail)
    b += '<script>(()=>{const c=document.querySelector(".cd");document.querySelectorAll("[data-contact]").forEach(x=>x.addEventListener("click",()=>c.showModal()));c.querySelector("[data-cx]").onclick=()=>c.close();c.addEventListener("click",e=>{if(e.target===c)c.close()});c.querySelectorAll("[data-copy]").forEach(x=>x.onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(x.dataset.copy);x.textContent="복사됨"})})()</script>'
    write('home', _live(page('주형락, 게임 기획자 포트폴리오', '<style>%s</style>' % _css2, b)))
_d()
