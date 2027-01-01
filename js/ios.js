/* En el iPhone, el ícono de la pantalla de inicio tiene que guardar la dirección completa, con la conexión adentro.
   Por eso ahí se usa un manifiesto sin dirección fija de arranque. */
if(/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1){var m=document.querySelector('link[rel=manifest]');if(m)m.href='ios.webmanifest'}
