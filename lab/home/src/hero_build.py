# lab/home 오른쪽 캐릭터(형락 님 12/11 18:44 "모델과 애니메이션 고도화, 덕지덕지 붙는 느낌"): 뼈대가 있는 한 벌 모델과 동작 클립.
# 기본형은 섬 탐험가로 조형했다. 팔다리가 관절에서 부드럽게 굽도록 뼈에 무게를 나눠 싣는다.
# 물건은 몸에 덕지덕지 붙이지 않고 정해진 칸(오른손, 왼손, 머리, 등)의 소켓 뼈에만 단다.
# Blender 5.3, lab/home에서 실행. Three.js가 불러올 수 있도록 Meshopt로 압축.
# blender -b --python-exit-code 1 --python src/hero_build.py -- /tmp/hero-raw.glb
# npx --yes @gltf-transform/cli@4.5.1 meshopt /tmp/hero-raw.glb char/hero.glb
import bpy, bmesh, math, sys, os
from mathutils import Vector, Matrix, Quaternion

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
col = S.collection
FPS = 30; S.render.fps = FPS
# 모습 셋(형락 님 12/11 20:38 "모델 디자인을 달리"): 주소 ?hero=b|c 로 비교. 동작과 물건 연출은 셋이 같다
#  a 탐험가 판(헤드폰, 스카프, 수첩), b 비율을 바꾼 판(머리를 줄이고 팔다리를 늘임), c 피규어 판(무광 비닐, 코 없는 얼굴, 큼직한 앞머리, 색 포인트)
STYLE = os.environ.get('STYLE', 'a')
HK = .75 if STYLE == 'b' else 1.0   # 머리 크기(목 아래 1.5 를 축으로 줄임)
LK = 1.55 if STYLE == 'b' else 1.0  # 엉덩이(.74) 아래 다리 길이 배율. 발은 0 아래로 내려가고 three.js 가 땅에 맞춰 올린다
HP0 = Vector((0, 0, 1.5))


def hm(v):  # 머리에 닿는 자세 목표와 머리 뼈를 줄어든 머리에 맞춤(목 1.42~1.6 사이는 서서히)
    v = Vector(v); x = max(0, min(1, (v.z - 1.42) / .18)); k = 1 + (HK - 1) * x * x * (3 - 2 * x); return HP0 + (v - HP0) * k


def gz(z):  # 다리 높이 늘이기: 엉덩이 아래는 늘이고 발목(.2) 아래 신발은 그만큼 내림
    if z >= .74: return z
    if z >= .2: return .74 - (.74 - z) * LK
    return z + (.74 - .54 * LK) - .2


def mat(name, rgb, rough=.6, metal=0, emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit and 'Emission Color' in b.inputs: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = 1
    return m


M = dict(skin=mat('skin', (.78, .5, .38), .52), hair=mat('hair', (.012, .012, .016), .36), hood=mat('hood', (.024, .026, .032), .8),
         pants=mat('pants', (.06, .066, .085), .74), shoe=mat('shoe', (.92, .92, .9), .42), sole=mat('sole', (1, .28, .1), .5),
         eye=mat('eye', (.008, .008, .01), .1), mouth=mat('mouth', (.42, .14, .12), .5), cord=mat('cord', (.86, .86, .84), .55),
         strap=mat('strap', (.08, .07, .06), .6), zip=mat('zip', (.75, .77, .8), .3, .8))
if STYLE == 'a':
    # 탐험가 재킷은 구형 WebGL 후드 팔레트 대신 고유 재질을 쓴다.
    M['hood'].name = 'tide'
    M['hair'].name = 'espresso'
    M['hair'].node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value = .56
    for key, rgb in dict(hood=(.008, .212, .242), cord=(1, .847, .408), shoe=(1, .245, .058),
                         sole=(1, .912, .605), pants=(.018, .019, .064), hair=(.012, .008, .011),
                         mouth=(.196, .042, .045), skin=(.9, .53, .373)).items():
        M[key].node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value = (*rgb, 1)
M['acc'] = M['hood']
if STYLE == 'c':  # 피규어 판: 무광 비닐(거칠기를 올려 번들거림을 없앰), 조금 밝은 살색, 주황 포인트(끈, 소매 끝, 밑창, 볼)
    OR = (1, .4, .09)
    M.update(skin=mat('skin', (.88, .6, .46), .7), hair=mat('hair', (.022, .024, .034), .66), hood=mat('hood', (.032, .034, .042), .9), pants=mat('pants', (.12, .13, .17), .86),
             shoe=mat('shoe', (.95, .95, .93), .74), sole=mat('sole', OR, .72), cord=mat('cord', OR, .72), acc=mat('acc', OR, .72), zip=mat('zip', OR, .72),
             cheek=mat('cheek', (1, .48, .42), .85), mouth=mat('mouth', (.3, .1, .09), .8))


def sel(objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]


def sph(loc, sc, seg=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, location=loc)
    o = bpy.context.object; o.scale = sc if isinstance(sc, tuple) else (sc, sc, sc); return o


def chain(a, b, ra, rb, n=10):
    a, b = Vector(a), Vector(b); return [sph(tuple(a.lerp(b, i / (n - 1))), ra + (rb - ra) * i / (n - 1), 20) for i in range(n)]


def fuse(objs, name, m, voxel=.018, smooth=8, dec=.5):
    sel(objs); bpy.ops.object.join(); o = bpy.context.object; o.name = name
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; r.use_smooth_shade = True
    s = o.modifiers.new('s', 'SMOOTH'); s.factor = .8; s.iterations = smooth
    bpy.ops.object.modifier_apply(modifier='r'); bpy.ops.object.modifier_apply(modifier='s')
    d = o.modifiers.new('d', 'DECIMATE'); d.ratio = dec; bpy.ops.object.modifier_apply(modifier='d')
    bpy.ops.object.shade_smooth(); o.data.materials.clear(); o.data.materials.append(m); return o


def simple(o, name, m):
    o.name = name; sel([o]); bpy.ops.object.transform_apply(location=False, rotation=True, scale=True); bpy.ops.object.shade_smooth(); o.data.materials.clear(); o.data.materials.append(m); return o


HZ = 2.02  # 머리 가운데 높이, 얼굴은 -Y
SH, EL, WR, HD = {}, {}, {}, {}
for sx, sd in ((-1, 'L'), (1, 'R')):  # 어깨, 팔꿈치, 손목, 손 끝(살짝 벌린 A 자세)
    SH[sd] = Vector((sx * .44, 0, 1.33)); EL[sd] = Vector((sx * .56, -.02, 1.1)); WR[sd] = Vector((sx * .63, -.05, .88)); HD[sd] = Vector((sx * .66, -.07, .74))
    if STYLE == 'b':  # 팔을 늘임(위팔 12%, 아래팔 16%), 손 크기는 그대로
        e = SH[sd] + (EL[sd] - SH[sd]) * 1.12; w = e + (WR[sd] - EL[sd]) * 1.16; HD[sd] = w + (HD[sd] - WR[sd]); EL[sd], WR[sd] = e, w

# ───── 몸 만들기
skin = [sph((0, 0, HZ), (.5, .47, .5)), sph((0, -.02, HZ - .16), (.47, .44, .36)), sph((-.5, .02, HZ - .04), (.06, .09, .11)), sph((.5, .02, HZ - .04), (.06, .09, .11)),
        sph((0, .02, 1.52), (.15, .15, .18))]
if STYLE != 'c': skin.append(sph((0, -.47, HZ - .1), (.055, .06, .05)))  # 코(피규어 판은 없음)
fuse(skin, 'skin', M['skin'], .016, 8, .2)
# 머리카락: 매끈한 바탕 껍데기 위에 납작한 다발(앞머리, 옆머리, 뒷머리, 정수리 가마)을 얹는다. 예전 공 덩어리(정수리 혹, 뒤통수 덩어리)는 없앰
def crom(pts, n):  # 점들을 매끈하게 잇는 곡선(Catmull-Rom)
    P = [Vector(p) for p in pts]; P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]; seg = len(P) - 3; out = []
    for i in range(n):
        u = i / (n - 1) * seg; j = min(int(u), seg - 1); t = u - j; p0, p1, p2, p3 = P[j:j + 4]
        out.append(.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    return out


def ribbon(bm, pts, w0, th0, ctr, n=18, k=10, tipw=.1, thin=.6):  # 납작한 다발: 넓은 면이 ctr 바깥을 향하고 끝으로 갈수록 가늘어짐
    S = crom(pts, n); rings = []
    for i, s in enumerate(S):
        f = i / (n - 1); tg = (S[min(i + 1, n - 1)] - S[max(i - 1, 0)]).normalized()
        nr = s - Vector(ctr); nr = (nr - tg * nr.dot(tg)).normalized(); b = tg.cross(nr).normalized()
        w = w0 * min(1, .55 + f * 3) * (1 - (1 - tipw) * f ** 1.5); th = th0 * (1 - thin * f)
        rings.append([bm.verts.new(s + b * math.cos(a) * w + nr * math.sin(a) * th) for a in (j / k * math.tau for j in range(k))])
    for r0, r1 in zip(rings, rings[1:]):
        for j in range(k): bm.faces.new((r0[j], r0[(j + 1) % k], r1[(j + 1) % k], r1[j]))
    bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[-1])


def bm_obj(bm, name):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); col.objects.link(o); return o


HC = Vector((0, .02, HZ + .03)); HR = (.53, .51, .525)
def hp(th, ph, r=1.0):  # 머리 위의 점: th = 정면(-Y)에서 +X 쪽으로 돈 각, ph = 위로 든 각
    return HC + Vector((math.sin(th) * math.cos(ph) * HR[0] * r, -math.cos(th) * math.cos(ph) * HR[1] * r, math.sin(ph) * HR[2] * r))


