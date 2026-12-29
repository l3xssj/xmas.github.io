'use strict';
/* Todos los textos que salen al pulsar cosas. Si quieres cambiar una frase, es aquí.
   Las citas (entre «» o en las listas de chat, A = Ale, L = Lex) están copiadas tal cual,
   con sus faltas y todo: no se corrigen. Las fechas son las del mensaje. */
window.TEXTOS = {

  /* ── Portada ── */
  mensajitos: [
    'Si hoy ha sido un día de esos, no hace falta que me lo cuentes perfecto. Escríbeme como te salga.',
    'No tienes que poder con todo a la vez, neni.',
    'Tenemos una playlist entera para poner cualquier cosa y desconectar un rato.',
    'Si hoy estás contenta, disfrútalo mucho, que te lo mereces.',
    'Vengo a recordarte que eres muy graciosa y que nuestras tonterías tienen bastante mérito.',
    'Ve paso a paso, que no tienes que llegar a todo hoy.',
    'He dejado la luz encendida.',
  ],

  /* ── Seis inviernos ── */
  bombillaRota: 'Esta no se enciende todavía. No está rota, es que le falta algo. Luego te lo cuento.',

  /* ── Álbum: cada momento es [clave, título, fecha, archivos, nota, chat previo] ── */
  momentos: [
    { id: 'noviembre', anio: 2024, titulo: '«por mucho que pase el tiempo si vuelvo aquí, contigo nada cambia»', cuando: '19 de noviembre de 2024', fotos: ['IMG_5429.JPG', 'IMG_5428.JPG', 'IMG_5427.JPG', 'IMG_5400.JPG'], nota: 'Casi todo esto cabe en una sola noche, entre las doce menos veinticinco y las doce menos ocho. Tú soltando cosas bonitas y yo guardándolas una detrás de otra. Lo de «la miniale» es mío, de esa misma noche, y lo guardaste tú.' },
    { id: 'collage', anio: 2025, titulo: '«Gracias por seguir año tras año conmigo de la manita»', cuando: 'De abril a junio de 2025', fotos: ['IMG_5426.JPG', 'IMG_5425.JPG', '06395A66-F246-43C4-B471-4D5CBAA7102C.JPG'], nota: 'De aquí salió lo de «la manita». Lo dijiste el 14 de junio y desde entonces lo uso como si fuera mío.' },
    { id: 'otono', anio: 2025, titulo: '«Y CLARO QUE ERES EL MEJOR»', cuando: 'Octubre y noviembre de 2025', fotos: ['IMG_5424.JPG', 'IMG_5423.JPG', 'IMG_5420.JPG'], nota: 'En mayúsculas. Yo lo dejo aquí por si alguien tiene dudas.' },
    { id: 'diciembre', anio: 2025, titulo: '«por seguir ahí como si nada hubiera cambiado, como si fuese el primer día»', cuando: 'Diciembre de 2025', fotos: ['IMG_5421.JPG', 'IMG_5422.JPG'], nota: 'Uno llegó un miércoles cualquiera de diciembre y el otro por mi cumpleaños. El de «MAD», mejor amigo a distancia, me sigue haciendo muchísima gracia.' },
    { id: 'invierno', anio: 2026, titulo: '«es que para mí eres eso, mi día a día, te lo cuento todo»', cuando: 'De enero a mayo de 2026', fotos: ['IMG_5419.JPG', 'IMG_5418.JPG', 'IMG_5417.JPG', 'IMG_5416.JPG'], nota: 'El de enero me lo he leído más veces de las que voy a reconocer.' },
    { id: 'junio', anio: 2026, titulo: '«Eres de lo mejor que me he podido cruzar nunca»', cuando: '14 y 16 de junio de 2026', fotos: ['IMG_5411.JPG', 'IMG_5414.JPG', 'IMG_5415.JPG', 'IMG_5412.JPG', 'IMG_5413.JPG', 'IMG_5410.JPG'], nota: 'Te escribí una carta por tu cumple y me contestaste esto. Ganas tú, como siempre.' },
    { id: 'madri', anio: 2026, titulo: '«Que eres mi cable a tierra de la España que pronuncia letras sabes»', cuando: '24 de junio de 2026', fotos: ['IMG_5409.JPG'], nota: 'Esto parece muy profundo, pero estábamos discutiendo si se dice «madriT» o «Madri». Seis años de amistad para acabar aquí. El asunto se resuelve más abajo, en el examen.' },
    { id: 'agosto', anio: 2026, titulo: '«estás siempre… en las buenas, en las malas, en las peores, en las mejores…»', cuando: 'Julio y agosto de 2026', fotos: ['IMG_5408.JPG', 'IMG_5405.JPG', 'IMG_5406.JPG', 'IMG_5407.JPG', 'IMG_5404.JPG'], nota: 'Un verano entero en cinco capturas.' },
    { id: 'septiembre', anio: 2026, titulo: '«LEX ERES DE LO MEJOR QUE TENGO EN MI VIDA»', cuando: 'Septiembre de 2026', fotos: ['IMG_5403.JPG', 'IMG_5402.JPG'], nota: 'Este no necesita que yo diga nada.' },
    { id: 'octubre', anio: 2026, titulo: 'El que más he releído', cuando: '13 de octubre de 2026', fotos: ['IMG_5401.JPG'], sueltas: [['assets/images/mensaje-ale.jpg', 1169, 1200, 'Captura del mensaje de Ale del 13 de octubre de 2026.'], ['assets/images/mensajes-lex.jpg', 1143, 2048, 'Captura con cinco mensajes de Lex que Ale guardó.']], nota: 'Lo tengo por duplicado, y también los míos que guardaste tú. No pienso tirar ninguna copia.' },
    { id: 'persona', anio: 2026, titulo: '«ya sé lo que significo para ti… al igual que tú sabes lo que eres para mí»', cuando: '17 de octubre de 2026', fotos: ['IMG_5614.jpeg'], nota: 'Cuatro días después del anterior, por si no me había quedado claro.' },
    { id: 'cuerpo', anio: 2026, titulo: '«eres como yo pero en otro cuerpo»', cuando: '9 de noviembre de 2026', fotos: ['IMG_5615.jpeg'], nota: 'Mira las horas: de las 23:08 a las 23:09. En dos minutos te dio tiempo a todo esto.' },
    { id: 'navidad', anio: 2026, titulo: '«Ojalá este año por fin podamos vernos, darnos ese abrazo que tanto llevamos esperando»', cuando: '25 de diciembre de 2026', fotos: ['IMG_5616.jpeg'], nota: 'Así me felicitaste las fiestas. Debajo sigue lo de noviembre, que también lo guardé. Y lo del abrazo tiene su propia bombilla, al final de todo.' },
  ],

  /* ── Caja de los días: se mezcla con las capturas y no repite hasta vaciarse ── */
  caja: [
    'Me haces sentir que puedo ser yo mismo, sin filtros.',
    'Te acuerdas de detalles que ni yo recuerdo haberte contado.',
    'Cuando me pasa algo bueno, eres de las primeras personas a las que quiero contárselo.',
    'Me escuchas de verdad y nunca por compromiso.',
    'Cuando me notas callado me escribes tú, sin que yo tenga que pedir auxilio.',
    'Tu acento me alegra hasta los días más grises. Y no lo digo por hacer la pelota.',
    'Eres tú, Ale. Y con eso ya está.',
    'A veces pienso en lo distinto que sería mi día a día si no te hubiera conocido. Y no me gusta nada esa versión.',
    'Cuando me cuentas algo bueno que te ha pasado me alegro tanto como si me hubiera pasado a mí. No sé si eso es normal, pero me da igual.',
    'Me acuerdo de más cosas de las que te crees. Detalles pequeños, fechas, conversaciones de hace años. Los guardo sin querer.',
    'Estoy orgulloso de ti más veces de las que te lo digo.',
    'Dato inútil: en nuestro WhatsApp has escrito «te lo juro» 173 veces. Te creo todas.',
    'Dato inútil: «valu» lo has escrito unas doscientas veces. A mí ya se me ha pegado.',
    'Dato inútil: yo he escrito «ale siendo ale» 21 veces. Y en las 21 tenía razón.',
    'Dato inútil: te he llamado «neni» 269 veces por escrito. Hoy, 270.',
    'Vale por no hacer nada productivo en lo que queda de día. Firmado y sellado.',
  ],
  cajaPie: ['Este también lo guardé con estrella.', 'Mira lo que ha salido.', 'Uno de los que releo cuando me hace falta.', 'Otro trocito de lo nuestro.', 'Este me sigue sacando una sonrisa.'],

  /* ── Dos cuartos ── */
  polaroids: [
    ['polaroid-imaginada-1.jpg', 'Si nos hubiéramos conocido de pequeños…'],
    ['polaroid-imaginada-2.jpg', '…ya te habría dado el abrazo que todavía nos debemos.'],
    ['polaroid-imaginada-3.jpg', 'La hermana pequeña que nunca tuve.'],
    ['polaroid-imaginada-4.jpg', 'Nos conocimos más tarde, pero llegamos a tiempo.'],
  ],
  distancia: [
    'No sé exactamente cuándo dejaste de ser una amiga de internet para convertirte en familia, pero pasó y me alegro de que pasara.',
    'A veces me olvido de que no te he visto nunca en persona, porque contigo todo se siente tan natural que los kilómetros no cuentan.',
    'Hay días que me pillas en un momento raro y tu mensaje es justo lo que necesitaba. Ni siquiera tienes que esforzarte, neni. Te sale solo.',
    'Ojalá pudiera explicarle a la gente lo que es tener una mejor amiga tan lejos y que todo funcione igual o mejor que con quien tienes al lado.',
    'No me importa cuánto tardemos en vernos. Esto ya es de verdad.',
  ],
  estrellas: [
    ['Instagram', 12, 22, 'Por aquí empezó todo entre nosotros.'],
    ['Discord', 27, 12, 'Ahí empezamos a hablar cada vez más.'],
    ['Fortnite', 44, 24, 'Una de las primeras cosas que jugamos juntos.'],
    ['Rocket League', 62, 11, 'Otro juego que nos dio un montón de buenos ratos.'],
    ['Las llamadas', 82, 21, 'Me encanta tenerte al otro lado.'],
    ['Las conversaciones', 88, 42, 'Contigo puedo hablar de prácticamente cualquier cosa.'],
    ['Los consejos', 68, 47, 'Los que me das y los que intento devolverte.'],
    ['Las tonterías', 49, 55, 'De estas no nos faltan, por suerte.'],
    ['La confianza', 30, 44, 'Me hace muy feliz poder contar contigo así.'],
    ['Nuestra música', 13, 57, 'Dos gustos distintos y un montón de canciones en común.'],
  ],

  gato: {
    dice: ['miau', 'miau miau', 'miauuuuuu', 'meau', '…', 'miau'],
    dato: 'En nuestro WhatsApp, «miau» va ganando: lo has escrito 247 veces. Yo tengo mi propia versión, «meau», con 31. El gato entiende las dos.',
  },
  llamada: {
    chat: [
      ['16/08/2024', 'A', 'solo si te apetece y puedes vente a echar unos rockets esta noche'],
      ['21/06/2025', 'A', 'Te vienes a disc un rato?'],
      ['21/06/2025', 'A', 'Unos fortnites y tal'],
      ['08/08/2025', 'A', 'Un fortnite?'],
      ['08/08/2025', 'A', 'Disc?'],
      ['09/08/2025', 'A', 'No te metes ni a llamada aunque sea????'],
    ],
    colgar: ['¿Ya? Si acabamos de empezar.', 'Cinco minutos más.', 'Cuelga tú.', 'No, tú.', 'Bueno, espera, que me falta contarte una cosa.'],
    silencio: ['Vale, silenciada. Yo sigo hablando igual.', 'Ya te oigo otra vez. Te has perdido lo mejor.'],
    pantalla: ['Estás compartiendo pantalla. Tranquila, que solo se ve el Fortnite.', 'Ya no se ve nada.'],
  },
  partida: {
    gol: ['Gol. Estaba atándome la bota.', 'Otro. El mando, que va mal.', 'Por la escuadra. Muy bien. Me alegro mucho. De verdad.', 'Esa la he dejado entrar.', 'Lag. Eso ha sido lag.', 'Vale, ya. Que es Navidad.'],
    parada: ['La he parado. Captura de pantalla, por favor.', 'Mía. Que quede constancia.', 'Parada. Hoy ceno contento.'],
    fuera: ['Fuera. No digo nada.', 'A las nubes. Eso en Cáceres será gol.'],
    fin: { gana: 'Has ganado. No sé ni para qué lo anuncio.', empate: 'Empate técnico. En los libros pondrá que gané yo.', pierde: 'He ganado. Imprime esto, que no se va a repetir.' },
  },
  examen: {
    preguntas: [
      ['Empezamos fácil. ¿Qué es una «maduixa»?', ['Una fresa', 'Una mochila', 'Una prima lejana'], 0, 'Fresa. Tu palabra favorita, y como dijiste tú: «Nadie me baja de ahí».'],
      ['¿Para qué sirven los «escuradents»?', ['Para escurrir la pasta', 'Para pinchar aceitunas', 'Para pasar frío'], 1, 'Son los palillos. Los de las olivas, te dije yo aquel día.'],
      ['¿Y un «barret»?', ['Una escoba', 'Un sombrero', 'Un barrio pequeño'], 1, 'Es un sombrero. Te lo pregunté en 2024 y contestaste «A escoba». Se te perdona.'],
      ['Mesa puesta. ¿Cuál es la «forquilla»?', ['El tenedor', 'La cuchara', 'La silla coja'], 0, 'El tenedor. Esta te la sabías.'],
      ['Pues entonces la «cullera» es…', ['Un pueblo con playa', 'La cuchara', 'Las dos son verdad'], 2, 'La cuchara. Y también un pueblo con playa. Punto extra por mala idea mía.'],
      ['¿Qué te pido si digo «passa’m el comandament»?', ['El mando', 'Que mandes tú', 'Los diez mandamientos'], 0, 'El mando. Tu crítica en su día: «Demasiado lento».'],
      ['Si la maduixa se pasa de grande, es un…', ['Maduixàs', 'Maduixot', 'Melón'], 1, 'Maduixot, fresón. Con la equis como «shot».'],
      ['Y la de nota. En catalán, «bona nit» se escribe con…', ['Una T normal', 'Una T al final, muy grande: bona niT', 'Sin T, que total'], 1, 'Oficialmente es minúscula. En esta casa es «bona niT» y no hay más que hablar.'],
    ],
    chat: [['24/06/2026', 'L', 'o de madriT'], ['24/06/2026', 'L', 'como decimos aquí'], ['24/06/2026', 'A', 'O como digo yo'], ['24/06/2026', 'A', 'Madri'], ['24/06/2026', 'A', 'Llevo mucho tiempo sin hablar contigo'], ['24/06/2026', 'A', 'Que eres mi cable a tierra de la España que pronuncia letras sabes']],
    palabras: ['jalamío', 'jincar', 'tupío', 'pejiguera'],
  },
  /* Cada uno: [título, fecha, chat, coletilla, dónde está la maduixa, a qué capítulo lleva] */
  archivo: [
    ['Nuestro primer mensaje guardado', '25/07/2024', [['A', 'wi'], ['L', 'wiwi']], 'Así empieza todo el WhatsApp que conservamos. Ni Cervantes.', 'Entre los años, a la altura de 2024', 'historia'],
    ['Consejo médico', '19/11/2024', [['A', 'me has soltado una frikada que flipas JAJJAJAJAJA'], ['A', 'LEX TIRA A PUTO DORMIR'], ['A', 'Bona niT']], 'Y luego dicen que no me cuidas.', 'En el álbum, al lado de junio de 2026', 'recuerdos'],
    ['El primer abrazo, versión beta', '10/07/2025', [['L', 'darte un abrazo virtual?'], ['A', 'zi'], ['L', '🤗🤗🤗🤗'], ['A', 'Eso es un abrazo?'], ['A', 'nunca lo había visto así']], 'El de verdad me saldrá mejor. Tampoco es difícil.', 'En el bol que hay junto a la tele', 'universo'],
    ['Buenas noches con autor', '21/11/2024', [['A', 'Buenas noches buenas noches'], ['A', 'COMO QUEVEDO'], ['A', 'ay'], ['A', 'enamorada estoy']], 'Y mira quién sale en tu Wrapped dos años después.', 'En la música, cerca de los discos', 'musica'],
    ['Yo no tengo acento', '02/11/2025', [['L', 'justo ayer estaba pensando, que a mí nunca me dicen de donde soy porqué no tengo acento de nada, soy muy neutro yo creo'], ['A', 'Tú tienes acento muy catalán']], 'Me duró la ilusión un minuto.', 'Al final del todo, junto a la firma', 'ultima'],
  ],
  maleta: [
    ['El mando', 'Por si el plan B es quedarnos en casa. Que lo será.'],
    ['Un kilo de maduixes', 'Bien. Lo primero es lo primero.'],
    ['Los cascos', 'No van a hacer falta. Mételos igual, por costumbre.'],
    ['El cartelito', 'Imprescindible. Mira el siguiente capítulo.'],
    ['Diccionario cacereño', 'Para mí. Voy por la P de pejiguera.'],
    ['Un cargador para los dos', 'Vamos a discutir por el enchufe, te aviso.'],
    ['Crema del sol', 'Por si al final no es Berlín.'],
    ['Un paraguas', 'Por si al final sí es Berlín.'],
    ['La playlist', 'Turnos de una canción cada uno. Sin saltar las del otro.'],
    ['Ningún plan', 'Mi favorito. Casi no pesa.'],
    ['Un abrazo', 'Este no se factura. Va en cabina.'],
    ['El gato', 'No es de nadie, pero ha insistido.'],
  ],

  canciones: [
    ['Por si quieres volver', 'Marina Reche', 'Sé lo mucho que te gusta Marina Reche. Cada vez que suena este tema me acuerdo de nosotros y de las ganas que tengo de que llegue ese día en que nos veamos.'],
    ['Medusa', 'Alba Reche', 'Me hiciste escucharla tú y me encanta cómo te emocionas cuando me hablas de su música. Me gusta que me acerques a lo que a ti te llena.'],
    ['Exclusive.mp3', 'Emilia', 'Cuando suena Emilia es imposible no acordarme de tus momentos de risas. Coincidir en temas como este nos saca siempre una sonrisa.'],
    ['Goteo', 'Duki', 'De mi lado más urbano. Me hace gracia recordarte cómo me aguantas hablando de trap mientras jugamos o charlamos de madrugada.'],
    ['Vuelta a la Luna', 'YSY A', 'Otro imprescindible de mi lista. Aunque no sea tu estilo de cabecera, ya es parte de nuestras noches en Discord.'],
    ['Nuestra fusión', 'Ale + Lex, en Spotify', 'No necesitamos escuchar lo mismo. Y aun así, esa lista tiene un montón de canciones en las que coincidimos.'],
    ['La que todavía no hemos descubierto', 'Por estrenar', 'Esta canción todavía no la hemos puesto en bucle. Será la que suene de fondo el día que nos abracemos por primera vez.'],
  ],

  /* ── Cartas. El número es el que ya usaba la página anterior: así no se pierden las favoritas ── */
  cartas: [
    [0, 'Cuando estés triste', ['Vale. Lo primero, no tienes que contármelo bien. Me sirve un «estoy mal» y ya tiramos de ahí.', 'Lo segundo: que hoy sea una mierda de día no significa nada de ti, ni de cómo te van las cosas. Es un día. Has tenido otros y se fueron.', 'Y lo tercero, escríbeme. Aunque sea tarde, aunque creas que me vas a molestar. No molestas, neni. No has molestado nunca.'], 'Escríbeme, en serio'],
    [2, 'Cuando necesites reírte', ['Te recuerdo que una vez te ofrecí un abrazo virtual, estabas malita, me lo puse todo muy tierno y te mandé cuatro 🤗. Tu respuesta fue «Eso es un abrazo?». Y luego, «nunca lo había visto así».', 'También te recuerdo que hay alguien en este país convencida de tener un C7 en catalán, un nivel que no existe.', 'Si con esto no basta, llámame y te cuento lo último que me ha pasado, que seguro que da vergüenza ajena.']],
    [3, 'Cuando eches de menos nuestras llamadas', ['Yo también las echo de menos cuando pasan unos días. No por nada en concreto, si la mitad del tiempo no hablamos de nada. Es más por saber que estás ahí al lado haciendo tus cosas mientras yo hago las mías.', 'Así que no esperes a tener algo que contar. Pon «disc?» y ya está. Siempre ha funcionado así.'], 'Mientras tanto', 'llamada'],
    [4, 'Cuando quieras recordar algún momento', ['No te voy a elegir yo cuál. Hay treinta y cuatro capturas guardadas y cada una me gusta por algo distinto, hasta la que solo pone «NENE».', 'Mete la mano y quédate con la que salga. Las buenas tienen esa cosa, que da igual por dónde empieces.'], 'Sacar uno sin mirar', 'foto'],
    [5, 'Cuando simplemente quieras leer algo bonito', ['Me caes muy bien, Ale. Suena a poco, pero piénsalo: después de seis años, de saber lo mejor y lo peor del otro, me sigues cayendo igual de bien que al principio. Mejor, incluso.', 'Hay gente a la que se quiere por costumbre. A ti te quiero porque eres tú. Ya está, era solo eso. Sigue con lo tuyo.']],
    [6, 'Cuando estés orgullosa de ti', ['Cuéntamelo, y con detalles. No te lo guardes por si suena a presumir.', 'Presume un rato, peque, que te lo has ganado. Y si no te sale presumir a ti, ya lo hago yo, que se me da bien.']],
  ],
  /* Mensajes con fecha: se abren ese día y ya se quedan abiertos */
  fechas: [
    ['ano-nuevo', '2027-01-01', 'Año Nuevo', ['Feliz año, miniña. Si estás leyendo esto el día 1, son horas de estar durmiendo o de no haberse acostado, no hay término medio.', 'No te voy a pedir propósitos. Con que este año nos riamos lo mismo que el pasado, yo firmo.']],
    ['junio', '2027-06-14', 'El 14 de junio', ['Felicidades, neni. Esto lo escribí en Navidad, seis meses antes, y aun así estoy segurísimo de que hoy te he escrito yo el primero.', 'Que hoy no hagas nada que no te apetezca. Y come tarta, que para eso está.']],
    ['wi', '2027-07-25', 'El aniversario del «wi»', ['Hoy hace tres años del primer mensaje que conservamos en WhatsApp. Pusiste «wi». Yo contesté «wiwi». Y de ahí salieron más de cien mil mensajes.', 'Hazme un favor: abre el chat y mándame un «wi», sin explicación ninguna. A ver cuánto tardo en pillarlo.']],
    ['miniale', '2027-11-19', 'El día de la miniale', ['Un 19 de noviembre, el de 2024, nos dio a los dos por decirnos cosas bonitas la misma noche, que ya es raro. De ahí es la mitad del principio del álbum.', 'Hoy no tienes que decirme nada bonito. Pero si te sale, ya sabes que lo guardo.']],
  ],
  vales: [
    ['Maratón de cine online', 'Tú eliges la película o serie, damos play a la vez y la comentamos de principio a fin.'],
    ['Llamada infinita', 'Válido para un desahogo de horas sin reloj, sin prisas y con escucha total.'],
    ['Tarde de vicio', 'Una sesión de juegos online a lo que tú quieras, aunque me toque perder todo el rato.'],
    ['Playlist exclusiva', 'Una selección musical hecha a mano por mí con canciones dedicadas a ti.'],
    ['Comida sorpresa a domicilio', 'Un día que no te apetezca cocinar, me avisas y te mando tu cena favorita a Cáceres.'],
    ['El comodín de oro', 'Válido para lo que tú quieras pedirme en cualquier momento, sin preguntas ni peros.'],
  ],

  /* ── Lo que nos queda ── */
  cartel: ['LEX', 'EL DE LA T FINAL', 'SR. MADUIXOT', 'V.I.P.'],
};
