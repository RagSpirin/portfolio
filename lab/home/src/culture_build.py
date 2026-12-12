"""Collectibles for the six game and film notes. Each piece uses one material / draw.
blender -b -t 5 -P src/culture_build.py -- [absolute path to optional contact sheet.png]
"""
from pathlib import Path
import sys, math
from math import pi, sin, cos, radians
import bpy, bmesh
from mathutils import Vector, Euler, Matrix

bpy.ops.wm.read_factory_settings(use_empty=True)
out = Path(__file__).resolve().parents[1] / 'items' / 'culture.glb'
preview = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
sc = bpy.context.scene
mat = bpy.data.materials.new('Souvenir satin')
mat.use_nodes = True
sh = mat.node_tree.nodes.get('Principled BSDF')
sh.inputs['Roughness'].default_value = .39
sh.inputs['Metallic'].default_value = .055
paint = mat.node_tree.nodes.new('ShaderNodeVertexColor')
paint.layer_name = 'Col'
mat.node_tree.links.new(paint.outputs['Color'], sh.inputs['Base Color'])
V, F, S, C, pieces = [], [], [], [], []

def rgb(c):
    return tuple(((c >> shift) & 255) / 255 for shift in (16, 8, 0)) + (1,)

def geom(coords, faces, c, pos, rot=(0,0,0), smooth=False):
    i=len(V)
    transform=Matrix.Translation(Vector(pos)) @ Euler(tuple(radians(a) for a in rot)).to_matrix().to_4x4()
    V.extend(transform @ Vector(p) for p in coords)
    C.extend([rgb(c)] * len(coords))
    F.extend(tuple(i+j for j in f) for f in faces)
    S.extend([smooth] * len(faces))

