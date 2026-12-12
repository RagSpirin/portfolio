"""Blender 5.3 • wearable explorer collectibles, packed for independent cloning.

Run blender -b --factory-startup --python src/tokens_build.py
Add -- /path/to/preview.png for a contact sheet.
"""
from math import cos, sin, pi, tau
from pathlib import Path
import json
import struct
import sys
import bpy
from mathutils import Vector, Matrix

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
root = Path(__file__).resolve().parents[1]
ink, slate, night = '223359', '40547b', '142344'
teal, mint, sky = '1da99f', '67e8c5', '85e3ff'
cream, yellow, amber = 'fff2d3', 'ffce5b', 'df8d34'
red, rose, maroon = 'fd593f', 'ff9070', 'ac3541'
tan, brown, bark = 'd9874b', '884330', '622e2b'
silver, steel, white = 'c9e1eb', '799bc1', 'fffef8'
models = []
materials = {}


def material(kind):
    if kind in materials:
        return materials[kind]
    m = bpy.data.materials.new(kind)
    m.use_nodes = True
    node = m.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value = (1, 1, 1, 1)
    node.inputs['Metallic'].default_value = .47 if kind == 'Metal' else .04
    node.inputs['Roughness'].default_value = .32 if kind == 'Metal' else .54
    if kind == 'WarmLight':
        node.inputs['Emission Color'].default_value = (1, .49, .058, 1)
        node.inputs['Emission Strength'].default_value = .84
    materials[kind] = m
    return m


def begin(name):
    global batches, node, pivot
    node = bpy.data.objects.new(name, None)
    scene.collection.objects.link(node)
    models.append(node)
    batches, pivot = {}, Matrix.Identity(4)


def pose(offset=(0, 0, 0), z=0, x=0, y=0):
    global pivot
    pivot = Matrix.Translation(offset)
    for axis, a in [('Z', z), ('X', x), ('Y', y)]:
        pivot = pivot @ Matrix.Rotation(a, 4, axis)


def end():
    coords = [v for verts, _, _, _ in batches.values() for v in verts]
    low, high = (Vector(fn(row) for row in zip(*coords)) for fn in (min, max))
    center = (low + high) / 2
    scale = 2 / max(high - low)
    for kind, (verts, cols, faces, smooth) in batches.items():
        mesh = bpy.data.meshes.new(node.name+'_'+kind)
        mesh.from_pydata([(v.x, -v.z, v.y) for v in
                          ((p-center)*scale for p in verts)], [], faces)
        assert not mesh.validate()
        for poly, s in zip(mesh.polygons, smooth):
            poly.use_smooth = s
        tint = mesh.color_attributes.new(name='Glaze', type='BYTE_COLOR', domain='POINT')
        for vc, c in zip(tint.data, cols):
            vc.color_srgb = tuple(channel/255 for channel in bytes.fromhex(c))+(1,)
        mesh.update()
        mesh.materials.append(material(kind))
        obj = bpy.data.objects.new(mesh.name, mesh)
        scene.collection.objects.link(obj)
        obj.parent = node


def loft(p, rows, outline, kind='Satin', rotation=None, smooth=True):
    """Closed contours, in front view counterclockwise, back to front."""
    verts, cols, faces, shading = batches.setdefault(kind, ([], [], [], []))
    xf = pivot @ Matrix.Translation(p)
    if rotation is not None:
        xf = xf @ rotation
    n = len(outline)
    for j, (depth, s, color) in enumerate(rows):
        i = len(verts)
        verts.extend(xf @ Vector((x*s, y*s, depth)) for x, y in outline)
        cols.extend([color]*n)
        if j:
            for k in range(n):
                a, b = i+(k-1)%n, i+k
                faces.append((a-n, b-n, b, a))
                shading.append(smooth)
        else:
            faces.append(list(range(i, i+n))[::-1])
            shading.append(False)
    faces.append(list(range(i, i+n)))
    shading.append(False)


def ring(r, n):
    return [(r*cos(i*tau/n), r*sin(i*tau/n)) for i in range(n)]


def roundbox(w, h, r):
    r = min(r, w*.495, h*.495)
    return [(sx*(w*.5-r)+r*cos((i+k/4)*pi/2),
             sy*(h*.5-r)+r*sin((i+k/4)*pi/2))
            for i, (sx, sy) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)])
            for k in range(5)]


def slab(p, w, h, d, r, c, angle=0, kind='Satin'):
    t = d/2
    loft(p, [(-t, .91, c), (-.56*t, 1, c), (.56*t, 1, c), (t, .91, c)],
         roundbox(w, h, r), kind, Matrix.Rotation(angle, 4, 'Z'))


