# 캐릭터가 장착할 게임 아이템과 영화 물건을 Blender(bpy)로 만든다. 공식 디자인을 베끼지 않고 한눈에 알아볼 특징만 살린 모양, 로고 없음.
# 물건마다 이름 붙인 빈 객체(glider, soul, ...) 아래에 메시를 둔다. 각 물건은 원점 가운데, 높이 약 2.
# 쓰는 법: python3 gear_build.py 출력폴더 [미리보기폴더] [gear|film]
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
import bkit
from bkit import *
from mathutils import Vector, Quaternion
bkit.setout(sys.argv[1] if len(sys.argv) > 1 else '../items', sys.argv[2] if len(sys.argv) > 2 else '')
ONLY = sys.argv[3] if len(sys.argv) > 3 else ''
G = []
bkit.fin.__defaults__ = (0, 3)  # 작은 장비라 모서리 둥글림은 세 단이면 충분(파일 크기)


def grp(name, objs):
    e = bpy.data.objects.new(name, None); bkit.col.objects.link(e)
    for o in objs: o.parent = e
    G.append(e); return e


def rod(a, b, r, m, n=12):
    """three 좌표 두 점 a, b 를 잇는 원기둥"""
    A, Bb = Vector(B(*a)), Vector(B(*b)); d = Bb - A
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, vertices=n, location=(A + Bb) / 2)
    o = bpy.context.object; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d)
    return fin(o, m)


def cyly(r, d, pos, m, bev=None, n=40):
    """위아래(y) 축 원기둥"""
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, vertices=n, location=B(*pos))
    return fin(bpy.context.object, m, min(bev if bev is not None else d * .3, d / 2 - .002, r * .5), 3)


def cylx(r, d, pos, m, bev=None, n=40):
    """좌우(x) 축 원기둥"""
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, vertices=n, location=B(*pos), rotation=(0, math.pi / 2, 0))
    return fin(bpy.context.object, m, min(bev if bev is not None else d * .3, d / 2 - .002, r * .5), 3)


def conex(r1, r2, d, pos, m):
    """좌우(x) 축 원뿔, r1 이 왼쪽"""
    bpy.ops.mesh.primitive_cone_add(radius1=r1, radius2=r2, depth=d, vertices=40, location=B(*pos), rotation=(0, math.pi / 2, 0))
    return fin(bpy.context.object, m, min(.03, d / 2 - .002), 3)


def outline(objs, th=.035):
    """만화풍 검은 외곽선(뒤집은 껍데기, 뒷면 감춤)"""
    OL = bpy.data.materials.get('ol')
    if not OL:
        OL = mat('ol', 0x111111, 1); OL.use_backface_culling = True
    for o in objs:
        o.data.materials.append(OL)
        s = o.modifiers.new('o', 'SOLIDIFY'); s.thickness = th; s.offset = 1; s.use_flip_normals = True; s.use_rim = False; s.material_offset = 1
        bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='o')
    return objs


def prism2(pts, d, pos, m, bev=.02):
    """오목한 외곽선도 깨지지 않는 판: 외곽선을 삼각형으로 채우고 앞뒤로 d 두께, 모서리만 둥글림(각도 제한)"""
    me = bpy.data.meshes.new('pr2'); bm = bmesh.new()
    vs = [bm.verts.new((x, 0, y)) for x, y in pts]; es = [bm.edges.new((vs[i], vs[(i + 1) % len(vs)])) for i in range(len(vs))]
    bmesh.ops.triangle_fill(bm, use_beauty=True, use_dissolve=False, edges=es)
    r = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:]); nv = [e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=nv, vec=(0, -d, 0)); bmesh.ops.translate(bm, verts=bm.verts[:], vec=(0, d / 2, 0))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('pr2', me); bkit.col.objects.link(o); o.location = B(*pos)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    if bev > 0:
        bv = o.modifiers.new('b', 'BEVEL'); bv.width = bev; bv.segments = 2; bv.limit_method = 'ANGLE'; bv.angle_limit = math.radians(40); bpy.ops.object.modifier_apply(modifier='b')
    bpy.ops.object.shade_smooth(); o.data.materials.append(m)
    try:
        bpy.ops.object.shade_auto_smooth(angle=math.radians(35))
    except Exception: pass
    return o