cap = sph(tuple(HC), (HR[0] * .985, HR[1] * .985, HR[2] * .985), 48)
sel([cap]); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.bisect(plane_co=(0, -.2, HZ + .22), plane_no=(0, -.7, -.7), use_fill=True, clear_outer=True); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.bisect(plane_co=(0, 0, HZ - .27), plane_no=(0, .3, -1), use_fill=True, clear_outer=True); bpy.ops.object.mode_set(mode='OBJECT')
bm = bmesh.new()
FN = 3 if STYLE == 'c' else 5  # 피규어 판: 앞머리를 굵은 일곱 다발로 크게, 끝을 조금 더 내림
if STYLE == 'a':
    # 옆 가르마에서 이마 쪽으로 흐르는 굵기와 길이가 다른 앞머리
    for root, tip, height, width, lift in (
        # 오른쪽으로 부드럽게 흐르는 앞머리와 가운데의 짧은 가르마
        (-.74, -.89, .053, .134, 1.098), (-.62, -.745, .135, .14, 1.114),
        (-.545, -.535, .202, .148, 1.133), (-.50, -.411, .214, .144, 1.14),
        (-.473, -.273, .245, .133, 1.146), (-.446, -.122, .231, .137, 1.151),
        (-.392, .012, .223, .151, 1.147), (-.24, .113, .302, .102, 1.116),
        (.544, .948, .063, .127, 1.085), (.438, .831, .182, .136, 1.116),
        (.278, .745, .23, .139, 1.13), (.124, .608, .246, .147, 1.138),
        (.045, .499, .217, .138, 1.144), (-.168, .365, .274, .13, 1.14),
        (-.243, .284, .307, .108, 1.147)):
        ribbon(bm, [hp(root, 1.3, 1.01), hp(root * .85 + tip * .15, 1.07, lift - .065),
                    hp(root * .52 + tip * .48, .762, lift), hp(root * .28 + tip * .72, height + .14, lift),
                    hp(tip, height, lift - .038)], width, .068, HC, tipw=.042, thin=.83)
for i in (range(-FN, FN + 1) if STYLE != 'a' else []):  # 앞머리: 정수리 앞에서 이마로 내려와 눈썹 위에서 끝남, 살짝 한쪽으로 쓸림
    t = i / FN; tip = (.2 + (.05 if i % 2 else 0) if STYLE == 'c' else .26 + (.05 if i % 2 else 0)) - abs(t) * .03
    w0, th0, lift = (.17 - abs(t) * .02, .08, 1.15) if STYLE == 'c' else (.1 - abs(t) * .015, .05, 1.12)
    ribbon(bm, [hp(t * .3 - .05, 1.28, 1.02), hp(t * .48, .98, 1.09), hp(t * .64 + .02, .64, lift), hp(t * .72 + .05, tip + .1, lift), hp(t * .74 + .07, tip, lift - .02)], w0, th0, HC)
HW, HT = (.14, .065) if STYLE == 'c' else (.1, .045)
for s in (-1, 1):  # 옆머리: 관자놀이를 덮고 귀 윗부분까지
    for j, th in enumerate((.98, 1.22, 1.46, 1.7)):
        ribbon(bm, [hp(s * (th * .5), 1.18, 1.0), hp(s * (th - .12), .78, 1.06), hp(s * th, .22, 1.09), hp(s * (th + .04), -.1 - j * .07, 1.06)], HW, HT, HC)
for s in (-1, 1):  # 뒷머리: 정수리에서 목덜미로
    for th in (1.95, 2.2, 2.45, 2.7, 2.95):
        ribbon(bm, [hp(s * (th * .9), 1.22, 1.03), hp(s * th, .75, 1.09), hp(s * th, .05, 1.09), hp(s * (th - .03), -.52, 1.02)], HW + .02, HT + .005, HC)
ribbon(bm, [hp(math.pi, 1.2, 1.03), hp(math.pi, .7, 1.09), hp(math.pi, .05, 1.09), hp(math.pi, -.54, 1.02)], HW + .02, HT + .005, HC)
for a in (-1.9, -1.1, -.35, .35, 1.1, 1.9):  # 정수리 가마: 뒤쪽 꼭대기에서 사방으로 퍼짐
    ribbon(bm, [hp(math.pi - .15, 1.42, 1.04), hp(math.pi - .15 + a * .45, 1.3, 1.1), hp(math.pi - .15 + a, 1.05, 1.1)], .11, .045, HC, tipw=.25)
if STYLE == 'a':
    # 헤드밴드 앞으로 휘어 올라오는 바람머리
    ribbon(bm, [(-.285, -.128, 2.439), (-.153, -.16, 2.539), (.012, -.185, 2.644),
                (.205, -.185, 2.637), (.344, -.118, 2.697)], .117, .074, (0, 1, 2.37), tipw=.025, thin=.87)
    ribbon(bm, [(-.242, -.113, 2.457), (-.12, -.127, 2.559), (-.005, -.114, 2.711),
                (.12, -.093, 2.712)], .074, .056, (0, 1, 2.37), tipw=.04, thin=.88)
hs = bm_obj(bm, 'hairS'); sel([hs, cap]); bpy.ops.object.join(); hair_o = bpy.context.object; hair_o.name = 'hair'; bpy.ops.object.shade_smooth(); hair_o.data.materials.clear(); hair_o.data.materials.append(M['hair'])
for sx, sd in ((-1, 'L'), (1, 'R')):  # 눈(조금 크게, 빛 두 점), 앞머리 아래 보이는 눈썹
    if STYLE == 'c':  # 피규어 판: 세로로 긴 알약 눈과 빛 한 점, 볼에 주황빛 동그라미
        simple(sph((sx * .17, -.452, HZ - .04), (.048, .024, .09), 24), 'eye' + sd, M['eye'])
        simple(sph((sx * .17 + .016, -.476, HZ - .002), (.014, .006, .02), 12), 'eyehl' + sd, mat('hl' + sd, (1, 1, 1), .4, 0, (1, 1, 1)))
        ck = sph((sx * .29, -.372, HZ - .175), (.068, .022, .042), 20); ck.rotation_euler = (0, 0, sx * .67); simple(ck, 'cheek' + sd, M['cheek'])
    else:
        simple(sph((sx * .175, -.452, HZ - .03), (.07, .031, .072) if STYLE == 'a' else (.056, .024, .074), 24), 'eye' + sd, M['eye'])
        hl = sph((sx * .175 + .02, -.485 if STYLE == 'a' else -.478, HZ + .006), (.016, .006, .02), 12); hl2 = sph((sx * .175 - .016, -.486 if STYLE == 'a' else -.478, HZ - .058), (.008, .004, .009), 8); sel([hl, hl2]); bpy.ops.object.join(); simple(bpy.context.object, 'eyehl' + sd, mat('hl' + sd, (1, 1, 1), .2, 0, (1, 1, 1)))
    if STYLE == 'a': continue
    b = sph((sx * .178, -.462, HZ + .1), (.072, .02, .018), 16); b.rotation_euler = (0, sx * .06, 0); simple(b, 'brow' + sd, M['hair'])
cu = bpy.data.curves.new('m', 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('BEZIER'); sp.bezier_points.add(2)
MW = .06 if STYLE == 'c' else .09  # 피규어 판은 입을 작게
for p, co in zip(sp.bezier_points, [(-MW, -.43 - (.09 - MW) * .6, HZ - .245), (0, -.458, HZ - .27), (MW, -.43 - (.09 - MW) * .6, HZ - .245)]): p.co = co; p.handle_left_type = p.handle_right_type = 'AUTO'
if STYLE == 'a':
    for p, co in zip(sp.bezier_points, [(-.095, -.444, HZ - .213), (0, -.456, HZ - .25), (.098, -.444, HZ - .206)]):
        p.co = co
cu.bevel_depth = .015 if STYLE == 'a' else .013; cu.bevel_resolution = 4; cu.use_fill_caps = True; mo = bpy.data.objects.new('mouth', cu); col.objects.link(mo); sel([mo]); bpy.ops.object.convert(target='MESH'); simple(bpy.context.object, 'mouth', M['mouth'])

hood = [sph((0, 0, 1.2), (.41, .31, .4)), sph((0, -.01, .98), (.4, .3, .3)), sph((-.36, 0, 1.36), (.17, .17, .16)), sph((.36, 0, 1.36), (.17, .17, .16))]
for sd in 'LR': hood += chain(SH[sd], EL[sd], .14, .128, 7) + chain(EL[sd], WR[sd], .128, .118, 6)
bpy.ops.mesh.primitive_torus_add(major_radius=.27, minor_radius=.1, location=(0, .07, 1.5), rotation=(.3, 0, 0)); hood.append(bpy.context.object)
if STYLE != 'a': hood.append(sph((0, .3, 1.42), (.26, .16, .2)))
bpy.ops.mesh.primitive_torus_add(major_radius=.37, minor_radius=.055, location=(0, -.005, .82)); bpy.context.object.scale = (1, .76, 1); hood.append(bpy.context.object)
fuse(hood, 'hoodie', M['hood'], .017, 8, .27)
for sd in 'LR':  # 소매 끝 시보리
    d = (WR[sd] - EL[sd]).normalized(); bpy.ops.mesh.primitive_torus_add(major_radius=.105, minor_radius=.03, location=WR[sd] + d * .01)
    o = bpy.context.object; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d); simple(o, 'cuff' + sd, M['acc'])
