"""La puerta por la que se llega a la sala: puerta.py <salida>. El vano queda transparente; detrás va el cuarto."""
import bpy, math, os, sys
from mathutils import Vector
sal = sys.argv[1]; prueba = len(sys.argv) > 2
def mat(n, col, rug, metal=0.0):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal; return m
def madera():
    m = mat('madera', (.2, .085, .035), .38); t = m.node_tree; b = next(x for x in t.nodes if x.type == 'BSDF_PRINCIPLED')
    n = t.nodes.new('ShaderNodeTexNoise'); g = t.nodes.new('ShaderNodeMapping'); c = t.nodes.new('ShaderNodeTexCoord'); r = t.nodes.new('ShaderNodeValToRGB')
    g.inputs['Scale'].default_value = (9, 9, .8); n.inputs['Scale'].default_value = 2.2; n.inputs['Detail'].default_value = 6
    r.color_ramp.elements[0].color = (.09, .035, .015, 1); r.color_ramp.elements[1].color = (.30, .13, .055, 1)
    t.links.new(c.outputs['Object'], g.inputs['Vector']); t.links.new(g.outputs[0], n.inputs['Vector']); t.links.new(n.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], b.inputs['Base Color']); return m
def arco(w, h, n=28):   # vano con medio punto rebajado
    r = w; c = math.sqrt(max(r * r - w * w / 4, 0)); a0 = math.asin(w / 2 / r); alto = h - (r - c)
    p = [(-w / 2, 0), (-w / 2, alto)]; p += [(r * math.sin(-a0 + 2 * a0 * k / n), alto - c + r * math.cos(-a0 + 2 * a0 * k / n)) for k in range(1, n)]; return p + [(w / 2, alto), (w / 2, 0)]
def plancha(fuera, hueco, grueso, y, m, bisel=0):
    cu = bpy.data.curves.new('p', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = grueso / 2; cu.bevel_depth = bisel; cu.bevel_resolution = 3
    for pts in (fuera, hueco):
        s = cu.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = True
        for q, (x, z) in zip(s.points, pts): q.co = (x, z, 0, 1)
    o = bpy.data.objects.new('p', cu); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (0, y, 0); cu.materials.append(m); bpy.context.scene.collection.objects.link(o); return o
def area(p, t, w, s, c):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = w; l.size = s; l.color = c; o = bpy.data.objects.new('a', l); o.location = p; o.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; bpy.context.scene.collection.objects.link(o)
for vert in (True, False):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; W, H = (2.1, 3.5) if vert else (3.6, 2.9)
    pared = mat('pared', (.050, .040, .036), .82); mad = madera(); laton = mat('laton', (.75, .5, .22), .28, 1)
    V = arco(W, H); F = arco(W + .5, H + .25); L = 9
    plancha([(-L, -1), (-L, L), (L, L), (L, -1)], [(x, z if z else -.02) for x, z in V], .5, 0, pared)
    plancha([(x, z if z else -.03) for x, z in F], [(x, z if z else -.04) for x, z in V], .16, -.28, mad, .025)
    plancha([(x * 1.012, z + (.02 if z > 0 else -.03)) for x, z in V], [(x * .995, z if z else -.04) for x, z in V], .62, -.02, laton)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -5, 0)); p = bpy.context.object; p.scale = (18, 10.5, 1); p.data.materials.append(mat('piso', (.06, .032, .02), .3))
    area((0, 2.2, H * .62), (0, -4, 0), 150, 1.6, (1, .80, .58)); area((-3.5, -4.5, 4), (0, 0, 2), 150, 2.4, (.72, .74, 1)); area((3.8, -4.5, 3.4), (0, 0, 1.6), 120, 2.4, (1, .78, .55))
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND').inputs[1].default_value = .06
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); s.collection.objects.link(o); s.camera = o; c.sensor_fit = 'HORIZONTAL'; c.sensor_width = 36; c.lens = 58 if vert else 28
    o.location = (0, -6.6, 1.75); o.rotation_euler = (Vector((0, 0, 1.72 if vert else 1.62)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    s.render.engine = 'CYCLES'; s.cycles.samples = 14 if prueba else 40; s.cycles.use_denoising = True; s.render.film_transparent = True; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    A = (360 if prueba else 720) if vert else (640 if prueba else 1280); s.render.resolution_x = A; s.render.resolution_y = round(A * (16 / 9 if vert else 9 / 16)); s.render.image_settings.color_mode = 'RGBA'
    s.render.filepath = os.path.join(sal, f'puerta{"-v" if vert else ""}.png'); bpy.ops.render.render(write_still=True)
