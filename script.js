'use strict';
const $=id=>document.getElementById(id),rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* Cielo: estrellas y nieve muy sutil */
const cv=$('cielo'),cx=cv.getContext('2d');let W,H,P=[],S=[];
function size(){const d=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);
P=Array.from({length:W<600?30:60},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.6+.6,v:Math.random()*.6+.25,o:Math.random()*.5+.25}));
S=Array.from({length:W<600?35:60},()=>({x:Math.random()*W,y:Math.random()*H*.8,r:Math.random()*1.1+.4,f:Math.random()*6}))}
let ult=0;
function draw(t){if(!rm&&!document.hidden)requestAnimationFrame(draw);if(t-ult<33&&t)return;ult=t;
cx.clearRect(0,0,W,H);cx.fillStyle='#e9e1ff';
for(const s of S){cx.globalAlpha=.35+.35*Math.sin(t/900+s.f);cx.fillRect(s.x,s.y,s.r,s.r)}
cx.fillStyle='#fff';
for(const p of P){cx.globalAlpha=p.o;cx.fillRect(p.x,p.y,p.r,p.r);
if(!rm){p.y+=p.v;p.x+=Math.sin(t/2000+p.r)*.3;if(p.y>H){p.y=-4;p.x=Math.random()*W}}}}
size();draw(0);addEventListener('resize',()=>{size();if(rm)draw(0)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!rm)requestAnimationFrame(draw)});
/* Guirnalda: bombillas a lo largo de un trazo, se encienden al verse */
function bombillas(svg){const p=svg.querySelector('[data-p]'),n=+svg.dataset.g,L=p.getTotalLength(),B=[];
for(let i=0;i<n;i++){const q=p.getPointAtLength(L*(i+.5)/n),c=document.createElementNS('http://www.w3.org/2000/svg','circle');
c.setAttribute('cx',q.x);c.setAttribute('cy',q.y);c.setAttribute('r',svg.dataset.r||5);svg.appendChild(c);B.push(c)}
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){B.forEach((c,i)=>setTimeout(()=>c.classList.add('on'),rm?0:i*130));o.disconnect()}},{threshold:.4}).observe(svg)}
/* Cronología: cada año se enciende al llegar */
const ioA=new IntersectionObserver(e=>e.forEach(x=>x.isIntersecting&&x.target.classList.add('on')),{threshold:.6});
document.querySelectorAll('.año').forEach(a=>ioA.observe(a));
/* Sorpresa: la bombilla apagada */
$('foco').onclick=()=>{$('foco').classList.add('on');$('foco').setAttribute('aria-pressed','true');$('foco').setAttribute('aria-label','Bombilla encendida. Sorpresa descubierta');$('secreto').textContent='Esta se enciende el día de nuestro primer abrazo.'};
/* Universo: constelación */
const E=[['Instagram',14,14,'Por aquí empezó todo entre nosotros.'],['Discord',42,8,'Ahí empezamos a hablar cada vez más.'],['Fortnite',74,16,'Una de las primeras cosas que jugamos juntos.'],['Rocket League',82,40,'Otro juego que nos dio un montón de buenos ratos.'],['Las llamadas',64,36,'Me encanta tenerte al otro lado, aunque haya más de 800 kilómetros.'],['Las conversaciones',36,32,'Contigo puedo hablar de prácticamente cualquier cosa.'],['Los consejos',12,52,'Los que me das y los que intento devolverte.'],['Las tonterías',40,60,'De estas no nos faltan, por suerte.'],['La confianza',74,68,'Me hace muy feliz poder contar contigo así.'],['Nuestra música',50,90,'Dos gustos distintos y un montón de canciones en común.']];
const C=$('cons');C.innerHTML='<svg viewBox="0 0 100 110" aria-hidden="true"><polyline points="'+E.map(e=>e[1]+','+e[2]*1.1).join(' ')+'"/></svg>';
E.forEach(e=>{const b=document.createElement('button');b.type='button';b.className='est';b.textContent=e[0];b.style.left=e[1]+'%';b.style.top=e[2]+'%';b.setAttribute('aria-pressed','false');
b.onclick=()=>{C.querySelectorAll('.est').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');$('nota').textContent=e[3]};C.appendChild(b)});
/* Museo: objetos basados únicamente en vuestra historia compartida. */
const objetosMuseo=[
  ['✉','Instagram','Por aquí empezamos a hablar después de conocernos a través de un amigo tuyo. No sé en qué momento dejó de ser una conversación cualquiera, pero me alegro de que siguiéramos hablando.'],
  ['◉','Discord','Más adelante nos pasamos a Discord y empezamos a compartir todavía más ratos. También forma parte de cómo fue creciendo lo nuestro.'],
  ['◆','Fortnite','Una de esas partidas que se convirtieron en parte de nuestra historia. No hace falta que cada recuerdo sea enorme para que me guste tenerlo aquí.'],
  ['⚽','Rocket League','Otro juego que hemos compartido durante estos años. Lo pongo en esta vitrina porque también habla de todo ese tiempo juntos.'],
  ['♫','Las llamadas','A más de 800 kilómetros, nuestras llamadas han sido otra forma de acompañarnos y contarnos cosas.'],
  ['⌖','El mapa','Cáceres y Cataluña quedan lejos en el mapa, pero la distancia no borra todo lo que hemos construido hablando y compartiendo.'],
  ['▱','La maleta','No tiene un destino ni una fecha. Solo representa esos planes que algún día podremos hacer, como viajar juntos si se da la oportunidad.'],
  ['✦','La estrella','La dejo al final porque nuestra historia no se queda en lo que ya pasó. Me hace ilusión todo lo que todavía nos queda por vivir.']
];
const museo=$('museo');
objetosMuseo.forEach(([icono,titulo,texto],i)=>{const b=document.createElement('button');b.type='button';b.className='objeto-museo';b.innerHTML=`<span aria-hidden="true">${icono}</span><strong>${titulo}</strong><small>${String(i+1).padStart(2,'0')} · abrir ficha</small>`;b.onclick=()=>{$('ficha-museo').innerHTML=`<span class="ficha-sello" aria-hidden="true">${icono}</span><div><h3>${titulo}</h3><p>${texto}</p></div>`;museo.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true')};museo.appendChild(b)});
/* Cartas para distintos momentos; los favoritos solo se guardan en este navegador. */
const cartasCalidas=[
  ['Para un día complicado','Si hoy se te está haciendo cuesta arriba, no hace falta que encuentres las palabras perfectas. Me puedes escribir tal cual, aunque solo sea para soltar un poco lo que llevas encima.'],
  ['Para desconectar un rato','Deja lo que tengas entre manos un momento, ponte algo que te apetezca y respira. No tienes que resolverlo todo ahora mismo, neni.'],
  ['Para echarte unas risas','No tengo un chiste preparado que vaya a cambiarte la vida, así que te recuerdo algo más fiable: todavía nos debemos muchas tonterías y partidas.'],
  ['Para cuando me eches de menos','Yo también tengo ganas de que algún día podamos compartir un rato sin una pantalla. Mientras tanto, aquí sigo, a un mensaje de distancia.'],
  ['Para acordarte de lo nuestro','Empezamos a hablar en 2020 y, sin planearlo, acabaste siendo alguien muy importante para mí. Me gusta que sigamos sumando años a nuestra manera.'],
  ['Para abrir porque sí','No necesitas una razón especial para leer esto: me alegro de tenerte en mi vida, Ale. Eso era todo; puedes seguir con lo tuyo.']
];
const favKey='regaloAle.cartasFavoritas';let cartasFavoritas=new Set();
try{cartasFavoritas=new Set(JSON.parse(localStorage.getItem(favKey)||'[]'))}catch{}
const cartasPanel=$('cartas-chimenea');
cartasCalidas.forEach(([titulo,texto],i)=>{const b=document.createElement('button');b.type='button';b.className='carta-opcion';b.innerHTML=`<span aria-hidden="true">✉</span><strong>${titulo}</strong><small>${cartasFavoritas.has(i)?'★ Guardada':'Abrir carta'}</small>`;b.onclick=()=>{$('carta-chimenea').innerHTML=`<div class="carta-interior"><span class="carta-sello" aria-hidden="true">✦</span><h3>${titulo}</h3><p>${texto}</p><button type="button" class="guardar-carta" aria-pressed="${cartasFavoritas.has(i)}">${cartasFavoritas.has(i)?'★ Quitar de favoritas':'☆ Guardar en favoritas'}</button></div>`;$('carta-chimenea').querySelector('.guardar-carta').onclick=ev=>{if(cartasFavoritas.has(i))cartasFavoritas.delete(i);else cartasFavoritas.add(i);try{localStorage.setItem(favKey,JSON.stringify([...cartasFavoritas]))}catch{};const saved=cartasFavoritas.has(i);ev.currentTarget.textContent=saved?'★ Quitar de favoritas':'☆ Guardar en favoritas';ev.currentTarget.setAttribute('aria-pressed',String(saved));b.querySelector('small').textContent=saved?'★ Guardada':'Abrir carta'};cartasPanel.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true')};cartasPanel.appendChild(b)});
/* Deseo opcional, guardado localmente y nunca enviado a un servidor. */
const deseoInput=$('deseo-ale'),deseoKey='regaloAle.deseo';
try{deseoInput.value=localStorage.getItem(deseoKey)||''}catch{}
$('form-deseo').onsubmit=e=>{e.preventDefault();const texto=deseoInput.value.trim();if(!texto){$('estado-deseo').textContent='Escribe algo si te apetece guardarlo; no hace falta rellenarlo.';return}try{localStorage.setItem(deseoKey,texto);$('estado-deseo').textContent='Listo, se ha quedado guardado en este navegador. No se ha enviado.'}catch{$('estado-deseo').textContent='Este navegador no permite guardarlo ahora mismo, pero puedes dejarlo escrito aquí.'}};
$('borrar-deseo').onclick=()=>{deseoInput.value='';try{localStorage.removeItem(deseoKey)}catch{};$('estado-deseo').textContent='He borrado el deseo guardado en este navegador.'};
/* Navegación por capítulos (se genera sola con las secciones que existan) */
let navHecha=false;
function nav(){if(navHecha)return;navHecha=true;const n=$('nav'),S=document.querySelectorAll('main>section[data-t]');n.innerHTML='';
const io=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting)n.querySelectorAll('a').forEach(a=>{const on=a.hash==='#'+x.target.id;a.classList.toggle('act',on);if(on)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}),{rootMargin:'-45% 0px -50% 0px',threshold:0});
S.forEach((s,i)=>{const ac=s.previousElementSibling;if(ac&&ac.classList.contains('acto')){const h=document.createElement('p');h.className='nav-acto';h.textContent=ac.querySelector('.acto-titulo').textContent.replace(/^Acto ([IVX]+)/,'Acto $1 · ');n.appendChild(h)}const a=document.createElement('a');a.href='#'+s.id;a.title=s.dataset.t;a.setAttribute('aria-label',s.dataset.t);a.innerHTML=`<span aria-hidden="true">${i===0?'✦':String(i).padStart(2,'0')}</span><span aria-hidden="true">${s.dataset.t}</span>`;n.appendChild(a);io.observe(s)})}
/* Música de fondo: reproductor oficial de YouTube; el audio no empieza antes del primer toque. */
const VIDEO_ID='YTRupZm8Zjg';let player=null,apiCargando=false,quiereMusica=false,sonidoActivo=true,musicaSonando=false,avisoMusica=null;
function pedirToque(){/* Plan B: si el navegador no deja sonar sin tocar el propio vídeo, lo enseño pequeñito para que se pueda tocar. */
  $('musica').classList.add('necesita-toque');$('musica-aviso').hidden=false;$('play-music').textContent='▶';$('play-music').setAttribute('aria-label','Activar música');$('music-status').textContent='Toca el vídeo una vez para que empiece a sonar'}
function musicaEnMarcha(){musicaSonando=true;clearTimeout(avisoMusica);$('musica').classList.remove('necesita-toque');$('musica').classList.add('sonando');$('musica-aviso').hidden=true}
function crearPlayer(){
  if(!quiereMusica||player||!window.YT||!window.YT.Player)return;
  player=new YT.Player('yt-player',{width:'200',height:'200',videoId:VIDEO_ID,
    playerVars:{autoplay:1,controls:1,playsinline:1,loop:1,playlist:VIDEO_ID,rel:0,enablejsapi:1,origin:location.origin},
    events:{
      onReady:e=>{e.target.setVolume(+$('volumen').value);e.target.unMute();e.target.playVideo();avisoMusica=setTimeout(()=>{if(!musicaSonando)pedirToque()},4500)},
      onStateChange:e=>{if(e.data===1){musicaEnMarcha();$('play-music').textContent='Ⅱ';$('play-music').setAttribute('aria-label','Pausar música');$('music-status').textContent='La música está sonando'}else if(e.data===2){$('musica').classList.remove('sonando');$('play-music').textContent='▶';$('play-music').setAttribute('aria-label','Reanudar música');$('music-status').textContent='La música está pausada'}},
      onAutoplayBlocked:pedirToque,
      onError:()=>{$('music-status').textContent='No se ha podido cargar la canción. Puedes probar de nuevo con el control de música';$('play-music').textContent='▶';$('play-music').setAttribute('aria-label','Reintentar música')}
    }
  });
}
window.alternarMusica=()=>{if(!player||!player.getPlayerState){iniciarMusica();return 'Empieza a sonar.'}$('play-music').click();return player.getPlayerState()===1?'La he parado. Vuelve a tocarlo cuando quieras.':'Ya suena.'};
function cargarApiYouTube(){
  if(apiCargando)return;apiCargando=true;
  window.onYouTubeIframeAPIReady=crearPlayer;
  const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.async=true;document.head.appendChild(s);
}
function iniciarMusica(){ $('musica').hidden=false;quiereMusica=true;crearPlayer(); }
cargarApiYouTube();
$('play-music').onclick=()=>{if(!player||!player.getPlayerState)return;if(player.getPlayerState()===1){player.pauseVideo();$('play-music').textContent='▶';$('play-music').setAttribute('aria-label','Reanudar música')}else{player.playVideo();$('play-music').textContent='Ⅱ';$('play-music').setAttribute('aria-label','Pausar música')}};
$('mute-music').onclick=()=>{if(!player||!player.mute)return;sonidoActivo=!sonidoActivo;$('mute-music').classList.toggle('silenciado',!sonidoActivo);if(sonidoActivo){player.unMute();$('mute-music').setAttribute('aria-label','Silenciar música')}else{player.mute();$('mute-music').setAttribute('aria-label','Activar sonido')}};
$('volumen').oninput=e=>{if(player&&player.setVolume){player.setVolume(+e.target.value);if(+e.target.value===0)player.mute();else if(sonidoActivo)player.unMute()}};
/* Apertura del regalo */
let bombillasMapa=false;
$('abrir').onclick=()=>{const b=document.body;if(b.classList.contains('abriendo'))return;try{iniciarMusica()}catch(e){console.warn('Música',e)}b.classList.add('abriendo');
setTimeout(()=>{b.classList.remove('cerrado','abriendo');b.classList.add('abierto');try{nav()}catch(e){console.warn('Índice',e)}
try{if(!bombillasMapa){bombillasMapa=true;document.querySelectorAll('#c4 svg[data-g]').forEach(bombillas)}}catch(e){console.warn('Bombillas',e)}
const t=$('c2');t.scrollIntoView({behavior:'auto'});t.querySelector('h2').focus({preventScroll:true})},rm?0:2600)};
window.regaloListo=true;
$('reabrir').onclick=()=>{document.body.classList.remove('abierto');document.body.classList.add('cerrado');scrollTo(0,0);$('abrir').focus()};
/* Capítulo 5: archivo de mensajes (textos tal cual, sin corregir) */
const T=(f,t,s)=>`<div class="tarj"><time>${f}</time>${s?`<small>${s}</small>`:''}${[].concat(t).map(x=>`<p>«${x}»</p>`).join('')}</div>`;
$('deLex').innerHTML=[['23/04/2025','Para ti bb','Un dibujo con rosas'],['23/04/2025','mi rosa para ute’'],['02/02/2025','tienes tantas emociones y energías en ese cuerpito'],['20/11/2024','serías mi trocito de cora fav'],['19/11/2024','siempre estará esa miniale conmigo']].map(a=>T(...a)).join('');
$('deAle').innerHTML=[['01/09/2026','LEX ERES DE LO MEJOR QUE TENGO EN MI VIDA'],['24/06/2026','Que eres mi cable a tierra de la España que pronuncia letras sabes'],['14/06/2026',['MÁS DE LO QIE PIENSAS','TE QUIERO UN MONTÓN','MUCHÍSIMAS GRACIAS']],['03/05/2026','o sea yo acudía (aún lo hago eh) a ti para cualquier mierda, cualquier cosas ahí estaba yo para preguntarte'],['14/03/2026','es que para mí eres eso, mi día a día, te lo cuento todo'],['28/02/2026','Y me alegro que más gente se de cuenta de la suerte que tengo yo, de tenerte a mi lado'],['07/01/2026','Ni tú tampoco te haces a la idea de lo que significas para mí… hemos creado algo tan real y tan bonito cuando realmente es imposible, porque a distancia las cosas son más complicadas, que a día de hoy me conoces mejor que alguien que está IRL','En respuesta a: «es que tu no te puedes hacer a la idea de lo importante que eres para mi»'],['21/10/2025',['Y ojalá lo viera todo el mundo','No te menos precies tu','Y CLARO QUE ERES EL MEJOR']]].map(a=>T(...a)).join('');
/* Capítulo 8: la carta */
$('sobre').onclick=e=>{$('carta').classList.add('abierta');e.currentTarget.setAttribute('aria-expanded','true');$('papel').focus()};
/* Calendario: doce mensajes que Ale puede abrir en el orden que quiera. */
const sorpresas=[
['Un deseo de Navidad','Ojalá estas fiestas te dejen descansar, reírte mucho y estar con gente que te haga sentir bien.'],
['Desde 2020','Me sigue haciendo gracia pensar que todo empezó porque un amigo tuyo nos presentó y que, sin buscarlo, acabaste siendo alguien tan importante para mí.'],
['Nuestra música','Tú con Marina y Alba Reche, yo con YSY A y Duki, y una playlist compartida en medio. Me gusta mucho esa mezcla tan nuestra.'],
['Una cosa que valoro','Me gusta que contigo puedo hablar con confianza y ser yo, incluso cuando no tengo nada especialmente interesante que contar.'],
['Una pequeña verdad','Seis años después seguimos encontrando cosas de las que hablar. No está nada mal para dos personas que empezaron hablando por Instagram.'],
['Un plan pendiente','Algún día nos tocará cambiar las llamadas por una conversación en persona. Sin prisa, pero con muchas ganas.'],
['Por si se te olvida','Eres una parte muy importante de mi vida, Ale. No hace falta que hagas nada especial para que sea así.'],
['Un abrazo desde aquí','Te mando uno de esos abrazos que no llegan por la pantalla, pero que van con todo el cariño igualmente.'],
['Para escuchar','Te dejo nuestra playlist a mano por si hoy te apetece poner algo de música y dejar que suene.'],
['Para el año que viene','Ojalá tengas un año con ratos tranquilos, cosas que te ilusionen y más motivos para reírte de los que puedas contar.'],
['Un secreto pequeño','Aunque estemos lejos, muchas veces formas parte de mi día a día más de lo que probablemente imaginas.'],
['El regalo de verdad','Lo mejor de todo esto no es la página: es tener una amistad que empezó en 2020 y que todavía sigue sumando capítulos.']
];
const calendario=$('calendario'),cajaSorpresa=$('sorpresa-abierta'),descubiertas=new Set();
sorpresas.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.className='dia-sorpresa';b.textContent=String(i+1).padStart(2,'0');b.setAttribute('aria-label',`Abrir sorpresa ${i+1}`);b.onclick=()=>{descubiertas.add(i);b.classList.add('descubierta');b.setAttribute('aria-pressed','true');$('contador-sorpresas').textContent=descubiertas.size;$('sorpresa-numero').textContent=`Sorpresa ${i+1} de 12`;$('sorpresa-titulo').textContent=s[0];$('sorpresa-texto').textContent=s[1];cajaSorpresa.hidden=false};calendario.appendChild(b)});
$('cerrar-sorpresa').onclick=()=>{cajaSorpresa.hidden=true};
/* Adornos del árbol: mensajes breves basados en vuestra historia real. */
const mensajesArbol=['Desde Instagram hasta aquí, me alegro mucho de que empezáramos a hablar.','Discord guarda una parte muy nuestra de estos años.','Las partidas de Fortnite también forman parte de nuestra historia.','Rocket League: otra excusa estupenda para compartir un rato.','Me gusta que nuestras llamadas puedan convertir un día normal en uno mejor.','Seis años después, aquí seguimos, y eso me hace mucha ilusión.'];
const adornosVistos=new Set();
document.querySelectorAll('.adorno').forEach((b,i)=>b.onclick=()=>{$('mensaje-arbol').textContent=mensajesArbol[i];b.classList.add('iluminado');adornosVistos.add(i);if(adornosVistos.size===mensajesArbol.length)$('mensaje-arbol').textContent='Y si junto todas estas luces, lo que queda es esto: me alegro muchísimo de que seas parte de mi vida, Ale.'});
/* Mensajes para volver cuando apetezca. */
const mensajitos=['Si hoy ha sido un día de esos, no hace falta que me lo cuentes perfecto. Escríbeme como te salga.','No tienes que poder con todo a la vez, neni. Si te apetece hablar, aquí estoy.','Te mando una distracción en forma de recordatorio: tenemos una playlist para poner cualquier cosa y desconectar un rato.','Me alegra que hoy estés contenta. Disfrútalo mucho, que te lo mereces.','Si te entran dudas, acuérdate de que no tienes que resolverlo todo ahora mismo. Podemos hablarlo cuando quieras.','No estás sola con lo que te pase, peque. Aunque estemos lejos, puedes escribirme.','Vengo a recordarte que eres muy graciosa y que nuestras tonterías tienen bastante mérito.','Si echas de menos tenerme cerca, yo también tengo ganas de que algún día podamos compartir tiempo sin una pantalla.','Un empujoncito pequeño: ve paso a paso, que no tienes que llegar a todo hoy.','Por aquí sigue tu bestie, a un mensaje de distancia.'];
$('otro-mensaje').onclick=()=>{let i=Math.floor(Math.random()*mensajitos.length);if(mensajitos.length>1&&$('tarjeta-mensaje').dataset.ultimo===String(i))i=(i+1)%mensajitos.length;$('tarjeta-mensaje').dataset.ultimo=i;$('tarjeta-mensaje').textContent=mensajitos[i]};

/* Película breve controlable: funciona sin recursos externos ni bloquear el resto del regalo. */
const escenasCine=[
  ['Una noche de diciembre','La ciudad está tranquila, las ventanas empiezan a encenderse y por aquí también guardo una sorpresa para ti.'],
  ['Dos lugares','Tú en Cáceres y yo en Cataluña. Cada uno en su sitio, con más de 800 kilómetros entre medias.'],
  ['Una conexión','Con el tiempo, entre mensajes, llamadas y partidas, fuimos haciendo un hueco para el otro en el día a día.'],
  ['Cosas que ya son nuestras','Instagram, Discord, Fortnite, Rocket League y todas esas conversaciones que fueron haciendo camino.'],
  ['Lo que sigue','No sé qué será lo próximo que compartamos, pero me hace ilusión que todavía queden historias por estrenar. Feliz Navidad, Ale.']
];
let escenaActual=0,relojCine=null;
function pintarEscena(){const escena=escenasCine[escenaActual];$('cine-numero').textContent=`Escena ${escenaActual+1} de ${escenasCine.length}`;$('cine-titulo').textContent=escena[0];$('cine-texto').textContent=escena[1];$('escena-cine').className=`escena-cine escena-${escenaActual}`}
function detenerCine(mensaje){clearInterval(relojCine);relojCine=null;$('cine-pausar').disabled=true;$('cine-reproducir').textContent=escenaActual===escenasCine.length-1?'Volver a ver':'Continuar';$('cine-estado').textContent=mensaje}
function avanzarCine(){if(escenaActual<escenasCine.length-1){escenaActual++;pintarEscena()}else detenerCine('Fin de la película. Si te apetece, puedes volver a verla.')}
$('cine-reproducir').onclick=()=>{if(relojCine)return;if(escenaActual===escenasCine.length-1){escenaActual=0;pintarEscena()}$('cine-pausar').disabled=false;$('cine-reproducir').textContent='En reproducción…';$('cine-estado').textContent='La película sigue; puedes pausarla o saltar de escena.';relojCine=setInterval(avanzarCine,4200)};
$('cine-pausar').onclick=()=>{if(relojCine){clearInterval(relojCine);relojCine=null;$('cine-pausar').textContent='Continuar';$('cine-reproducir').textContent='Reanudar';$('cine-estado').textContent='Pausada. Puedes continuar desde cualquiera de los dos controles.'}else{$('cine-pausar').textContent='Pausar';$('cine-reproducir').click()}};
$('cine-saltar').onclick=()=>{if(!relojCine){if(escenaActual<escenasCine.length-1){escenaActual++;pintarEscena();$('cine-estado').textContent='Has pasado a la escena siguiente.'}return}avanzarCine()};
$('cine-reiniciar').onclick=()=>{clearInterval(relojCine);relojCine=null;escenaActual=0;pintarEscena();$('cine-pausar').textContent='Pausar';$('cine-pausar').disabled=true;$('cine-reproducir').textContent='Ver la película';$('cine-estado').textContent='Dura unos segundos y puedes pararla cuando quieras.'};

/* Relato ramificado independiente: las rutas cambian, todos los finales son cálidos. */
const relatoNodos={
  inicio:{texto:'Al salir a dar una vuelta, Ale ve que una hilera de luces navideñas dobla por una calle que no había mirado antes. ¿Qué hace?',opciones:[['Entrar en una tienda que sigue abierta','tienda'],['Seguir las luces por la calle','luces'],['Pararse a escuchar una canción que viene de una ventana','ventana']]},
  tienda:{texto:'Dentro hay adornos hechos a mano y una campanilla que suena cada vez que se abre la puerta. La dependienta le enseña una caja de piezas de colores.',opciones:[['Elegir una pieza dorada','final-creativo'],['Preguntar por las luces de la calle','cruce']]},
  luces:{texto:'Las luces llevan hasta una placita pequeña. No hay nadie, solo nieve suave y varias ventanas encendidas.',opciones:[['Mirar qué hay al otro lado de la plaza','cruce'],['Sentarse un minuto y disfrutar del silencio','final-calma']]},
  ventana:{texto:'La canción termina justo cuando una estrella cruza el cielo. Desde la ventana, alguien deja una lámpara encendida.',opciones:[['Seguir la dirección de la estrella','cruce'],['Quedarse un poco más escuchando','final-musica']]},
  cruce:{texto:'Las tres calles vuelven a encontrarse en el mismo sitio. Parece que esta noche tenía ganas de que Ale llegara hasta aquí.',opciones:[['Seguir el camino iluminado','final-luces'],['Volver a casa con una historia nueva','final-casa']]},
  'final-creativo':{texto:'La pieza dorada encaja en el adorno y refleja las luces de la tienda. Ale se lo lleva como recuerdo de una noche que empezó por pura curiosidad. Y yo me quedo con esta idea: algunas cosas bonitas empiezan así, sin planearlas.',final:true},
  'final-calma':{texto:'Ale se queda un rato mirando cómo cae la nieve. No pasa nada extraordinario, y justo por eso la noche se siente bien. A veces un momento tranquilo ya es un plan estupendo.',final:true},
  'final-musica':{texto:'La canción se queda un rato dando vueltas en la cabeza mientras Ale vuelve a casa. Hay noches que mejoran con una melodía y sin ninguna prisa.',final:true},
  'final-luces':{texto:'El camino termina en un pequeño mirador desde el que se ven todas las ventanas encendidas. La ciudad parece menos grande cuando se mira con calma.',final:true},
  'final-casa':{texto:'De vuelta en casa, Ale guarda la historia de esa vuelta inesperada. No era una gran aventura, pero sí una de esas noches que dejan buen cuerpo.',final:true}
};
function mostrarRelato(clave){const n=relatoNodos[clave];$('relato-texto').textContent=n.texto;$('relato').querySelector('.relato-capitulo').textContent=n.final?'Final de esta ruta':'Una noche cualquiera';const cont=$('relato-opciones');cont.replaceChildren();if(n.final){const p=document.createElement('p');p.className='relato-dedicatoria';p.textContent='Y colorín colorado no, que todavía nos quedan un montón de cosas por vivir. Esta aventura solo era una excusa para regalarte un rato distinto, Ale.';cont.appendChild(p);return}n.opciones.forEach(([etiqueta,siguiente])=>{const b=document.createElement('button');b.type='button';b.className='opcion-relato';b.textContent=etiqueta;b.onclick=()=>mostrarRelato(siguiente);cont.appendChild(b)})}
mostrarRelato('inicio');$('relato-reiniciar').onclick=()=>mostrarRelato('inicio');

/* Taller de copos SVG-like en Canvas: vista previa, guardado local y PNG real. */
const lienzoCopo=$('lienzo-copo'),ctxCopo=lienzoCopo.getContext('2d'),brazosCopo=$('copo-brazos'),colorCopo=$('copo-color'),detalleCopo=$('copo-detalle');
const copoKey='regaloAle.copo';
function dibujarCopo(){const n=+brazosCopo.value,det=+detalleCopo.value,color=colorCopo.value,w=lienzoCopo.width,h=lienzoCopo.height,cx=w/2,cy=h/2,r=225;ctxCopo.clearRect(0,0,w,h);ctxCopo.save();ctxCopo.translate(cx,cy);ctxCopo.strokeStyle=color;ctxCopo.fillStyle=color;ctxCopo.lineWidth=2.4;ctxCopo.lineCap='round';ctxCopo.shadowColor=color;ctxCopo.shadowBlur=12;
  for(let i=0;i<n;i++){ctxCopo.save();ctxCopo.rotate(i*Math.PI*2/n);ctxCopo.beginPath();ctxCopo.moveTo(0,0);ctxCopo.lineTo(0,-r);ctxCopo.stroke();
    for(let j=1;j<=det;j++){const y=-r*(.24+j*.12),l=22+(det-j)*4;ctxCopo.beginPath();ctxCopo.moveTo(0,y);ctxCopo.lineTo(-l,y-l*.72);ctxCopo.moveTo(0,y);ctxCopo.lineTo(l,y-l*.72);ctxCopo.stroke()}
    ctxCopo.beginPath();ctxCopo.arc(0,-r,5+det,0,Math.PI*2);ctxCopo.fill();ctxCopo.restore()}
  ctxCopo.beginPath();ctxCopo.arc(0,0,10,0,Math.PI*2);ctxCopo.fill();ctxCopo.restore();$('copo-brazos-valor').value=n}
[brazosCopo,colorCopo,detalleCopo].forEach(x=>x.addEventListener('input',dibujarCopo));
try{const guardado=JSON.parse(localStorage.getItem(copoKey)||'null');if(guardado){brazosCopo.value=guardado.brazos;colorCopo.value=guardado.color;detalleCopo.value=guardado.detalles;$('estado-copo').textContent='He recuperado el último diseño guardado en este navegador.'}}catch{}
dibujarCopo();
$('guardar-copo').onclick=()=>{try{localStorage.setItem(copoKey,JSON.stringify({brazos:+brazosCopo.value,color:colorCopo.value,detalles:+detalleCopo.value}));$('estado-copo').textContent='Diseño guardado en este navegador. Puedes volver y seguir cambiándolo.'}catch{$('estado-copo').textContent='No se pudo guardar en este navegador, pero puedes descargar el PNG.'}};
$('descargar-copo').onclick=()=>{lienzoCopo.toBlob(blob=>{if(!blob){$('estado-copo').textContent='No se ha podido crear la imagen en este navegador.';return}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='copo-de-nieve-ale.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('estado-copo').textContent='Ya tienes tu copo descargado en PNG.'},'image/png')};

/* ════════════════════════════════════════════════════════════════
   EXPANSIÓN MASIVA — Lógica interactiva c20–c35, Logros y Extras
   ════════════════════════════════════════════════════════════════ */

/* Helper Confetti */
function lanzarConfetti(n=35,colores){
  if(rm) return;
  for(let i=0;i<n;i++){
    const c=document.createElement('div');
    c.className='confetti';
    c.style.setProperty('--left',Math.random()*100+'%');
    c.style.setProperty('--dur',(Math.random()*2+2)+'s');
    c.style.setProperty('--rot',(Math.random()*1080)+'deg');
    const paleta=colores||['#e3c58a','#d9c3ff','#f6f1e7','#f2b8c6','#b9a8e6','#dfe3ee'];
    c.style.background=paleta[Math.floor(Math.random()*paleta.length)];
    document.body.appendChild(c);
    setTimeout(()=>c.remove(),4000);
  }
}

/* Sistema de Logros */
const logrosKey='regaloAle.logros';
let misLogros=new Set();
try{misLogros=new Set(JSON.parse(localStorage.getItem(logrosKey)||'[]'))}catch{}
function actualizarLogrosUI(){
  const num=$('contador-logros-num');
  const ids=[...document.querySelectorAll('.item-logro')].map(x=>x.id);
  if(num) num.textContent=`${[...misLogros].filter(id=>ids.includes(id)).length}/${ids.length}`;
  misLogros.forEach(id=>{
    const el=$(id);
    if(el) el.classList.add('desbloqueado');
  });
}
function desbloquearLogro(id){
  if(!misLogros.has(id)){
    misLogros.add(id);
    try{localStorage.setItem(logrosKey,JSON.stringify([...misLogros]))}catch{}
    actualizarLogrosUI();
    lanzarConfetti(15);
    const el=$(id),aviso=document.createElement('div');aviso.className='aviso-logro';aviso.setAttribute('role','status');
    aviso.innerHTML=`<span>${el?.querySelector('.logro-icono')?.textContent||'✦'}</span><div><small>Logro desbloqueado</small><strong>${el?.querySelector('strong')?.textContent||''}</strong></div>`;
    document.body.appendChild(aviso);setTimeout(()=>aviso.remove(),3800);
  }
}
actualizarLogrosUI();
if($('btn-abrir-logros')&&$('modal-logros')){
  $('btn-abrir-logros').onclick=()=>{
    const m=$('modal-logros');
    m.hidden=!m.hidden;
    $('btn-abrir-logros').setAttribute('aria-expanded',String(!m.hidden));
  };
  $('btn-cerrar-logros').onclick=()=>{
    $('modal-logros').hidden=true;
    $('btn-abrir-logros').setAttribute('aria-expanded','false');
  };
}

/* c20 — 800 km no son suficientes */
const btnPulso=$('btn-pulso-distancia'),hiloGrafico=$('hilo-grafico'),estadoPulso=$('estado-pulso-distancia');
if(btnPulso&&hiloGrafico){
  btnPulso.onclick=()=>{
    hiloGrafico.classList.add('pulso-activo');
    if(estadoPulso) estadoPulso.textContent='✦ Conexión enviada: 800 km recorridos en 0.001s. El cariño llega directo a Cáceres.';
    lanzarConfetti(12);
    setTimeout(()=>hiloGrafico.classList.remove('pulso-activo'),3000);
  };
}

/* c21 — Flip Cards */
document.querySelectorAll('.flip-card').forEach(card=>{
  const girar=()=>{
    card.classList.toggle('flipped');
  };
  card.onclick=girar;
  card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();girar();}};
});

/* c22 — Cápsula del tiempo */
const capsulaCont=$('capsula-container'),capsulaContenido=$('capsula-contenido'),abrirCapsula=$('abrir-capsula'),selloCapsula=$('sello-capsula');
const capsulaKey='regaloAle.capsulaAbierta';
function activarCapsula(){
  if(!capsulaContenido) return;
  capsulaContenido.hidden=false;
  if(capsulaCont) capsulaCont.classList.add('capsula-abierta');
  desbloquearLogro('logro-capsula');
  try{localStorage.setItem(capsulaKey,'true')}catch{}
}
if(abrirCapsula) abrirCapsula.onclick=activarCapsula;
if(selloCapsula){
  selloCapsula.onclick=activarCapsula;
  selloCapsula.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activarCapsula();}};
}
try{if(localStorage.getItem(capsulaKey)==='true') activarCapsula()}catch{}

const notaCapsulaInput=$('nota-capsula-ale'),guardarNotaCapsulaBtn=$('guardar-nota-capsula'),estadoNotaCapsula=$('estado-nota-capsula');
const notaCapsulaKey='regaloAle.notaCapsula';
try{if(notaCapsulaInput&&localStorage.getItem(notaCapsulaKey)) notaCapsulaInput.value=localStorage.getItem(notaCapsulaKey)}catch{}
if(guardarNotaCapsulaBtn&&notaCapsulaInput){
  guardarNotaCapsulaBtn.onclick=()=>{
    const txt=notaCapsulaInput.value.trim();
    if(!txt){if(estadoNotaCapsula) estadoNotaCapsula.textContent='Escribe unas palabras para guardar.';return;}
    try{localStorage.setItem(notaCapsulaKey,txt);if(estadoNotaCapsula) estadoNotaCapsula.textContent='✓ Guardado dentro de la cápsula para 2027.';lanzarConfetti(8);}catch{}
  };
}

/* c23 — Promesas de amistad */
const promesasKey='regaloAle.promesasGuardadas';
let promesasGuardadas=new Set();
try{promesasGuardadas=new Set(JSON.parse(localStorage.getItem(promesasKey)||'[]'))}catch{}
const botonesPromesas=document.querySelectorAll('.promesa-postit');
function actualizarContadorPromesas(){
  if($('contador-promesas')) $('contador-promesas').textContent=promesasGuardadas.size;
}
botonesPromesas.forEach(btn=>{
  const id=btn.dataset.promesa;
  if(promesasGuardadas.has(id)){
    btn.classList.add('guardada');
    const badge=btn.querySelector('.promesa-guardada');
    if(badge) badge.hidden=false;
  }
  btn.onclick=()=>{
    if(promesasGuardadas.has(id)){
      promesasGuardadas.delete(id);
      btn.classList.remove('guardada');
      const badge=btn.querySelector('.promesa-guardada');
      if(badge) badge.hidden=true;
    }else{
      promesasGuardadas.add(id);
      btn.classList.add('guardada');
      const badge=btn.querySelector('.promesa-guardada');
      if(badge) badge.hidden=false;
      lanzarConfetti(6);
    }
    try{localStorage.setItem(promesasKey,JSON.stringify([...promesasGuardadas]))}catch{}
    actualizarContadorPromesas();
  };
});
actualizarContadorPromesas();

/* c24 — Quiz interactivo */
const quizExplicaciones=[
  'Empezamos a hablar porque un amigo tuyo nos presentó por Instagram en 2020. Quién nos iba a decir todo lo que vendría después.',
  '2020: el año en que todo comenzó y que dio inicio a esta amistad tan especial.',
  'Discord: nuestro refugio diario para partidas, charlas interminables y risas.',
  'Fortnite y Rocket League: dos juegos donde compartimos horas y anécdotas inolvidables.',
  'Cataluña: aquí tienes a tu bestie siempre al otro lado de la pantalla.',
  'Cáceres: la tierra de mi persona favorita de internet.',
  'Más de 800 kilómetros que nunca han podido con nosotros.',
  '«Lo transmites así»: tres palabras tuyas que guardo en el corazón.'
];
const preguntasQuiz=document.querySelectorAll('.quiz-pregunta');
let preguntaActual=0,puntosQuiz=0;
preguntasQuiz.forEach((preg,idx)=>{
  const opciones=preg.querySelectorAll('.quiz-opcion');
  const correcta=+preg.dataset.correcta;
  const feedback=preg.querySelector('.quiz-feedback');
  opciones.forEach(btn=>{
    btn.onclick=()=>{
      opciones.forEach(b=>b.disabled=true);
      const elegida=+btn.dataset.idx;
      if(elegida===correcta){
        btn.classList.add('correcta');
        puntosQuiz++;
        if(feedback){feedback.textContent='¡Exacto! ✦ '+quizExplicaciones[idx];feedback.hidden=false;}
      }else{
        btn.classList.add('incorrecta');
        opciones[correcta].classList.add('correcta');
        if(feedback){feedback.textContent='¡Casi! ✦ '+quizExplicaciones[idx];feedback.hidden=false;}
      }
      setTimeout(()=>{
        preg.classList.remove('activa');
        preguntaActual++;
        const barra=$('quiz-barra');
        if(barra) barra.style.width=`${((preguntaActual+1)/preguntasQuiz.length)*100}%`;
        if(preguntaActual<preguntasQuiz.length){
          preguntasQuiz[preguntaActual].classList.add('activa');
        }else{
          const res=$('quiz-resultado');
          if(res){
            res.hidden=false;
            res.innerHTML=`<h3>¡Test completado! ✦</h3><p>Has acertado <strong>${puntosQuiz}</strong> de 8 preguntas.</p><p>${puntosQuiz>=7?'¡Me conoces mejor que nadie en el mundo! Tienes la matrícula de honor de mejores amigos. :)':puntosQuiz>=5?'¡Muy bien, neni! Se nota que nos conocemos desde hace seis años.':'¡No pasa nada! Lo importante es que lo hemos vivido juntos y nos queda mucho más por recordar.'}</p>`;
          }
          const repetir=document.createElement('button');repetir.type='button';repetir.className='btn btn-secundario';repetir.textContent='Repetir el test';
          repetir.onclick=()=>{preguntaActual=0;puntosQuiz=0;res.hidden=true;res.innerHTML='';preguntasQuiz.forEach((p,k)=>{p.classList.toggle('activa',k===0);p.querySelectorAll('.quiz-opcion').forEach(o=>{o.disabled=false;o.classList.remove('correcta','incorrecta')});const fb=p.querySelector('.quiz-feedback');fb.hidden=true;fb.textContent=''});$('quiz-barra').style.width=`${100/preguntasQuiz.length}%`;preguntasQuiz[0].querySelector('.quiz-opcion').focus()};
          if(res)res.appendChild(repetir);
          desbloquearLogro('logro-quiz');
          lanzarConfetti(30);
        }
      },1800);
    };
  });
});

/* c25 — Ruleta de sorpresas */
const premiosRuleta=[
  ['🎄 Regalo especial','Vale por una llamada nocturna sin límite de tiempo cuando tú quieras.'],
  ['⭐ Cumplido sincero','Eres de las personas más auténticas, leales y divertidas que tengo en mi vida.'],
  ['❄️ Abrazo recargado','Te mando un abrazo apretado desde Cataluña que cruza los 800 kilómetros.'],
  ['🎁 Vale canjeable','Tienes derecho a elegir la próxima película que veamos juntos online.'],
  ['✦ Secreto revelado','A veces releo nuestros mensajes guardados cuando necesito recordar cosas bonitas.'],
  ['🎅 Mimo navideño','Estoy tremendamente orgulloso de ti y de cómo superas cada obstáculo.'],
  ['🦌 Risa compartida','Tu risa y tu acento extremeño son patrimonio de la humanidad.'],
  ['🔔 Canción dedicada','Ponte un tema de Marina Reche sabiendo que tu bestie se acuerda de ti.']
];
const wheel=$('ruleta-wheel'),btnGirar=$('girar-ruleta'),resRuleta=$('resultado-ruleta');
let rotacionTotal=0,girandoRuleta=false;
if(btnGirar&&wheel){
  btnGirar.onclick=()=>{
    if(girandoRuleta) return;
    girandoRuleta=true;
    btnGirar.disabled=true;
    if(resRuleta) resRuleta.hidden=true;
    const indice=Math.floor(Math.random()*premiosRuleta.length);
    const anguloPorSegmento=360/premiosRuleta.length;
    /* La casilla i ocupa de i·45° a i·45°+45° (0° = derecha); la flecha está arriba (270°). */
    const objetivo=((270-(indice+.5)*anguloPorSegmento)%360+360)%360;
    const actual=((rotacionTotal%360)+360)%360;
    rotacionTotal+=5*360+((objetivo-actual+360)%360);
    wheel.style.transform=`rotate(${rotacionTotal}deg)`;
    setTimeout(()=>{
      girandoRuleta=false;
      btnGirar.disabled=false;
      const premio=premiosRuleta[indice];
      if(resRuleta){
        resRuleta.hidden=false;
        resRuleta.innerHTML=`<h3>${premio[0]}</h3><p>${premio[1]}</p>`;
      }
      lanzarConfetti(18);
    },rm?50:3600);
  };
}

/* c26 — Búsqueda del tesoro */
const pistasKey='regaloAle.pistasTesoro';
let pistasEncontradas=new Set();
try{pistasEncontradas=new Set(JSON.parse(localStorage.getItem(pistasKey)||'[]'))}catch{}
function actualizarPistasUI(){
  document.querySelectorAll('.indicador-pista').forEach(ind=>{
    const p=ind.dataset.pista;
    if(pistasEncontradas.has(p)){
      ind.classList.add('encontrada');
      const st=ind.querySelector('.pista-estado');
      if(st) st.textContent='✦';
    }
  });
  if(pistasEncontradas.size>=5){
    const tf=$('tesoro-final');
    if(tf) tf.hidden=false;
    desbloquearLogro('logro-tesoro');
  }
}
document.querySelectorAll('.pista-tesoro').forEach(btn=>{
  const num=btn.dataset.pista;
  btn.onclick=()=>{
    if(!pistasEncontradas.has(num)){
      pistasEncontradas.add(num);
      try{localStorage.setItem(pistasKey,JSON.stringify([...pistasEncontradas]))}catch{}
      btn.style.opacity='1';
      btn.style.color='#ffe2a0';
      actualizarPistasUI();
      lanzarConfetti(12);
      const secDestino=$('c26');
      if(secDestino) secDestino.scrollIntoView({behavior:rm?'auto':'smooth'});
    }
  };
});
actualizarPistasUI();

/* c27 — Máquina de recuerdos */
const simbolosMaquina=['🎮','💬','✦','❄️','⭐','♫','☕','🍕'];
const anecdotasMaquina=[
  'Nuestras primeras partidas a Fortnite donde nos reíamos por cualquier tontería.',
  'Cuando me llamaste tu cable a tierra: una de las cosas más bonitas que me han dicho jamás.',
  'Las llamadas en Discord que empezaban con un "solo 5 minutos" y duraban 4 horas.',
  'El mensaje del 13 de octubre que guardo como un tesoro: "Lo transmites así".',
  'Cuando me compartes tus canciones de Marina Reche con toda tu ilusión.',
  'Los días en que con solo un mensaje me alegras el día por completo.'
];
const btnTirarMaq=$('tirar-maquina'),resMaq=$('resultado-maquina');
if(btnTirarMaq){
  btnTirarMaq.onclick=()=>{
    btnTirarMaq.disabled=true;
    const r1=$('rodillo-1')?.querySelector('.simbolo-rodillo');
    const r2=$('rodillo-2')?.querySelector('.simbolo-rodillo');
    const r3=$('rodillo-3')?.querySelector('.simbolo-rodillo');
    if(!r1||!r2||!r3) return;
    let i=0;
    const intervalo=setInterval(()=>{
      r1.textContent=simbolosMaquina[Math.floor(Math.random()*simbolosMaquina.length)];
      r2.textContent=simbolosMaquina[Math.floor(Math.random()*simbolosMaquina.length)];
      r3.textContent=simbolosMaquina[Math.floor(Math.random()*simbolosMaquina.length)];
      i++;
      if(i>12){
        clearInterval(intervalo);
        const s1=simbolosMaquina[Math.floor(Math.random()*simbolosMaquina.length)];
        const s2=(Math.random()>.4)?s1:simbolosMaquina[Math.floor(Math.random()*simbolosMaquina.length)];
        const s3=(s1===s2&&Math.random()>.5)?s1:simbolosMaquina[Math.floor(Math.random()*simbolosMaquina.length)];
        r1.textContent=s1;r2.textContent=s2;r3.textContent=s3;
        btnTirarMaq.disabled=false;
        if(s1===s2&&s2===s3){
          if(resMaq) resMaq.innerHTML='<strong>¡¡JACKPOT DE MEJORES AMIGOS!! ✦✦✦</strong><br>Premio supremo: un abrazo de 10 minutos el día que nos veamos.';
          lanzarConfetti(35);
        }else{
          const anec=anecdotasMaquina[Math.floor(Math.random()*anecdotasMaquina.length)];
          if(resMaq) resMaq.textContent='«'+anec+'»';
        }
      }
    },80);
  };
}

/* c28 — Cajas de regalos digitales */
const cajasKey='regaloAle.cajasAbiertas';
let cajasAbiertas=new Set();
try{cajasAbiertas=new Set(JSON.parse(localStorage.getItem(cajasKey)||'[]'))}catch{}
const botonesCajas=document.querySelectorAll('.cajita-regalo');
function checkTodasCajas(){
  if(cajasAbiertas.size>=botonesCajas.length) desbloquearLogro('logro-cajas');
}
botonesCajas.forEach(caja=>{
  const id=caja.dataset.caja;
  if(cajasAbiertas.has(id)){
    caja.classList.add('abierta');
    caja.setAttribute('aria-expanded','true');
    const cont=caja.querySelector('.regalo-contenido');
    if(cont) cont.hidden=false;
  }
  caja.onclick=()=>{
    caja.classList.toggle('abierta');
    const abierta=caja.classList.contains('abierta');
    caja.setAttribute('aria-expanded',String(abierta));
    const cont=caja.querySelector('.regalo-contenido');
    if(cont) cont.hidden=!abierta;
    if(abierta){
      cajasAbiertas.add(id);
      lanzarConfetti(10);
    }else{
      cajasAbiertas.delete(id);
    }
    try{localStorage.setItem(cajasKey,JSON.stringify([...cajasAbiertas]))}catch{}
    checkTodasCajas();
  };
});
checkTodasCajas();

/* c29 — Banda sonora */
document.querySelectorAll('.cancion-item').forEach(item=>{
  item.onclick=()=>{
    const nota=item.querySelector('.cancion-nota');
    if(!nota) return;
    const expandida=item.classList.toggle('expandida');
    nota.hidden=!expandida;
  };
});

/* c30 — Pueblo navideño */
const historiasPueblo=[
  '🏠 La Casita de los Recuerdos: aquí guardamos cada noche de llamada, cada partida a Fortnite y todas las risas compartidas desde 2020.',
  '🎄 La Plaza Mayor: bajo el gran abeto navideño hay una dedicatoria que cruza los 800 kilómetros sin perder ni un ápice de luz.',
  '☕ El Café de las Tres Horas: la mesa junto a la ventana está reservada para cuando nos veamos, con dos chocolates calientes y sin prisa.',
  '📮 Correos del Futuro: cartas guardadas para cuando celebremos diez, quince y veinte años siendo mejores amigos.',
  '⭐ El Mirador del Abrazo: un telescopio que apunta a Cáceres y demuestra que no importa la distancia, siempre miramos el mismo cielo.'
];
document.querySelectorAll('.edificio-pueblo').forEach((ed,idx)=>{
  ed.onclick=()=>{
    const vent=$('ventana-pueblo');
    if(vent){
      vent.textContent=historiasPueblo[idx];
      lanzarConfetti(6);
    }
  };
});

/* c31 — Bola de nieve interactiva */
const frasesBola=[
  '«La distancia solo asusta a quienes no saben querer de verdad. A nosotros nos hace más fuertes.»',
  '«Seis inviernos juntos y cada Navidad estoy más agradecido de que aparecieras en mi vida.»',
  '«Que nunca te falten motivos para sonreír, neni. Aquí tienes a alguien que siempre te apoya.»',
  '«Tu hueco en mi vida es único y no lo va a ocupar nadie más.»',
  '«No necesitas estar bien para hablar conmigo. Puedes escribirme siempre.»',
  '«Ese abrazo pendiente va a llevar seis años de cariño dentro.»'
];
let fraseBolaIdx=0;
const bolaEl=$('bola-nieve'),btnAgitar=$('agitar-bola'),txtBola=$('texto-bola-nieve');
function agitarBolaNieve(){
  if(!bolaEl) return;
  bolaEl.classList.add('agitando');
  setTimeout(()=>bolaEl.classList.remove('agitando'),600);
  fraseBolaIdx=(fraseBolaIdx+1)%frasesBola.length;
  if(txtBola) txtBola.textContent=frasesBola[fraseBolaIdx];
  lanzarConfetti(8);
}
if(btnAgitar) btnAgitar.onclick=agitarBolaNieve;
if(bolaEl){
  bolaEl.onclick=agitarBolaNieve;
  bolaEl.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();agitarBolaNieve();}};
}

/* c32 — Buzón de deseos para 2027 */
const formDeseos=$('form-deseos-2027'),d1=$('deseo-1'),d2=$('deseo-2'),d3=$('deseo-3'),estDeseos=$('estado-deseos-2027'),btnBorrarD=$('borrar-deseos-2027');
const deseos2027Key='regaloAle.deseos2027';
try{
  const guardados=JSON.parse(localStorage.getItem(deseos2027Key)||'null');
  if(guardados&&guardados.length>=3){
    if(d1) d1.value=guardados[0];
    if(d2) d2.value=guardados[1];
    if(d3) d3.value=guardados[2];
  }
}catch{}
if(formDeseos){
  formDeseos.onsubmit=e=>{
    e.preventDefault();
    const val=[d1?.value.trim()||'',d2?.value.trim()||'',d3?.value.trim()||''];
    try{
      localStorage.setItem(deseos2027Key,JSON.stringify(val));
      if(estDeseos) estDeseos.textContent='✓ Deseos sellados en tu dispositivo para 2027.';
      lanzarConfetti(14);
    }catch{}
  };
}
if(btnBorrarD){
  btnBorrarD.onclick=()=>{
    if(d1) d1.value='';if(d2) d2.value='';if(d3) d3.value='';
    try{localStorage.removeItem(deseos2027Key);if(estDeseos) estDeseos.textContent='Deseos borrados de este dispositivo.';}catch{}
  };
}

/* c33 — Abrazo virtual */
const btnAbrazo=$('enviar-abrazo'),numAbrazos=$('contador-abrazos-num'),wrapCorazones=$('corazones-flotantes');
const abrazosKey='regaloAle.contadorAbrazos';
let totalAbrazos=0;
try{totalAbrazos=+localStorage.getItem(abrazosKey)||0}catch{}
if(numAbrazos) numAbrazos.textContent=totalAbrazos;
if(btnAbrazo&&wrapCorazones){
  btnAbrazo.onclick=()=>{
    totalAbrazos++;
    if(numAbrazos) numAbrazos.textContent=totalAbrazos;
    try{localStorage.setItem(abrazosKey,String(totalAbrazos))}catch{}
    for(let i=0;i<8;i++){
      const cor=document.createElement('span');
      cor.className='corazon-flotante';
      cor.textContent=['❤','✦','⭐','🤗'][Math.floor(Math.random()*4)];
      cor.style.setProperty('--x',(Math.random()*80+10)+'%');
      cor.style.setProperty('--dx',(Math.random()*40-20)+'px');
      cor.style.setProperty('--dx2',(Math.random()*60-30)+'px');
      cor.style.setProperty('--sz',(Math.random()*.8+1.2)+'rem');
      wrapCorazones.appendChild(cor);
      setTimeout(()=>cor.remove(),2200);
    }
  };
}

/* c35 — La última sorpresa & Fuegos artificiales */
const fuegosCanvas=$('fuegos');
if(fuegosCanvas){
  const fCtx=fuegosCanvas.getContext('2d');
  let fW,fH,particulas=[];
  function fSize(){
    if(!fuegosCanvas) return;
    fW=fuegosCanvas.width=fuegosCanvas.parentElement?fuegosCanvas.parentElement.offsetWidth:innerWidth;
    fH=fuegosCanvas.height=fuegosCanvas.parentElement?fuegosCanvas.parentElement.offsetHeight:innerHeight;
  }
  fSize();
  addEventListener('resize',fSize);
  function crearCohete(){
    if(rm) return;
    const x=Math.random()*fW*.8 + fW*.1;
    const y=Math.random()*fH*.5 + fH*.15;
    const colores=['#ffe2a0','#e6c27a','#f39c12','#e74c3c','#ffffff'];
    for(let i=0;i<24;i++){
      const ang=(Math.PI*2/24)*i;
      const vel=Math.random()*2.5+1.5;
      particulas.push({
        x,y,vx:Math.cos(ang)*vel,vy:Math.sin(ang)*vel,
        color:colores[Math.floor(Math.random()*colores.length)],
        vida:1,alfa:1
      });
    }
  }
  let fAnim=null;
  function animFuegos(){
    if(rm) return;
    fCtx.clearRect(0,0,fW,fH);
    for(let i=particulas.length-1;i>=0;i--){
      const p=particulas[i];
      p.x+=p.vx;p.y+=p.vy;p.vy+=.03;p.vida-=.015;
      if(p.vida<=0){particulas.splice(i,1);continue;}
      fCtx.save();
      fCtx.globalAlpha=p.vida;
      fCtx.fillStyle=p.color;
      fCtx.beginPath();
      fCtx.arc(p.x,p.y,2.2,0,Math.PI*2);
      fCtx.fill();
      fCtx.restore();
    }
    if(Math.random()<.035) crearCohete();
    fAnim=requestAnimationFrame(animFuegos);
  }
  const ioFuegos=new IntersectionObserver(entries=>{
    if(entries[0].isIntersecting){
      desbloquearLogro('logro-final');
      if(!rm&&!fAnim) animFuegos();
    }else{
      if(fAnim){cancelAnimationFrame(fAnim);fAnim=null;}
    }
  },{threshold:.2});
  if($('c35')) ioFuegos.observe($('c35'));
}

/* Contador de amistad: ver js/extras.js (cuenta desde el final de 2020 para no inventar el día exacto). */

const btnGuardarMomento=$('guardar-final-fecha'),estMomento=$('estado-final-guardado');
if(btnGuardarMomento){
  btnGuardarMomento.onclick=()=>{
    const hoy=new Date().toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'});
    try{localStorage.setItem('regaloAle.momentoGuardado',hoy)}catch{}
    if(estMomento) estMomento.textContent=`✦ Momento guardado: ${hoy}. Siempre en el corazón.`;
    lanzarConfetti(35);
  };
}

/* Interacción en notas adhesivas */
document.querySelectorAll('.nota-adhesiva').forEach(nota=>{
  nota.onclick=()=>{
    lanzarConfetti(10);
    nota.style.transform='rotate(0deg) scale(1.15)';
    setTimeout(()=>nota.style.transform='',1200);
  };
});

/* Logros en secciones originales */
const originalAbrir=$('abrir');
if(originalAbrir){
  const prevClick=originalAbrir.onclick;
  originalAbrir.onclick=(e)=>{
    if(typeof prevClick==='function') prevClick(e);
    desbloquearLogro('logro-inicio');
  };
}
document.querySelectorAll('#cons .est').forEach(b=>{
  b.addEventListener('click',()=>desbloquearLogro('logro-universo'));
});
document.querySelectorAll('.objeto-museo').forEach(b=>{
  b.addEventListener('click',()=>desbloquearLogro('logro-museo'));
});
