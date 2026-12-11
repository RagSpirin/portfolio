# 12/10 대조(concept-1208/content-diff-1210.md) B: 공개판(../index.html)에 있고 lab/home 에 빠졌던 내용을 글자 그대로 되살린다.
# z_home.py 가 write('home') 하기 직전에 exec 한다. _hm(만드는 중인 lab/home), _pub(공개판), _fixp(경로를 ../../ 로) 를 쓴다.
_P = _pub
def _one(pat, s=None, fl=_re.S):
    m = _re.search(pat, s if s is not None else _P, fl); assert m, pat; return m
def _ins_after(pat, add):
    global _hm
    m = _one(pat, _hm); _hm = _hm[:m.end()] + add + _hm[m.end():]
def _ins_before(pat, add):
    global _hm
    m = _one(pat, _hm); _hm = _hm[:m.start()] + add + _hm[m.start():]
_zm = lambda src, alt='', cls='': '<a class="zm%s" href="../../%s"><img src="../../%s" alt="%s" loading="lazy"></a>' % ((' ' + cls) if cls else '', src, src, alt)

# 1. 첫 화면 관심사 표시 일곱
_b = _one(r'<ul class="practice-links profile-badges"[^>]*>(.*?)</ul>').group(1)
# 첫 칩 "재미와 플레이어가 우선인 기획자"는 바로 위 역할 줄("재미가 먼저인 게임 기획자")과 같은 뜻이라 뺀다(12/12 점검 3번). 나머지 여섯은 단추처럼 안 보이게 more.css 에서 글자 목록으로.
_b, _n = _re.subn(r'\s*<li class="design-badge">.*?</li>', '', _b, flags=_re.S); assert _n == 1
_ins_after(r'<p class="one">.*?</p>', '<ul class="bdg" aria-label="관심사와 경험">%s</ul>' % _b)

# 2. 개인 이력: 링크 글, 공로상 상장
for _old, _new in (('QA 근무일지 보기', 'QA 근무일지<small>3개월간 성장의 기록</small>'), ('학생회장 활동 보기', '학생회장 활동<small>리더십 경험</small>')):
    assert _hm.count('>%s</a>' % _old) == 1, _old; _hm = _hm.replace('>%s</a>' % _old, '>%s</a>' % _new)
_aw = _one(r'<a class="award-zoom" href="([^"]+)"[^>]*><img src="[^"]+"[^>]*alt="([^"]+)"></a><figcaption>(.*?)</figcaption>')
_a = _hm.index('디벨로켓(구 경일게임아카데미)'); _b = _hm.index('</ul>', _a) + 5
_hm = _hm[:_b] + '<figure class="aw">%s<figcaption>%s</figcaption></figure>' % (_zm(_aw.group(1), _aw.group(2)), _aw.group(3)) + _hm[_b:]
# 최신순(팀장님 피드백 9 "시간 순(최신순)으로, 맨 밑에 군대"): 시작한 때가 가장 늦은 디벨로켓(2026.03~)을 펄어비스(2025.10~) 위로. 학력, 병역은 그대로 아래
_cr = _re.findall(r'<article class="cr">.*?</article>', _hm, flags=_re.S); assert len(_cr) == 4 and '펄어비스' in _cr[0] and '디벨로켓' in _cr[1], [c[:80] for c in _cr]
_hm = _hm.replace(_cr[0] + _cr[1], _cr[1] + _cr[0], 1); assert _hm.count(_cr[1] + _cr[0]) == 1

# 3. 주요 역량: 카드 앞면은 공개판의 한 줄 근거, 긴 문장은 펼친 근거 맨 위. 피드백 수용은 설문 원본과 플레이어가 남긴 말
_fr = _re.findall(r'<p class="skill-line" data-front="([^"]+)">', _P); assert len(_fr) == 5
_ln = _re.findall(r'(<article class="sk" [^>]*>.*?<h3>.*?</h3>)<p class="ln">(.*?)</p>', _hm, flags=_re.S); assert len(_ln) == 5
for (_h, _l), _f in zip(_ln, _fr): _hm = _hm.replace('%s<p class="ln">%s</p>' % (_h, _l), '%s<p class="ln">%s</p>' % (_h, _f), 1)
_k = 0
def _skp(m):
    global _k
    r = m.group(0) + '<p class="lg">%s</p>' % _ln[_k][1]; _k += 1; return r
