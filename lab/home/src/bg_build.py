# lab/home 배경에 떠다니는 물체 14종을 Blender(bpy)로 만든다. 아이템, 캐릭터와 같은 무광 찰흙 결.
# 물체마다 빈 객체 k0 ~ k13 아래에 메시를 둔다(bg.js 의 mk[k] 와 같은 순서, 같은 크기).
# 쓰는 법: python3 bg_build.py 출력폴더 [미리보기폴더]
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import bkit
from bkit import *
bkit.setout(sys.argv[1] if len(sys.argv) > 1 else '../items', sys.argv[2] if len(sys.argv) > 2 else '')


def cyly(r, h, pos, m, bev=None, n=40):
    """세로(y) 축 원기둥"""
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=n, location=B(*pos))
    return fin(bpy.context.object, m, min(bev if bev is not None else h * .3, h / 2 - .002, r * .5), 4)


def rb(w, h, d, pos, m, bev=.06, rz=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=B(*pos)); o = bpy.context.object; o.scale = (w, d, h); o.rotation_euler = (0, -rz, 0)
    return fin(o, m, min(bev, w / 2 - .003, h / 2 - .003, d / 2 - .003), 5)


K = []


def kit(objs):
    e = bpy.data.objects.new('k%d' % len(K), None); bkit.col.objects.link(e)
    for o in objs: o.parent = e
    K.append(e)


reset()
SHELL = mat('shell', 0xdde1ec, .5); SHELL2 = mat('shell2', 0xb9bfd0, .55); DK = mat('dark', 0x1c1e26, .5); WH = mat('white', 0xf4f4f0, .5)
RED, BLU, YEL, GRN, ORG = mat('red', 0xff5b5b, .45), mat('blue', 0x4f8dff, .45), mat('yel', 0xffd24a, .45), mat('grn', 0x34d28c, .45), mat('org', 0xff9a3d, .45)
SCR = mat('screen', 0x2a3350, .3, 0, 1.2); SCR2 = mat('screen2', 0x1d3a2a, .3, 0, 1.0); LED = mat('led', 0x9fb6ff, .3, 0, 3); STEEL = mat('steel', 0xcfd6ff, .2, .9)

# k0 십자 단추
kit([fuse([rb(1.5, .5, .32, (0, 0, 0), DK), rb(.5, 1.5, .32, (0, 0, 0), DK)], DK, .025, 6)])
# k1 패드
p = []
for sx in (-1, 1): p += [capsule(.48, .0, (sx * .5, -.05, 0), SHELL), capsule(.3, .5, (sx * .72, -.32, 0), SHELL, sx * .35)]
kit([fuse([capsule(.42, 1.0, (0, .05, 0), SHELL, math.pi / 2)] + p, SHELL, .03, 8), cylz(.17, .16, (-.6, .1, .44), DK), cylz(.17, .16, (.6, .1, .44), DK),
     sph(.08, (-.2, .2, .44), RED), sph(.08, (.2, .2, .44), BLU)])
# k2 조이스틱
kit([cyly(.62, .22, (0, 0, 0), DK), cyly(.07, .85, (0, .5, 0), SHELL2, .02, 16), sph(.24, (0, 1, 0), RED)])
# k3 주사위
d = rb(1, 1, 1, (0, 0, 0), WH, .2)
kit([d] + [sph(.1, p_, DK, (1, 1, .45)) for p_ in ((0, 0, .5), (.26, .26, .5), (-.26, -.26, .5))])
# k4 영화 릴 (앞뒤 축)
def holed(z):
    pl = cylz(.95, .1, (0, 0, z), STEEL, 0, 56)
    for i in range(5):
        a_ = math.pi / 2 + i * math.pi * 2 / 5; hh_ = cylz(.22, .5, (math.cos(a_) * .58, math.sin(a_) * .58, z), STEEL, 0, 32)
        b_ = pl.modifiers.new('x', 'BOOLEAN'); b_.operation = 'DIFFERENCE'; b_.object = hh_
        bpy.ops.object.select_all(action='DESELECT'); pl.select_set(True); bpy.context.view_layer.objects.active = pl; bpy.ops.object.modifier_apply(modifier='x'); bpy.data.objects.remove(hh_, do_unlink=True)
    bv_ = pl.modifiers.new('b', 'BEVEL'); bv_.width = .02; bv_.segments = 2; bpy.ops.object.modifier_apply(modifier='b'); bpy.ops.object.shade_flat(); return pl


