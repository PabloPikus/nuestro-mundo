"""Arma el mundo: corta la imagen de la Tierra en mosaicos para el globo y deja los países livianos.
Uso: python3 tools/mundo.py <earth.jpg> <ne_50m_admin_0_countries.geojson>
Tierra: Blue Marble (NASA). Países: Natural Earth (dominio público)."""
import sys,os,json,math
import numpy as np
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
T=512;ZMAX=3

def tono(a):
    """Un poco de noche: océano más profundo y tierra menos saturada, así las luces de los lugares se destacan."""
    a=a.astype(np.float32)/255
    l=(a@np.array([.2126,.7152,.0722],np.float32))[...,None]
    mar=np.clip((a[...,2:3]-np.maximum(a[...,0:1],a[...,1:2]))*6,0,1)
    tierra=l+(a-l)*.80
    tierra=np.power(np.clip(tierra,0,1),1.10)*np.array([.86,.90,1.0],np.float32)
    nieve=np.clip((l-.72)*4,0,1);tierra=tierra*(1-nieve*.34)
    agua=(l+(a-l)*.86)*np.array([.56,.72,.80],np.float32)+np.array([.010,.018,.050],np.float32)
    return np.clip(tierra*(1-mar)+agua*mar,0,1)

def mosaicos(src):
    im=Image.open(src).convert('RGB');a=np.asarray(im);H,W,_=a.shape
    a=tono(a)
    N=T*2**ZMAX
    # web mercator -> latitud -> fila de la imagen original (interpolación lineal en vertical)
    y=(np.arange(N)+.5)/N;lat=np.degrees(np.arctan(np.sinh(math.pi*(1-2*y))))
    f=np.clip((90-lat)/180*H-.5,0,H-1);f0=np.floor(f).astype(int);f1=np.minimum(f0+1,H-1);t=(f-f0)[:,None,None].astype(np.float32)
    m=a[f0]*(1-t)+a[f1]*t
    if W!=N:
        x=(np.arange(N)+.5)/N*W-.5;x0=np.floor(x).astype(int);tx=(x-x0)[None,:,None].astype(np.float32)
        m=m[:,x0%W]*(1-tx)+m[:,(x0+1)%W]*tx
    full=Image.fromarray((m*255+.5).astype(np.uint8));peso=0
    for z in range(ZMAX,-1,-1):
        n=2**z;im=full if z==ZMAX else full.resize((T*n,T*n),Image.LANCZOS)
        for X in range(n):
            os.makedirs(f'{R}/mundo/{z}/{X}',exist_ok=True)
            for Y in range(n):
                p=f'{R}/mundo/{z}/{X}/{Y}.webp';im.crop((X*T,Y*T,X*T+T,Y*T+T)).save(p,quality=80,method=6);peso+=os.path.getsize(p)
    print('mosaicos',sum(4**z for z in range(ZMAX+1)),round(peso/1024),'KB')

NOMBRES={'TW':'Taiwán','FK':'Islas Malvinas','US':'Estados Unidos','GB':'Reino Unido','CZ':'Chequia','CI':'Costa de Marfil','CD':'R. D. del Congo','CG':'Congo','VA':'Ciudad del Vaticano','CN':'China','KR':'Corea del Sur','KP':'Corea del Norte','AE':'Emiratos Árabes','CF':'Rep. Centroafricana','DO':'Rep. Dominicana','BA':'Bosnia','MK':'Macedonia del Norte','SZ':'Esuatini','MM':'Birmania','FR':'Francia','NL':'Países Bajos','BS':'Bahamas','GM':'Gambia'}
def paises(src):
    d=json.load(open(src));out=[];lab=[]
    r=lambda c:[round(c[0],3),round(c[1],3)]
    def anillo(a):
        o=[]
        for c in a:
            c=r(c)
            if not o or o[-1]!=c:o.append(c)
        return o if len(o)>3 else None
    for f in d['features']:
        p=f['properties'];c=p['ISO_A2_EH'];c='' if c in('-99',None) else c
        n=NOMBRES.get(c) or p['NAME_ES'] or p['NAME'];g=f['geometry'];P=[g['coordinates']] if g['type']=='Polygon' else g['coordinates'];Q=[]
        for poly in P:
            rs=[anillo(x) for x in poly]
            if rs[0]:Q.append([x for x in rs if x])
        out.append({'type':'Feature','properties':{'c':c,'n':n},'geometry':{'type':'MultiPolygon','coordinates':Q}})
        if c and c!='AQ':lab.append([c,n,round(p['LABEL_X'],2),round(p['LABEL_Y'],2),p['MIN_LABEL'],p['LABELRANK']])
    json.dump({'type':'FeatureCollection','features':out},open(f'{R}/tools/paises.tmp.json','w'),ensure_ascii=False,separators=(',',':'))
    json.dump(sorted(lab,key=lambda x:(x[4],x[5])),open(f'{R}/geo/nombres.json','w'),ensure_ascii=False,separators=(',',':'))
    print('países',len(out),'nombres',len(lab),os.path.getsize(f'{R}/tools/paises.tmp.json')//1024,'KB')
mosaicos(sys.argv[1]);paises(sys.argv[2])