for sx in (() if STYLE == 'a' else (-1, 1)):  # 후드 끈: 목 둘레에서 늘어진 둥근 끈 + 금속 끝
    sd = 'L' if sx < 0 else 'R'; bm = bmesh.new(); ends = [(sx * .072, -.3, 1.47), (sx * .078, -.33, 1.38), (sx * .084, -.338, 1.29), (sx * .09, -.334, 1.215)]
    ribbon(bm, ends, .011, .011, (sx * .08, .2, 1.3), n=14, k=8, tipw=1, thin=0); simple(bm_obj(bm, 'cord' + sd), 'cord' + sd, M['cord'])
    bpy.ops.mesh.primitive_cylinder_add(radius=.015, depth=.05, vertices=12, location=(sx * .09, -.333, 1.19), rotation=(.06, 0, 0)); simple(bpy.context.object, 'tip' + sd, M['zip'])
# b, c 전용 앞주머니(캥거루 주머니): 후드 겉면을 따라 붙은 사다리꼴 천, 두께와 둥근 가장자리
if STYLE != 'a':
    pk = sph((0, -.02, .99), (.43, .33, .33), 64); sel([pk]); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); bpy.ops.object.mode_set(mode='EDIT')
    for co, no in (((0, -.08, 0), (0, 1, 0)), ((.2, 0, .98), (.96, 0, .28)), ((-.2, 0, .98), (-.96, 0, .28)), ((0, 0, 1.1), (0, 0, 1)), ((0, 0, .87), (0, 0, -1))):
        bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.bisect(plane_co=co, plane_no=no, use_fill=False, clear_outer=True)
    bpy.ops.object.mode_set(mode='OBJECT')
    sw = pk.modifiers.new('w', 'SHRINKWRAP'); sw.target = bpy.data.objects['hoodie']; sw.wrap_method = 'NEAREST_SURFACEPOINT'; sw.offset = .004
    so = pk.modifiers.new('s', 'SOLIDIFY'); so.thickness = .016; so.offset = 1; bvl = pk.modifiers.new('b', 'BEVEL'); bvl.width = .006; bvl.segments = 2
    sel([pk]); [bpy.ops.object.modifier_apply(modifier=m) for m in ('w', 's', 'b')]; simple(pk, 'pocket', M['hood'])


def osph(c, ax, r, seg=20):  # 축 셋(ax)을 따라 늘인 공
    o = sph(tuple(c), 1, seg); o.scale = r; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Matrix((ax[0], ax[1], ax[2])).transposed().to_quaternion(); return o


for sd in 'LR':  # 손: 손바닥 + 살짝 굽은 네 손가락 + 엄지(벙어리장갑이 아니라 손가락 홈이 보이게)
    sx = -1 if sd == 'L' else 1; d = (HD[sd] - WR[sd]).normalized(); pn = Vector((-sx, 0, 0)); pn = (pn - d * pn.dot(d)).normalized(); sa = d.cross(pn).normalized()
    if sa.y > 0: sa = -sa
    c = WR[sd] + d * .085; parts = [osph(c, (sa, pn, d), (.1, .072, .092))]
    for i in range(4):
        b0 = c + d * .055 + sa * ((i - 1.4) * .04) + pn * .006; parts += chain(b0, b0 + d * (.085 - abs(i - 1.5) * .014) + pn * .035, .029, .025, 5)
    tb = c + sa * .06 + pn * .022; parts += chain(tb, tb + sa * .04 + d * .05 + pn * .04, .032, .026, 5)
    fuse(parts, 'hand' + sd, M['skin'], .008, 2, .5)
legs = [sph((0, 0, .8), (.37, .27, .2))]
for sx in (-1, 1): legs += chain((sx * .19, 0, .76), (sx * .195, 0, .48), .17, .152, 7) + chain((sx * .195, 0, .48), (sx * .2, 0, .2), .152, .135, 7)
fuse(legs, 'pants', M['pants'], .017, 8, .24)
for sx, sd in ((-1, 'L'), (1, 'R')):
    fuse([sph((sx * .2, -.08, .12), (.16, .25, .12)), sph((sx * .2, -.2, .1), (.15, .15, .1))], 'shoe' + sd, M['shoe'], .013, 6, .3)
    simple(sph((sx * .2, -.1, .035), (.165, .275, .045), 24), 'sole' + sd, M['sole'])
for sx, sd in ((-1, 'L'), (1, 'R')):  # 배낭 끈(배낭을 메면 보임)
    bpy.ops.mesh.primitive_torus_add(major_radius=.3, minor_radius=.032, location=(sx * .24, .02, 1.2), rotation=(0, math.pi / 2, 0)); bpy.context.object.scale = (1, 1.04, 1.07); simple(bpy.context.object, 'strap' + sd, M['strap'])

if STYLE == 'b':  # 비율 바꾸기: 머리 물체는 목 아래를 축으로 줄이고, 다리 물체는 엉덩이 아래를 늘임
    HEADS = {'skin', 'hair', 'eyeL', 'eyeR', 'eyehlL', 'eyehlR', 'browL', 'browR', 'mouth'}; LEGS = {'pants', 'shoeL', 'shoeR', 'soleL', 'soleR'}
    for o in bpy.data.objects:
        if o.type != 'MESH' or o.name not in HEADS | LEGS: continue
        mw = o.matrix_world.copy(); iv = mw.inverted()
        for v in o.data.vertices:
            w = mw @ v.co; w = hm(w) if o.name in HEADS else Vector((w.x, w.y, gz(w.z))); v.co = iv @ w
        o.data.update()

# ───── 뼈대
bpy.ops.object.armature_add(location=(0, 0, 0)); ARM = bpy.context.object; ARM.name = 'rig'; AD = ARM.data; AD.name = 'rig'
bpy.ops.object.mode_set(mode='EDIT'); EB = AD.edit_bones; EB.remove(EB[0])


def bone(n, h, t, par=None, deform=True, roll=0):
    h, t = hm(h), hm(t)
    if n.split('_')[0] in ('thigh', 'shin', 'foot'): h, t = Vector((h[0], h[1], gz(h[2]))), Vector((t[0], t[1], gz(t[2])))
    b = EB.new(n); b.head = Vector(h); b.tail = Vector(t); b.roll = roll; b.use_deform = deform
    if par: b.parent = EB[par]; b.use_connect = False
    return b


bone('root', (0, 0, 0), (0, .3, 0))
bone('hips', (0, 0, .74), (0, 0, .96), 'root'); bone('spine', (0, 0, .96), (0, 0, 1.2), 'hips'); bone('chest', (0, 0, 1.2), (0, 0, 1.5), 'spine')
bone('neck', (0, 0, 1.5), (0, 0, 1.64), 'chest'); bone('head', (0, 0, 1.64), (0, 0, 2.5), 'neck')
for sd in 'LR':
    sx = -1 if sd == 'L' else 1
    bone('eye_' + sd, (sx * .18, -.44, HZ - .02), (sx * .18, -.56, HZ - .02), 'head')
    bone('upperarm_' + sd, SH[sd], EL[sd], 'chest'); bone('forearm_' + sd, EL[sd], WR[sd], 'upperarm_' + sd); bone('hand_' + sd, WR[sd], HD[sd], 'forearm_' + sd)
    bone('thigh_' + sd, (sx * .19, 0, .78), (sx * .195, 0, .48), 'hips'); bone('shin_' + sd, (sx * .195, 0, .48), (sx * .2, 0, .18), 'thigh_' + sd); bone('foot_' + sd, (sx * .2, 0, .18), (sx * .2, -.26, .08), 'shin_' + sd)
    # 소켓(무게 없음): 손바닥 가운데. 물건은 three.js 에서 여기에 단다
    c = WR[sd] + (HD[sd] - WR[sd]).normalized() * .1
    bone('sock_hand_' + sd, c, c + (HD[sd] - WR[sd]).normalized() * .1, 'hand_' + sd, False)
bone('sock_head', (0, 0, 2.5), (0, 0, 2.62), 'head', False)
bone('sock_back', (0, .32, 1.2), (0, .32, 1.32), 'chest', False)
bpy.ops.object.mode_set(mode='OBJECT')
DEF = [b.name for b in AD.bones if b.use_deform]


def segd(p, a, b):  # 점과 선분 사이 거리
    ab = b - a; t = max(0, min(1, (p - a).dot(ab) / max(ab.length_squared, 1e-9))); return (p - (a + ab * t)).length


def skin_to(o, bones, sharp=18.0):  # 가까운 뼈 둘에 부드럽게 나눠 싣는다(관절에서 접히지 않고 굽게)
    ob = {n: (AD.bones[n].head_local.copy(), AD.bones[n].tail_local.copy()) for n in bones}
    for n in bones: o.vertex_groups.new(name=n)
    for v in o.data.vertices:
        p = o.matrix_world @ v.co; ds = sorted((segd(p, *ob[n]), n) for n in bones)[:2]
        if len(ds) == 1: o.vertex_groups[ds[0][1]].add([v.index], 1, 'REPLACE'); continue
        w0 = math.exp(-ds[0][0] * sharp); w1 = math.exp(-ds[1][0] * sharp); s = w0 + w1
        o.vertex_groups[ds[0][1]].add([v.index], w0 / s, 'REPLACE'); o.vertex_groups[ds[1][1]].add([v.index], w1 / s, 'REPLACE')
    md = o.modifiers.new('arm', 'ARMATURE'); md.object = ARM; o.parent = ARM


BIND = {'skin': ['head'], 'hair': ['head'], 'browL': ['head'], 'browR': ['head'], 'mouth': ['head'], 'eyeL': ['eye_L'], 'eyeR': ['eye_R'], 'eyehlL': ['eye_L'], 'eyehlR': ['eye_R'], 'cheekL': ['head'], 'cheekR': ['head'],
        'hoodie': ['spine', 'chest', 'upperarm_L', 'forearm_L', 'upperarm_R', 'forearm_R', 'hips'], 'cuffL': ['forearm_L'], 'cuffR': ['forearm_R'], 'handL': ['hand_L'], 'handR': ['hand_R'],
        'cordL': ['chest'], 'cordR': ['chest'], 'tipL': ['chest'], 'tipR': ['chest'], 'pocket': ['spine'], 'strapL': ['chest'], 'strapR': ['chest'],
        'pants': ['hips', 'thigh_L', 'shin_L', 'thigh_R', 'shin_R'], 'shoeL': ['foot_L'], 'shoeR': ['foot_R'], 'soleL': ['foot_L'], 'soleR': ['foot_R']}

