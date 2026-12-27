"""Portfolio stills. Run in Blender 5.1 from the portfolio root, e.g.
blender -b --factory-startup --disable-autoexec -t 12 -P design/edition/portfolio-scenes.py -- test otr hro stone castle
Use 'final' in place of 'test' for print-sized PNGs. STONE_BLEND points to the original tile-finishes scene.
No scripts, external paths or animation data from linked scenes are executed.
"""
from pathlib import Path
import math,sys,os,random,json
from math import sin,cos,pi,sqrt,tau,radians as deg
import bpy
from mathutils import Vector, Matrix, Euler
args=sys.argv[sys.argv.index('--')+1:]
final=args[0]=='final'
root=Path.cwd()
assets=root/'uploads'/'portfolio-2026'
dest=(root/'uploads'/'edition' if final else root/'artifacts'/'edition'/'renders')
dest.mkdir(exist_ok=True,parents=True)
def rgb(code):
 h=code.strip('#')
 return tuple((v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4) for v in (int(h[i:i+2],16)/255 for i in [0,2,4]))
def paint(color,metal=0.,rough=.42,coat=0.,noise=0,emit=0):
 m=bpy.data.materials.new(str(color))
 m.use_nodes=True
 sh=m.node_tree.nodes.get('Principled BSDF')
 sh.inputs['Base Color'].default_value=(*rgb(color),1)
 sh.inputs['Metallic'].default_value=metal
 sh.inputs['Roughness'].default_value=rough
 sh.inputs['Coat Weight'].default_value=coat
 sh.inputs['Coat Roughness'].default_value=.15
 if emit:
  sh.inputs['Emission Color'].default_value=(*rgb(color),1)
  sh.inputs['Emission Strength'].default_value=emit
 if noise:grain(m,sh,noise)
 return m
def grain(m,sh,scale=80,strength=.22,distance=.025):
 n=m.node_tree.nodes
 link=m.node_tree.links.new
 coords=n.new('ShaderNodeTexCoord')
 tex=n.new('ShaderNodeTexNoise')
 tex.inputs['Scale'].default_value=scale
 tex.inputs['Detail'].default_value=5
 tex.inputs['Roughness'].default_value=.66
 bump=n.new('ShaderNodeBump')
 bump.inputs['Strength'].default_value=strength
 bump.inputs['Distance'].default_value=distance
 link(coords.outputs['Object'],tex.inputs['Vector']);link(tex.outputs[0],bump.inputs['Height'])
 link(bump.outputs['Normal'],sh.inputs['Normal'])
 return tex
def photo(path,illum=.22,rough=.52):
 m=paint('eeeeee',0,rough)
 sh=m.node_tree.nodes.get('Principled BSDF')
 node=m.node_tree.nodes.new('ShaderNodeTexImage')
 node.image=bpy.data.images.load(str(path.resolve()),check_existing=True)
 m.node_tree.links.new(node.outputs['Color'],sh.inputs['Base Color'])
 if illum:
  m.node_tree.links.new(node.outputs['Color'],sh.inputs['Emission Color'])
  sh.inputs['Emission Strength'].default_value=illum
 return m
def place(o,mat=None,rot=None,parent=None):
 if mat:o.data.materials.append(mat)
 if rot:o.rotation_euler=rot
 if parent:o.parent=parent
 return o
def empty(pos=(0,0,0),rot=(0,0,0)):
 o=bpy.data.objects.new('Assembly',None);bpy.context.scene.collection.objects.link(o)
 o.location=pos;o.rotation_euler=rot;return o
def bevel(o,b=.02,segments=5):
 if b:
  be=o.modifiers.new('Rim','BEVEL');be.width=b;be.segments=segments;be.harden_normals=True
  we=o.modifiers.new('Plane normals','WEIGHTED_NORMAL');we.keep_sharp=True
 return o
def cube(pos,size,mat,b=.02,rot=None,parent=None):
 bpy.ops.mesh.primitive_cube_add(size=1,location=pos)
 o=bpy.context.object;o.scale=size
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 return place(bevel(o,b),mat,rot,parent)
def cylinder(pos,r,h,mat,b=.01,rot=None,parent=None,v=128):
 bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,vertices=v,location=pos)
 o=bpy.context.object
 for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
 return place(bevel(o,b),mat,rot,parent)
def ball(pos,scale,mat,parent=None,rot=None):
 bpy.ops.mesh.primitive_uv_sphere_add(radius=1,segments=80,ring_count=40,location=pos)
 o=bpy.context.object;o.scale=scale
 for p in o.data.polygons:p.use_smooth=True
 return place(o,mat,rot,parent)
def rim(pos,r,b,mat,parent=None,rot=None):
 bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=b,major_segments=150,minor_segments=18,location=pos)
 o=bpy.context.object
 for p in o.data.polygons:p.use_smooth=True
 return place(o,mat,rot,parent)
def path_curve(points,pos,mat,b=.01,deep=0,loop=True,parent=None,rot=None,flat=True):
 cv=bpy.data.curves.new('Profile','CURVE');cv.dimensions='2D' if flat else '3D'
 cv.resolution_u=18;cv.bevel_depth=b;cv.bevel_resolution=4;cv.extrude=deep/2
 if flat:cv.fill_mode='BOTH'
 if isinstance(points[0][0],(float,int)):points=[points]
 for arr in points:
  sp=cv.splines.new('POLY');sp.points.add(len(arr)-1)
  for point,p in zip(sp.points,arr):point.co=(*p,0,1) if len(p)==2 else (*p,1)
  sp.use_cyclic_u=loop
 o=bpy.data.objects.new('Profile',cv);bpy.context.scene.collection.objects.link(o)
 o.location=pos;return place(o,mat,rot,parent)
def line(pts,mat,b,parent=None,loop=False):
 return path_curve(pts,(0,0,0),mat,b,loop=loop,parent=parent,flat=False)
def ellipse(a,b=None,ctr=(0,0),n=160,start=0,end=tau,power=1):
 t=1 if abs(end-start)>6.28 else 0
 def s(v):return math.copysign(abs(v)**power,v)
 return [(ctr[0]+a*s(cos(x)),ctr[1]+(b or a)*s(sin(x)))for x in [start+(end-start)*i/n for i in range(n+1-t)]]
def ring(pos,outer,inner,mat,h=.09,b=.01,parent=None,rot=None):
 return path_curve([ellipse(outer),ellipse(inner)[::-1]],pos,mat,b,h,True,parent,rot)
def plane(pos,w,h,mat,rot=None,parent=None):
 bpy.ops.mesh.primitive_plane_add(size=1,location=pos)
 o=bpy.context.object;o.scale=(w,h,1)
 return place(o,mat,rot,parent)
