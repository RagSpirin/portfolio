# items_build.py, bg_build.py 가 같이 쓰는 Blender 도구: 둥근 판, 원기둥, 캡슐, 다각형 판, 합치기, 내보내기.
# 좌표는 item.js 의 three.js 좌표(x 오른쪽, y 위, z 앞)로 적고 B()로 Blender 좌표(x, -z, y)로 바꾼다.
import bpy, bmesh, math, sys, os
from mathutils import Vector

OUT, PRE = '.', ''


def setout(o, p=''):
    global OUT, PRE
    OUT, PRE = o, p; os.makedirs(o, exist_ok=True)


def B(x, y, z): return (x, -z, y)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    global S, col, MATS
    S = bpy.context.scene; col = S.collection; MATS = {}


def mat(name, rgb, rough=.55, metal=0, emit=0):
    key = name
    if key in MATS: return MATS[key]
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes.get('Principled BSDF')
    c = ((rgb >> 16 & 255) / 255, (rgb >> 8 & 255) / 255, (rgb & 255) / 255)
    c = tuple(v ** 2.2 for v in c)
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit and 'Emission Color' in b.inputs: b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = emit
    MATS[key] = m; return m


def fin(o, m, bev=0, seg=6):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if bev > 0:
        d = o.modifiers.new('b', 'BEVEL'); d.width = bev; d.segments = seg; d.limit_method = 'NONE'; d.profile = .5
        bpy.ops.object.modifier_apply(modifier='b')
    bpy.ops.object.shade_smooth(); o.data.materials.clear(); o.data.materials.append(m); return o


def slab(w, h, r, d, bv, pos, m, rz=0):
    """three.js slab(w,h,r,d,bv) 과 같은 크기의 둥근 판. 판의 얼굴은 앞(z)."""
    W, H, D = w + 2 * bv, h + 2 * bv, d + 2 * bv
    bpy.ops.mesh.primitive_cube_add(size=1, location=B(*pos)); o = bpy.context.object; o.scale = (W, D, H); o.rotation_euler = (0, -rz, 0)
    return fin(o, m, min(r + bv, D / 2 - .004, W / 2 - .004, H / 2 - .004))


def box(w, h, d, pos, m, bev=.03):
    bpy.ops.mesh.primitive_cube_add(size=1, location=B(*pos)); o = bpy.context.object; o.scale = (w, d, h)
    return fin(o, m, min(bev, w / 2 - .002, h / 2 - .002, d / 2 - .002), 3)


def cylz(r, d, pos, m, bev=None, n=48):
    """앞뒤(z) 축 원기둥"""
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, vertices=n, location=B(*pos), rotation=(math.pi / 2, 0, 0))
    return fin(bpy.context.object, m, min(bev if bev is not None else d * .35, d / 2 - .002, r * .5), 4)


def cone_z(r1, r2, d, pos, m):
    bpy.ops.mesh.primitive_cone_add(radius1=r1, radius2=r2, depth=d, vertices=40, location=B(*pos), rotation=(-math.pi / 2, 0, 0))
    return fin(bpy.context.object, m, min(.04, d / 2 - .002), 3)


def sph(r, pos, m, sc=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=20, radius=r, location=B(*pos)); o = bpy.context.object; o.scale = (sc[0], sc[2], sc[1])
    return fin(o, m)


def capsule(r, l, pos, m, rz=0):
    """three CapsuleGeometry(r, l): 세로(y) 캡슐을 z축으로 rz 돌림"""
    parts = []
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=l, vertices=40, location=(0, 0, 0)); parts.append(bpy.context.object)
    for s in (-1, 1): bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=20, radius=r, location=(0, 0, s * l / 2)); parts.append(bpy.context.object)
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join(); o = bpy.context.object
    rm = o.modifiers.new('r', 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = max(.015, r / 14); bpy.ops.object.modifier_apply(modifier='r')
    o.location = B(*pos); o.rotation_euler = (0, -rz, 0)
    return fin(o, m)


def torus_z(R, r, pos, m):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=64, minor_segments=16, location=B(*pos), rotation=(math.pi / 2, 0, 0))
    return fin(bpy.context.object, m)


def prism(pts, d, pos, m, rz=0, bev=.03):
    """xy 다각형을 앞뒤로 d 만큼 두께를 준 판(앞이 z)"""
    me = bpy.data.meshes.new('pr'); bm = bmesh.new()
    vs = [bm.verts.new((x, 0, y)) for x, y in pts]; f = bm.faces.new(vs); bm.normal_update()
    r = bmesh.ops.extrude_face_region(bm, geom=[f]); nv = [e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=nv, vec=(0, -d, 0)); bmesh.ops.translate(bm, verts=bm.verts[:], vec=(0, d / 2, 0))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('pr', me); col.objects.link(o); o.location = B(*pos); o.rotation_euler = (0, -rz, 0)
    return fin(o, m, bev, 4)


def fuse(objs, m, voxel=.03, smooth=6):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); o = bpy.context.object
    rm = o.modifiers.new('r', 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = voxel; bpy.ops.object.modifier_apply(modifier='r')
    sm = o.modifiers.new('s', 'SMOOTH'); sm.factor = .7; sm.iterations = smooth; bpy.ops.object.modifier_apply(modifier='s')
    dc = o.modifiers.new('d', 'DECIMATE'); dc.ratio = .3; bpy.ops.object.modifier_apply(modifier='d')
    return fin(o, m)


PARTS = []


def part(objs):
    e = bpy.data.objects.new('p%d' % len(PARTS), None); col.objects.link(e)
    for o in objs: o.parent = e
    PARTS.append(e)


def export(name):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + '.glb'), export_apply=True, export_yup=True, use_selection=True)
    if PRE: preview(name)


def preview(name):
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.012, .014, .03, 1)
    for loc, en, c in (((-5, -9, 7), 2600, (1, .95, .9)), ((6, -4, -2), 900, (.4, .7, 1)), ((3, 6, 6), 1400, (1, .55, .2))):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = en; l.color = c; l.size = 5; o = bpy.data.objects.new('l', l); col.objects.link(o); o.location = loc
        o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    cam = bpy.data.cameras.new('c'); cam.lens = 85; co = bpy.data.objects.new('c', cam); col.objects.link(co); co.location = (5, -17, 5)
    co.rotation_euler = (Vector((0, 0, .2)) - co.location).to_track_quat('-Z', 'Y').to_euler(); S.camera = co
    S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = 48; S.cycles.use_denoising = True
    S.render.resolution_x = 700; S.render.resolution_y = 600; S.render.filepath = os.path.join(PRE, name + '.png'); bpy.ops.render.render(write_still=True)