# 섬 캐릭터. 작은 축소 화면에서도 읽히도록 이마와 눈썹의 여백을 남기고
# 헤드폰, 탐험 재킷과 스카프, 운동화 밑창의 실루엣과 명암을 분리한다.
def dress_islander():
    ink = mat('ink', (.014, .019, .052), .43)
    blue = mat('ocean', (.013, .038, .087), .53)
    edge = mat('rim', (.125, .23, .51), .39, .35)
    aqua = mat('aqua', (.055, .735, .75), .33, .12, (.02, .24, .25))
    brass = mat('amber', (1, .415, .045), .41, .27)
    cream = M['sole']
    blush = mat('blush', (.945, .391, .295), .82)
    iris = mat('honey', (.265, .102, .028), .32)
    pieces = {}

    # 같은 재질·본 조합끼리 합쳐 드로 콜과 스키닝 노드를 절약한다.
    def piece(o, m, bone='head'):
        pieces.setdefault((bone, m), []).append(o)
        return o

    def ball(c, scale, m, bone='head', seg=16, rot=(0, 0, 0)):
        o = sph(c, scale, seg)
        o.rotation_euler = rot
        return piece(o, m, bone)

    def band(c, axis, radius, width, m, bone='head', scale=(1, 1, 1)):
        bpy.ops.mesh.primitive_torus_add(major_segments=32, minor_segments=8, major_radius=radius, minor_radius=width, location=c)
        o = bpy.context.object
        o.scale = scale
        o.rotation_mode = 'QUATERNION'
        o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(Vector(axis))
        return piece(o, m, bone)

    def trim(pts, radius, m, bone='head', n=10, tip=1.0, aspect=1.0):
        b = bmesh.new()
        ribbon(b, pts, radius, radius * aspect, (0, .5, 1.7), n=n, k=8, tipw=tip, thin=1 - tip)
        return piece(bm_obj(b, 'trim'), m, bone)

    # 헤드 밴드가 머리 위를 따라 이어지되 소켓보다 크게 튀어나오지 않는다.
    arch = [(math.sin(a * math.pi / 12) * .598, .075, 2.026 + math.cos(a * math.pi / 12) * .63)
            for a in range(-6, 7)]
    trim(arch, .047, ink, n=36, aspect=1.94)
    trim([(x * 1.077, y, z + .045 * (z - 2.025) / .63) for x, y, z in arch],
         .014, aqua, n=36, aspect=1.4)
    for side, sd in ((-1, 'L'), (1, 'R')):
        ball((side * .545, -.002, 1.986), (.109, .17, .197), ink, seg=26)
        ball((side * .618, -.002, 1.989), (.093, .165, .185), edge, seg=26)
        band((side * .667, -.004, 1.99), (side, 0, 0), .138, .017, aqua, scale=(1.07, .965, 1))
        ball((side * .678, -.004, 1.99), (.055, .127, .144), ink, seg=24)
        # 작은 음향 레벨 미터
        for j in range(-1, 2):
            ball((side * .734, j * .042, 1.986), (.01, .011, .062 if not j else .037), brass, seg=10)
        # 볼은 얼굴의 곡률에 맞춰 붙인다.
        ball((side * .28, -.379, 1.877), (.059, .012, .029), blush, seg=20, rot=(-.085, 0, side * .66))
        ball((side * .175, -.479, HZ - .073), (.037, .006, .018), iris, 'eye_' + sd, 16)
        trim([(side * .093, -.463, 2.112), (side * .177, -.449, 2.126 + (.005 if side == 1 else 0)),
              (side * .259, -.413, 2.117)], .023, M['hair'], n=12, tip=.66)

    # 앞이 트인 숏 재킷, 스카프, 수첩 가방. 어깨 너머로만 스카프 자락이 이어진다.
    coral = mat('sunset', (.97, .079, .036), .55)
    tangerine = mat('tangerine', (.98, .246, .045), .52)
    leather = mat('leather', (.255, .072, .029), .68)
    sea = mat('sea', (.016, .49, .48), .47)
    trim([(.0, -.311, .83), (.0, -.317, 1.005), (.0, -.319, 1.2), (.0, -.289, 1.38)],
         .095, cream, 'spine', n=20, aspect=.21)
    for side in (-1, 1):
        trim([(side * .098, -.297, .815), (side * .081, -.313, 1.003),
              (side * .073, -.317, 1.19), (side * .119, -.291, 1.38)], .024, blue, 'spine')
    band((0, -.005, .807), (0, 0, 1), .394, .036, blue, 'hips', (1, .76, 1))
    band((0, -.005, .8), (0, 0, 1), .428, .01, sea, 'hips', (1, .765, 1))

    # 등에서 올라와 앞을 가로지르는 황갈색 가죽띠
    strap = [(-.254, .21, 1.388), (-.333, .089, 1.473), (-.327, -.116, 1.464),
             (-.227, -.267, 1.33), (-.057, -.349, 1.186), (.125, -.344, 1.04), (.253, -.291, .94)]
    trim(strap, .057, leather, 'chest', n=28, aspect=.33)
    trim([(-.205, -.291, 1.333), (-.033, -.361, 1.202), (.126, -.362, 1.08), (.243, -.307, .97)],
         .005, brass, 'chest', n=14)
    trim([(-.246, -.277, 1.28), (-.084, -.36, 1.144), (.094, -.352, 1.006), (.22, -.295, .9)],
         .005, brass, 'chest', n=14)
    for z in (1.075, .917):
        ball((-.13, -.309, z), (.023, .012, .023), brass, 'spine')

    # 부드러운 삼각 스카프와 옆 매듭
    band((0, .047, 1.479), (0, -.467, 1), .345, .089, coral, 'chest', (1.062, 1.05, 1))
    band((0, .052, 1.539), (0, -.38, 1), .34, .059, tangerine, 'chest', (1.08, 1.072, 1))
    def fold(pts, width, depth, m, tip=.1):
        b = bmesh.new()
        ribbon(b, pts, width, depth, (0, 1.7, 1.5), n=24, k=12, tipw=tip, thin=.65)
        piece(bm_obj(b, 'fold'), m, 'chest')
    fold([(0, -.294, 1.506), (.005, -.355, 1.408), (.019, -.372, 1.313),
          (.037, -.38, 1.224)], .216, .058, coral, .055)
    # 스카프에 박은 작은 황동 단추
    ball((.014, -.424, 1.357), (.039, .017, .039), brass, 'chest', 18)
    band((.014, -.432, 1.357), (0, -1, 0), .038, .006, cream, 'chest')
    fold([(-.335, .137, 1.481), (-.49, .253, 1.536), (-.719, .337, 1.439),
          (-.92, .353, 1.452), (-1.014, .371, 1.54)], .125, .061, coral, .16)
    fold([(-.345, .14, 1.471), (-.518, .266, 1.455), (-.767, .342, 1.29),
          (-.959, .36, 1.207)], .097, .048, tangerine, .08)
    ball((-.383, .16, 1.479), (.114, .105, .1), coral, 'chest')
    # 손과 소켓이 자유롭게 움직이도록 수첩을 재킷의 앞판에 밀착시킨다.
    notebook = Vector((.218, -.299, .92))
    rot = Matrix.Rotation(.451, 3, 'Z') @ Matrix.Rotation(-.144, 3, 'Y')
    def diary(offset, size, color, bevel=.01):
        bpy.ops.mesh.primitive_cube_add(size=1, location=notebook + rot @ Vector(offset))
        ob = bpy.context.object
        ob.rotation_euler = rot.to_euler()
        ob.scale = size
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
        b = ob.modifiers.new('Rounded', 'BEVEL')
        b.width, b.segments = bevel, 3
        bpy.ops.object.modifier_apply(modifier=b.name)
        piece(ob, color, 'spine')

    diary((0, .035, 0), (.257, .051, .293), leather, .02)
    diary((.006, -.004, 0), (.229, .048, .264), cream)
    diary((0, -.038, 0), (.257, .041, .293), tangerine, .017)
    diary((-.11, 0, 0), (.049, .12, .29), leather, .022)
    diary((.085, -.008, 0), (.018, .114, .3), leather, .008)
    diary((.034, -.002, -.151), (.03, .012, .073), sea, .004)
    # 고무 밴드에 고정한 육각 연필과 지우개
    diary((.095, -.079, .035), (.034, .033, .318), brass, .009)
    diary((.095, -.079, .189), (.039, .039, .035), coral, .008)
    diary((.095, -.079, .166), (.041, .039, .021), cream, .006)
    diary((.095, -.079, -.003), (.044, .043, .057), leather, .006)
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=.002, radius2=.018, depth=.048,
                                    location=notebook + rot @ Vector((.095, -.079, -.14)))
    tip = bpy.context.object
    tip.rotation_euler = rot.to_euler()
    piece(tip, cream, 'spine')
    ball(notebook + rot @ Vector((.095, -.079, -.164)), .006, ink, 'spine', 8)
    # 컴퍼스 표식
    c = notebook + rot @ Vector((.005, -.063, 0))
    face = rot @ Vector((0, -1, 0))
    across = rot @ Vector((1, 0, 0))
    ball(c, (.069, .012, .069), ink, 'spine', 24, rot.to_euler())
    band(c + face * .008, face, .069, .008, brass, 'spine')
    center = c + face * .021
    b = bmesh.new()
    points = []
    for i in range(8):
        a = i * math.pi / 4
        points.append(b.verts.new(center + (across * math.cos(a) + Vector((0, 0, 1.14 * math.sin(a)))) * (.02 if i % 2 else .053)))
    peak = b.verts.new(center + face * .018)
    for i in range(8):
        b.faces.new((peak, points[i], points[(i+1) % 8]))
    piece(bm_obj(b, 'star'), cream, 'spine')

    for side, sd in ((-1, 'L'), (1, 'R')):
        d = (EL[sd] - SH[sd]).normalized()
        sleeve = 'upperarm_' + sd
        band(SH[sd] + d * .163, d, .12, .031, cream, sleeve)
        band(SH[sd] + d * .211, d, .118, .018, sea, sleeve)
        d = (WR[sd] - EL[sd]).normalized()
        band(WR[sd] - d * .08, d, .105, .031, blue, 'forearm_' + sd)
        band(WR[sd] - d * .038, d, .112, .019, cream, 'forearm_' + sd)
        # 커프와 한 줄 스티치
        d = (WR[sd] - EL[sd]).normalized()
        band(WR[sd] + d * .054, d, .087, .027, blue, 'forearm_' + sd)
        band(WR[sd] + d * .033, d, .108, .009, aqua, 'forearm_' + sd)
        # 하이탑 운동화와 발목 덧댐, 가죽 패널, 신발 끈.
        foot = 'foot_' + sd
        x = side * .2
        band((x, 0, .295), (0, 0, 1), .126, .023, cream, foot)
        band((x, 0, .266), (0, 0, 1), .132, .016, sea, foot)
        band((x, .006, .234), (0, 0, 1), .134, .021, M['shoe'], foot)
        band((x, -.105, .056), (0, 0, 1), .15, .017, cream, foot, (1, 1.61, 1))
        ball((x, -.255, .102), (.134, .106, .078), cream, foot, 24)
        ball((x, -.157, .193), (.105, .107, .057), blue, foot, 18, (.33, 0, 0))
        for j in range(3):
            y, z = -.209 + j * .042, .225 + j * .016
            trim([(x - .088, y, z - .016), (x, y - .004, z), (x + .088, y, z - .016)], .011, cream, foot, n=8)
        ball((x + side * .152, -.041, .147), (.012, .052, .052), cream, foot)
        ball((x + side * .165, -.041, .147), (.007, .033, .033), brass, foot)
    for (bone, material), objs in pieces.items():
        sel(objs)
        if len(objs) > 1: bpy.ops.object.join()
        name = 'detail_' + bone + '_' + material.name
        o = simple(bpy.context.object, name, material)
        BIND[o.name] = [bone]


