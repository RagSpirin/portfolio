# lab/home 오른쪽 캐릭터(형락 님 12/11 18:44 "모델과 애니메이션 고도화, 덕지덕지 붙는 느낌"): 뼈대가 있는 한 벌 모델과 동작 클립.
# char_build.py 의 찰흙 인형 모습(앞머리, 검은 후드, 흰 운동화)을 그대로 쓰되 팔다리가 관절에서 부드럽게 굽도록 뼈에 무게를 나눠 싣는다.
# 물건은 몸에 덕지덕지 붙이지 않고 정해진 칸(오른손, 왼손, 머리, 등)의 소켓 뼈에만 단다.
# 쓰는 법: python3 hero_build.py ../char/hero.glb [미리보기.png]
import bpy, bmesh, math, sys, os
from mathutils import Vector, Matrix, Quaternion

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
col = S.collection
FPS = 30; S.render.fps = FPS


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

# ───── 몸 만들기
skin = [sph((0, 0, HZ), (.5, .47, .5)), sph((0, -.02, HZ - .16), (.47, .44, .36)), sph((-.5, .02, HZ - .04), (.06, .09, .11)), sph((.5, .02, HZ - .04), (.06, .09, .11)),
        sph((0, -.47, HZ - .1), (.055, .06, .05)), sph((0, .02, 1.52), (.15, .15, .18))]
fuse(skin, 'skin', M['skin'], .016, 8, .2)
cap = sph((0, .04, HZ + .06), (.56, .54, .5), 48)
sel([cap]); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.bisect(plane_co=(0, -.2, HZ + .2), plane_no=(0, -.7, -.7), use_fill=True, clear_outer=True); bpy.ops.object.mode_set(mode='OBJECT')
hair = [cap]
for i in range(11):  # 앞머리 술(조금 더 촘촘하게)
    t = (i - 5) / 5; a = t * 1.08
    hair.append(sph((math.sin(a) * .47, -math.cos(a) * .44 + .01, HZ + .2 - abs(t) * .06 + (.025 if i % 2 else 0)), (.095, .07, .15 + (.035 if i % 3 == 0 else 0)), 16))
for sx in (-1, 1): hair += [sph((sx * .49, .04, HZ + .12), (.07, .15, .13), 16), sph((sx * .36, .34, HZ - .08), (.2, .2, .3), 16)]
hair += [sph((0, .43, HZ - .1), (.34, .16, .34), 16), sph((.12, -.12, HZ + .52), (.2, .2, .09), 16), sph((-.2, .1, HZ + .52), (.2, .22, .08), 16), sph((.06, .2, HZ + .5), (.16, .16, .08), 16)]
fuse(hair, 'hair', M['hair'], .016, 6, .2)
for sx, sd in ((-1, 'L'), (1, 'R')):
    simple(sph((sx * .18, -.455, HZ - .02), (.05, .022, .068), 20), 'eye' + sd, M['eye'])
    hl = sph((sx * .18 + .018, -.478, HZ + .012), (.013, .006, .016), 10); simple(hl, 'eyehl' + sd, mat('hl' + sd, (1, 1, 1), .2, 0, (1, 1, 1)))
    b = sph((sx * .18, -.455, HZ + .125), (.075, .018, .016), 16); b.rotation_euler = (0, sx * .12, sx * -.2); simple(b, 'brow' + sd, M['hair'])
