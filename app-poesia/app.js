{
const $ = id => document.getElementById(id)
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const may = s => s[0].toUpperCase() + s.slice(1)
const pct = x => Math.round(x * 100) + ' %'
const num = (x, d = 1) => x.toLocaleString('es', { maximumFractionDigits: d })
const cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`
const COLORES = ['#ffc23d', '#7fd0c4', '#ff9a76', '#a9b8ff', '#d3e07a', '#e7a3e0', '#8fcdf5', '#d9b99b']
const color = l => COLORES[(l.charCodeAt(0) - 97) % 8]
const guardar = (k, v) => { try { localStorage.setItem('rimaycompas.' + k, v) } catch {} }
const leer = k => { try { return localStorage.getItem('rimaycompas.' + k) } catch { return null } }
let an = null, previo = null

// ---------------------------------------------------------------- dibujo de un verso
function silabas (v) {
  return v.grupos.map((g, i) => {
    const fin = g.tonica && !v.grupos.slice(i + 1).some(x => x.tonica)
    const texto = g.partes.map((p, k) => (k ? '<u>' + (p.inicio ? '‿' : '') + '</u>' : '') + esc(p.texto)).join('')
    const nueva = i && g.partes[0].inicio
    return (nueva ? '</span>' : '') + (v.cesura === i && i ? '<span class="ces" title="Cesura"></span>' : '') + (nueva || !i ? '<span class="w">' : '') +
      `<span class="s${g.tonica ? ' t' : ''}${fin ? ' f' : ''}"><span>${texto}</span><i></i></span>`
  }).join('') + '</span>'
}
const letra = v => v.letra ? `<span class="let" style="background:${color(v.letra)}">${v.medida >= 9 ? v.letra.toUpperCase() : v.letra}</span>` : '<span class="let no" title="Verso suelto">–</span>'

const EXPLICA = {
  dialefa: 'se pronuncian separadas dos vocales que podrían unirse', sinéresis: 'se juntan dos vocales que forman hiato',
  diéresis: 'se separa un diptongo', compensación: 'la sílaba de más se cede al verso anterior'
}
function detalle (v) {
  const p = []
  const cuenta = v.cesura ? `Dos mitades de ${v.compuesto} sílabas` : `${v.gramaticales} sílabas gramaticales, ${v.foneticas} al unir vocales; final ${v.final}${{ agudo: ' (+1)', llano: '', esdrújulo: ' (−1)' }[v.final]}`
  p.push(`${cuenta}: ${v.nombre} de ${v.medida}.`)
  p.push(`Acentos en ${v.acentos.map(a => a + (v.clases[a] === 'antirrítmico' ? ' (antirrítmico)' : v.clases[a] === 'extrarrítmico' ? ' (extrarrítmico)' : '')).join(', ')}. Ritmo ${v.eje}${v.ritmo ? `, tipo ${v.ritmo}` : ''}.`)
  v.licencias.forEach(l => p.push(`Licencia: ${l.tipo} en «${esc(l.donde)}»; ${EXPLICA[l.tipo]}.`))
  if (!v.ajustado && v.cerca) { const d = v.medida - v.cerca; p.push(`Respecto a las ${v.cerca} sílabas del poema, ${d > 0 ? 'sobra' : 'falta'}${Math.abs(d) > 1 ? 'n' : ''} ${Math.abs(d)}.`) }
  p.push(`Termina en ${esc(v.rima.terminacion)}, asonancia ${esc(v.rima.asonante)}.`)
  return p.map(x => `<p>${x}</p>`).join('')
}
function verso (v, i, abierto) {
  return `<details class="v"${abierto ? ' open' : ''}><summary><span class="num">${i + 1}</span><span class="silabas">${silabas(v)}</span><span class="med${v.ajustado ? '' : ' mal'}" title="Sílabas métricas">${v.medida}</span>${letra(v)}</summary><div class="det">${detalle(v)}</div></details>`
}
const barras = (lista, total) => lista.map(([k, n]) => `<div class="barra"><span>${esc(may(k))}</span><span class="pista"><i style="width:${n / total * 100}%"></i></span><span>${n}</span></div>`).join('') || '<p>Ninguno.</p>'

function resumen (a) {
  const m = a.metricas, d = a.medidas.filter(x => x.parte >= 0.15).slice(0, 3).map(x => `${x.nombre}s`)
  const r = m.tiposRima.map(([t]) => t)
  return `${cuantos(m.versos, 'verso', 'versos')}, sobre todo ${d.length ? d.join(' y ') : 'de medida cambiante'}; ${r.length ? `rima ${r.join(' y ')}` : 'sin rima final'}.`
}

// ---------------------------------------------------------------- analizar
function pintar () {
  const texto = $('poema').value
  an = Metrica.analizar(texto, { seseo: $('seseo').checked, ajustar: $('ajuste').checked })
  $('copiar').disabled = !an
  if (!an) {
    $('partitura').innerHTML = '<h2>Escribe el primer verso</h2><p class="sub">Aquí aparecerá su partitura: un punto por sílaba, grande donde cae el acento. También puedes empezar con un clásico.</p><button class="pri" data-abrir="mirada">Probar con Bécquer</button>'
    $('informe').innerHTML = ''; pintarParecidos(); return
  }
  $('partitura').innerHTML = `<h2>${esc(an.forma)}</h2><p class="sub">${esc(resumen(an))}</p>` + an.estrofas.map(e =>
    `<div class="estrofa"><div class="cab"><span>${esc(e.tipo || cuantos(e.fin - e.ini, 'verso', 'versos'))}</span><span>${esc(e.esquema)}</span></div>${an.versos.slice(e.ini, e.fin).map((v, k) => verso(v, e.ini + k)).join('')}</div>`).join('') +
    `<p class="nota">Punto grande: sílaba acentuada. Punto rojo: último acento, el que fija la medida. ‿ marca vocales unidas entre palabras. Toca un verso para ver su cuenta.${an.dividido ? ' El poema venía sin espacios y se dividió en estrofas.' : ''}</p>`
  informe(); pintarParecidos()
}

function revisar () {
  const o = [], v = an.versos, lista = is => is.map(i => i + 1).join(', ')
  const mal = v.flatMap((x, i) => x.ajustado ? [] : [i])
  mal.slice(0, 12).forEach(i => o.push(`Verso ${i + 1}: mide ${v[i].medida} y el poema pide ${v[i].cerca}.`))
  if (mal.length > 12) o.push(`Y ${mal.length - 12} versos más fuera de medida.`)
  const lic = v.flatMap((x, i) => x.licencias.length ? [i] : [])
  if (lic.length) o.push(`Solo miden bien con una licencia: ${lic.length > 1 ? 'versos' : 'verso'} ${lista(lic)}. Léelos en voz alta para decidir si suenan naturales.`)
  if (an.metricas.antirritmicos.length) o.push(`Acento pegado al último (antirrítmico) en ${lista(an.metricas.antirritmicos)}. Puede ser un tropiezo o un énfasis buscado.`)
  an.rimas.forEach(g => { if (g.repetidas.length) o.push(`La rima ${g.letra} repite palabra final: ${g.repetidas.map(esc).join(', ')}.`) })
  an.ecos.slice(0, 8).forEach(e => o.push(`Rima interna en el verso ${e.verso + 1}: «${esc(e.palabra)}» suena con «${esc(e.con)}»${e.versoFinal !== e.verso ? `, final del verso ${e.versoFinal + 1}` : ''}.`))
  return o
}
function informe () {
  const m = an.metricas, T = m.versos
  const cifras = [[num(m.promedio), 'sílabas por verso'], [pct(m.regularidad), 'de versos en medida'], [pct(m.rimados), 'de versos rimados'], [m.sinalefas, 'sinalefas'], [num(m.acentosPorVerso), 'acentos por verso'], [pct(m.distintas / m.palabras), 'de palabras distintas']]
  const pend = revisar()
  $('informe').innerHTML = `<section class="band"><h2>Métricas del poema</h2>
<div class="cifras">${cifras.map(([a, b]) => `<div><b>${a}</b>${b}</div>`).join('')}</div>
<div class="cols">
<div><h3>Dónde cae el acento</h3><p class="nota">Porcentaje de versos acentuados en cada sílaba.</p><div class="perfil">${m.perfil.map((x, i) => `<div${x === Math.max(...m.perfil) ? ' class="fin"' : ''} title="Sílaba ${i + 1}: ${pct(x)}">${x > 0 && m.perfil.length < 12 ? Math.round(x * 100) : ''}<i style="height:${x * 125}px"></i>${i + 1}</div>`).join('')}</div></div>
<div><h3>Medida de los versos</h3>${barras(an.medidas.map(x => [`${x.nombre} (${x.medida})`, x.versos.length]), T)}
<h3>Final del verso</h3>${barras(m.finales, T)}</div>
<div><h3>Tipo de ritmo</h3>${barras(m.ritmos.length ? m.ritmos : m.ejes.map(([k, n]) => ['Eje ' + k, n]), T)}
<h3>Totales</h3>${`<p>${cuantos(m.silabas, 'sílaba métrica', 'sílabas métricas')}, ${cuantos(m.palabras, 'palabra', 'palabras')} y ${cuantos(m.estrofas, 'estrofa', 'estrofas')}. La medida varía ${num(m.desviacion)} sílabas (desviación típica).</p>`}${m.licencias.length ? `<p>Licencias: ${m.licencias.map(([k, n]) => `${k} ${n}`).join(', ')}.</p>` : '<p>No hizo falta ninguna licencia.</p>'}</div>
</div></section>
<section class="band claro"><div class="cols"><div><h2>Rimas</h2>${an.rimas.map(g => `<div class="rima"><span class="let" style="background:${color(g.letra)}">${g.letra}</span><div><b>${esc(g.sonido)}</b>, ${g.tipo}<br>${g.versos.map(i => `${esc(an.versos[i].rima.palabra)} <span class="nota">${i + 1}</span>`).join(', ')}</div></div>`).join('') || '<p>No hay versos que rimen entre sí al final.</p>'}</div>
<div><h2>Para revisar</h2>${pend.length ? `<ul>${pend.map(x => `<li>${x}</li>`).join('')}</ul>` : '<p>Nada que señalar: medida, acentos y rimas son regulares.</p>'}
<p class="nota">La métrica admite varias lecturas. Tu oído manda.</p>
<p><a href="#aprender">Ver poemas clásicos parecidos</a></p></div></div></section>`
}
function informeTexto () {
  const m = an.metricas
  return [`${an.forma}`, resumen(an), '', ...an.estrofas.flatMap(e => [`${e.tipo || 'Estrofa'}: ${e.esquema}`, ...an.versos.slice(e.ini, e.fin).map((v, k) => `${e.ini + k + 1}. ${v.grupos.map((g, i) => (i ? g.partes[0].inicio ? ' ' : '-' : '') + g.partes.map((p, k) => (k && p.inicio ? '‿' : '') + p.texto).join('')).join('')}  [${v.medida}${v.letra ? ', ' + v.letra : ''}; acentos ${v.acentos.join('-')}]`), '']),
    `Sílabas por verso: ${num(m.promedio)}. Versos en medida: ${pct(m.regularidad)}. Versos rimados: ${pct(m.rimados)}. Sinalefas: ${m.sinalefas}.`,
    ...an.rimas.map(g => `Rima ${g.letra} (${g.sonido}, ${g.tipo}): ${g.versos.map(i => an.versos[i].rima.palabra).join(', ')}`), ''].join('\n') + revisar().map(x => '- ' + x.replace(/&#39;/g, "'").replace(/&amp;/g, '&')).join('\n')
}
function poner (texto) {
  previo = $('poema').value; $('deshacer').disabled = false
  $('poema').value = texto; guardar('texto', texto); pintar()
}
let espera
$('poema').addEventListener('input', () => { guardar('texto', $('poema').value); clearTimeout(espera); espera = setTimeout(pintar, 200) })
for (const id of ['seseo', 'ajuste']) $(id).addEventListener('change', () => { guardar(id, $(id).checked ? '1' : '0'); pintar() })
$('limpiar').onclick = () => { poner(''); $('poema').focus() }
$('deshacer').onclick = () => poner(previo)
$('copiar').onclick = async () => {
  let ok = true
  try { await navigator.clipboard.writeText(informeTexto()) } catch { ok = false }
  $('copiar').textContent = ok ? 'Copiado' : 'No se pudo copiar'; setTimeout(() => { $('copiar').textContent = 'Copiar informe' }, 1800)
}

// ---------------------------------------------------------------- aprender
const LIB = BIBLIOTECA.map(p => ({ ...p, an: Metrica.analizar(p.texto) }))
function tarjeta (p, extra = '') {
  const l = p.texto.split('\n'), corte = l.length > 9 ? (l.indexOf('') > 2 && l.indexOf('') < 13 ? l.indexOf('') : 8) : l.length
  return `<article class="poema"><h3>${esc(p.titulo)}</h3><p>${esc(p.autor)}${p.parte ? `, ${esc(p.parte)}` : ''}</p><p><b>${esc(p.an.forma)}</b></p>${extra}
<pre>${esc(l.slice(0, corte).join('\n'))}</pre>${corte < l.length ? `<details><summary>Seguir leyendo</summary><pre>${esc(l.slice(corte).join('\n').trim())}</pre></details>` : ''}
<p>${esc(p.nota)}</p><div class="fila"><button data-abrir="${p.id}">Ver su partitura</button></div></article>`
}
function pintarParecidos () {
  const limpio = t => t.replace(/\s+/g, ' ').trim(), actual = limpio($('poema').value)
  if (!an) { $('s-parecidos').innerHTML = '<h2>Poemas parecidos al tuyo</h2><p>Escribe un poema en <a href="#analizar">Analizar</a> y aquí verás clásicos con su misma forma, medida o rima.</p>'; return }
  const top = LIB.filter(p => limpio(p.texto) !== actual).map(p => ({ p, c: Metrica.comparar(an, p.an) })).sort((a, b) => b.c.puntos - a.c.puntos).slice(0, 3)
  $('s-parecidos').innerHTML = `<h2>Poemas parecidos al tuyo</h2><p>Comparados por forma, medida, rima y acentos con «${esc(an.versos[0].texto.replace(/[.,;:]$/, ''))}».</p>
<div class="poemas">${top.map(({ p, c }) => tarjeta(p, `<p>Se parece un ${c.puntos} %${c.razones.length ? ': ' + esc(c.razones.join('; ')) : ''}.</p>`)).join('')}</div>`
}
const GRUPOS = { 'Todas las formas': () => true, Sonetos: f => /^Soneto/.test(f), 'Arte menor (hasta 8 sílabas)': (f, a) => a.medidas[0].medida <= 8, 'Arte mayor (9 o más)': (f, a) => a.medidas[0].medida >= 9,
  'Rima asonante': (f, a) => a.rimas.some(g => g.tipo === 'asonante'), 'Rima consonante': (f, a) => a.metricas.tiposRima[0]?.[0] === 'consonante', 'Sin rima o verso libre': f => /libre$|blanco/.test(f) }
$('filtro').innerHTML = Object.keys(GRUPOS).map(k => `<option>${k}</option>`).join('')
const pintarLib = () => { $('biblioteca').innerHTML = LIB.filter(p => GRUPOS[$('filtro').value](p.an.forma, p.an)).map(p => tarjeta(p)).join('') }
$('filtro').onchange = pintarLib

const LECCIONES = [
  ['Contar hasta el último acento', 'La medida es la posición del último acento más una sílaba. Por eso un final agudo suma una, uno llano queda igual y uno esdrújulo resta una.', ['jugando llamarán', 'en su mitad podrido']],
  ['Sinalefa', 'Cuando una palabra acaba en vocal y la siguiente empieza por vocal, ambas suenan en una sola sílaba. La h no lo impide.', ['viento en popa a toda vela']],
  ['Licencias', 'El poeta puede separar lo que se une (dialefa, diéresis) o unir lo que se separa (sinéresis) para cuadrar el verso. Si se abusa, el oído lo nota.', ['cuando hace la calor'], 8],
  ['Ritmo', 'El endecasílabo clásico lleva acento en la 6.ª, o en la 4.ª y la 8.ª. Con la 1.ª es enfático, con la 2.ª heroico, con la 3.ª melódico y con la 4.ª sáfico.', ['Cerrar podrá mis ojos la postrera', 'en tu balcón sus nidos a colgar']],
  ['Cesura', 'Los versos largos se parten en dos mitades que se miden por separado. El alejandrino es 7 + 7, y entre ellas no hay sinalefa.', ['Mi infancia son recuerdos de un patio de Sevilla,\nmi historia, algunos casos que recordar no quiero.']],
  ['Rima', 'Consonante: coinciden vocales y consonantes desde el último acento (sincero / enero). Asonante: solo las vocales (cielo / beso). Las mayúsculas del esquema indican versos de nueve sílabas o más.', ['Por una mirada, un mundo;\npor una sonrisa, un cielo;\npor un beso... ¡Yo no sé\nqué te diera por un beso!']]
]
$('lecciones').innerHTML = LECCIONES.map(([t, d, ej, meta]) => `<div class="lec"><h3>${t}</h3><p>${d}</p>${ej.map(x => {
  const a = Metrica.analizar(meta ? 'cuando los trigos encañan\n' + x + '\ncuando canta la calandria\ny responde el ruiseñor' : x)
  return `<div class="ej">${(meta ? [a.versos[1]] : a.versos).map((v, i) => verso(v, i)).join('')}</div>`
}).join('')}</div>`).join('')

// Ejercicios
const azar = l => l[Math.floor(Math.random() * l.length)]
const VERSOS = LIB.flatMap(p => p.an.versos.filter(v => v.ajustado && !v.licencias.length).map(v => ({ v, p })))
let reto, aciertos = 0, intentos = 0
function nuevoReto () {
  if (Math.random() < 0.6) {
    const { v, p } = azar(VERSOS), min = Math.max(3, v.medida - 1 - Math.floor(Math.random() * 3))
    reto = { pregunta: '¿Cuántas sílabas métricas tiene?', cuerpo: esc(v.texto), ops: [0, 1, 2, 3].map(i => String(min + i)), ok: String(v.medida), tras: `<div class="ej">${verso(v, 0, true)}</div><p class="nota">${esc(p.titulo)}, ${esc(p.autor)}</p>` }
  } else {
    const a = azar(VERSOS).v, tipo = azar(['consonante', 'asonante', 'no riman'])
    const que = b => b.rima.palabra === a.rima.palabra ? '' : b.rima.consonante === a.rima.consonante ? 'consonante' : b.rima.asonante === a.rima.asonante ? 'asonante' : 'no riman'
    const b = azar(VERSOS.filter(x => que(x.v) === tipo)) || azar(VERSOS.filter(x => que(x.v) === 'no riman'))
    reto = { pregunta: '¿Cómo riman estas dos palabras?', cuerpo: `${esc(a.rima.palabra)} / ${esc(b.v.rima.palabra)}`, ops: ['consonante', 'asonante', 'no riman'], ok: que(b.v), tras: `<p>Desde el último acento: ${esc(a.rima.terminacion)} y ${esc(b.v.rima.terminacion)}. Vocales: ${esc(a.rima.asonante)} y ${esc(b.v.rima.asonante)}.</p>` }
  }
  pintarReto()
}
function pintarReto (r) {
  $('reto').innerHTML = `<h3>${reto.pregunta}</h3><p class="verso">${reto.cuerpo}</p><div class="fila">${reto.ops.map(o => `<button data-r="${o}"${r ? ' disabled' : ''}${r && o === reto.ok ? ' class="pri" style="opacity:1"' : ''}>${may(o)}</button>`).join('')}</div>
<div aria-live="polite">${r ? `<p><b>${r === reto.ok ? 'Correcto.' : `No: la respuesta es ${reto.ok}.`}</b></p>${reto.tras}<button class="pri" id="otro">Otro ejercicio</button>` : ''}</div>${intentos ? `<p class="nota">Llevas ${cuantos(aciertos, 'acierto', 'aciertos')} de ${intentos}.</p>` : ''}`
}
$('reto').addEventListener('click', e => {
  const r = e.target.dataset.r
  if (r) { intentos++; if (r === reto.ok) aciertos++; pintarReto(r); $('otro').focus() } else if (e.target.id === 'otro') { nuevoReto(); $('reto').querySelector('button').focus() }
})

document.addEventListener('click', e => {
  const id = e.target.dataset?.abrir
  if (!id) return
  poner(BIBLIOTECA.find(p => p.id === id).texto); location.hash = 'analizar'; ruta(); scrollTo(0, 0)
})
function ruta () {
  const v = location.hash === '#aprender' ? 'aprender' : 'analizar', cambia = $('v-' + v).hidden
  for (const x of ['analizar', 'aprender']) { $('v-' + x).hidden = x !== v; if (x === v) $('n-' + x).setAttribute('aria-current', 'page'); else $('n-' + x).removeAttribute('aria-current') }
  if (cambia) scrollTo(0, 0)
}
addEventListener('hashchange', ruta)

function iniciar (d = {}) {
  for (const id of ['seseo', 'ajuste']) $(id).checked = d[id] ?? leer(id) !== '0'
  $('poema').value = d.texto ?? leer('texto') ?? BIBLIOTECA[0].texto
  pintar(); pintarLib(); nuevoReto(); ruta()
}
const hot = window.claude?.hot
hot?.snapshot?.(() => ({ texto: $('poema').value, seseo: $('seseo').checked, ajuste: $('ajuste').checked }))
if (hot?.ready) hot.ready(iniciar); else iniciar(hot?.data ?? {})
}