if STYLE == 'a': dress_islander()

for o in list(bpy.data.objects):
    if o.type == 'MESH' and o.name != 'hoodie': skin_to(o, BIND.get(o.name, ['chest']), 22.0 if o.name == 'pants' else 18.0)


def ss(a, b, x): x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x)


def skin_hood(o):  # 후드: 거리만으로 나누면 몸통 옆이 팔 뼈에 끌려가 팔을 들 때 날개처럼 부풀었다. 팔 축을 따라 어깨 바깥만 팔, 나머지는 높이로 허리, 가슴
    for n in ('hips', 'spine', 'chest', 'upperarm_L', 'forearm_L', 'upperarm_R', 'forearm_R'): o.vertex_groups.new(name=n)
    G = o.vertex_groups
    for v in o.data.vertices:
        p = o.matrix_world @ v.co; W = {}
        side = 'L' if p.x < 0 else 'R'; sh, el, wr = SH[side], EL[side], WR[side]
        du, df = (el - sh).normalized(), (wr - el).normalized()
        su = (p - sh).dot(du); r = segd(p, sh, el) if su < (el - sh).length else segd(p, el, wr)
        armness = ss(-.06, .07, su) * (1 - ss(.2, .27, r))
        fore = ss(-.05, .05, (p - el).dot(df))
        if armness > 0: W['forearm_' + side] = armness * fore; W['upperarm_' + side] = armness * (1 - fore)
        body = 1 - armness; ch = ss(1.0, 1.24, p.z); hp = 1 - ss(.86, 1.0, p.z)
        W['chest'] = body * ch; W['spine'] = body * (1 - ch) * (1 - hp); W['hips'] = body * (1 - ch) * hp
        for n, w in W.items():
            if w > 1e-3: G[n].add([v.index], w, 'REPLACE')
    md = o.modifiers.new('arm', 'ARMATURE'); md.object = ARM; o.parent = ARM


skin_hood(bpy.data.objects['hoodie'])
# 목 부분 피부는 머리보다 목 뼈에(고개를 돌려도 목이 몸에서 떨어지지 않게)
sk = bpy.data.objects['skin']; ng = sk.vertex_groups.new(name='neck'); hg = sk.vertex_groups['head']; NZ = hm((0, 0, 1.66)).z
for v in sk.data.vertices:
    z = (sk.matrix_world @ v.co).z
    if z < NZ: k = max(0, min(1, (NZ - z) / .12)); ng.add([v.index], k, 'REPLACE'); hg.add([v.index], 1 - k, 'REPLACE')

if STYLE == 'a':
    # 뼈 가중치가 지정된 장식끼리는 같은 재질별로 다시 합친다.
    batches = {}
    for obj in bpy.data.objects:
        if obj.name.startswith('detail_'):
            batches.setdefault(obj.data.materials[0], []).append(obj)
    for material, objs in batches.items():
        if len(objs) > 1:
            sel(objs)
            bpy.ops.object.join()
            bpy.context.object.name = 'detail_' + material.name

# ───── 자세 도구: 뼈가 목표 점을 향하게(팔, 다리), 몸통과 머리는 세계 축 둘레로 돌림
sel([ARM]); bpy.ops.object.mode_set(mode='POSE'); PB = ARM.pose.bones
for pb in PB: pb.rotation_mode = 'QUATERNION'


def upd(): bpy.context.view_layer.update()


def rest():
    for pb in PB: pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0); pb.scale = (1, 1, 1)
    upd()


def aim(n, target):  # 뼈 끝이 목표 점을 향하도록(뼈 축 비틀림은 최소)
    pb = PB[n]; m = pb.matrix.copy(); h = m.translation.copy(); cur = (m.to_3x3() @ Vector((0, 1, 0))).normalized(); want = (Vector(target) - h).normalized()
    q = cur.rotation_difference(want); r = q.to_matrix() @ m.to_3x3(); pb.matrix = Matrix.Translation(h) @ r.to_4x4(); upd()


def turn(n, axis, ang):  # 세계 축 둘레로 그 뼈(와 자식)를 돌림
    pb = PB[n]; m = pb.matrix.copy(); h = m.translation.copy(); r = Matrix.Rotation(ang, 3, Vector(axis)) @ m.to_3x3(); pb.matrix = Matrix.Translation(h) @ r.to_4x4(); upd()


def head_of(n): return PB[n].matrix.translation.copy()


def arm(sd, elbow, wrist, tip=None):  # 팔꿈치, 손목 목표(어깨 기준 상대가 아니라 몸 기준 절대 좌표)
    aim('upperarm_' + sd, elbow); aim('forearm_' + sd, wrist)
    if tip is not None: aim('hand_' + sd, tip)


def lg(v):  # 다리 자세 목표도 늘어난 다리에 맞춤(앞뒤로 굽는 양도 같은 배율)
    v = Vector(v); return Vector((v.x, v.y * LK, gz(v.z)))


def leg(sd, knee, ankle, toe=None):
    aim('thigh_' + sd, lg(knee)); aim('shin_' + sd, lg(ankle))
    if toe is not None: aim('foot_' + sd, lg(toe))


def key(f, bones):
    for n in bones:
        PB[n].keyframe_insert('rotation_quaternion', frame=f)
        if n in ('hips', 'root'): PB[n].keyframe_insert('location', frame=f)
        if n.startswith('eye_'): PB[n].keyframe_insert('scale', frame=f)


BODY = ['hips', 'spine', 'chest', 'neck', 'head', 'eye_L', 'eye_R', 'thigh_L', 'shin_L', 'foot_L', 'thigh_R', 'shin_R', 'foot_R']
ARML = ['upperarm_L', 'forearm_L', 'hand_L']; ARMR = ['upperarm_R', 'forearm_R', 'hand_R']; ALL = ['root'] + BODY + ARML + ARMR
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)  # Blender 세계 축(앞이 -Y): X 둘레 + 는 앞으로 숙임, Z 둘레 + 는 앞이 +X(오른쪽) 쪽으로 돎
ACTS = []


def action(name, frames, bones, fn, loop=False):
    """frames: 키 프레임 목록, fn(f) 가 그 프레임의 자세를 만든다(쉬는 자세에서 시작)."""
    a = bpy.data.actions.new(name); a.use_fake_user = True; ARM.animation_data_create(); ARM.animation_data.action = a
    for f in frames: rest(); fn(f); key(f, bones)
    if loop:  # 마지막 프레임 = 첫 프레임
        rest(); fn(frames[0]); key(frames[-1] + (frames[1] - frames[0]) if len(frames) > 1 else frames[0], bones)
    ACTS.append(a); return a


def blink(f, at):  # at 프레임 근처에서 눈 감기. 눈 뼈는 앞(-Y)을 향하고 로컬 Z 가 위아래라 Z 만 납작하게
    k = max(0, 1 - abs(f - at) / 3)
    for sd in 'LR': PB['eye_' + sd].scale = (1, 1, max(.1, 1 - .92 * k))


def stand_arms(sd, sw=0):  # 쉬는 팔: 몸 옆으로 내림, sw 만큼 앞뒤로 흔들림
    sx = -1 if sd == 'L' else 1; s = head_of('upperarm_' + sd)
    arm(sd, s + Vector((sx * .1, -.03 - sw * .2, -.23)), s + Vector((sx * .16, -.1 - sw * .35, -.45)), s + Vector((sx * .17, -.14 - sw * .4, -.6)))