def aim(o,to):o.rotation_euler=(Vector(to)-o.location).to_track_quat('-Z','Y').to_euler()
def lamp(pos,power,size,tint='ffffff',to=(0,0,0),height=0):
 bpy.ops.object.light_add(type='AREA',location=pos);o=bpy.context.object
 o.data.energy=power;o.data.color=rgb(tint);o.data.shape='RECTANGLE' if height else 'DISK'
 o.data.size=size
 if height:o.data.size_y=height
 aim(o,to);return o
def cam(pos,to=(0,0,0),width=7,roll=0,ortho=False,dof=0):
 bpy.ops.object.camera_add(location=pos)
 o=bpy.context.object;aim(o,to);o.rotation_euler.rotate_axis('Z',deg(roll))
 if ortho:o.data.type='ORTHO';o.data.ortho_scale=width
 else:o.data.lens=36*(Vector(pos)-Vector(to)).length/width
 if dof:
  o.data.dof.use_dof=True;o.data.dof.focus_distance=(Vector(pos)-Vector(to)).length;o.data.dof.aperture_fstop=dof
 bpy.context.scene.camera=o
 return o
def env(col='eeeeff',strength=.3,exp=0):
 scene=bpy.context.scene;w=bpy.data.worlds.new('Studio');w.use_nodes=True
 bg=w.node_tree.nodes.get('Background');bg.inputs[0].default_value=(*rgb(col),1);bg.inputs[1].default_value=strength;scene.world=w
 scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast';scene.view_settings.exposure=exp
def begin():
 bpy.ops.wm.read_factory_settings(use_empty=True)
 sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU'
 sc.cycles.samples=36 if final else 5
 sc.cycles.max_bounces=5;sc.cycles.diffuse_bounces=2;sc.cycles.glossy_bounces=3
 sc.cycles.use_denoising=True;sc.cycles.use_adaptive_sampling=True
 sc.cycles.adaptive_threshold=.026 if final else .08
 sc.cycles.sample_clamp_indirect=5
 sc.render.resolution_percentage=100;sc.render.resolution_x=2000 if final else 784;sc.render.resolution_y=1250 if final else 490
 sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGB'
 sc.render.film_transparent=False
 sc.render.use_compositing=False;sc.render.use_sequencer=False
 random.seed(233)
 return sc


def bez(a,b,c,d,n=36):
 return [tuple((1-t)**3*e+3*t*(1-t)**2*f+3*t*t*(1-t)*g+t**3*h for e,f,g,h in zip(a,b,c,d)) for t in (i/n for i in range(1,n+1))]
def otr():
 env('eaeafa',.6,-.1)
 red=paint('ed0369',.23,.20,.27)
 blue=paint('063983',.13,.25,.23)
 deep=paint('211b57',.6,.19)
 pearl=[paint(c,.16,.29,.12) for c in ('f7f6fc','dae2fc','c5d1f1','edd6ed','f8e6e1')]
 dark=paint('706097',.38,.26)
 pink=paint('ff3395',.25,.25)
 ice=paint('2164c2',.21,.23)
 cube((0,0,-.8),(56,48,.15),dark)
 # Small turning studio panels, with a colour wave moving in from either end.
 for j in range(-6,7):
  for i in range(-9,10):
   x,y=i*.862,j*.86
   v=(x+y*.6+3.1)
   z=-.21+.045*sin(v*1.77)
   a=.12+.09*sin(v*1.24)+.49*math.exp(-((abs(v-3)-4)**2))+.06*sin(y+v)
   col=random.choice(pearl[:3])
   if x<-.5:col=random.choice((pearl[0],pearl[0],pearl[3],pearl[4]))
   if abs(x+y*.43)>3.52 and random.random()<.54:col=ice if v>3 else pink
   cube((x,y,z),(.838,.837,.135),col,.043,(.045,a*(1 if v>3 else -1),0))
 ass=empty((0,0,.4))
 def glyph(points,mat):
  pts=[[((x-510)/160,(235-y)/160)for x,y in a]for a in points]
  path_curve(pts,(0,0,.04),mat,.021,.345,parent=ass)
  path_curve(pts,(0,0,-.14),deep,.019,.036,parent=ass)
 glyph([ellipse(166,164,(204,235)),ellipse(109,115,(204,235))[::-1]],red)
 glyph([[(416,75),(675,75),(675,126),(574,126),(574,394),(518,394),(518,126),(416,126)]],blue)
 ext=[(735,75),(864,75)]+bez((864,75),(942,75),(981,117),(981,182))+bez((981,182),(981,250),(932,292),(864,292))+[(791,292),(791,394),(735,394)]
 hole=[(791,126),(862,126)]+bez((862,126),(903,126),(925,147),(925,183))+bez((925,183),(925,219),(902,241),(862,241))+[(791,241)]
 glyph([ext,hole[::-1]],blue)
 lamp((-4,-3,7),610,5,'ffe5f1')
 lamp((4.8,4.6,4.3),430,3,'e0f2ff',height=2)
 lamp((-5,1.2,1.5),270,3,'ff136b',height=1.2)
 lamp((5.5,1,1.9),370,3,'37aeff',height=1.35)
 lamp((0,4,.65),140,5,'f4f3ff',height=.6)
 cam((1.1,-4.7,12.5),(0,0,.22),7.81,-2,dof=1.15)

