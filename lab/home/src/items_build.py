# lab/home 왼쪽 아이템 넷(패드, 배지, 게임 팩, 필름과 책)을 Blender(bpy)로 만든다. 캐릭터와 같은 무광 찰흙 장난감 결.
# 부품마다 빈 객체 p0, p1, ... 아래에 메시를 둔다(item.js 가 이 이름으로 부품을 찾아 끼운다).
# 쓰는 법: python3 items_build.py 출력폴더 [미리보기폴더]
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import bkit
from bkit import *
bkit.setout(sys.argv[1] if len(sys.argv) > 1 else '../items', sys.argv[2] if len(sys.argv) > 2 else '')
# 색
GREY, GREY2, WHITE, DARK = 0x3a3f52, 0x2a2e3c, 0xf1f1ee, 0x17191f

# 주요 역량: 패드
reset(); PARTS.clear()
SH, SH2, WH, DK = mat('shell', GREY, .5), mat('shell2', GREY2, .55), mat('white', WHITE, .5), mat('dark', DARK, .5)
LB = mat('light', 0xffffff, .3, 0, 2)
part([fuse([slab(4.2, 2.1, .9, .7, .16, (0, .2, 0), SH), capsule(.74, 1.5, (-1.86, -.55, 0), SH, -.28), capsule(.74, 1.5, (1.86, -.55, 0), SH, .28)], SH, .035, 8),
      slab(1.5, .5, .2, .5, .08, (-1.5, 1.32, -.12), SH2), slab(1.5, .5, .2, .5, .08, (1.5, 1.32, -.12), SH2)])
part([cylz(.62, .1, (-1.6, .5, .5), SH2), slab(.9, .3, .07, .2, .04, (-1.6, .5, .62), WH), slab(.3, .9, .07, .2, .04, (-1.6, .5, .62), WH)])
BC = [0xff6a3d, 0x34d28c, 0x4fa8ff, 0xffd34f]; BP = [(0, .34), (.34, 0), (0, -.34), (-.34, 0)]
part([cylz(.66, .1, (1.6, .5, .5), SH2)] + [sph(.17, (1.6 + p[0], .5 + p[1], .62), mat('b%d' % i, BC[i], .4, 0, .15), (1, 1, .7)) for i, p in enumerate(BP)])
st = []
for x in (-.72, .72): st += [cone_z(.46, .4, .12, (x, -.5, .5), SH2), cone_z(.16, .14, .3, (x, -.5, .66), DK), sph(.3, (x, -.5, .86), DK, (1, 1, .5))]
part(st)
part([slab(1.3, .2, .09, .12, .03, (0, .92, .5), LB), capsule(.07, .22, (-.42, .42, .52), WH, math.pi / 2), capsule(.07, .22, (.42, .42, .52), WH, math.pi / 2)])
export('pad')

# 개인 이력: 배지
reset(); PARTS.clear()
GOLD = mat('gold', 0xe0aa3e, .3, .7); WH = mat('white', WHITE, .5)
tail = [(-.5, 1.1), (.5, 1.1), (.5, -1.1), (0, -.7), (-.5, -1.1)]
part([prism(tail, .12, (-.62, 1.55, -.22), mat('rib1', 0xff6a3d, .75), .32, .04), prism(tail, .12, (.62, 1.55, -.22), mat('rib2', 0x3a55c8, .75), -.32, .04), slab(1.9, .5, .12, .3, .06, (0, 2.45, -.1), GOLD)])
part([cylz(1.55, .32, (0, -.5, 0), GOLD, .1, 72), torus_z(1.55, .13, (0, -.5, .12), GOLD)])
part([cylz(1.2, .12, (0, -.5, .2), mat('navy', 0x1f2a4a, .6), .04, 64), torus_z(1.2, .05, (0, -.5, .27), WH)])
star = [(math.cos(math.pi / 2 + i * math.pi / 5) * (.36 if i % 2 else .82), math.sin(math.pi / 2 + i * math.pi / 5) * (.36 if i % 2 else .82)) for i in range(10)]
part([prism(star, .2, (0, -.52, .38), mat('star', 0xfff1d6, .4, 0, .6), 0, .06)])
export('badge')

