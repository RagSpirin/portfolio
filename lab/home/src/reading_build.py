# 책 제목과 독서 노트 순서에 맞춘 수집품. lab/home에서 실행:
# blender -b --python-exit-code 1 --python src/reading_build.py -- /tmp/books.glb [/tmp/books.png]
# npx --yes @gltf-transform/cli@4.5.1 meshopt /tmp/books.glb items/reading.glb
import bpy, sys, os, math
from mathutils import Vector
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(__file__))
from souvenir_finish import contact_shade, preview
import bkit as k
from bkit import box, prism, B
from math import sin, cos, pi

k.reset()
S = bpy.context.scene
S.render.engine = 'CYCLES'
S.cycles.samples = 6
args = sys.argv[sys.argv.index('--') + 1:]
ivory, amber, red, mint, sea, violet, rose, ink, sky, gold, blue, leather = [
    k.mat('ink_%06x' % c, c, .41) for c in
    (0xFFF3D8, 0xFF9945, 0xFA4D47, 0x52FAD7, 0x008F97, 0x7959E7,
     0xFF7691, 0x142144, 0x66CBFF, 0xFFD349, 0x315AC9, 0x78352B)]
satin = k.mat('Satin porcelain', 0xffffff, .39, .04)
glaze = k.mat('Enamel', 0xffffff, .185, .165)
brass = k.mat('Spun brass', 0xffffff, .28, .79)
paper = k.mat('Ivory paper', 0xffffff, .78)
finishes = {gold:brass, amber:brass, ivory:paper, ink:glaze, sea:glaze, blue:glaze}
for m in [satin,glaze,brass,paper]:
    pigment = m.node_tree.nodes.new('ShaderNodeVertexColor')
    pigment.layer_name='Pigment'
    m.node_tree.links.new(pigment.outputs[0],m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
roots = []


def dot(pos, radii, m, angle=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14, radius=1, location=B(*pos))
    o = bpy.context.object
    x, y, z = radii if isinstance(radii, tuple) else (radii,) * 3
    o.scale = x, z, y
    o.rotation_euler.y = -angle
    return k.fin(o, m)


def ring(pos, r, thick, m, horizontal=False):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=thick, major_segments=36, minor_segments=9,
                                    location=B(*pos), rotation=(0 if horizontal else pi / 2, 0, 0))
    return k.fin(bpy.context.object, m)


def disc(pos, r, h, m, taper=1):
    bpy.ops.mesh.primitive_cone_add(radius1=r * taper, radius2=r, depth=h, vertices=28, location=B(*pos))
    return k.fin(bpy.context.object, m, min(r * .21, h * .17), 2)


def rod(a, b, r, m):
    a, b = Vector(B(*a)), Vector(B(*b))
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=(b-a).length, vertices=12, location=(a+b)*.5)
    o = bpy.context.object
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = Vector((0,0,1)).rotation_difference((b-a).normalized())
    return k.fin(o, m, r * .35, 2)


def sparkle(x, y, z, r, m=gold):
    pts = [(cos(i*pi/4)*r*(.38 if i%2 else 1), sin(i*pi/4)*r*(.38 if i%2 else 1)) for i in range(8)]
    prism(pts, .065, (x,y,z), m, bev=.008)


def collect(index):
    # 색상은 정점에 굽고 표면 반사가 같은 부품끼리 묶는다.
    root = bpy.data.objects.new('read' + str(index), None)
    S.collection.objects.link(root)
    roots.append(root)
    group = [o for o in S.objects if o.type == 'MESH' and o.parent is None]
    bpy.ops.object.select_all(action='DESELECT')
    for o in group:
        o.select_set(True)
        c = o.data.materials[0].node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value
        layer = o.data.color_attributes.new(name='Pigment', type='BYTE_COLOR', domain='POINT')
        for v in layer.data:
            v.color = c
        o.data.color_attributes.active_color = layer
        o.data.materials[0] = finishes.get(o.data.materials[0],satin)
    bpy.context.view_layer.objects.active = group[0]
    bpy.ops.object.join()
    ob = bpy.context.object
    ob.name = 'souvenir_' + str(index)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS')
    ob.location = (0,0,0)
    ob.parent = root
    factor = 1.8 / max(ob.dimensions)
    ob.scale = (factor,)*3
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    contact_shade(root)


# 0. 재미이론 — 규칙을 발견하는 순간. 마지막 조각은 아직 내려오는 중.
for m, cells in [(mint, [(0,0),(0,1),(0,2),(1,0)]), (amber, [(2,0),(3,0),(3,1)]),
                 (violet, [(1,1),(1,2),(2,1)]), (red, [(2,2),(3,2),(3,3)])]:
    for x,y in cells:
        p = ((x-1.5)*.435,(y-1.5)*.435+(.18 if m==red else 0),0)
        box(.426,.426,.54,p,m,.068)
        k.cylz(.108,.029,(p[0],p[1],.268),m,.009,20)
        k.cylz(.07,.012,(p[0],p[1],.285),ivory,.004,20)
