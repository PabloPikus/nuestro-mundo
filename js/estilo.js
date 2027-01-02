/* Cómo se ve el mundo: de lejos, la Tierra de Club360 con su división política;
   de cerca, la ciudad de noche, con las avenidas encendidas y los edificios en 3D. */
export const N={ // noche
  suelo:'#0a1029',manzana:'#0d1535',verde:'#0f2b36',agua:'#0a2152',orilla:'#2f5fb0',
  calle:'#35427a',calle2:'#6d6aa3',avenida:'#d9a79a',autopista:'#ffd0b0',halo:'#ff9f86',
  borde:'#bfe0ff',luz:'#ff8a8f'};
const Z=(...p)=>['interpolate',['linear'],['zoom'],...p];
const ZE=(b,...p)=>['interpolate',['exponential',b],['zoom'],...p];
const ROT=['Mapa semibold'],ROTM=['Mapa medium'];
const nombre=['coalesce',['get','name:es'],['get','name:latin'],['get','name']];
const clase=(...c)=>['match',['get','class'],c,true,false];
const OSC='rgba(5,8,24,.92)';

/* vivo: si se pueden pedir mapas a internet (en la versión para Claude no se puede: queda el globo). */
export function estilo({base,vivo,paises,bordes,nombres}){
  const s={version:8,name:'Nuestro Mundo',projection:{type:'globe'},
    sky:{'atmosphere-blend':Z(0,1,4.5,.9,8,0),'sky-color':'#0a0f2c','horizon-color':Z(8,'#1b2a5c',12,'#6a3f6b'),'fog-color':Z(8,'#0a1029',12,'#1a1538'),
      'sky-horizon-blend':.72,'horizon-fog-blend':.55,'fog-ground-blend':Z(10,1,12.5,.82,15,.72)},
    light:{anchor:'viewport',position:[1.4,215,42],color:'#ffe9dc',intensity:.38},
    sources:{
      tierra:{type:'raster',tiles:[base+'mundo/{z}/{x}/{y}.webp'],tileSize:512,maxzoom:3},
      paises:{type:'geojson',data:paises,tolerance:.2,maxzoom:7,generateId:false},
      bordes:{type:'geojson',data:bordes,tolerance:.15,maxzoom:7},
      nombres:{type:'geojson',data:nombres,maxzoom:5},
      marca:{type:'geojson',data:{type:'FeatureCollection',features:[]}}
    },
    layers:[
      {id:'tierra',type:'raster',source:'tierra',paint:{'raster-fade-duration':250,'raster-resampling':'linear'}}
    ]};
  const L=s.layers;
  if(vivo){
    s.sources.satelite={type:'raster',tiles:['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'],tileSize:256,minzoom:4,maxzoom:14,attribution:'Sentinel-2 cloudless, EOX'};
    s.sources.calles={type:'vector',url:'https://tiles.openfreemap.org/planet'};
    L.push({id:'satelite',type:'raster',source:'satelite',minzoom:4,maxzoom:10.8,paint:{'raster-opacity':Z(4,0,5,1),'raster-brightness-max':.72,'raster-saturation':-.12,'raster-contrast':.06,'raster-hue-rotate':6,'raster-fade-duration':350}});
    const noche=Z(8.2,0,10.6,1); // la ciudad aparece de a poco
    L.push({id:'suelo',type:'background',minzoom:8,paint:{'background-color':N.suelo,'background-opacity':noche}});
    const v=(id,type,sl,o)=>L.push({id,type,source:'calles','source-layer':sl,...o});
    v('manzanas','fill','landuse',{minzoom:9,filter:clase('residential','suburb','neighbourhood','commercial','industrial','retail'),paint:{'fill-color':N.manzana,'fill-opacity':Z(9,0,11,.9)}});
    v('verde','fill','landcover',{minzoom:8,filter:clase('grass','wood','farmland','wetland'),paint:{'fill-color':['match',['get','class'],'farmland','#0c1430',N.verde],'fill-opacity':Z(8.5,0,11,.55)}});
    v('parques','fill','park',{minzoom:9,paint:{'fill-color':N.verde,'fill-opacity':Z(9,0,11,.7)}});
    v('canchas','fill','landuse',{minzoom:13,filter:clase('pitch','stadium','track'),paint:{'fill-color':'#14404a','fill-opacity':.8}});
    v('agua','fill','water',{minzoom:8,filter:['!=',['get','brunnel'],'tunnel'],paint:{'fill-color':Z(8,'#0a2254',14,'#0b1f4d'),'fill-opacity':Z(8.4,0,10.4,1)}});
    v('orilla','line','water',{minzoom:10,paint:{'line-color':N.orilla,'line-opacity':Z(10,0,12,.55),'line-width':Z(10,.6,16,1.6),'line-blur':1}});
    v('rios','line','waterway',{minzoom:10,paint:{'line-color':'#12306b','line-width':ZE(1.4,10,.6,16,5),'line-opacity':Z(10,0,11.5,.9)}});
    v('pistas','line','aeroway',{minzoom:11,paint:{'line-color':'#3a4680','line-width':ZE(1.5,11,1,16,22),'line-opacity':.7}});
    const red={'line-cap':'round','line-join':'round'},via=(...c)=>['all',['==',['geometry-type'],'LineString'],clase(...c)];
    v('sendas','line','transportation',{minzoom:14,filter:via('path','track','pedestrian'),layout:red,paint:{'line-color':'#2a3566','line-width':Z(14,.6,18,2.4),'line-dasharray':[1.4,1.8],'line-opacity':.8}});
    v('calles','line','transportation',{minzoom:12,filter:via('minor','service'),layout:red,paint:{'line-color':N.calle,'line-width':ZE(1.55,12,.5,15,2.2,18,12),'line-opacity':Z(12,0,13.2,['match',['get','class'],'service',.5,.9])}});
    v('calles2','line','transportation',{minzoom:10.5,filter:via('tertiary'),layout:red,paint:{'line-color':N.calle2,'line-width':ZE(1.5,11,.6,15,3.2,18,16),'line-opacity':Z(10.5,0,12,.85)}});
    v('avhalo','line','transportation',{minzoom:8.5,filter:via('primary','trunk','motorway','secondary'),layout:red,paint:{'line-color':N.halo,'line-width':ZE(1.45,9,3,13,11,18,44),'line-blur':ZE(1.45,9,3,13,10,18,38),'line-opacity':Z(8.5,0,10,.26,16,.2)}});
    v('avenidas2','line','transportation',{minzoom:9.5,filter:via('secondary'),layout:red,paint:{'line-color':'#a98aa6','line-width':ZE(1.5,10,.6,15,3.8,18,18),'line-opacity':Z(9.5,0,11,.85)}});
    v('avenidas','line','transportation',{minzoom:7.5,filter:via('primary','trunk'),layout:red,paint:{'line-color':N.avenida,'line-width':ZE(1.5,8,.5,11,1.3,15,5,18,22),'line-opacity':Z(7.5,0,9.5,.9)}});
    v('autopistas','line','transportation',{minzoom:6,filter:via('motorway'),layout:red,paint:{'line-color':N.autopista,'line-width':ZE(1.5,6,.5,10,1.5,15,6,18,24),'line-opacity':Z(6,0,8,.75,10,.95)}});
    v('trenes','line','transportation',{minzoom:12.5,filter:via('rail'),paint:{'line-color':'#4a568f','line-width':Z(12.5,.6,17,2),'line-dasharray':[3,2],'line-opacity':.7}});
    v('provincias','line','boundary',{minzoom:3.2,maxzoom:11,filter:['all',['==',['get','admin_level'],4],['!=',['get','maritime'],1]],paint:{'line-color':'#d5e9ff','line-width':Z(3,.5,8,1.1),'line-opacity':Z(3.2,0,4.2,.34,9,.34,11,0),'line-dasharray':[3,2]}});
    L.push({id:'suelo-luz',type:'circle',source:'marca',minzoom:12,paint:{'circle-radius':ZE(2,12,8,18,420),'circle-color':['coalesce',['get','color'],N.luz],'circle-blur':1,'circle-opacity':.34,'circle-pitch-alignment':'map'}});
    v('edificios','fill-extrusion','building',{minzoom:13.2,filter:['!=',['get','hide_3d'],true],paint:{
      'fill-extrusion-color':edificio(null),'fill-extrusion-height':Z(13.2,0,14.6,['coalesce',['get','render_height'],6]),'fill-extrusion-base':Z(13.2,0,14.6,['coalesce',['get','render_min_height'],0]),
      'fill-extrusion-opacity':OPACO,'fill-extrusion-vertical-gradient':true}});
  }
  // división política
  L.push(
    {id:'pais-fondo',type:'fill',source:'paises',filter:['!=',['get','c'],'AQ'],paint:{'fill-color':'#ffffff','fill-opacity':0}},
    {id:'pais-visitado',type:'fill',source:'paises',maxzoom:9,filter:['in',['get','c'],['literal',[]]],paint:{'fill-color':N.luz,'fill-opacity':Z(0,.30,4,.20,7,.06,8.5,0)}},
    {id:'pais-elegido',type:'fill',source:'paises',maxzoom:9,filter:['==',['get','c'],'-'],paint:{'fill-color':N.luz,'fill-opacity':Z(0,.22,4,.14,7,.04,8.5,0)}},
    {id:'borde-halo',type:'line',source:'bordes',maxzoom:7.5,layout:{'line-join':'round'},paint:{'line-color':'#6fb4ff','line-width':Z(0,2.4,4,5),'line-blur':Z(0,2.4,4,5),'line-opacity':Z(0,.34,5,.26,7.5,0)}},
    {id:'borde',type:'line',source:'bordes',maxzoom:10,layout:{'line-join':'round'},paint:{'line-color':N.borde,'line-width':Z(0,.55,3,.9,7,1.5),'line-opacity':Z(0,.72,6,.72,8,vivo?0:.5)}},
    {id:'visitado-borde',type:'line',source:'paises',maxzoom:8.5,filter:['in',['get','c'],['literal',[]]],layout:{'line-join':'round'},paint:{'line-color':'#ffc2bf','line-width':Z(0,1,4,1.6),'line-opacity':Z(0,.95,6,.7,8,0)}}
  );
  if(vivo){
    L.push({id:'limites',type:'line',source:'calles','source-layer':'boundary',minzoom:6.5,filter:['all',['==',['get','admin_level'],2],['!=',['get','maritime'],1]],layout:{'line-join':'round'},paint:{'line-color':N.borde,'line-width':Z(6,1,12,2),'line-opacity':Z(6.5,0,8,.6)}});
    const txt=(id,sl,o)=>L.push({id,type:'symbol',source:'calles','source-layer':sl,...o});
    txt('n-calles','transportation_name',{minzoom:14,filter:clase('primary','secondary','tertiary','trunk','minor'),layout:{'symbol-placement':'line','text-field':nombre,'text-font':ROTM,'text-size':Z(14,10.5,18,14),'symbol-spacing':340,'text-letter-spacing':.01},paint:{'text-color':['match',['get','class'],['primary','trunk','secondary'],'#f4d6cb','#a9b6e6'],'text-halo-color':OSC,'text-halo-width':1.3}});
    txt('n-agua','water_name',{minzoom:7,filter:['==',['geometry-type'],'Point'],layout:{'text-field':nombre,'text-font':ROTM,'text-size':12,'text-max-width':7},paint:{'text-color':'#7fb0f5','text-halo-color':OSC,'text-halo-width':1}});
    txt('n-barrios','place',{minzoom:11,maxzoom:15.5,filter:clase('suburb','quarter','neighbourhood'),layout:{'text-field':nombre,'text-font':ROT,'text-size':Z(11,10.5,15,15),'text-max-width':7,'symbol-sort-key':['get','rank']},paint:{'text-color':'#c6d2ff','text-halo-color':OSC,'text-halo-width':1.4,'text-opacity':Z(11,0,12,.9,15.5,.5)}});
    txt('n-pueblos','place',{minzoom:8,maxzoom:14,filter:clase('town','village'),layout:{'text-field':nombre,'text-font':ROTM,'text-size':Z(8,11,13,15),'text-max-width':8,'symbol-sort-key':['get','rank']},paint:{'text-color':'#dfe6ff','text-halo-color':OSC,'text-halo-width':1.4}});
    txt('n-ciudades','place',{minzoom:4.6,maxzoom:12.5,filter:['all',clase('city'),['<=',['get','rank'],Z(5,3,7,7,9,14)]],layout:{'text-field':nombre,'text-font':ROT,'text-size':Z(5,12,11,19),'text-max-width':8,'symbol-sort-key':['get','rank']},paint:{'text-color':'#ffffff','text-halo-color':OSC,'text-halo-width':1.5,'text-opacity':Z(4.6,0,5.2,1)}});
  }
  L.push({id:'n-paises',type:'symbol',source:'nombres',maxzoom:7,
    filter:['<=',['get','m'],['+',['zoom'],vivo?1.1:1.1]],
    layout:{'text-field':['get','n'],'text-font':ROT,'text-size':['interpolate',['linear'],['zoom'],0,['interpolate',['linear'],['get','r'],2,12.5,6,10.5],5,['interpolate',['linear'],['get','r'],2,20,6,13]],'text-max-width':7,'text-letter-spacing':.015,'symbol-sort-key':['+',['get','r'],['case',['get','v'],-20,0]],'text-padding':5},
    paint:{'text-color':['case',['get','v'],'#ffffff','#d4e3ff'],'text-halo-color':'rgba(3,7,22,.85)','text-halo-width':1.25,'text-halo-blur':.6,'text-opacity':Z(5.6,1,7,0)}});
  return s}

