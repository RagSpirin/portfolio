# lab/sub: 핀볼, G'olem, 학생회장 활동, QA 근무일지, 분석서 하위 페이지 시안. lab/cc(x_cc.py)와 같은 방식.
# 공개 원본 index.html 의 글과 구성은 그대로 두고 <base> 로 원본 자원을 읽는다.
# 겉모습: lab/cc/cc.css(공용 어두운 테마) + lab/sub/sub.css(+ 페이지별 덧칠), 양옆: lab/sub/theme.js(왼쪽 페이지 아이템 조립, 오른쪽 캐릭터) 와 lab/home/bg.js(페이지별 물체와 색).
# 쓰는 법: python3 lab/x_sub.py
import os, re
H = os.path.dirname(os.path.abspath(__file__))
R = os.path.dirname(H)
IMAP = ('<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js",'
        '"three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}</script>')
# 키, 원본 폴더, 왼쪽 위 이름, 첫 화면 선택자, 배경에 띄울 그림, 가로 그림, 돌아갈 홈 구역
PAGES = [
    ('pinball', 'pinball', '핀볼', '.pin-cover', '.pin-gallery img, .pin-chapter img', '.pin-gallery, .pin-chapter', 'projects'),
    ('golem', 'golem', "G'olem", '.cover', '.chapter img', '.chapter', 'projects'),
    ('council', 'student-council', '학생회장 활동', '.summary', 'main img', 'main', 'career'),
    ('qa', 'qa-journal', 'QA 근무일지', '.intro', 'main img', 'main', 'career'),
    ('axe', 'analysis/leviathan-axe', '분석서', '.cover', 'main img', 'main', 'projects'),
]


def rel(a, b):
    return os.path.relpath(a, b).replace(os.sep, '/')


for key, sd, name, top, pics, wide, back in PAGES:
    src_dir = os.path.join(R, sd)
    out_dir = os.path.join(H, 'sub', key)
    s = open(os.path.join(src_dir, 'index.html'), encoding='utf-8').read()
    base = rel(src_dir, out_dir) + '/'
    lab = rel(H, src_dir) + '/'          # 원본 폴더 기준 lab 경로(<base> 때문에 이 기준으로 적는다)
    s = re.sub(r'<head>', '<head><base href="%s">' % base, s, count=1)
    # 밝은 바탕용 보정 스크립트는 뺀다(글자 색을 인라인으로 바꾸고 body 에 zoom 을 건다)
    s = re.sub(r'<script[^>]*claude-polish\.js[^>]*></script>', '', s)
    s = re.sub(r'<script[^>]*text-contrast\.js[^>]*></script>', '', s)
    s = s.replace('</head>', IMAP + "<script>(function(){var q=new URLSearchParams(location.search).get('theme'),k='pfTheme';try{if(q)localStorage.setItem(k,q);q=q||localStorage.getItem(k)}catch(e){}if(q!=='dark')document.documentElement.classList.add('lt');if(new URLSearchParams(location.search).get('tone')!=='base')document.documentElement.dataset.tone='sheet'})()</script>" + '<link rel="stylesheet" href="%scc/cc.css"><link rel="stylesheet" href="%ssub/sub.css"><link rel="stylesheet" href="%scc/light.css"></head>' % (lab, lab, lab), 1)
    s = re.sub(r'<body([^>]*)>', lambda m: '<body%s data-page="%s" data-kit="%s" data-top="%s" data-pics="%s" data-wide="%s">'
               '<canvas id="bg" aria-hidden="true"></canvas><canvas id="fg" aria-hidden="true"></canvas>'
               '<p class="chp" aria-hidden="true"><em>%s</em><b></b><span></span><i><u></u></i></p>'
               % (m.group(1), key, key, top, pics, wide, name), s, count=1)
    # 공개 홈으로 돌아가는 링크는 lab 홈으로
    s, n = re.subn(r'href="(?:\.\./)+index\.html#[a-z-]+"', 'href="%shome/index.html#%s"' % (lab, back), s)
    assert n >= 1, key
    s = s.replace('</body>', '<script type="module" src="%shome/bg.js"></script><script type="module" src="%ssub/theme.js"></script></body>' % (lab, lab), 1)
    os.makedirs(out_dir, exist_ok=True)
    open(os.path.join(out_dir, 'index.html'), 'w', encoding='utf-8').write(s)
    print('lab/sub/%s/index.html' % key, len(s), 'back', n)