def flat(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.shade_flat(); return o


def text(s, size, pos, m, ext=.02):
    bpy.ops.object.text_add(location=B(*pos), rotation=(math.pi / 2, 0, 0)); o = bpy.context.object
    o.data.body = s; o.data.size = size; o.data.extrude = ext; o.data.align_x = 'CENTER'; o.data.align_y = 'CENTER'
    bpy.ops.object.convert(target='MESH'); return fin(o, m)


def star_pts(R, r, n=5):
    return [(math.cos(math.pi / 2 + i * math.pi / n) * (r if i % 2 else R), math.sin(math.pi / 2 + i * math.pi / n) * (r if i % 2 else R)) for i in range(2 * n)]


def heart_pts(s, n=64):
    p = []
    for i in range(n):
        t = i / n * 2 * math.pi
        p.append((s * 16 * math.sin(t) ** 3 / 16, s * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16))
    return p


def save(name):
    # 면이 많은 메시는 줄인다(캐릭터 옆 작은 장비라 화면에서 차이 없음)
    for o in list(bpy.context.scene.objects):
        if o.type != 'MESH' or len(o.data.vertices) < 1200: continue
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        d = o.modifiers.new('d', 'DECIMATE'); d.ratio = max(.2, 1200 / len(o.data.vertices)); bpy.ops.object.modifier_apply(modifier='d')
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=os.path.join(bkit.OUT, name + '.glb'), export_apply=True, export_yup=True, use_selection=True, export_texcoords=False)


def sheet(name, cols=4, gap=3.6):
    """미리보기: 물건을 격자로 벌려 한 장에"""
    if not bkit.PRE: return
    rows = math.ceil(len(G) / cols)
    for i, e in enumerate(G):
        c, r = i % cols, i // cols
        e.location = B((c - (cols - 1) / 2) * gap, ((rows - 1) / 2 - r) * gap, 0)
    S = bpy.context.scene
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.82, .84, .87, 1)
    for loc, en, c in (((-6, -12, 9), 5200, (1, .97, .92)), ((9, -6, -2), 1500, (.6, .8, 1)), ((3, 8, 8), 2000, (1, .7, .4))):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = en; l.color = c; l.size = 8; o = bpy.data.objects.new('l', l); bkit.col.objects.link(o); o.location = loc
        o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = cols * gap + .6; co = bpy.data.objects.new('c', cam); bkit.col.objects.link(co)
    co.location = (6, -22, 7); co.rotation_euler = (Vector((0, 0, 0)) - co.location).to_track_quat('-Z', 'Y').to_euler(); S.camera = co
    S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = 40; S.cycles.use_denoising = True
    S.render.resolution_x = 1400; S.render.resolution_y = int(1400 * rows / cols); S.render.filepath = os.path.join(bkit.PRE, name + '.png'); bpy.ops.render.render(write_still=True)


