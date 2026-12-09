# lab/home 왼쪽 아이템 넷(패드, 배지, 게임 팩, 필름과 책)을 Blender(bpy)로 만든다. 캐릭터와 같은 무광 찰흙 장난감 결.
# 부품마다 빈 객체 p0, p1, ... 아래에 메시를 둔다(item.js 가 이 이름으로 부품을 찾아 끼운다).
# 좌표는 item.js 의 three.js 좌표(x 오른쪽, y 위, z 앞)로 적고 B()로 Blender 좌표(x, -z, y)로 바꾼다.
# 쓰는 법: python3 items_build.py 출력폴더 [미리보기폴더]
import bpy, bmesh, math, sys, os
from mathutils import Vector

OUT = sys.argv[1] if len(sys.argv) > 1 else '../items'
PRE = sys.argv[2] if len(sys.argv) > 2 else ''
os.makedirs(OUT, exist_ok=True)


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
