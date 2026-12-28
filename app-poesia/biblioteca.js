/* Poemas de dominio público para el apartado Aprender.
   fuente: 'cotejado' = comparado con un corpus digital; 'sin cotejar' = pendiente de
   comparar con una edición; 'propio' = ejemplo escrito para la app. */
const BIBLIOTECA = [
  { id: 'quevedo', titulo: 'Amor constante más allá de la muerte', autor: 'Francisco de Quevedo', fuente: 'cotejado',
    nota: 'Dos cuartetos con las mismas rimas (ABBA ABBA) y dos tercetos encadenados. En «su cuerpo dejará, no su cuidado» la pausa parte el verso en dos.',
    texto: `Cerrar podrá mis ojos la postrera
sombra que me llevare el blanco día,
y podrá desatar esta alma mía
hora a su afán ansioso lisonjera;

mas no, de esa otra parte, en la ribera,
dejará la memoria, en donde ardía:
nadar sabe mi llama el agua fría,
y perder el respeto a ley severa.

Alma a quien todo un dios prisión ha sido,
venas que humor a tanto fuego han dado,
medulas que han gloriosamente ardido,

su cuerpo dejará, no su cuidado;
serán ceniza, mas tendrá sentido;
polvo serán, mas polvo enamorado.` },
  { id: 'garcilaso', titulo: 'Soneto XXIII', autor: 'Garcilaso de la Vega', fuente: 'cotejado',
    nota: 'En «cubra de nieve la hermosa cumbre» la h de «hermosa» se aspiraba: por eso no hay sinalefa y el verso llega a once.',
    texto: `En tanto que de rosa y azucena
se muestra la color en vuestro gesto,
y que vuestro mirar ardiente, honesto,
enciende al corazón y lo refrena;

y en tanto que el cabello, que en la vena
del oro se escogió, con vuelo presto,
por el hermoso cuello blanco, enhiesto,
el viento mueve, esparce y desordena;

coged de vuestra alegre primavera
el dulce fruto, antes que el tiempo airado
cubra de nieve la hermosa cumbre.

Marchitará la rosa el viento helado,
todo lo mudará la edad ligera,
por no hacer mudanza en su costumbre.` },
  { id: 'lope', titulo: 'Un soneto me manda hacer Violante', autor: 'Lope de Vega', fuente: 'cotejado',
    nota: 'Un soneto que explica cómo se escribe un soneto: ve contando sus propias estrofas mientras avanza.',
    texto: `Un soneto me manda hacer Violante
y en mi vida me he visto en tal aprieto:
catorce versos dicen que es soneto:
burla burlando van los tres delante.

Yo pensé que no hallara consonante
y estoy a la mitad de otro cuarteto;
mas, si me veo en el primer terceto,
no hay cosa en los cuartetos que me espante.

Por el primer terceto voy entrando
y aun presumo que entré con pie derecho,
pues fin con este verso le voy dando.

Ya estoy en el segundo, y aun sospecho
que estoy los trece versos acabando:
contad si son catorce, y está hecho.` },
  { id: 'forma', titulo: 'Yo persigo una forma…', autor: 'Rubén Darío', fuente: 'cotejado',
    nota: 'Soneto modernista: cambia el endecasílabo clásico por el alejandrino (7 + 7). «Y no hallo sino la palabra que huye» rompe esa medida y es el verso irregular del poema.',
    texto: `Yo persigo una forma que no encuentra mi estilo,
botón de pensamiento que busca ser la rosa;
se anuncia con un beso que en mis labios se posa
el abrazo imposible de la Venus de Milo.

Adornan verdes palmas el blanco peristilo;
los astros me han predicho la visión de la Diosa;
y en mi alma reposa la luz como reposa
el ave de la luna sobre un lago tranquilo.

Y no hallo sino la palabra que huye,
la iniciación melódica que de la flauta fluye
y la barca del sueño que en el espacio boga;

y bajo la ventana de mi Bella-Durmiente,
el sollozo continuo del chorro de la fuente
y el cuello del gran cisne blanco que me interroga.` },
  { id: 'hombres', titulo: 'Hombres necios que acusáis', autor: 'Sor Juana Inés de la Cruz', parte: 'fragmento', fuente: 'cotejado',
    nota: 'Redondillas: octosílabos con rima abrazada, abba. La rima del centro queda guardada entre las otras dos.',
    texto: `Hombres necios que acusáis
a la mujer sin razón,
sin ver que sois la ocasión
de lo mismo que culpáis:

si con ansia sin igual
solicitáis su desdén,
¿por qué queréis que obren bien
si las incitáis al mal?

Combatís su resistencia
y luego, con gravedad,
decís que fue liviandad
lo que hizo la diligencia.

Parecer quiere el denuedo
de vuestro parecer loco
el niño que pone el coco
y luego le tiene miedo.` },
  { id: 'rosa', titulo: 'Cultivo una rosa blanca', autor: 'José Martí', fuente: 'cotejado',
    nota: 'Dos redondillas enlazadas: las rimas -anca e -ivo tejen el paso de una estrofa a otra.',
    texto: `Cultivo una rosa blanca
en junio como en enero
para el amigo sincero
que me da su mano franca.

Y para el cruel que me arranca
el corazón con que vivo,
cardo ni ortiga cultivo;
cultivo la rosa blanca.` },
  { id: 'sabio', titulo: 'Cuentan de un sabio', autor: 'Pedro Calderón de la Barca', parte: 'La vida es sueño', fuente: 'cotejado',
    nota: 'Décima espinela, abbaaccddc. Tras el cuarto verso el sentido hace una pausa y el poema gira.',
    texto: `Cuentan de un sabio, que un día
tan pobre y mísero estaba,
que sólo se sustentaba
de unas yerbas que cogía.
¿Habrá otro, entre sí decía,
más pobre y triste que yo?
Y cuando el rostro volvió,
halló la respuesta, viendo
que iba otro sabio cogiendo
las hojas que él arrojó.` },
  { id: 'prisionero', titulo: 'Romance del prisionero', autor: 'Anónimo', fuente: 'sin cotejar',
    nota: 'Romance: octosílabos con la misma asonancia en los versos pares y los impares libres.',
    texto: `Que por mayo era, por mayo,
cuando hace la calor,
cuando los trigos encañan
y están los campos en flor,
cuando canta la calandria
y responde el ruiseñor,
cuando los enamorados
van a servir al amor;
sino yo, triste, cuitado,
que vivo en esta prisión;
que ni sé cuándo es de día
ni cuándo las noches son,
sino por una avecilla
que me cantaba al albor.
Matómela un ballestero;
déle Dios mal galardón.` },
  { id: 'storni', titulo: 'Tú me quieres blanca', autor: 'Alfonsina Storni', parte: 'fragmento', fuente: 'sin cotejar',
    nota: 'Romancillo: hexasílabos con asonancia á-a en versos alternos. El verso corto acelera el reproche.',
    texto: `Tú me quieres alba,
me quieres de espumas,
me quieres de nácar.
Que sea azucena
sobre todas, casta.
De perfume tenue.
Corola cerrada.
Ni un rayo de luna
filtrado me haya.
Ni una margarita
se diga mi hermana.
Tú me quieres nívea,
tú me quieres blanca,
tú me quieres alba.` },
  { id: 'manrique', titulo: 'Coplas por la muerte de su padre', autor: 'Jorge Manrique', parte: 'fragmento, grafía modernizada', fuente: 'cotejado',
    nota: 'Copla de pie quebrado: el tetrasílabo corta la marcha de los octosílabos. «Que es el morir» suma cinco: la sílaba de más se compensa con el final agudo del verso anterior.',
    texto: `Recuerde el alma dormida,
avive el seso y despierte
contemplando
cómo se pasa la vida,
cómo se viene la muerte
tan callando;
cuán presto se va el placer,
cómo, después de acordado,
da dolor;
cómo, a nuestro parecer,
cualquiera tiempo pasado
fue mejor.

Nuestras vidas son los ríos
que van a dar en la mar,
que es el morir;
allí van los señoríos
derechos a se acabar
y consumir;
allí los ríos caudales,
allí los otros medianos
y más chicos,
allegados, son iguales
los que viven por sus manos
y los ricos.` },
  { id: 'noche', titulo: 'Noche oscura', autor: 'San Juan de la Cruz', parte: 'fragmento', fuente: 'cotejado',
    nota: 'Lira: 7-11-7-7-11 con rima aBabB. Tres versos cortos y dos largos que abren el aire.',
    texto: `En una noche oscura
con ansias en amores inflamada
¡oh dichosa ventura!
salí sin ser notada
estando ya mi casa sosegada,

a oscuras y segura
por la secreta escala disfrazada,
¡oh dichosa ventura!
a oscuras y en celada
estando ya mi casa sosegada.

En la noche dichosa
en secreto que nadie me veía
ni yo miraba cosa
sin otra luz y guía
sino la que en el corazón ardía.` },
  { id: 'golondrinas', titulo: 'Rima LIII', autor: 'Gustavo Adolfo Bécquer', fuente: 'cotejado',
    nota: 'Tres endecasílabos y un heptasílabo final, con asonancia aguda en los pares: el verso corto suena a portazo.',
    texto: `Volverán las oscuras golondrinas
en tu balcón sus nidos a colgar,
y otra vez con el ala a sus cristales
jugando llamarán.

Pero aquellas que el vuelo refrenaban
tu hermosura y mi dicha a contemplar,
aquellas que aprendieron nuestros nombres...
¡esas... no volverán!

Volverán las tupidas madreselvas
de tu jardín las tapias a escalar,
y otra vez a la tarde aún más hermosas
sus flores se abrirán.

Pero aquellas, cuajadas de rocío
cuyas gotas mirábamos temblar
y caer como lágrimas del día...
¡esas... no volverán!

Volverán del amor en tus oídos
las palabras ardientes a sonar;
tu corazón de su profundo sueño
tal vez despertará.

Pero mudo y absorto y de rodillas
como se adora a Dios ante su altar,
como yo te he querido...; desengáñate,
¡así... no te querrán!` },
  { id: 'mirada', titulo: 'Rima XXIII', autor: 'Gustavo Adolfo Bécquer', fuente: 'cotejado',
    nota: 'Una copla: cuatro octosílabos en los que solo riman los pares.',
    texto: `Por una mirada, un mundo;
por una sonrisa, un cielo;
por un beso... ¡Yo no sé
qué te diera por un beso!` },
  { id: 'pirata', titulo: 'Canción del pirata', autor: 'José de Espronceda', parte: 'fragmento', fuente: 'cotejado',
    nota: 'Octavillas: octosílabos en dos mitades unidas por la rima aguda de los versos cuarto y octavo.',
    texto: `Con diez cañones por banda,
viento en popa a toda vela,
no corta el mar, sino vuela,
un velero bergantín:
bajel pirata que llaman,
por su bravura el Temido,
en todo mar conocido
del uno al otro confín.

La luna en el mar riela,
en la lona gime el viento,
y alza en blando movimiento
olas de plata y azul;
y ve el capitán pirata,
cantando alegre en la popa,
Asia a un lado; al otro, Europa;
y allá a su frente, Estambul.` },
  { id: 'sonatina', titulo: 'Sonatina', autor: 'Rubén Darío', parte: 'fragmento', fuente: 'cotejado',
    nota: 'Alejandrinos con acento fijo en la tercera y la sexta de cada mitad: la frase avanza a pasos de tres sílabas.',
    texto: `La princesa está triste... ¿Qué tendrá la princesa?
Los suspiros se escapan de su boca de fresa,
que ha perdido la risa, que ha perdido el color.
La princesa está pálida en su silla de oro,
está mudo el teclado de su clave sonoro,
y en un vaso, olvidada, se desmaya una flor.

El jardín puebla el triunfo de los pavos reales.
Parlanchina, la dueña dice cosas banales,
y vestido de rojo piruetea el bufón.
La princesa no ríe, la princesa no siente;
la princesa persigue por el cielo de Oriente
la libélula vaga de una vaga ilusión.` },
  { id: 'retrato', titulo: 'Retrato', autor: 'Antonio Machado', parte: 'fragmento', fuente: 'cotejado',
    nota: 'Serventesios (ABAB) en alejandrinos: la cesura da al verso un paso de conversación.',
    texto: `Mi infancia son recuerdos de un patio de Sevilla,
y un huerto claro donde madura el limonero;
mi juventud, veinte años en tierras de Castilla;
mi historia, algunos casos que recordar no quiero.

Ni un seductor Mañara, ni un Bradomín he sido
—ya conocéis mi torpe aliño indumentario—,
mas recibí la flecha que me asignó Cupido,
y amé cuanto ellas puedan tener de hospitalario.

Hay en mis venas gotas de sangre jacobina,
pero mi verso brota de manantial sereno;
y, más que un hombre al uso que sabe su doctrina,
soy, en el buen sentido de la palabra, bueno.` },
  { id: 'olmo', titulo: 'A un olmo seco', autor: 'Antonio Machado', parte: 'fragmento', fuente: 'cotejado',
    nota: 'Silva: endecasílabos y heptasílabos combinados con libertad, y rima sin esquema fijo.',
    texto: `Al olmo viejo, hendido por el rayo
y en su mitad podrido,
con las lluvias de abril y el sol de mayo
algunas hojas verdes le han salido.

¡El olmo centenario en la colina
que lame el Duero! Un musgo amarillento
le mancha la corteza blanquecina
al tronco carcomido y polvoriento.

Antes que te derribe, olmo del Duero,
con su hacha el leñador, y el carpintero
te convierta en melena de campana,
lanza de carro o yugo de carreta;
antes que rojo en el hogar, mañana,
ardas de alguna mísera caseta,
al borde de un camino;` },
  { id: 'araucana', titulo: 'La Araucana', autor: 'Alonso de Ercilla', parte: 'primera octava', fuente: 'sin cotejar',
    nota: 'Octava real, ABABABCC: seis versos que se alternan y un pareado que cierra como un sello.',
    texto: `No las damas, amor, no gentilezas
de caballeros canto enamorados,
ni las muestras, regalos y ternezas
de amorosos afectos y cuidados;
mas el valor, los hechos, las proezas
de aquellos españoles esforzados,
que a la cerviz de Arauco no domada
pusieron duro yugo por la espada.` },
  { id: 'fabio', titulo: 'Epístola moral a Fabio', autor: 'Andrés Fernández de Andrada', parte: 'fragmento', fuente: 'sin cotejar',
    nota: 'Tercetos encadenados (ABA BCB CDC): el verso central de cada terceto da la rima del siguiente.',
    texto: `Fabio, las esperanzas cortesanas
prisiones son do el ambicioso muere
y donde al más activo nacen canas.

El que no las limare o las rompiere,
ni el nombre de varón ha merecido,
ni subir al honor que pretendiere.

El ánimo plebeyo y abatido
elija, en sus intentos temeroso,
primero estar suspenso que caído;` },
  { id: 'patrias', titulo: 'Dos patrias', autor: 'José Martí', parte: 'fragmento', fuente: 'cotejado',
    nota: 'Verso blanco: endecasílabos medidos pero sin rima. El ritmo sostiene el poema solo.',
    texto: `Dos patrias tengo yo: Cuba y la noche.
¿O son una las dos? No bien retira
su majestad el sol, con largos velos
y un clavel en la mano, silenciosa
Cuba cual viuda triste me aparece.` },
  { id: 'seguidilla', titulo: 'No me mires, que miran', autor: 'Tradicional', fuente: 'sin cotejar',
    nota: 'Seguidilla: 7-5-7-5 con asonancia en los cortos. Nació para cantarse y bailarse.',
    texto: `No me mires, que miran
que nos miramos,
y verán en tus ojos
que nos amamos.` },
  { id: 'haiku', titulo: 'Patio', autor: 'Ejemplo de la app', fuente: 'propio',
    nota: 'Haiku en español: 5-7-5, una sola escena y sin rima.',
    texto: `Lluvia en el patio:
la tinaja rebosa
y canta un sapo.` },
  { id: 'libre', titulo: 'Mudanza', autor: 'Ejemplo de la app', fuente: 'propio',
    nota: 'Verso libre: ni medida ni rima fijas. El ritmo nace de repetir la estructura «queda…».',
    texto: `Queda la marca del cuadro
donde ya no hay cuadro.
Queda el clavo, firme, sosteniendo el aire.
Queda mi nombre en el buzón
una semana más, como quien espera
a que alguien vuelva por el abrigo.` }
]
if (typeof module !== 'undefined') module.exports = BIBLIOTECA