_hm = _re.sub(r'<div class="skp"(?: hidden)?>', _skp, _hm); assert _k == 5
_sv = _one(r'<figure class="skill-figure skill-survey".*?</figure>').group(0)
_tags = _re.findall(r'<a class="skill-zoom" href="([^"]+)"><b class="skill-survey-tag">(.*?)</b><img src="([^"]+)"[^>]*alt="([^"]+)"></a>', _sv); assert len(_tags) == 2
_cap = _one(r'<figcaption>(.*?)</figcaption>', _sv).group(1); _q = _one(r'<p class="skill-survey-q">(.*?)</p>', _sv).group(1)
_notes = _re.findall(r'<span class="skill-survey-num">(.*?)</span><q>(.*?)</q>', _sv); assert len(_notes) == 2
_fig = ('<figure class="ev sv"><div class="svp">' + ''.join('<a class="zm" href="../../%s"><b>%s</b><img src="../../%s" alt="%s" loading="lazy"></a>' % (h, t, i, a) for h, t, i, a in _tags)
        + '</div><figcaption>%s</figcaption><p class="svq">%s</p><div class="svn">%s</div></figure>' % (_cap, _q, ''.join('<div><span>%s</span><q>%s</q></div>' % n for n in _notes)))
_m = _one(r'<figure class="ev n2"><span class="shot bld"><img src="../../assets/first-test-next-step.png".*?</figure>', _hm)
_hm = _hm[:_m.start()] + _fig + _hm[_m.end():]

# 4. 플레이 스토리와 영화와 책: 머리말, 직접 캡처, 프로필 링크, 기기 그림
_heads = _re.findall(r'<h4><span class="medium-name">(.*?)</span> (.*?)</h4>', _P); assert len(_heads) == 3
_a = _hm.index('<section class="sec" id="play">'); _b = _hm.index('<p class="lead">', _a)
_hm = _hm[:_b] + '<h4 class="mh"><span>%s</span> %s</h4>' % _heads[0] + _hm[_b:]
_a = _hm.index('<section class="sec" id="media">'); _b = _hm.index('<p class="lead">', _a)
_hm = _hm[:_b] + '<h4 class="mh"><span>%s</span> %s</h4>' % _heads[1] + _hm[_b:]
_ins_before(r'<p class="lead l2">', '<h4 class="mh"><span>%s</span> %s</h4>' % _heads[2])
_ch = _one(r'<figure class="steam-scene">\s*<img src="([^"]+)" alt="([^"]+)"[^>]*>\s*<figcaption>(.*?)</figcaption>')
_sp = _one(r'<a class="steam-profile" href="([^"]+)"[^>]*>(.*?) <span')
_wa = _one(r'<button type="button" class="cinema-capture"[^>]*>\s*<img src="([^"]+)"[^>]*alt="([^"]+)">')
_wp = _one(r'<a class="cinema-profile" href="([^"]+)"[^>]*>(.*?) <span')
_ins_before(r'<ul class="rec">', '<figure class="cap">%s<figcaption>%s</figcaption></figure>' % (_zm(_ch.group(1), _ch.group(2)), _ch.group(3)))
_hm = _hm.replace('<span>라이브러리 게임 ', '<a class="pf" href="%s" target="_blank" rel="noopener">%s ↗</a><span>라이브러리 게임 ' % (_sp.group(1), _sp.group(2)), 1)
_dv = _re.findall(r'<div class="device-art[^"]*">(.*?)</div>', _P, flags=_re.S); assert len(_dv) == 2
_dvi = [_re.findall(r'<img src="([^"]+)" alt="([^"]*)"', d) for d in _dv]
_lis = list(_re.finditer(r'<li><b>(PlayStation|닌텐도와 고전 콘솔 게임)</b>', _hm)); assert len(_lis) == 2
for _m, _imgs in reversed(list(zip(_lis, _dvi))):
    _hm = _hm[:_m.end()] + '<span class="dv">%s</span>' % ''.join('<img src="../../%s" alt="%s" loading="lazy">' % x for x in _imgs) + _hm[_m.end():]