def disc(p, r, d, c, kind='Satin', n=16):
    loft(p, [(-d*.5, .94, c), (-d*.25, 1, c), (d*.23, 1, c), (d*.5, .86, c)],
         ring(r, n), kind)


def ball(p, r, c, kind='Satin', n=10):
    loft(p, [(r*sin(a), cos(a), c) for a in (-1.31, -.75, 0, .75, 1.31)],
         ring(r, n), kind)


def rod(a, b, r, c, r2=None, kind='Satin', n=10):
    axis = Vector(b)-Vector(a)
    rot = Vector((0, 0, 1)).rotation_difference(axis.normalized()).to_matrix().to_4x4()
    s = r2 if r2 is not None else r
    d = axis.length
    loft(a, [(0, r*.91, c), (min(.02, d*.2), r, c),
             (d-min(.02, d*.2), s, c), (d, s*.91, c)], ring(1, n), kind, rot)


def star(p, r, c=cream):
    pts = [(cos(i*pi/4)*r*(.35 if i%2 else 1),
            sin(i*pi/4)*r*(.35 if i%2 else 1)) for i in range(8)]
    loft(p, [(-.024, .92, c), (0, 1, c), (.03, .8, c)], pts, smooth=False)


def badge(x, y, z, r):
    disc((x, y, z), r, .094, yellow, 'Metal', 22)
    disc((x, y, z+.045), .85*r, .065, night, n=20)
    star((x, y, z+.091), .78*r)


def handle(x, y, z, r, width, col):
    pts = [(x+r*cos(i*pi/12), y+r*sin(i*pi/12), z) for i in range(13)]
    for a, b in zip(pts, pts[1:]):
        rod(a, b, width, col, n=7)


# 01  Brass trail lamp with four posts and a separately emissive lens.
begin('lantern')
handle(0, .683, 0, .32, .057, amber)
rod((0, -.84, 0), (0, -.63, 0), .65, ink, .57, n=16)
rod((0, -.69, 0), (0, -.59, 0), .574, yellow, .54, 'Metal', 16)
rod((0, -.6, 0), (0, .43, 0), .465, 'ffe379', .395, 'WarmLight', 20)
for x in [-1, 1]:
    for z in [-1, 1]:
        rod((x*.392, -.59, z*.324), (x*.345, .44, z*.284), .054, amber, kind='Metal')
        ball((x*.392, -.554, z*.324), .077, yellow, 'Metal')
rod((0, .352, 0), (0, .448, 0), .644, yellow, .65, 'Metal', 16)
rod((0, .432, 0), (0, .685, 0), .633, teal, .253, n=16)
rod((0, .657, 0), (0, .78, 0), .264, ink, .188, n=14)
badge(0, -.093, .459, .184)
end()

# 02  A two-tone cooperative controller with a small heart in the center.
begin('pad')
for side, color in [(-1, teal), (1, red)]:
    slab((side*.664, -.196, -.044), .53, .982, .491, .26, color, side*.232)
    slab((side*.563, .399, -.08), .412, .199, .325, .069, ink)
slab((0, .045, 0), 1.778, .835, .495, .405, cream)
for side in (-1, 1):
    disc((side*.552, .082, .24), .27, .099, ink)
    disc((side*.237, -.224, .217), .123, .13, slate)
    disc((side*.237, -.224, .295), .091, .087, night)
for angle in [0, pi/2]:
    slab((-.552, .082, .326), .38, .125, .11, .037, sky, angle)
for i, color in enumerate([red, yellow, mint, '9a8bff']):
    disc((.552+.135*cos(pi*i/2), .082+.135*sin(pi*i/2), .32), .079, .111, color)
heart = [(0, -.115), (.121, .02), (.097, .092), (.05, .104), (0, .064),
         (-.05, .104), (-.097, .092), (-.121, .02)]
loft((0, .17, .254), [(0, 1, red), (.047, .9, red)], heart)
end()

# 03  Confirmed feedback. Offset underline and a new-notification pearl.
begin('bubble')
pose(z=.115)
slab((0, .05, 0), 1.85, 1.372, .47, .459, teal)
slab((0, .087, .109), 1.782, 1.235, .334, .427, mint)
loft((-.37, -.47, 0), [(-.157, .88, teal), (.02, 1, teal), (.156, .81, mint)],
     [(-.265, -.49), (.33, .025), (-.175, .2)])
