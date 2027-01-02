# Arma la carpeta cielo/: estrellas, dibujos de las constelaciones, Vía Láctea y Luna.
# Uso: python3 tools/cielo.py <hygdata_v41.csv> <carpeta data de d3-celestial>
#   Estrellas: HYG Database 4.1 (astronexus, CC BY-SA 4.0). El archivo cielo/estrellas.bin queda con esa misma licencia.
#   Dibujos y contorno de la Vía Láctea: d3-celestial (Olaf Frohn, BSD 3-Clause).
#   Luna: dibujada acá a partir de la posición de sus mares y cráteres.
import csv,json,os,sys,math
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter,zoom
HYG,CEL=sys.argv[1],sys.argv[2];OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','cielo');os.makedirs(OUT,exist_ok=True);R=math.pi/180

# ---------- estrellas: todas las que se ven a simple vista, de la más brillante a la más débil ----------
E=[x for x in csv.DictReader(open(HYG)) if x['mag'] and x['id']!='0' and float(x['mag'])<=6.5];E.sort(key=lambda x:float(x['mag']))
ra=np.array([float(x['ra'])*15 for x in E]);de=np.array([float(x['dec']) for x in E]);mg=np.array([float(x['mag']) for x in E]);bv=np.array([float(x['ci'] or .6) for x in E])
N=len(E);b=np.round(ra/360*65536).astype(np.int64)%65536
with open(os.path.join(OUT,'estrellas.bin'),'wb') as f:
    f.write(np.uint32([N]).tobytes());f.write(np.uint16(b).tobytes());f.write(np.int16(np.round(de/90*32767)).tobytes());f.write(np.uint8(np.clip(np.round((mg+2)*25),0,255)).tobytes());f.write(np.uint8(np.clip(np.round((bv+.5)*100),0,255)).tobytes())

# nombres en castellano de las que tienen uno conocido: [posición en la lista, nombre, años luz, constelación]
ES={'Sirius':'Sirio','Arcturus':'Arturo','Rigil Kentaurus':'Alfa Centauri','Hadar':'Beta Centauri','Capella':'Capela','Procyon':'Proción','Acrux':'Ácrux','Aldebaran':'Aldebarán','Spica':'Espiga','Pollux':'Pólux','Regulus':'Régulo','Castor':'Cástor','Polaris':'Estrella Polar','Denebola':'Denébola','Kaus Australis':'Kaus Australis','Alcyone':'Alcíone','Fomalhaut':'Fomalhaut','Betelgeuse':'Betelgeuse'}
OK={'Sirius','Canopus','Arcturus','Rigil Kentaurus','Vega','Capella','Rigel','Procyon','Achernar','Betelgeuse','Hadar','Altair','Acrux','Aldebaran','Spica','Antares','Pollux','Fomalhaut','Mimosa','Deneb','Regulus','Adhara','Castor','Gacrux','Shaula','Bellatrix','Elnath','Miaplacidus','Alnilam','Alnair','Alnitak','Alioth','Mirfak','Kaus Australis','Dubhe','Wezen','Alkaid','Avior','Sargas','Menkalinan','Atria','Alhena','Peacock','Polaris','Mirzam','Alphard','Hamal','Algieba','Diphda','Nunki','Menkent','Alpheratz','Mirach','Saiph','Kochab','Rasalhague','Algol','Almach','Denebola','Naos','Suhail','Mizar','Schedar','Eltanin','Mintaka','Caph','Dschubba','Merak','Izar','Enif','Ankaa','Scheat','Alderamin','Markab','Zubeneschamali','Zubenelgenubi','Alcyone','Albireo','Mira','Thuban','Sadalsuud','Imai','Alphecca','Alnasl','Menkar'}
NOM=[[i,ES.get(x['proper'],x['proper']),round(float(x['dist'])*3.26156,1) if float(x['dist'])<50 else round(float(x['dist'])*3.26156),x['con']] for i,x in enumerate(E) if x['proper'] in OK]

