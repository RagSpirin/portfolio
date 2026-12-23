"""Rebuild the home diorama with Blender 5.3.

    blender -b --factory-startup --python src/land_build.py

The top of the clearing is z=0. The camera faces Blender's -Y side;
glTF exports +Z forward and +Y up. Three materials keep the draw cost low.
"""
from math import cos, sin, pi, tau
from pathlib import Path
from random import Random

import bpy

bpy.ops.wm.read_factory_settings(use_empty=True)
rng = Random(230)
scene = bpy.context.scene
destination = Path(__file__).resolve().parents[1] / 'char' / 'land.glb'


class Batch:
    def __init__(self):
        self.vertices, self.colors, self.faces, self.smooth = [], [], [], []

    def ring(self, coords, color):
        start = len(self.vertices)
        self.vertices.extend(coords)
        self.colors.extend([color] * len(coords))
        return list(range(start, start + len(coords)))

    def face(self, ids, smooth):
        self.faces.append(ids)
        self.smooth.append(smooth)

    def object(self, name, rough, metal=0, emission=None):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.vertices, [], self.faces)
        assert not mesh.validate(), name
        for poly, smooth in zip(mesh.polygons, self.smooth):
            poly.use_smooth = smooth
        col = mesh.color_attributes.new(name='Glaze', type='BYTE_COLOR', domain='POINT')
        for vertex, value in zip(col.data, self.colors):
            vertex.color_srgb = tuple(c / 255 for c in bytes.fromhex(value)) + (1,)
        mesh.update()
        obj = bpy.data.objects.new(name, mesh)
        scene.collection.objects.link(obj)
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get('Principled BSDF')
        bsdf.inputs['Base Color'].default_value = (1, 1, 1, 1)
        bsdf.inputs['Roughness'].default_value = rough
        bsdf.inputs['Metallic'].default_value = metal
        if emission:
            bsdf.inputs['Emission Color'].default_value = (*emission, 1)
            bsdf.inputs['Emission Strength'].default_value = .42
        mesh.materials.append(mat)
        print(name, len(mesh.vertices), 'vertices', len(mesh.polygons), 'faces')


earth, crystal, brass = Batch(), Batch(), Batch()


def loft(x, y, z, profile, n=12, *, sy=1, start=0, smooth=True, batch=earth,
         slope=0, scallop=0, sideways=False, star=False):
    """Lathe a stack of (height, radius, tint) rings. Positive z is up."""
    last = []
    angles = [start + tau * i / n for i in range(n)]
    for j, (height, radius, tint) in enumerate(profile):
        row = []
        for i, angle in enumerate(angles):
            r = radius * (.34 if star and i % 2 else 1)
            u = r * cos(angle) + slope * height
            v = r * sin(angle) * sy
            h = height + (scallop * r if j in (0, 1, 2) and i % 2 else 0)
            row.append((x + u, y - h, z + v) if sideways else (x + u, y + v, z + h))
        ring = batch.ring(row, tint)
        if last:
            for i in range(n):
                batch.face((last[i-1], last[i], ring[i], ring[i-1]), smooth)
        else:
            batch.face(ring[::-1], smooth)
        last = ring
    batch.face(ring, smooth)


def bud(x, y, z, r, color, sy=1, height=1, n=7):
    h = height * r
    loft(x, y, z, [(-.88*h, .4*r, color), (-.2*h, r, color),
                   (.55*h, .85*r, color), (.96*h, .32*r, color)], n, sy=sy)


# Indigo bedrock, bordered by individual overhanging basalt columns.
loft(0, 0, 0, [(-.86, .22, '372869'), (-.61, .79, '35305f'),
                (-.23, 1.18, '47416d'), (-.125, 1.15, '343550')], 20, sy=.85)