def beveled(points, faces, color, pos, rot, r, steps=1):
    if not r:
        geom(points,faces,color,pos,rot)
        return
    bm=bmesh.new()
    verts=[bm.verts.new(x) for x in points]
    for f in faces:
        bm.faces.new([verts[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bmesh.ops.bevel(bm,geom=list(bm.edges)+list(bm.verts),offset=r,segments=steps,affect='EDGES',clamp_overlap=True)
    bm.verts.index_update()
    geom([v.co for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces], color,pos,rot)
    bm.free()

def slab(points,d,c,x,y,z,r=0,rot=(0,0,0)):
    n=len(points)
    if sum(px*points[(i+1)%n][1]-pz*points[(i+1)%n][0] for i,(px,pz) in enumerate(points))<0:
        points=list(reversed(points))
    if r<.017:r=0
    verts=[(px,sy*d*.5,pz) for sy in (-1,1) for px,pz in points]
    faces=[list(range(n)),list(reversed(range(n,2*n)))]
    faces += [(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]
    beveled(verts,faces,c,(x,y,z),rot,min(d*.445,r),2 if r>.095 else 1)

def box(c,x,y,z,w,d,h,r=.03,rot=(0,0,0)):
    slab([(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)],d,c,x,y,z,min(w*.445,h*.445,r),rot)

def ring(c,x,y,z,R,r,rot=(0,0,0),n=24):
    pts=[((R+r*cos(j*pi/3))*cos(i*2*pi/n),(R+r*cos(j*pi/3))*sin(i*2*pi/n),r*sin(j*pi/3)) for i in range(n) for j in range(6)]
    q=lambda i,j:(i%n)*6+j%6
    geom(pts,[(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1)) for i in range(n) for j in range(6)],c,(x,y,z),rot,True)

def disc(c,x,y,z,r,h,top=None,n=16,rot=(0,0,0),bevel=.018):
    top=r if top is None else top
    pts=[(a*cos(i*2*pi/n),a*sin(i*2*pi/n),b) for a,b in ((r,-h/2),(top,h/2)) for i in range(n)]
    faces=[list(reversed(range(n))),list(range(n,2*n))]
    faces += [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    beveled(pts,faces,c,(x,y,z),rot,min(bevel,h*.42) if r>.76 and top>.12 else 0,1)

def ball(c,x,y,z,r,depth=1,height=1,n=12,rot=(0,0,0)):
    k=n//2
    pts=[(r*cos(i*2*pi/n)*sin(pi*j/k),r*depth*sin(i*2*pi/n)*sin(pi*j/k),r*height*cos(pi*j/k)) for j in range(1,k) for i in range(n)]
    pts += [(0,0,r*height),(0,0,-r*height)]
    q=lambda j,i:j*n+i%n
    faces=[]
    for i in range(n):
        faces.extend([(len(pts)-2,q(0,i),q(0,i+1)),(len(pts)-1,q(k-2,i+1),q(k-2,i))])
        faces.extend((q(j,i),q(j+1,i),q(j+1,i+1),q(j,i+1)) for j in range(k-2))
    geom(pts,faces,c,(x,y,z),rot,True)

def sparkle(c,x,y,z,r,ang=0):
    pts=[(r*(.38 if j%2 else 1)*cos(j*pi/4),r*(.38 if j%2 else 1)*sin(j*pi/4)) for j in range(8)]
    slab(pts,r*.39,c,x,y,z,r*.067,(0,ang,0))

def done(label):
    me=bpy.data.meshes.new(label+' sculpt')
    mid=Vector([(min(p[a] for p in V)+max(p[a] for p in V))*.5 for a in range(3)])
    me.from_pydata([p-mid for p in V],[],F)
    me.update()
    for p,s in zip(me.polygons,S):p.use_smooth=s
    color=me.color_attributes.new(name='Col',type='BYTE_COLOR',domain='POINT')
    for vert,rgba in zip(color.data,C):vert.color_srgb=rgba
    me.materials.append(mat)
    root=bpy.data.objects.new(label,None)
    piece=bpy.data.objects.new(label+'_sculpt',me)
    sc.collection.objects.link(root)
    sc.collection.objects.link(piece)
    piece.parent=root
    pieces.append(piece)
    V.clear();F.clear();C.clear();S.clear()

ink,slate,cream,white=0x27233c,0x46506d,0xffedc1,0xfffcf8
honey,gold,orange,red,ruby=0xffd964,0xfca433,0xfb642b,0xf94356,0xbe254d
sea,blue,ice,lilac=0x18919e,0x2675ca,0x9df3ff,0x9466ff
green,mint,leaf,wood=0x218376,0x4ee2b0,0x96db5b,0xa44e34
front=(90,0,0)

def pose(start,angle,pos=(0,0,0)):
    m=Matrix.Translation(Vector(pos)) @ Matrix.Rotation(radians(angle),4,'Y')
    for i in range(start,len(V)):V[i]=m@V[i]

def stripe(c,points,y,w,d=.044,r=.008):
    for (x,z),(u,v) in zip(points,points[1:]):
        box(c,(x+u)/2,y,(z+v)/2,w,d,math.hypot(u-x,v-z)+w*.23,r,(0,math.degrees(math.atan2(u-x,v-z)),0))

def relief(c,x,y,z,r,d=.07,n=20):
    disc(c,x,y,z,r,d,n=n,rot=front,bevel=min(.014,d*.28))

def arc(c,x,y,z,r1,r2,a,b,n=18,depth=.09):
    angles=[radians(a+(b-a)*i/n) for i in range(n+1)]
    p=[(r1*cos(t),r1*sin(t)) for t in angles]+[(r2*cos(t),r2*sin(t)) for t in reversed(angles)]
    slab(p,depth,c,x,y,z,.01)

# play0: carved lapis tablet, brass traces and luminous blue inlaid eye.
copper, ochre, lapis, cyan = 0xb46c2c,0xffb445,0x263454,0x23deff
ring(copper,0,0,.873,.31,.102,front)
box(lapis,0,0,-.027,1.75,.365,1.75,.215)
box(copper,0,-.023,-.034,1.784,.324,1.553,.171)
box(0x253049,0,-.066,-.03,1.668,.30,1.5,.135)
for s in [-1,1]:
    box(ochre,.692*s,-.242,.54,.207,.101,.191,.039)
    box(ochre,.692*s,-.242,-.55,.207,.101,.191,.039)
    for a in [-1,1]:
        stripe(ochre,[(.224*s,.66*a),(.454*s,.66*a),(.512*s,.46*a),(.713*s,.31*a),(.713*s,.204*a)],-.245,.059)
        relief(0x20bce1,.702*s,-.285,.23*a,.062,.043,10)
    stripe(ochre,[(.787*s,.076),(.584*s,.076),(.447*s,.226)],-.265,.057)
    stripe(ochre,[(.787*s,-.13),(.618*s,-.13),(.407*s,-.32),(.337*s,-.481)],-.265,.061)
relief(0x0f1c3e,0,-.239,0,.527,.129,28)
ring(copper,0,-.305,0,.516,.037,front)
eye=[(-.565,.068),(-.304,.265),(0,.32),(.304,.265),(.565,.068),(.317,-.095),(0,-.165),(-.317,-.095)]
slab(eye,.064,cyan,0,-.343,0,.02)
relief(lapis,0,-.373,.071,.214,.075)
relief(0x148afc,0,-.415,.071,.147,.065)
relief(white,-.043,-.458,.112,.066,.042)
slab([(-.085,-.129),(.085,-.129),(.096,-.366),(0,-.626),(-.096,-.366)],.06,cyan,0,-.338,0,.014)
for i in [-1,0,1]:
    slab([(-.093,0),(.093,0),(0,.205)],.063,cyan,.275*i,-.344,.288-.059*abs(i),.012,(0,i*27,0))
pose(0,-9)
done('play0')

# play1: a stepped pixel heart. The sidewall is a single deeper red extrusion.
stair=[(0,3.5),(1.5,3.5),(1.5,4.5),(4.5,4.5),(4.5,3.5),(5.5,3.5),(5.5,2.5),(6.5,2.5),(6.5,-.5)]
for i in range(6):
    stair.extend([(5.5-i,-.5-i),(5.5-i,-1.5-i)])
stair=stair[1:]+[(-x,z) for x,z in reversed(stair[1:])]
for y,d,c in [(0,.39,0xb20014),(-.21,.13,0xff0000)]:
    slab([(.166*x,.166*z) for x,z in stair],d,c,0,y,0,.013)
done('play1')

# play2: chipped scarlet omega and a diagonal ice-blue crescent emblem.
a=[radians(-57+i*294/58) for i in range(59)]
outer=[((.944+.03*sin(i*8))*cos(t),(.944+.026*cos(i*2))*sin(t)) for i,t in enumerate(a)]
inner=[((.713+.034*cos(i*9))*cos(t),(.713+.035*cos(i*2))*sin(t)) for i,t in enumerate(a)]
slab(outer+list(reversed(inner)),.198,0xdc2634,0,.211,0,.012)
for s in (-1,1):
    box(0xc21e28,.67*s,.21,-.779,.58,.191,.179,.022)
    stripe(0xf45539,[(.43*s,-.742),(.719*s,-.742)],.097,.043)
for i in [2,7,19,26,37,43,50,55]:
    x,z=outer[i]
    stripe(0x842334,[(x,z),(x*.84+.067,z*.83)],.111,.025,.034)
start=len(V)
wood2=0x914324
slab([(-.072,-1.33),(-.117,-.976),(-.107,-.44),(-.122,.108),(-.108,.85),(-.159,1.004),(.126,1.038),(.102,.481),(.078,-.137),(.126,-.671),(.101,-1.33)],.217,wood2,0,-.101,0,.022)
for i in range(6):
    box((0x512929,0xc77535)[i%2],0,-.123,-1.161+i*.111,.211,.226,.103,.018,(0,14,0))
for z in [-1.249,-.531,.299,.94]:
    box(honey,0,-.101,z,.256,.266,.065,.011)
blade=[(-.244,.565),(-.219,.839),(.533,.907),(.747,1.109),(.875,.952),(.968,.672),(.965,.397),(.854,.114),(.608,-.178),(.473,-.20),(.538,.119),(.481,.374),(.265,.492)]
slab(blade,.253,0x224262,0,-.142,0,.028)
frost=[(.514,.863),(.745,1.102),(.865,.953),(.961,.671),(.954,.398),(.846,.118),(.606,-.154),(.48,-.19),(.541,.104),(.633,.273),(.68,.546),(.62,.749)]
slab(frost,.082,0x6cd9fc,0,-.285,0,.012)
stripe(0xe6ffff,[(.766,1.024),(.882,.786),(.909,.48),(.791,.164),(.588,-.062)],-.326,.05)
stripe(0x79adcf,[(-.163,.744),(.384,.793),(.51,.614),(.484,.489),(.289,.62),(.196,.543)],-.284,.055)
stripe(honey,[(.06,.832),(.261,.685),(.066,.519),(-.139,.679),(.06,.832)],-.305,.037)
relief(cyan,.06,-.334,.678,.087)
pose(start,35,(-.204,0,-.013))
done('play2')

# play3: a ruby die in a horned gilded frame.
bm=bmesh.new()
bmesh.ops.create_icosphere(bm,subdivisions=1,radius=1.0)
bm.faces.index_update()
bm.normal_update()
lead=bm.faces[:][0]
align=lead.normal.rotation_difference(Vector((0,-1,0))).to_matrix()
v=align@lead.verts[0].co
align=Matrix.Rotation(-math.atan2(v.x,v.z),3,'Y')@align
for f in bm.faces:
    verts=[]
    for pt in f.verts:
        p=align@pt.co
        if p.y<-.70:p.x*=1.35;p.z*=1.35
        verts.append(p)
    center=sum(verts,Vector())/3
    norm=center.normalized()
    geom(verts,[(0,1,2)],honey,(0,0,0))
    geom([center*.094+v*.906+.012*norm for v in verts],[(0,1,2)],(0x550528,0xcf1e3d,0xa0082f,0xea3643)[f.index%4],(0,0,0))
bm.free()
stripe(honey,[(-.338,.091),(-.295,.175),(-.17,.19),(-.087,.136),(-.09,.047),(-.326,-.196),(-.326,-.233),(-.062,-.233)],-.848,.074,.058,.015)
stripe(honey,[(.079,.119),(.149,.191),(.25,.191),(.316,.109),(.316,-.172),(.245,-.238),(.14,-.238),(.079,-.161),(.079,.119)],-.848,.076,.058,.014)
for s in (-1,1):
    horn=[(.435,-.726),(.842,-.538),(1.119,-.213),(1.185,.266),(1.09,.659),(.856,.979),(.958,.499),(.94,.024),(.776,-.252)]
    slab([(s*x,z) for x,z in horn],.241,0xe58d24,0,-.128,0,.029)
    stripe(honey,[(.581*s,-.574),(.941*s,-.326),(1.112*s,.062),(1.043*s,.509),(.952*s,.745)],-.253,.072)
sparkle(honey,0,-.854,.399,.115)
done('play3')

# play4: an angular scarlet mark on a sun-yellow gear.
for i in range(10):
    a=2*pi*i/10
    box(ink,sin(a)*.912,.045,cos(a)*.912,.398,.313,.349,.047,(0,i*36,0))
    box(gold,sin(a)*.92,-.04,cos(a)*.92,.298,.278,.242,.021,(0,i*36,0))
relief(ink,0,0,0,.996,.361,30)
relief(0xffba0c,0,-.124,0,.937,.264,30)
relief(0xffd32f,0,-.261,0,.771,.106,30)
for i in range(6):
    a=i*pi/3
    relief(ink,.846*sin(a),-.257,.846*cos(a),.049,.074,6)
for y,c,r in [(-.315,ink,.123),(-.386,0xe72315,.091)]:
    arc(c,0,y,.054,.589+r,.589-r,-90,270,37,.109)
    stripe(c,[(-.479,-.728),(0,.494),(.476,-.728)],y-.021,2.04*r,.138,.022)
done('play4')

# play5: puffy five-ray star with a tiny trail of jewel-like satellites.
outline=[]
for i in range(10):
    t=i*math.pi/5
    r=.981 if not i%2 else .519
    outline.append((sin(t)*r,cos(t)*r))
rounded=[]
for i,(x,z) in enumerate(outline):
    before=outline[(i-1)%10]
    after=outline[(i+1)%10]
    for j in range(4):
        u=j/3
        h=.215 if i%2==0 else .115
        rounded.append((x+h*((1-u)**2*(before[0]-x)+u*u*(after[0]-x)),z+h*((1-u)**2*(before[1]-z)+u*u*(after[1]-z))))
n=len(rounded)
rows=[(.019,-.334),(.45,-.304),(.79,-.222),(.943,-.147),(1,0),(.943,.147),(.79,.222),(.45,.304),(.019,.334)]
p=[(x*r,y,z*r) for r,y in rows for x,z in rounded]
q=lambda i,j:n*i+(j%n)
f=[(q(i,j),q(i,j+1),q(i+1,j+1),q(i+1,j)) for i in range(len(rows)-1) for j in range(n)]
geom(p,f,0xffcf12,(0,0,0),smooth=True)
ball(0xffdb26,0,0,0,.052,6.59,1,n=8)
for x,y,z,c,r in [(-.784,.05,.659,0x27fff9,.232),(.721,.102,-.498,0xff40ab,.25),(.902,.121,-.146,0x6aa0ff,.131)]:
    disc(c,x,y,z-.395*r,.05*r,r*.95,r,n=5,rot=(0,0,9),bevel=0)
    disc(c,x,y,z+.527*r,r,r*.9,.085*r,n=5,rot=(0,0,9),bevel=0)
for i in range(5):
    a=radians(45+13*i)
    ball(cream,.96*sin(a),.105,.912*cos(a),.029+i*.009,n=8)
sparkle(white,-.721,.021,-.502,.143)
pose(0,-10)
done('play5')

# Raised text is flattened into the same vertex-colour mesh as each badge.
def lettering(text,x,y,z,h,color,serif=False):
    path=Path('C:/Windows/Fonts')/('timesbd.ttf' if serif else 'arialbd.ttf')
    cu=bpy.data.curves.new('type','FONT')
    if path.is_file():
        cu.font=bpy.data.fonts.load(str(path),check_existing=True)
    cu.body=text
    cu.extrude=.038
    cu.resolution_u=2
    ob=bpy.data.objects.new('label',cu)
    sc.collection.objects.link(ob)
    bpy.context.view_layer.update()
    me=ob.to_mesh()
    co=[v.co.copy() for v in me.vertices]
    mid=Vector([.5*(min(p[a] for p in co)+max(p[a] for p in co)) for a in range(3)])
    k=h/(max(p.y for p in co)-min(p.y for p in co))
    geom([(p-mid)*k for p in co],[tuple(poly.vertices) for poly in me.polygons],color,(x,y,z),front)
    ob.to_mesh_clear()
    bpy.data.objects.remove(ob,do_unlink=True)

# film0: paneled orbital station, dark equatorial trench, recessed circular dish.
steel,pewter,carbon = 0x9daab9,0x65738b,0x202734
ball(steel,0,0,0,.95,n=32)
for a in range(9):
    low=radians(-78+17.33*a)
    high=low+radians(16.4)
    for j in range(15):
        u=2*pi*(j+.29*a)/15
        v=u+.399
        pts=[(.983*sin(t)*cos(w),-.983*cos(t)*cos(w),.983*sin(w)) for t,w in ((u,low),(v,low),(v,high),(u,high))]
        geom(pts,[(0,1,2,3)],[0x96a3b5,0x77889d,0xadb6c4,0xbcc6d2,0x8596ad][(j*7+a*a)%5],(0,0,0))
for z,w,c in [(0,.048,carbon),(.081,.018,cream),(-.086,.021,pewter),(-.471,.011,slate),(.724,.013,slate)]:
    ring(c,0,0,z,math.sqrt(.95**2-z*z),w,n=34)
start=len(V)
for i,(c,r) in enumerate([(steel,.398),(carbon,.363),(pewter,.312),(slate,.22),(carbon,.131),(ice,.068)]):
    relief(c,0,-.897-i*.022,0,r,.036,n=20)
for i in range(8):
    t=i*pi/4
    stripe(0x919eae,[(.13*cos(t),.13*sin(t)),(.283*cos(t),.283*sin(t))],-.981,.018,.016,.003)
m=Euler((-.39,0,-.29)).to_matrix()
for i in range(start,len(V)):V[i]=m@V[i]
for x,z in [(.81,.692),(-.865,-.521)]:sparkle(cream,x,.04,z,.181)
done('film0')

# film1: emerald element tiles with porcelain lettering under a low black hat.
for i,(sym,num) in enumerate([('Br','35'),('Ba','56')]):
    x,z=(i-.5)*1.008,(.5-i)*.41
    box(0x056135,x,0,z,1.044,.275,1.044,.073)
    box(0x73d390,x,-.115,z,1.008,.138,1.008,.036)
    box((0x148348,0x056539)[i],x,-.179,z,.958,.094,.953,.044)
    lettering(sym,x,-.246,z-.066,.459,white)
    lettering(num,x+.295,-.238,z+.342,.131,cream)
start=len(V)
disc(0x141318,0,0,0,.642,.081,n=18)
disc(0x1f1d26,0,0,.204,.448,.36,.40,n=18)
disc(0x4e4249,0,0,.127,.453,.121,.442,n=18)
pose(start,-6,(-.509,0,.744))
done('film1')

# film2: laurel hotel coin, black enamel key tag and ring.
for i,(r,c) in enumerate([(.84,0xbb6816),(.811,honey),(.739,0xeb9529),(.667,0xfbd459)]):
    relief(c,-.166,.019-.059*i,.04,r,.154,n=34)
for s in (-1,1):
    for j in range(7):
        t=radians(j*12-36)
        ball(0xac5c0b,-.166+s*.576*cos(t),-.248,.04+.553*sin(t),.045,.64,1.94,8,(0,s*(23-math.degrees(t)),0))
lettering('JW',-.192,-.253,.074,.447,0x7a3818,True)
sparkle(0xdd8224,-.166,-.251,.484,.112)
sparkle(0xdd8224,-.166,-.251,-.41,.112)
start=len(V)
tag=[(-.253,-.288),(-.289,.123),(0,.557),(.289,.123),(.253,-.288),(0,-.56)]
for i,c in enumerate([gold,0x171727]):
    slab([(p*(1-.107*i),q*(1-.086*i)) for p,q in tag],.116,c,0,-.399-i*.056,0,.027)
ring(gold,0,-.541,.482,.172,.029,front,n=16)
lettering('C',0,-.523,-.049,.294,honey,True)
pose(start,-17,(.574,0,-.315))
done('film2')

# film3: inverted, tilted patina sculpture and the seven-point crown.
jade,dark,moss=0x5ea998,0x266a66,0x90ddbb
box(dark,0,0,-.76,1.08,.822,.183,.021)
box(moss,0,0,-.646,.897,.722,.107,.018)
disc(jade,0,0,-.164,.416,.935,.255,n=12)
for k in range(8):
    a=pi*k/7
    stripe(dark if k%2 else moss,[(.401*cos(a),-.643),(.213*cos(a),.272)],-.245*sin(a)-.068,.064,.082)
ball(jade,0,0,.304,.31,.86,.772,n=10)
stripe(moss,[(-.256,.42),(.209,.049)],-.258,.133,.095)
disc(dark,0,0,.553,.105,.23,n=12)
ball(dark,0,.014,.762,.243,.876,1.23,n=12)
ball(jade,0,-.098,.756,.191,.863,1.243,n=10)
ring(moss,0,-.062,.895,.238,.043,n=14)
for i in range(-3,4):
    start=len(V)
    slab([(-.058,.148),(.058,.148),(0,.612-.039*abs(i))],.108,moss,0,0,0,.011)
    pose(start,i*25,(0,.017,.865))
for s in (-1,1):
    box(dark,.083*s,-.228,.787,.087,.034,.025,.007)
    box(jade,.185*s,-.014,.677,.108,.329,.331,.049)
box(moss,0,-.266,.724,.046,.056,.134,.012)
stripe(jade,[(-.212,.344),(-.517,.738),(-.663,1.286)],-.102,.173,.169)
ball(moss,-.683,-.094,1.274,.117,n=8)
disc(dark,-.698,-.096,1.398,.069,.346,.099,n=10)
disc(jade,-.698,-.096,1.56,.103,.169,.202,n=12)
slab([(-.18,.012),(-.181,.204),(-.074,.157),(-.089,.412),(.076,.236),(.167,.296),(.157,.108),(.086,0)],.23,orange,-.702,-.079,1.629,.021)
ball(honey,-.702,-.21,1.767,.111,.79,1.496,n=10)
stripe(jade,[(.217,.368),(.326,.073),(.433,.185)],-.073,.188,.183)
box(dark,.43,-.219,.205,.328,.12,.491,.026,(0,21,0))
box(moss,.413,-.287,.228,.255,.029,.406,.008,(0,21,0))
pose(0,162)
done('film3')

# film4: high iron fan, interwoven struts and dark stone steps.
for j in range(3):
    box([carbon,pewter,slate][j],0,-.068,-.926+j*.14,1.851-.196*j,1.39-.185*j,.153,.033)
box(carbon,0,0,-.42,1.23,.875,.453,.055)
box(pewter,0,-.058,-.187,1.338,.965,.135,.046)
box(carbon,0,.341,.157,1.093,.185,.774,.047)
for row,count in enumerate((15,10)):
    for i in range(count):
        t=i/(count-1)-.5
        h=1.782-abs(t)*1.014-.532*row+(.113 if i%2 else 0)
        start=len(V)
        slab([(-.073,0),(.073,0),(.065,h-.287),(0,h),(-.065,h-.287)],.079,[pewter,steel,0x464e68][i%3],0,0,0,.007)
        stripe(0xc7d8e2,[(.032,h*.263),(.032,h-.243)],-.047,.021,.019,.003)
        box(carbon,0,-.051,h*.703,.239,.061,.067,.006)
        pose(start,t*(105 if row==0 else 92),(t*.428,.396-row*.185,-.206))
for s in (-1,1):
    box(carbon,s*.58,-.05,.043,.181,.953,.156,.023)
    for i in range(4):
        start=len(V)
        slab([(-.074,0),(.074,0),(.04,.614),(0,.814),(-.04,.614)],.12,steel if i%2 else pewter,0,0,0,.009)
        pose(start,s*(2+4*i),(s*.551,-.49+i*.171,-.437))
    for j in range(3):
        stripe(steel if j%2 else pewter,[(s*.433,-.61),(s*(-.131+j*.154),-.232)],-.471,.069)
done('film4')

# film5: plank-built siege horse, lashings, ladder and exposed wooden wheel hubs.
oak,cedar,bark,tar=0xc28343,0x905126,0x58301c,0x2b2221
box(bark,-.048,0,-.699,1.946,.907,.167,.017)
for x in [-.716,.607]:
    disc(tar,x,0,-.805,.074,1.15,n=10,rot=front)
    for s in [-1,1]:
        relief(tar,x,s*.472,-.791,.25,.151,n=14)
        relief(cedar,x,s*.536,-.791,.186,.082,n=14)
        relief(tar,x,s*.601,-.791,.065,.084,n=10)
for x in [-.547,.391]:
    for y in [-.229,.229]:
        box(cedar,x,y,-.339,.179,.172,.686,.011,(0,-x*16,0))
        box(bark,x,y,-.551,.216,.197,.099,.008)
for i in range(4):
    box([oak,cedar][i%2],-.128,0,.004+i*.137,1.307+.118*sin(i*.948),.663,.136,.011)
for x in (-.586,.342):
    box(bark,x,-.338,.202,.073,.056,.56,.013)
    for z in [.035,.386]:relief(tar,x,-.383,z,.035,.025,n=8)
slab([(.19,.445),(.402,.831),(.554,1.105),(.711,1.113),(1.14,.816),(1.044,.613),(.713,.706),(.542,.326)],.479,oak,0,0,0,.027)
for j in range(6):
    box(bark,.077+j*.069,0,.526+.105*j,.221,.426,.098,.009,(0,-31,0))
box(cedar,.719,0,1.101,.115,.169,.213,.021,(0,13,0))
for s in [-1,1]:
    relief(ink,.701,s*.245,.906,.059,.066,n=10)
    box(bark,.993,s*.241,.795,.064,.083,.271,.008,(0,23,0))
    stripe(bark,[(.645,.966),(.323,.40)],s*.245,.038)
stripe(bark,[(-.762,.397),(-.976,.195),(-1.029,-.296)],0,.139,.124)
for x in (-.29,-.039):box(bark,x,-.395,-.063,.041,.053,1.125,.005)
for j in range(7):box(cream,-.165,-.432,-.499+j*.141,.293,.033,.039,.004)
done('film5')

bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',
    export_yup=True,export_apply=False,export_texcoords=False,
    export_vertex_color='ACTIVE',export_cameras=False,export_lights=False)
print('Packed:',out.stat().st_size)
if preview:
    sc.render.engine='CYCLES'
    sc.cycles.samples=5
    sc.cycles.use_denoising=True
    sc.render.resolution_x,sc.render.resolution_y=1320,990
    sc.render.resolution_percentage=100
    sc.render.filepath=preview[0]
    sc.world=bpy.data.worlds.new('studio backdrop')
    sc.world.use_nodes=True
    sc.world.node_tree.nodes.get('Background').inputs['Color'].default_value=(.117,.155,.235,1)
    sc.view_settings.view_transform='AgX'
    for i,obj in enumerate(pieces):
        obj.scale=[2.33/max(obj.dimensions)]*3
        obj.rotation_euler=(.12,0,-.18)
        obj.location=((i%4-1.5)*2.92,0,(1-i//4)*2.92)
    bpy.ops.object.camera_add(location=(0,-19,0),rotation=(pi/2,0,0))
    sc.camera=bpy.context.object
    sc.camera.data.type='ORTHO'
    sc.camera.data.ortho_scale=11.92
    for pos,power,color in [((-5,-7,7),1550,(1,.87,.72)),((6,-6,2),1000,(.7,.88,1)),((1,3,6),1550,(1,.8,.6))]:
        bpy.ops.object.light_add(type='AREA',location=pos)
        ob=bpy.context.object
        ob.rotation_euler=(-Vector(pos)).to_track_quat('-Z','Y').to_euler()
        ob.data.energy=power
        ob.data.size=6
        ob.data.color=color
    bpy.ops.render.render(write_still=True)