sparkle(-.36,.77,0,.165)
collect(0)

# 1. 위대한 게임의 탄생 — 테스트와 반복 개선을 상징하는 소형 오락기.
box(1.24,1.94,.86,(0,0,-.1),ink,.104)
box(1.28,.348,.986,(0,.84,-.015),red,.072)
box(1.057,.223,.084,(0,.85,.488),gold,.028)
for j in [-1,0,1]:
    sparkle(j*.252,.845,.538,.09,red)
box(1.028,.788,.124,(0,.259,.37),violet,.053)
box(.93,.691,.147,(0,.259,.395),ink,.06)
for x,y in [(0,0),(1,0),(2,0),(3,0),(4,0),(1,-1),(2,-1),(3,-1),(2,-2),(0,1),(1,1),(3,1),(4,1)]:
    box(.125,.125,.055,((x-2)*.114,.32+y*.114,.47),rose,.009)
box(1.35,.18,.56,(0,-.226,.54),red,.049)
rod((-.36,-.15,.62),(-.37,.048,.65),.043,ivory)
dot((-.37,.065,.65),.107,amber)
for x,m in [(.157,mint),(.389,gold)]:
    disc((x,-.122,.649),.086,.074,m)
box(.32,.306,.049,(0,-.624,.35),red,.024)
box(.053,.191,.035,(0,-.617,.388),ink,.01)
for s in [-1,1]:
    box(.083,1.65,.849,(s*.607,-.115,-.084),blue,.037)
for s in [-1,1]:
    for y in [.85,-.624]:
        k.cylz(.027,.025,(s*(.576 if y>0 else .109),y,.478 if y>0 else .379),gold,.005,12)
    for j in range(4):
        box(.162,.023,.034,(s*.377,-.55-j*.06,.333),blue,.009)
    box(.246,.079,.695,(s*.455,-.976,-.053),ink,.028)
    box(.031,.73,.045,(s*.541,.253,.39),gold,.009)
disc((-.36,-.121,.62), .147,.046,ink)
disc((-.36,-.1,.62), .087,.041,gold)
collect(1)

# 2. 숨 — 소프트웨어 객체의 생애 주기. 화면 속 가상 친구.
ring((0,.826,0),.22,.051,amber)
dot((0,0,0),(.834,.944,.41),violet)
ring((0,-.013,.286),.556,.074,mint)
dot((0,.018,.311),(.54,.533,.125),ink)
for side in [-1,1]:
    dot((side*.173,.2,.442),(.091,.159,.062),sky,side*-.35)
dot((0,.028,.454),(.321,.221,.072),sky)
for side in [-1,1]:
    dot((side*.12,.05,.526),(.034,.054,.025),ink)
    dot((side*.182,-.043,.521),(.06,.033,.016),rose)
dot((0,-.032,.533),(.043,.024,.018),ink)
for i,m in enumerate([red,gold,mint]):
    dot(((i-1)*.245,-.683+abs(i-1)*.032,.278),(.091,.085,.069),m)
ring((0,-.013,.321),.602,.023,gold)
for i in range(12):
    a=i*pi/6
    if abs(sin(a))<.8:
        dot((.673*cos(a),.77*sin(a),.237),.033,gold)
for s in [-1,1]:
    dot((s*.119,.071,.55),.014,ivory)
collect(2)

# 3. 찬란한 멸종 — 범고래가 달 아래 수면을 가르는 장면.
dot((.33,.348,-.32),(.446,.443,.078),gold)
sparkle((-.46),.505,-.28,.153,ivory)
dot((0,-.463,0),(1.01,.221,.459),blue)
dot((-.211,-.39,.122),(.753,.213,.41),sky,.081)
dot((-.11,.016,0),(.768,.364,.328),ink,-.253)
prism([(-.29,.272),(-.117,.628),(.021,.51),(.158,.225)],.129,(0,0,0),ink,bev=.049)
dot((-.202,-.118,.099),(.602,.211,.22),ivory,-.22)
dot((-.487,.146,.276),(.151,.061,.036),ivory,-.1)
dot((-.067,-.17,.323),(.102,.245,.079),ink,.79)
dot((.578,-.103,0),(.324,.115,.111),ink,.324)
for side in [-1,1]:
    dot((.771+side*.094,.025,0),(.212,.083,.108),ink,side*.678)
for x in [-.71,.56,.711]:
    dot((x,-.399,.422),(.197,.077,.049),mint)
dot((-.621,.089,.265),.028,sky)
dot((-.625,.095,.28),.014,ink)
for i,(x,y,r) in enumerate([(.746,-.241,.028),(.833,-.34,.041),(-.817,-.178,.034),(-.89,-.242,.054)]):
    dot((x,y,.234),r,sky if i%2 else ivory)
ring((.33,.348,-.322),.451,.019,amber)
collect(3)