def hro():
 env('87628f',.26,-.04)
 copper=[paint(c,.77,.24,.22,132) for c in ('f3bb83','bd7248','985841')]
 rose=paint('fa80aa',.32,.19,.52,0,.41)
 dark=paint('412234',.61,.21)
 chrome=paint('fab580',.82,.19)
 ground=paint('100919',.32,.49)
 pink=paint('ffafdf',.3,.28,.1,0,1.5)
 ass=empty((-.18,-.045,.65),(deg(19),deg(-30),deg(10)))
 R=1.52
 cylinder((0,0,-.14),R*.997,.32,dark,.065,parent=ass)
 rim((0,0,-.158),R*.997,.014,chrome,ass)
 for i in range(3):
  def radial(a,r=R):return (r*cos(deg(a)),r*sin(deg(a)))
  edge=[radial(x)for x in [90+120*n/84 for n in range(85)]]
  swoop=[(0,R)]+bez((0,R),(.18,R*.844),(.18,.95),(0,R*.46))
  def spin(p,t):return (p[0]*cos(t)-p[1]*sin(t),p[0]*sin(t)+p[1]*cos(t))
  pts=edge+[spin(p,tau/3)for p in swoop[1:]]+[radial(x,R*.46)for x in [210-120*n/72 for n in range(1,73)]]+swoop[::-1][1:-1]
  path_curve(pts,(0,0,.085),copper[i],.023,.22,parent=ass,rot=(0,0,i*tau/3))
 cylinder((0,0,.07),.709,.226,dark,.026,parent=ass)
 rim((0,0,.176),.592,.023,chrome,ass)
 rim((0,0,.19),.564,.011,pink,ass)
 ball((0,0,.162),(.568,.568,.211),rose,ass)
 # Two actual views of the browser and the original splash ribbon.
 plane((0,0,-1.47),23.4,7.8,photo(assets/'hro-ribbon.png',.76,.75))
 def screen(src,pos,rot,w):
  tex=photo(assets/src,.69,.27)
  sh=tex.node_tree.nodes.get('Principled BSDF')
  for link in list(sh.inputs['Base Color'].links):tex.node_tree.links.remove(link)
  sh.inputs['Base Color'].default_value=(.001,.001,.006,1)
  sh.inputs['Specular IOR Level'].default_value=.04
  img=next(n.image for n in tex.node_tree.nodes if n.type=='TEX_IMAGE')
  h=w*img.size[1]/img.size[0]
  pane=empty(pos,rot)
  cube((0,0,-.079),(w+.108,h+.11,.139),paint('514358',.7,.19),.062,parent=pane)
  cube((0,0,-.023),(w+.048,h+.048,.044),ground,.019,parent=pane)
  plane((0,0,.002),w,h,tex,parent=pane)
 screen('web-carousel.png',(-3.04,.04,-.48),(deg(4),deg(25),deg(12)),4.76)
 screen('web-overview.png',(2.92,.17,-.37),(deg(3),deg(-29),deg(2)),4.91)
 lamp((-3.5,-4,4.7),280,3.8,'ffe1dc',height=2)
 lamp((-1,3,5.5),440,5,'ffddcc',height=2)
 lamp((5.8,2,2),340,4,'b69bff',height=2.2)
 lamp((.46,4,0),380,5,'f97aff',to=(0,0,.5),height=1)
 lamp((-.6,-3.1,-.28),140,3,'8c58fa',to=(0,0,.5),height=.65)
 cam((0,-1.2,10.5),(-.08,0,.28),7.25,-11,dof=1.1)
def stone():
 env('e9e9df',.41,-.26)
 fn=os.environ.get('STONE_BLEND') or json.loads((root/'artifacts'/'largescenes.json').read_text('utf8'))['stone20']
 with bpy.data.libraries.load(str(fn),link=False)as (origin,targ):
  targ.objects=['Cube','Cube.002','Cube.003']
 tiles=targ.objects
 base=paint('527868',.01,.71,0,135)
 cube((0,0,-.34),(56,48,.6),base,.001)
 for i,o in enumerate(tiles[::-1]):
  bpy.context.scene.collection.objects.link(o)
  o.animation_data_clear();o.parent=None
  for c in list(o.constraints):o.constraints.remove(c)
  o.data=o.data.copy()
  center=sum((Vector(c) for c in o.bound_box),Vector())/8
  o.data.transform(Matrix.Translation(-center))
  o.delta_location=(0,0,0);o.delta_rotation_euler=(0,0,0)
  o.location=(-.061+.068*i,-.029+.034*i,.055+.257*i)
  o.rotation_euler=(0,0,deg(-8+13*i))
  o.scale=(.986,.986,.986)
 lamp((-2.25,1.5,3.35),416,.41,'fff3d4')
 lamp((1.4,-3,2.1),86,3.65,'e6efff')
 lamp((-2.1,-1.1,.4),36,1.1,'fffbec',height=.5)
 # Leaves above the set only block the sun, like the trees lining the path.
 for j in range(3):
  branch=empty((-1.37-.13*j,.9+.14*j,1.74+.04*j),(0,0,deg(j*58-37)))
  stem=line([(-1.4,0,0),(.1,0,0),(1.2,.17,0)],base,.013,branch)
  stem.visible_camera=False
  for k in range(12):
   leaf=ball((-.95+.2*k,(-1)**k*.185+.025*k,0),(.098,.29,.017),base,branch,(.34,0,(-1)**k*-.52))
   leaf.visible_camera=False
 cam((2.31,-4.2,3.54),(.046,-.06,.24),3.45,0,dof=2.5)


