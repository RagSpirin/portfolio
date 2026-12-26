# lab/sub 하위 페이지마다 그 주제의 3D 아이템(왼쪽에서 장마다 조립)과 배경에 떠다니는 물체를 Blender(bpy)로 만든다.
# 홈(lab/home/src)과 같은 무광 찰흙 장난감 결. 아이템 부품은 빈 객체 p0, p1, ... 아래, 배경 물체는 b0, b1, ... 아래.
# 실제 회사 로고와 실제 게임의 캐릭터, 무기 모양은 쓰지 않는다(일반 물체).
# 쓰는 법: python3 kits_build.py [출력폴더=../kits] [미리보기폴더] [페이지들, 쉼표]
import sys, math, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'home', 'src'))
import bpy
import bkit
from bkit import *
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'kits')
PRE = sys.argv[2] if len(sys.argv) > 2 else ''
ONLY = set(sys.argv[3].split(',')) if len(sys.argv) > 3 and sys.argv[3] else None
bkit.setout(OUT, PRE)
TAU = math.pi * 2


def capsule(r, l, pos, m, rz=0):
    """가벼운 캡슐(원기둥 + 반구 둘, 리메시 없음). three CapsuleGeometry(r, l) 꼴, z축으로 rz"""
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=l, vertices=24, location=(0, 0, 0)); ps = [bpy.context.object]
    for s in (-1, 1): bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=r, location=(0, 0, s * l / 2)); ps.append(bpy.context.object)
    bpy.ops.object.select_all(action='DESELECT')
    for o in ps: o.select_set(True)
    bpy.context.view_layer.objects.active = ps[0]; bpy.ops.object.join(); o = bpy.context.object
    o.location = B(*pos); o.rotation_euler = (0, -rz, 0)
    return bkit.fin(o, m)


def sph(r, pos, m, sc=(1, 1, 1)):
    n = 28 if r > .3 else 18
    bpy.ops.mesh.primitive_uv_sphere_add(segments=n, ring_count=n // 2, radius=r, location=B(*pos)); o = bpy.context.object; o.scale = (sc[0], sc[2], sc[1])
    return bkit.fin(o, m)


def rot(o, rx=0, ry=0, rz=0):
    """three.js 축 기준으로 돌린다(x 오른쪽, y 위, z 앞). 자기 자리 중심"""
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    o.rotation_euler = (rx, -rz, ry); o.rotation_mode = 'XYZ'
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False); return o


def cyly(r, h, pos, m, bev=None, n=40, r2=None):
    """세로(y) 축 원기둥(r2 를 주면 위아래 반지름이 다른 원뿔대)"""
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=n, location=B(*pos))
    else: bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=h, vertices=n, location=B(*pos))
    return fin(bpy.context.object, m, min(bev if bev is not None else h * .25, h / 2 - .002, min(r, r2 or r) * .5 if (r2 or r) > .01 else .001), 4)


def cone_y(r, h, pos, m, n=40):
    bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=0, depth=h, vertices=n, location=B(*pos))
    return fin(bpy.context.object, m, 0)


def torus_y(R, r, pos, m):
    """누운 고리(xz 평면)"""
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=72, minor_segments=14, location=B(*pos))
    return fin(bpy.context.object, m)


def rb(w, h, d, pos, m, bev=.06):
    bpy.ops.mesh.primitive_cube_add(size=1, location=B(*pos)); o = bpy.context.object; o.scale = (w, d, h)
    return fin(o, m, min(bev, w / 2 - .003, h / 2 - .003, d / 2 - .003), 5)


def star_pts(R, r, n=5, a0=math.pi / 2):
    return [(math.cos(a0 + i * math.pi / n) * (R if i % 2 == 0 else r), math.sin(a0 + i * math.pi / n) * (R if i % 2 == 0 else r)) for i in range(2 * n)]


def tube(pts, r, m, n=48):
    """점들(three 좌표)을 지나는 굵은 줄"""
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts): sp.points[i].co = (*B(*p), 1)
    cu.bevel_depth = r; cu.bevel_resolution = 3; cu.use_fill_caps = True
    o = bpy.data.objects.new('t', cu); bkit.col.objects.link(o); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.convert(target='MESH'); return fin(bpy.context.object, m)


def arc(R, a0, a1, y, z, n=24, cx=0):
    return [(cx + math.cos(a0 + (a1 - a0) * i / n) * R, y + math.sin(a0 + (a1 - a0) * i / n) * R, z) for i in range(n + 1)]


KB = []


def kitb(objs):
    e = bpy.data.objects.new('b%d' % len(KB), None); bkit.col.objects.link(e)
    for o in objs: o.parent = e
    KB.append(e)


def begin():
    reset(); bkit.PARTS.clear(); KB.clear()


