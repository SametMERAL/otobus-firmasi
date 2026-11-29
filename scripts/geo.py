import json, sys, math
adm2, adm1, out = sys.argv[1], sys.argv[2], sys.argv[3]
IST = ['Adalar','Arnavutköy','Ataşehir','Avcılar','Bağcılar','Bahçelievler','Bakırköy','Başakşehir','Bayrampaşa','Beşiktaş','Beykoz','Beylikdüzü','Beyoğlu','Büyükçekmece','Çatalca','Çekmeköy','Esenler','Esenyurt','Eyüpsultan','Fatih','Gaziosmanpaşa','Güngören','Kadıköy','Kağıthane','Kartal','Küçükçekmece','Maltepe','Pendik','Sancaktepe','Sarıyer','Silivri','Sultanbeyli','Sultangazi','Şile','Şişli','Tuzla','Ümraniye','Üsküdar','Zeytinburnu']
ALIAS = {'Eyüp':'Eyüpsultan'}

def dp(pts, tol):
    if len(pts) < 4: return pts
    a, b = pts[0], pts[-1]
    dmax, idx = 0, 0
    for i in range(1, len(pts)-1):
        p = pts[i]
        if a == b: d = math.dist(p, a)
        else:
            d = abs((b[0]-a[0])*(a[1]-p[1]) - (a[0]-p[0])*(b[1]-a[1])) / math.dist(a, b)
        if d > dmax: dmax, idx = d, i
    if dmax > tol:
        return dp(pts[:idx+1], tol)[:-1] + dp(pts[idx:], tol)
    return [a, b]

def area(r):
    return abs(sum(r[i][0]*r[i-1][1]-r[i-1][0]*r[i][1] for i in range(len(r))))/2

def rings(geom):
    polys = geom['coordinates'] if geom['type']=='MultiPolygon' else [geom['coordinates']]
    return [p[0] for p in polys]

def centroid(r):
    A=cx=cy=0
    for i in range(len(r)):
        x0,y0=r[i-1]; x1,y1=r[i]
        c=x0*y1-x1*y0; A+=c; cx+=(x0+x1)*c; cy+=(y0+y1)*c
    if A==0: return r[0]
    return [cx/(3*A), cy/(3*A)]

def prep(geom, tol, keep_frac, nd):
    rs = sorted(rings(geom), key=area, reverse=True)
    big = area(rs[0])
    res=[]
    for r in rs:
        if area(r) < big*keep_frac: continue
        s = dp([list(p) for p in r], tol)
        if len(s) >= 4: res.append([[round(x,nd), round(y,nd)] for x,y in s])
    return res, centroid(rs[0])

d2 = json.load(open(adm2))
ist = {}
for f in d2['features']:
    n = ALIAS.get(f['properties']['shapeName'], f['properties']['shapeName'])
    if n not in IST: continue
    rs, c = prep(f['geometry'], 0.0025, 0.02, 4)
    if not (27.9 < c[0] < 30.1 and 40.7 < c[1] < 41.7): continue
    keep = 0.002 if n == 'Adalar' else 0.02
    rs, c = prep(f['geometry'], 0.0025, keep, 4)
    ist[n] = {'rings': rs, 'c': [round(c[0],4), round(c[1],4)]}
missing = [n for n in IST if n not in ist]
print('ist', len(ist), 'missing', missing, file=sys.stderr)

d1 = json.load(open(adm1))
prov = []
for f in d1['features']:
    rs, c = prep(f['geometry'], 0.03, 0.05, 2)
    prov.append({'name': f['properties']['shapeName'], 'rings': rs})
print('prov', len(prov), file=sys.stderr)
with open(out,'w') as o:
    o.write('// Otomatik üretildi: geoBoundaries (gbOpen), kaynak OpenStreetMap. Lisans: ODbL 1.0.\n')
    o.write('// © OpenStreetMap katkıcıları. Sadeleştirilmiş sınırlar, scripts/ altındaki araçla üretildi.\n')
    o.write('export const IST_SHAPES: Record<string, { rings: [number, number][][]; c: [number, number] }> = ')
    o.write(json.dumps(ist, ensure_ascii=False, separators=(',',':')))
    o.write(';\n\nexport const PROVINCE_SHAPES: { name: string; rings: [number, number][][] }[] = ')
    o.write(json.dumps(prov, ensure_ascii=False, separators=(',',':')))
    o.write(';\n')