def castle():
 env('d0b38b',.135,-.42)
 brass=paint('cd8d47',.78,.31,.06,58)
 gold=paint('ffca75',.83,.21,.08,85)
 black=paint('241714',.44,.56,0,26)
 iron=paint('43322f',.68,.37,0,51)
 steel=paint('6a4833',.66,.35,0,38)
 bed=paint('28140c',.06,.56,.05,30)
 flame=paint('ffc978',.35,.44,.03,0,2.1)
 dust=paint('cb9958',.52,.41,.13,78)
 ivory=paint('ddc597',.02,.66,.01,86)
 red=paint('851719',.17,.54,.13,45)
 # Planks and folio leaves.
 for i in range(-5,6):
  plank=cube((i*1.6,0,-.214),(1.6,20,.33),bed,.035)
  for j in range(9):line([(i*1.6+random.uniform(-.72,.72),y,-.047) for y in [-7,6]],iron,.002)
 def sheet(pic,pos,w,turn):
  m=photo(assets/pic,0,.68)
  im=next(n for n in m.node_tree.nodes if n.type=='TEX_IMAGE')
  link=m.node_tree.links.new
  sh=m.node_tree.nodes.get('Principled BSDF')
  sh.inputs['Specular IOR Level'].default_value=.06
  tex=grain(m,sh,96,.27,.012)
  mix=m.node_tree.nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY'
  mix.inputs[0].default_value=1;mix.inputs[2].default_value=(*rgb('e9c88d'),1)
  paper=m.node_tree.nodes.new('ShaderNodeMixRGB')
  paper.inputs[1].default_value=(.89,.83,.72,1)
  link(im.outputs['Alpha'],paper.inputs[0]);link(im.outputs['Color'],paper.inputs[2])
  link(paper.outputs[0],mix.inputs[1]);link(mix.outputs[0],sh.inputs['Base Color'])
  h=w*im.image.size[1]/im.image.size[0]
  page=empty(pos,(0,0,deg(turn)))
  for k in range(4):cube((0,0,-.028+k*.007),(w+.14,h+.14,.0065),ivory,.003,(0,0,.01*k-.03),page)
  plane((0,0,0),w,h,m,parent=page)
  for br in [.0,.035]:
   x,y=w/2-.022-br,h/2-.022-br
   line([(x,y,.004),(-x,y,.004),(-x,-y,.004),(x,-y,.004)],steel,.006,page,True)
 sheet('castle-map.png',(-1.65,-.42,0),5.03,20)
 # Enameled discs, individual engraved ticks, and symbols matching the playable diagram.
 dial=empty((1.05,.14,.026),(0,0,deg(5)))
 for radius,z,h,metal in [(1.902,.108,.216,black),(1.89,.163,.136,brass),(1.812,.21,.14,steel),(1.771,.241,.13,black),(1.709,.255,.128,iron),(1.205,.327,.105,steel),(.691,.395,.15,black),(.525,.471,.1,brass),(.39,.505,.097,black)]:
  cylinder((0,0,z),radius,h,metal,.026,parent=dial,v=200)
 for radius,z,r,metal in [(1.85,.238,.027,gold),(1.769,.302,.034,brass),(1.705,.32,.017,gold),(1.63,.32,.009,dust),(1.28,.327,.012,gold),(1.225,.339,.034,brass),(1.17,.386,.011,gold),(.736,.395,.019,gold),(.66,.468,.025,brass),(.579,.478,.012,dust),(.473,.519,.019,gold),(.383,.552,.011,gold)]:
  rim((0,0,z),radius,r,metal,dial)
 for i in range(96):
  a=tau*i/96
  line([(r*cos(a),r*sin(a),.324)for r in [1.681,1.58 if i%12==6 else 1.641]],gold,.008,dial)
 for i in range(12):
  a=tau*i/12
  for r,z,r2,col in [(1.807,.258,.047,gold),(.606,.476,.027,brass)]:
   ball((r*cos(a),r*sin(a),z),(r2,r2,.027),col,dial)
 shapes=[[[(-.111,-.104),(0,.121),(.111,-.104),(-.111,-.104)],[(-.059,-.014),(.059,-.014)]],
  [[(0,.122),(.102,0),(0,-.122),(-.102,0),(0,.122)],[(-.092,0),(.092,0)]],
  [ellipse(.106,.111,(.015,0),n=49,start=1.19,end=5.1)+bez((.055,-.103),(-.045,-.049),(-.045,.049),(.054,.103))],
  [[(0,.121),(0,-.121)],[(-.105,.054),(.105,.054)],[(-.105,-.054),(.105,-.054)]],
  [ellipse(.122,.12,(0,-.047),n=30,start=0,end=pi),[(-.122,-.047),(.122,-.047)],[(0,-.047),(0,-.124)]],
  [[(0,.136),(0,-.126)],[(-.092,-.008),(0,-.126),(.092,-.008)],[(-.063,.059),(.063,.059)]],
  [[(.123*cos(a),.123*sin(a)),(-.123*cos(a),-.123*sin(a))]for a in [0,pi/2,pi/4,-pi/4]],
  [ellipse(.104,n=49),[(0,-.104),(0,-.204)]]]
 for i in range(8):
  a=tau*i/8
  for j,(r,z)in enumerate([(1.448,.335),(.956,.399)]):
   symbol=(i+j*3)%8
   traces=shapes[symbol]if j==0 or symbol!=7 else [[(0,.181),(0,-.123),(.113,-.123),(.113,-.064)],[(0,.013),(.084,.013)]]
   for trace in traces:
    line([(x*cos(a)-(y+r)*sin(a),x*sin(a)+(y+r)*cos(a),z)for x,y in trace],flame,.016,dial)
   ra=a+tau/16
   line([(r0*cos(ra),r0*sin(ra),z-.009)for r0 in [r-.198,r+.18]],brass,.009,dial)
 center=paint('0c0503',.12,.52)
 path_curve(ellipse(.128,.128,(0,.073),n=72,start=-1.05,end=4.19)+[(-.125,-.216),(.125,-.216)],(0,0,.559),gold,.004,.006,parent=dial)
 path_curve(ellipse(.116,.116,(0,.073),n=72,start=-1.05,end=4.19)+[(-.112,-.205),(.112,-.205)],(0,0,.57),center,.004,.004,parent=dial)
 # A warded key resting on the map.
 key=empty((-1.95,.41,.113),(0,0,deg(-30)))
 for y,r,t in [(.604,.394,.071),(.604,.31,.019),(.954,.161,.027)]:
  rim((0,y,0),r,t,gold,key)
 for k in [-1,1]:
  rim((k*.361,.604,0),.146,.041,brass,key)
  for n in range(7):
   a=pi*n/10+.56
   ball((k*.434*sin(a),.604+.434*cos(a),0),(.043,.043,.046),brass,key)
 for y,r,h,m in [(-.638,.077,1.747,gold),(.115,.161,.08,brass),(.049,.122,.084,gold),(-.172,.108,.236,brass),(-.864,.109,.063,brass),(-1.44,.103,.071,brass)]:
  cylinder((0,y,0),r,h,m,.019,rot=(pi/2,0,0),parent=key)
 for y in [.08,.015,-.072,-.237,-.297,-.934,-1.387]:rim((0,y,0),.105,.024,gold,key,(pi/2,0,0))
 path_curve([(.025,-.998),(.343,-.998),(.343,-1.084),(.272,-1.084),(.272,-1.164),(.373,-1.164),(.373,-1.318),(.184,-1.318),(.184,-1.229),(.123,-1.229),(.123,-1.318),(.025,-1.318)],(0,0,0),brass,.014,.078,parent=key)
 # Wax seal, paper corner and candle just outside the picture.
 seal=empty((-1.65,-1.45,.036),(0,0,deg(12)))
 pts=[(x*random.uniform(.977,1.023),y*random.uniform(.977,1.023))for x,y in ellipse(.317,.316,n=56)]
 path_curve(pts,(0,0,0),red,.024,.044,parent=seal)
 rim((0,0,.05),.25,.04,red,seal)
 rim((0,0,.055),.218,.014,red,seal)
 for r in [-.12,0,.12]:line([(r-.035,-.079,.057),(r-.046,.119-abs(r)*.39,.057),(r+.039,.119-abs(r)*.39,.057),(r+.033,-.079,.057)],red,.016,seal)
 line([(-.185,-.103,.055),(.185,-.103,.055)],red,.021,seal)
 lamp((-2.6,2.46,2.33),287,1.32,'ffd699')
 lamp((3.4,1.45,3.32),198,3.14,'a1bafc')
 lamp((3.2,-2.16,1.2),133,1.94,'ffb668',height=.6)
 lamp((-3.9,-1.1,1.12),93,.61,'ff9843',height=2.2)
 cam((1.21,-4.47,11),(0,0,.29),7.18,-10,dof=.84)

def mount(src,pos,w,rotation=(0,0,0),thick=.04,mat=None,emit=.31,border=.006):
 mat=mat or paint('e2e8ee',.15,.42)
 frame=empty(pos,tuple(deg(a) for a in rotation))
 m=photo(src,emit,.56)
 sh=m.node_tree.nodes.get('Principled BSDF')
 sh.inputs['Specular IOR Level'].default_value=.06
 im=next(n.image for n in m.node_tree.nodes if n.type=='TEX_IMAGE')
 h=w*im.size[1]/im.size[0]
 cube((0,0,-thick/2),(w+border,h+border,thick),mat,min(thick*.16,.01),parent=frame)
 plane((0,0,.001),w,h,m,parent=frame)
 return frame
