"""Blender 5.3   |   home / background: real game hardware, modeled by hand

blender -b --factory-startup --python src/consoles_build.py -- /path/to/preview.png
The preview argument is optional. Shapes and colors follow the real machines. No logos, no text, no textures.
Meshes are painted in vertex color and batched by shell / illuminated screen.
"""
from math import cos, sin, pi, tau
from pathlib import Path
import sys
import bpy
from mathutils import Matrix, Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
root = Path(__file__).resolve().parents[1]
preview = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
night, ink, denim = '101729', '203055', '466695'
snow, oat, white = 'ecf1ff', 'ffeecb', 'fffdfa'
teal, aqua, mint = '009691', '37e8f6', '62f0b8'
blue, iris, lilac = '2365dc', '7050df', 'af98ff'
red, poppy, yellow = 'ef3950', 'ff7844', 'ffdb6b'
models, materials = [], {}


def begin():
    global parts, frame
    parts, frame = {}, Matrix.Identity(4)


def pose(at=(0, 0, 0), angle=0):
    global frame
    frame = Matrix.Translation(at) @ Matrix.Rotation(angle, 4, 'X')


def end():
    # Center based on all parts so the hover rotation never swings off-axis.
    group = bpy.data.objects.new('c'+str(len(models)), None)
    scene.collection.objects.link(group)
    models.append(group)
    rows = list(zip(*(v for verts, *_ in parts.values() for v in verts)))
    center = Vector([(max(row)+min(row))*.5 for row in rows])
    for label, (verts, colors, faces, smooth) in parts.items():
        mesh = bpy.data.meshes.new(group.name+'_'+label)
        mesh.from_pydata([(p.x, -p.z, p.y) for p in (v-center for v in verts)], [], faces)
        assert not mesh.validate()
        for f, s in zip(mesh.polygons, smooth):
            f.use_smooth = s
        tint = mesh.color_attributes.new(name='Tint', type='BYTE_COLOR', domain='POINT')
        for vc, rgb in zip(tint.data, colors):
            vc.color_srgb = tuple(v/255 for v in bytes.fromhex(rgb))+(1,)
        if label not in materials:
            mat = bpy.data.materials.new(label)
            mat.use_nodes = True
            shader = mat.node_tree.nodes.get('Principled BSDF')
            shader.inputs['Base Color'].default_value = (1, 1, 1, 1)
            shader.inputs['Roughness'].default_value = .46 if label == 'Shell' else .265
            shader.inputs['Metallic'].default_value = .09
            if label == 'Display':
                shader.inputs['Emission Color'].default_value = (.016, .047, .13, 1)
            materials[label] = mat
        mesh.materials.append(materials[label])
        obj = bpy.data.objects.new(mesh.name, mesh)
        scene.collection.objects.link(obj)
        obj.parent = group


def form(x, y, z, outline, d, tint, bevel=.034, angle=0, panel=False):
    """Round over both ends of a solid without rounding away the silhouette."""
    verts, cols, faces, normals = parts.setdefault('Display' if panel else 'Shell',
                                                  ([], [], [], []))
    xf = frame @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(angle, 4, 'Z')
    n = len(outline)
    t = d*.5
    s = 1-min(bevel, .21)
    rows = [(-t, s), (-t*.64, 1), (t*.64, 1), (t, s)] if bevel else [(-t, 1), (t, 1)]
    for i, (depth, scale) in enumerate(rows):
        base = len(verts)
        verts.extend(xf @ Vector((u*scale, v*scale, depth)) for u, v in outline)
        cols.extend([tint]*n)
        if i == 0:
            faces.append(list(range(base, base+n))[::-1])
            normals.append(False)
        else:
            for j in range(n):
                a = base+(j-1)%n
                b = base+j
                faces.append((a-n, b-n, b, a))
                normals.append(True)
    faces.append(list(range(base, base+n)))
    normals.append(False)


