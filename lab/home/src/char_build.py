# lab/home 캐릭터를 Blender(bpy)로 만든다: 찰흙 인형 느낌의 한 덩어리 몸, 앞머리, 검은 후드, 흰 운동화.
# 쓰는 법: python3 char_build.py [render.png] [out.glb]
import bpy, bmesh, math, sys, os
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
col = S.collection


def mat(name, rgb, rough=.6, metal=0, sss=0, emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if sss and 'Subsurface Weight' in b.inputs: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (1, .35, .2); b.inputs['Subsurface Scale'].default_value = .06
    if emit and 'Emission Color' in b.inputs: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = 1.5
    return m


M = dict(
    skin=mat('skin', (.78, .5, .38), .5, 0, .35), hair=mat('hair', (.012, .012, .016), .38), hood=mat('hood', (.022, .024, .03), .82),
    pants=mat('pants', (.06, .066, .085), .75), shoe=mat('shoe', (.9, .9, .88), .45), sole=mat('sole', (1, .28, .1), .5),
    tee=mat('tee', (.82, .82, .8), .8), acc=mat('acc', (1, .42, .12), .45), dark=mat('dark', (.03, .03, .04), .4), eye=mat('eye', (.008, .008, .01), .12), mouth=mat('mouth', (.42, .14, .12), .5),
    cord=mat('cord', (.85, .85, .83), .6), base=mat('base', (.03, .034, .05), .7), ring=mat('ring', (1, .6, .25), .4, 0, 0, (1, .5, .15)))


def sel(objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]


def sph(loc, sc, seg=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, location=loc)
    o = bpy.context.object; o.scale = sc if isinstance(sc, tuple) else (sc, sc, sc); return o


def chain(a, b, ra, rb, n=10):
    a, b = Vector(a), Vector(b); return [sph(tuple(a.lerp(b, i / (n - 1))), ra + (rb - ra) * i / (n - 1), 20) for i in range(n)]


def fuse(objs, name, m, voxel=.022, smooth=10):
    sel(objs); bpy.ops.object.join(); o = bpy.context.object; o.name = name
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; r.use_smooth_shade = True
    s = o.modifiers.new('s', 'SMOOTH'); s.factor = .8; s.iterations = smooth
    bpy.ops.object.modifier_apply(modifier='r'); bpy.ops.object.modifier_apply(modifier='s')
    d = o.modifiers.new('d', 'DECIMATE'); d.ratio = float(os.environ.get('DEC', .35)); bpy.ops.object.modifier_apply(modifier='d')
    bpy.ops.object.shade_smooth(); o.data.materials.clear(); o.data.materials.append(m); return o


def simple(o, name, m):
    o.name = name; sel([o]); bpy.ops.object.transform_apply(location=False, rotation=True, scale=True); bpy.ops.object.shade_smooth(); o.data.materials.clear(); o.data.materials.append(m); return o


ST = int(os.environ.get('ST', 4))  # 성장 단계 0~4: 0 흰 티, 1 후드와 패드, 2 가방과 배지, 3 헤드폰, 4 완성(손 들기, 고리 빛)
HZ = 2.02  # 머리 가운데 높이. 얼굴은 -Y 를 본다
POSE = os.environ.get('POSE', '')  # '' 서기, type 작업대 앞에 앉아 타자(윗몸을 DZ 만큼 내리고 의자), walk 다리를 따로(걷기용, 엉덩이에서 돌림)
DZ = .25 if POSE == 'type' else 0
# 피부: 머리, 볼, 귀, 코, 목, 손
skin = [sph((0, 0, HZ), (.5, .47, .5)), sph((0, -.02, HZ - .16), (.47, .44, .36)), sph((-.5, .02, HZ - .04), (.06, .09, .11)), sph((.5, .02, HZ - .04), (.06, .09, .11)),
        sph((0, -.47, HZ - .1), (.055, .06, .05)), sph((0, .02, 1.52), (.15, .15, .18)), ]
fuse(skin, 'skin', M['skin'], .02, 8)

# 머리카락: 큰 덮개를 비스듬히 잘라 이마를 드러내고, 앞머리와 옆, 뒤 덩어리를 붙인다
cap = sph((0, .04, HZ + .06), (.56, .54, .5), 40)
sel([cap]); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.bisect(plane_co=(0, -.2, HZ + .2), plane_no=(0, -.7, -.7), use_fill=True, clear_outer=True); bpy.ops.object.mode_set(mode='OBJECT')
hair = [cap]
for i in range(9):  # 앞머리 술
    t = (i - 4) / 4; a = t * 1.05
    hair.append(sph((math.sin(a) * .47, -math.cos(a) * .44 + .01, HZ + .2 - abs(t) * .05 + (.02 if i % 2 else 0)), (.11, .07, .15 + (.03 if i % 3 == 0 else 0)), 16))
for sx in (-1, 1): hair += [sph((sx * .49, .04, HZ + .12), (.07, .15, .13), 16), sph((sx * .36, .34, HZ - .08), (.2, .2, .3), 16)]
hair += [sph((0, .43, HZ - .1), (.34, .16, .34), 16), sph((.12, -.12, HZ + .52), (.2, .2, .09), 16), sph((-.2, .1, HZ + .52), (.2, .22, .08), 16)]
fuse(hair, 'hair', M['hair'], .02, 6)

# 눈, 눈썹, 입
for sx in (-1, 1):
    simple(sph((sx * .18, -.455, HZ - .02), (.05, .022, .066), 20), 'eye' + ('L' if sx < 0 else 'R'), M['eye'])
    b = sph((sx * .18, -.455, HZ + .12), (.075, .018, .016), 16); b.rotation_euler = (0, sx * .12, sx * -.2); simple(b, 'brow' + ('L' if sx < 0 else 'R'), M['hair'])
cu = bpy.data.curves.new('m', 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('BEZIER'); sp.bezier_points.add(2)
for p, co in zip(sp.bezier_points, [(-.1, -.43, HZ - .25 + ST * .004), (0, -.455, HZ - .258 - ST * .009), (.1, -.43, HZ - .25 + ST * .004)]): p.co = co; p.handle_left_type = p.handle_right_type = 'AUTO'
cu.bevel_depth = .013; cu.bevel_resolution = 4; cu.use_fill_caps = True; mo = bpy.data.objects.new('mouth', cu); col.objects.link(mo); sel([mo]); bpy.ops.object.convert(target='MESH'); simple(bpy.context.object, 'mouth', M['mouth'])

# 후드: 몸통, 어깨, 팔, 목 둘레의 후드 말림, 아랫단
hood = [sph((0, 0, 1.2), (.41, .31, .4)), sph((0, -.01, .98), (.4, .3, .3)), sph((-.36, 0, 1.36), (.17, .17, .16)), sph((.36, 0, 1.36), (.17, .17, .16))]
HAND = {}
for sx in (-1, 1):
    e = (sx * .78, -.1, 1.72) if (ST >= 4 and sx > 0) else ((sx * .5, -.3, 1.02) if (ST >= 1 and ST < 4 and sx > 0) else (sx * .6, -.07, .9))
    if POSE == 'type': e = (sx * .26, -.64, 1.07)
    HAND[sx] = e
    hood += chain((sx * .44, 0, 1.32), e, .135, .115, 9)
if ST >= 1:
    bpy.ops.mesh.primitive_torus_add(major_radius=.27, minor_radius=.1, location=(0, .07, 1.5), rotation=(.3, 0, 0)); hood.append(bpy.context.object)
    hood.append(sph((0, .3, 1.42), (.26, .16, .2)))
bpy.ops.mesh.primitive_torus_add(major_radius=.37, minor_radius=.055, location=(0, -.005, .82)); bpy.context.object.scale = (1, .76, 1); hood.append(bpy.context.object)
fuse(hood, 'hoodie', M['hood'] if ST >= 1 else M['tee'], .02, 8)
for sx in ((-1, 1) if ST >= 1 else ()):  # 후드 끈
    bpy.ops.mesh.primitive_cylinder_add(radius=.012, depth=.26, vertices=10, location=(sx * .09, -.315, 1.27), rotation=(.1, 0, sx * .05)); simple(bpy.context.object, 'cord' + ('L' if sx < 0 else 'R'), M['cord'])


# 손과 단계별 장비
for sx in (-1, 1):
    e = HAND[sx]; d = (Vector(e) - Vector((sx * .44, 0, 1.32))).normalized() * .1
    simple(sph(tuple(Vector(e) + d), (.105, .105, .115), 20), 'hand' + ('L' if sx < 0 else 'R'), M['skin'])
if 1 <= ST < 4 and POSE != 'type':  # 게임패드를 든 손(주요 역량 = 기획자의 작업대, 그 위 게이머의 시선 패드를 집어 든다. 형락 님 12/10 "별은 좀 그래", 카드 선택 "기획자의 작업대")
    C = Vector((.46, -.47, 1.08)); pb = []
    bpy.ops.mesh.primitive_cube_add(size=1, location=C); o = bpy.context.object; o.scale = (.3, .085, .12); pb.append(o)
    for sx in (-1, 1): pb.append(sph(tuple(C + Vector((sx * .135, .005, -.055))), (.075, .06, .085)))
    fuse(pb, 'pad', mat('padb', (.15, .16, .2), .42), .012, 6)
    for i, (dx, dz, c) in enumerate([(.1, .032, (1, .32, .32)), (.132, 0, (.3, .78, 1)), (.1, -.032, (1, .82, .25)), (.068, 0, (.3, .88, .5))]):
        simple(sph(tuple(C + Vector((dx, -.078, dz))), (.017, .012, .017), 12), 'pbtn%d' % i, mat('pb%d' % i, c, .35, 0, 0, c))
    for k, sc in enumerate(((.052, .012, .017), (.017, .012, .052))):
        bpy.ops.mesh.primitive_cube_add(size=1, location=tuple(C + Vector((-.1, -.08, 0)))); o = bpy.context.object; o.scale = sc; simple(o, 'pdp%d' % k, M['dark'])
if ST >= 2:  # 가방 끈과 가슴 배지
    for sx in (-1, 1):
        bpy.ops.mesh.primitive_torus_add(major_radius=.3, minor_radius=.035, location=(sx * .25, .0, 1.2), rotation=(0, math.pi / 2, 0)); bpy.context.object.scale = (1, 1.02, 1.05); simple(bpy.context.object, 'strap' + ('L' if sx < 0 else 'R'), M['pants'])
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, .36, 1.15)); o = bpy.context.object; o.scale = (.5, .22, .56); bv = o.modifiers.new('b', 'BEVEL'); bv.width = .08; bv.segments = 5; sel([o]); bpy.ops.object.modifier_apply(modifier='b'); simple(o, 'bag', M['pants'])
    bpy.ops.mesh.primitive_cylinder_add(radius=.06, depth=.02, vertices=24, location=(-.2, -.3, 1.3), rotation=(math.pi / 2 - .15, 0, 0)); simple(bpy.context.object, 'badge', M['acc'])