def done(name):
    pre = bkit.PRE; bkit.PRE = ''; export(name); bkit.PRE = pre
    print('kit', name, 'parts', len(bkit.PARTS), 'bg', len(KB))
    if not pre: return
    def hide(e, h):
        for c in e.children_recursive: c.hide_render = h
    for e in KB: hide(e, True)
    preview(name)
    for e in KB: hide(e, False)
    for e in bkit.PARTS: hide(e, True)
    for i, e in enumerate(KB): e.location = B((i % 4 - 1.5) * 2.0, 1.9 - (i // 4) * 1.9, 0)
    preview(name + '-bg')


C = lambda n, c, r=.55, mt=0, e=0: mat(n, c, r, mt, e)
WH, DK, GOLD, STEEL = 0xf1f1ee, 0x17191f, 0xe0aa3e, 0xb9bfcc


def want(k): return ONLY is None or k in ONLY


# ───────── 커튼콜: 서커스 천막 (장 아홉 = 부품 아홉)
if want('cc'):
    begin()
    RED, CRE, GD, NAVY, WOOD = C('red', 0xd8283a, .5), C('cream', 0xf4ead8, .55), C('gold', GOLD, .3, .7), C('navy', 0x1f2a4a, .6), C('wood', 0x8a5a36, .7)
    LT = C('light', 0xffe2a0, .3, 0, 3)
    # p0 담당 범위: 둥근 무대 바닥과 붉은 테
    part([cyly(2.5, .32, (0, -2.0, 0), NAVY, .06, 72), torus_y(2.5, .1, (0, -1.84, 0), RED), cyly(1.6, .04, (0, -1.83, 0), C('ring', 0xe9c98a, .5), .01, 64)])
    # p1 기획의 출발: 가운데 기둥과 꼭대기 공
    part([cyly(.11, 4.2, (0, .25, -.2), GD, .03, 24), sph(.22, (0, 2.45, -.2), GD)])
    # p2 게임 진행 구조: 줄무늬 천막 지붕(붉은 원뿔 + 크림 줄 여덟)
    roof = [cyly(2.35, 1.35, (0, 1.6, -.2), RED, .02, 64, .12)]
    for i in range(8):
        a = i / 8 * TAU; x, z = math.cos(a), math.sin(a)
        roof.append(tube([(x * 2.3, .96, -.2 + z * 2.3), (x * .2, 2.24, -.2 + z * .2)], .07, CRE))
    roof.append(torus_y(2.36, .07, (0, .93, -.2), GD))
    part(roof)
    # p3 공연에서 탈출까지: 양옆 커튼(접힌 주름)
    cur = []
    for s in (-1, 1):
        for k in range(5): cur.append(capsule(.13, 2.5, (s * (2.05 - k * .2), -.5, .95 - k * .05), RED))
        cur.append(cyly(.07, .5, (s * 1.62, -.62, 1.02), GD, .02, 16))
    part(cur)
    # p4 외줄타기: 기둥 둘 사이의 줄
    rope = [cyly(.06, 2.2, (-1.55, -.75, -.6), STEEL and C('steel', STEEL, .35, .5), .02, 16), cyly(.06, 2.2, (1.55, -.75, -.6), C('steel', STEEL, .35, .5), .02, 16)]
    rope.append(tube([(-1.55, .32, -.6), (0, .22, -.6), (1.55, .32, -.6)], .035, C('rope', 0xe9c98a, .7)))
    rope += [sph(.09, (-1.55, .38, -.6), GD), sph(.09, (1.55, .38, -.6), GD)]
    part(rope)
    # p5 인간 대포: 포신과 바퀴
    can = [rot(cylz(.26, 1.4, (.9, -1.35, .5), C('cannon', 0x3a55c8, .45, .3), .06), 0, .5, .55), rot(torus_z(.3, .06, (1.42, -.98, .78), GD), 0, .5, .55)]
    for s in (-1, 1): can.append(rot(cylz(.3, .1, (.62 + s * .0, -1.56, .5 + s * .3), WOOD, .03), 0, .5, 0))
    part(can)
    # p6 탈출로: 무대 뒤 출구 문과 초록 불
    part([slab(1.0, 1.5, .08, .12, .03, (0, -1.07, -1.6), C('door', 0x2a2e3c, .6)), slab(.8, 1.3, .3, .05, .01, (0, -1.12, -1.52), C('exit', 0x34d28c, .4, 0, 2.5)), slab(.5, .16, .04, .05, .01, (0, -.12, -1.52), C('exitsign', 0x7dffb2, .4, 0, 3))])
    # p7 팀장으로서 정한 개발 순서: 지붕 위 깃발 넷(네 명)
    fl = []
    FC = [0xffd34f, 0x4fd2ff, 0x34d28c, 0xff7a59]
    for i in range(4):
        a = i / 4 * TAU + .4; x, z = math.cos(a) * 1.35, -.2 + math.sin(a) * 1.35
        fl.append(cyly(.03, .8, (x, 1.75, z), GD, .01, 12)); fl.append(rot(prism([(0, .2), (.5, 0), (0, -.2)], .03, (x + .02, 2.0, z), C('flag%d' % i, FC[i], .5)), 0, -a, 0))
    part(fl)
    # p8 기획서 원문: 천막 테두리를 두른 전구 줄
    bl = [tube(arc(2.4, 0, TAU, 0, 0, 48), .02, C('wire', 0x2a2e3c, .6))]
    bl[0].location = B(0, .9, -.2); bl = [rot(bl[0], math.pi / 2, 0, 0)]
    for i in range(16):
        a = i / 16 * TAU; bl.append(sph(.075, (math.cos(a) * 2.4, .84, -.2 + math.sin(a) * 2.4), LT))
    part(bl)
    # 배경: 저글링 핀, 불 고리, 줄무늬 공, 단장 모자, 표, 별, 대포, 외바퀴, 조명, 깃발 줄, 북, 풍선
    kitb([cyly(.16, .9, (0, .2, 0), CRE, .05, 32, .09), sph(.26, (0, -.4, 0), CRE), cyly(.09, .12, (0, .7, 0), RED, .03, 24), torus_y(.2, .035, (0, -.05, 0), RED)])
    kitb([torus_z(.8, .09, (0, 0, 0), C('firering', 0x2a2e3c, .6))] + [rot(cone_y(.1, .32, (math.cos(i / 12 * TAU) * .8, math.sin(i / 12 * TAU) * .8 + .1, 0), C('flame', 0xff7a2a, .4, 0, 3)), 0, 0, 0) for i in range(12)])
    kitb([sph(.55, (0, 0, 0), C('ballr', 0xd8283a, .45)), rot(torus_z(.55, .07, (0, 0, 0), CRE), 0, 0, 0), rot(torus_z(.55, .07, (0, 0, 0), C('ballb', 0x3a55c8, .45)), 0, math.pi / 2, 0)])
    kitb([cyly(.42, .75, (0, .2, 0), C('hat', 0x1b1d26, .55), .03), cyly(.75, .06, (0, -.18, 0), C('hat', 0x1b1d26, .55), .02), cyly(.43, .14, (0, -.05, 0), RED, .02)])
    kitb([slab(1.3, .62, .05, .04, .01, (0, 0, 0), C('ticket', 0xffd34f, .55)), slab(.04, .5, .02, .05, 0, (.35, 0, .0), C('tickline', 0xd8283a, .5)), rot(prism(star_pts(.18, .08), .06, (-.2, 0, .04), RED), 0, 0, 0)])
    kitb([prism(star_pts(.7, .3), .22, (0, 0, 0), C('star', 0xffd34f, .4, .2, .3), 0, .05)])
    kitb([rot(cylz(.26, 1.3, (0, .1, 0), C('cannon', 0x3a55c8, .45, .3), .06), 0, 0, .4), cylz(.34, .1, (-.2, -.25, .3), WOOD, .03), cylz(.34, .1, (-.2, -.25, -.3), WOOD, .03)])
    kitb([torus_z(.6, .06, (0, 0, 0), C('tire', 0x23252e, .7))] + [rot(rb(.03, 1.15, .03, (0, 0, 0), GD), 0, 0, i * math.pi / 4) for i in range(4)] + [cylz(.1, .14, (0, 0, 0), GD)])
    kitb([rot(cylz(.35, .7, (0, 0, 0), C('spot', 0x2a2e3c, .5, .3), .04), 0, .3, 0), rot(cylz(.3, .05, (0, 0, .37), C('lens', 0xfff1c8, .3, 0, 3)), 0, .3, 0)])
    kitb([tube([(-1.2, .3, 0), (0, -.05, 0), (1.2, .3, 0)], .02, C('wire', 0x2a2e3c, .6))] + [rot(prism([(-.17, 0), (.17, 0), (0, -.42)], .03, (-.9 + i * .45, .14 - (.25 if 0 < i < 4 else .1) + (.1 if i in (0, 4) else 0), 0), C('pen%d' % (i % 3), [0xd8283a, 0xffd34f, 0x4fd2ff][i % 3], .55)), 0, 0, 0) for i in range(5)])
    kitb([cyly(.55, .5, (0, 0, 0), RED, .04), torus_y(.56, .05, (0, .25, 0), GD), torus_y(.56, .05, (0, -.25, 0), GD), cyly(.5, .02, (0, .26, 0), CRE, .005)])
    kitb([sph(.45, (0, .2, 0), C('balloon', 0xff5fa2, .35), (1, 1.18, 1)), cone_y(.08, .14, (0, -.36, 0), C('balloon', 0xff5fa2, .35)), tube([(0, -.42, 0), (.06, -.8, 0), (-.04, -1.2, 0)], .01, CRE)])
    done('cc')

# ───────── 핀볼: 세운 핀볼 판 (장 여섯)
if want('pinball'):
    begin()
    TEAL, PINK, WOOD, CRE = C('teal', 0x1f8f88, .5), C('pink', 0xff5fa2, .45), C('wood', 0x6b4a2f, .65), C('cream', 0xf4ead8, .5)
    GL = C('glass', 0xf6f6f2, .12, 0, .1)
    # p0 한 판의 흐름: 판과 테두리(위가 둥근)
    edge = [(-1.9, -2.6), (1.9, -2.6), (1.9, 1.5)] + [(math.cos(a) * 1.9, 1.5 + math.sin(a) * 1.1) for a in [i / 16 * math.pi for i in range(1, 16)]] + [(-1.9, 1.5)]
    part([prism(edge, .3, (0, 0, -.15), C('board', 0x173238, .6), 0, .04), tube([(x, y, .08) for x, y in edge] + [edge[0] + (.08,)], .09, WOOD)])
    # p1 단추에서 대포로, 보스로: 단추 범퍼 셋과 작은 대포
    bump = []
    for i, (x, y) in enumerate([(-.8, .9), (.8, .9), (0, .25)]):
        bump += [cylz(.36, .22, (x, y, .12), C('btn%d' % i, [0xff5fa2, 0xffd34f, 0x4fd2ff][i], .4), .06)] + [cylz(.05, .1, (x + dx, y + dy, .24), DK and C('dk', DK, .6), .01, 16) for dx, dy in ((-.1, -.1), (.1, -.1), (-.1, .1), (.1, .1))]
    bump += [rot(cylz(.14, .6, (1.3, -1.0, .2), C('cannon', 0x3a55c8, .45, .3), .04), 0, 0, -.7), cylz(.18, .1, (1.45, -1.25, .12), C('wood', 0x6b4a2f, .65), .03)]
    part(bump)
    # p2 공이 닿으면 깨어나는 수리부품: 톱니바퀴 둘과 용수철
    gears = []
    for (x, y, r, c) in ((-1.05, -.45, .34, 0xe0aa3e), (-.55, -.78, .22, 0xb9bfcc)):
        gears.append(cylz(r, .14, (x, y, .14), C('gear%d' % int(r * 100), c, .35, .6), .03))
        gears += [rot(rb(.1, r * 2.5, .12, (x, y, .14), C('gear%d' % int(r * 100), c, .35, .6), .02), 0, 0, k * math.pi / 4) for k in range(4)]
        gears.append(cylz(r * .3, .2, (x, y, .16), C('dk', DK, .6), .02))
    gears += [rot(torus_z(.12, .025, (.95, -.15 + k * .09, .16), C('steel', STEEL, .3, .7)), math.pi / 2, 0, 0) for k in range(6)]
    part(gears)
    # p3 첫 웨이브에서도 완성할 수 있도록: 플리퍼 둘
    fl = []
    for s in (-1, 1):
        fl.append(rot(prism([(0, .13), (1.0, .05), (1.0, -.05), (0, -.13)], .16, (s * .95, -1.9, .14), PINK, 0, .05), 0, math.pi if s > 0 else 0, -.35 * s if s < 0 else .35))
        fl.append(cylz(.14, .2, (s * .95, -1.9, .18), C('dk', DK, .6), .04))
    part(fl)
    # p4 프로토타입에서 웹 제출까지: 위쪽 점수판
    part([slab(2.6, .9, .14, .3, .04, (0, 3.05, -.2), C('box', 0x2a2e3c, .55)), slab(2.2, .55, .08, .04, .01, (0, 3.05, -.02), C('screen', 0x4fd2ff, .3, 0, 2.2)), cyly(.08, .5, (-1.0, 2.45, -.2), C('steel', STEEL, .3, .7), .02, 16), cyly(.08, .5, (1.0, 2.45, -.2), C('steel', STEEL, .3, .7), .02, 16)])
    # p5 플레이 자료: 인형 유리눈 공
    part([sph(.26, (.25, -1.2, .4), GL), cylz(.14, .04, (.25, -1.2, .64), C('iris', 0x2fd4c4, .3, 0, .4), .01, 32), cylz(.07, .05, (.25, -1.2, .66), C('dk', DK, .6), .01, 24)])
    # 배경: 유리눈, 단추, 용수철, 톱니, 플리퍼, 범퍼, 실패, 장난감 블록, 쇠공, 곰 머리, 별, 바늘꽂이
    kitb([sph(.5, (0, 0, 0), GL), cylz(.27, .06, (0, 0, .48), C('iris', 0x2fd4c4, .3, 0, .4), .01, 32), cylz(.13, .07, (0, 0, .5), C('dk', DK, .6), .01, 24)])
    kitb([cylz(.6, .16, (0, 0, 0), C('btn0', 0xff5fa2, .4), .06), torus_z(.48, .04, (0, 0, .08), C('btn0', 0xff5fa2, .4))] + [cylz(.07, .2, (x, y, 0), C('dk', DK, .6), .01, 16) for x, y in ((-.14, -.14), (.14, -.14), (-.14, .14), (.14, .14))])
    kitb([rot(torus_z(.3, .04, (0, -.5 + k * .12, 0), C('steel', STEEL, .3, .7)), math.pi / 2, 0, 0) for k in range(9)])
    kitb([cylz(.5, .16, (0, 0, 0), C('gear50', 0xe0aa3e, .35, .6), .03)] + [rot(rb(.14, 1.3, .16, (0, 0, 0), C('gear50', 0xe0aa3e, .35, .6), .02), 0, 0, k * math.pi / 5) for k in range(5)] + [cylz(.16, .22, (0, 0, 0), C('dk', DK, .6), .02)])
    kitb([prism([(0, .18), (1.3, .06), (1.3, -.06), (0, -.18)], .2, (0, 0, 0), PINK, 0, .06), cylz(.18, .24, (0, 0, 0), C('dk', DK, .6), .04)])
    kitb([cyly(.45, .3, (0, 0, 0), C('btn1', 0xffd34f, .4), .05), cyly(.32, .12, (0, .2, 0), CRE, .04), torus_y(.47, .05, (0, -.05, 0), C('btn2', 0x4fd2ff, .4))])
    kitb([cyly(.25, .7, (0, 0, 0), C('thread', 0xff7a59, .7), .02), cyly(.42, .08, (0, .38, 0), WOOD, .02), cyly(.42, .08, (0, -.38, 0), WOOD, .02)])
    kitb([rb(.8, .8, .8, (0, 0, 0), C('block', 0x4fd2ff, .5), .08), rb(.5, .1, .05, (0, .15, .41), CRE, .02), rb(.1, .5, .05, (0, 0, .41), CRE, .02)])
    kitb([sph(.42, (0, 0, 0), C('ballsteel', 0xd8dde8, .12, .95))])
    kitb([sph(.5, (0, 0, 0), C('bear', 0xc58a52, .7)), sph(.18, (-.38, .38, 0), C('bear', 0xc58a52, .7)), sph(.18, (.38, .38, 0), C('bear', 0xc58a52, .7)), sph(.2, (0, -.12, .4), CRE, (1, .8, .7)), sph(.07, (-.17, .1, .44), GL), sph(.07, (.17, .1, .44), GL)])
    kitb([prism(star_pts(.6, .26), .2, (0, 0, 0), C('btn1', 0xffd34f, .4), 0, .05)])
    kitb([sph(.42, (0, 0, 0), C('cush', 0xd8283a, .7), (1, .75, 1)), cyly(.36, .2, (0, -.32, 0), WOOD, .04)] + [rot(cyly(.015, .6, (math.cos(a) * .18, .15, math.sin(a) * .18), C('steel', STEEL, .3, .7), .005, 8), 0, 0, (a - 3) * .25) for a in (0, 1.6, 3.2, 4.8)])
    done('pinball')

# ───────── G'olem: 돌 골렘 길잡이 (장 일곱)
if want('golem'):
    begin()
    ST1, ST2, MOS, CRE = C('stone', 0x7b8194, .8), C('stone2', 0x5d6375, .8), C('moss', 0x34d28c, .7), C('cream', 0xf4ead8, .5)
    RUNE = lambda i: C('rune%d' % i, [0x7dffb2, 0x4fd2ff, 0xffd34f][i], .3, 0, 2.5)
    # p0 프로젝트 개요: 몸통 돌
    part([fuse([rb(2.0, 1.7, 1.3, (0, -.3, 0), ST1, .25), rb(1.6, .5, 1.1, (0, .5, 0), ST1, .2)], ST1, .04, 4), rb(.9, .3, .4, (.45, .45, .5), MOS, .12)])
    # p1 공략을 찾는 동안 게임은 멈춘다: 머리 돌
    part([fuse([rb(1.3, 1.05, 1.1, (0, 1.45, .05), ST2, .25)], ST2, .035, 4), rb(.7, .2, .35, (-.2, 2.0, .3), MOS, .08)])
    # p2 처음 그린 서비스 예상도: 팔 둘(어깨, 팔뚝, 주먹)
    arms = []
    for s in (-1, 1):
        arms += [sph(.42, (s * 1.25, .35, 0), ST2), rb(.6, 1.1, .6, (s * 1.35, -.45, .05), ST1, .2), rb(.75, .6, .7, (s * 1.4, -1.25, .1), ST2, .22)]
    part(arms)
    # p3 질문과 알림의 자리를 나누다: 말풍선 둘(질문, 알림)
    bub = []
    for s, c, sym in ((-1, 0xf4ead8, '?'), (1, 0x7dffb2, '!')):
        bx = s * 1.75
        bub += [slab(1.1, .72, .32, .14, .04, (bx, 2.55, .2), C('bub%d' % (s + 1), c, .45)), rot(prism([(-.12, 0), (.12, 0), (-s * .18, -.3)], .14, (bx - s * .2, 2.12, .2), C('bub%d' % (s + 1), c, .45)), 0, 0, 0)]
        if sym == '!': bub += [capsule(.06, .22, (bx, 2.62, .3), C('dk', DK, .6)), sph(.065, (bx, 2.36, .3), C('dk', DK, .6))]
        else: bub += [tube(arc(.15, math.pi * 1.1, -math.pi * .45, 2.66, .3, 16, bx), .045, C('dk', DK, .6)), sph(.065, (bx, 2.36, .3), C('dk', DK, .6))]
    part(bub)
    # p4 장르별로 달라지는 힌트: 가슴의 룬 셋(색이 다른 세 갈래)
    part([cylz(.16, .08, (-.5 + i * .5, -.35, .67), RUNE(i), .02, 6) for i in range(3)] + [rb(.08, .4, .06, (-.5 + i * .5, -.75, .66), RUNE(i), .02) for i in range(3)])
    # p5 창업 준비 결과: 다리 둘과 돌 받침
    part([rb(.65, .9, .65, (-.55, -1.55, 0), ST2, .2), rb(.65, .9, .65, (.55, -1.55, 0), ST2, .2), cyly(1.6, .3, (0, -2.15, 0), ST1, .08, 8)])
    # p6 계기: 눈과 가슴 심장에 불이 들어온다
    part([sph(.13, (-.3, 1.5, .62), C('eye', 0x7dffb2, .3, 0, 4), (1, 1, .5)), sph(.13, (.3, 1.5, .62), C('eye', 0x7dffb2, .3, 0, 4), (1, 1, .5)), rot(prism([(0, .25), (.22, 0), (0, -.25), (-.22, 0)], .12, (0, .15, .7), C('core', 0x7dffb2, .2, 0, 3.5)), 0, 0, 0)])
    # 배경: 말풍선, 돌덩이, 룬 판, 물음표, 느낌표, 수정, 작은 골렘 머리, 점 셋 말풍선, 패드, 전구, 두루마리, 나침반
    kitb([slab(1.3, .85, .36, .16, .04, (0, 0, 0), CRE), prism([(-.15, 0), (.15, 0), (-.25, -.35)], .16, (-.3, -.5, 0), CRE)])
    kitb([fuse([rb(.9, .8, .85, (0, 0, 0), ST1, .2), rb(.5, .45, .5, (.35, .35, .2), ST2, .14)], ST1, .03, 4)])
    kitb([slab(.8, 1.1, .08, .16, .03, (0, 0, 0), ST2), rot(prism([(0, .3), (.18, 0), (0, -.3), (-.18, 0)], .06, (0, 0, .1), RUNE(0)), 0, 0, 0)])
    kitb([tube(arc(.28, math.pi * 1.05, -math.pi * .5, .25, 0, 20), .1, C('qm', 0x4fd2ff, .4, 0, .6)), capsule(.1, .12, (0, -.22, 0), C('qm', 0x4fd2ff, .4, 0, .6)), sph(.11, (0, -.62, 0), C('qm', 0x4fd2ff, .4, 0, .6))])
    kitb([capsule(.13, .55, (0, .2, 0), C('em', 0xffd34f, .4, 0, .6)), sph(.14, (0, -.5, 0), C('em', 0xffd34f, .4, 0, .6))])
    kitb([rot(cyly(.3, .9, (0, .25, 0), C('crys', 0x7dffb2, .15, 0, .8), .0, 6, .0), 0, 0, 0), rot(cyly(.3, .5, (0, -.45, 0), C('crys', 0x7dffb2, .15, 0, .8), 0, 6, .0), math.pi, 0, 0)])
    kitb([rb(.9, .75, .8, (0, 0, 0), ST2, .2), sph(.09, (-.2, .05, .41), C('eye', 0x7dffb2, .3, 0, 4)), sph(.09, (.2, .05, .41), C('eye', 0x7dffb2, .3, 0, 4))])
    kitb([slab(1.1, .7, .3, .14, .04, (0, 0, 0), C('bub2', 0x7dffb2, .45))] + [sph(.08, (-.28 + i * .28, 0, .1), C('dk', DK, .6)) for i in range(3)])
    kitb([capsule(.4, .9, (0, 0, 0), C('pad', 0xd9dce6, .5), math.pi / 2), cylz(.09, .12, (-.4, .05, .36), C('dk', DK, .6)), cylz(.09, .12, (.4, .05, .36), C('rune0', 0x7dffb2, .3, 0, 2.5))])
    kitb([sph(.36, (0, .15, 0), C('bulb', 0xfff1c8, .2, 0, 1.6)), cyly(.18, .3, (0, -.32, 0), C('steel', STEEL, .3, .7), .03)])
    kitb([rot(cyly(.22, 1.2, (0, 0, 0), C('scroll', 0xe9d9b0, .7), .04), 0, 0, math.pi / 2), rot(cyly(.26, .1, (-.62, 0, 0), C('wood', 0x6b4a2f, .65), .03), 0, 0, math.pi / 2), rot(cyly(.26, .1, (.62, 0, 0), C('wood', 0x6b4a2f, .65), .03), 0, 0, math.pi / 2)])
    kitb([cylz(.5, .14, (0, 0, 0), C('gold', GOLD, .3, .7), .04), cylz(.42, .03, (0, 0, .08), CRE, .01), rot(prism([(0, .32), (.07, 0), (0, -.32), (-.07, 0)], .04, (0, 0, .12), C('needle', 0xd8283a, .4)), 0, 0, .6)])
    done('golem')

# ───────── 학생회장: 무대 단상 (장 셋, 장마다 부품 둘)
if want('council'):
    begin()
    NAVY, AMB, WOOD, CRE = C('navy', 0x23336b, .55), C('amber', 0xffb03a, .45), C('wood', 0x8a5a36, .65), C('cream', 0xf4ead8, .5)
    # p0, p1 새내기 배움터: 무대 바닥과 단상
    part([rb(5.0, .35, 2.6, (0, -2.2, 0), NAVY, .08), rb(5.0, .06, 2.6, (0, -2.0, 0), C('edge', 0x3d6bff, .4, 0, .6), .02)])
    part([fuse([rb(1.5, 1.9, 1.0, (0, -1.05, .3), WOOD, .1), rb(1.8, .2, 1.2, (0, -.05, .25), WOOD, .06)], WOOD, .03, 3), rb(.9, .5, .05, (0, -.9, .82), C('seal', 0xffd34f, .4, .3, .2), .05)])
    # p2, p3 학기 중, 학생들과 만난 자리: 마이크와 확성기
    part([cyly(.03, .7, (0, .3, .2), C('steel', STEEL, .3, .7), .01, 12), capsule(.12, .16, (0, .78, .28), C('mic', 0x2a2e3c, .4, .3)), rot(torus_z(.13, .02, (0, .62, .28), C('steel', STEEL, .3, .7)), math.pi / 2, 0, 0)])
    part([rot(cyly(.42, 1.0, (1.75, .1, .2), AMB, .02, 40, .14), 0, 0, -1.2), rot(cyly(.08, .35, (1.3, -.25, .2), C('dk', DK, .6), .02, 16), 0, 0, 0)])
    # p4, p5 학생회장을 맡고 달라진 점: 뒤 현수막과 위로 터지는 색종이
    part([cyly(.05, 3.0, (-2.2, -.6, -1.1), C('steel', STEEL, .3, .7), .02, 16), cyly(.05, 3.0, (2.2, -.6, -1.1), C('steel', STEEL, .3, .7), .02, 16), slab(4.2, 1.1, .05, .06, .01, (0, .5, -1.1), C('banner', 0x3d6bff, .5)), slab(3.6, .18, .03, .07, .01, (0, .5, -1.05), CRE), prism(star_pts(.3, .13), .06, (-1.6, .5, -1.02), AMB), prism(star_pts(.3, .13), .06, (1.6, .5, -1.02), AMB)])
    cf = []
    for i in range(18):
        a = i * 2.4; r = .6 + (i % 5) * .28; x, y = math.cos(a) * r * 1.3, 1.6 + math.sin(a) * r * .6
        cf.append(rot(rb(.18, .1, .02, (x, y, .3 + (i % 3) * .2), C('cf%d' % (i % 4), [0xffd34f, 0xff5fa2, 0x4fd2ff, 0x34d28c][i % 4], .5), .01), i * .7, i * .4, i * .9))
    part(cf)
    # 배경: 확성기, 마이크, 깃발, 클립보드, 이름표, 트로피, 달력, 풍선, 색종이 묶음, 별, 버스, 의자
    kitb([rot(cyly(.45, 1.0, (0, 0, 0), AMB, .02, 40, .14), 0, 0, -math.pi / 2), rot(cyly(.08, .35, (-.2, -.3, 0), C('dk', DK, .6), .02, 16), 0, 0, 0)])
    kitb([capsule(.16, .22, (0, .35, 0), C('mic', 0x2a2e3c, .4, .3)), cyly(.07, .7, (0, -.2, 0), C('steel', STEEL, .3, .7), .02, 16)])
    kitb([cyly(.03, 1.6, (0, 0, 0), C('steel', STEEL, .3, .7), .01, 12), slab(.9, .55, .03, .04, .01, (.47, .5, 0), C('banner', 0x3d6bff, .5)), prism(star_pts(.16, .07), .05, (.47, .5, .04), AMB)])
    kitb([slab(.9, 1.2, .06, .06, .02, (0, 0, 0), WOOD), rb(.4, .14, .08, (0, .58, .05), C('steel', STEEL, .3, .7), .03), slab(.75, .95, .02, .02, .005, (0, -.08, .04), CRE)] + [rb(.5, .04, .01, (.05, .2 - i * .18, .06), C('dk', DK, .6), .005) for i in range(4)])
    kitb([slab(.9, .62, .08, .04, .01, (0, 0, 0), CRE), slab(.9, .16, .04, .05, .01, (0, .23, 0), C('banner', 0x3d6bff, .5)), rot(torus_z(.3, .02, (0, .55, 0), C('red', 0xd8283a, .5)), 0, 0, 0)])
    kitb([cyly(.28, .5, (0, .3, 0), C('gold', GOLD, .3, .7), .02, 40, .4), cyly(.05, .3, (0, -.08, 0), C('gold', GOLD, .3, .7), .01, 16), cyly(.3, .12, (0, -.28, 0), C('gold', GOLD, .3, .7), .03), rot(torus_z(.15, .03, (-.38, .35, 0), C('gold', GOLD, .3, .7)), 0, 0, 0), rot(torus_z(.15, .03, (.38, .35, 0), C('gold', GOLD, .3, .7)), 0, 0, 0)])
    kitb([slab(.9, 1.0, .06, .08, .02, (0, 0, 0), CRE), slab(.9, .25, .04, .09, .01, (0, .38, 0), C('red', 0xd8283a, .5))] + [rot(torus_z(.06, .015, (-.25 + i * .25, .52, 0), C('steel', STEEL, .3, .7)), math.pi / 2, 0, 0) for i in range(3)])
    kitb([sph(.42, (0, .2, 0), C('balloon', 0x4fd2ff, .35), (1, 1.18, 1)), tube([(0, -.3, 0), (.06, -.8, 0), (-.04, -1.1, 0)], .01, CRE)])
    kitb([rot(rb(.2, .12, .02, (math.cos(i) * .35, math.sin(i * 1.7) * .35, (i % 3) * .1), C('cf%d' % (i % 4), [0xffd34f, 0xff5fa2, 0x4fd2ff, 0x34d28c][i % 4], .5), .01), i, i * .5, i * 1.3) for i in range(10)])
    kitb([prism(star_pts(.6, .26), .2, (0, 0, 0), AMB, 0, .05)])
    kitb([rb(1.9, .9, .8, (0, .1, 0), C('bus', 0xffd34f, .5), .14), rb(1.6, .3, .02, (0, .3, .41), C('win', 0x2a3350, .3, 0, .4), .02), cylz(.17, .12, (-.55, -.38, .4), C('dk', DK, .6)), cylz(.17, .12, (.55, -.38, .4), C('dk', DK, .6))])
    kitb([rb(.7, .1, .7, (0, 0, 0), C('chair', 0x3d6bff, .5), .04), rb(.7, .7, .1, (0, .38, -.3), C('chair', 0x3d6bff, .5), .04)] + [cyly(.03, .5, (x, -.28, z), C('steel', STEEL, .3, .7), .01, 10) for x in (-.3, .3) for z in (-.3, .3)])
    done('council')

# ───────── QA 근무일지: 일지와 돋보기 (장 셋, 장마다 부품 둘)
if want('qa'):
    begin()
    NOTE, LIME, REDC, CRE = C('note', 0xe9e4d6, .6), C('lime', 0x9aff6a, .4, 0, .6), C('redc', 0xff5b5b, .45), C('cream', 0xf4ead8, .5)
    # p0, p1 노션 근무일지: 펼친 일지와 색 꼬리표
    part([rot(slab(2.0, 2.7, .08, .14, .03, (-1.0, 0, 0), NOTE), 0, .18, 0), rot(slab(2.0, 2.7, .08, .14, .03, (1.0, 0, 0), NOTE), 0, -.18, 0), cylz(.06, .2, (0, 0, .05), C('dk', DK, .6), .02)])
    part([rot(slab(.32, .5, .05, .05, .01, (2.05, .9 - i * .55, -.12), C('tab%d' % i, [0xff5fa2, 0x4fd2ff, 0xffd34f][i], .5)), 0, -.18, 0) for i in range(3)])
    # p2, p3 일지로 보는 업무의 변화: 올라가는 막대 셋과 체크 표시들
    part([rb(.34, h, .08, (-1.45 + i * .5, -.9 + h / 2, .2), C('bar%d' % i, [0x4fd2ff, 0x9aff6a, 0xffd34f][i], .45), .04) for i, h in enumerate((.6, 1.1, 1.7))])
    chk = lambda x, y, s: rot(prism([(-.3, .02), (-.12, -.18), (.32, .28), (.26, .34), (-.12, -.06), (-.24, .08)], .08, (x, y, .22), LIME, 0, .02), 0, .18, 0)
    part([chk(.9, .7 - i * .6, 1) for i in range(3)] + [rb(.55, .05, .03, (1.45, .7 - i * .6, .17), C('dk', DK, .6), .01) for i in range(3)])
    # p4, p5 수기 근무일지: 펜과 돋보기(아래에 작은 벌레)
    part([rot(capsule(.07, 1.7, (.2, -1.65, .45), C('pen', 0x2a2e3c, .4, .3)), 0, 0, 1.2), rot(cone_y(.07, .22, (-.62, -2.0, .45), GOLD and C('gold', GOLD, .3, .7)), 0, 0, 1.2 + math.pi / 2)])
    part([torus_z(.58, .07, (1.4, -1.35, .7), C('steel', STEEL, .3, .7)), cylz(.55, .03, (1.4, -1.35, .7), C('lens', 0xd8f4ff, .08, 0, .2), .01), rot(capsule(.09, .8, (2.0, -2.05, .7), C('pen', 0x2a2e3c, .4, .3)), 0, 0, .75), sph(.14, (1.35, -1.4, .3), REDC, (1.1, 1, .7)), sph(.08, (1.47, -1.3, .32), C('dk', DK, .6))])
    # 배경: 돋보기, 벌레, 체크, 엑스, 메모지, 펜, 체크리스트 판, 패드, 공책, 경고 삼각형, 초시계, 모니터
    kitb([torus_z(.45, .07, (0, .15, 0), C('steel', STEEL, .3, .7)), cylz(.42, .03, (0, .15, 0), C('lens', 0xd8f4ff, .08, 0, .2), .01), rot(capsule(.08, .6, (.45, -.42, 0), C('pen', 0x2a2e3c, .4, .3)), 0, 0, .75)])
    kitb([sph(.42, (0, -.05, 0), REDC, (.85, 1.15, .6)), sph(.22, (0, .48, 0), C('dk', DK, .6)), rb(.03, .8, .06, (0, -.05, .22), C('dk', DK, .6), .01)] + [rot(capsule(.03, .45, (s * .45, y, 0), C('dk', DK, .6)), 0, 0, s * 1.2) for s in (-1, 1) for y in (-.3, 0, .3)])
    kitb([prism([(-.3, .02), (-.12, -.18), (.32, .28), (.26, .34), (-.12, -.06), (-.24, .08)], .14, (0, 0, 0), LIME, 0, .03)])
    kitb([rot(rb(.18, .95, .14, (0, 0, 0), C('redx', 0xff5b5b, .45, 0, .5), .05), 0, 0, .78), rot(rb(.18, .95, .14, (0, 0, 0), C('redx', 0xff5b5b, .45, 0, .5), .05), 0, 0, -.78)])
    kitb([slab(.9, .9, .03, .03, .01, (0, 0, 0), C('sticky', 0xffd34f, .6))] + [rb(.6, .04, .01, (0, .18 - i * .16, .03), C('dk', DK, .6), .005) for i in range(3)])
    kitb([rot(capsule(.07, 1.3, (0, 0, 0), C('pen2', 0x4fd2ff, .4)), 0, 0, .9), rot(cone_y(.07, .2, (-.62, -.47, 0), C('gold', GOLD, .3, .7)), 0, 0, .9 + math.pi / 2)])
    kitb([slab(.9, 1.2, .06, .06, .02, (0, 0, 0), C('wood', 0x8a5a36, .65)), rb(.4, .14, .08, (0, .58, .05), C('steel', STEEL, .3, .7), .03), slab(.75, .95, .02, .02, .005, (0, -.08, .04), CRE)] + [prism([(-.3, .02), (-.12, -.18), (.32, .28), (.26, .34), (-.12, -.06), (-.24, .08)], .03, (-.22, .2 - i * .25, .06), LIME, 0, .005) for i in range(3)])
    kitb([capsule(.4, .9, (0, 0, 0), C('pad', 0xd9dce6, .5), math.pi / 2), cylz(.09, .12, (-.4, .05, .36), C('dk', DK, .6)), cylz(.09, .12, (.4, .05, .36), C('lime', 0x9aff6a, .4, 0, .6))])
    kitb([slab(.8, 1.05, .05, .14, .02, (0, 0, 0), C('book', 0x3d6bff, .55)), slab(.72, .98, .03, .12, .01, (.05, 0, .0), CRE)] + [rot(torus_z(.06, .015, (-.4, .35 - i * .23, 0), C('steel', STEEL, .3, .7)), 0, math.pi / 2, 0) for i in range(4)])
    kitb([prism([(0, .55), (.6, -.45), (-.6, -.45)], .16, (0, 0, 0), C('warn', 0xffd34f, .45), 0, .05), capsule(.05, .22, (0, .05, .1), C('dk', DK, .6)), sph(.055, (0, -.25, .1), C('dk', DK, .6))])
    kitb([cylz(.5, .2, (0, 0, 0), C('steel', STEEL, .3, .7), .06), cylz(.42, .04, (0, 0, .1), CRE, .01), rb(.04, .3, .02, (0, .12, .13), C('redc', 0xff5b5b, .45), .01), cyly(.08, .16, (0, .58, 0), C('steel', STEEL, .3, .7), .02)])
    kitb([slab(1.5, .95, .06, .1, .02, (0, .15, 0), C('dk', DK, .6)), slab(1.36, .82, .04, .02, .005, (0, .15, .06), C('scr', 0x1d2a22, .3, 0, .4)), cyly(.06, .3, (0, -.45, 0), C('steel', STEEL, .3, .7), .02), cyly(.35, .05, (0, -.6, 0), C('steel', STEEL, .3, .7), .02)])
    done('qa')

# ───────── 분석서: 서리 도끼(일반 모양) (장 열여섯)
if want('axe'):
    begin()
    ICE, ICE2, STL, LEA, WD = C('ice', 0x9fe8ff, .15, 0, .7), C('ice2', 0xd8f4ff, .1, 0, 1.2), C('steelb', 0xc9d2e0, .28, .75), C('leather', 0x5a3a24, .75), C('wood', 0x6b4a2f, .65)
    # p0 여덟 개로 나뉘는 도끼: 자루
    part([cyly(.14, 4.6, (0, -.6, 0), WD, .04, 24)])
    # p1 2018에서 라그나로크로: 도끼머리 몸
    part([rb(.75, 1.1, .34, (0, 1.25, 0), STL, .08), rb(.35, .5, .38, (0, 1.25, 0), C('dk2', 0x2a2e3c, .5, .4), .05)])
    # p2 장비: 자루 끝 장식
    part([cyly(.22, .35, (0, -2.95, 0), STL, .06, 24), sph(.16, (0, -3.2, 0), STL)])
    # p3 버튼 아홉 개: 손잡이 감개 셋
    part([torus_y(.17, .05, (0, -1.5 - i * .32, 0), LEA) for i in range(3)])
    # p4 조준 보조: 날 위쪽에 뜬 작은 조준 고리
    AIM = C('aim', 0xff6a3d, .4, 0, 2)
    part([torus_z(.3, .03, (2.5, 2.75, .2), AIM)] + [rb(w, h, .03, (2.5 + dx, 2.75 + dy, .2), AIM, .01) for (w, h, dx, dy) in ((.03, .18, 0, .42), (.03, .18, 0, -.42), (.18, .03, .42, 0), (.18, .03, -.42, 0))])
    # p5 근접: 넓은 날
    blade = [(.3, 1.85), (1.2, 2.35), (1.75, 1.55), (1.8, .9), (1.3, .3), (.3, .7)]
    part([prism(blade, .18, (0, 0, 0), STL, 0, .04), prism([(1.25, 2.3), (1.82, 1.5), (1.86, .9), (1.32, .32), (1.42, .3), (1.95, .9), (1.9, 1.55), (1.3, 2.42)], .1, (0, 0, 0), C('edge', 0xeef4ff, .15, .85), 0, .015)])
    # p6 투척: 날 바깥으로 그린 짧은 궤적
    part([tube([(2.0 + math.cos(a) * 1.0, 1.2 + math.sin(a) * 1.0, -.3) for a in [-.9 + i / 16 * 1.8 for i in range(17)]], .03, C('trail', 0x9fe8ff, .3, 0, 1.5))])
    # p7 회수: 자루 둘레의 돌아오는 고리 둘
    part([rot(torus_y(.5, .025, (0, .1, 0), C('trail2', 0xd8f4ff, .3, 0, 1.8)), .35, 0, .2), rot(torus_y(.42, .02, (0, -.35, 0), C('trail2', 0xd8f4ff, .3, 0, 1.8)), -.3, 0, -.2)])
    # p8 도끼의 상태: 자루의 불빛 띠
    part([torus_y(.16, .03, (0, -.2 + i * .25, 0), C('stat', 0x6fb6ff, .3, 0, 2.5)) for i in range(3)])
    # p9 적의 규칙: 날 뒤 갈고리
    part([prism([(-.3, 1.5), (-.95, 1.75), (-.75, 1.25), (-.3, 1.05)], .2, (0, 0, 0), STL, 0, .04)])
    # p10 서리: 날 위 서리 결정
    fr = []
    for (x, y, s) in ((1.0, 1.7, .22), (1.45, 1.0, .18), (.7, .95, .15), (1.55, 1.95, .14)):
        fr += [rot(rb(.04, s * 2, .04, (x, y, .13), ICE2, .01), 0, 0, k * math.pi / 3) for k in range(3)]
    part(fr)
    # p11 룬 공격: 룬 두 칸
    part([cylz(.17, .06, (.75, 1.55, .12), C('rune', 0x6fb6ff, .3, 0, 3), .02, 6), cylz(.17, .06, (1.2, 1.25, .12), C('rune2', 0xff6a3d, .3, 0, 3), .02, 6)])
    # p12 성장: 자루 위 보석
    part([sph(.2, (0, .5, .14), C('gem', 0x6fb6ff, .1, 0, 1.5), (1, 1.3, .6))])
    # p13 전투 화면 정보: 아래 띠
    part([slab(3.6, .22, .1, .06, .01, (.3, -3.75, .2), C('hud', 0x2a2e3c, .5)), slab(1.6, .1, .05, .04, .005, (-.4, -3.75, .25), C('hudfill', 0x6fb6ff, .3, 0, 2)), slab(.8, .1, .05, .04, .005, (1.3, -3.75, .25), C('hudfill2', 0xff6a3d, .3, 0, 2))])
    # p14 도끼를 이루는 데이터 구조: 자루 왼쪽에 이어진 상자 셋
    WIRE, NODE = C('wire', 0x6fb6ff, .3, 0, 1), C('node', 0x2a3350, .45)
    nd = [(-1.4, 1.6), (-1.9, .6), (-.95, .6)]
    part([rb(.34, .26, .2, (x, y, -.2), NODE, .05) for x, y in nd] + [tube([(nd[0][0], nd[0][1], -.2), (x, y, -.2)], .02, WIRE) for x, y in nd[1:]] + [slab(.2, .04, .02, .02, .005, (x, y, -.09), WIRE) for x, y in nd])
    # p15 아홉 단계로 정리한 구현 순서: 아홉 점
    part([sph(.07, (-1.4 + i * .42, -4.1, .2), C('dot', 0x9fe8ff, .3, 0, 2.2)) for i in range(9)])
    # 배경: 눈송이, 얼음 조각, 룬 돌, 작은 도끼, 둥근 방패, 서리 결정 묶음, 사슬 고리, 뿔, 얼음 덩이, 산, 별, 화살표 고리
    kitb([rot(rb(.08, 1.2, .08, (0, 0, 0), ICE2, .02), 0, 0, k * math.pi / 3) for k in range(3)] + [rot(rb(.06, .3, .06, (math.cos(k * math.pi / 3) * .42, math.sin(k * math.pi / 3) * .42, 0), ICE2, .01), 0, 0, k * math.pi / 3 + .6) for k in range(6)])
    kitb([cyly(.28, 1.3, (0, .2, 0), ICE, 0, 5, 0), rot(cyly(.28, .4, (0, -.65, 0), ICE, 0, 5, 0), math.pi, 0, 0)])
    kitb([fuse([rb(.9, 1.2, .5, (0, 0, 0), C('rock', 0x6a7082, .85), .2)], C('rock', 0x6a7082, .85), .03, 4), rot(prism([(0, .3), (.18, 0), (0, -.3), (-.18, 0)], .05, (0, 0, .28), C('rune', 0x6fb6ff, .3, 0, 3)), 0, 0, 0)])
    kitb([cyly(.06, 1.6, (0, 0, 0), WD, .02, 16), prism([(.05, .85), (.6, 1.0), (.75, .5), (.55, .2), (.05, .4)], .1, (0, 0, 0), STL, 0, .02)])
    kitb([cylz(.75, .14, (0, 0, 0), WD, .04), torus_z(.75, .07, (0, 0, .03), STL), cylz(.2, .16, (0, 0, .08), STL, .05)])
    kitb([rot(cyly(.14, .9, (x, y, 0), ICE, 0, 6, 0), 0, 0, r) for x, y, r in ((0, .1, 0), (-.25, -.05, .5), (.25, -.05, -.5), (0, -.2, .1))])
    kitb([rot(torus_z(.3, .07, (-.25, 0, 0), STL), 0, 0, 0), rot(torus_z(.3, .07, (.25, 0, 0), STL), 0, math.pi / 2, 0)])
    kitb([rot(cyly(.2, 1.0, (0, 0, 0), CRE if False else C('horn', 0xe9dcc0, .6), .02, 24, .03), 0, 0, .5)])
    kitb([rb(.8, .8, .8, (0, 0, 0), ICE, .12)])
    kitb([cyly(.9, 1.2, (0, 0, 0), C('rock', 0x6a7082, .85), 0, 5, 0), cyly(.36, .48, (0, .38, 0), ICE2, 0, 5, 0)])
    kitb([prism(star_pts(.55, .22, 4), .16, (0, 0, 0), ICE2, 0, .04)])
    kitb([tube(arc(.55, 0, math.pi * 1.6, 0, 0, 24), .05, C('trail', 0x9fe8ff, .3, 0, 1.5)), rot(cone_y(.12, .3, (.17, -.53, 0), C('trail', 0x9fe8ff, .3, 0, 1.5)), 0, 0, -1.9)])
    done('axe')
if want('studio'):
    begin()
    NAVY, VIO, MINT, CRE = C('navy', 0x1f2748, .55), C('violet', 0x8a6bff, .45), C('mint', 0x4fd2c0, .45), C('cream', 0xf4ead8, .5)
    COLS = [0x8a6bff, 0x4f8dff, 0xffa24a, 0x4fd2a0]
    gear = lambda R, r, n=10: [(math.cos(a) * rr, math.sin(a) * rr) for i in range(n * 4) for a, rr in [(i * TAU / (n * 4), R if i % 4 in (0, 1) else r)]]
    # p0, p1 만들기 전과 후: 보드 판과 네 칸의 머리띠(할 일, 진행 중, 검토 중, 완료)
    part([slab(4.7, 3.1, .14, .12, .03, (0, -.35, 0), NAVY), rb(4.9, .16, .5, (0, -2.05, .1), C('steel', STEEL, .3, .7), .05)])
    part([rb(.98, .24, .06, (-1.71 + i * 1.14, .9, .1), C('col%d' % i, COLS[i], .45, 0, .35), .03) for i in range(4)])
    # p2, p3 작업 카드 분류 기준: 칸마다 놓인 작업 카드와 카드에 붙인 색 꼬리표
    cards = [(0, 0), (0, 1), (1, 0), (1, 1), (1, 2), (2, 0), (3, 0), (3, 1)]
    part([rb(.94, .5, .05, (-1.71 + c * 1.14, .38 - r * .62, .1), CRE, .04) for c, r in cards])
    part([box(.34, .09, .02, (-1.95 + c * 1.14, .5 - r * .62, .14), C('col%d' % ((c + r) % 4), COLS[(c + r) % 4], .45, 0, .35), .01) for c, r in cards] + [box(.6, .04, .01, (-1.82 + c * 1.14, .3 - r * .62, .135), C('dk', DK, .6), .005) for c, r in cards])
    # p4, p5 AI 연결: 앞에 놓인 문서 묶음과 맞물린 연결 고리 둘
    part([rot(slab(1.15, 1.45, .04, .05, .01, (-1.75 + i * .07, -1.55 + i * .05, .75 + i * .07), [CRE, C('paper2', 0xe4ddf7, .5), CRE][i]), -.5, .12 * (i - 1), .06 * (i - 1)) for i in range(3)] + [rot(box(.7, .05, .01, (-1.62, -1.2 - i * .2, 1.02 - i * .1), C('dk', DK, .6), .005), -.5, .12, .06) for i in range(4)])
    part([rot(torus_z(.36, .08, (1.35, -1.5, .8), MINT), 0, .5, 0), rot(torus_z(.36, .08, (1.85, -1.5, .8), VIO), math.pi / 2, .5, 0)])
    # 배경: 작업 카드, 체크 표시, 달력, 깃발, 문서, 폴더, 말풍선, 돋보기, 톱니바퀴, 연결 고리, 막대 그래프, 알림 종
    kitb([slab(1.1, .68, .08, .06, .02, (0, 0, 0), CRE), box(.4, .1, .02, (-.26, .18, .05), VIO, .01), box(.7, .05, .01, (-.1, -.02, .05), C('dk', DK, .6), .005), box(.5, .05, .01, (-.2, -.16, .05), C('dk', DK, .6), .005)])
    kitb([cylz(.5, .14, (0, 0, 0), MINT, .04), prism([(-.3, .02), (-.12, -.18), (.32, .28), (.26, .34), (-.12, -.06), (-.24, .08)], .06, (0, -.05, .09), CRE, 0, .015)])
    kitb([slab(.95, 1.0, .06, .08, .02, (0, 0, 0), CRE), slab(.95, .26, .04, .09, .01, (0, .38, 0), VIO)] + [cyly(.04, .16, (-.25 + i * .25, .52, 0), C('steel', STEEL, .3, .7), .01, 12) for i in range(3)] + [box(.14, .14, .02, (-.27 + (i % 3) * .27, .05 - (i // 3) * .27, .06), C('dk', DK, .6) if i != 4 else C('orange', 0xffa24a, .45, 0, .3), .02) for i in range(6)])
    kitb([cyly(.035, 1.6, (-.3, 0, 0), C('steel', STEEL, .3, .7), .01, 12), prism([(0, .28), (.85, 0), (0, -.28)], .06, (-.26, .5, 0), C('orange', 0xffa24a, .45, 0, .3), 0, .02)])
    kitb([slab(.85, 1.1, .04, .05, .01, (0, 0, 0), CRE)] + [box(.55 - (i % 2) * .15, .05, .01, (-.05 - (i % 2) * .075, .3 - i * .18, .04), C('dk', DK, .6), .005) for i in range(4)])
    kitb([slab(1.2, .8, .08, .1, .02, (0, -.05, 0), C('folder', 0x6f8bff, .5)), slab(.5, .2, .06, .1, .02, (-.33, .4, 0), C('folder', 0x6f8bff, .5)), slab(1.05, .55, .03, .02, .005, (0, .02, .07), CRE)])
    kitb([slab(1.2, .78, .2, .12, .03, (0, .1, 0), VIO), prism([(-.3, -.3), (.05, -.3), (-.38, -.72)], .12, (0, .05, 0), VIO, 0, .03)] + [sph(.07, (-.28 + i * .28, .1, .1), CRE) for i in range(3)])
    kitb([torus_z(.42, .07, (0, .15, 0), C('steel', STEEL, .3, .7)), cylz(.39, .03, (0, .15, 0), C('lens', 0xd8f4ff, .08, 0, .2), .01), rot(capsule(.08, .55, (.42, -.4, 0), C('pen', 0x2a2e3c, .4, .3)), 0, 0, .75)])
    kitb([prism(gear(.55, .42), .16, (0, 0, 0), C('steel', STEEL, .3, .7), 0, .03), cylz(.2, .18, (0, 0, 0), NAVY, .03)])
    kitb([rot(torus_z(.34, .08, (-.24, 0, 0), MINT), 0, .5, 0), rot(torus_z(.34, .08, (.24, 0, 0), VIO), math.pi / 2, .5, 0)])
    kitb([rb(.26, h, .14, (-.42 + i * .42, -.45 + h / 2, 0), C('col%d' % (i + 1), COLS[i + 1], .45, 0, .35), .04) for i, h in enumerate((.5, .85, 1.25))] + [rb(1.4, .06, .2, (0, -.48, 0), C('steel', STEEL, .3, .7), .02)])
    kitb([cyly(.46, .62, (0, 0, 0), C('gold', GOLD, .3, .7), .03, 40, .17), sph(.1, (0, -.36, 0), C('dk', DK, .6)), cyly(.07, .12, (0, .36, 0), C('gold', GOLD, .3, .7), .02, 16), cyly(.56, .07, (0, -.3, 0), C('gold', GOLD, .3, .7), .03)])
    done('studio')

if want('ai'):
    begin()
    NAVY, YEL, BLU, CRE, RED = C('navy', 0x1f2748, .55), C('yellow', 0xe6c84a, .45), C('blue', 0x5fa8ff, .45), C('cream', 0xf4ead8, .5), C('red', 0xe2574c, .45)
    ST = C('steel', STEEL, .3, .7)
    tick = lambda k: [(x * k, y * k) for x, y in [(-.3, .02), (-.12, -.18), (.32, .28), (.26, .34), (-.12, -.06), (-.24, .08)]]
    # p0, p1 직접 정한 기준: 받침대와 아래 팔(AI 가 움직이는 범위를 먼저 고정한다)
    part([cyly(.95, .22, (-1.3, -2.0, 0), NAVY, .05), cyly(.5, .3, (-1.3, -1.78, 0), ST, .05)])
    part([sph(.3, (-1.3, -1.5, 0), ST), rot(rb(.34, 1.5, .34, (-1.05, -.78, 0), YEL, .1), 0, 0, -.33), sph(.27, (-.8, -.08, 0), ST)])
    # p2, p3 AI에 맡긴 일: 위 팔과 집게, 집게가 가리키는 점검표
    part([rot(rb(.28, 1.3, .28, (-.33, .28, 0), YEL, .08), 0, 0, -.92), sph(.2, (.17, .66, 0), ST), rot(rb(.1, .42, .12, (.43, .52, .12), ST, .03), 0, 0, -.5), rot(rb(.1, .42, .12, (.43, .52, -.12), ST, .03), 0, 0, -.5)])
    part([slab(1.9, 2.5, .12, .12, .03, (1.45, -.75, 0), NAVY), slab(1.6, 2.1, .06, .05, .01, (1.45, -.85, .09), CRE), rb(.62, .22, .14, (1.45, .5, .1), ST, .04)])
    # p4, p5 확인하고 고친 것: 줄마다 붙는 확인 표시와 마지막 도장
    part([prism(tick(.48), .05, (.92, -.15 - i * .5, .16), BLU, 0, .012) for i in range(3)] + [box(.7, .06, .012, (1.68, -.13 - i * .5, .14), C('dk', DK, .6), .005) for i in range(3)])
    part([cyly(.3, .16, (1.75, -1.62, .22), RED, .03), cyly(.13, .42, (1.75, -1.35, .22), C('wood', 0x9a6a3c, .6), .03), sph(.19, (1.75, -1.08, .22), C('wood', 0x9a6a3c, .6)), cylz(.3, .02, (1.2, -1.62, .14), RED, .005)])
    # 배경: 확인 표시, 문서, 연필, 말풍선, 톱니, 책, 전구, 자, 집게, 도장 자국, 주사위 꼴 상자, 연결 고리
    kitb([cylz(.5, .14, (0, 0, 0), BLU, .04), prism(tick(1), .06, (0, -.05, .09), CRE, 0, .015)])
    kitb([slab(.85, 1.1, .04, .05, .01, (0, 0, 0), CRE)] + [box(.55 - (i % 2) * .15, .05, .01, (-.05 - (i % 2) * .075, .3 - i * .18, .04), C('dk', DK, .6), .005) for i in range(4)])
    kitb([rot(cyly(.09, 1.2, (0, 0, 0), YEL, .01, 6), 0, 0, .7), rot(cone_y(.09, .22, (-.46, .54, 0), C('wood', 0x9a6a3c, .6), 6), 0, 0, .7)])
    kitb([slab(1.2, .78, .2, .12, .03, (0, .1, 0), YEL), prism([(-.3, -.3), (.05, -.3), (-.38, -.72)], .12, (0, .05, 0), YEL, 0, .03)] + [sph(.07, (-.28 + i * .28, .1, .1), NAVY) for i in range(3)])
    kitb([prism([(math.cos(a) * rr, math.sin(a) * rr) for i in range(40) for a, rr in [(i * TAU / 40, .55 if i % 4 in (0, 1) else .42)]], .16, (0, 0, 0), ST, 0, .03), cylz(.2, .18, (0, 0, 0), NAVY, .03)])
    kitb([rb(1.0, 1.25, .22, (0, 0, 0), BLU, .05), rb(.9, 1.15, .18, (.04, 0, 0), CRE, .02), rb(.12, 1.25, .24, (-.46, 0, 0), NAVY, .04)])
    kitb([sph(.42, (0, .18, 0), C('bulb', 0xfff0a0, .2, 0, .9)), cyly(.2, .26, (0, -.32, 0), ST, .03, 24), cyly(.12, .1, (0, -.5, 0), NAVY, .02, 24)])
    kitb([rot(rb(1.5, .26, .05, (0, 0, 0), CRE, .02), 0, 0, .35)] + [rot(box(.02, .1, .01, (-.6 + i * .2, .07, .03), C('dk', DK, .6), .003), 0, 0, 0) for i in range(7)])
    kitb([rot(rb(.12, .8, .16, (-.12, 0, 0), ST, .03), 0, 0, .28), rot(rb(.12, .8, .16, (.12, 0, 0), ST, .03), 0, 0, -.28), sph(.16, (0, .36, 0), YEL)])
    kitb([torus_z(.42, .06, (0, 0, 0), RED), prism(tick(.7), .05, (0, -.03, 0), RED, 0, .012)])
    kitb([rb(.8, .8, .8, (0, 0, 0), NAVY, .12)] + [sph(.07, (x, y, .41), CRE) for x, y in ((-.2, .2), (.2, -.2), (0, 0))])
    kitb([rot(torus_z(.34, .08, (-.24, 0, 0), BLU), 0, .5, 0), rot(torus_z(.34, .08, (.24, 0, 0), YEL), math.pi / 2, .5, 0)])
    done('ai')
if want('map'):
    begin()
    FLR, WALL, WALL2, ORA, GRN = C('floor', 0x263247, .6), C('wall', 0x9fb7c9, .55), C('wall2', 0x7f9ab0, .55), C('orange', 0xf0a35a, .45), C('green', 0x7fd88f, .45, 0, .25)
    ST = C('steel', STEEL, .3, .7)
    # p0, p1 문제 발견: 격자 바닥과 그 위에 맞붙여 세운 벽 모듈 둘
    part([rb(4.6, .16, 2.8, (0, -1.95, 0), FLR, .05)] + [box(.03, .02, 2.7, (-2.0 + i * 1.0, -1.86, 0), GRN, .005) for i in range(5)] + [box(4.5, .02, .03, (0, -1.86, -1.0 + j * 1.0), GRN, .005) for j in range(3)])
    part([rb(1.96, 1.7, .16, (-1.0, -1.02, -1.2), WALL, .04), rb(1.96, 1.7, .16, (1.0, -1.02, -1.2), WALL2, .04)])
    # p2, p3 제작 방식 변경: 모서리 기둥과 옆벽, 그리고 난간
    part([rb(.3, 2.0, .3, (-2.1, -.87, -1.2), ST, .05), rb(.3, 2.0, .3, (2.1, -.87, -1.2), ST, .05), rb(.16, 1.7, 1.9, (2.1, -1.02, -.1), WALL, .04)])
    part([cyly(.045, .62, (-2.0 + i * .8, -1.56, 1.2), ST, .01, 12) for i in range(3)] + [rb(1.75, .07, .07, (-1.2, -1.24, 1.2), ORA, .02)])
    # p4, p5 검증 결과: 격자에 안 맞는 자리에 끼운 경사 조각과, 조각을 끌어당기는 자석
    part([prism([(0, 0), (1.5, 0), (1.5, .85)], 1.0, (-.2, -1.87, .35), ORA, 0, .02)])
    part([tube(arc(.42, 0, math.pi, .55, .3, 24, -.2), .13, C('red', 0xe2574c, .45)), rb(.27, .24, .27, (-.62, .44, .3), CRE if False else C('cream', 0xf4ead8, .5), .04), rb(.27, .24, .27, (.22, .44, .3), C('cream', 0xf4ead8, .5), .04)])
    # 배경: 벽 조각, 격자 타일, 기둥, 난간 조각, 경사 조각, 자석, 자, 삼각자, 문틀, 계단 조각, 맞물린 상자 둘, 양쪽 화살표
    kitb([rb(1.1, .9, .14, (0, 0, 0), WALL, .04)])
    kitb([rb(1.0, 1.0, .1, (0, 0, 0), FLR, .04)] + [box(.03, .96, .02, (-.33 + i * .33, 0, .06), GRN, .005) for i in range(3)] + [box(.96, .03, .02, (0, -.33 + i * .33, .06), GRN, .005) for i in range(3)])
    kitb([rb(.3, 1.5, .3, (0, 0, 0), ST, .05), rb(.44, .12, .44, (0, -.72, 0), ST, .03), rb(.44, .12, .44, (0, .72, 0), ST, .03)])
    kitb([cyly(.045, .7, (-.5, -.1, 0), ST, .01, 12), cyly(.045, .7, (.5, -.1, 0), ST, .01, 12), rb(1.3, .07, .07, (0, .26, 0), ORA, .02)])
    kitb([prism([(-.6, -.3), (.6, -.3), (.6, .4)], .6, (0, 0, 0), ORA, 0, .02)])
    kitb([tube(arc(.36, 0, math.pi, 0, 0, 24), .11, C('red', 0xe2574c, .45)), rb(.23, .2, .23, (-.36, -.1, 0), C('cream', 0xf4ead8, .5), .03), rb(.23, .2, .23, (.36, -.1, 0), C('cream', 0xf4ead8, .5), .03)])
    kitb([rot(rb(1.5, .26, .05, (0, 0, 0), C('cream', 0xf4ead8, .5), .02), 0, 0, .35)] + [box(.02, .1, .01, (-.6 + i * .2, .07, .03), C('dk', DK, .6), .003) for i in range(7)])
    kitb([prism([(-.55, -.45), (.55, -.45), (-.55, .55)], .06, (0, 0, 0), GRN, 0, .02)])
    kitb([rb(.16, 1.4, .2, (-.5, 0, 0), WALL2, .04), rb(.16, 1.4, .2, (.5, 0, 0), WALL2, .04), rb(1.16, .16, .2, (0, .7, 0), WALL2, .04)])
    kitb([rb(.9, .2, .5, (0, -.3 + i * .2, -.15 + i * .15), WALL, .03) for i in range(3)])
    kitb([rb(.6, .6, .6, (-.31, 0, 0), WALL, .08), rb(.6, .6, .6, (.31, 0, 0), ORA, .08)])
    kitb([rb(.9, .1, .1, (0, 0, 0), GRN, .03), prism([(0, .2), (.3, 0), (0, -.2)], .1, (.45, 0, 0), GRN, 0, .02), prism([(0, .2), (-.3, 0), (0, -.2)], .1, (-.45, 0, 0), GRN, 0, .02)])
    done('map')

print('all done')