def shell(x, y, z, w, h, d, r, color, turn=0, panel=False):
    r = min(w*.49, h*.49, r)
    contour = [(a*(w*.5-r)+r*cos((i+k/3)*pi/2),
                b*(h*.5-r)+r*sin((i+k/3)*pi/2))
               for i, (a, b) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)])
               for k in range(4)]
    form(x, y, z, contour, d, color, .059 if d>.105 else .018, turn, panel)


def key(x, y, z, r, col, d=.066, n=12, panel=False):
    pts = [(r*cos(i*tau/n), r*sin(i*tau/n)) for i in range(n)]
    form(x, y, z, pts, d, col, .11 if d>.032 else .024, panel=panel)


def knob(x, y, z, radius, color):
    verts, cols, faces, normals = parts['Shell']
    for i in range(11):
        polar = (i-5)*.304
        r = radius*cos(polar)
        base = len(verts)
        for j in range(16):
            u = tau*j/16
            verts.append(frame @ Vector((x+r*cos(u), y+r*sin(u), z+radius*sin(polar))))
            cols.append(color)
            if i:
                a, b = base+(j-1)%16, base+j
                faces.append((a-16, b-16, b, a))
                normals.append(True)
        if i in (0, 10):
            row = list(range(base, base+16))
            faces.append(row if i else row[::-1])
            normals.append(True)


# Colors of the real hardware
gb, gb_bezel, gb_lcd, gb_key = 'c6c5bf', '6b6d7e', '8b9a3c', '9c2460'
black, coal, slate, rubber = '1b1c21', '26272e', '3b3c45', '77767c'
gba, gba_key = '5547a6', 'cdc9e2'
cream, maroon, gold = 'efe7d2', '8c1d2d', 'c8a55e'
nes, nes_bar, nes_red = 'cdcbc5', '9b9997', 'c8102e'
sfc, sfc_dark = 'c8c8cf', 'a6a6b1'
ps_white, ps_blue = 'f1f2f5', '4a8dff'
joy_blue, joy_red = '0ab9e6', 'ff3c28'
ds_white, ds_key = 'f3f3f1', 'dadad8'


def smooth(points, rounds=2):
    """Chaikin corner cutting for hand-drawn outlines."""
    for _ in range(rounds):
        out = []
        for i, (ax, ay) in enumerate(points):
            bx, by = points[(i+1) % len(points)]
            out += [(ax*.75+bx*.25, ay*.75+by*.25), (ax*.25+bx*.75, ay*.25+by*.75)]
        points = out
    return points


def shell4(x, y, z, w, h, d, radii, color, panel=False, bevel=.03):
    """Rounded box with one radius per corner: top right, top left, bottom left, bottom right."""
    contour = [(a*(w*.5-r)+r*cos((i+k/4)*pi/2), b*(h*.5-r)+r*sin((i+k/4)*pi/2))
               for i, ((a, b), r) in enumerate(zip([(1, 1), (-1, 1), (-1, -1), (1, -1)], radii))
               for k in range(5)]
    form(x, y, z, contour, d, color, bevel, panel=panel)


def cross(x, y, z, r=.2, col=coal, base=None):
    if base:
        key(x, y, z, r*1.18, base, .047, 18)
    for a in [0, pi/2]:
        shell(x, y, z+.059, 2*r, .693*r, .099, .028, col, a)


def keys(x, y, z, r, cols, base=None, size=.5, caps=None):
    """Four face buttons: right, top, left, bottom."""
    if base:
        key(x, y, z, r*1.76, base, .042, 18)
    for i, col in enumerate(cols):
        px, py = x+r*cos(i*pi/2), y+r*sin(i*pi/2)
        key(px, py, z+.054, r*size, col, .083)
        if caps:
            key(px, py, z+.1, r*size*.5, caps[i], .012, 10)


def thumb(x, y, z, r=.137, ring=slate, cap=black):
    key(x, y, z, 1.21*r, ring, .054)
    key(x, y, z+.057, r, coal, .111)
    key(x, y, z+.115, r*.753, cap, .034)