def slides():
 env('f4f4f5',.47,-.41)
 bpy.context.scene.view_settings.view_transform='Standard'
 bpy.context.scene.view_settings.look='None'
 cube((0,0,-.7),(47,47,.7),paint('151929',.23,.54))
 alloy=paint('0b172b',.58,.22)
 base=root/'uploads'/'edition'
 names=[['railway','index','session'],['home','cosmos','chapter'],['profile','moscow','gothic']]
 for row in range(3):
  for col in range(3):
   name=names[row][col]
   file=base/('folio-'+name+'.png')
   if not file.exists():
    n={'railway':'22-4','index':'31-24','session':'169-1','home':'1012-1','cosmos':'170-1','chapter':'21-2','profile':'9-1','moscow':'17-1','gothic':'1006-6'}[name]
    file=root/'artifacts'/'edition'/'decks'/(n+'-1920.png')
   w=4.4
   x=(col-1)*4.56+[-1.21,0,1.34][row];y=(1-row)*2.65
   central=row==1 and col==1
   mount(file,(x,y,.54 if central else random.uniform(-.135,.19)),4.58 if central else w,(0,-4,0)if central else (0,0,0),.068,alloy,.44,.03)
 lamp((2,3.8,5.2),250,2.77,'f6fcff')
 lamp((-2.5,-4,4.7),152,3,'f3f5ff',height=2.2)
 cam((-1.15,-3.94,15),(0,0,.24),7.51,6,dof=1.28)
def dispatch():
 env('fff1e0',.41,-.35)
 bpy.context.scene.view_settings.view_transform='Standard'
 bpy.context.scene.view_settings.look='None'
 paper=paint('e1ded2',0,.66,0,96)
 base=paint('ee452f',.09,.53,0,85)
 cube((0,0,-.4),(35,35,.6),base,.001)
 def card(name,x,y,z,size,angle,lean=0):
  return mount(assets/(name+'.png'),(x,y,z),size,(0,lean,angle),.059,paper,.23,.04)
 card('feed-first-0',-3.17,1.65,.083,3.2,12)
 card('feed-science-0',2.94,1.39,.14,3.36,-6)
 card('feed-tools-0',2.69,-1.7,.26,3.25,8)
 card('portraits-station',-2.95,-1.37,.32,3.33,-12)
 card('feed-transport-0',.018,.059,.67,4.04,1.7,-3)
 lamp((-3.4,2.6,4.8),277,2.25,'ffeacf')
 lamp((3.5,-3.6,5.2),212,4,'e0edff',height=3.)
 cam((.2,-1.3,12.11),(0,0,.3),7.27,0,dof=1.53)


# Physical covers built from the drawings and print files used in the case studies.
def printStudio(base,color='ffffff',strength=.34,exp=-.37):
 env(color,strength,exp)
 bpy.context.scene.view_settings.view_transform='Standard'
 bpy.context.scene.view_settings.look='None'
 cube((0,0,-.25),(30,30,.4),base,.001)

def rounded(pos,w,h,d,r,mat,face=None,parent=None):
 # Radius is part of the footprint. The edge can be very thin.
 pts=[]
 for i,(x,y) in enumerate([(w*.5-r,h*.5-r),(-w*.5+r,h*.5-r),(-w*.5+r,-h*.5+r),(w*.5-r,-h*.5+r)]):
  pts += ellipse(r,r,(x,y),12,i*pi/2,(i+1)*pi/2)
 body=path_curve(pts,pos,mat,min(.006,d*.155),d,True,parent)
 if face:
  mesh=bpy.data.meshes.new('Paper')
  mesh.from_pydata([(x,y,0) for x,y in pts],[],[list(range(len(pts)))])
  uv=mesh.uv_layers.new()
  for i,l in enumerate(mesh.loops):
   a,b=pts[l.vertex_index]
   uv.data[i].uv=(a/w+.5,b/h+.5)
  mesh.update()
  im=bpy.data.objects.new('Print',mesh);bpy.context.scene.collection.objects.link(im)
  im.location=(pos[0],pos[1],pos[2]+d*.5+.0075)
  place(im,face,parent=parent)
 return body

def overlay(pos,w,h,texture,parent,emission=.22):
 m=photo(assets/texture,emission)
 sh=m.node_tree.nodes.get('Principled BSDF');img=next(n for n in m.node_tree.nodes if n.type=='TEX_IMAGE')
 m.node_tree.links.new(img.outputs['Alpha'],sh.inputs['Alpha'])
 sh.inputs['Specular IOR Level'].default_value=.06
 return plane(pos,w,h,m,parent=parent)

def suits():
 # Printed portraits with a thin metallic edge, on a wine-coloured cloth.
 cloth=paint('601c21',0,.86,0,124)
 sh=cloth.node_tree.nodes.get('Principled BSDF')
 sh.inputs['Sheen Weight'].default_value=.13
 sh.inputs['Sheen Tint'].default_value=(*rgb('8d3021'),1)
 printStudio(cloth,'ffe7c9',.48,-.4)
 gilt=paint('ecc581',.82,.3,.2,55)
 ink=paint('251a16',0,.63)
 embossed=paint('b87039',.74,.34)
 for r,b in [(3.01,.009),(3.1,.003),(3.13,.011)]:
  rim((0,-.24,-.045),r,b,embossed)
 for i in range(60):
  a=i*tau/60
  line([(cos(a)*r,-.24+sin(a)*r,-.041)for r in(2.91,2.96)],embossed,.006)
 def card(n,center,a,w=2.06,stack=0):
  p=empty(center,(0,0,deg(a)))
  m=photo(assets/('card-%d.png'%n),.21,.66)
  sh=m.node_tree.nodes.get('Principled BSDF')
  sh.inputs['Specular IOR Level'].default_value=.1
  if stack:
   rounded((0,0,-stack*.013-.023),w,w*1.5,stack*.026,.134,gilt,parent=p)
   for i in range(stack):
    rounded((0,0,-i*.026-.021),w+.004,w*1.5+.004,.004,.13,ink,parent=p)
  rounded((0,0,0),w,w*1.5,.034,.134,gilt,m,p)
 card(13,(-2.57,-.03,.095),21,1.96,4)
 card(8,(-1.28,-.04,.179),12,2.17)
 card(1,(-.08,.035,.43),-4,2.32)
 card(9,(1.38,.16,.298),-10,2.26)
 card(15,(2.48,-.16,.354),-24,2.16)
 lamp((-4.2,1.5,5.3),305,3.8,'ffefda')
 lamp((3,-4.5,4.2),242,1.5,'fffaec',height=5)
 cam((.46,-5.7,12.5),(0,0,.1),8.15,1,dof=1.5)