# 4. 상상력 사전 — 열어 둔 노트에서 떠오르는 발상.
for s in [-1,1]:
    a = s * .178
    k.slab(.752,.86,.063,.165,.033,(s*.386,-.341,-.075),leather,a)
    for j in range(3):
        k.slab(.716-j*.018,.78-j*.017,.05,.051,.009,(s*.363,-.321,-.008+j*.069),ivory,a)
    for j in range(3):
        k.slab(.421,.027,.01,.027,.013,(s*.373,-.167-j*.161,.177),sea if j==0 else amber,a)
box(.113,.897,.11,(0,-.389,.089),red,.038)
for y in [.056,.131,.206]:
    ring((0,y,.139),.149,.021,gold,True)
dot((0,.562,.147),(.394,.381,.312),gold)
disc((0,.268,.139),.277,.271,amber,.5)
disc((0,.093,.139),.141,.152,ink)
ring((0,.102,.139),.135,.034,mint,True)
dot((-.131,.658,.429),(.069,.102,.036),ivory,-.31)
for i in [-2,-1,0,1,2]:
    a=i*.745
    rod((sin(a)*.527,.558+cos(a)*.527,.138),(sin(a)*.709,.558+cos(a)*.709,.138),.04,gold)
collect(4)

# 5. 처음 시작하는 심리학 — 주의와 기억을 상징하는 두 반구.
for s, m in [(-1,rose),(1,sky)]:
    dot((s*.388,.03,0),(.416,.714,.334),m)
    for x,y,w,h,rot in [(.293,.522,.231,.307,.22),(.595,.39,.234,.324,.734),
                         (.264,.123,.231,.334,-.292),(.65,.002,.308,.242,-.455),
                         (.263,-.35,.243,.427,-.23),(.618,-.411,.24,.284,.689)]:
        dot((s*x,y,.154),(w,h,.237),m,s*rot)
    dot((s*.331,.22,.29),(.181,.205,.162),m)
    dot((s*.474,-.174,.285),(.171,.181,.158),m)
    dot((s*.162,-.644,-.063),(.129,.283,.117),violet,s*.2)
sparkle(.556,.737,.38,.227,gold)
for i in range(6):
    dot((.312-.137*i,.696-.058*i,.376),.035-.002*i,gold)
collect(5)

# 6. 철학은 어떻게 삶의 무기가 되는가 — 서로 다른 의견을 다는 저울.
disc((0,-.753,0),.402,.162,ink,1.19)
disc((0,-.632,0),.275,.118,gold,1.286)
disc((0,.031,0),.071,1.219,leather,1.4)
rod((-.865,.491,0),(.865,.626,0),.067,amber)
for s in [-1,1]:
    cy=.553+s*.054
    dot((s*.721,cy,0),.098,gold)
    for d in [-1,1]:
        rod((s*.721,cy,0),(s*.721+d*.29,cy-.661,0),.023,ivory)
    disc((s*.721,cy-.71,0),.356,.159,amber,.608)
    ring((s*.721,cy-.637,0),.35,.036,gold,True)
    dot((s*.721,cy-.592,0),.14,red if s==-1 else mint)
dot((0,.552,.052),.154,gold)
dot((0,.552,.176),.075,ink)
sparkle(0,.841,0,.16,gold)
for y,r in [(-.549,.122),(-.435,.108),(.279,.105),(.372,.104)]:
    disc((0,y,0),r,.043,gold)
for side in [-1,1]:
    cy=.553+side*.054
    for depth in [-.316,.316]:
        rod((side*.721,cy,0),(side*.721,cy-.652,depth),.015,gold)
    disc((side*.721,cy-.789,0),.221,.048,gold)
ring((0,-.727,0),.424,.023,amber,True)
collect(6)

# 7. 거츠 — 짧은 밧줄과 황동 고리가 달린 닻.
ring((0,.688,0),.222,.082,gold)
box(.182,1.321,.192,(0,-.133,0),blue,.07)
box(1.136,.171,.155,(0,.313,0),ink,.052)
for s in [-1,1]:
    dot((s*.544,.313,0),.123,amber)
    pts = [(0,-.699),(.327,-.59),(.574,-.336),(.379,-.294),(.792,-.057),
           (.87,-.542),(.721,-.457),(.449,-.739),(0,-.947)]
    prism([(s*x,y) for x,y in pts],.18,(0,0,0),blue,bev=.031)
for i in range(4):
    ring((0,.228-i*.084,0),.127,.046,ivory,True)
dot((0,-.362,.114),(.179,.179,.063),gold)
sparkle(0,-.363,.186,.122,red)
for s in [-1,1]:
    rod((s*.36,.313,0),(s*.433,.313,0),.117,gold)
    k.cylz(.045,.048,(s*.573,-.52,.094),gold,.01,16)
    k.cylz(.029,.04,(s*.306,-.695,.094),gold,.009,16)
ring((0,.688,0),.221,.022,amber)
k.cylz(.073,.057,(0,.32,.103),gold,.012,24)
collect(7)

bpy.ops.export_scene.gltf(filepath=args[0],export_yup=True,export_animations=False,export_texcoords=False,
                          export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_materials='EXPORT')
if len(args)>1:
    preview(roots,4,args[1])