# 1 숨쉬기(몸과 다리, 4초 반복): 가슴이 살짝 들리고 고개가 기울었다 돌아옴, 2.6초쯤 눈 깜빡
def f_idle(f):
    u = f / 120 * math.tau
    PB['hips'].location = (0, math.sin(u) * .004, 0); turn('chest', X, math.sin(u) * .025); turn('neck', Y, math.sin(u + .6) * .035); turn('head', X, math.sin(u + 1.3) * .03); turn('head', Z, math.sin(u * .5) * .05)
    blink(f, 78)


action('idle', [0, 15, 30, 45, 60, 75, 78, 81, 90, 105], BODY, f_idle, loop=True)


# 2 팔 쉬는 자세(양쪽 따로, 반복): 숨과 함께 아주 조금 흔들림
def armclip(sd, fn, name, frames=(0, 30, 60, 90), loop=True): action(name, list(frames), ['upperarm_' + sd, 'forearm_' + sd, 'hand_' + sd], fn, loop)


armclip('L', lambda f: stand_arms('L', math.sin(f / 120 * math.tau) * .04), 'armL_rest')
armclip('R', lambda f: stand_arms('R', math.sin(f / 120 * math.tau + 1) * .04), 'armR_rest')


# 3 물건 든 팔: 오른손 = 무기를 쥐고 옆으로(손등이 바깥, 팔꿈치 굽힘), 손바닥 = 앞에 내밀어 위로 띄워 보이기(왼손, 오른손)
def grip(sd, f):
    sx = -1 if sd == 'L' else 1; s = head_of('upperarm_' + sd); b = math.sin(f / 120 * math.tau) * .015
    arm(sd, s + Vector((sx * .12, .02, -.26)), s + Vector((sx * .2, -.26, -.38 + b)), s + Vector((sx * .22, -.4, -.36 + b)))


def palm(sd, f):
    sx = -1 if sd == 'L' else 1; s = head_of('upperarm_' + sd); b = math.sin(f / 120 * math.tau + .5) * .02
    arm(sd, s + Vector((sx * .1, -.08, -.28)), s + Vector((sx * .02, -.42, -.26 + b)), s + Vector((-sx * .08, -.56, -.22 + b)))


armclip('R', lambda f: grip('R', f), 'armR_grip'); armclip('L', lambda f: palm('L', f), 'armL_palm'); armclip('R', lambda f: palm('R', f), 'armR_palm')


# 4 받기(1.4초, 온몸): 글 쪽(캐릭터 앞)을 보며 두 손을 앞으로 모아 받고, 머리 위로 들어 올렸다가 내림. 15프레임(0.5초)에 손이 모임
CATCH_AT = 15


def f_catch(f):
    u = f / 42
    reach = min(1, f / 13) if f <= 20 else max(0, 1 - (f - 20) / 8)
    lift = 0 if f < 20 else (min(1, (f - 20) / 8) if f < 34 else max(0, 1 - (f - 34) / 8))
    turn('spine', X, .06 * reach - .05 * lift); turn('chest', X, .05 * reach - .08 * lift); turn('head', X, .1 * reach - .2 * lift)
    PB['hips'].location = (0, 0, 0)
    if f >= 20 and f <= 26: PB['hips'].location = (0, -.03 * math.sin((f - 20) / 6 * math.pi), 0)  # 받는 순간 살짝 움찔(로컬 Y 는 위아래)
    for sd in 'LR':
        sx = -1 if sd == 'L' else 1; s = head_of('upperarm_' + sd)
        rest_e, rest_w, rest_t = s + Vector((sx * .1, -.03, -.23)), s + Vector((sx * .16, -.1, -.45)), s + Vector((sx * .17, -.14, -.6))
        rc_e, rc_w, rc_t = s + Vector((sx * .02, -.24, -.12)), Vector((sx * .1, -.62, 1.28)), Vector((sx * .02, -.74, 1.3))  # 앞으로 모은 손
        up_e, up_w, up_t = s + Vector((sx * .1, -.08, .22)), Vector((sx * .14, -.2, 2.62)), Vector((sx * .06, -.22, 2.78))  # 머리 위
        def mix(a, b, k): return a.lerp(b, k)
        e = mix(mix(rest_e, rc_e, reach), up_e, lift); w = mix(mix(rest_w, rc_w, reach), up_w, lift); t = mix(mix(rest_t, rc_t, reach), up_t, lift)
        arm(sd, e, w, t)
    blink(f, 999)


action('catch', list(range(0, 43, 2)), ALL[1:], f_catch)


# 5 머리에 얹기(1.1초): 두 손을 머리 위로 올렸다가 정수리에 내려놓고 툭 치며 내림. 14프레임에 머리에 닿음
def f_head(f):
    up = min(1, f / 9) if f < 20 else max(0, 1 - (f - 20) / 12)
    down = 0 if f < 9 else min(1, (f - 9) / 5) if f < 20 else 1
    turn('head', X, .08 * down * up); turn('chest', X, -.04 * up)
    for sd in 'LR':
        sx = -1 if sd == 'L' else 1; s = head_of('upperarm_' + sd)
        re, rw, rt = s + Vector((sx * .1, -.03, -.23)), s + Vector((sx * .16, -.1, -.45)), s + Vector((sx * .17, -.14, -.6))
        he, hw, ht = s + Vector((sx * .22, -.06, .2)), hm((sx * .2, -.06, 2.72 - .14 * down)), hm((sx * .06, -.05, 2.78 - .16 * down))
        arm(sd, re.lerp(he, up), rw.lerp(hw, up), rt.lerp(ht, up))


action('equip_head', list(range(0, 34, 2)), ALL[1:], f_head)


# 6 등에 메기(1.2초): 오른팔을 어깨 너머로 넘겨 등에 걸고, 어깨를 한 번 으쓱. 16프레임에 등에 닿음
def f_back(f):
    up = min(1, f / 10) if f < 18 else max(0, 1 - (f - 18) / 12)
    shrug = math.sin(max(0, min(1, (f - 18) / 10)) * math.pi)
    turn('chest', Z, -.18 * up); turn('chest', X, .05 * up); turn('head', Z, -.14 * up); PB['hips'].location = (0, .02 * shrug, 0)
    s = head_of('upperarm_R'); re, rw, rt = s + Vector((.1, -.03, -.23)), s + Vector((.16, -.1, -.45)), s + Vector((.17, -.14, -.6))
    be, bw, bt = s + Vector((.12, -.1, .24)), Vector((.3, .2, 1.86)), Vector((.18, .36, 1.78))
    arm('R', re.lerp(be, up), rw.lerp(bw, up), rt.lerp(bt, up))
    stand_arms('L', -.1 * up)


action('equip_back', list(range(0, 37, 2)), ALL[1:], f_back)


# 7 휘두르기(1초): 오른손 무기를 머리 위로 들었다가 앞으로 크게 내리치고 다시 쥔 자세로. 왼팔은 균형
def f_swing(f):
    wind = min(1, f / 9) if f < 12 else 0
    hit = 0 if f < 9 else (min(1, (f - 9) / 5) if f < 20 else max(0, 1 - (f - 20) / 10))
    turn('spine', Z, .25 * wind - .3 * hit); turn('chest', X, -.08 * wind + .14 * hit); turn('head', X, .06 * hit)
    s = head_of('upperarm_R')
    ge, gw, gt = s + Vector((.12, .02, -.26)), s + Vector((.2, -.26, -.38)), s + Vector((.22, -.4, -.36))
    we, ww, wt = s + Vector((.2, .08, .2)), Vector((.5, .1, 2.45)), Vector((.4, .02, 2.62))
    he, hw, ht = s + Vector((.06, -.3, -.12)), Vector((.2, -.7, 1.0)), Vector((.12, -.86, .92))
    e = ge.lerp(we, wind).lerp(he, hit); w = gw.lerp(ww, wind).lerp(hw, hit); t = gt.lerp(wt, wind).lerp(ht, hit)
    arm('R', e, w, t); stand_arms('L', .25 * hit - .15 * wind)
    leg('L', (-.2, -.12 * hit, .48), (-.2, -.1 * hit, .18))


action('swing', list(range(0, 31, 2)), ALL[1:], f_swing)


# 8 들어 보이기(1초, 왼손 물건): 왼손을 눈높이로 올려 바라보고 내림
def f_show(f):
    up = math.sin(min(1, f / 30) * math.pi)
    turn('head', Z, -.3 * up); turn('head', X, -.05 * up); turn('chest', Z, -.1 * up)
    s = head_of('upperarm_L'); pe, pw, pt = s + Vector((-.1, -.08, -.28)), s + Vector((-.02, -.42, -.26)), s + Vector((.08, -.56, -.22))
    ue, uw, ut = s + Vector((-.16, -.22, -.08)), Vector((-.3, -.56, 1.86)), Vector((-.2, -.66, 1.96))
    arm('L', pe.lerp(ue, up), pw.lerp(uw, up), pt.lerp(ut, up))


action('show', list(range(0, 31, 2)), ['head', 'chest'] + ARML, f_show)