def winter():
 blue=paint('06274c',.06,.54,0,44)
 gilt=paint('ffc772',.79,.215,.3,55)
 iv=paint('faf0dc',0,.79,0,70)
 red=paint('ae2223',.1,.33,.2,79)
 printStudio(blue,'ffe4c5',.32,-.24)
 def string(pts):
  line(pts,gilt,.012)
  for i in range(0,len(pts),8):
   x,y,z=pts[i]
   ball((x,y,z+.03),(.05,.05,.05),gilt)
 def ornament(x,y,z,r):
  cylinder((x,y+r+.05,z),r*.15,.15,gilt,.012,rot=(pi/2,0,0),v=32)
  rim((x,y+r+.18,z),r*.11,.013,gilt)
  ball((x,y,z),(r,r,r),red)
  rim((x,y,z),r,.019,gilt,rot=(deg(76),deg(-25),deg(21)))
  for k in (-1,1):
   rim((x+.05*k,y+.077*k,z-.028*k),sqrt(r*r-.009),.007,gilt,rot=(deg(76),deg(-25),deg(21)))
 def star(x,y,z,r):
  pts=[(cos(i*pi/4)*s,sin(i*pi/4)*s)for i,s in enumerate([r,.23*r]*4)]
  path_curve(pts,(x,y,z),gilt,.009,.023)
 def printcard(n,x,y,z,w,a):
  p=empty((x,y,z),(0,0,deg(a)))
  m=photo(assets/('quiz-'+n+'.png'),.32,.72)
  m.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=.03
  h=w*1108/1368
  rounded((0,0,0),w,h,.052,.18,iv,m,p)
  rounded((0,0,-.017),w+.055,h+.055,.021,.19,gilt,parent=p)
 string([(-3.74+7.82*k/199,1.95-.68*math.cos(3.8*k/199+1.6),.05+.01*sin(k)) for k in range(200)])
 printcard('toy',2.24,.55,.09,3.6,-14)
 printcard('city',1.73,-1.62,.174,3.6,6)
 printcard('lighthouse',-.64,.13,.36,4.1,7)
 ornament(-2.84,-1.39,.443,.48)
 ornament(2.68,1.6,.45,.48)
 ornament(-3.36,.98,.3,.33)
 for x,y,r in [(-2.65,1.8,.22),(-2.93,1.54,.105),(-1.24,-1.82,.16),(-3.16,-.51,.19),(3.08,-.32,.19),(2.77,-.53,.1),(1.54,1.84,.16),(2.86,-1.28,.1)]:star(x,y,.4,r)
 lamp((-3.9,3.1,5.6),254,3.5,'ffe6c7')
 lamp((3.5,-4.5,5.8),235,2.1,'d3e6ff',height=4.)
 cam((.32,-3.9,13),(0,.03,.13),6.96,-1,dof=1.1)

def office():
 # A material sample board accompanying the interior design.
 board=paint('bcae97',.03,.88,0,93)
 printStudio(board,'fff0d6',.34,-.24)
 paper=paint('efe8d6',0,.74,0,73)
 paperInk=paint('363536',.1,.56)
 metal=paint('232328',.45,.34,.2,112)
 silver=paint('d5ceb9',.72,.31)
 oat=paint('c8ab84',.005,.63)
 graphite=paint('60615e',0,.95,0,91)
 china=paint('f6e8d1',.02,.41,.13,90)
 oakSh=oat.node_tree.nodes.get('Principled BSDF')
 tex=grain(oat,oakSh,4.4,.15,.051)
 tree=oat.node_tree;mapping=tree.nodes.new('ShaderNodeMapping')
 mapping.inputs['Scale'].default_value=(12,.5,1.3)
 tree.links.new(tree.nodes.get('Texture Coordinate').outputs['Object'],mapping.inputs['Vector'])
 tree.links.new(mapping.outputs[0],tex.inputs['Vector'])
 ramp=tree.nodes.new('ShaderNodeValToRGB')
 ramp.color_ramp.elements[0].color=(*rgb('a47c57'),1)
 ramp.color_ramp.elements[1].color=(*rgb('f6dcb4'),1)
 tree.links.new(tex.outputs['Fac'],ramp.inputs['Fac']);tree.links.new(ramp.outputs[0],oakSh.inputs[0])
 plan=empty((.83,-1.33,.047),(0,0,deg(-6)))
 cube((0,0,0),(6,2.6,.03),paper,.012,parent=plan)
 overlay((0,-.08,.02),5.66,1.92,'room-second-plan.png',plan)
 for i in range(3): line([(-2.8,-1.14+.047*i,.021),(-2.15+.18*i,-1.14+.047*i,.021)],paperInk,.009,plan)
 for mat,x,y,z,w,h,rot in [(oat,-2.62,-.13,.12,1.26,4.5,7),(graphite,-2.3,-1.64,.27,1.16,1.32,-7),(china,-2.64,.35,.29,1.1,1.31,7),(metal,-2.68,1.16,.41,1.26,1.07,8)]:
  cube((x,y,z),(w,h,.134),mat,.023,(0,0,deg(rot)))
 cover=empty((.68,.35,.434),(0,0,deg(4.5)))
 cube((0,0,0),(4.9,2.9,.054),paper,.012,parent=cover)
 m=photo(assets/'room-meeting-light.png',.27)
 plane((0,0,.032),4.72,2.655,m,parent=cover)
 pencil=empty((-1.87,-.25,.592),(0,0,deg(-3)))
 cylinder((0,0,0),.044,3.62,metal,.007,rot=(pi/2,0,0),parent=pencil,v=6)
 cylinder((0,1.76,0),.053,.2,silver,.002,rot=(pi/2,0,0),parent=pencil)
 bpy.ops.mesh.primitive_cone_add(vertices=12,radius1=.042,radius2=.006,depth=.17,location=(0,-1.895,0))
 place(bpy.context.object,silver,(pi/2,0,0),pencil)
 lamp((-4.5,4,6),324,2.7,'ffedd7')
 lamp((3.7,-3.1,4.8),114,3.1,'ebfaff',height=3.)
 cam((.92,-3.42,12),(0,-.025,.16),7.11,4,dof=1.45)