# ───────── 게임 아이템 ─────────
if ONLY in ('', 'gear'):
    reset(); PARTS.clear(); G.clear()

    # 1 학습 설계 → 패러세일(젤다 야숨): 활처럼 휜 천 날개, 나무 손잡이와 줄
    F1, F2, WD, RP = mat('fab1', 0xe8dcc2, .8), mat('fab2', 0xb4553c, .8), mat('wood', 0x7a5232, .7), mat('rope', 0x3b2a1e, .9)
    N, R, CY, SPAN, HY = 7, 3.0, -1.55, math.radians(68), -.95
    o = []
    for i in range(N):
        th = -SPAN / 2 + SPAN * (i + .5) / N
        x, y = R * math.sin(th), CY + R * math.cos(th)
        o.append(slab(R * SPAN / N * .985, .07, .03, 1.3, .02, (x, y, 0), F2 if i % 2 else F1, -th))
    # 앞뒤 가장자리 나무 살
    for zz in (.66, -.66):
        pts = [(R * math.sin(-SPAN / 2 + SPAN * j / 8), CY + R * math.cos(-SPAN / 2 + SPAN * j / 8) - .06, zz) for j in range(9)]
        for a, b in zip(pts, pts[1:]): o.append(rod(a, b, .05, WD))
    # 손잡이와 두 나무 버팀대, 끝 줄
    o.append(cylx(.08, 1.3, (0, HY, 0), WD, .03, 16))
    for s_ in (-1, 1):
        th = s_ * SPAN * .27; x, y = R * math.sin(th), CY + R * math.cos(th) - .08
        o.append(rod((s_ * .6, HY, 0), (x, y, 0), .055, WD))
        th = s_ * SPAN / 2; x, y = R * math.sin(th), CY + R * math.cos(th)
        o.append(rod((x, y - .04, .5), (s_ * .65, HY, 0), .014, RP, 6)); o.append(rod((x, y - .04, -.5), (s_ * .65, HY, 0), .014, RP, 6))
    grp('glider', o)

    # 2 게이머의 시선 → 빨간 하트 영혼(언더테일): 통통한 빛나는 하트
    HR = mat('heart', 0xff1f3a, .35, 0, 2.2)
    grp('soul', [prism(heart_pts(1.0), .34, (0, .1, 0), HR, 0, .12)])

    # 3 피드백 수용 → 스무 면 주사위(발더스 게이트 3): 붉은 보석 결, 금 모서리, 앞면 20
    DB, GD = mat('d20', 0x7a1430, .28, .1), mat('d20gold', 0xe0b04a, .25, .85)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1.05); ico = bpy.context.object
    me = ico.data; fn = max(me.polygons, key=lambda p: -p.normal.y - .001 * p.normal.z)
    q = fn.normal.rotation_difference(Vector((0, -1, 0))); ico.rotation_mode = 'QUATERNION'; ico.rotation_quaternion = q
    bpy.ops.object.select_all(action='DESELECT'); ico.select_set(True); bpy.context.view_layer.objects.active = ico
    bpy.ops.object.transform_apply(rotation=True)
    fc = max(ico.data.polygons, key=lambda p: -p.normal.y)
    # 앞면 삼각형이 위를 가리키게 y 축으로 돌림
    v0 = max((ico.data.vertices[i].co for i in fc.vertices), key=lambda v: v.z)
    ang = math.atan2(v0.x - fc.center.x, v0.z - fc.center.z)
    ico.rotation_euler = (0, -ang, 0); bpy.ops.object.transform_apply(rotation=True)
    fcen = max(ico.data.polygons, key=lambda p: -p.normal.y).center.copy()
    bpy.ops.object.duplicate(); wf = bpy.context.object
    w = wf.modifiers.new('w', 'WIREFRAME'); w.thickness = .05; w.use_even_offset = True; bpy.ops.object.modifier_apply(modifier='w'); fin(wf, GD)
    fin(ico, DB); flat(ico)
    t20 = text('20', .42, (fcen.x, fcen.z - .04, -fcen.y + .012), GD, .03)
    grp('d20', [ico, wf, t20])

    # 4 리더십 → 서리 도끼(갓 오브 워 라그나로크): 외날 큰 도끼, 가죽 감은 자루, 서리빛 날과 무늬
    ST, ST2, LT, WD2, ICE = mat('steel', 0xcfd9e3, .3, .55), mat('steel2', 0x8a95a1, .38, .55), mat('leather', 0x4a3122, .8), mat('haft', 0x7a5636, .7), mat('ice', 0x7fd4ff, .2, 0, 1.0)
    o = [cyly(.085, 3.1, (0, -.3, 0), WD2, .02, 20), sph(.085, (0, 1.25, 0), WD2)]
    for j in range(7): o.append(cyly(.1, .13, (0, -1.55 + j * .17, 0), LT, .03, 20))
    o.append(sph(.15, (0, -1.95, 0), ST2, (1, .8, 1)))
    o.append(box(.34, .62, .24, (0, .95, 0), ST2, .05))
    edge = [(1.35 * math.cos(a), .92 * math.sin(a) + .55) for a in [math.radians(d) for d in range(-58, 59, 6)]]
    blade = [(.12, .78), (.62, 1.1), edge[-1]] + [(x, y) for x, y in reversed(edge)][1:-1] + [edge[0], (.62, .18), (.12, .5)]
    o.append(prism2(blade, .1, (0, 0, 0), ST, .02))
    rim = [(1.36 * math.cos(a), .93 * math.sin(a) + .55) for a in [math.radians(d) for d in range(-56, 57, 4)]]
    rim2 = [(x * .9, (y - .55) * .9 + .55) for x, y in rim]
    o.append(prism2(rim + list(reversed(rim2)), .115, (0, 0, 0), ICE, .008))
    for k, (x, y) in enumerate([(.55, .78), (.72, .55), (.6, .32)]):
        o.append(slab(.05, .22, .02, .02, .005, (x, y, .065), ICE, .5 - k * .5))
        o.append(slab(.05, .22, .02, .02, .005, (x, y, -.065), ICE, .5 - k * .5))
    o.append(prism2([(-.12, .62), (-.42, .74), (-.48, .95), (-.12, 1.15)], .09, (0, 0, 0), ST2, .015))
    grp('axe', o)

    # 5 재해석 → 두 색 문 장치(포탈 2): 흰 몸통, 검은 통, 앞 집게 셋, 파랑과 주황 빛
    WH, BK, BL, OR = mat('pwhite', 0xf2f3f5, .35), mat('pblack', 0x24262b, .45), mat('pblue', 0x2fa8ff, .2, 0, 3), mat('porange', 0xff8a1f, .2, 0, 3)
    o = [capsule(.42, .7, (-.35, 0, 0), WH, math.pi / 2), cylx(.28, .4, (-1.15, 0, 0), BK), cylx(.36, .14, (.38, 0, 0), BK),
         conex(.3, .2, .5, (.68, 0, 0), BK), cylx(.17, .08, (.95, 0, 0), BL, .03), sph(.12, (.98, 0, 0), BL)]
    for k in range(3):
        a = math.pi / 2 + k * 2 * math.pi / 3; cy, cz = math.cos(a), math.sin(a)
        o.append(rod((.55, .3 * cy, .3 * cz), (1.05, .42 * cy, .42 * cz), .05, BK, 10))
        o.append(rod((1.05, .42 * cy, .42 * cz), (1.25, .22 * cy, .22 * cz), .045, BK, 10))
    o.append(slab(.8, .1, .04, .4, .02, (-.4, .44, 0), BK))
    o.append(cylx(.435, .06, (-.62, 0, 0), OR, .01))
    o.append(box(.18, .5, .2, (-.45, -.55, 0), BK, .06))
    grp('portal', o)
    for nm, mm in (('ring_b', BL), ('ring_o', OR)):
        t = torus_z(.9, .07, (0, 0, 0), mm); t.scale = (.62, 1, 1)
        bpy.ops.object.select_all(action='DESELECT'); t.select_set(True); bpy.context.view_layer.objects.active = t; bpy.ops.object.transform_apply(scale=True)
        grp(nm, [t])

    # 플레이 스토리 → 만화풍 외곽선 총(보더랜드 2): 뭉툭한 권총, 겨자색 몸통, 검은 외곽선
    MU, GR, DK, OR2 = mat('mustard', 0xd9a520, .6), mat('gunmetal', 0x4b5058, .55, .3), mat('gdark', 0x26282c, .6), mat('gorange', 0xff6a2a, .5)
    o = [slab(1.5, .42, .08, .38, .03, (.05, .32, 0), MU), cylx(.15, .9, (1.15, .4, 0), GR, .03), cylx(.2, .14, (1.6, .4, 0), DK, .03),
         prism([(-.55, .14), (-.05, .14), (-.15, -.75), (-.6, -.8)], .32, (0, 0, 0), DK, 0, .05),
         box(.3, .5, .3, (.35, -.25, 0), GR, .05), slab(.5, .14, .05, .26, .02, (-.15, .62, 0), OR2), box(.2, .22, .2, (-.75, .36, 0), MU, .05)]
    o.append(torus_z(.16, .035, (.15, -.05, 0), DK))
    grp('gun', outline(o))

    # 플레이 스토리 → 어깨 위 작은 행성(마리오 갤럭시): 풀 덮인 둥근 별, 나무 한 그루, 도는 별 조각
    GS, DT, TR, LF, YS = mat('grass', 0x5cc24a, .7), mat('dirt', 0x9a6a3c, .8), mat('trunk', 0x7a5230, .8), mat('leaf', 0x3fa04a, .7), mat('ystar', 0xffd23a, .35, 0, 1.2)
    o = [sph(.85, (0, 0, 0), DT), sph(.87, (0, .12, 0), GS, (1, .9, 1)), cyly(.06, .4, (.25, .98, 0), TR, .02), sph(.26, (.28, 1.28, 0), LF), sph(.18, (.12, 1.2, .1), LF)]
    o.append(prism(star_pts(.3, .13), .12, (-.95, .75, .2), YS, .3, .04))
    grp('planet', o)

    # 모두 아는 대표 아이템(형락 님 12/11 "A + B"): 블록 곡괭이, 파워업 버섯, 회복 물약. 특정 게임 그림을 베끼지 않은 일반 모양
    HW, HW2, HD, HD2 = mat('pwood', 0x9a6a36, .8), mat('pwood2', 0x6e4824, .8), mat('pgem', 0x5fe3dc, .35, .1), mat('pgem2', 0x2aa9a6, .4, .1)
    C = .26; o = []
    for i in range(6): o.append(box(C * .98, C * .98, C * .98, ((i - 3.5) * C, (i - 3.5) * C, 0), HW if i % 2 else HW2, .02))
    for (cx, cy, dk) in [(2, 7, 0), (3, 7, 0), (4, 7, 0), (5, 7, 1), (6, 6, 1), (7, 5, 1), (7, 4, 0), (7, 3, 0), (7, 2, 0), (5, 6, 1), (6, 5, 1)]:
        o.append(box(C * .98, C * .98, C * 1.1, ((cx - 3.5) * C, (cy - 3.5) * C, 0), HD2 if dk else HD, .02))
    grp('pickaxe', o)
    RC, WS, ST2 = mat('mcap', 0xe8322f, .45), mat('mspot', 0xfbf7ee, .5), mat('mstem', 0xf1e3c4, .6)
    o = [cyly(.42, .75, (0, -.35, 0), ST2, .15), sph(1.0, (0, .25, 0), RC, (1, .72, 1)), cyly(.98, .12, (0, .2, 0), ST2, .05)]
    for (a, b, r) in [(0, .55, .3), (1.2, .45, .24), (2.4, .45, .24), (3.6, .45, .24), (4.8, .45, .24), (0, .05, .2)]:
        el = math.radians(65 - b * 70) if b < .5 else math.radians(28)
        x, z = math.cos(a + .6) * math.cos(el), math.sin(a + .6) * math.cos(el); y = math.sin(el)
        if b == .05: x, y, z = 0, 1, 0
        o.append(sph(r, (x * 1.0, .25 + y * .72, z * 1.0), WS, (1, .45, 1)))
    grp('mushroom', o)
    LQ, GL2, CK, HL = mat('liquid', 0xff2f5a, .15, 0, .9), mat('pglass', 0xcfe9f5, .08, .1), mat('cork', 0xa47447, .8), mat('phl', 0xffffff, .1, 0, 1.5)
    o = [sph(.62, (0, -.25, 0), LQ), cyly(.2, .45, (0, .5, 0), GL2, .04), cyly(.24, .08, (0, .3, 0), GL2, .03), cyly(.17, .25, (0, .82, 0), CK, .05),
         sph(.11, (-.28, -.02, .48), HL, (1, 1.6, .5)), torus_z(.2, .03, (0, .74, 0), mat('ptie', 0x6b3e8a, .6))]
    grp('potion', o)

    save('gear'); sheet('gear', 4)