for i in range(13):
    a = -pi / 2 + tau * i / 13
    color = ('6554a2', '4b568f', '465593', '7964aa', '3b5779')[i % 5]
    length = rng.uniform(.43, .61)
    loft(.92*cos(a), .755*sin(a), 0, [
        (-length, .095, '333668'), (-length+.085, .228, '494589'),
        (-.266, .346, color), (-.15, .29, '2a3958')], 7,
        smooth=False, start=a, sy=.84, slope=.31*cos(a))

# A lagoon of gems under the island. Larger center, smaller outer facets.
for i in range(8):
    a = tau * i / 8
    length = (.51, .38, .56, .34, .47, .36, .46, .38)[i]
    tint = '69e5f3' if i % 2 else 'c1abff'
    loft(.49*cos(a), .41*sin(a), -.52, [
        (-length, .009, tint), (-length*.53, .185, '647adb'),
        (-.09, .18, '38458c'), (0, .056, '352874')], 6,
        batch=crystal, smooth=False, slope=-.35*cos(a), start=a)
loft(0, 0, 0, [(-1.225, .009, 'deffff'), (-.899, .284, '42eaf8'),
                (-.64, .31, '2759e3'), (-.52, .11, '4a379d')], 7,
     smooth=False, start=.42, batch=crystal)

# Rolling lawn, warm trim, and little trailing vines.
loft(0, 0, 0, [(-.24, 1.16, '8b5229'), (-.212, 1.21, 'ffbe47'),
                (-.182, 1.22, 'fff0a5'), (-.161, 1.2, 'c56d24')], 32,
     sy=.86, batch=brass)
loft(0, 0, 0, [(-.19, 1.18, '184957'), (-.15, 1.26, '198368'),
                (-.08, 1.296, '52c154'), (-.022, 1.237, 'a2e860'),
                (0, 1.16, '99dd5b'), (0, .89, '7bcf62'),
                (0, .56, '81d46d')], 36, sy=.86)
for i in range(23):
    a = tau * i / 23
    if abs(cos(a)) < .17:
        continue
    r = rng.uniform(.102, .167)
    bud(1.166*cos(a), 1.005*sin(a), -.068, r,
        ('5bcd65', '96e453', '46bf7c', '76da53')[i % 4], height=.74)
    if i % 4 == 1 and abs(cos(a+.061)) > .29:
        for j in range(3):
            b = a + j*.061
            bud(1.24*cos(b), 1.081*sin(b), -.14-j*.074, .072-j*.009,
                ('389d68', '51bf69', 'ace868')[j], height=1.38)

# The four-point badge echoes the pennant on both sides.
for x, y, h, side in [(0, -1.042, -.33, 1), (0, 1.042, -.33, -1)]:
    def plate(offset, r, tint, thickness=.04, star=False):
        loft(x, y-side*offset, h, [(-thickness, r*.88, tint), (0, r, tint),
                                    (thickness, r*.93, tint)], 8 if star else 18,
             batch=brass, sideways=True, star=star, smooth=not star)
    plate(0, .184, 'e69144', .056)
    plate(.025, .173, 'ffe686')
    plate(.045, .142, '162e5c')
    plate(.099, .129, 'ffe995', .019, True)

# Layered firs with scalloped boughs. Clear both front furniture footprints.
def fir(x, y, size):
    def part(profile, crown=False):
        loft(x, y, 0, [(h*size, r*size, c) for h, r, c in profile],
             14 if crown else 7, start=rng.random(), scallop=.148 if crown else 0)
    part([(-.018, .068, '5b332d'), (.3, .056, 'c4813f')])
    for i, colors in enumerate([('0f595b', '139168', '38c88c'),
                                ('117b6c', '20b885', '69da88'),
                                ('158d72', '4dd78c', 'beed84')]):
        z, r = .139+i*.226, .31-i*.055
        part([(z-.036, .62*r, colors[0]), (z, .96*r, colors[0]),
              (z+.039, r, colors[1]), (z+.132, .68*r, colors[1]),
              (z+.33, .22*r, colors[2]), (z+.4, .045*r, colors[2])], True)