slab((-.21, -.047, .307), .66, .222, .158, .108, night, -.77)
slab((.183, .105, .304), 1.022, .222, .158, .108, night, .85)
disc((.707, .593, .161), .302, .18, cream)
disc((.707, .593, .266), .247, .169, red)
star((.707, .593, .368), .167)
end()

# 04  Wind-blown team standard in enamel and gold.
def flag_point(t, v):
    return (-.55+1.433*t-.226*max(0, 6*t-5)*(1-abs(v)),
            .342+.068*cos(t*tau)+.444*v, .136*sin(t*tau))


begin('flag')
pose(z=.133)
rod((-.596, -.945, 0), (-.596, .881, 0), .058, yellow, kind='Metal')
rod((-.596, -.925, 0), (-.596, -.46, 0), .087, ink)
ball((-.596, .928, 0), .117, yellow)
rod((-.596, -.53, 0), (-.596, -.45, 0), .098, amber)
for i in range(18):
    for j, color in enumerate([yellow, red, yellow]):
        a, b = (-1, -.865, .865, 1)[j:j+2]
        p = [flag_point(t, v) for t, v in [(i/18, a), ((i+1)/18, a),
                                           ((i+1)/18, b), (i/18, b)]]
        verts, colors, faces, shaded = batches['Satin']
        idx = len(verts)
        for dz in (-.042, .042):
            verts.extend(pivot @ Vector((x, y, z+dz)) for x, y, z in p)
            colors.extend([color]*4)
        for row in [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (2, 3, 7, 6), (1, 2, 6, 5)]:
            faces.append(tuple(idx+k for k in row))
            shaded.append(False)
pose((-.04, .306, .141), .133, 0, .254)
star((0, 0, .026), .306)
end()

# 05  Sky glass, beveled facets and three spectral rays.
begin('prism')
triangle = [(-.67, -.56), (.67, -.56), (0, .665)]
loft((-.165, .018, 0), [(-.37, .94, '5b4fd8'), (-.27, 1, '9182ff'),
                           (.255, 1, '85caff'), (.349, .89, 'effeff'),
                           (.371, .755, '5cdde7')], triangle, smooth=False)
loft((-.202, .034, .391), [(0, .649, '68e4fa'), (.107, .334, '6b88fc'),
                           (.195, .065, 'eeffff')], triangle, smooth=False)
star((-.208, -.051, .602), .135)
slab((-.849, -.103, -.064), .65, .112, .102, .055, cream, .14)
for j, color in enumerate(['ff7e5a', 'ffd054', '26ebbd']):
    slab((.589, .3-.282*j, -.066), .999, .152, .132, .074, color, .421-.381*j)
end()

# 06  Canvas pack with shoulder straps, buckles and an enamel clasp.
begin('pack')
handle(0, .696, -.07, .259, .077, tan)
for side in (-1, 1):
    slab((side*.39, .006, -.341), .244, 1.606, .277, .112, brown, side*.14)
    slab((side*.661, -.277, 0), .353, .761, .442, .155, teal)
    slab((side*.696, -.053, 0), .329, .211, .462, .069, mint)
slab((0, 0, 0), 1.329, 1.696, .811, .321, ink)
slab((0, .054, .094), 1.301, 1.536, .738, .319, teal)
slab((0, -.403, .474), 1.066, .632, .327, .161, tan)
slab((0, -.292, .637), .811, .067, .037, .028, brown)
slab((.261, -.346, .682), .108, .204, .076, .037, yellow, -.237)
slab((0, .457, .416), 1.332, .644, .27, .234, mint)
for side in (-1, 1):
    slab((side*.409, .368, .558), .169, .779, .098, .071, brown)
    slab((side*.409, .19, .619), .215, .179, .081, .043, yellow)
badge(0, .337, .596, .258)
end()

# 07  Pocket QA book and pencil match the explorer's satchel.
begin('scroll')
pose(z=.112)
slab((-.093, 0, -.201), 1.43, 1.751, .101, .095, brown)
slab((-.082, 0, 0), 1.35, 1.665, .388, .08, cream)
slab((-.093, 0, .208), 1.43, 1.751, .117, .105, tan)
slab((-.693, 0, .013), .251, 1.777, .566, .1, brown)
for y in (-.629, .629):
    slab((-.692, y, .01), .274, .094, .588, .04, amber)
