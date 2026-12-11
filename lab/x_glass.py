# 하위 페이지 새 판(12/12, 형락 님 "하위 페이지도 싹다 수정해"): x_cc.py, x_sub.py 가 같이 쓰는 부분.
# 홈(lab/home)과 같은 남색 빛 바탕(aura.js), 가운데 유리 판(sub/glass.css), 위 막대(이름, 이력서로 돌아가기, 연락하기: home/topbar.css, topbar.js).
# 기본이 새 판(data-tone=glass). 주소 끝 ?tone=sheet 면 예전 흰 판, ?tone=base 면 예전 판(밝게, ?theme=dark 면 어둡게).
import re

IMAP = ('<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js",'
        '"three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}</script>')
THEME = ("<script>(function(){var P=new URLSearchParams(location.search),q=P.get('theme'),k='pfTheme',t=P.get('tone'),r=document.documentElement;"
         "try{if(q)localStorage.setItem(k,q);q=q||localStorage.getItem(k)}catch(e){}"
         "if(t==='sheet'||t==='base'){if(q!=='dark')r.classList.add('lt');if(t==='sheet')r.dataset.tone='sheet'}else r.dataset.tone='glass'})()</script>")
# 연락처는 홈 위 막대와 같은 두 가지(전화, 이메일). 하위 페이지에는 영상 단추를 두지 않는다(그 페이지 안에 영상이 있다)
CONTACT = ('<div class="tbx"><div class="tbc"><button type="button" class="tbk" aria-expanded="false" aria-controls="ctp">연락하기</button>'
           '<div class="ctp" id="ctp" hidden><a href="tel:01022964283"><b>전화</b><span>010-2296-4283</span></a>'
           '<div class="cte"><a href="mailto:robot1227@naver.com"><b>이메일</b><span>robot1227@naver.com</span></a>'
           '<button type="button" class="cpy" data-copy="robot1227@naver.com">복사</button></div></div></div></div>')


def head(lab, css):
    """</head> 앞에 넣을 것. lab 은 <base> 기준 lab 폴더 경로, css 는 원래 넣던 css 이름 목록(lab 기준)."""
    links = ''.join('<link rel="stylesheet" href="%s%s">' % (lab, c) for c in css + ['home/topbar.css', 'sub/glass.css'])
    return IMAP + THEME + links


def top(s):
    """위 막대(맨 위 .resume-navigation 하나만): 왼쪽 이름, 이력서로 돌아가기, 오른쪽 연락하기."""
    m = re.search(r'(<header class="resume-navigation"><div class="resume-navigation-inner">)(<a class="resume-back"[^>]*>.*?</a>)(</div></header>)', s, re.S)
    assert m, 'resume-navigation'
    return s[:m.start()] + m.group(1) + '<span class="me">주형락</span>' + m.group(2) + CONTACT + m.group(3) + s[m.end():]


def tail(lab):
    """</body> 앞에 넣을 스크립트(빛 바탕, 연락하기)."""
    return '<script src="%shome/aura.js" defer></script><script src="%shome/topbar.js" defer></script>' % (lab, lab)