def stand():
 # Original layout A. Floor 15 by 4, rear service room, VR, two showcases and ten seats.
 env('d8eaff',.4,.08)
 lake=paint('bfd6e2',.07,.62,0,45)
 cream=paint('f9f8f2',.07,.38,.16,65)
 white=paint('ffffff',0,.35,.08)
 ruby=paint('d4161a',.19,.25,.5)
 oak=paint('ca3434',.16,.52)
 chrome=paint('c8cdd2',.72,.23)
 dark=paint('252a33',.43,.32,.27)
 chair=paint('32383f',.09,.49,.21)
 bulbs=paint('fffbf6',0,.31,0,0,4)
 grey=paint('adbac9',0,.45)
 cyan=paint('377481',.1,.42)
 sheet=paint('fff9ec',0,.89)
 glass=paint('d6eefc',.06,.073,.15)
 sh=glass.node_tree.nodes.get('Principled BSDF')
 sh.inputs['Alpha'].default_value=.21
 sh.inputs['Transmission Weight'].default_value=.46
 sh.inputs['IOR'].default_value=1.38
 def box(x,y,z,w,d,h,mat,bevel=.012):
  return cube((x,y,z),(w,d,h),mat,bevel)
 def lit(x,y,z,l):
  box(x,y,z,l,.065,.044,bulbs,.006)
  lamp((x,y-.1,z),11,l,'fff6ee',(x,y-1.6,z-1.8),.05)
 box(0,0,-.58,120,120,.5,lake)
 box(0,0,-.178,15.28,4.35,.245,white,.049)
 box(0,0,-.03,15.,4,.06,cream,.014)
 box(0,1.94,1.51,15,.12,3,cream)
 box(-6.07,.91,1.5,2.83,2.2,3.,cream)
 box(-6.07,-.225,1.72,2.46,.08,1.51,dark)
 lit(-6.07,-.25,2.813,2.6)
 for i,x in enumerate([-3.03,-.39]):
  box(x,1.83,1.6,2.405,.08,1.74,dark)
  lit(x,1.8,2.81,2.26)
  if i==0:plane((x,1.784,1.65),2.34,1.052,photo(assets/'campus-town.webp',.32),(pi/2,0,0))
  else:
   box(x,1.78,1.6,2.33,.012,1.675,white,.005)
   badge=empty((x,1.755,1.6),(pi/2,0,0))
   overlay((0,0,.005),1.85,1.2,'expo-emblem.png',badge,.29)
 for x,w in [(-6.58,1.82)]:
  box(x,-1.7,.45,w,.58,.9,white,.042)
  box(x,-1.69,.955,w+.1,.64,.15,cream,.032)
  box(-7.23,-1.17,.48,.52,1.39,.96,white,.024)
  box(-7.475,-1.26,.432,.051,1.32,.68,ruby)
  box(x-.106,-2.015,.48,w-.3,.041,.65,ruby)
  for j in range(3):
   box(x-.48+j*.39,-1.7,1.045,.22,.33,.041,dark if j==0 else grey)
  box(x-.34,-1.45,1.24,.46,.05,.33,dark,.02);box(x-.34,-1.45,1.1,.05,.04,.22,chrome)
 for h,r,m in [(.05,.46,bulbs),(.33,.45,grey),(.61,.42,white),(.7,.39,grey)]:
  cylinder((-2.64,-.42,h),r,.54 if h==.33 else .09,m,.025)
 cylinder((-4.44,1.32,.26),.23,.52,cream)
 leaf=paint('2a7f51',.025,.58)
 for i in range(18):
  a=i*2.39
  l=.28+random.random()*.11
  v=Vector((cos(a)*l,sin(a)*l,random.uniform(.26,.65)))
  ball(Vector((-4.44,1.32,.43))+v*.5,(.077,.059,v.length*.58),leaf,rot=v.to_track_quat('Z','Y').to_euler())
 for x in [-.75,.65]:
  box(x,-.37,.078,.69,1.52,.146,dark)
  box(x,-.37,.99,.687,1.51,1.74,glass)
  for corner in (-.315,.315):
   for j in (-.71,.71):box(x+corner,-.37+j,.99,.017,.017,1.74,chrome,.005)
  for z in (.81,1.855):
   box(x,-.37,z,.69,1.52,.025,glass,.007)
   box(x,-1.135,z,.7,.024,.024,chrome,.007)
 for x in [1.32,1.86]:
  box(x,1.38,.865,.029,.035,1.73,chrome)
  for k in range(4):cube((x,1.247,.37+.374*k),(.38,.21,.23),white,.012,(-.27,0,0))
 def seat(x,y,z,a=0):
  p=empty((x,y,z),(0,0,a))
  cube((0,0,.447),(.52,.5,.136),chair,.058,parent=p)
  cube((0,.24,.708),(.52,.108,.54),chair,.05,parent=p)
  cylinder((0,0,.19),.035,.388,chrome,parent=p,v=24)
  for i in range(2):cube((0,0,.045),(.5,.055,.05),chrome,.01,(0,0,pi/2*i),p)
 # Lounge and private room. Ten seats flank an oval table.
 cylinder((2.535,-.46,.757),.527,.055,white,.024)
 cylinder((2.535,-.46,.36),.047,.72,chrome)
 cylinder((2.535,-.46,.03),.36,.055,chrome)
 for i in range(5):
  ang=i*tau/5
  seat(2.535-.73*sin(ang),-.46+.73*cos(ang),.01,ang)
 box(5.585,0,.124,3.83,4,.248,ruby)
 box(5.585,0,.275,3.79,3.95,.05,cream)
 box(5.585,0,2.94,3.84,4.06,.26,ruby,.035)
 box(5.585,0,2.782,3.72,3.92,.045,white)
 box(5.585,1.827,1.62,3.8,.11,2.53,ruby)
 box(5.585,1.73,1.61,1.88,.087,1.15,dark)
 box(7.46,0,1.54,.06,4,2.54,glass)
 box(5.585,-1.968,1.54,3.82,.034,2.54,glass)
 box(3.71,.41,1.54,.05,2.92,2.54,glass)
 for x in [3.7,5.585,7.47]:box(x,-1.99,1.535,.053,.051,2.56,white)
 for y in [-.94,.28,1.91]:box(3.69,y,1.535,.057,.057,2.52,white)
 box(5.585,-1.979,1.542,3.84,.045,.04,cream)
 box(3.662,.46,1.542,.034,2.84,.04,cream)
 lit(5.585,-2.04,2.97,3.14)
 box(3.644,.2,2.962,.045,3.3,.048,bulbs)
 rounded((5.585,-.075,1.063),1.16,2.57,.097,.475,white)
 for y in [-.72,.72]:cylinder((5.585,y,.653),.106,.738,chrome)
 for y in [-1.005,-.405,.195,.795]:
  seat(4.81,y,.297,pi/2)
  seat(6.36,y,.297,-pi/2)
 seat(5.585,1.359,.297)
 seat(5.585,-1.546,.297,pi)
 # Measurement marks in the plinth.
 for i in range(31):
  x=-7.5+.5*i
  box(x,-2.48,-.314,.017,.2 if not i%10 else .09,.015,cyan,.001)
 box(0,-2.49,-.315,15.04,.015,.011,cyan,.001)
 for i in [-1,1]:
  for j in range(2):box(i*7.9,-2.32,-.32,[.52,.027][j],[.027,.52][j],.012,white,.002)
 lamp((-8,-6,12),2160,6,'fff5eb')
 lamp((6,7,9),2157,4.5,'ffded0')
 lamp((-5,0,8),490,3.4,'ffffff')
 cam((-15.4,-23.9,14.4),(.05,0,1.23),17.1,1.8,True)


