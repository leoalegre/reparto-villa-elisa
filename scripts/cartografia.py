"""Genera la cartografía local a partir del KML municipal, Georef y OSM."""
import json, sys
from pathlib import Path
from xml.etree import ElementTree
import osmium, shapefile
from shapely.geometry import Polygon,Point,shape,LineString,box
from shapely.ops import linemerge,nearest_points

def points(coords):
    return [[round(a,7),round(b,7)] for a,b in coords]

kml,georef,pbf,recorte,dest=sys.argv[1:]
lineas=ElementTree.parse(kml).findall('.//{*}LineString/{*}coordinates')
assert len(lineas)==2
# El final de la primera línea se repite al comienzo de la segunda.
p=Polygon([tuple(map(float,i.split(',')[:2])) for l in lineas for i in l.text.split()])
zona=p.buffer(0)
assert zona.geom_type=='Polygon' and abs(zona.area-p.area)<1e-10
assert zona.contains(Point(-58.4023201,-32.1631903))
calles=[]
for sr in shapefile.Reader(georef).shapeRecords():
    r=sr.record
    g=shape(sr.shape.__geo_interface__)
    if g.geom_type=='MultiLineString':
        g=linemerge(g)

    # Los rangos son agregados por calle. Nunca presentar la interpolación como puerta exacta.
    inicio=min(int(r.alt_ini_de),int(r.alt_ini_iz))
    fin=max(int(r.alt_fin_de),int(r.alt_fin_iz))
    # No unir los tramos por el orden del SHP. Las avenidas traen ambas
    # calzadas intercaladas y a menudo en sentidos opuestos.
    first,last=map(Point,(sr.shape.points[0],sr.shape.points[-1]))
    if g.geom_type=='LineString':
        coords=points(g.coords)
        if Point(coords[-1]).distance(first)<Point(coords[0]).distance(first):
            coords.reverse()
    else:
        axis=LineString([first,last])
        coords=[]
        for step in range(101):
            ref=axis.interpolate(step/100,normalized=True)
            near=nearest_points(ref,g)[1]
            if ref.distance(near)>0.0016:
                coords=[]
                break
            coords.append([round(near.x,7),round(near.y,7)])
    calles.append(dict(nombre=r.nombre,inicio=inicio,fin=fin,puntos=coords))

# Solo geometría y numeración públicas. No incorporar etiquetas de personas,
# comercios ni contacto al índice geográfico.
alturas=[]
class Alturas(osmium.SimpleHandler):
    def node(self,n):
        calle=n.tags.get('addr:street','')
        altura=n.tags.get('addr:housenumber','')
        if calle and altura.isdigit() and zona.covers(Point(n.location.lon,n.location.lat)):
            alturas.append([calle,int(altura),[n.location.lon,n.location.lat]])
Alturas().apply_file(recorte)
marco=box(*zona.buffer(0.002).bounds)
vias=[]
class Mapa(osmium.SimpleHandler):
    def way(self,w):
        tipo=w.tags.get('highway','')
        if w.tags.get('leisure') in ('park','garden','pitch') or w.tags.get('landuse') in ('grass','recreation_ground'):
            tipo='verde'
        elif w.tags.get('waterway'):
            tipo='agua'
        if not tipo or len(w.nodes)<2 or tipo in ('construction','proposed'):return
        if any(not n.location.valid() for n in w.nodes):return
        g=LineString([(n.lon,n.lat) for n in w.nodes]).intersection(marco)
        for t in getattr(g,'geoms',[g]):
            if t.is_empty or t.geom_type!='LineString':continue
            vias.append(dict(tipo=tipo,nombre=w.tags.get('name',''),puntos=points(t.simplify(0.000005).coords)))
Mapa().apply_file(pbf,locations=True)
assert len(vias)>100 and len(calles)>=70
Path(dest).write_text(json.dumps(dict(alturas=alturas,limite=points(zona.exterior.coords),calles=calles,vias=vias),ensure_ascii=False,separators=(',',':')),encoding='utf8')
print(len(vias),'vías y espacios,',len(calles),'calles y',len(zona.exterior.coords),'vértices')