if ST >= 3:  # 헤드폰
    bpy.ops.mesh.primitive_torus_add(major_radius=.56, minor_radius=.03, location=(0, .04, HZ + .06), rotation=(0, math.pi / 2, math.pi / 2)); o = bpy.context.object; simple(o, 'band', M['dark'])
    for sx in (-1, 1):
        bpy.ops.mesh.primitive_cylinder_add(radius=.15, depth=.1, vertices=28, location=(sx * .56, .04, HZ - .04), rotation=(0, math.pi / 2, 0)); simple(bpy.context.object, 'cup' + ('L' if sx < 0 else 'R'), M['dark'])
        bpy.ops.mesh.primitive_torus_add(major_radius=.1, minor_radius=.015, location=(sx * .615, .04, HZ - .04), rotation=(0, math.pi / 2, 0)); simple(bpy.context.object, 'cupr' + ('L' if sx < 0 else 'R'), M['acc'])

# 바지와 신발
if POSE == 'type':  # 의자에 앉음: 허벅지는 앞으로, 정강이는 아래로, 둥근 의자
    legs = [sph((0, 0, .55), (.37, .27, .2))]
    for sx in (-1, 1): legs += chain((sx * .19, 0, .52), (sx * .2, -.42, .5), .17, .15, 8) + chain((sx * .2, -.44, .48), (sx * .2, -.46, .17), .145, .135, 7)
    fuse(legs, 'pants', M['pants'], .02, 8)
    for sx in (-1, 1):
        fuse([sph((sx * .2, -.54, .12), (.16, .25, .12)), sph((sx * .2, -.66, .1), (.15, .15, .1))], 'shoe' + ('L' if sx < 0 else 'R'), M['shoe'], .015, 6)
        so = sph((sx * .2, -.56, .035), (.165, .275, .045), 24); simple(so, 'sole' + ('L' if sx < 0 else 'R'), M['sole'])
    bpy.ops.mesh.primitive_cylinder_add(radius=.34, depth=.08, vertices=40, location=(0, .04, .36)); simple(bpy.context.object, 'stoolS', M['acc'])
    bpy.ops.mesh.primitive_cylinder_add(radius=.05, depth=.32, vertices=16, location=(0, .04, .18)); simple(bpy.context.object, 'stoolP', M['dark'])
    bpy.ops.mesh.primitive_cylinder_add(radius=.26, depth=.04, vertices=32, location=(0, .04, .02)); simple(bpy.context.object, 'stoolB', M['dark'])
