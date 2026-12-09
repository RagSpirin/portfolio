# lab/home 배경에 떠다니는 실제 게임기와 패드 13종을 Blender(bpy)로 직접 모델링한다.
# 로고와 글자는 넣지 않고 실제 기기의 모양, 비율, 색, 단추 배치만 따른다.
# 기기마다 빈 객체 c0 ~ c12 아래에 메시를 둔다(bg.js 의 CON 과 같은 순서).
# 쓰는 법: python3 consoles_build.py 출력폴더 [미리보기폴더]
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import bkit
from bkit import *
bkit.setout(sys.argv[1] if len(sys.argv) > 1 else '../items', sys.argv[2] if len(sys.argv) > 2 else '')


def rb(w, h, d, pos, m, bev=.04, rz=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=B(*pos)); o = bpy.context.object; o.scale = (w, d, h); o.rotation_euler = (0, -rz, 0)
    return fin(o, m, min(bev, w / 2 - .003, h / 2 - .003, d / 2 - .003), 3 if max(w, h, d) > .5 else 2)


def cyly(r, h, pos, m, bev=None, n=48):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=n, location=B(*pos))
    return fin(bpy.context.object, m, min(bev if bev is not None else h * .3, h / 2 - .002, r * .5), 4)


def btn(x, y, z, r, m, d=.06):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, vertices=18, location=B(x, y, z), rotation=(math.pi / 2, 0, 0))
    return fin(bpy.context.object, m, min(.016, d / 2 - .002, r * .4), 2)


def dpad(x, y, z, s, m, t=None, d=.06):
    t = t or s * .32
    return [rb(s, t, d, (x, y, z), m, .015), rb(t, s, d, (x, y, z), m, .015)]