_ins_before(r'<ul class="rec r2">', '<figure class="cap wc">%s<figcaption><a class="pf" href="%s" target="_blank" rel="noopener">%s ↗</a></figcaption></figure>' % (_zm(_wa.group(1), _wa.group(2)), _wp.group(1), _wp.group(2)))

# 5. 표지 카드: 키워드, 공식 페이지, 이어진 역량과 커튼콜 근거 그림
for _li in _re.findall(r'<li class="pick[^"]*"[^>]*>.*?</li>', _P, flags=_re.S):
    _t = _re.search(r'<h5>(.*?)</h5>', _li)
    if not _t: continue
    _t = _t.group(1); _ha = '<h3>%s</h3>' % _t
    if _hm.count(_ha) != 1: continue
    _keys = _re.search(r'data-keys="([^"]+)"', _li); _url = _re.search(r'<a class="pick-top" href="(https?://[^"]+)"', _li)
    _to = _re.search(r'<p class="pick-to"><span>(.*?)</span><b><img src="([^"]+)"[^>]*>(.*?)</b></p>', _li); _case = _re.search(r'<p class="pick-case">(.*?)</p>', _li)
    _shot = _re.search(r'data-shot="([^"]+)" data-shot-alt="([^"]+)"', _li)
    _h3 = ('<h3><a href="%s" target="_blank" rel="noopener">%s<i aria-hidden="true">↗</i></a></h3>' % (_url.group(1), _t)) if _url else _ha
    _add = ('<p class="ky">%s</p>' % ''.join('<span>%s</span>' % k for k in _keys.group(1).split('|'))) if _keys else ''
    _hm = _hm.replace(_ha, _h3 + _add, 1)
    if _to:
        _a = _hm.index(_h3); _b = _hm.index('</p>', _hm.index('<p class="nt">', _a)) + 4
        _blk = '<div class="to"><p><span>%s</span><b><img src="../../%s" alt="">%s</b></p>%s%s</div>' % (_to.group(1), _to.group(2), _to.group(3), ('<p class="cs">%s</p>' % _case.group(1)) if _case else '', _zm(_shot.group(1), _shot.group(2), 'tsh') if _shot else '')
        _hm = _hm[:_b] + _blk + _hm[_b:]

# 6. 프로젝트: 커튼콜 최종 플레이테스트 영상 셋, 핀볼과 G'olem과 분석서는 공개판의 상세 그대로
_clips = _re.findall(r'<button type="button" aria-pressed="\w+" aria-controls="scene-gameplay" data-film="([^"]+)"(?: data-poster="([^"]+)")? data-caption="([^"]+)">(.*?)</button>', _P); assert len(_clips) == 3
_ft = _one(r'<span>(최종 플레이테스트)</span>').group(1)
_cl = '<div class="clips"><p class="kd">%s</p><div>%s</div></div>' % (_ft, ''.join('<button type="button" class="clip" data-v="../../curtaincall/assets/%s.mp4"><span class="shot bld"><img src="../../curtaincall/assets/%s.webp" alt="" loading="lazy"><i>%s</i></span><b>%s</b></button>' % (f, p or f, n, c) for f, p, c, n in _clips))
_a = '<a class="bt pri" href="../../curtaincall/index.html">자세히 보기</a>'; assert _hm.count(_a) == 1
_hm = _hm.replace(_a, _cl + _a)
def _art(pid):
    a = _P.index('id="%s"' % pid); a = _P.rfind('<article', 0, a); return _P[a:_P.index('</article>', a) + 10]