cu = bpy.data.curves.new('m', 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('BEZIER'); sp.bezier_points.add(2)
for p, co in zip(sp.bezier_points, [(-.09, -.43, HZ - .245), (0, -.458, HZ - .27), (.09, -.43, HZ - .245)]): p.co = co; p.handle_left_type = p.handle_right_type = 'AUTO'
cu.bevel_depth = .013; cu.bevel_resolution = 4; cu.use_fill_caps = True; mo = bpy.data.objects.new('mouth', cu); col.objects.link(mo); sel([mo]); bpy.ops.object.convert(target='MESH'); simple(bpy.context.object, 'mouth', M['mouth'])

hood = [sph((0, 0, 1.2), (.41, .31, .4)), sph((0, -.01, .98), (.4, .3, .3)), sph((-.36, 0, 1.36), (.17, .17, .16)), sph((.36, 0, 1.36), (.17, .17, .16))]
for sd in 'LR': hood += chain(SH[sd], EL[sd], .14, .128, 7) + chain(EL[sd], WR[sd], .128, .118, 6)
bpy.ops.mesh.primitive_torus_add(major_radius=.27, minor_radius=.1, location=(0, .07, 1.5), rotation=(.3, 0, 0)); hood.append(bpy.context.object)
hood.append(sph((0, .3, 1.42), (.26, .16, .2)))
bpy.ops.mesh.primitive_torus_add(major_radius=.37, minor_radius=.055, location=(0, -.005, .82)); bpy.context.object.scale = (1, .76, 1); hood.append(bpy.context.object)
fuse(hood, 'hoodie', M['hood'], .017, 8, .27)
for sd in 'LR':  # 소매 끝 시보리
    d = (WR[sd] - EL[sd]).normalized(); bpy.ops.mesh.primitive_torus_add(major_radius=.105, minor_radius=.03, location=WR[sd] + d * .01)
    o = bpy.context.object; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d); simple(o, 'cuff' + sd, M['hood'])
for sx in (-1, 1):  # 후드 끈
    bpy.ops.mesh.primitive_cylinder_add(radius=.012, depth=.26, vertices=10, location=(sx * .09, -.315, 1.27), rotation=(.1, 0, sx * .05)); simple(bpy.context.object, 'cord' + ('L' if sx < 0 else 'R'), M['cord'])
    simple(sph((sx * .092, -.33, 1.13), (.02, .02, .03), 12), 'tip' + ('L' if sx < 0 else 'R'), M['cord'])
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -.31, 1.02)); o = bpy.context.object; o.scale = (.36, .03, .14); bv = o.modifiers.new('b', 'BEVEL'); bv.width = .03; bv.segments = 4
sel([o]); bpy.ops.object.modifier_apply(modifier='b'); simple(o, 'pocket', M['hood'])
for sd in 'LR':  # 손: 손바닥 덩어리 + 엄지
    d = (HD[sd] - WR[sd]).normalized(); c = WR[sd] + d * .09; sx = -1 if sd == 'L' else 1
    fuse([sph(tuple(c), (.1, .085, .11), 20), sph(tuple(c + Vector((-sx * .07, -.05, .03))), (.04, .04, .055), 14)], 'hand' + sd, M['skin'], .012, 5, .55)
legs = [sph((0, 0, .8), (.37, .27, .2))]
for sx in (-1, 1): legs += chain((sx * .19, 0, .76), (sx * .195, 0, .48), .17, .152, 7) + chain((sx * .195, 0, .48), (sx * .2, 0, .2), .152, .135, 7)
fuse(legs, 'pants', M['pants'], .017, 8, .24)
for sx, sd in ((-1, 'L'), (1, 'R')):
    fuse([sph((sx * .2, -.08, .12), (.16, .25, .12)), sph((sx * .2, -.2, .1), (.15, .15, .1))], 'shoe' + sd, M['shoe'], .013, 6, .3)
    simple(sph((sx * .2, -.1, .035), (.165, .275, .045), 24), 'sole' + sd, M['sole'])
for sx, sd in ((-1, 'L'), (1, 'R')):  # 배낭 끈(배낭을 메면 보임)
    bpy.ops.mesh.primitive_torus_add(major_radius=.3, minor_radius=.032, location=(sx * .24, .02, 1.2), rotation=(0, math.pi / 2, 0)); bpy.context.object.scale = (1, 1.04, 1.07); simple(bpy.context.object, 'strap' + sd, M['strap'])