def flat(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.shade_flat(); return o


C = []


def kit(objs):
    e = bpy.data.objects.new('c%d' % len(C), None); bkit.col.objects.link(e)
    for o in objs: o.parent = e
    C.append(e)


def hinge(objs, pivot, ang):
    """objs 를 pivot(three 좌표)에서 x축으로 ang 만큼 젖힌 빈 객체 아래에 둔다"""
    e = bpy.data.objects.new('h', None); bkit.col.objects.link(e); e.location = B(*pivot); bpy.context.view_layer.update()
    for o in objs: o.parent = e; o.matrix_parent_inverse = e.matrix_world.inverted()
    e.rotation_euler = (ang, 0, 0); return e


reset()
DK = mat('dk', 0x1d1e24, .45); DK2 = mat('dk2', 0x2c2d34, .5); MID = mat('mid', 0x5b5c66, .5); BLK = mat('blk', 0x101114, .35)
SCRG = mat('scr_gb', 0x9bbc0f, .35, 0, 1.4); SCRB = mat('scr_b', 0x27406e, .25, 0, 1.6); SCRD = mat('scr_d', 0x182238, .2, 0, 1.2)
LEDR = mat('led_r', 0xff3030, .3, 0, 4); LEDB = mat('led_b', 0x3d8bff, .3, 0, 5)

# c0 휴대용 흑백 게임기(세로형): 밝은 회색, 오른쪽 아래만 크게 둥근 몸체, 위쪽 어두운 화면 테, 녹색 화면, 자주색 단추 둘
GBG = mat('gb', 0xc9c6bf, .55); GBB = mat('gb_bez', 0x56586a, .45); MAG = mat('gb_ab', 0x9c2457, .4)
pts = [(-.6, 1.0), (.6, 1.0), (.6, -.55)] + [(.15 + .45 * math.cos(-a / 10 * math.pi / 2), -.55 + .45 * math.sin(-a / 10 * math.pi / 2)) for a in range(11)] + [(-.6, -1.0)]
bez = [(-.52, .92), (.52, .92), (.52, .22)] + [(.4 + .12 * math.cos(-a / 6 * math.pi / 2), .22 + .12 * math.sin(-a / 6 * math.pi / 2)) for a in range(7)] + [(-.52, .1)]
gb = [prism(pts, .3, (0, 0, 0), GBG, 0, .05), prism(bez, .03, (0, 0, .16), GBB, 0, .01), rb(.6, .54, .02, (-.02, .52, .18), SCRG, .01), sph(.025, (-.43, .6, .175), LEDR)]
gb += dpad(-.3, -.3, .17, .32, DK) + [btn(.18, -.4, .17, .085, MAG), btn(.42, -.27, .17, .085, MAG)]
gb += [rb(.15, .045, .04, (x, -.7, .16), MID, .02, .45) for x in (-.17, .07)]
gb += [rb(.03, .22, .03, (.12 + i * .065, -.66 - i * .012, .155), DK2, .012, -.5) for i in range(6)]
kit(gb)

# c1 휴대용 가로형(보라 반투명 느낌): 넓은 알약 몸체, 가운데 화면, 왼쪽 십자 단추, 오른쪽 단추 둘, 위 어깨 단추
GBA = mat('gba', 0x5a4fb8, .35); GBA2 = mat('gba2', 0x8f88d0, .45)
gba = [fuse([rb(1.4, 1.1, .3, (0, 0, 0), GBA, .1), sph(.6, (-.72, -.02, 0), GBA, (1, .95, .26)), sph(.6, (.72, -.02, 0), GBA, (1, .95, .26))], GBA, .025, 6)]
gba += [rb(1.04, .8, .03, (0, .06, .16), DK, .03), rb(.84, .58, .02, (0, .07, .18), SCRB, .01)]
gba += dpad(-.95, .1, .16, .3, MID) + [btn(.88, -.02, .16, .085, GBA2), btn(1.08, .14, .16, .085, GBA2), btn(-.98, -.3, .15, .035, MID), btn(-.98, -.42, .15, .035, MID)]
gba += [rb(.5, .1, .26, (s * .8, .55, 0), GBA2, .04, -s * .2) for s in (-1, 1)]
kit(gba)

# c2 8비트 거치형 본체: 회색 상자, 아래 진회색 띠, 앞 덮개와 뒤쪽 골, 빨간 전원 불
NG = mat('nes', 0xccc9c2, .6); NG2 = mat('nes2', 0xb8b5ae, .6); ND = mat('nes_d', 0x3b3b40, .5)
nes = [rb(2.4, .78, 1.9, (0, 0, 0), NG, .03), rb(2.42, .3, 1.92, (0, -.2, 0), ND, .01), rb(1.62, .02, .8, (.12, .4, .42), NG2, .01)]
nes += [rb(2.3, .03, .04, (0, .4, -.15 - i * .09), ND, .01) for i in range(8)]
nes += [rb(.24, .1, .04, (x, -.2, .965), NG, .015) for x in (-.9, -.62)] + [rb(.06, .03, .02, (-1.06, -.2, .965), LEDR, .005)]
nes += [rb(.13, .17, .03, (x, -.2, .965), NG2, .01) for x in (.25, .55)] + [rb(1.7, .02, .02, (.12, .05, .96), ND, .005)]
kit(nes)

# c3 8비트 패드: 가로 직사각형, 검은 앞판, 가운데 회색 줄무늬 판, 빨간 둥근 단추 둘
NP = mat('nesp', 0xc8c5bf, .55); NRED = mat('nes_r', 0xd62a2a, .4)
nesp = [rb(1.9, .82, .16, (0, 0, 0), NP, .03), rb(1.76, .68, .02, (0, 0, .08), BLK, .01), rb(.56, .5, .02, (0, -.04, .095), NP, .01)]
nesp += [rb(.56, .035, .01, (0, .14 - i * .09, .106), ND, .004) for i in range(3)]
nesp += dpad(-.6, -.02, .11, .34, DK2) + [rb(.38, .38, .02, (-.6, -.02, .092), ND, .02)]
nesp += [rb(.24, .24, .02, (x, -.12, .095), NP, .03) for x in (.46, .76)] + [btn(x, -.12, .12, .095, NRED) for x in (.46, .76)]
nesp += [rb(.14, .045, .03, (x, -.2, .11), BLK, .02) for x in (-.1, .1)]
kit(nesp)

# c4 16비트 패드: 개뼈다귀 모양 밝은 회색, 오른쪽 네 색 단추(위 파랑, 오른쪽 빨강, 아래 노랑, 왼쪽 초록), 어깨 단추
SN = mat('snes', 0xbcbac6, .5); SN2 = mat('snes2', 0x8d8a9e, .5)
sn = [fuse([rb(1.0, .66, .3, (0, 0, 0), SN, .08), sph(.5, (-.62, 0, 0), SN, (1, 1, .32)), sph(.5, (.62, 0, 0), SN, (1, 1, .32))], SN, .025, 6)]
sn += [cylz(.32, .03, (-.62, 0, .155), SN2, .01), cylz(.36, .03, (.62, 0, .155), SN2, .01)] + dpad(-.62, 0, .18, .38, DK2)
sn += [btn(.62, .19, .18, .085, mat('sn_b', 0x3d63c8, .4)), btn(.81, 0, .18, .085, mat('sn_r', 0xd8343c, .4)), btn(.62, -.19, .18, .085, mat('sn_y', 0xf0c22a, .4)), btn(.43, 0, .18, .085, mat('sn_g', 0x2f9e57, .4))]
sn += [rb(.14, .045, .03, (x, -.08, .16), MID, .02, .45) for x in (-.12, .1)] + [rb(.55, .1, .22, (s * .6, .48, 0), SN2, .04, -s * .15) for s in (-1, 1)]
kit(sn)

# c5 32비트 거치형 본체: 밝은 회색 상자, 오른쪽 둥근 덮개, 단추 셋, 뒤쪽 골
PG = mat('ps1', 0xbebdc3, .5); PG2 = mat('ps1b', 0xa9a8b0, .5)
ps1 = [rb(2.6, .52, 1.9, (0, 0, 0), PG, .05), cyly(.66, .06, (.38, .28, -.05), PG2, .02, 64), cyly(.5, .02, (.38, .315, -.05), PG, .01, 64)]
ps1 += [cyly(.13, .05, (-.85, .27, .15), PG2, .015, 32), cyly(.07, .05, (-1.05, .27, .5), PG2, .015, 24), cyly(.07, .05, (-.7, .27, .5), PG2, .015, 24)]
ps1 += [rb(.04, .03, .7, (-1.15 + i * .07, .27, -.5), PG2, .01) for i in range(6)] + [rb(.18, .12, .03, (x, -.05, .955), DK2, .01) for x in (-.7, -.35)] + [rb(2.5, .015, .02, (0, -.12, .955), PG2, .005)]
kit(ps1)

# c6 32비트 패드: 두 손잡이 회색, 왼쪽 십자 단추, 오른쪽 네 단추(세모 초록, 동그라미 빨강, 엑스 파랑, 네모 분홍), 아날로그 둘
DS = mat('ds', 0xc4c3c9, .5); DB = mat('ds_b', 0x55555e, .45)
body = [rb(1.25, .55, .34, (0, .05, 0), DS, .12), capsule(.27, .55, (-.74, -.38, 0), DS, .32), capsule(.27, .55, (.74, -.38, 0), DS, -.32), sph(.38, (-.6, .06, 0), DS, (1, 1, .48)), sph(.38, (.6, .06, 0), DS, (1, 1, .48))]
ds = [fuse(body, DS, .03, 6)] + dpad(-.6, .08, .19, .34, DB, .11)
G_, R_, BL_, PK_ = mat('sym_g', 0x31c48d, .4, 0, .6), mat('sym_r', 0xff4a5a, .4, 0, .6), mat('sym_bl', 0x5a9bff, .4, 0, .6), mat('sym_p', 0xff7ac8, .4, 0, .6)
for x, y in ((.6, .26), (.79, .08), (.6, -.1), (.41, .08)): ds.append(btn(x, y, .19, .085, DB))
tri = [(0, .05), (-.045, -.03), (.045, -.03)]
ds += [prism(tri, .02, (.6, .26, .225), G_, 0, .005), torus_z(.04, .011, (.79, .08, .225), R_), rb(.1, .018, .02, (.6, -.1, .225), BL_, .005, .785), rb(.1, .018, .02, (.6, -.1, .225), BL_, .005, -.785)]
ds += [rb(.075, .014, .02, (.41, .08 + s * .033, .225), PK_, .004) for s in (-1, 1)] + [rb(.014, .075, .02, (.41 + s * .033, .08, .225), PK_, .004) for s in (-1, 1)]
ds += [cylz(.15, .14, (x, -.24, .2), BLK, .04) for x in (-.27, .27)] + [rb(.12, .05, .03, (x, .1, .18), BLK, .02) for x in (-.14, .14)]
ds += [rb(.32, .09, .22, (s * .6, .36, -.03), DB, .04) for s in (-1, 1)]
kit(ds)

# c7 128비트 거치형 본체(검정): 납작한 검은 상자, 왼쪽 위 골, 가운데 띠, 파란 불
P2 = mat('ps2', 0x17171c, .3, .1); P22 = mat('ps2b', 0x2a2b33, .4)
ps2 = [rb(2.4, .6, 1.9, (0, 0, 0), P2, .03), rb(2.42, .05, 1.92, (0, .02, 0), P22, .01)]
ps2 += [rb(.035, .04, 1.86, (-1.12 + i * .06, .31, 0), P22, .01) for i in range(9)]
ps2 += [rb(1.5, .02, .015, (.25, .14, .955), P22, .005), cylz(.035, .02, (-.95, .16, .958), LEDB, .005, 20), rb(.12, .06, .02, (-.95, -.15, .955), P22, .01), rb(.12, .06, .02, (-.75, -.15, .955), P22, .01)]
kit(ps2)

# c8 최신 거치형 본체(세워 둔 것): 가운데 검은 몸체, 양옆 위로 벌어지는 흰 날개, 사이 파란 빛, 받침
PW = mat('ps5w', 0xf3f3f1, .35); PB = mat('ps5b', 0x15161a, .3)
def wing(s):
    p = [(s * .3, -1.3), (s * .42, -1.3), (s * .5, -.4), (s * .62, .5), (s * .78, 1.32), (s * .3, 1.32)]
    if s > 0: p = p[::-1]
    return prism(p, 1.62, (0, 0, 0), PW, 0, .05)
ps5 = [rb(.6, 2.55, 1.5, (0, 0, 0), PB, .05), wing(-1), wing(1), rb(.02, 2.4, 1.52, (-.3, 0, 0), LEDB, .005), rb(.02, 2.4, 1.52, (.3, 0, 0), LEDB, .005), cyly(.42, .06, (0, -1.33, 0), PB, .02, 48)]
kit(ps5)

# c9 하이브리드 휴대용: 검은 화면 본체, 왼쪽 파란 컨트롤러, 오른쪽 빨간 컨트롤러
SW = mat('sw', 0x26272d, .4); JB = mat('jc_b', 0x00b8e0, .45); JR = mat('jc_r', 0xff4a3a, .45)
sw = [rb(1.9, 1.06, .14, (0, 0, 0), SW, .04), rb(1.62, .9, .02, (0, 0, .075), SCRD, .01)]
sw += [rb(.44, 1.06, .2, (s * 1.17, 0, 0), JB if s < 0 else JR, .19) for s in (-1, 1)]
sw += [cylz(.1, .12, (-1.17, .24, .14), DK, .03), cylz(.1, .12, (1.17, -.16, .14), DK, .03)]
sw += [btn(-1.17 + x, -.16 + y, .11, .042, DK) for x, y in ((0, .1), (.1, 0), (0, -.1), (-.1, 0))]
sw += [btn(1.17 + x, .24 + y, .11, .042, DK) for x, y in ((0, .1), (.1, 0), (0, -.1), (-.1, 0))]
kit(sw)

# c10 두 화면 접이식(펼친 상태): 흰 몸체 아래와 위, 화면 둘, 십자 단추와 단추 넷
DW = mat('dsl', 0xf1f1ef, .3); DG = mat('dsl_g', 0xb9bac2, .4)
low = [rb(1.5, 1.05, .14, (0, 0, 0), DW, .07), rb(.78, .6, .02, (0, 0, .075), SCRD, .01), rb(.9, .7, .015, (0, 0, .07), DK, .01)]
low += dpad(-.58, .12, .09, .22, DK2) + [btn(.58 + x, .12 + y, .085, .036, DG) for x, y in ((0, .08), (.08, 0), (0, -.08), (-.08, 0))]
low += [btn(.5, -.28, .085, .025, DG), btn(.62, -.28, .085, .025, DG)]
up = [rb(1.5, 1.05, .12, (0, 1.12, -.02), DW, .07), rb(.9, .7, .015, (0, 1.12, .045), DK, .01), rb(.78, .6, .02, (0, 1.12, .05), SCRB, .01)]
hg = hinge(up, (0, .56, -.02), -.45)
low += [hg, cylz(.07, .1, (0, .56, -.02), DG, .02)]
kit(low)
bpy.context.view_layer.update()

# c11 최신 패드(흰색): 엇갈린 아날로그 배치, 오른쪽 네 색 단추(위 노랑, 오른쪽 빨강, 아래 초록, 왼쪽 파랑)
XW = mat('xb', 0xe9e9e6, .45); XG = mat('xb_g', 0x2b2c31, .45)
body = [rb(1.2, .6, .38, (0, .04, 0), XW, .14), capsule(.3, .5, (-.68, -.36, 0), XW, .36), capsule(.3, .5, (.68, -.36, 0), XW, -.36), sph(.4, (-.56, .05, 0), XW, (1, 1, .5)), sph(.4, (.56, .05, 0), XW, (1, 1, .5))]
xb = [fuse(body, XW, .03, 6), cylz(.15, .14, (-.55, .1, .21), XG, .04), cylz(.15, .14, (.28, -.2, .21), XG, .04), cylz(.19, .02, (-.28, -.2, .2), XG, .01)] + dpad(-.28, -.2, .22, .26, XG)
for (x, y), c in zip(((.56, .29), (.73, .12), (.56, -.05), (.39, .12)), (0xf4c430, 0xe8423c, 0x3cb84a, 0x2f7fe0)):
    xb.append(btn(x, y, .21, .072, mat('xb%x' % c, c, .35, 0, .4)))
xb += [cylz(.08, .03, (0, .27, .22), XG, .01), btn(-.14, .1, .21, .03, XG), btn(.14, .1, .21, .03, XG)] + [rb(.36, .1, .24, (s * .58, .38, -.05), XW, .04, -s * .15) for s in (-1, 1)]
kit(xb)

# c12 64비트 패드: 세 갈래 손잡이 회색, 가운데 아날로그, 파랑 초록 단추와 노란 단추 넷, 빨간 시작 단추
N6 = mat('n64', 0x9a9aa6, .5)
body = [rb(1.7, .5, .3, (0, .15, 0), N6, .14), sph(.36, (-.7, .12, 0), N6, (1, 1, .42)), sph(.36, (.7, .12, 0), N6, (1, 1, .42)),
        capsule(.21, .45, (-.76, -.32, 0), N6, .18), capsule(.21, .5, (0, -.32, 0), N6), capsule(.21, .45, (.76, -.32, 0), N6, -.18)]
n6 = [fuse(body, N6, .03, 6), cyly(.11, .06, (0, .05, .17), N6, .02, 24), cylz(.12, .1, (0, .02, .17), MID, .03)] + dpad(-.68, .18, .18, .28, DK2)
n6 += [btn(.52, .02, .17, .07, mat('n_a', 0x2f62d6, .4)), btn(.38, .17, .17, .07, mat('n_b', 0x2a9a4c, .4)), btn(0, .3, .17, .05, mat('n_s', 0xd8343c, .4))]
n6 += [btn(.78 + x, .2 + y, .17, .045, mat('n_c', 0xf2c230, .4)) for x, y in ((0, .1), (.1, 0), (0, -.1), (-.1, 0))]
kit(n6)

LIM = int(os.environ.get('LIM', '900'))
for o in list(bkit.col.objects):
    if o.type == 'MESH' and len(o.data.polygons) > LIM:
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        d = o.modifiers.new('d', 'DECIMATE'); d.ratio = LIM / len(o.data.polygons); bpy.ops.object.modifier_apply(modifier='d')
NAMES = ['세로형 흑백 휴대용', '가로형 휴대용', '8비트 본체', '8비트 패드', '16비트 패드', '32비트 본체', '32비트 패드', '128비트 본체', '최신 본체', '하이브리드', '두 화면 접이식', '최신 패드', '64비트 패드']
for i, e in enumerate(C):
    bpy.context.view_layer.update(); print(i, NAMES[i])

if bkit.PRE:
    for i, e in enumerate(C): e.location = ((i % 5 - 2) * 3.3, 0, (1 - i // 5) * 3.2)
    w = bpy.data.worlds.new('w'); bkit.S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.02, .022, .04, 1)
    for loc, en, c in (((-6, -10, 8), 2000, (1, .97, .92)), ((8, -6, -2), 700, (.5, .7, 1))):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = en; l.color = c; l.size = 8; o = bpy.data.objects.new('l', l); bkit.col.objects.link(o); o.location = loc
        o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 17.5; co = bpy.data.objects.new('c', cam); bkit.col.objects.link(co)
    co.location = (0, -20, 6); co.rotation_euler = (math.radians(73), 0, 0); bkit.S.camera = co
    S_ = bkit.S; S_.render.engine = 'CYCLES'; S_.cycles.samples = 40; S_.cycles.use_denoising = True; S_.render.resolution_x = 1500; S_.render.resolution_y = 950
    S_.render.filepath = os.path.join(bkit.PRE, 'consoles.png'); bpy.ops.render.render(write_still=True)
    for e in C: e.location = (0, 0, 0)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=os.path.join(bkit.OUT, 'consoles.glb'), export_apply=True, export_yup=True, use_selection=True)
print('done')