elif POSE == 'walk':  # 걷기: 엉덩이 덩어리와 다리 둘을 따로(웹에서 엉덩이 높이를 축으로 흔든다)
    fuse([sph((0, 0, .8), (.37, .27, .2))], 'pants', M['pants'], .02, 8)
    for sx in (-1, 1): fuse(chain((sx * .19, 0, .76), (sx * .2, 0, .22), .17, .135, 10), 'leg' + ('L' if sx < 0 else 'R'), M['pants'], .02, 8)
    for sx in (-1, 1):
        fuse([sph((sx * .2, -.08, .12), (.16, .25, .12)), sph((sx * .2, -.2, .1), (.15, .15, .1))], 'shoe' + ('L' if sx < 0 else 'R'), M['shoe'], .015, 6)
        so = sph((sx * .2, -.1, .035), (.165, .275, .045), 24); simple(so, 'sole' + ('L' if sx < 0 else 'R'), M['sole'])
else:
    legs = [sph((0, 0, .8), (.37, .27, .2))]
    for sx in (-1, 1): legs += chain((sx * .19, 0, .76), (sx * .2, 0, .22), .17, .135, 10)
    fuse(legs, 'pants', M['pants'], .02, 8)
    for sx in (-1, 1):
        fuse([sph((sx * .2, -.08, .12), (.16, .25, .12)), sph((sx * .2, -.2, .1), (.15, .15, .1))], 'shoe' + ('L' if sx < 0 else 'R'), M['shoe'], .015, 6)
        so = sph((sx * .2, -.1, .035), (.165, .275, .045), 24); simple(so, 'sole' + ('L' if sx < 0 else 'R'), M['sole'])
