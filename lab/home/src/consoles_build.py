"""Blender 5.3   |   home / background hardware miniatures

blender -b --factory-startup --python src/consoles_build.py -- /path/to/preview.png
The preview argument is optional. Hardware has no texture or logo dependencies.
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


def cross(x, y, z, r=.2, col=snow):
    key(x, y, z, r*1.18, ink, .047, 18)
    for a in [0, pi/2]:
        shell(x, y, z+.059, 2*r, .693*r, .099, .028, col, a)


def keys(x, y, z, r=.177):
    key(x, y, z, r*1.76, night, .042, 18)
    for i, col in enumerate([red, yellow, aqua, mint]):
        key(x+r*cos(i*pi/2), y+r*sin(i*pi/2), z+.054, r*.517, col, .083)


def thumb(x, y, z, r=.137):
    key(x, y, z, 1.21*r, denim, .054)
    key(x, y, z+.057, r, night, .111)
    key(x, y, z+.115, r*.753, ink, .034)


def display(x, y, z, w, h, mode=0):
    # Miniature sunrise, ridge and evening sky. Visible even when scaled down.
    shell(x, y, z, w+.143, h+.135, .089, .112, night)
    low, ridge, peak = [(blue, '78d8ff', iris), ('fd797a', 'faaf59', '7439bd'),
                        ('26cfa4', 'a4e88a', '22548d')][mode]
    shell(x, y, z+.048, w, h, .027, .058, low, panel=True)
    key(x+w*.198, y+h*.123, z+.069, h*.213, yellow, .012, 18, True)
    for i, (c, path) in enumerate([(ridge, [(-.494, -.01), (-.276, .309),
                                            (-.006, -.121), (.241, .023), (.493, -.11)]),
                                    (peak, [(-.494, -.221), (-.322, -.001),
                                            (-.101, -.236), (.072, .166), (.493, -.29)])]):
        pts = [(-.453, -.486), (.453, -.486), (.495, -.438)] + path[::-1] + [(-.495, -.432)]
        form(x, y, z+.078+.011*i, [(a*w, b*h) for a, b in pts], .007, c, 0, panel=True)
    shell(x-w*.31, y+h*.311, z+.096, w*.186, h*.092, .011, .026, snow, panel=True)


def speakers(x, y, z, count=4, color=ink):
    for i in range(count):
        shell(x+(i-(count-1)/2)*.071, y, z, .034, .161, .032, .016, color, -.248)


# c0   Vanilla pocket console with a glazed turquoise screen
begin()
shell(0, 0, 0, 1.29, 2.017, .364, .223, oat)
shell(0, 0, -.104, 1.296, 1.997, .159, .198, poppy)
display(0, .431, .193, .912, .702, 2)
cross(-.329, -.274, .192, .209)
for x, y, c in [(.171, -.39, red), (.421, -.191, red)]:
    key(x, y, .198, .139, night)
    key(x, y, .253, .103, c)
for i in range(2):
    shell(-.293+.214*i, -.725, .192, .161, .065, .059, .026, denim, .38)
speakers(.309, -.726, .188)
end()

# c1   Berry oval handheld
begin()
shell(0, 0, 0, 2.637, 1.211, .345, .587, iris)
shell(0, .047, .152, 2.552, 1.101, .147, .538, lilac)
display(0, .027, .241, 1.05, .713, 1)
cross(-.937, .035, .232, .185)
for sign in (-1, 1):
    shell(sign*.772, .564, -.015, .568, .142, .211, .069, snow, -.15*sign)
    key(.934+sign*.132, .027+sign*.089, .235, .124, ink)
    key(.934+sign*.132, .027+sign*.089, .303, .088, aqua if sign==1 else yellow)
end()

# c2   Top-loading cartridge station
begin()
shell(0, 0, 0, 2.397, .856, 1.865, .21, oat)
shell(0, -.194, 0, 2.412, .339, 1.893, .157, red)
shell(.217, .612, -.063, 1.32, .814, .206, .13, red)
shell(.217, .729, .049, 1.098, .388, .046, .072, yellow)
for i in range(3):
    shell(.021+.188*i, .719, .082, .127, .245, .033, .04, red, -.481)
for side in (-1, 1):
    shell(.563*side, -.181, .953, .59, .157, .063, .076, ink)
key(-.842, .192, .949, .089, mint)
pose((0, .413, 0), -pi/2)
shell(.212, .063, 0, 1.609, .381, .109, .109, ink)
for i in range(5):
    shell(-.851, .471-i*.216, .021, .29, .096, .071, .039, red)
end()

# c3   Rectangular picnic gamepad with tangerine keys
begin()
shell(0, 0, 0, 2.023, .916, .235, .116, snow)
shell(0, 0, .124, 1.899, .772, .072, .081, ink)
cross(-.603, 0, .178, .197, mint)
for i in range(3):
    shell(-.036, .259-i*.123, .169, .476, .066, .036, .03, denim)
for s in (-1, 1):
    key(.584+s*.149, -.083+s*.062, .194, .13, red if s==1 else poppy)
    shell(-.049+s*.114, -.224, .199, .171, .082, .077, .031, snow)
end()

# c4   Twin pod controller
begin()
shell(0, 0, 0, 1.612, .739, .273, .307, teal)
for sign in [-1, 1]:
    key(sign*.662, -.053, 0, .52, mint, .304, 24)
    shell(sign*.581, .439, -.025, .47, .128, .215, .043, ink)
    shell(sign*.119, -.055, .142, .181, .076, .082, .033, snow, .365)
cross(-.663, -.036, .158, .251)
keys(.664, -.036, .154, .2)
end()

# c5   Compact disc player with concentric pearl rings
begin()
shell(0, 0, 0, 2.525, .59, 1.921, .178, snow)
shell(0, -.072, 0, 2.546, .081, 1.933, .035, denim)
for i in range(2):
    shell(-.812+.438*i, .111, .974, .346, .138, .046, .038, ink)
shell(.598, .106, .98, .794, .049, .043, .026, blue)
pose((0, .297, 0), -pi/2)
for i, (r, tint) in enumerate([(.791, ink), (.72, lilac), (.6, iris), (.491, blue),
                                (.219, mint), (.096, night)]):
    key(.264, 0, .03*i, r, tint, .046, 28)
for i in range(5):
    shell(-.91+.088*i, .375, .011, .039, .496, .043, .016, denim)
key(-.817, -.4, 0, .173, iris)
end()

# c6   Staggered analog pads with soft two-piece grips
begin()
for s in (-1, 1):
    shell(.784*s, -.239, 0, .522, 1.114, .469, .26, teal, .283*s)
    shell(.581*s, .457, -.051, .527, .185, .359, .073, mint)
shell(0, .114, 0, 2.048, .866, .48, .409, ink)
cross(-.618, .152, .246, .191, mint)
keys(.618, .152, .243)
for s in (-1, 1):
    thumb(s*.253, -.187, .224)
shell(0, .276, .25, .482, .197, .063, .062, teal)
end()

# c7   Arcade stick with a raised shaft, ball top and six arcade buttons
begin()
shell(0, 0, 0, 2.447, .531, 1.58, .161, ink)
shell(0, .087, 0, 2.471, .142, 1.609, .068, poppy)
shell(.361, -.12, .8, 1.033, .085, .042, .036, teal)
pose((0, .278, 0), -pi/2)
shell(0, 0, 0, 2.302, 1.444, .089, .185, red)
key(-.622, 0, .04, .326, ink)
key(-.622, 0, .357, .071, snow, .691)
for j in range(2):
    for i in range(3):
        key(.114+.346*i, .205-.418*j+.055*i, .109, .147, yellow if j else mint, .142)
knob(-.622, 0, .804, .269, yellow)
end()

# c8   Cabinet with lit marquee, screen, two speakers and coin slot
begin()
shell(0, -.197, 0, 1.559, 2.345, 1.194, .113, ink)
shell(0, .997, .12, 1.69, .48, 1.416, .115, red)
for s in (-1, 1):
    shell(s*.793, -.092, 0, .128, 2.399, 1.232, .053, teal)
    speakers(.531*s, 1.012, .838, color=oat)
display(0, .287, .621, 1.12, .73, 1)
shell(0, -.336, .726, 1.717, .244, .633, .097, yellow)
shell(0, -.881, .628, .468, .573, .108, .079, denim)
shell(0, -.806, .701, .281, .084, .047, .029, night)
for i in range(3):
    shell(-.173+.173*i, .988, .84, .123, .26, .067, .045, snow, -.396)
    key(.176+.212*i, -.345, 1.047, .077, red if i else teal)
key(-.452, -.345, 1.043, .111, ink)
end()

# c9   Wide landscape handheld with removable grips
begin()
shell(0, 0, 0, 1.955, 1.135, .26, .09, night)
display(0, 0, .141, 1.617, .883)
for s in (-1, 1):
    shell(s*1.182, 0, .014, .521, 1.14, .36, .218, red if s>0 else aqua)
    thumb(s*1.182, -s*.218, .191, .119)
    shell(s*.939, 0, .171, .038, 1.074, .033, .014, ink)
cross(-1.183, -.19, .189, .146)
keys(1.188, .18, .188, .112)
end()

# c10   Folding dual-screen console
begin()
for sign in (-1, 1):
    pose(angle=.567 if sign<0 else -.131)
    shell(0, sign*.513, 0, 1.673, .996, .169, .105, 'ffbaac')
    display(0, sign*.513, .109, .849 if sign<0 else 1.238, .634, 2 if sign<0 else 0)
pose(angle=.567)
cross(-.65, -.481, .097, .125)
keys(.65, -.481, .097, .09)
pose()
shell(0, 0, .012, 1.647, .135, .215, .068, red)
end()

# c11   White wireless gamepad
begin()
for s in (-1, 1):
    shell(.779*s, -.212, 0, .608, 1.185, .456, .304, snow, .378*s)
    shell(.677*s, .466, -.034, .408, .173, .272, .061, night)
shell(0, .087, 0, 2.017, .898, .491, .418, snow)
thumb(-.645, .168, .254, .17)
thumb(.28, -.159, .254)
cross(-.26, -.159, .254, .148)
keys(.622, .166, .251)
key(0, .296, .26, .1, ink)
key(0, .296, .322, .062, aqua)
end()

# c12   Three-prong controller with center lever
begin()
for s in (-1, 0, 1):
    shell(s*.692, -.316, 0, .448, 1.015, .402, .22, iris, s*.142)
shell(0, .052, 0, 2.161, .731, .414, .36, lilac)
cross(-.671, .073, .224, .164)
keys(.669, .073, .224, .156)
thumb(0, -.115, .218, .192)
key(0, .249, .221, .092, red)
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
