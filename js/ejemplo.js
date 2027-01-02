/* Historia de ejemplo: para ver cómo queda la app antes de cargar nada. No se guarda en ningún lado. */
import {iso} from './base.js';
const d=n=>{const x=new Date();x.setDate(x.getDate()-n);return iso(x)};
const E=[['Café Tortoni','Av. de Mayo 825','Monserrat','Buenos Aires','AR',-34.60877,-58.37867,'cafe',34,'Dos submarinos y tres horas de charla. Nos echaron porque cerraban.'],
 ['Teatro Gran Rex','Av. Corrientes 857','San Nicolás','Buenos Aires','AR',-34.60323,-58.37905,'recital',29,'La primera vez que cantamos un tema entero a los gritos.'],
 ['MALBA','Av. Figueroa Alcorta 3415','Palermo','Buenos Aires','AR',-34.57708,-58.40341,'museo',24,'Entramos por la lluvia y nos quedamos hasta el final.'],
 ['Colonia del Sacramento','','','Colonia','UY',-34.47143,-57.84417,'viaje',17,'Nuestro primer viaje. Alquilamos dos bicis y pinchamos una.',13.4],
 ['Estadio Monumental','Av. Figueroa Alcorta 7597','Núñez','Buenos Aires','AR',-34.54527,-58.44976,'estadio',11,'Uno de los dos no miró el partido.'],
 ['Cerro Campanario','Av. Bustillo km 17,5','','San Carlos de Bariloche','AR',-41.06589,-71.48190,'parque',5,'Subimos con viento, bajamos con chocolate.',12.6]];
export const MUESTRA=E.map(([nombre,dir,barrio,ciudad,cc,lat,lng,cat,n,nota,z],i)=>({id:'ej'+i,nombre,dir,barrio,ciudad,cc,lat,lng,cat,fecha:d(n),hora:'',nota,fotos:[],por:'',creado:i,mod:0,z:z||0}));
/* y lo que viene: uno con fecha y otros dos para algún día */
export const PLANES=[['Cataratas del Iguazú','','','Puerto Iguazú','AR',-25.69527,-54.43667,'parque',-23,'Dormir del lado de la selva y cruzar en gomón.',13],
 ['Trastevere','','','Roma','IT',41.88830,12.46990,'viaje',null,'Cenar en la calle, sin apuro.',15.2],
 ['Kioto','','','Kioto','JP',35.01160,135.76810,'viaje',null,'En abril, cuando florecen los cerezos.',12.4]].map(([nombre,dir,barrio,ciudad,cc,lat,lng,cat,n,nota,z],i)=>({id:'pl'+i,plan:true,nombre,dir,barrio,ciudad,cc,lat,lng,cat,fecha:n===null?'':d(n),hora:'',nota,por:'',creado:i,mod:0,z}));
