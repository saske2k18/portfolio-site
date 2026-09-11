import bpy, math, os
from mathutils import Vector
OUT=os.path.join(os.path.dirname(__file__),'exports')
os.makedirs(OUT,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def mat(name,color,metal=0,rough=.4):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough;return m
metal=mat('Brushed titanium',(.24,.26,.27),.92,.27)
rim=mat('Polished edge',(.6,.63,.63),1,.19)
black=mat('Graphite ceramic',(.012,.016,.017),.25,.26)
rubber=mat('Charcoal silicone',(.024,.031,.030),0,.7)
glass=mat('Screen',(.1,.1,.1),0,.4)
def finish(o,name,material,bevel=0):
 o.name=name;o.data.materials.append(material)
 if bevel:
  mod=o.modifiers.new('Machined rounded edges','BEVEL');mod.width=bevel;mod.segments=5;bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=mod.name)
 for p in o.data.polygons:p.use_smooth=True
 mod=o.modifiers.new('Weighted normals','WEIGHTED_NORMAL');bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=mod.name)
 return o
def box(name,loc,dims,material,bevel=.04):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.dimensions=dims;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return finish(o,name,material,bevel)
def cyl(name,loc,radius,depth,material,bevel=.02):
 bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=radius,depth=depth,location=loc);return finish(bpy.context.object,name,material,bevel)
def face(name,w,h,r,z):
 pts=[]
 for cx,cy,start in [(w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)]:
  for i in range(13):
   a=math.radians(start+i*90/12);pts.append((cx+r*math.cos(a),cy+r*math.sin(a),z))
 # Correct rounded-rectangle perimeter, starting at top right and traversing CCW.
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(pts,[],[list(range(len(pts)))]);mesh.update();o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);o.data.materials.append(glass)
 uv=mesh.uv_layers.new(name='ScreenUV')
 for poly in mesh.polygons:
  for li in poly.loop_indices:
   v=mesh.vertices[mesh.loops[li].vertex_index].co;uv.data[li].uv=((v.x+w/2)/w,(v.y+h/2)/h)
 return o
def export(name):
 bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,name+'.blend'))
 bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,name+'.glb'),export_format='GLB',export_apply=True)
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def rounded(name,w,h,r,z,depth,material):
 o=face(name,w,h,r,z);o.data.materials.clear();o.data.materials.append(material);bpy.context.view_layer.objects.active=o
 mod=o.modifiers.new('Solid volume','SOLIDIFY');mod.thickness=depth;mod.offset=0;bpy.ops.object.modifier_apply(modifier=mod.name)
 mod=o.modifiers.new('Edge chamfer','BEVEL');mod.width=.015;mod.segments=3;bpy.ops.object.modifier_apply(modifier=mod.name)
 for p in o.data.polygons:p.use_smooth=True
 mod=o.modifiers.new('Weighted normals','WEIGHTED_NORMAL');bpy.ops.object.modifier_apply(modifier=mod.name)
 return o
rounded('Phone titanium unibody',3.18,6.92,.36,0,.31,metal)
rounded('Rear ceramic panel',3.02,6.73,.3,-.16,.045,black)
rounded('Front glass edge',3.09,6.83,.33,.156,.042,black)
face('PhoneScreen',2.93,6.39,.22,.184)
box('Power key',(1.601,.67,0),(.055,.74,.13),rim,.025)
box('Volume key',(-1.601,.6,0),(.055,1.04,.12),rim,.024)
box('Mute key',(-1.601,1.5,0),(.055,.24,.1),metal,.024)
for side in [-1,1]:
 for y in [-2.5,2.5]:box('Antenna inlay',(side*1.59,y,0),(.018,.045,.26),rubber,.006)
box('Earpiece',(0,3.32,.18),(.44,.035,.018),rubber,.008)
for x in [-.55,-.4,-.25,.25,.4,.55]:
 o=cyl('Speaker grille',(x,-3.463,0),.035,.02,black,.003);o.rotation_euler.x=math.pi/2
export('phone-model')
cyl('Watch body',(0,0,0),1.73,.46,metal,.085)
cyl('Watch rear',(0,0,-.25),1.5,.1,black,.04)
cyl('Bezel',(0,0,.25),1.68,.13,black,.025)
bpy.ops.mesh.primitive_torus_add(major_radius=1.64,minor_radius=.025,major_segments=96,minor_segments=12,location=(0,0,.32));finish(bpy.context.object,'Polished bezel lip',rim)
screen=cyl('WatchScreen',(0,0,.337),1.54,.003,glass,0)
# Give the circular face exact planar UVs; side faces remain hidden by bezel.
uv=screen.data.uv_layers.active
for poly in screen.data.polygons:
 for li in poly.loop_indices:
  v=screen.data.vertices[screen.data.loops[li].vertex_index].co;uv.data[li].uv=(v.x/3.08+.5,v.y/3.08+.5)
for side in [-1,1]:
 for x in [-.58,.58]:box('Strap lug',(x,side*1.57,-.05),(.22,.58,.29),metal,.08)
# Closed solid band: a continuous elliptical loop, with the front bridge hidden by the case.
verts=[];faces=[];N=144;w=.67
for i in range(N):
 a=math.tau*i/N
 for x,offset in [(-w,-.08),(w,-.08),(w,.08),(-w,.08)]:
  verts.append((x,(2.15+offset)*math.sin(a),-1.65+(1.52+offset)*math.cos(a)))
for i in range(N):
 for j in range(4):faces.append((i*4+j,i*4+(j+1)%4,((i+1)%N)*4+(j+1)%4,((i+1)%N)*4+j))
mesh=bpy.data.meshes.new('Continuous closed band');mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new('Closed silicone loop',mesh);bpy.context.collection.objects.link(o);finish(o,o.name,rubber,.035)
for x in [-.53,.53]:
 curve=bpy.data.curves.new('Continuous moulding','CURVE');curve.dimensions='3D';curve.bevel_depth=.012;curve.bevel_resolution=3;s=curve.splines.new('POLY');s.points.add(N-1);s.use_cyclic_u=True
 for i,p in enumerate(s.points):
  a=math.tau*i/N;p.co=(x,2.235*math.sin(a),-1.65+1.605*math.cos(a),1)
 ob=bpy.data.objects.new('Loop edge moulding',curve);bpy.context.collection.objects.link(ob);ob.data.materials.append(black)
box('Brushed clasp',(0,0,-3.22),(1.25,.72,.08),metal,.035)
box('Clasp inset',(0,0,-3.267),(.9,.42,.018),black,.008)
for rad,z in [(1.70,.16),(1.67,.30)]:
 bpy.ops.mesh.primitive_torus_add(major_radius=rad,minor_radius=.018,major_segments=128,minor_segments=12,location=(0,0,z));finish(bpy.context.object,'Fine polished chamfer',rim)
crown=cyl('Digital crown',(1.83,.28,0),.19,.22,metal,.025);crown.rotation_euler.y=math.pi/2
for i in range(24):
 a=i*math.tau/24;box('Crown knurl',(1.85,.28+.18*math.cos(a),.18*math.sin(a)),(.17,.022,.022),rim,.008)
box('Watch side button',(1.70,-.52,0),(.15,.5,.16),metal,.055)
export('watch-model')
print('Exported two real device meshes.')