fir(-.864, .34, 1.18)
fir(-1.092, .008, .66)
fir(.616, .705, .65)
fir(.965, .416, .58)
fir(-.37, .805, .49)

# Front path, mushroom caps and daisies. Keep the middle at the rig's origin.
for i, x in enumerate((-.055, .037, .204, .13)):
    loft(x, -.403-.164*i, 0, [(-.008, .133, 'c7784b'), (.018, .165, 'd98850'),
                               (.037, .145, 'ffdd99')], 9, sy=.45, start=.6*i)
for x, y, s in [(-1.15, -.25, .86), (-.986, -.61, .74), (.712, -.792, .95),
                (.85, -.73, .68), (-.7, .7, .89), (.27, .85, .84)]:
    loft(x, y, 0, [(0, .042*s, 'f9ca86'), (.125*s, .031*s, 'fff0c1')], 7)
    loft(x, y, .116*s, [(-.028*s, .072*s, 'ffd2ad'), (0, .107*s, 'd91c45'),
                         (.069*s, .082*s, 'ff5735'), (.098*s, .026*s, 'ffb04d')], 10)
    for j in range(3):
        a = tau*j/3-1.87
        bud(x+.068*s*cos(a), y+.068*s*sin(a), .184*s, .018*s, 'fff7e2', n=5)
for i in range(15):
    a = tau*i/15 + .12
    x, y = 1.137*cos(a), .968*sin(a)
    if abs(x)<.34 or (x<-.52 and -.71<y<0):
        continue
    for j in range(3):
        bud(x+j*.05, y, .041, .044, ('49b951', '91e433', '50c44f')[j], height=1.85, n=5)
    for j in range(5):
        b = tau*j/5
        bud(x+.039*cos(b), y, .133+.039*sin(b), .033, 'fffce8', n=5)
    bud(x, y-.024, .133, .034, 'ffb520', n=6)

# Folded red pennant with an enamel star and contrasting hem on both sides.
loft(.83, .366, 0, [(-.02, .022, '8e5145'), (1.29, .018, 'ffe58d')], 8, batch=brass)
bud(.83, .366, 1.321, .048, 'ffe388', height=1.23)
for side in [-1, 1]:
    prev = None
    for i in range(13):
        u = i / 12
        x, y = .843+.47*u, .366+.048*sin(tau*u)-side*.006
        z = 1.083+.03*cos(tau*u)-.038*u
        col = []
        for r, color in [(-1, 'ffab58'), (-.88, 'de2a47'), (.88, 'ff3842'), (1, 'ffd581')]:
            col += earth.ring([(x, y, z+r*.142)], color)
        if prev:
            for j in range(3):
                face = [prev[j], col[j], col[j+1], prev[j+1]]
                earth.face(face if side == 1 else face[::-1], True)
        prev = col
    # Conform the emblem to the banner's wave, even when seen edge-on.
    center = brass.ring([(1.078, .366-side*.011, 1.034)], 'fffed9')[0]
    tips = []
    for i in range(8):
        a = i*tau/8
        r = .086 if i % 2 == 0 else .034
        dx = r*cos(a)
        depth = .366-.048*sin(tau*dx/.47)-side*.011
        tips += brass.ring([(1.078+dx, depth, 1.034+r*sin(a))], 'fff9b5')
    for i in range(8):
        face = [center, tips[i-1], tips[i]]
        brass.face(face if side == 1 else face[::-1], True)

earth.object('Meadow', .78)
brass.object('Enamel', .36, .24)
crystal.object('Prisms', .24, .15, (.019, .105, .38))
bpy.ops.export_scene.gltf(filepath=str(destination), export_format='GLB',
                          export_vertex_color='ACTIVE', export_yup=True,
                          export_animations=False, export_texcoords=False)
print(destination, destination.stat().st_size, 'bytes')