slab((.229, -.886, .026), .135, .309, .066, .021, teal)
badge(.006, .031, .271, .467)
rod((.653, -.663, .33), (.653, .842, .33), .083, yellow, n=7)
rod((.653, -.653, .33), (.653, -.848, .33), .082, cream, .023, n=7)
rod((.653, -.812, .33), (.653, -.913, .33), .036, ink, .005)
rod((.653, .749, .33), (.653, .844, .33), .089, silver)
rod((.653, .838, .33), (.653, .992, .33), .082, red)
slab((.626, .015, .435), .252, .282, .068, .042, brown)
end()

# 08  Mortarboard with a gold tassel and a red-ribbon diploma.
begin('cap')
pose((0, .215, 0), -.108, .409)
rod((0, -.458, 0), (0, -.039, 0), .489, ink, .601, n=22)
rod((0, -.488, 0), (0, -.403, 0), .504, teal, .529, n=22)
pose((0, .215, 0), -.108, .409+pi/2)
slab((0, 0, 0), 1.623, 1.623, .154, .068, slate, pi/4)
slab((0, 0, -.064), 1.611, 1.611, .086, .068, ink, pi/4)
pose((0, .215, 0), -.108, .409)
ball((0, .12, 0), .096, yellow)
rod((0, .14, 0), (.868, .136, .32), .037, yellow)
rod((.868, .136, .32), (.896, -.342, .412), .037, amber)
ball((.896, -.342, .412), .078, yellow)
rod((.896, -.363, .412), (.918, -.692, .457), .059, yellow, .124)
pose((-.106, -.527, .628), .169, 0, -.171)
rod((-.666, 0, 0), (.666, 0, 0), .178, cream, n=16)
rod((-.132, 0, 0), (.107, 0, 0), .204, red, n=16)
disc((-.011, -.03, .182), .14, .093, maroon)
disc((-.011, -.03, .233), .092, .076, yellow)
end()

# 09  Twin service tags. No personal identifying information.
begin('tags')
for side in (-1, 1):
    pose((side*.323, -.149, side*.115), side*.379)
    slab((0, 0, 0), .809, 1.405, .145, .208, ink)
    slab((0, 0, .069), .762, 1.368, .106, .197, silver, kind='Metal')
    slab((0, 0, .135), .657, 1.244, .039, .144, steel, kind='Metal')
    disc((0, .474, .167), .089, .035, ink)
    if side == 1:
        badge(0, .066, .172, .264)
    else:
        for i in range(3):
            slab((0, .202-.163*i, .176), .466, .064, .04, .026, ink)
    for i in range(2):
        slab((0, -.328-.134*i, .177), .42-i*.089, .064, .034, .03, ink)
    for i in range(12):
        t = i/11
        ball((side*(-.047+.088*t), .481+t*.651, .167-.219*t), .049, silver, 'Metal', 7)
        ball((side*(.016+.202*t), .471+t*.607, -.084), .049, steel, 'Metal', 7)
    for i in range(1, 5):
        t = i/5
        ball((side*(.041+.177*t), 1.132+.063*sin(pi*t)-.054*t, -.052-.032*t),
             .049, silver, 'Metal', 7)
end()

out = root/'items'/'tokens.glb'
bpy.ops.export_scene.gltf(filepath=str(out), export_format='GLB', export_vertex_color='ACTIVE',
                          export_animations=False, export_texcoords=False, export_yup=True)
# Blender exports scene roots alphabetically. Keep them in portfolio reading
# order without touching geometry, buffer offsets or child node references.
data = bytearray(out.read_bytes())
size = struct.unpack_from('<I', data, 12)[0]
doc = json.loads(data[20:20+size])
roots = doc['scenes'][doc['scene']]['nodes']
order = [o.name for o in models]
roots.sort(key=lambda i: order.index(doc['nodes'][i]['name']))
payload = json.dumps(doc, separators=(',', ':')).encode()
payload += b' ' * (-len(payload) % 4)
data[20:20+size] = payload
struct.pack_into('<II', data, 8, len(data), len(payload))
out.write_bytes(data)
print(out.name, out.stat().st_size)

if '--' in sys.argv:
    for i, model in enumerate(models):
        model.location = ((i%3-1)*2.5, 0, (1-i//3)*2.5)
        model.rotation_euler = (.14, 0, -.18)
    scene.render.engine = 'BLENDER_WORKBENCH'
    scene.render.resolution_x = scene.render.resolution_y = 960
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
    camera.data.ortho_scale = 7.43
    scene.camera = camera
    camera.rotation_euler = (pi/2, 0, 0)
    scene.render.filepath = str(Path(sys.argv[-1]).resolve())
    bpy.ops.render.render(write_still=True)