# ---------- constelaciones ----------
CON={'And':'Andrómeda','Ant':'Máquina Neumática','Aps':'Ave del Paraíso','Aqr':'Acuario','Aql':'Águila','Ara':'Altar','Ari':'Aries','Aur':'Auriga','Boo':'Boyero','Cae':'Cincel','Cam':'Jirafa','Cnc':'Cáncer','CVn':'Lebreles','CMa':'Can Mayor','CMi':'Can Menor','Cap':'Capricornio','Car':'Carina','Cas':'Casiopea','Cen':'Centauro','Cep':'Cefeo','Cet':'Ballena','Cha':'Camaleón','Cir':'Compás','Col':'Paloma','Com':'Cabellera de Berenice','CrA':'Corona Austral','CrB':'Corona Boreal','Crv':'Cuervo','Crt':'Copa','Cru':'Cruz del Sur','Cyg':'Cisne','Del':'Delfín','Dor':'Dorado','Dra':'Dragón','Equ':'Caballito','Eri':'Erídano','For':'Horno','Gem':'Géminis','Gru':'Grulla','Her':'Hércules','Hor':'Reloj','Hya':'Hidra','Hyi':'Hidra Macho','Ind':'Indio','Lac':'Lagarto','Leo':'Leo','LMi':'León Menor','Lep':'Liebre','Lib':'Libra','Lup':'Lobo','Lyn':'Lince','Lyr':'Lira','Men':'Mesa','Mic':'Microscopio','Mon':'Unicornio','Mus':'Mosca','Nor':'Escuadra','Oct':'Octante','Oph':'Ofiuco','Ori':'Orión','Pav':'Pavo','Peg':'Pegaso','Per':'Perseo','Phe':'Fénix','Pic':'Pintor','Psc':'Piscis','PsA':'Pez Austral','Pup':'Popa','Pyx':'Brújula','Ret':'Retículo','Sge':'Flecha','Sgr':'Sagitario','Sco':'Escorpio','Scl':'Escultor','Sct':'Escudo','Ser':'Serpiente','Sex':'Sextante','Tau':'Tauro','Tel':'Telescopio','Tri':'Triángulo','TrA':'Triángulo Austral','Tuc':'Tucán','UMa':'Osa Mayor','UMi':'Osa Menor','Vel':'Vela','Vir':'Virgo','Vol':'Pez Volador','Vul':'Zorra'}
J=lambda n:json.load(open(os.path.join(CEL,n)))
L={}
for f in J('constellations.lines.json')['features']: L.setdefault(f['id'],[]).extend([[v for p in l for v in(round(p[0]%360*100),round(p[1]*100))] for l in f['geometry']['coordinates']])
# cada punta de un trazo se ajusta a la estrella real más cercana, así la línea llega justo hasta ella
V=np.stack([np.cos(de*R)*np.cos(ra*R),np.cos(de*R)*np.sin(ra*R),np.sin(de*R)],1)
def ajustar(a,d):
    v=np.array([math.cos(d*R)*math.cos(a*R),math.cos(d*R)*math.sin(a*R),math.sin(d*R)]);k=V@v;c=np.where(k>math.cos(.35*R))[0]
    if not len(c): return a,d
    i=c[np.argmin(mg[c])];return ra[i],de[i]
sin=0
for k in L:
    for l in L[k]:
        for j in range(0,len(l),2):
            a,d=ajustar(l[j]/100,l[j+1]/100);sin+=(round(a*100),round(d*100))==(l[j],l[j+1]);l[j],l[j+1]=round(a*100)%36000,round(d*100)
C=[]
for f in J('constellations.json')['features']:
    k=f['id']
    if k not in L or any(c[0]==k for c in C): continue
    # el nombre va en el centro del dibujo
    P=np.array([[math.cos(l[j+1]/100*R)*math.cos(l[j]/100*R),math.cos(l[j+1]/100*R)*math.sin(l[j]/100*R),math.sin(l[j+1]/100*R)] for l in L[k] for j in range(0,len(l),2)]);m=P.mean(0);m/=np.linalg.norm(m)
    C.append([k,CON[k],int(f['properties']['rank']),round(math.degrees(math.atan2(m[1],m[0]))%360*100),round(math.degrees(math.asin(m[2]))*100),L[k]])
json.dump({'nombres':NOM,'dibujos':C},open(os.path.join(OUT,'dibujos.json'),'w'),ensure_ascii=False,separators=(',',':'))

# ---------- Vía Láctea: cinco contornos de brillo, suavizados ----------
W,H=2048,1024;im=np.zeros((H,W))
for f in J('mw.json')['features']:
    n=int(f['id'][-1]);capa=np.zeros((H,W),bool)
    for pol in f['geometry']['coordinates']:
        for r in pol:
            p=[];u=None
            for a,dd in r: # evita los saltos al pasar de 180 a -180
                x=a%360
                if u is not None:
                    while x-u>180:x-=360
                    while x-u<-180:x+=360
                u=x;p.append((x/360*W,(90-dd)/180*H))
            if abs(p[-1][0]-p[0][0])>W*.6: p+=[(p[-1][0],-2),(p[0][0],-2)] # da toda la vuelta: se cierra por el polo norte
            tmp=Image.new('L',(W,H),0);dt=ImageDraw.Draw(tmp)
            for o in range(-3,4): dt.polygon([(x+o*W,y) for x,y in p],fill=255)
            capa^=np.array(tmp)>0 # lo que queda entre dos contornos es la franja
    im+=capa*[0,.16,.17,.2,.22,.25][n]