def _dl(s):
    return ''.join('<dt>%s</dt><dd>%s</dd>' % (t, d.strip()) for t, d in _re.findall(r'<div><dt>(.*?)</dt><dd[^>]*>(.*?)</dd></div>', s, flags=_re.S))
def _proj(pid, kind, link_txt):
    s = _art(pid); h = _one(r'<h3[^>]*>(.*?) <small class="project-subtitle">(.*?)</small></h3>', s); pitch = _one(r'<p class="project-pitch">(.*?)</p>', s).group(1)
    href = _one(r'<a class="spec-link" href="([^"]+)"', s).group(1)
    fig = _one(r'<figure class="[^"]*project-still[^"]*"><img src="([^"]+)"[^>]*alt="([^"]+)"[^>]*><figcaption class="scene-film-caption"><b>(.*?)</b><span>(.*?)</span></figcaption></figure>', s)
    spec = s[s.index('<dl>'):s.index('</dl>', s.index('<dl>')) + 5]
    work = _re.search(r'<section class="project-work".*?</section>', s, flags=_re.S)
    return ('<article class="ft pj2"><figure class="ph">%s<figcaption><b>%s</b><span>%s</span></figcaption></figure><div class="fx"><div><p class="kd">%s</p><h3>%s</h3><p class="ds">%s</p></div><dl>%s</dl></div>%s<a class="bt pri" href="../../%s">%s</a></article>'
            % (_zm(fig.group(1), fig.group(2), 'shot'), fig.group(3), fig.group(4), h.group(2), h.group(1), pitch, _fixp(_dl(spec)), _fixp(work.group(0)) if work else '', href, link_txt))
_an = _one(r'<article class="analysis-entry">.*?</article>').group(0)
_anh = _one(r'<h3>(.*?) <small class="project-subtitle">(.*?)</small></h3>', _an); _anq = _one(r'<p class="analysis-question">(.*?)</p>', _an).group(1)
_ani = _one(r'<img src="([^"]+)"[^>]*alt="([^"]+)">', _an); _anl = _one(r'<a class="analysis-link" href="([^"]+)">(.*?)</a>', _an)
_anart = ('<article class="ft pj2"><figure class="ph">%s</figure><div class="fx"><div><p class="kd">%s, %s</p><h3>%s</h3><p class="ds">%s</p></div><dl>%s</dl></div><a class="bt pri" href="../../%s">%s</a></article>'
          % (_zm(_ani.group(1), _ani.group(2), 'shot'), _one(r'<p class="analysis-kind">(.*?)</p>', _an).group(1), _anh.group(2), _anh.group(1), _anq, _dl(_an[_an.index('<dl>'):_an.index('</dl>') + 5]), _anl.group(1), _anl.group(2)))
_m = _one(r'<div class="cds">.*?</a></div>', _hm)
_hm = _hm[:_m.start()] + _proj('project-pinball', '', '핀볼 프로젝트 보기') + _proj('project-golem', '', '창업 프로젝트 보기') + _anart + _hm[_m.end():]

# 7. 끝: "앞으로의 목표" 제목(문장은 12/7 결정대로 한 줄, 확인 대기)
_g = _one(r'<h2[^>]*>(앞으로의 목표)</h2>').group(1)
_a = '<p class="lb">완성</p><p class="goal">'; assert _hm.count(_a) == 1
_hm = _hm.replace(_a, '<p class="lb">%s</p><p class="goal">' % _g)

# 8. 예전 lab/maker 콘셉트 문구("머릿속으로 들어가") 줄은 지금 방식과 맞지 않아 뺀다
_hm, _n = _re.subn(r'<p class="makes">.*?</p>', '', _hm); assert _n == 4
_hm = _hm.replace('<script src="home.js" defer></script>', '<script src="home.js" defer></script><script src="more.js" defer></script><script src="toc.js" defer></script>', 1)
_hm = _hm.replace('<link rel="stylesheet" href="home.css">', '<link rel="stylesheet" href="home.css"><link rel="stylesheet" href="more.css">', 1)