def lcd(x, y, z, w, h, color, tiles=()):
    """A lit screen. Optional row of small tiles, like a home menu."""
    shell(x, y, z, w, h, .02, .02, color, panel=True)
    n = len(tiles)
    for i, c in enumerate(tiles):
        s = w*.72/n
        shell(x+(i-(n-1)/2)*s, y, z+.012, s*.84, s*.84, .008, s*.08, c, panel=True)


def slits(x, y, z, count, gap, w, h, color, turn=0):
    for i in range(count):
        shell(x+(i-(count-1)/2)*gap*cos(turn+pi/2*0), y+(i-(count-1)/2)*gap*sin(0), z, w, h, .03, min(w, h)*.4, color, turn)


# c0   Game Boy (1989): gray body, olive screen, magenta A and B
begin()
shell4(0, 0, 0, 1.29, 2.05, .36, (.07, .07, .07, .3), gb, bevel=.04)
shell(0, .915, .176, 1.27, .014, .02, .005, 'a3a29c')
shell4(0, .42, .176, 1.1, .86, .03, (.05, .05, .05, .2), gb_bezel, bevel=.015)
shell(-.08, .79, .194, .5, .012, .006, .004, gb_key)
shell(-.08, .765, .194, .5, .012, .006, .004, '2c3f91')
lcd(0, .4, .193, .66, .6, gb_lcd)
key(-.44, .45, .194, .028, nes_red, .012, 10)
cross(-.33, -.28, .15, .2, black)
for bx, by in [(.2, -.36), (.45, -.24)]:
    key(bx, by, .2, .112, gb_key, .09)
for i in range(2):
    shell(-.13+.23*i, -.68, .186, .19, .062, .04, .028, rubber, .45)
for i in range(6):
    shell(.2+.072*i, -.8, .176, .03, .26, .02, .013, 'a3a29c', -.5)
end()

# c1   Game Boy Advance (2001), indigo
begin()
shell(0, 0, 0, 2.6, 1.3, .32, .52, gba)
for s in (-1, 1):
    shell(s*.9, .6, -.03, .62, .16, .2, .07, 'b5b2c6', -.2*s)
shell(0, .04, .165, 1.34, .94, .03, .12, black)
lcd(0, .04, .185, 1.04, .7, '8fd0ea')
shell(0, -.16, .192, 1.04, .3, .008, .02, '57b26a', panel=True)
key(.3, .2, .192, .09, 'fff3b0', .008, 14, True)
cross(-.98, .1, .12, .17, coal)
key(.88, .0, .19, .105, gba_key, .08)
key(1.1, .14, .19, .105, gba_key, .08)
for i in range(2):
    shell(-.86, -.26-.13*i, .17, .15, .06, .04, .028, gba_key)
for i in range(5):
    shell(.84+.07*i, -.38, .162, .03, .2, .02, .013, '3d3380', -.4)
end()

# c2   Famicom (1983): cream shell, maroon panel, two pads stored at the sides
begin()
shell(0, 0, 0, 2.4, .56, 1.87, .09, cream)
shell(0, -.18, 0, 2.415, .16, 1.885, .06, maroon)
for s in (-1, 1):
    shell(.5*s, .02, .94, .36, .12, .03, .03, maroon)
pose((0, .28, 0), -pi/2)
shell(0, .08, .02, 1.5, 1.2, .06, .05, maroon)
shell(0, .34, .055, 1.2, .2, .03, .03, black)
shell(0, -.02, .07, .42, .16, .1, .03, '6e1522')
for s in (-1, 1):
    shell(.5*s, -.34, .06, .22, .12, .05, .03, 'a8a9ae')
    shell(1.0*s, .02, .03, .32, 1.3, .12, .05, maroon)
    shell(1.0*s, .02, .095, .24, 1.16, .014, .03, gold)
    pose((1.0*s, .28, 0), -pi/2)
    cross(0, .36, .09, .075, black)
    for i in range(2):
        key(0, -.2-.2*i, .1, .06, black, .04)
    pose((0, .28, 0), -pi/2)