if DZ:  # 앉은 자세: 다리, 의자, 받침 말고 윗몸 전체를 내린다
    for o in list(bpy.data.objects):
        if o.type == 'MESH' and not o.name.startswith(('pants', 'leg', 'shoe', 'sole', 'stool', 'base', 'ring')): o.location.z -= DZ

# 받침
bpy.ops.mesh.primitive_cylinder_add(radius=.95, depth=.08, vertices=64, location=(0, 0, -.045)); simple(bpy.context.object, 'base', M['base'])
bpy.ops.mesh.primitive_torus_add(major_radius=.95, minor_radius=.018, major_segments=64, location=(0, 0, 0)); simple(bpy.context.object, 'ring', M['ring'] if ST >= 4 else M['base'])

out_png = sys.argv[1] if len(sys.argv) > 1 else ''
out_glb = sys.argv[2] if len(sys.argv) > 2 else ''
if out_glb:
    for nm in ('base', 'ring'): o = bpy.data.objects.get(nm); o and bpy.data.objects.remove(o, do_unlink=True)
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.export_scene.gltf(filepath=out_glb, export_apply=True, export_yup=True)
if out_png:
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.012, .014, .03, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1

    def light(loc, energy, rgb, size):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = energy; l.color = rgb; l.size = size; o = bpy.data.objects.new('l', l); col.objects.link(o); o.location = loc
        d = Vector((0, 0, 1.2)) - Vector(loc); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    light((-2.6, -3.6, 3.6), 380, (1, .95, .9), 3); light((3.4, -1.6, 2.2), 160, (.55, .7, 1), 3); light((2.2, 3.2, 3.4), 520, (.3, .62, 1), 2); light((-3, 2.6, 1.6), 260, (1, .5, .2), 2)
    cam = bpy.data.cameras.new('c'); cam.lens = 70; co = bpy.data.objects.new('c', cam); col.objects.link(co); co.location = (1.5, -6.9, 2.0)
    co.rotation_euler = (Vector((0, 0, 1.12)) - co.location).to_track_quat('-Z', 'Y').to_euler(); S.camera = co
    S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = 96; S.cycles.use_denoising = True
    S.render.resolution_x = 900; S.render.resolution_y = 1100; S.render.filepath = out_png; S.view_settings.view_transform = 'Filmic' if 'Filmic' in [i.identifier for i in type(S.view_settings).bl_rna.properties['view_transform'].enum_items] else S.view_settings.view_transform
    bpy.ops.render.render(write_still=True)
print('done')