# 9 완성(2.4초): 살짝 웅크렸다가 뛰어오르며 오른손을 높이 들고, 착지 후 가슴을 펴고 섬
def f_win(f):
    crouch = math.sin(min(1, f / 12) * math.pi / 2) if f < 12 else max(0, 1 - (f - 12) / 4)
    jump = math.sin(max(0, min(1, (f - 12) / 18)) * math.pi)
    land = math.sin(max(0, min(1, (f - 30) / 10)) * math.pi)
    raise_ = 0 if f < 12 else min(1, (f - 12) / 8)
    PB['hips'].location = (0, -.12 * crouch + .32 * jump - .06 * land, 0)
    turn('spine', X, .12 * crouch - .04 * raise_); turn('chest', X, -.06 * raise_); turn('head', X, -.12 * raise_ + .08 * crouch)
    for sd in 'LR':
        sx = -1 if sd == 'L' else 1; leg(sd, (sx * .2, -.16 * (crouch + land), .48 + .06 * crouch), (sx * .2, .02, .18 + .1 * crouch * 0), None)
    s = head_of('upperarm_R'); re, rw, rt = s + Vector((.1, -.03, -.23)), s + Vector((.16, -.1, -.45)), s + Vector((.17, -.14, -.6))
    ue, uw, ut = s + Vector((.14, -.04, .24)), Vector((.66, -.12, 2.58)), Vector((.68, -.14, 2.76))
    arm('R', re.lerp(ue, raise_), rw.lerp(uw, raise_), rt.lerp(ut, raise_))
    s = head_of('upperarm_L'); le, lw, lt = s + Vector((-.1, -.03, -.23)), s + Vector((-.16, -.1, -.45)), s + Vector((-.17, -.14, -.6))
    fe, fw_, ft = s + Vector((-.16, -.16, -.2)), s + Vector((-.06, -.3, -.04)), s + Vector((.0, -.34, .04))  # 왼 주먹을 가슴 앞에
    arm('L', le.lerp(fe, raise_), lw.lerp(fw_, raise_), lt.lerp(ft, raise_))


action('victory', list(range(0, 73, 2)), ALL[1:], f_win)


# ───── 물건마다 다른 동작(형락 님 12/11 20:18 "오브젝트마다 연출 다르게"). 팔 자세는 (팔꿈치, 손목, 손끝) 목표 점, 오른쪽(+X) 좌표로 적고 왼쪽은 x 를 뒤집는다
def kf(f, keys):  # 프레임 사이를 부드럽게 잇는다. 값은 수, Vector, 또는 그 묶음
    if f <= keys[0][0]: return keys[0][1]
    for (f0, a), (f1, b) in zip(keys, keys[1:]):
        if f <= f1:
            x = (f - f0) / max(1e-6, f1 - f0); x = x * x * (3 - 2 * x)
            return tuple(p.lerp(q, x) for p, q in zip(a, b)) if isinstance(a, tuple) else a + (b - a) * x
    return keys[-1][1]


def P(e, w, t): return (Vector(e), Vector(w), Vector(t))
def MIR(p): return tuple(Vector((-v.x, v.y, v.z)) for v in p)
def ADD(p, d): return tuple(v + Vector(d) for v in p)


REST = P((.54, -.03, 1.1), (.6, -.1, .88), (.61, -.14, .73))
FRONT = P((.56, -.15, 1.1), (.38, -.45, 1.28), (.3, -.58, 1.3))
REACH = P((.46, -.24, 1.21), (.1, -.62, 1.28), (.02, -.74, 1.3))
READ = P((.52, -.18, 1.1), (.24, -.5, 1.22), (.14, -.6, 1.3))
WIDE = P((.58, -.2, 1.15), (.44, -.55, 1.28), (.4, -.68, 1.3))
BELLY = P((.52, -.15, 1.03), (.22, -.48, 1.05), (.12, -.58, 1.08))
OVER = P((.58, -.05, 1.6), (.36, -.08, 2.55), (.3, -.08, 2.7))
CHEST = P((.5, -.2, 1.1), (.15, -.42, 1.3), (.05, -.46, 1.38))
OPEN = P((.64, -.12, 1.28), (.84, -.3, 1.4), (.94, -.38, 1.44))
SALUTE = P((.7, -.22, 1.55), hm((.36, -.42, 2.04)), hm((.2, -.47, 2.15)))
CHIN = P((.62, -.3, 1.22), hm((.24, -.5, 1.6)), hm((.12, -.52, 1.74)))
UP = P((.6, -.1, 1.62), (.62, -.25, 2.06), (.6, -.3, 2.26))
OUT = P((.68, -.02, 1.28), (.9, -.05, 1.22), (1.03, -.06, 1.2))
TBACK = P((.55, .2, 1.6), (.5, .35, 1.95), (.45, .38, 2.1))
TFWD = P((.55, -.25, 1.35), (.6, -.6, 1.4), (.62, -.75, 1.4))
WAIT = P((.65, -.15, 1.35), (.88, -.32, 1.45), (1.0, -.38, 1.5))
GOT = P((.62, -.1, 1.22), (.76, -.26, 1.18), (.84, -.33, 1.18))
GRIP = P((.56, .02, 1.07), (.64, -.26, .95), (.66, -.4, .97))
UBACK = P((.5, .1, 1.1), (.56, .3, .9), (.57, .38, .85))
UFWD = P((.52, -.2, 1.12), (.45, -.55, 1.15), (.42, -.7, 1.2))
FLICK = P((.56, -.15, 1.12), (.38, -.45, 1.38), (.32, -.55, 1.48))
AIM = P((.55, -.3, 1.38), (.5, -.6, 1.42), (.48, -.75, 1.43))
TOSSUP = P((.55, -.15, 1.65), (.48, -.2, 2.15), (.45, -.22, 2.35))
READY = P((.62, -.1, 1.38), (.6, -.3, 1.7), (.55, -.35, 1.85))
HEADP = P((.64, -.06, 1.55), hm((.2, -.06, 2.6)), hm((.06, -.05, 2.64)))
PUP = P((.58, -.15, 1.62), (.55, -.4, 2.05), (.52, -.45, 2.2))
PDOWN = P((.6, -.25, 1.2), (.6, -.55, .95), (.6, -.62, .8))
PALM = P((.54, -.08, 1.05), (.46, -.42, 1.07), (.36, -.56, 1.11))


def shot(name, n, R=None, L=None, body=None, step=2):
    def fn(f):  # 팔 목표는 선 자세 기준이라 몸이 뜨거나 내려간 만큼 같이 옮긴다
        if body: body(f)
        up = Vector((0, 0, PB['hips'].location[1]))
        if R: arm('R', *(v + up for v in kf(f, R)))
        else: stand_arms('R')
        if L: arm('L', *(v + up for v in kf(f, [(k, MIR(p)) for k, p in L])))
        else: stand_arms('L')
    frames = list(range(0, n + 1, step)); frames[-1] = n; action(name, frames, ALL[1:], fn)


def bd(f, hips=None, spine=None, chest=None, head=None, headY=None, headZ=None, chestZ=None, legs=None):
    hy = kf(f, hips) if hips else 0; PB['hips'].location = (0, hy, 0)
    if spine: turn('spine', X, kf(f, spine))
    if chestZ: turn('chest', Z, kf(f, chestZ))
    if chest: turn('chest', X, kf(f, chest))
    if headZ: turn('head', Z, kf(f, headZ))
    if headY: turn('head', Y, kf(f, headY))
    if head: turn('head', X, kf(f, head))
    for sd in 'LR':  # 몸이 내려가면 무릎이 앞으로 굽고, 뜨면 다리가 늘어진다
        sx = -1 if sd == 'L' else 1; dn = min(0, hy); up = max(0, hy); sw = legs(f, sx) if legs else 0
        leg(sd, (sx * .2, -.05 + dn * 1.6 - sw, .48 + hy * .6 + up * .4), (sx * .2, .02 + sw * .6, .18 + up))


# 학사모 던지기(48): 오른손에 든 모자를 아래로 내렸다가 높이 던지고, 올려다본 뒤 두 손으로 머리에 받아 씀. 36 프레임에 머리에 닿음
shot('toss', 48, R=[(0, FRONT), (8, ADD(FRONT, (0, 0, -.14))), (13, TOSSUP), (22, READY), (32, HEADP), (40, HEADP), (48, REST)],
     L=[(0, REST), (12, REST), (22, READY), (32, HEADP), (40, HEADP), (48, REST)],
     body=lambda f: bd(f, hips=[(0, 0), (8, -.06), (13, .04), (20, 0), (36, -.03), (40, 0)], head=[(0, 0), (12, -.3), (28, -.32), (34, .06), (40, 0)], chest=[(0, 0), (13, -.08), (30, 0)]))
# 경례(54): 가슴을 펴고 오른손을 이마에. 10~44 유지
shot('salute', 54, R=[(0, REST), (10, SALUTE), (44, SALUTE), (54, REST)],
     body=lambda f: bd(f, hips=[(0, 0), (8, .015), (46, .015), (54, 0)], chest=[(0, 0), (10, -.07), (44, -.07), (54, 0)], head=[(0, 0), (10, -.06), (44, -.06), (54, 0)]))
# 읽기(60): 두 손으로 책을 펴 들고 내려다봄, 30 즈음 오른손으로 한 장 넘김
shot('read', 60, R=[(0, REACH), (8, READ), (26, READ), (31, P((.5, -.2, 1.15), (.05, -.52, 1.28), (-.05, -.6, 1.33))), (37, READ), (54, READ), (60, REST)],
     L=[(0, REACH), (8, READ), (54, READ), (60, REST)], body=lambda f: bd(f, head=[(0, 0), (8, .24), (20, .3), (40, .22), (54, .24), (60, 0)], chest=[(0, 0), (8, .05), (54, .05), (60, 0)]))
# 펼치기(56): 두루마리를 양손으로 좌우로 펼쳐 읽고 다시 만다
shot('unroll', 56, R=[(0, REACH), (12, WIDE), (40, WIDE), (48, READ), (56, REST)], L=[(0, REACH), (12, WIDE), (40, WIDE), (48, READ), (56, REST)],
     body=lambda f: bd(f, head=[(0, 0), (12, .2), (40, .2), (50, 0)], headZ=[(0, 0), (16, .12), (28, -.12), (38, 0)]))