im=gaussian_filter(np.tile(im,(1,3)),7)[:,W:2*W]*.55+gaussian_filter(np.tile(im,(1,3)),22)[:,W:2*W]*.45
Image.fromarray(np.uint8(np.clip(im/im.max()*255,0,255))).resize((768,384),Image.LANCZOS).save(os.path.join(OUT,'via.webp'),quality=72,method=6)

# ---------- Luna: el lado que se ve, con el norte arriba ----------
T=512;y,x=np.mgrid[0:T,0:T];X=(x+.5)/T*2-1;Y=1-(y+.5)/T*2;r2=X*X+Y*Y;Zz=np.sqrt(np.clip(1-r2,0,1));P=np.stack([X,Y,Zz],-1)
vec=lambda la,lo:np.array([math.cos(la*R)*math.sin(lo*R),math.sin(la*R),math.cos(la*R)*math.cos(lo*R)])
rng=np.random.default_rng(4)
def ruido(s,o=5):
    q=np.zeros((T,T));a=1;t=0
    for i in range(o): n=max(2,int(s*2**i));g=rng.normal(size=(n+3,n+3));q+=a*zoom(g,(T/n),order=3)[:T,:T];t+=a;a*=.55
    return q/t
n1,n2=ruido(5),ruido(18)
Pd=P+.085*np.stack([ruido(4),ruido(4),ruido(4)],-1)+.03*np.stack([ruido(14),ruido(14),ruido(14)],-1);Pd/=np.linalg.norm(Pd,axis=-1,keepdims=True) # corre apenas cada punto: los bordes dejan de ser redondos
mares=[(33,-16,18.5,.95),(28,17,11,1),(8.5,31,14,1),(17,59,8.3,1.05),(-7.8,51,12,.9),(-15,35,5.6,.95),(-21,-17,11.5,.85),(-24,-39,6.8,1),(18,-57,21,.72),(5,-46,15,.7),(40,-60,12,.62),(56,1,6,.6),(56,-18,6,.55),(57,20,6,.55),(13,4,4.5,.75),(-10,-23,7.5,.8),(7.5,-31,9,.72),(1,-1,4,.6),(13,87,8,.6),(-2,86,7,.6),(38,30,4,.5)]
M=np.zeros((T,T))
for la,lo,ra_,f in mares:
    d=np.degrees(np.arccos(np.clip(Pd@vec(la,lo),-1,1)));M=1-(1-M)*(1-f*.97/(1+np.exp((d-ra_*(1+.10*n1))/(1.7+.3*np.abs(n2)))))
lum=.85+.05*n2+.03*n1-.40*np.clip(M,0,1)*(1+.16*n2+.10*n1)
for la,lo,ra_,f,lar in [(-43.3,-11.2,2.1,.3,46),(9.6,-20.1,1.9,.22,13),(8.1,-38,1.2,.24,10),(23.7,-47.5,1.1,.42,7),(-9,61,1.6,.2,9),(-21,-64,1.4,.2,8),(16,47,1.0,.25,6)]: # cráteres claros, con sus rayos
    v=vec(la,lo);d=np.degrees(np.arccos(np.clip(P@v,-1,1)));e=np.cross([0,1,0],v);e/=np.linalg.norm(e);g=np.cross(v,e);an=np.arctan2(P@g,P@e);ray=sum(np.clip(np.cos(k*an+p),0,1)**9 for k,p in((3,.4),(5,1.9),(7,4.2)))
    lum+=f*np.exp(-(d/ra_)**2)+f*.5*ray*np.exp(-d/lar*2.2)*(d>ra_*.8)
for _ in range(900): # cráteres chicos en las tierras altas
    la,lo=math.degrees(math.asin(rng.uniform(-1,1))),rng.uniform(-88,88);v=vec(la,lo);ta=abs(rng.normal())*1.1+.5;i,j=int((1-v[1])/2*T),int((v[0]+1)/2*T);w=int(ta*6)+4;s=(slice(max(0,i-w),i+w),slice(max(0,j-w),j+w));d=np.degrees(np.arccos(np.clip(P[s]@v,-1,1)))
    lum[s]+=(1-.75*M[s])*(.035*np.exp(-((d-ta)/(.34*ta))**2)-.05*np.exp(-(d/(.75*ta))**2))
lum=gaussian_filter(lum,.8);lum=np.clip(lum,0,1);al=np.clip((1-np.sqrt(r2))*T/2+.5,0,1)
rgb=np.stack([lum*255,lum*250,lum*240],-1)*al[...,None]
Image.fromarray(np.uint8(np.clip(rgb,0,255))).resize((256,256),Image.LANCZOS).save(os.path.join(OUT,'luna.webp'),quality=80,method=6)
print('estrellas',N,'con nombre',len(NOM),'dibujos',len(C),'trazos',sum(len(l)//2-1 for c in C for l in c[5]),{f:os.path.getsize(os.path.join(OUT,f)) for f in sorted(os.listdir(OUT))})
