# hero_tpl.js 의 /*PAINT*/ 자리에 char.js 의 영화 장면 그림(paint) 함수를 끼워 ../hero.js 를 만든다
import os, re
d = os.path.dirname(os.path.abspath(__file__))
tpl = open(os.path.join(d, 'hero_tpl.js'), encoding='utf-8').read()
ch = open(os.path.join(d, '..', 'char.js'), encoding='utf-8').read().split('\n')
a = next(i for i, l in enumerate(ch) if l.lstrip().startswith('const paint = k =>'))
b = next(i for i in range(a, len(ch)) if 'return c; };' in ch[i])
out = tpl.replace('/*PAINT*/', '\n'.join(ch[a:b + 1]))
open(os.path.join(d, '..', 'hero.js'), 'w', encoding='utf-8').write(out)
print('hero.js', len(out))
