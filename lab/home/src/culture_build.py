"""Collectibles for the six game and film notes. Vertex colour plus PBR finishes.
blender -b -t 5 -P src/culture_build.py -- [absolute path to optional contact sheet.png]
"""
from pathlib import Path
import sys, math
from math import pi, sin, cos, radians
import bpy, bmesh
from mathutils import Vector, Euler, Matrix

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from souvenir_finish import contact_shade

bpy.ops.wm.read_factory_settings(use_empty=True)
out = Path(__file__).resolve().parents[1] / 'items' / 'culture.glb'
preview = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
sc = bpy.context.scene
# Physical materials are shared across the library. Only create a new primitive
# when two surfaces need different responses to the light in the viewer.
finishes={}
def finish(name,roughness,metallic,coat=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    sh=m.node_tree.nodes.get('Principled BSDF')
    sh.inputs['Roughness'].default_value=roughness
    sh.inputs['Metallic'].default_value=metallic
    if coat:
        sh.inputs['Coat Weight'].default_value=coat
        sh.inputs['Coat Roughness'].default_value=.15
    paint=m.node_tree.nodes.new('ShaderNodeVertexColor')
    paint.layer_name='Col'
    m.node_tree.links.new(paint.outputs['Color'],sh.inputs['Base Color'])
    finishes[name]=m

finish('Souvenir satin',.39,.055)
finish('Emerald facets',.105,.34,.5)
finish('Burnished gold',.26,.81)
finish('Ruby lacquer',.235,.19,.25)
finish('Ivory inlay',.31,.28)
finish('Tool steel',.29,.79)
finish('Ochre enamel',.33,.26,.2)
finish('Linen',.78,0)
finish('Patinated bronze',.52,.43)
finish('Oiled timber',.58,.02)
V,F,S,C,surfaces,pieces=[],[],[],[],[],[]

def rgb(c):
    return tuple(((c >> shift) & 255) / 255 for shift in (16, 8, 0)) + (1,)

def geom(coords, faces, c, pos, rot=(0,0,0), smooth=False):
    i=len(V)
    transform=Matrix.Translation(Vector(pos)) @ Euler(tuple(radians(a) for a in rot)).to_matrix().to_4x4()
    V.extend(transform @ Vector(p) for p in coords)
    C.extend([rgb(c)] * len(coords))
    F.extend(tuple(i+j for j in f) for f in faces)
    S.extend([smooth] * len(faces))
    surfaces.extend([c]*len(faces))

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

def done(label,base='Souvenir satin',overrides=None):
    me=bpy.data.meshes.new(label+' sculpt')
    mid=Vector([(min(p[a] for p in V)+max(p[a] for p in V))*.5 for a in range(3)])
    me.from_pydata([p-mid for p in V],[],F)
    me.update()
    for p,s in zip(me.polygons,S):p.use_smooth=s
    color=me.color_attributes.new(name='Col',type='BYTE_COLOR',domain='POINT')
    for vert,rgba in zip(color.data,C):vert.color_srgb=rgba
    me.materials.append(finishes[base])
    if overrides:
        indices={}
        for title,colors in overrides.items():
            indices.update({c:len(me.materials) for c in colors})
            me.materials.append(finishes[title])
        for p,surface in zip(me.polygons,surfaces):
            p.material_index=indices.get(surface,0)
    surfaces.clear()
    root=bpy.data.objects.new(label,None)
    piece=bpy.data.objects.new(label+'_sculpt',me)
    sc.collection.objects.link(root)
    sc.collection.objects.link(piece)
    piece.parent=root
    # Recesses remain legible on the small shadowless gallery. Keep crown facets,
    # flat enamel, and the thin die inlays free of vertex interpolation across faces.
    if label not in ('play0', 'play1', 'play3', 'play5'):
        contact_shade(root)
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

# play0: double-ended step cut. The depth of the stone is suggested with a
# secondary fan of refracted colour on each crown, without a transmission pass.
cut=[(0,1.07),(-.622,.556),(-.622,-.556),(0,-1.07),(.622,-.556),(.622,.556)]
def facet(points,swatches):
    geom(points,[tuple(range(len(points)))],swatches[0],(0,0,0))
    C[-len(points):]=[rgb(c) for c in swatches]
for side in (-1,1):
    outline=cut if side==-1 else list(reversed(cut))
    rows=[[(x*k,y*side,z*h) for x,z in outline] for k,y,h in
          [(1,0,1),(.999,.034,.997),(.954,.077,.965),(.698,.293,.782),
           (.666,.309,.755),(.587,.33,.692)]]
    palettes=[
        [0x034931,0x24b484,0x056543,0x03342e,0x005137,0x1e997a],
        [0x7fffe5,0x009a59,0x10ce74,0x045944,0x71ff8e,0x88ffd3],
        [0x13cd87,0x20ff81,0x005a3d,0x126245,0x039c5c,0x05a46a],
        [0xbaefd8,0x63ffe0,0x03d397,0x03af64,0x57ec91,0x48ffbc],
        [0x056e49,0x008e6e,0x038f62,0x003d32,0x00bb5a,0x00473c]]
    reflected=[0x74ffbb,0x087251,0x1ff2a7,0x17bb6a,0x00504c,0xaaff95]
    for j,(outer,inner) in enumerate(zip(rows,rows[1:])):
        pal=palettes[j]
        for i in range(6):
            k=(i+1)%6
            if j==2:
                # Split each broad facet into four. A lifted midpoint gives
                # the flashes different normals when the jewel is turned.
                ridge=(Vector(outer[i])+Vector(outer[k])+Vector(inner[k])+Vector(inner[i]))*.25
                ridge.y+=.035*side
                facet([outer[i],outer[k],ridge],[pal[i],pal[k],reflected[i]])
                facet([outer[k],inner[k],ridge],[pal[k],pal[i],reflected[k]])
                facet([inner[k],inner[i],ridge],[pal[i],pal[i-1],reflected[i]])
                facet([inner[i],outer[i],ridge],[reflected[k],pal[i],pal[k]])
            else:
                facet([outer[i],outer[k],inner[k],inner[i]],[pal[i],pal[k],pal[i],pal[i-1]])
    fan=rows[-1]
    tones=[0x27fcb4,0x04975f,0x005942,0x0b9f48,0x00eb83,0x01ad60]
    for i in range(6):
        k=(i+1)%6
        facet([fan[i],fan[k],(-.04,.377*side,.063)],[tones[i],tones[k],0x008055])
pose(0,8)
done('play0','Emerald facets')

# play1: a stepped pixel heart. The sidewall is a single deeper red extrusion.
stair=[(0,3.5),(1.5,3.5),(1.5,4.5),(4.5,4.5),(4.5,3.5),(5.5,3.5),(5.5,2.5),(6.5,2.5),(6.5,-.5)]
for i in range(6):
    stair.extend([(5.5-i,-.5-i),(5.5-i,-1.5-i)])
stair=stair[1:]+[(-x,z) for x,z in reversed(stair[1:])]
for y,d,c in [(0,.39,0x96081e),(-.21,.13,0xe90323)]:
    slab([(.166*x,.166*z) for x,z in stair],d,c,0,y,0,.028)
done('play1','Ruby lacquer')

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
relief(0x23deff,.06,-.334,.678,.087)
pose(start,35,(-.204,0,-.013))
done('play2','Souvenir satin',{'Oiled timber':{wood2,0x512929,0xc77535},
    'Burnished gold':{honey},'Tool steel':{0x224262,0x6cd9fc,0xe6ffff,0x79adcf},
    'Emerald facets':{0x23deff}})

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

# play3: regular d20. Align a single face before building the whole die, so
# the gold frame, bevels and all twenty raised numbers share the same planes.
bm=bmesh.new()
bmesh.ops.create_icosphere(bm,subdivisions=1,radius=1)
bm.normal_update()
faces=list(bm.faces)
lead=faces[0]
align=lead.normal.rotation_difference(Vector((0,-1,0))).to_matrix()
v=align@lead.verts[0].co
align=Matrix.Rotation(-math.atan2(v.x,v.z),3,'Y')@align
bm.verts.index_update()
beveled([align@p.co for p in bm.verts],[[v.index for v in f.verts] for f in faces],
        0xecaa48,(0,0,0),(0,0,0),.021,2)
# Number opposite faces in pairs adding to 21. Separate six and nine with pips.
numbers={}
for f,value in zip((f for f in faces if f not in numbers),[20,4,8,14,6,18,12,16,10,2]):
    opposite=min(faces,key=lambda t:f.normal.dot(t.normal))
    numbers[f]=value
    numbers[opposite]=21-value
assert sorted(numbers.values())==list(range(1,21))
for index,f in enumerate(faces):
    number=numbers[f]
    pts=[align@v.co for v in f.verts]
    center=sum(pts,Vector())/3
    normal=center.normalized()
    up=(max(pts,key=lambda t:t.z)-center).normalized()
    right=up.cross(normal).normalized()
    # Build the face in local X/Z. Its negative Y axis points outwards.
    start=len(V)
    enamel=(0x770322,0x4b0624,0xa1092e,0x650321)[index%4]
    # Satin gilt border, narrow dark recess, hairline key and ruby lacquer.
    for s,c,y in [(1,0x410e20,.001),(.951,0xffcf83,.006),(.917,enamel,.011)]:
        slab([(-.487*s,-.281*s),(.487*s,-.281*s),(0,.562*s)],.014,c,0,-y,0)
    for col,x,z,w,h in [(honey,0,.292,.046,.081),(0x8b0d25,0,.292,.021,.04),
                        (honey,-.325,-.19,.032,.036),(honey,.325,-.19,.032,.036)]:
        slab([(0,-h),(w,0),(0,h),(-w,0)],.012,col,x,-(.028 if col!=honey else .022),z)
    lettering(str(number),0,-.024,-.034,.296 if number<10 else .269,0xffebbd,True)
    if number in (6,9):relief(0xffebbd,0,-.023,-.222,.019,.016,10)
    for j in range(start,len(V)):
        x,y,z=V[j]
        V[j]=center+x*right-y*normal+z*up
bm.free()
done('play3','Ruby lacquer',{'Burnished gold':{0xecaa48,0xffcf83,honey},'Ivory inlay':{0xffebbd}})

# play4: a battered yellow vault hatch. Deep black seams, amber panels,
# oversized rivets and a vermilion two-brace wheel in a recessed well.
coal,rust,yolk,lemon=0x181824,0x9e351a,0xffb006,0xffdc39
gunmetal,alloy=0x485569,0xc1cdd9
relief(coal,0,0,0,1.012,.473,32)
relief(gunmetal,0,.067,0,1.036,.138,32)
relief(yolk,0,.251,0,.92,.125,32)
relief(gunmetal,0,.302,0,.744,.109,32)
relief(coal,0,.355,0,.615,.086,32)
for i in range(8):
    a=i*pi/4
    x,z=sin(a),cos(a)
    box(coal,.93*x,0,.93*z,.276,.514,.229,.031,(0,45*i,0))
    box(yolk,.93*x,-.069,.93*z,.211,.437,.217,.027,(0,45*i,0))
    relief(alloy,.801*x,.307,.801*z,.055,.051,6)
    # Radial bars on the inside face when rotated in the viewer.
    box(gunmetal,.37*x,.398,.37*z,.124,.08,.505,.019,(0,45*i,0))
relief(yolk,0,.443,0,.209,.079,8)
relief(coal,0,.494,0,.108,.044,6)
relief(coal,0,-.218,0,.978,.128,40)
for i in range(8):
    a=i*45
    arc(yolk,0,-.282,0,.941,.655,a+2,a+43,9,.118)
    arc(lemon,0,-.341,0,.937,.895,a+3,a+42,8,.022)
    arc(rust,0,-.341,0,.694,.662,a+3,a+42,8,.022)
    t=radians(a+22.5)
    x,z=.802*cos(t),.802*sin(t)
    relief(coal,x,-.328,z,.068,.078,8)
    relief(alloy,x,-.369,z,.046,.043,6)
    box(coal,x,-.391,z,.063,.009,.014,.003,(0,a+12,0))
    for pt in (a+9,a+36):
        t=radians(pt)
        stripe(coal,[(.731*cos(t),.731*sin(t)),(.894*cos(t+.091),.894*sin(t+.091))],-.342,.049,.016)
# Scuffed paint with small sunlit flecks on non-repeating edges.
for a in (18,82,121,148,217,285,337):
    start=len(V)
    slab([(-.069,.928),(-.042,.862),(-.025,.88),(.037,.917),(.043,.934)],.016,gunmetal,0,-.356,0)
    stripe(cream,[(-.065,.924),(-.038,.871)],-.368,.012,.012)
    pose(start,a)
relief(gunmetal,0,-.299,0,.612,.108,32)
relief(coal,0,-.36,0,.558,.069,32)
relief(0x484455,0,-.39,0,.502,.049,32)
relief(0x272436,0,-.416,0,.403,.047,32)
ring(alloy,0,-.354,0,.619,.011,front,48)
ring(gunmetal,0,-.449,0,.332,.011,front,48)
ring(coal,0,-.475,0,.474,.121,front,36)
ring(0xe33815,0,-.523,0,.465,.094,front,36)
# Two braces keep the central spindle raised over the yellow lower latch.
for s in (-1,1):
    axis=[(0,.288),(.125*s,.004),(.285*s,-.372),(.336*s,-.469)]
    stripe(coal,axis,-.569,.192,.126,.024)
    stripe(0xe33815,axis,-.627,.115,.084,.014)
    stripe(0xff9763,[(.095*s,.146),(.247*s,-.212)],-.674,.015,.012)
    relief(coal,.32*s,-.654,-.438,.083,.073,8)
    relief(alloy,.32*s,-.708,-.438,.048,.038,6)
relief(coal,0,-.621,.261,.152,.149,12)
relief(yolk,0,-.693,.261,.109,.092,8)
relief(coal,0,-.753,.261,.062,.044,6)
relief(alloy,0,-.784,.261,.037,.042,6)
slab([(-.127,-.356),(.127,-.356),(0,-.08)],.068,yolk,0,-.469,0,.021)
done('play4','Tool steel',{'Ochre enamel':{yolk,lemon,rust,0xe33815,cream,0xff9763}})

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
done('play5','Emerald facets',{'Burnished gold':{0xffcf12,0xffdb26}})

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
done('film0','Souvenir satin',{'Tool steel':{steel,pewter,carbon,slate,0x919eae},
    'Ivory inlay':{cream},'Emerald facets':{ice}})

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
done('film1','Ochre enamel',{'Linen':{0x141318,0x1f1d26,0x4e4249},'Ivory inlay':{white}})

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
ring(0xffe193,-.166,-.229,.04,.679,.012,front,40)
for j in range(44):
    t=j*pi/22
    x,z=-.166+.786*sin(t),.04+.786*cos(t)
    box(0xffd57d,x,-.135,z,.025,.026,.041,.005,(0,math.degrees(t),0))
done('film2','Burnished gold',{'Ruby lacquer':{0x171727}})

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
done('film3','Patinated bronze',{'Ochre enamel':{orange,honey}})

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
done('film4','Souvenir satin',{'Tool steel':{steel,pewter,0x464e68,0xc7d8e2}})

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
for j in range(4):
    z=.004+j*.137
    for side in (-1,1):
        stripe(0x673717,[(-.587,z-.011),(-.472,z-.021),(-.248,z-.012),(-.04,z-.019),(.133,z-.013)],side*.332,.009,.006)
        stripe(0xd18e48,[(-.51,z+.043),(-.401,z+.031),(-.374,z+.041),(-.123,z+.041)],side*.332,.013,.005)
done('film5','Oiled timber',{'Tool steel':{tar,ink}})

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