# 9. 주요 역량 그림: 공개판은 skill-deck.js 가 카드 앞면 그림(ART)과 사례 번호별 근거 그림(PROOF)으로 바꿔 보여 준다. 같은 그림을 쓴다.
_sd = open(os.path.join(ROOT, '..', 'skill-deck.js'), encoding='utf-8').read()
_SID = ['skill-level', 'skill-rule', 'skill-listen', 'skill-lead', 'skill-reference']
_artb = _sd[_sd.index('const ART = {'):_sd.index('};', _sd.index('const ART = {'))]
_proofb = _sd[_sd.index('const PROOF = {'):_sd.index('  };', _sd.index('const PROOF = {'))]
_kv = lambda s, k: (lambda m: m.group(1) if m else None)(_re.search(r"\b%s: '([^']*)'" % k, s))
_kn = lambda s, k: (lambda m: m.group(1) if m else None)(_re.search(r"\b%s: ([\d.]+)" % k, s))
for _i, _id in enumerate(_SID):
    _ab = _re.search(r"'%s': (\{[^}]*\})" % _id, _artb).group(1); _src, _pos = _kv(_ab, 'src'), _kv(_ab, 'pos')
    _m = _one(r'(<article class="sk" [^>]*data-i="%d"><span class="tb">)<img src="[^"]+"' % _i, _hm)
    _hm = _hm[:_m.start()] + _m.group(1) + '<img src="../../%s"%s' % (_src, (' style="object-position:%s"' % _pos) if _pos else '') + _hm[_m.end():]
    _pm = _re.search(r"'%s': \[(.*?)\n    \]" % _id, _proofb, flags=_re.S)
    if not _pm: continue
    _ps = _re.findall(r'\{[^}]*\}', _pm.group(1))
    _cells = ''
    for _p in _ps:
        _src, _pos, _zoom, _cap, _n = _kv(_p, 'src'), _kv(_p, 'pos'), _kn(_p, 'zoom'), _kv(_p, 'cap'), _kv(_p, 'n')
        _w, _h = _kn(_p, 'w'), _kn(_p, 'h'); _doc = 'doc: true' in _p
        _st = []
        if _pos: _st += ['object-position:%s' % _pos, 'transform-origin:%s' % _pos]
        if _zoom: _st.append('transform:scale(%s)' % _zoom)
        _cells += '<figure class="prf%s"><a class="zm" href="../../%s"><span class="nb">%s</span><img src="../../%s" alt="%s" loading="lazy"%s></a><figcaption>%s</figcaption></figure>' % (
            ' doc' if _doc else '', _src, _n, _src, _cap, (' style="%s"' % ';'.join(_st)) if _st else '', _cap)
    # 이 역량 근거 칸의 그림 묶음을 바꾼다
    _a = [m.start() for m in _re.finditer(r'<div class="skp"', _hm)][_i]; _b = _hm.index('</div>', _hm.index('</figure>', _a))
    _seg = _hm[_a:_b]; _f = _re.search(r'<figure class="ev[^"]*">.*?</figure>', _seg, flags=_re.S); assert _f, _id
    _seg = _seg[:_f.start()] + '<div class="ev pr n%d">%s</div>' % (len(_ps), _cells) + _seg[_f.end():]
    _hm = _hm[:_a] + _seg + _hm[_b:]

# 10. 하위 페이지 링크를 lab 시안(lab/cc, lab/sub/*)으로. 공개판으로 나가지 않게.
for _a, _b in [('../../curtaincall/index.html', '../cc/index.html'), ('../../pinball/index.html', '../sub/pinball/index.html'),
               ('../../golem/index.html', '../sub/golem/index.html'), ('../../student-council/index.html', '../sub/council/index.html'),
               ('../../qa-journal/index.html', '../sub/qa/index.html'), ('../../analysis/leviathan-axe/index.html', '../sub/axe/index.html')]:
    assert 'href="%s' % _a in _hm, _a
    _hm = _hm.replace('href="%s' % _a, 'href="%s' % _b)