def campus():
 # A scale train passes an autumn display, in the same colours as the navigation on screen.
 warm=paint('e3c28b',.06,.7,0,66)
 cream=paint('fff9ef',.02,.52)
 steel=paint('cad3d9',.73,.27,.15,18)
 glass=paint('1e2935',.25,.25,.34)
 silver=paint('d3d9de',.45,.31)
 clear=paint('fcfcfa',.14,.28,.32)
 red=paint('df1114',.16,.22,.33)
 black=paint('101414',.05,.26)
 charcoal=paint('414047',.1,.41,.13)
 sand=paint('93634b',.2,.41,0,45)
 white=paint('fff9e0',.2,.3,.2,0,2.1)
 printStudio(warm,'fffafa',.39,-.63)
 bpy.context.object.scale=(4,4,1)
 tray=empty((-.04,.24,2.13),(deg(86),0,deg(-4)))
 rounded((0,0,-.013),5.5,3.187,.122,.125,steel,parent=tray)
 rounded((0,0,.053),5.488,3.171,.026,.117,black,parent=tray)
 im=photo(assets/'campus-overview.png',1.45)
 sh=im.node_tree.nodes.get('Principled BSDF')
 im.node_tree.links.remove(sh.inputs['Base Color'].links[0]);sh.inputs['Base Color'].default_value=(.01,.01,.01,1)
 sh.inputs['Specular IOR Level'].default_value=.06
 rounded((0,.0,.068),5.35,3.009,.008,.066,glass,im,tray)
 cube((0,.34,.47),(.714,.27,1.04),steel,.056)
 rounded((0,.18,-.004),1.53,.825,.075,.132,steel)
 def train_car(x,front=False):
  p=empty((x,-.83,0))
  def rect(x,y,z,w,d,h,mat,r=.016):
   return cube((x,y,z),(w,d,h),mat,r,parent=p)
  rect(0,0,.153,1.204,.23,.123,charcoal,.032)
  for n in [-.48,-.335,.33,.495]:
   for y in [-.084,.084]:
    cylinder((n,y,.088),.064,.04,charcoal,.005,(pi/2,0,0),p,36)
    cylinder((n,y*1.22,.088),.029,.007,steel,.003,(pi/2,0,0),p,36)
  rect(0,0,.276,1.296,.317,.3,clear,.078)
  rect(0,0,.207,1.276,.32,.022,red,.01)
  rect(.605,0,.264,.14,.322,.314,red,.05)
  rect(.662,0,.268,.096,.274,.25,glass,.037)
  rect(.592,-.162,.289,.067,.012,.19,red,.005)
  rect(.594,-.17,.325,.043,.005,.054,glass,.0024)
  for j in range(10):
   rect(-.484+.103*j,-.153,.304,.091,.022,.09,glass,.011)
  rect(.08,0,.418,.88,.19,.037,silver,.017)
  if not front:
   rect(-.575,0,.264,.16,.322,.314,red,.045)
   return
  rect(-.564,0,.262,.186,.335,.329,red,.047)
  profile=[(-1.04,.103),(-.98,.211),(-.824,.35),(-.705,.422),(-.566,.418),(-.566,.113)]
  path_curve(profile,(0,0,.0),red,.024,.259,True,p,(pi/2,0,0))
  cube((-.877,0,.314),(.289,.246,.06),glass,.031,(0,-.707,0),p)
  cube((-.883,0,.35),(.23,.18,.04),paint('aacbda',.37,.11,.41),.018,(0,-.707,0),p)
  rect(-.942,-.083,.172,.12,.064,.034,white,.014)
  rect(-.942,.083,.172,.12,.064,.034,white,.014)
  rect(-.659,-.151,.298,.137,.026,.081,glass,.012)
  rect(-.769,-.146,.212,.356,.023,.035,clear,.012)
 for i in range(-39,40):
  cube((.144*i,-.83,-.031),(.064,.41,.03),sand,.004)
 for y in [-.918,-.743]:
  cube((0,y,.003),(11,.026,.041),steel,.005)
 for j in range(5):train_car(-1.17+j*1.36,j==0)
 # Small groves echo the model, with amber crowns and a few scattered leaves.
 colours=[paint(c,.03,.62,.06,110) for c in ('db6514','b24812','f69b0d','ef7828','ffbd2b')]
 bark=paint('90382a',.08,.61)
 def crown(pos,r,m):
  bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=r,location=pos)
  o=bpy.context.object;o.scale=(.81,.73,1.03)
  place(o,m,(random.random(),0,random.random()*6))
 for i,(x,y,z) in enumerate([(2.98,-.19,1.10),(3.36,.63,1.62),(-2.87,.21,.74),(-3.26,.66,1.33),(-3.25,-.34,.51)]):
  cylinder((x,y,z*.4-.05),z*.021,z*.8,bark,.003,v=12)
  for j in range(12):
   a=tau*j/12
   h=z*random.uniform(.32,.54)
   v=Vector((cos(a)*z*.116,sin(a)*z*.116,.238*z))
   line([Vector((x,y,h)),Vector((x,y,h))+v],bark,.008)
   crown(Vector((x,y,h))+v,random.uniform(.093,.15)*z,random.choice(colours))
  crown((x,y,.807*z),.199*z,colours[i])
 for i in range(142):
  x=random.choice([-1,1])*random.uniform(1.25,4.23)
  y=random.uniform(-1.96,.21)
  if abs(y+.83)<.23:continue
  cube((x,y,-.041),(.063,.036,.008),random.choice(colours),.002,(0,deg(8),random.random()*6))
 lamp((-4.4,-5.8,7.8),875,3.2,'fff0d3')
 lamp((3.3,1.8,6.2),800,2.4,'ffddaf')
 lamp((-2.2,-4.5,2),80,2.4,'fbfaff',(0,0,1.15),1.6)
 cam((-2.4,-12.1,4.38),(0,0,1.79),8.09,0,True)

for name in args[1:]:
 scene=begin();globals()[name]()
 scene.render.filepath=str(dest/(name+'-atelier.png'))
 bpy.ops.render.render(write_still=True)