# ───────── 영화 물건 ─────────
if ONLY in ('', 'film'):
    reset(); PARTS.clear(); G.clear()

    # 스타워즈 → 빛 검(자루 + 빛 날)
    MT, MD, BK, SB = mat('hilt', 0xb9bec6, .3, .9), mat('hilt2', 0x3a3d44, .5, .5), mat('grip', 0x16171a, .7), mat('saber', 0x58b8ff, .1, 0, 6)
    o = [cyly(.11, .7, (0, -1.1, 0), MT, .02), cyly(.125, .12, (0, -.7, 0), MD, .02), cyly(.13, .1, (0, -1.5, 0), MD, .02)]
    for j in range(5): o.append(cyly(.12, .05, (0, -1.35 + j * .09, 0), BK, .01, 20))
    o += [box(.06, .12, .08, (.12, -.95, 0), MD, .02), cyly(.075, 2.2, (0, .55, 0), SB, .01, 20), sph(.075, (0, 1.65, 0), SB)]
    grp('saber', o)

    # 브레이킹 배드 → 낡은 캠핑카(흰 상자 몸통, 밤색 띠, 바퀴)
    CW, CS, CG, TY, CH = mat('rvwhite', 0xe9e4d6, .6), mat('rvstripe', 0x8a5a33, .6), mat('glass', 0x2a3644, .2, .2), mat('tire', 0x1c1c1e, .8), mat('chrome', 0xc7cbd1, .25, .9)
    o = [slab(2.5, 1.1, .1, 1.1, .03, (.1, .45, 0), CW), slab(.85, .7, .1, 1.08, .03, (1.65, .25, 0), CW), slab(2.62, .14, .02, 1.2, .01, (.1, .2, 0), CS),
         slab(2.62, .07, .02, 1.2, .01, (.1, .38, 0), CS), slab(.9, .1, .02, 1.16, .01, (1.65, .2, 0), CS), slab(.04, .3, .01, 1.0, .01, (2.11, .42, 0), CG)]
    for x in (-.65, .25): o.append(slab(.5, .3, .04, .02, .01, (x, .65, .56), CG))
    o.append(slab(.3, .55, .04, .02, .01, (.8, .42, .56), CS))
    for x in (-.75, 1.4):
        for z in (-.5, .5): o += [cylz(.24, .2, (x, -.15, z), TY, .06), cylz(.12, .21, (x, -.15, z), CH, .03)]
    o.append(box(.12, .14, 1.0, (2.08, .02, 0), CH, .03))
    grp('rv', o)

    # 존 윅 → 금화(두툼한 금 원판, 가장자리 홈, 가운데 무늬)
    AU = mat('coin', 0xe2b44c, .22, 1)
    o = [cylz(.95, .16, (0, 0, 0), AU, .04, 72), torus_z(.95, .05, (0, 0, 0), AU), torus_z(.78, .03, (0, 0, .07), AU), torus_z(.78, .03, (0, 0, -.07), AU)]
    o.append(prism(star_pts(.42, .2, 6), .04, (0, 0, .09), AU, 0, .01))
    o.append(prism(star_pts(.42, .2, 6), .04, (0, 0, -.09), AU, 0, .01))
    grp('coin', o)

    # 브루탈리스트 → 노출 콘크리트 기둥(거푸집 결)
    CN, CN2 = mat('conc', 0xa7a39b, .95), mat('conc2', 0x8f8b84, .95)
    o = [box(.9, 3.2, .9, (0, 0, 0), CN, .01), box(1.3, .35, 1.3, (0, 1.75, 0), CN, .01), box(1.2, .2, 1.2, (0, -1.7, 0), CN2, .01)]
    for j in range(8): o.append(box(.92, .02, .92, (0, -1.4 + j * .38, 0), CN2, .002))
    grp('pillar', o)

    # 왕좌의 게임 → 얼음 성벽 조각(쌓인 얼음 덩이, 성가퀴)
    IC, IC2 = mat('ice1', 0xcfeaf6, .12, 0, .25), mat('ice2', 0x9fd0ea, .15, 0, .35)
    o = []
    for r in range(4):
        for c in range(4 - (r % 2)):
            x = -1.05 + c * .7 + (.35 if r % 2 else 0)
            o.append(box(.66, .46, .6, (x, -1.0 + r * .5, 0), IC if (r + c) % 2 else IC2, .04))
    for c in range(3): o.append(box(.42, .42, .6, (-.7 + c * .7, .95, 0), IC2, .04))
    grp('icewall', o)

    # 오디세이 → 옛 돛단배(휜 선체, 네모 돛, 뱃머리 눈, 노)
    HL, HL2, SL, SR, EY = mat('hull', 0x3b2b20, .7), mat('hull2', 0xa3402e, .7), mat('sail', 0xeadfc6, .85), mat('stripe', 0xb04a32, .8), mat('eye', 0xf2f2ee, .5)
    hull = [(-1.5, .25), (-1.25, -.2), (-.6, -.45), (.6, -.45), (1.3, -.15), (1.75, .55), (1.55, .3), (1.2, .15), (-1.2, .15)]
    o = [prism(hull, .6, (0, 0, 0), HL, 0, .05), slab(2.4, .08, .02, .62, .01, (0, .12, 0), HL2), cyly(.05, 2.1, (0, 1.1, 0), HL, .01), box(1.7, .05, .05, (0, 1.95, 0), HL, .01),
         slab(1.6, 1.25, .03, .03, .01, (0, 1.32, .08), SL)]
    for x in (-.5, 0, .5): o.append(slab(.12, 1.25, .01, .02, .005, (x, 1.32, .1), SR))
    o.append(sph(.07, (1.3, .02, .31), EY)); o.append(sph(.07, (1.3, .02, -.31), EY))
    for x in (-.9, -.45, 0, .45, .9): o.append(rod((x, -.05, .32), (x - .25, -.62, .75), .025, HL, 8))
    grp('ship', o)

    save('film'); sheet('film', 3)