/* Edificios: azules de noche; alrededor del lugar elegido, encendidos. Si todavía no fueron, de holograma: celestes y transparentes. */
export const HOLO='#7fdcff',OPACO=Z(13.2,0,14.4,.86),VIDRIO=Z(13.2,0,14.4,.5);
export function edificio(ll,color='#ff8f86',holo){
  const h=['coalesce',['get','render_height'],6],az=['interpolate',['linear'],h,0,'#151e48',18,'#1c2859',45,'#293a78',120,'#4458a6'];
  if(!ll)return az;
  if(holo)return ['interpolate',['linear'],['distance',{type:'Point',coordinates:ll}],0,'#a8ecff',60,HOLO,150,'#2f6fc0',260,'#1d3a80',380,az];
  return ['interpolate',['linear'],['distance',{type:'Point',coordinates:ll}],0,color,45,color,120,mezcla(color,'#26306a',.56),200,'#26306a',270,az]}
const mezcla=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
/* Dos formas de ver de cerca: la ciudad de noche, o el paisaje (foto satelital con las rutas encendidas)
   para cerros, playas, lagos y pueblos. Propiedad por propiedad: [capa, propiedad, ciudad, paisaje]. */
export const PAISAJE=[
  ['satelite','raster-brightness-max',.72,Z(8,.72,10.5,1)],['satelite','raster-brightness-min',0,Z(8,0,10.5,.05)],['satelite','raster-contrast',.06,Z(8,.06,10.5,.12)],['satelite','raster-saturation',-.12,Z(8,-.12,10.5,.18)],
  ['suelo','background-opacity',Z(8.2,0,10.6,1),Z(8.2,0,10.6,.12)],['manzanas','fill-opacity',Z(9,0,11,.9),0],['verde','fill-opacity',Z(8.5,0,11,.55),0],['parques','fill-opacity',Z(9,0,11,.7),0],
  ['agua','fill-opacity',Z(8.4,0,10.4,1),Z(8.4,0,10.4,.34)],['orilla','line-opacity',Z(10,0,12,.55),Z(10,0,12,.25)],['rios','line-opacity',Z(10,0,11.5,.9),Z(10,0,11.5,.4)]];