# 활공(60): 웅크렸다 뛰어올라 머리 위 손잡이를 잡고 천천히 내려옴, 착지
shot('glide', 60, R=[(0, REACH), (8, OVER), (50, OVER), (58, REST)], L=[(0, REACH), (8, OVER), (50, OVER), (58, REST)],
     body=lambda f: bd(f, hips=[(0, 0), (7, -.12), (13, .24), (44, .04), (48, -.08), (54, 0)], head=[(0, 0), (8, -.1), (44, .05), (54, 0)],
                       legs=lambda f, sx: (math.sin(f * .35 + (sx > 0) * 2.2) * .07 if 14 < f < 46 else 0)))
# 하트(46): 두 손을 가슴에 모아 품었다가 팔을 활짝 펼침
shot('heart', 46, R=[(0, REACH), (12, CHEST), (30, CHEST), (37, OPEN), (46, REST)], L=[(0, REACH), (12, CHEST), (30, CHEST), (37, OPEN), (46, REST)],
     body=lambda f: bd(f, head=[(0, 0), (12, .16), (30, .16), (37, -.14), (46, 0)], chest=[(0, 0), (12, .05), (30, .05), (37, -.08), (46, 0)]))
# 던졌다 되부르기(42): 도끼를 뒤로 젖혀 던지고, 팔을 뻗어 기다렸다가 돌아온 도끼를 33에 받아 쥠
shot('recall', 42, R=[(0, FRONT), (9, TBACK), (14, TFWD), (20, WAIT), (31, WAIT), (34, GOT), (42, GRIP)], L=[(0, REST), (9, ADD(REST, (0, .1, .05))), (14, ADD(REST, (.05, -.25, .15))), (30, REST)],
     body=lambda f: bd(f, chestZ=[(0, 0), (9, .28), (14, -.3), (20, -.15), (31, -.15), (34, -.24), (42, 0)], spine=[(0, 0), (14, .08), (31, .02), (34, .07), (42, 0)],
                       head=[(0, 0), (14, .04), (32, 0)], headZ=[(0, 0), (16, -.2), (31, -.25), (36, 0)]))
# 주사위 굴리기(40): 아래로 젖혔다 앞으로 굴리고, 몸을 숙여 굴러가는 주사위를 지켜봄
shot('roll', 40, R=[(0, FRONT), (10, UBACK), (15, UFWD), (22, P((.54, -.15, 1.05), (.5, -.35, .95), (.48, -.42, .85))), (40, REST)],
     body=lambda f: bd(f, chestZ=[(0, 0), (10, .2), (15, -.12), (24, 0)], spine=[(0, 0), (15, .14), (34, .14), (40, 0)], head=[(0, 0), (15, .2), (34, .24), (40, 0)], hips=[(0, 0), (15, -.04), (34, -.04), (40, 0)]))
# 총 돌리기(48): 손 앞에서 총을 돌리고(물건은 three.js 에서 돎) 앞으로 겨눠 세 번 쏨(31, 34, 37), 반동
aimk = [(24, FRONT), (29, AIM)] + sum(([(k, ADD(AIM, (0, .06, .06))), (k + 1.5, AIM)] for k in (31, 34, 37)), []) + [(40, AIM), (48, GRIP)]
shot('twirl', 48, R=[(0, FRONT), (12, ADD(FRONT, (.03, 0, .03))), (18, ADD(FRONT, (-.03, 0, -.02)))] + aimk, step=1,
     body=lambda f: bd(f, chestZ=[(0, 0), (29, -.12), (40, -.12), (48, 0)], head=[(0, 0), (8, .1), (24, .1), (29, 0)]))
# 한 바퀴(40): 팔을 벌리고 살짝 뛰며 돎(몸 돌기는 three.js 가 맡음)
shot('spin', 40, R=[(0, REST), (8, OUT), (34, OUT), (42, REST)], L=[(0, REST), (8, OUT), (34, OUT), (40, REST)],
     body=lambda f: bd(f, hips=[(0, 0), (8, -.05), (14, .14), (22, 0)], head=[(0, 0), (10, -.12), (34, -.12), (40, 0)]))
# 깃발 꽂기(50): 왼손으로 높이 들었다 바닥에 꽂고, 일어나 가슴을 폄, 다시 집어 듦
shot('plant', 50, L=[(0, REACH), (10, PUP), (16, PDOWN), (24, PDOWN), (34, REST), (44, ADD(PDOWN, (0, .05, .25))), (50, PALM)],
     body=lambda f: bd(f, hips=[(0, 0), (10, .03), (16, -.08), (24, -.08), (32, 0)], spine=[(0, 0), (10, -.06), (16, .22), (24, .2), (32, 0)], chest=[(0, 0), (34, -.07), (42, 0)],
                       head=[(0, 0), (10, -.12), (16, .15), (26, 0), (36, -.08), (44, .1), (50, 0)]))
# 게임패드(44, 형락 님 12/11 21:40 "패드 쥐는 동작이 엉성"): 두 손이 패드 양쪽 손잡이를 쥐고(손바닥 사이 약 .42) 배 앞에서 내려다보며 엄지로 연타.
# 팔 전체를 들썩이지 않고 손끝만 번갈아 눌러 까딱이고, 몸은 피하듯 좌우로 기울었다 30 에서 번쩍 들어 올림
PADH = P((.47, -.08, 1.06), (.27, -.44, 1.12), (.19, -.53, 1.17))
def TIP(p, dz): return (p[0], p[1], p[2] + Vector((0, 0, dz)))
padk = lambda sx: [(0, REACH), (8, PADH)] + [(k, TIP(PADH, -.03 if (k // 3 + (sx > 0)) % 2 else .004)) for k in range(10, 29, 3)] + [(30, PADH), (36, P((.6, -.1, 1.5), (.27, -.35, 1.8), (.19, -.42, 1.92))), (44, REST)]
shot('pad', 44, R=padk(1), L=padk(-1), step=1, body=lambda f: bd(f, head=[(0, 0), (8, .26), (30, .26), (36, -.14), (44, 0)], spine=[(0, 0), (8, .07), (30, .07), (34, -.03), (44, 0)],
                                                                 chestZ=[(0, 0), (11, 0), (15, .07), (20, -.07), (25, .05), (29, 0)], hips=[(0, 0), (8, -.02), (30, -.02), (35, .07), (40, 0)]))
# 들어 올리기(56): 받은 물건을 두 손으로 머리 위로 높이 들어 보임(아이템을 얻는 순간). 살짝 뛰었다 내려와 14~40 유지, 가슴을 펴고 올려다봄, 50 에 손을 내림
RAISE = P((.6, -.1, 1.66), hm((.34, -.2, 2.42)), hm((.26, -.22, 2.58)))
shot('raise', 56, R=[(0, REACH), (6, CHEST), (14, RAISE), (27, ADD(RAISE, (0, 0, .03))), (40, RAISE), (48, CHEST), (56, REST)], L=[(0, REACH), (6, CHEST), (14, RAISE), (27, ADD(RAISE, (0, 0, .03))), (40, RAISE), (48, CHEST), (56, REST)],
     body=lambda f: bd(f, hips=[(0, 0), (5, -.07), (12, .1), (18, 0), (40, 0), (46, -.03), (52, 0)], head=[(0, 0), (12, -.17), (40, -.17), (48, 0)], chest=[(0, 0), (12, -.08), (40, -.08), (50, 0)]))
# 생각(46): 오른손을 턱에 대고 갸웃, 24 에 번뜩(손을 들고 고개를 듦)
shot('think', 46, R=[(0, REST), (10, CHIN), (22, CHIN), (26, UP), (36, UP), (46, REST)],
     body=lambda f: bd(f, headY=[(0, 0), (10, .14), (22, .14), (26, 0)], head=[(0, 0), (10, -.08), (22, -.1), (26, -.18), (36, -.1), (46, 0)], hips=[(0, 0), (24, 0), (27, .04), (32, 0)]))
# 동전 튕기기(40): 엄지로 튕겨 올리고 올려다봤다가 30 에 다시 받음
shot('flip', 40, R=[(0, FRONT), (8, ADD(FRONT, (0, 0, -.06))), (11, FLICK), (26, ADD(FRONT, (0, 0, .04))), (31, ADD(FRONT, (0, 0, .07))), (40, FRONT)],
     body=lambda f: bd(f, head=[(0, 0), (11, -.1), (18, -.32), (26, -.2), (31, .04), (40, 0)]))

rest(); ARM.animation_data.action = None
bpy.ops.object.mode_set(mode='OBJECT')
# 모든 동작을 NLA 트랙으로 올려 내보내기에 클립으로 담기게
for a in ACTS:
    tr = ARM.animation_data.nla_tracks.new(); tr.name = a.name; st = tr.strips.new(a.name, int(a.frame_range[0]), a)
    try: st.action_slot = a.slots[0]
    except Exception: pass

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
out = args[0] if args else '../char/hero.glb'
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=out, export_yup=True, export_animations=True, export_animation_mode='NLA_TRACKS', export_skins=True, export_def_bones=False, export_apply=False,
                          export_force_sampling=True, export_frame_step=1, export_optimize_animation_size=True, export_texcoords=False, export_draco_mesh_compression_enable=False)
print('done', out, os.path.getsize(out))
if len(args) > 1:
    png = args[1]; w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.03, .03, .05, 1)
    l = bpy.data.lights.new('l', 'SUN'); l.energy = 3; lo = bpy.data.objects.new('l', l); col.objects.link(lo); lo.rotation_euler = (.8, .2, -.6)
    cam = bpy.data.cameras.new('c'); cam.lens = 60; co = bpy.data.objects.new('c', cam); col.objects.link(co); co.location = (2.2, -6.4, 1.9)
    co.rotation_euler = (Vector((0, 0, 1.2)) - co.location).to_track_quat('-Z', 'Y').to_euler(); S.camera = co
    S.render.engine = 'BLENDER_WORKBENCH'; S.render.resolution_x = 600; S.render.resolution_y = 800; S.render.filepath = png; bpy.ops.render.render(write_still=True)