end()

# c3   NES controller (1985)
begin()
shell(0, 0, 0, 2.02, .9, .2, .04, nes)
shell(0, -.03, .105, 1.88, .68, .02, .025, black)
for i in range(2):
    shell(-.05, .21-.13*i, .12, .56, .08, .012, .02, nes_bar)
shell(-.05, -.15, .12, .56, .22, .012, .04, nes)
for s in (-1, 1):
    shell(-.05+s*.13, -.15, .135, .17, .062, .03, .028, coal)
cross(-.66, -.04, .08, .19, coal)
for bx in (.47, .78):
    shell(bx, -.14, .12, .27, .27, .012, .03, nes)
    key(bx, -.14, .15, .1, nes_red, .06)
end()

# c4   Super Famicom controller (1990): gray, four colored buttons
begin()
shell(0, .03, 0, 1.5, .72, .26, .2, sfc)
for s in (-1, 1):
    key(s*.68, -.03, 0, .53, sfc, .29, 28)
    shell(s*.62, .45, -.03, .5, .12, .2, .045, sfc_dark)
key(.68, -.03, .14, .43, sfc_dark, .03, 28)
key(-.68, -.03, .14, .3, 'b6b6bf', .03, 24)
cross(-.68, -.03, .11, .2, slate)
keys(.68, -.03, .12, .2, ['c81e2e', '2a4bb8', '1f9a4c', 'edc21f'], size=.56)
for s in (-1, 1):
    shell(s*.12-.01, -.1, .14, .2, .07, .04, .03, slate, .5)
end()

# c5   PlayStation 2 (2000): black ribbed slab lying flat
begin()
shell(0, .08, 0, 2.55, .4, 1.9, .035, black)
shell(0, -.2, 0, 2.3, .2, 1.72, .03, coal)
shell(.52, .1, .955, 1.12, .1, .02, .02, slate)
shell(.52, .1, .962, 1.02, .016, .012, .006, '0f1014')
key(1.16, .17, .957, .028, ps_blue, .012, 10, True)
key(1.16, .03, .957, .028, '37dd6a', .012, 10, True)
for i in range(2):
    shell(-.98+.44*i, .15, .955, .36, .1, .02, .04, '0f1014')
    shell(-.98+.44*i, .0, .955, .3, .05, .02, .015, '0f1014')
pose((0, .28, 0), -pi/2)
for i in range(15):
    shell(-1.19+.17*i, 0, .012, .06, 1.86, .03, .012, coal)
shell(.98, -.72, .035, .2, .2, .012, .03, '2f55c8', panel=True)
end()

# c6   DualShock 2: black, two sticks, split d-pad
begin()
for s in (-1, 1):
    shell(.78*s, -.3, 0, .5, 1.15, .44, .25, black, .28*s)
    shell(.6*s, .5, -.05, .5, .18, .34, .07, coal)
shell(0, .14, 0, 2.05, .8, .46, .36, black)
key(-.62, .17, .235, .31, coal, .03, 24)
for i in range(4):
    a = i*pi/2
    shell(-.62+.15*cos(a), .17+.15*sin(a), .27, .15, .12, .06, .03, slate, a)
keys(.62, .17, .225, .18, [slate]*4, coal, .5, ['e0483f', '35b56a', 'e77fb0', '5a8be0'])
for s in (-1, 1):
    thumb(s*.27, -.17, .22, .15)
    shell(s*.13, .16, .245, .13, .05, .03, .022, slate)
key(0, .02, .245, .035, nes_red, .02, 10)
end()

# c7   Mega Drive (1988): black body, round raised top with the cartridge slot
begin()
shell(0, 0, 0, 2.45, .46, 1.6, .16, black)
for s in (-1, 1):
    shell(.5*s, -.02, .805, .5, .18, .02, .05, '0e0e11')
