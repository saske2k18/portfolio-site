"""Architectural cutaway of the actual four-room level.
blender -b --factory-startup --disable-autoexec -t 8 -P design/edition/castle-plan.py -- input.blend output.png [final]
Only the world-space placement of the mesh objects is used. New materials and studio lighting.
"""
import bpy
import bmesh
import math
import re
import sys
from pathlib import Path
from mathutils import Vector

source, dest, *args = sys.argv[sys.argv.index('--')+1:]
final = 'final' in args
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
with bpy.data.libraries.load(source, link=False) as (src, dst):
    dst.objects = src.objects[:]
for ob in dst.objects:
    if ob is not None:
        sc.collection.objects.link(ob)
bpy.context.view_layer.update()
def name_excluded(name):
    return name in {'Bench.001', 'Big Old Gates.002'}

objects = []
for ob in bpy.data.objects:
    if ob.type != 'MESH' or ob.hide_render:
        continue
    matrix = ob.matrix_world.copy()
    box = [matrix @ Vector(corner) for corner in ob.bound_box]
    center = sum(box, Vector())/8
    if not (8 < center.x < 32 and 0 < center.y < 11 and -.1 < center.z < 3.25):
        continue
    if re.search('Wik0|wdg_|wall candelabra|flame|fire sprite', ob.name, re.I):
        continue
    if name_excluded(ob.name):
        continue
    if ob.dimensions.length < .1 and len(ob.data.vertices) > 4000:
        continue
    objects.append((ob.name, ob.data, matrix, [m.name if m else '' for m in ob.data.materials]))
for ob in list(bpy.data.objects):
    bpy.data.objects.remove(ob, do_unlink=True)
print('Mesh count', len(objects), flush=True)

def color(code):
    return tuple((v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4) for v in (int(code[i:i+2],16)/255 for i in [0,2,4]))

def material(code, metal=0, rough=.61):
    mat = bpy.data.materials.new(code)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*color(code), 1)
    shader.inputs['Roughness'].default_value = rough
    shader.inputs['Metallic'].default_value = metal
    return mat

stone = material('c6ab7e')
tile = material('906440')
paper = material('f4dfb7')
linen = material('dbc297')
wood = material('63341f')
carved = material('69321a')
metal = material('d3a65c', .59, .31)
steel = material('68534a', .36, .51)
red = material('87251a')
silk = material('a04327')
base = material('1a110e',0,.85)
brass = material('e3ac56',.61,.39)
def surface(obj, mat):
    x = (obj + ' ' + mat).lower()
    if 'rock_tile' in mat: return tile
    if 'gothic bricks' in x: return stone
    if 'book_encyclopedia' in x: return red if 'cover' in mat else linen
    if 'book case' in x or 'old gates' in x or 'table' in x: return carved
    if re.search('candlestick|candle stick|coin|gold|candle holder|firewoodholder|sword|key|inkstand|clock|chest_handle', x): return metal
    if re.search('crossbow|halberd|armored|eisen|steel|iron|metal|armor|knif|fork|blade', x): return steel
    if 'rug' in x or 'curtain' in x or 'blanket' in x: return red
    if 'fireplace' in x or 'horse_statue' in x or 'marble' in x: return stone
    if re.search('matt?ress|sheet|livro|pillow|paper|candle|quill', x): return paper
    if re.search('fabric|fabirc|leather', x): return silk
    if 'wheel' in x: return brass
    if 'window' in x: return brass
    return wood

walls = {'Cylinder.011','Cube.001','Cube.002'}
done = set()
for name, mesh, matrix, slots in objects:
    ob = bpy.data.objects.new(name, mesh)
    sc.collection.objects.link(ob)
    ob.matrix_world = matrix
    if mesh.name in done:
        continue
    done.add(mesh.name)
    if not slots:
        mesh.materials.append(surface(name, ''))
    for i, original in enumerate(slots):
        mesh.materials[i] = surface(name, original)
    if name in walls:
        mesh.transform(matrix)
        ob.matrix_world.identity()
        bm = bmesh.new()
        bm.from_mesh(mesh)
        plane = (0,0,2.52)
        bmesh.ops.bisect_plane(bm, geom=[*bm.verts,*bm.edges,*bm.faces], dist=1e-5,
                               plane_co=plane, plane_no=(0,0,1), clear_outer=True)
        bm.to_mesh(mesh)
        bm.free()
        solid = ob.modifiers.new('Plaster', 'SOLIDIFY')
        solid.thickness = .156
        solid.offset = 0
        edge = ob.modifiers.new('Model edges', 'BEVEL')
        edge.width = .016
        edge.segments = 2
        print('Wall', name, slots, flush=True)

def slab(position, span, mat):
    bpy.ops.mesh.primitive_cube_add(size=1, location=position)
    piece = bpy.context.object
    piece.dimensions = span
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    piece.data.materials.append(mat)
    bevel=piece.modifiers.new('Chamfer','BEVEL')
    bevel.width=.025
    bevel.segments=3

slab((20,5,-.35),(160,160,.5),base)
def aim(ob,at):
    ob.rotation_euler=(Vector(at)-ob.location).to_track_quat('-Z','Y').to_euler()
def light(pos, target, energy, radius, col):
    lamp = bpy.data.lights.new('Softbox','AREA')
    lamp.energy = energy
    lamp.color = color(col)
    lamp.shape = 'DISK'
    lamp.size = radius
    ob=bpy.data.objects.new(lamp.name,lamp)
    sc.collection.objects.link(ob)
    ob.location=pos
    aim(ob,target)
light((10,12,12),(17,6,0),3150,5,'ffd59a')
light((27,-6,9),(24,5,0),1750,10,'fffbfa')
light((21,4,21),(20,6,0),1680,7,'fffcfa')
light((27,13,6),(26,4,0),950,5,'ffd4a2')
# Amber bounce from the wheels of the hanging candle lamps.
for x, y, watts in [(11.24,5.69,35),(14.6,5.69,35),(19.2,7.85,43),(23.43,4.7,30),
                    (25.78,4.7,30),(29.07,3.55,45),(29.65,2.38,14)]:
    candle = bpy.data.lights.new('Wax', 'POINT')
    candle.energy = watts
    candle.color = color('ffb458')
    candle.shadow_soft_size = .41
    ob = bpy.data.objects.new('Candlelight',candle)
    sc.collection.objects.link(ob)
    ob.location=(x,y,1.9 if watts>15 else 1.28)
world = bpy.data.worlds.new('Studio')
sc.world = world
world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value=(*color('ffe3b5'),1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value=.22
camera=bpy.data.cameras.new('Level')
cam=bpy.data.objects.new('Camera',camera)
sc.collection.objects.link(cam)
sc.camera=cam
camera.type='ORTHO'
camera.ortho_scale=23.55
cam.location=(19.72,-9,36)
aim(cam,(19.87,5.25,.84))
sc.render.engine='CYCLES'
sc.cycles.device='CPU'
sc.cycles.samples=32 if final else 6
sc.cycles.use_denoising=True
sc.cycles.max_bounces=4
sc.cycles.diffuse_bounces=2
sc.cycles.use_adaptive_sampling=True
sc.cycles.adaptive_threshold=.027
sc.render.resolution_percentage=100
sc.render.resolution_x=2400 if final else 1056
sc.render.resolution_y=sc.render.resolution_x//2
sc.render.image_settings.file_format='PNG'
sc.render.image_settings.color_mode='RGB'
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.render.filepath=str(Path(dest).resolve())
bpy.ops.render.render(write_still=True)