kit([holed(.16), holed(-.16), cylz(.3, .42, (0, 0, 0), ORG), cylz(.7, .2, (0, 0, 0), DK, .04, 48)])
# k5 슬레이트
bar = rb(1.6, .22, .1, (-.05, .68, 0), DK, .03, .28)
stripes = [rb(.18, .2, .02, (-.05 + math.cos(.28) * (i - 1.5) * .38, .68 + math.sin(.28) * (i - 1.5) * .38, .06), WH, .01, .28) for i in range(4)]
kit([rb(1.6, 1, .1, (0, 0, 0), DK, .04), rb(1.4, .06, .02, (0, .1, .06), WH, .01), rb(1.4, .06, .02, (0, -.2, .06), WH, .01), bar] + stripes)
# k6 고리
kit([torus_z(.7, .2, (0, 0, 0), YEL)])
# k7 뿔(사면 피라미드)
bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=.6, radius2=0, depth=1.2, location=B(0, 0, 0)); kit([fin(bpy.context.object, BLU, .08, 4)])
# k8 책
kit([rb(1.1, 1.5, .22, (0, 0, 0), RED, .05), rb(1.02, 1.42, .2, (.05, 0, 0), WH, .03)])
# k9 휴대용 게임기
grips = []
for sx in (-1, 1): grips += [rb(.55, 1, .14, (sx * 1.02, 0, 0), SHELL, .05), sph(.5, (sx * 1.3, 0, 0), SHELL, (.9, 1, .16))]
kit([fuse([rb(1.5, 1, .14, (0, 0, 0), SHELL, .05)] + grips, SHELL, .02, 6), rb(1.36, .86, .03, (0, 0, .075), SCR, .02),
     rb(.3, .09, .06, (-1.12, .1, .09), DK, .02), rb(.09, .3, .06, (-1.12, .1, .09), DK, .02), cylz(.1, .08, (-1.1, -.28, .08), DK)] +
    [sph(.06, (1.12 + x, .12 + y, .09), m_, (1, 1, .6)) for x, y, m_ in ((0, .13, RED), (.13, 0, BLU), (0, -.13, YEL), (-.13, 0, GRN))])
# k10 거치형 게임기
kit([rb(1.9, .34, 1.4, (0, 0, 0), SHELL, .08), rb(1.92, .04, 1.42, (0, 0, 0), DK, .01), rb(.9, .03, .03, (-.3, .06, .71), LED, .01), cylz(.05, .03, (.7, .06, .71), mat('led2', 0x34d28c, .3, 0, 3), .01, 16)])
# k11 카트리지
kit([rb(1.1, 1.25, .2, (0, 0, 0), SHELL2, .06), rb(.8, .16, .2, (0, -.7, 0), SHELL2, .04), rb(.84, .7, .03, (0, .12, .11), ORG, .02), rb(.84, .1, .03, (0, -.36, .11), DK, .01)])
# k12 디스크
dc = cylz(.9, .03, (0, 0, 0), STEEL, .01, 64); h = cylz(.2, .3, (0, 0, 0), STEEL, 0, 32)
bo = dc.modifiers.new('x', 'BOOLEAN'); bo.operation = 'DIFFERENCE'; bo.object = h
bpy.ops.object.select_all(action='DESELECT'); dc.select_set(True); bpy.context.view_layer.objects.active = dc; bpy.ops.object.modifier_apply(modifier='x'); bpy.data.objects.remove(h, do_unlink=True)
hb = cylz(.2, .035, (0, 0, 0), DK, .01, 32); hh = cylz(.09, .3, (0, 0, 0), DK, 0, 24)
bo = hb.modifiers.new('x', 'BOOLEAN'); bo.operation = 'DIFFERENCE'; bo.object = hh
bpy.ops.object.select_all(action='DESELECT'); hb.select_set(True); bpy.context.view_layer.objects.active = hb; bpy.ops.object.modifier_apply(modifier='x'); bpy.data.objects.remove(hh, do_unlink=True)
for o_ in (dc, hb):
    bpy.ops.object.select_all(action='DESELECT'); o_.select_set(True); bpy.context.view_layer.objects.active = o_; bpy.ops.object.shade_flat()
kit([dc, hb])
# k13 옛 휴대용 게임기
kit([rb(1.05, 1.7, .22, (0, 0, 0), SHELL, .1), rb(.8, .66, .03, (0, .38, .12), SCR2, .02), rb(.3, .09, .05, (-.24, -.3, .12), DK, .02), rb(.09, .3, .05, (-.24, -.3, .12), DK, .02),
     sph(.075, (.2, -.36, .12), mat('pink', 0xff5b8a, .45), (1, 1, .6)), sph(.075, (.38, -.24, .12), mat('pink', 0xff5b8a, .45), (1, 1, .6))])

if bkit.PRE:  # 미리보기: 한 줄로 늘어놓기
    for i, e in enumerate(K): e.location = ((i % 7 - 3) * 2.6, 0, (1 - i // 7) * 2.6 - 1.3)
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.export_scene.gltf(filepath='/tmp/bgkit-lay.glb', export_yup=True, use_selection=True)
    w = bpy.data.worlds.new('w'); bkit.S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.012, .014, .03, 1)
    l = bpy.data.lights.new('l', 'SUN'); l.energy = 3; o = bpy.data.objects.new('l', l); bkit.col.objects.link(o); o.rotation_euler = (.9, .2, -.4)
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 19; co = bpy.data.objects.new('c', cam); bkit.col.objects.link(co); co.location = (0, -20, 0); co.rotation_euler = (math.pi / 2, 0, 0); bkit.S.camera = co
    S_ = bkit.S; S_.render.engine = 'CYCLES'; S_.cycles.samples = 32; S_.cycles.use_denoising = True; S_.render.resolution_x = 1200; S_.render.resolution_y = 520
    S_.render.filepath = os.path.join(bkit.PRE, 'bgkit.png'); bpy.ops.render.render(write_still=True)
    for e in K: e.location = (0, 0, 0)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=os.path.join(bkit.OUT, 'bgkit.glb'), export_apply=True, export_yup=True, use_selection=True)
print('done')
