"""Shared finishing passes for the portfolio miniatures. Blender 5.3."""
from math import cos, sin, pi, sqrt
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree


def contact_shade(root):
    """Bake local occlusion into the pigments, independent of camera and lighting."""
    meshes = [o.data for o in root.children]
    vertices, faces = [], []
    for mesh in meshes:
        offset = len(vertices)
        vertices.extend(v.co for v in mesh.vertices)
        faces.extend(tuple(i + offset for i in f.vertices) for f in mesh.polygons)
    tree = BVHTree.FromPolygons(vertices, faces)
    n = 24
    rays = []
    for i in range(n):
        u = (i + .5) / n
        a = i * pi * (3 - sqrt(5))
        rays.append(Vector((sqrt(u)*cos(a), sqrt(u)*sin(a), sqrt(1-u))))
    for mesh in meshes:
        for vert, pigment in zip(mesh.vertices, mesh.color_attributes.active_color.data):
            normal = vert.normal
            if normal.length < .1:
                continue
            q = normal.to_track_quat('Z', 'Y')
            origin = vert.co + normal * .002
            occlusion = 0.
            for ray in rays:
                distance = tree.ray_cast(origin, q @ ray, .22)[3]
                if distance is not None:
                    occlusion += 1 - distance / .22
            light = max(.44, 1 - .81 * occlusion / n)
            pigment.color = tuple(c * light for c in pigment.color[:3]) + (1,)


def preview(models, cols, file):
    """Light the exported materials, including vertex paint and metallic surfaces."""
    scene = bpy.context.scene
    rows = (len(models) + cols - 1) // cols
    for i, model in enumerate(models):
        model.location = ((i%cols - (cols-1)*.5)*2.37, 0, ((rows-1)*.5 - i//cols)*2.37)
        model.rotation_euler = (.14, 0, -.21)
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 8
    scene.cycles.use_denoising = True
    scene.world = bpy.data.worlds.new('Navy')
    scene.world.use_nodes = True
    scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.042,.064,.115,1)
    for pos, col, power, size in [((-4,-5,6),(1,.88,.73),940,4),
                                   ((4,-4,2),(.56,.76,1),460,3),
                                   ((2,3,4),(.77,.87,1),1250,3),
                                   ((0,-5,-4),(.87,.8,.9),220,4)]:
        lamp=bpy.data.lights.new('Studio','AREA')
        lamp.energy=power
        lamp.color=col
        lamp.size=size
        obj=bpy.data.objects.new('Light',lamp)
        scene.collection.objects.link(obj)
        obj.location=pos
        obj.rotation_euler=(-obj.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.object.camera_add(location=(0, -14, 0))
    camera = bpy.context.object
    camera.data.type = 'ORTHO'
    camera.data.ortho_scale = cols * 2.37
    scene.camera = camera
    camera.rotation_euler = (pi/2, 0, 0)
    scene.render.resolution_x = cols * 320
    scene.render.resolution_y = rows * 320
    scene.render.filepath = file
    bpy.ops.render.render(write_still=True)