# ───── 뼈대
bpy.ops.object.armature_add(location=(0, 0, 0)); ARM = bpy.context.object; ARM.name = 'rig'; AD = ARM.data; AD.name = 'rig'
bpy.ops.object.mode_set(mode='EDIT'); EB = AD.edit_bones; EB.remove(EB[0])


def bone(n, h, t, par=None, deform=True, roll=0):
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


BIND = {'skin': ['head'], 'hair': ['head'], 'browL': ['head'], 'browR': ['head'], 'mouth': ['head'], 'eyeL': ['eye_L'], 'eyeR': ['eye_R'], 'eyehlL': ['eye_L'], 'eyehlR': ['eye_R'],
        'hoodie': ['spine', 'chest', 'upperarm_L', 'forearm_L', 'upperarm_R', 'forearm_R', 'hips'], 'cuffL': ['forearm_L'], 'cuffR': ['forearm_R'], 'handL': ['hand_L'], 'handR': ['hand_R'],
        'cordL': ['chest'], 'cordR': ['chest'], 'tipL': ['chest'], 'tipR': ['chest'], 'pocket': ['spine'], 'strapL': ['chest'], 'strapR': ['chest'],
        'pants': ['hips', 'thigh_L', 'shin_L', 'thigh_R', 'shin_R'], 'shoeL': ['foot_L'], 'shoeR': ['foot_R'], 'soleL': ['foot_L'], 'soleR': ['foot_R']}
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
sk = bpy.data.objects['skin']; ng = sk.vertex_groups.new(name='neck'); hg = sk.vertex_groups['head']
for v in sk.data.vertices:
    z = (sk.matrix_world @ v.co).z
    if z < 1.66: k = max(0, min(1, (1.66 - z) / .12)); ng.add([v.index], k, 'REPLACE'); hg.add([v.index], 1 - k, 'REPLACE')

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


def leg(sd, knee, ankle, toe=None):
    aim('thigh_' + sd, knee); aim('shin_' + sd, ankle)
    if toe is not None: aim('foot_' + sd, toe)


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
        he, hw, ht = s + Vector((sx * .22, -.06, .2)), Vector((sx * .2, -.06, 2.72 - .14 * down)), Vector((sx * .06, -.05, 2.78 - .16 * down))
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

rest(); ARM.animation_data.action = None
bpy.ops.object.mode_set(mode='OBJECT')
# 모든 동작을 NLA 트랙으로 올려 내보내기에 클립으로 담기게
for a in ACTS:
    tr = ARM.animation_data.nla_tracks.new(); tr.name = a.name; st = tr.strips.new(a.name, int(a.frame_range[0]), a)
    try: st.action_slot = a.slots[0]
    except Exception: pass

out = sys.argv[1] if len(sys.argv) > 1 else '../char/hero.glb'
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=out, export_yup=True, export_animations=True, export_animation_mode='NLA_TRACKS', export_skins=True, export_def_bones=False, export_apply=False,
                          export_force_sampling=True, export_frame_step=1, export_optimize_animation_size=True, export_texcoords=False, export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7)
print('done', out, os.path.getsize(out))
if len(sys.argv) > 2:
    png = sys.argv[2]; w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.03, .03, .05, 1)
    l = bpy.data.lights.new('l', 'SUN'); l.energy = 3; lo = bpy.data.objects.new('l', l); col.objects.link(lo); lo.rotation_euler = (.8, .2, -.6)
    cam = bpy.data.cameras.new('c'); cam.lens = 60; co = bpy.data.objects.new('c', cam); col.objects.link(co); co.location = (2.2, -6.4, 1.9)
    co.rotation_euler = (Vector((0, 0, 1.2)) - co.location).to_track_quat('-Z', 'Y').to_euler(); S.camera = co
    S.render.engine = 'BLENDER_WORKBENCH'; S.render.resolution_x = 600; S.render.resolution_y = 800; S.render.filepath = png; bpy.ops.render.render(write_still=True)
