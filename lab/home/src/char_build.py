# lab/home 캐릭터를 Blender(bpy)로 만든다: 찰흙 인형 느낌의 한 덩어리 몸, 앞머리, 둥근 안경, 검은 후드, 흰 운동화.
# 쓰는 법: python3 char_build.py [render.png] [out.glb]
import bpy, bmesh, math, sys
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
    glass=mat('glass', (.02, .02, .025), .25, .6), eye=mat('eye', (.008, .008, .01), .12), mouth=mat('mouth', (.42, .14, .12), .5),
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
    d = o.modifiers.new('d', 'DECIMATE'); d.ratio = .35; bpy.ops.object.modifier_apply(modifier='d')
    bpy.ops.object.shade_smooth(); o.data.materials.clear(); o.data.materials.append(m); return o


def simple(o, name, m):
    o.name = name; sel([o]); bpy.ops.object.transform_apply(location=False, rotation=True, scale=True); bpy.ops.object.shade_smooth(); o.data.materials.clear(); o.data.materials.append(m); return o


HZ = 2.02  # 머리 가운데 높이. 얼굴은 -Y 를 본다
# 피부: 머리, 볼, 귀, 코, 목, 손
skin = [sph((0, 0, HZ), (.5, .47, .5)), sph((0, -.02, HZ - .16), (.47, .44, .36)), sph((-.5, .02, HZ - .04), (.06, .09, .11)), sph((.5, .02, HZ - .04), (.06, .09, .11)),
        sph((0, -.47, HZ - .1), (.055, .06, .05)), sph((0, .02, 1.52), (.15, .15, .18)), sph((-.6, -.08, .8), (.1, .1, .115)), sph((.6, -.08, .8), (.1, .1, .115))]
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
    simple(sph((sx * .18, -.455, HZ - .02), (.042, .02, .055), 20), 'eye' + ('L' if sx < 0 else 'R'), M['eye'])
    b = sph((sx * .18, -.455, HZ + .12), (.075, .018, .016), 16); b.rotation_euler = (0, sx * .12, sx * -.2); simple(b, 'brow' + ('L' if sx < 0 else 'R'), M['hair'])
cu = bpy.data.curves.new('m', 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('BEZIER'); sp.bezier_points.add(2)
for p, co in zip(sp.bezier_points, [(-.1, -.43, HZ - .24), (0, -.455, HZ - .285), (.1, -.43, HZ - .24)]): p.co = co; p.handle_left_type = p.handle_right_type = 'AUTO'
cu.bevel_depth = .013; cu.bevel_resolution = 4; cu.use_fill_caps = True; mo = bpy.data.objects.new('mouth', cu); col.objects.link(mo); sel([mo]); bpy.ops.object.convert(target='MESH'); simple(bpy.context.object, 'mouth', M['mouth'])

# 안경: 둥근 테 둘, 다리, 코걸이
gl = []
for sx in (-1, 1):
    bpy.ops.mesh.primitive_torus_add(major_radius=.135, minor_radius=.013, major_segments=40, minor_segments=10, location=(sx * .18, -.5, HZ - .02), rotation=(math.pi / 2, 0, 0)); gl.append(bpy.context.object)
    bpy.ops.mesh.primitive_cylinder_add(radius=.011, depth=.5, vertices=10, location=(sx * .4, -.26, HZ - .0), rotation=(math.pi / 2, 0, sx * .36)); gl.append(bpy.context.object)
bpy.ops.mesh.primitive_cylinder_add(radius=.011, depth=.1, vertices=10, location=(0, -.5, HZ), rotation=(0, math.pi / 2, 0)); gl.append(bpy.context.object)
sel(gl); bpy.ops.object.join(); simple(bpy.context.object, 'glasses', M['glass'])

# 후드: 몸통, 어깨, 팔, 목 둘레의 후드 말림, 아랫단
hood = [sph((0, 0, 1.2), (.41, .31, .4)), sph((0, -.01, .98), (.4, .3, .3)), sph((-.36, 0, 1.36), (.17, .17, .16)), sph((.36, 0, 1.36), (.17, .17, .16))]
for sx in (-1, 1): hood += chain((sx * .44, 0, 1.32), (sx * .6, -.07, .9), .135, .115, 9)
bpy.ops.mesh.primitive_torus_add(major_radius=.27, minor_radius=.1, location=(0, .07, 1.5), rotation=(.3, 0, 0)); hood.append(bpy.context.object)
hood.append(sph((0, .3, 1.42), (.26, .16, .2)))
bpy.ops.mesh.primitive_torus_add(major_radius=.37, minor_radius=.055, location=(0, -.005, .82)); bpy.context.object.scale = (1, .76, 1); hood.append(bpy.context.object)
for sx in (-1, 1): bpy.ops.mesh.primitive_torus_add(major_radius=.105, minor_radius=.03, location=(sx * .598, -.068, .9), rotation=(.1, sx * .28, 0)); hood.append(bpy.context.object)
fuse(hood, 'hoodie', M['hood'], .02, 8)
for sx in (-1, 1):  # 후드 끈
    bpy.ops.mesh.primitive_cylinder_add(radius=.012, depth=.26, vertices=10, location=(sx * .09, -.315, 1.27), rotation=(.1, 0, sx * .05)); simple(bpy.context.object, 'cord' + ('L' if sx < 0 else 'R'), M['cord'])

# 바지와 신발
legs = [sph((0, 0, .8), (.37, .27, .2))]
for sx in (-1, 1): legs += chain((sx * .19, 0, .76), (sx * .2, 0, .22), .17, .135, 10)
fuse(legs, 'pants', M['pants'], .02, 8)
for sx in (-1, 1):
    fuse([sph((sx * .2, -.08, .12), (.16, .25, .12)), sph((sx * .2, -.2, .1), (.15, .15, .1))], 'shoe' + ('L' if sx < 0 else 'R'), M['shoe'], .015, 6)
    so = sph((sx * .2, -.1, .035), (.165, .275, .045), 24); simple(so, 'sole' + ('L' if sx < 0 else 'R'), M['sole'])

# 받침
bpy.ops.mesh.primitive_cylinder_add(radius=.95, depth=.08, vertices=64, location=(0, 0, -.045)); simple(bpy.context.object, 'base', M['base'])
bpy.ops.mesh.primitive_torus_add(major_radius=.95, minor_radius=.018, major_segments=64, location=(0, 0, 0)); simple(bpy.context.object, 'ring', M['ring'])

out_png = sys.argv[1] if len(sys.argv) > 1 else ''
out_glb = sys.argv[2] if len(sys.argv) > 2 else ''
if out_glb:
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