pose((0, .23, 0), -pi/2)
key(-.32, .08, .0, .7, '8e9099', .04, 32)
key(-.32, .08, .025, .66, coal, .06, 32)
key(-.32, .08, .06, .5, black, .03, 32)
shell(-.32, .12, .085, .98, .2, .03, .03, '0b0b0d')
shell(-.32, -.5, .02, .7, .05, .02, .02, nes_red)
shell(-.98, -.52, .03, .3, .1, .05, .03, slate)
key(-.98, -.36, .02, .03, nes_red, .02, 10, True)
shell(-1.06, .1, .03, .1, .4, .05, .03, slate)
shell(.92, -.5, .03, .22, .13, .05, .03, '9a9ca6')
for i in range(6):
    shell(.72+.1*i, .2, .01, .04, .7, .03, .015, '0b0b0d')
end()

# c8   PlayStation 5 (2020): two white plates around a black core, seen from the side
begin()
plate = smooth([(-.70, -1.32), (.70, -1.32), (.74, -.5), (.80, .6), (.88, 1.38), (.3, 1.31),
                (-.5, 1.25), (-.84, 1.22), (-.77, .3), (-.72, -.6)])
form(0, -.03, 0, [(u*.93, v*.95) for u, v in plate], .46, black, .02)
for s in (-1, 1):
    form(0, 0, s*.275, plate, .09, ps_white, .025)
    form(0, 0, s*.222, [(u*.965, v*.975) for u, v in plate], .02, ps_blue, 0, panel=True)
shell(0, -1.36, 0, .95, .07, .8, .03, black)
shell(.74, -.2, 0, .03, .5, .2, .01, '0b0b0d')
end()

# c9   Nintendo Switch (2017): neon blue and neon red
begin()
shell(0, 0, 0, 1.96, 1.14, .24, .05, coal)
shell(0, 0, .125, 1.88, 1.06, .012, .04, black)
lcd(0, 0, .135, 1.6, .9, '1f2f66', ['e8503f', 'f2c230', '45b36b', '4a8dff', 'e9e9ee'])
for s, col in ((-1, joy_blue), (1, joy_red)):
    shell4(s*1.215, 0, .0, .48, 1.14, .3, (.2, .05, .05, .2) if s > 0 else (.05, .2, .2, .05), col)
thumb(-1.215, .25, .15, .105)
keys(-1.215, -.15, .15, .095, [slate]*4, size=.46)
thumb(1.215, -.15, .15, .105)
keys(1.215, .25, .15, .095, [slate]*4, size=.46)
shell(-1.09, .47, .16, .08, .022, .02, .01, slate)
shell(1.09, .47, .16, .08, .022, .02, .01, slate)
shell(1.09, .47, .16, .022, .08, .02, .01, slate)
shell(-1.14, -.42, .16, .075, .075, .02, .015, slate)
key(1.14, -.42, .16, .045, slate, .02, 12)
end()

# c10   Nintendo DS Lite (2006), white, opened
begin()
for sign in (-1, 1):
    pose(angle=.567 if sign < 0 else -.131)
    shell(0, sign*.513, 0, 1.673, .996, .15, .09, ds_white)
    if sign > 0:
        shell(0, .513, .08, 1.5, .84, .012, .05, 'e4e4e2')
        shell(0, .513, .088, 1.02, .76, .012, .02, black)
        lcd(0, .513, .096, .92, .68, '2b4fa8', ['e9e9ee', 'f2c230', '45b36b'])
        for s in (-1, 1):
            for i in range(3):
                key(s*.64, .513+(i-1)*.07, .09, .017, 'b9b9b6', .01, 8)
    else:
        shell(0, -.513, .08, 1.0, .76, .012, .02, black)
        lcd(0, -.513, .09, .9, .66, '3f72c9')
        cross(-.64, -.45, .04, .11, ds_key)
        keys(.64, -.45, .04, .085, [ds_key]*4, size=.5)
        for i in range(2):
            key(.56, -.76-.07*i, .085, .022, ds_key, .02, 10)
        key(-.72, -.16, .085, .024, '37dd6a', .012, 8, True)