# 플레이 스토리: 게임 팩
reset(); PARTS.clear()
SH2, WH, DK = mat('shell2', GREY2, .55), mat('white', WHITE, .5), mat('dark', DARK, .5)
LB = mat('light', 0xffffff, .3, 0, 2); BODY = mat('pack', 0x8d93a6, .55); BL = mat('blue', 0x3a55c8, .55)
part([slab(3.5, 3.9, .32, .62, .12, (0, .1, 0), BODY), slab(2.5, .5, .1, .5, .06, (0, -2.05, 0), mat('pack2', 0x7b8194, .55))])
part([slab(2.5, .1, .04, .1, .02, (0, 1.72 - i * .22, .37), SH2) for i in range(3)])
part([slab(2.9, 2.3, .14, .08, .03, (0, -.1, .38), WH)])
part([slab(2.6, 1.0, .08, .06, .02, (0, .4, .44), mat('lab', 0xff7a3d, .5, 0, .2)), cylz(.36, .08, (-.82, -.68, .44), mat('grn', 0x34d28c, .5)),
      slab(1.4, .16, .06, .06, .01, (.45, -.52, .44), BL), slab(1.0, .16, .06, .06, .01, (.25, -.84, .44), BL)])
part([slab(2.3, .34, .03, .16, .01, (0, -2.34, 0), mat('pcb', 0x1f6b4a, .6))] + [box(.2, .3, .2, (-.9 + i * .36, -2.34, 0), mat('gold', 0xe0aa3e, .3, .7)) for i in range(6)])
part([capsule(.08, .5, (1.1, 1.72, .38), LB, math.pi / 2), cylz(.12, .1, (-1.35, 1.6, .36), DK)])
export('pack')

# 영화와 책: 필름 릴과 책
reset(); PARTS.clear()
STEEL = mat('steel', 0xb9bfcc, .35, .5); DK = mat('dark', DARK, .5); WH = mat('white', WHITE, .5)
ry = 1.55
part([cylz(1.5, .08, (0, ry, -.24), STEEL, .03, 72)])
part([cylz(1.08, .38, (0, ry, 0), DK, .06, 64)])
pl = cylz(1.5, .08, (0, ry, .24), STEEL, 0, 72)
for i in range(5):
    a = math.pi / 2 + i * math.pi * 2 / 5
    h = cylz(.34, .5, (math.cos(a) * .9, ry + math.sin(a) * .9, .24), STEEL, 0, 40)
    bo = pl.modifiers.new('x', 'BOOLEAN'); bo.operation = 'DIFFERENCE'; bo.object = h
    bpy.ops.object.select_all(action='DESELECT'); pl.select_set(True); bpy.context.view_layer.objects.active = pl; bpy.ops.object.modifier_apply(modifier='x'); bpy.data.objects.remove(h, do_unlink=True)
bv = pl.modifiers.new('b', 'BEVEL'); bv.width = .025; bv.segments = 3; bpy.ops.object.modifier_apply(modifier='b'); bpy.ops.object.shade_smooth()
part([pl])
part([cylz(.3, .66, (0, ry, 0), mat('hub', 0xff9a3d, .45, 0, .3)), sph(.2, (0, ry, .36), WH, (1, 1, .4))])
a, cx, cy = -.62, 2.0, .95; ca, sa = math.cos(a), math.sin(a)
part([slab(2.5, .56, .04, .06, .01, (cx, cy, 0), DK, a)])
part([slab(.42, .34, .04, .04, .01, (cx + ca * (k - 1.5) * .58, cy + sa * (k - 1.5) * .58, .05), mat('frame', 0xffe9c4, .4, 0, .5), a) for k in range(4)])
BH = [2.1, 2.5, 1.9, 2.4, 2.2, 2.6, 2.0, 2.3]; BCc = [0x3a55c8, 0xff6a3d, 0xf1f1ee, 0x34d28c, 0x7c4dff, 0xffd34f, 0xe2506a, 0x2b9fd8]
for i, h in enumerate(BH):
    x, y = -1.96 + i * .56, -2.62 + h / 2; bd = DK if i in (2, 5) else WH
    part([slab(.5, h, .05, 1.1, .03, (x, y, 0), mat('bk%d' % i, BCc[i], .7)), box(.5, .16, .02, (x, y + h * .28, .59), bd, .008), box(.3, .07, .02, (x, y - h * .3, .59), bd, .008)])
export('media')
print('done')