# 11. 밝은 테마(형락 님 12/10 "어두워서 잘 안 읽힌다, 전체적으로 밝은 테마로"): 기본은 밝게, 주소 끝 ?theme=dark 면 예전 어두운 판(고른 것은 브라우저에 기억)
_TH = "<script>(function(){var q=new URLSearchParams(location.search).get('theme'),k='pfTheme';try{if(q)localStorage.setItem(k,q);q=q||localStorage.getItem(k)}catch(e){}if(q!=='dark')document.documentElement.classList.add('lt')})()</script>"
_hm = _hm.replace('<link rel="stylesheet" href="../maker/base.css">', _TH + '<link rel="stylesheet" href="../maker/base.css">', 1)
_hm = _hm.replace('<link rel="stylesheet" href="more.css">', '<link rel="stylesheet" href="more.css"><link rel="stylesheet" href="light.css"><link rel="stylesheet" href="tone.css"><link rel="stylesheet" href="toc.css"><link rel="stylesheet" href="hero.css"><script>(function(){var t=new URLSearchParams(location.search).get(\'tone\');if(t==null)t=\'glass\';if(t&&/^(amb|dusk|desk|plum|sheet|halo|night|glass|frost)$/.test(t)){document.documentElement.dataset.tone=t;if(t===\'night\'||t===\'glass\')document.documentElement.classList.remove(\'lt\')}})()</script>', 1)

# 12. 위 막대 단추(12/11 점검, 형락 님 카드 선택 "위 막대에 영상 단추"): 맨 오른쪽에 "플레이 영상"(대표 프로젝트 영상 창을 바로 연다)과 "연락하기"(전화, 이메일 작은 창).
# 구역 순서와 끝에서 커튼콜이 드러나는 흐름은 그대로 둔다. 연락처는 맨 끝 연락 단추와 같은 두 가지만(연락 가능한 때는 받은 정보가 없어 안 씀).
_a = '세로</a></p></header>'; assert _hm.count(_a) == 1
_TB = ('<div class="tbx"><button type="button" class="tbv" data-v="../../curtaincall/assets/curtaincall-play.mp4" title="대표 프로젝트 플레이 영상" aria-label="대표 프로젝트 플레이 영상">'
       '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.6v8.8L10.4 6z"/></svg>플레이 영상</button>'
       '<div class="tbc"><button type="button" class="tbk" aria-expanded="false" aria-controls="ctp">연락하기</button>'
       '<div class="ctp" id="ctp" hidden><a href="tel:01022964283"><b>전화</b><span>010-2296-4283</span></a>'
       '<div class="cte"><a href="mailto:robot1227@naver.com"><b>이메일</b><span>robot1227@naver.com</span></a>'
       '<button type="button" class="cpy" data-copy="robot1227@naver.com">복사</button></div></div></div></div>')
_hm = _hm.replace(_a, '세로</a></p>' + _TB + '</header>')
# 단추 모양과 연락하기 동작은 하위 페이지와 같이 쓰는 topbar.css, topbar.js 에 둔다
_a = '<link rel="stylesheet" href="more.css">'; assert _hm.count(_a) == 1
_hm = _hm.replace(_a, _a + '<link rel="stylesheet" href="topbar.css">')
_a = '<script src="more.js" defer></script>'; assert _hm.count(_a) == 1
_hm = _hm.replace(_a, _a + '<script src="topbar.js" defer></script>')

# 13. 글자 크기 표(12/12 점검 3번): 화면에 쓰인 크기 27가지를 13가지로 맞추고 가장 작은 글자를 13px 로 올린다. 다른 css 뒤에 읽어 덮는다.
_a = '<link rel="stylesheet" href="hero.css">'; assert _hm.count(_a) == 1
_hm = _hm.replace(_a, _a + '<link rel="stylesheet" href="type.css">')