pose()
shell(0, 0, .0, 1.4, .13, .2, .06, ds_white)
shell(0, 0, .0, 1.673, .1, .17, .05, 'e4e4e2')
end()

# c11   DualSense (2020): white shell, black center, touch pad with light bars
begin()
for s in (-1, 1):
    shell(.8*s, -.25, 0, .56, 1.2, .44, .28, ps_white, .36*s)
    shell(.66*s, .5, -.04, .46, .17, .3, .06, ps_white)
shell(0, .12, 0, 2.05, .86, .46, .4, ps_white)
shell(0, -.1, .2, .98, .56, .09, .26, black)
shell(0, .24, .235, .8, .44, .03, .1, 'e3e5ea')
for s in (-1, 1):
    shell(s*.425, .24, .236, .026, .4, .03, .012, ps_blue, panel=True)
    thumb(s*.3, -.16, .235, .15, slate, black)
    shell(s*.5, .44, .24, .028, .09, .02, .012, 'c9ccd3')
for i in range(4):
    a = i*pi/2
    shell(-.66+.14*cos(a), .17+.14*sin(a), .26, .14, .1, .04, .03, 'd3d6dc', a)
keys(.66, .17, .215, .16, ['d3d6dc']*4, size=.5)
key(0, -.3, .25, .045, coal, .02, 12)
end()

# c12   Wii Remote (2006)
begin()
shell(0, 0, 0, .62, 2.5, .42, .1, ps_white)
key(-.18, 1.08, .215, .05, nes_red, .03, 12)
key(0, .78, .2, .2, 'e2e3e6', .03, 20)
cross(0, .78, .17, .16, 'f6f7f8')
key(0, .33, .2, .17, 'cfd1d6', .03, 20)
key(0, .33, .23, .145, 'f6f7f8', .05, 20)
for i in range(3):
    key(-.18+.18*i, -.07, .215, .048, 'e2e3e6' if i != 1 else '8fb6ea', .03, 12)
for i in range(3):
    for j in range(3):
        key(-.07+.07*i, -.33-.07*j, .21, .018, 'a9abb1', .01, 8)
for i in range(2):
    key(0, -.72-.25*i, .22, .09, 'f6f7f8', .04, 16)
    key(0, -.72-.25*i, .2, .11, 'e2e3e6', .02, 16)
for i in range(4):
    shell(-.18+.12*i, -1.16, .212, .05, .05, .01, .01, ps_blue if i == 0 else 'd0d2d7', panel=(i == 0))
end()

out = root/'items'/'consoles.glb'
bpy.ops.export_scene.gltf(filepath=str(out), export_format='GLB', export_vertex_color='ACTIVE',
                          export_animations=False, export_texcoords=False, export_yup=True)
print(out.name, out.stat().st_size)

if preview:
    for i, model in enumerate(models):
        model.location = ((i%5-2)*3.33, 0, (1-i//5)*3.2)
        model.rotation_euler = (.68 if i in (2,5,7) else .163, 0, -.19)
    scene.render.engine = 'BLENDER_WORKBENCH'
    scene.render.resolution_x = 1370
    scene.render.resolution_y = 824
    scene.display.render_aa = '5'
    scene.display.shading.color_type = 'VERTEX'
    scene.display.shading.light = 'STUDIO'
    scene.display.shading.studio_light = 'paint.sl'
    scene.display.shading.show_cavity = True
    scene.display.shading.cavity_type = 'BOTH'
    scene.view_settings.view_transform = 'Standard'
    scene.world = bpy.data.worlds.new('Navy')
    scene.world.color = (.023, .036, .096)
    scene.display.shading.background_type = 'WORLD'
    bpy.ops.object.camera_add(location=(0, -12, 0))
    camera = bpy.context.object
    camera.data.type = 'ORTHO'
    camera.data.ortho_scale = 16.64
    scene.camera = camera
    camera.rotation_euler = (pi/2, 0, 0)
    scene.render.filepath = str(Path(sys.argv[-1]).resolve())
    bpy.ops.render.render(write_still=True)
