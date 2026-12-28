/* Motor de métrica española: sílabas, sinalefas, acentos, medida, rima y estrofa.
   Sin dependencias. En el navegador queda en la variable global Metrica;
   en Node se carga con require('./motor.js'). */
const Metrica = (() => {
  'use strict'

  // ---------------------------------------------------------------- letras
  const FUERTES = 'aeoáéó', DEBILES = 'iuüï', DEBILES_TILDE = 'íú', TILDES = 'áéíóú'
  const VOCALES = FUERTES + DEBILES + DEBILES_TILDE
  const GRUPOS = /^([pbcgfkt][lr]|dr)$/
  const ABERTURA = { a: 5, o: 4, e: 3, i: 1, u: 1 }
  const sinTilde = s => s.replace(/[áéíóúïü]/g, c => 'aeiouiu'['áéíóúïü'.indexOf(c)])

  // Palabras que normalmente no llevan acento dentro del verso.
  const ATONAS = new Set(('el la los las lo al del a ante bajo cabe con contra de desde en entre hacia hasta para por sin so ' +
    'sobre tras y e o u ni que pero sino si pues porque aunque mas como cuando donde do quien quienes cuyo cuya cuyos cuyas ' +
    'cual cuan cuanto me te se le les nos os mi mis tu tus su sus nuestro nuestra nuestros nuestras vuestro vuestra vuestros vuestras ' +
    'tan mientras don doña fray sor san conque aun').split(' '))
  const NO_ADVERBIO = new Set(('mente demente clemente inclemente vehemente aumente fomente lamente comente cimente atormente alimente ' +
    'experimente argumente documente ornamente fermente escarmente incremente complemente implemente reglamente cemente semente').split(' '))
  // Diptongos que los poetas separan con frecuencia (cru-el, su-a-ve...).
  const DIERESIS_FACIL = /^(cruel|suave|ruido|ruina|viaje|viajer|diablo|diari|diana|piano|triunf|glorios|curios|precios|gracios|espacios|union|vision|pasion|ocasion|confian|criatur|crian|crio|guion|orient|quiet|inquiet|vio|jui|fiel|dueto|huid|santuari|virtuos|confia|desconfia|piedad|viud)/

  // ---------------------------------------------------------------- sílabas de una palabra
  // Divide en unidades: {t: texto, v: vocal o ''}
  function unidades (pal) {
    const p = pal.toLowerCase(), u = []
    for (let i = 0; i < p.length; i++) {
      const c = p[i], sig = p[i + 1] || ''
      const add = (n, v = '') => { u.push({ t: pal.slice(i, i + n), v }); i += n - 1 }
      if ((c === 'q' && sig === 'u') || (c === 'g' && sig === 'u' && 'eiéí'.includes(p[i + 2] || '-'))) add(2)
      else if (/^(ch|ll|rr)$/.test(c + sig)) add(2)
      else if (c === 'g' && sig === 'ü') { add(1); u.push({ t: pal[++i], v: 'u' }) }
      else if (c === 'y') add(1, sig && VOCALES.includes(sig) ? '' : 'i')
      else if (VOCALES.includes(c)) add(1, c)
      else add(1)
    }
    return u
  }

  // ¿Dos vocales contiguas van en sílabas distintas?
  function hiato (a, b) {
    if ('ïü'.includes(a) || 'ïü'.includes(b)) return true // diéresis escrita
    const fa = FUERTES.includes(a), fb = FUERTES.includes(b)
    if (fa && fb) return true
    return (fa && DEBILES_TILDE.includes(b)) || (fb && DEBILES_TILDE.includes(a))
  }

  const cacheSilabas = new Map()
  /* Devuelve {silabas:[{texto, vocales, ataque, coda, tonica}], tonica, uniones}
     uniones: puntos donde cabe una licencia (sinéresis o diéresis). */
  function silabear (palabra) {
    if (cacheSilabas.has(palabra)) return cacheSilabas.get(palabra)
    const u = unidades(palabra), nucleos = []
    for (let i = 0; i < u.length; i++) {
      if (!u[i].v) continue
      const n = nucleos[nucleos.length - 1]
      if (n) {
        // La h intercalada no impide el diptongo, salvo en hue-, hie-, hua-.
        const h = i - n.fin === 2 && u[i - 1].t.toLowerCase() === 'h'
        const pegada = i - n.fin === 1 || (h && !(u[i + 1] && /^(u[eéaá]|i[eé])$/.test(u[i].v + u[i + 1].v)))
        const prev = u[n.fin].v
        // En fuerte + débil + fuerte la débil pasa a la sílaba siguiente (pa-ra-no-ia).
        const cede = pegada && 'iu'.includes(u[i].v) && FUERTES.includes(prev) && u[i + 1] && u[i + 1].v && FUERTES.includes(u[i + 1].v)
        if (pegada && !cede && !hiato(prev, u[i].v)) { n.fin = i; continue }
      }
      nucleos.push({ ini: i, fin: i })
    }
    if (!nucleos.length) {
      const r = { silabas: [{ texto: palabra, vocales: '', ataque: palabra, coda: '', letras: '' }], tonica: 0 }
      cacheSilabas.set(palabra, r); return r
    }
    // Reparto de consonantes
    const cortes = [0]
    for (let k = 1; k < nucleos.length; k++) {
      const a = nucleos[k - 1].fin + 1, b = nucleos[k].ini, n = b - a
      let c = b
      if (n === 1) c = b - 1
      else if (n > 1) {
        const par = (u[b - 2].t + u[b - 1].t).toLowerCase()
        c = GRUPOS.test(par) ? b - 2 : u[b - 1].t.toLowerCase() === 'h' && n === 2 ? b - 1 : b - 1
      }
      cortes.push(c)
    }
    cortes.push(u.length)
    const txt = (a, b) => u.slice(a, b).map(x => x.t).join('')
    const silabas = nucleos.map((n, k) => ({
      texto: txt(cortes[k], cortes[k + 1]),
      ataque: txt(cortes[k], n.ini).toLowerCase(),
      vocales: u.slice(n.ini, n.fin + 1).map(x => x.v).join(''),
      letras: u.slice(n.ini, n.fin + 1).map(x => x.t).join(''),
      coda: txt(n.fin + 1, cortes[k + 1]).toLowerCase()
    }))
    // Sílaba tónica
    let tonica = silabas.findIndex(s => [...s.vocales].some(v => TILDES.includes(v)))
    if (tonica < 0) {
      const ult = palabra.toLowerCase().slice(-1)
      tonica = silabas.length > 1 && /[aeiouïüns]/.test(ult) ? silabas.length - 2 : silabas.length - 1
    }
    const r = { silabas, tonica }
    cacheSilabas.set(palabra, r)
    return r
  }

  function esAdverbioMente (p) {
    return /[aelrnzs]mente$/.test(p) && !NO_ADVERBIO.has(p) && silabear(p.slice(0, -5)).silabas.length > 1
  }
  function acentosDe (palabra) {
    const p = palabra.toLowerCase(), s = silabear(palabra)
    if (ATONAS.has(p)) return []
    if (esAdverbioMente(p)) return [silabear(p.slice(0, -5)).tonica, s.silabas.length - 2]
    return [s.tonica]
  }

  // ---------------------------------------------------------------- verso
  const abre = v => ABERTURA[sinTilde(v)] || 0
  function concava (vocales) { // a-o-a no cabe en una sola sílaba; o-a-e sí
    const n = [...vocales].map(abre)
    for (let i = 1; i < n.length - 1; i++) {
      if (Math.max(...n.slice(0, i)) > n[i] && Math.max(...n.slice(i + 1)) > n[i]) return true
    }
    return false
  }

  function tokens (texto) {
    const re = /[\p{L}\p{M}]+/gu, out = []
    let m, fin = 0
    const t = texto.normalize('NFC').replace(/[àèìòù]/gi, c => ({ à: 'á', è: 'é', ì: 'í', ò: 'ó', ù: 'ú', À: 'Á', È: 'É', Ì: 'Í', Ò: 'Ó', Ù: 'Ú' })[c])
    while ((m = re.exec(t))) { out.push({ palabra: m[0], antes: t.slice(fin, m.index), ini: m.index }); fin = m.index + m[0].length }
    return { lista: out, resto: t.slice(fin), texto: t }
  }

  /* Prepara un tramo (verso o hemistiquio): sílabas gramaticales y las
     "juntas" donde dos vocales se tocan. junta.unida = se cuentan juntas. */
  function preparar (palabras) {
    const sil = [], juntas = []
    palabras.forEach((w, pi) => {
      const s = silabear(w.palabra), ult = pi === palabras.length - 1
      let ac = acentosDe(w.palabra)
      if (ult && !ac.length) ac = [s.tonica]
      const limpio = sinTilde(w.palabra.toLowerCase()), base = sil.length
      s.silabas.forEach((x, k) => sil.push({ ...x, palabra: pi, tonica: ac.includes(k), fuerte: ac.includes(k), inicio: k === 0, final: k === s.silabas.length - 1 }))
      for (let k = 0; k < s.silabas.length; k++) {
        const x = sil[base + k], y = sil[base + k + 1]
        if (k + 1 < s.silabas.length && !x.coda && /^h?$/.test(y.ataque)) {
          const explicita = /[ïü]$/.test(x.vocales) || /^[ïü]/.test(y.vocales)
          const tilde = /[íú]$/.test(x.vocales) || /^[íú]/.test(y.vocales)
          const costo = explicita ? 9 : tilde ? 1.5 : x.tonica || y.tonica ? 1.1 : 0.8
          juntas.push({ tipo: 'sineresis', i: base + k, unida: false, costo })
        }
        // Diptongo separable
        const v = x.vocales
        if (v.length > 1) {
          const d = [...v].findIndex((c, i) => i < v.length - 1 && 'iu'.includes(c))
          let costo = 2.6
          if (d >= 0 && !/^(ie|ié|ue|ué)/.test(v.slice(d))) costo = 1.4
          if (DIERESIS_FACIL.test(limpio)) costo = 0.8
          juntas.push({ tipo: 'dieresis', i: base + k, unida: true, costo, corte: d >= 0 ? d + 1 : 1 })
        }
      }
    })
    // Encuentros entre palabras
    for (let i = 0; i < sil.length - 1; i++) {
      const a = sil[i], b = sil[i + 1]
      if (a.palabra === b.palabra || a.coda || !a.vocales || !/^h?$/.test(b.ataque)) continue
      if (b.ataque === 'h' && /^(u[eéaá]|i[eé])/.test(b.vocales)) continue
      const sep = palabras[b.palabra].antes
      const fuerte = /[.;:?!¿¡…—–()]/.test(sep), coma = /,/.test(sep)
      let costo = 1
      if (a.tonica) costo -= 0.2
      if (b.tonica) costo -= 0.35
      if (fuerte) costo -= 0.3; else if (coma) costo -= 0.15
      if (b.ataque === 'h') costo -= 0.1
      juntas.push({ tipo: 'sinalefa', i, unida: true, costo: Math.max(0.2, costo), pausa: fuerte })
    }
    juntas.sort((a, b) => a.i - b.i || (a.tipo === 'dieresis' ? -1 : 1))
    // La dialefa ante la última sílaba acentuada es la más natural.
    const ultT = sil.map(s => s.tonica).lastIndexOf(true)
    for (const j of juntas) if (j.tipo === 'sinalefa' && j.i + 1 === ultT) j.costo = Math.max(0.15, j.costo - 0.3)
    // Encuentros imposibles de unir (a-o-a, a-y-a): se separan de oficio.
    let grupo = sil.length ? sil[0].vocales : ''
    for (let i = 0; i < sil.length - 1; i++) {
      const j = juntas.find(x => x.i === i && x.tipo === 'sinalefa')
      const nuevo = sil[i + 1].vocales
      if (!j) { grupo = nuevo; continue }
      if (concava(grupo + nuevo)) {
        const prev = juntas.find(x => x.i === i - 1 && x.tipo === 'sinalefa' && x.unida)
        if (prev && sil[i].inicio && sil[i].final && sil[i].vocales.length === 1 && !concava(sil[i].vocales + nuevo)) {
          prev.unida = false; prev.forzada = true; grupo = sil[i].vocales + nuevo
        } else { j.unida = false; j.forzada = true; grupo = nuevo }
      } else grupo += nuevo
    }
    return { palabras, sil, juntas, ultT }
  }

  // Convierte el estado actual de las juntas en sílabas métricas.
  function montar (tr) {
    const { sil, juntas } = tr, grupos = []
    const unida = i => juntas.some(j => j.i === i && j.tipo !== 'dieresis' && j.unida)
    for (let i = 0; i < sil.length; i++) {
      const s = sil[i], rota = juntas.find(j => j.i === i && j.tipo === 'dieresis' && !j.unida)
      let piezas = [s]
      if (rota) {
        const n = s.ataque.length + [...s.letras].slice(0, rota.corte).join('').length
        // el acento queda en la mitad que contiene la vocal tónica
        const fuerte = [...s.vocales].findIndex(v => TILDES.includes(v) || 'aeo'.includes(v))
        const enSegunda = (fuerte < 0 ? 1 : fuerte) >= rota.corte
        piezas = [
          { ...s, texto: s.texto.slice(0, n), tonica: s.tonica && !enSegunda, final: false },
          { ...s, texto: s.texto.slice(n), tonica: s.tonica && enSegunda, inicio: false }
        ]
      }
      piezas.forEach((p, k) => {
        const pega = k === 0 && i > 0 && unida(i - 1)
        if (pega) { const g = grupos[grupos.length - 1]; g.partes.push(p); g.tonica = g.tonica || p.tonica } else grupos.push({ partes: [p], tonica: p.tonica })
      })
    }
    const ult = grupos.map(g => g.tonica).lastIndexOf(true)
    const tras = grupos.length - 1 - ult
    return {
      grupos,
      gramaticales: sil.length,
      foneticas: grupos.length,
      medida: ult + 2,
      acentos: grupos.flatMap((g, i) => g.tonica ? [i + 1] : []),
      final: tras === 0 ? 'agudo' : tras === 1 ? 'llano' : 'esdrújulo'
    }
  }

  // Lleva un tramo a la medida pedida usando las licencias más baratas.
  function ajustar (tr, meta) {
    const natural = montar(tr), dif = meta - natural.medida
    if (!dif) return { ok: true, costo: 0, cambios: [] }
    if (Math.abs(dif) > 2) return { ok: false, costo: 9, cambios: [] }
    const cand = tr.juntas.filter(j => !j.forzada && (dif > 0 ? j.unida : !j.unida) && (j.i < tr.ultT || (dif > 0 && j.i === tr.ultT && j.tipo === 'dieresis' && j.costo < 1)))
      .filter(j => !(j.tipo === 'sineresis' && j.i + 1 === tr.ultT && /[íú]/.test(tr.sil[j.i + 1].vocales)))
      .sort((a, b) => a.costo - b.costo)
    const cambios = cand.slice(0, Math.abs(dif)), costo = cambios.reduce((s, j) => s + j.costo, 0)
    if (cambios.length < Math.abs(dif) || costo > 1.6 * Math.abs(dif) || costo > 2.2) return { ok: false, costo: 9, cambios: [] }
    return { ok: true, costo, cambios }
  }
  const aplicar = cambios => cambios.forEach(j => { j.unida = !j.unida; j.licencia = true })

  function nombreLicencia (tr, j) {
    const a = tr.sil[j.i], b = tr.sil[j.i + 1], pal = i => tr.palabras[i].palabra
    if (j.tipo === 'sinalefa') return { tipo: 'dialefa', donde: `${pal(a.palabra)} | ${pal(b.palabra)}` }
    if (j.tipo === 'dieresis') return { tipo: 'diéresis', donde: pal(a.palabra) }
    return { tipo: 'sinéresis', donde: pal(a.palabra) }
  }

  // ---------------------------------------------------------------- ritmo
  const ENDECA = [
    ['dactílico', a => a.has(4) && a.has(7) && !a.has(6)],
    ['enfático', a => a.has(6) && a.has(1) && !a.has(2) && !a.has(3) && !a.has(4)],
    ['heroico', a => a.has(6) && a.has(2)],
    ['melódico', a => a.has(6) && a.has(3)],
    ['sáfico', a => a.has(4) && (a.has(6) || a.has(8))],
    ['vacío', a => a.has(6)]
  ]
  const OCTO = [
    ['dactílico', a => a.has(1) && a.has(4)],
    ['trocaico', a => a.has(3) && !a.has(2) && !a.has(4) && !a.has(6)],
    ['mixto', a => a.has(2) || a.has(4)]
  ]
  function tipoRitmico (medida, acentos) {
    const t = medida === 11 ? ENDECA : medida === 8 ? OCTO : null
    if (!t) return null
    const f = t.find(([, ok]) => ok(new Set(acentos)))
    return f ? f[0] : null
  }
  const NOMBRES = { 2: 'bisílabo', 3: 'trisílabo', 4: 'tetrasílabo', 5: 'pentasílabo', 6: 'hexasílabo', 7: 'heptasílabo', 8: 'octosílabo', 9: 'eneasílabo', 10: 'decasílabo', 11: 'endecasílabo', 12: 'dodecasílabo', 13: 'tridecasílabo', 14: 'tetradecasílabo', 15: 'pentadecasílabo', 16: 'hexadecasílabo' }
  const nombreMedida = (n, compuesto) => compuesto === 7 ? 'alejandrino' : NOMBRES[n] || `verso de ${n} sílabas`

  // ---------------------------------------------------------------- rima
  function fonetica (s, op) {
    let t = s.toLowerCase().replace(/y$/, 'i').replace(/ch/g, 'C').replace(/h/g, '').replace(/ll/g, op.seseo ? 'y' : 'L').replace(/rr/g, 'R')
      .replace(/qu(?=[eiéí])/g, 'k').replace(/gu(?=[eiéí])/g, 'G').replace(/g(?=[eiéí])/g, 'j').replace(/G/g, 'g')
      .replace(/c(?=[eiéí])/g, 'z').replace(/c/g, 'k').replace(/v/g, 'b').replace(/x/g, 'ks')
    if (op.seseo) t = t.replace(/z/g, 's')
    return sinTilde(t)
  }
  function rimaDe (palabra, op) {
    const s = silabear(palabra), x = s.silabas[s.tonica]
    const vs = [...x.vocales], ls = [...x.letras]
    let k = vs.findIndex(v => TILDES.includes(v))
    if (k < 0) k = vs.findIndex(v => 'aeo'.includes(v))
    if (k < 0) k = vs.length - 1
    // desde la vocal tónica hasta el final de la palabra
    const resto = ls.slice(k).join('') + x.coda + s.silabas.slice(s.tonica + 1).map(y => y.texto).join('')
    const nucleo = y => { const v = sinTilde(y.vocales); return [...v].find(c => 'aeo'.includes(c)) || ({ i: 'e', u: 'o' })[v.slice(-1)] || '' }
    const tonica = sinTilde(vs[k] || '')
    const ult = s.silabas[s.silabas.length - 1]
    return {
      palabra: palabra.toLowerCase(),
      consonante: fonetica(resto, op),
      asonante: s.tonica === s.silabas.length - 1 ? tonica : tonica + '-' + nucleo(ult),
      terminacion: '-' + resto.toLowerCase()
    }
  }

  function cadenas (idx, max) { // agrupa índices cuya distancia no pase de max
    const out = []
    for (const i of idx) { const g = out[out.length - 1]; if (g && i - g[g.length - 1] <= max) g.push(i); else out.push([i]) }
    return out
  }
  const porClave = (idx, f) => { const m = new Map(); idx.forEach(i => { const k = f(i); if (!m.has(k)) m.set(k, []); m.get(k).push(i) }); return [...m.values()] }

  // Asonancia única en versos alternos, con los otros libres (romance y afines).
  function alternos (rimas) {
    const n = rimas.length
    if (n < 8) return null
    for (const p of [1, 0]) {
      const lado = rimas.map((_, i) => i).filter(i => i % 2 === p), otros = rimas.map((_, i) => i).filter(i => i % 2 !== p)
      const g = porClave(lado, i => rimas[i].asonante).sort((a, b) => b.length - a.length)[0], clave = rimas[g[0]].asonante
      const intrusos = otros.filter(i => rimas[i].asonante === clave)
      const pareados = porClave(otros, i => rimas[i].consonante).filter(x => x.length > 1 && new Set(x.map(i => rimas[i].palabra)).size > 1).flat().length
      if (g.length / lado.length >= 0.85 && intrusos.length <= n / 8 && pareados / otros.length < 0.35) return [...g, ...intrusos].sort((a, b) => a - b)
    }
    return null
  }

  function agruparRimas (rimas) {
    let grupos = []
    const alt = alternos(rimas)
    if (alt) grupos.push({ tipo: new Set(alt.map(i => rimas[i].consonante)).size === 1 ? 'consonante' : 'asonante', versos: alt })
    else for (const clase of porClave(rimas.map((_, i) => i), i => rimas[i].asonante)) {
      for (const cad of cadenas(clase, 8)) {
        if (cad.length < 2) continue
        const cons = porClave(cad, i => rimas[i].consonante).flatMap(g => cadenas(g, 8)).filter(g => g.length > 1)
        const pares = cons.reduce((s, g) => s + g.length, 0), sueltos = cad.length - pares
        const esAsonante = sueltos > 0 && (sueltos / cad.length > 0.34 || (cad.length >= 6 && sueltos / cad.length >= 0.2))
        if (!esAsonante) cons.forEach(v => grupos.push({ tipo: 'consonante', versos: v }))
        else {
          cadenas(cad, 4).filter(g => g.length > 1).forEach(v => {
            const c = new Set(v.map(i => rimas[i].consonante))
            grupos.push({ tipo: c.size === 1 ? 'consonante' : 'asonante', versos: v })
          })
        }
      }
    }
    // En un poema de rima consonante, dos versos que solo asonantan son casualidad.
    const cubre = grupos.filter(g => g.tipo === 'consonante').reduce((s, g) => s + g.versos.length, 0)
    if (cubre / rimas.length >= 0.5) grupos = grupos.filter(g => g.tipo === 'consonante' || g.versos.length > 2)
    grupos.sort((a, b) => a.versos[0] - b.versos[0])
    const L = 'abcdefghijklmnopqrstuvwxyz'
    grupos.forEach((g, k) => {
      g.letra = L[k % 26] + "'".repeat(Math.floor(k / 26))
      const r = rimas[g.versos[0]]
      g.sonido = g.tipo === 'consonante' ? r.terminacion : r.asonante
      g.repetidas = [...new Set(g.versos.map(i => rimas[i].palabra).filter((p, i, a) => a.indexOf(p) !== i))]
    })
    return grupos
  }

  // ---------------------------------------------------------------- estrofas
  function normalizar (letras) { // esquema relativo a la estrofa: x-y-y-x -> abba
    const m = new Map(), cuenta = {}
    letras.forEach(l => { if (l) cuenta[l] = (cuenta[l] || 0) + 1 })
    return letras.map(l => {
      if (!l || cuenta[l] < 2) return '-'
      if (!m.has(l)) m.set(l, 'abcdefghijklmnopqrstuvwxyz'[m.size % 26])
      return m.get(l)
    }).join('')
  }
  function clasificar (medidas, letras, tipos) {
    const n = medidas.length, e = normalizar(letras), med = medidas.join('-')
    const iguales = medidas.every(m => m === medidas[0]), mayor = medidas.every(m => m >= 9), menor = medidas.every(m => m <= 8)
    const asonante = tipos.some(t => t === 'asonante')
    if (n === 2 && e === 'aa') return 'Pareado'
    if (n === 3) {
      if (med === '5-7-5') return 'Haiku'
      if (e === 'a-a' && mayor) return 'Terceto'
      if (e === 'a-a' && menor) return asonante ? 'Soleá' : 'Tercerilla'
      if (e === 'aaa' && mayor) return 'Terceto monorrimo'
    }
    if (n === 4) {
      if (/^7-5-7-5$/.test(med) && /^(-a-a|abab)$/.test(e)) return 'Seguidilla'
      if (med === '11-11-11-5') return 'Estrofa sáfica'
      if (e === 'aaaa' && iguales && medidas[0] === 14) return 'Cuaderna vía'
      if (e === 'abba') return mayor ? 'Cuarteto' : menor ? 'Redondilla' : null
      if (e === 'abab') return mayor ? 'Serventesio' : menor ? 'Cuarteta' : null
      if (e === '-a-a' && iguales) return medidas[0] === 8 ? 'Copla' : menor ? 'Cuarteta asonantada' : 'Cuarteto asonantado'
      if (e === '-a-a') return 'Cuarteto de pie quebrado'
    }
    if (n === 5) {
      if (med === '7-11-7-7-11' && e === 'ababb') return 'Lira'
      if (/^[ab]+$/.test(e) && iguales) return menor ? 'Quintilla' : 'Quinteto'
    }
    if (n === 6) {
      if (/^8-8-[45]-8-8-[45]$/.test(med) && e === 'abcabc') return 'Copla de pie quebrado (manriqueña)'
      if (e === 'ababcc' && mayor) return 'Sexta rima'
      if (/^(aabccb|abcabc|ababab|aabaab|abaaba|--a--a|-aa-bb)$/.test(e) || !e.includes('-')) return menor ? 'Sextilla' : mayor ? 'Sexteto' : 'Sexteto lira'
    }
    if (n === 7 && med === '7-5-7-5-5-7-5') return 'Seguidilla compuesta'
    if (n === 8) {
      if (e === 'abababcc' && mayor) return 'Octava real'
      if (e === 'abbaacca' && mayor) return 'Copla de arte mayor'
      if (/^[-a]aab[-cb](cc|bb)?.*b$/.test(e) && e[3] === e[7]) return mayor ? 'Octava italiana' : 'Octavilla'
    }
    if (n === 10 && e === 'abbaaccddc' && menor) return 'Décima espinela'
    if (n === 12 && /^(8-8-[45](-|$)){4}$/.test(med)) return 'Copla de pie quebrado (manriqueña)'
    return null
  }

  function forma (an) {
    const { versos, estrofas } = an, med = versos.map(v => v.medida), n = versos.length
    const esq = normalizar(versos.map(v => v.letra))
    const parte = t => med.filter(m => t.includes(m)).length / n
    const rimados = versos.filter(v => v.letra).length / n
    const dominante = an.medidas[0]
    if (n === 14 && dominante.parte >= 0.7 && rimados >= 0.8) {
      const cuartos = /^a[ab][ab][ab]/.test(esq), ingles = /^ababcdcdefefgg$/.test(esq)
      if (dominante.medida === 11) return ingles ? 'Soneto inglés' : cuartos ? 'Soneto' : 'Soneto de esquema libre'
      return `${dominante.medida <= 8 ? 'Sonetillo' : 'Soneto'} en ${dominante.nombre}s`
    }
    // Romance: medida uniforme y asonancia única en los pares
    if (n >= 8 && dominante.parte >= 0.85) {
      if (alternos(versos.map(v => v.rima)) && an.rimas.length === 1) return dominante.medida === 8 ? 'Romance' : dominante.medida === 11 ? 'Romance heroico' : dominante.medida === 7 ? 'Endecha' : dominante.medida < 7 ? 'Romancillo' : `Romance en ${dominante.nombre}s`
    }
    const tipos = estrofas.map(e => e.tipo), conteo = porClave(tipos.map((_, i) => i), i => tipos[i]).sort((a, b) => b.length - a.length)[0]
    if (estrofas.length > 2 && estrofas.slice(0, -1).every(e => e.fin - e.ini === 3) && rimados > 0.8 && dominante.medida === 11) {
      const enc = estrofas.slice(1, -1).every((e, k) => versos[e.ini].letra && versos[e.ini].letra === versos[estrofas[k].ini + 1].letra)
      if (enc) return 'Tercetos encadenados'
    }
    if (tipos[conteo[0]] && conteo.length / tipos.length >= 0.6) return tipos.length > 1 ? plural(tipos[conteo[0]]) : tipos[conteo[0]]
    if (n >= 5 && parte([7, 11]) >= 0.85 && parte([7]) > 0.1 && parte([11]) > 0.1) return rimados >= 0.5 ? 'Silva' : 'Silva de verso suelto'
    if (rimados < 0.35 && n >= 3) return dominante.parte >= 0.75 ? `Verso blanco (${dominante.nombre}s sin rima)` : 'Verso libre'
    if (dominante.parte >= 0.75) return `Estrofas de ${dominante.nombre}s`
    return n >= 3 ? 'Versificación irregular' : 'Versos sueltos'
  }
  const plural = t => t.replace(/^(\S+)/, w => /[aeo]$/.test(w) ? w + 's' : /á$/.test(w) ? w.replace('á', 'ares') : w === 'Haiku' ? 'Haikus' : w)

  // ---------------------------------------------------------------- poema
  function medidasBase (naturales, trs) {
    const h = porClave(naturales.map((_, i) => i), i => naturales[i]).map(g => ({ m: naturales[g[0]], idx: g })).sort((a, b) => b.idx.length - a.idx.length)
    const n = naturales.length
    if (n < 3) return []
    if (naturales.join() === '5,7,5') return [5, 7]
    let base = h.filter(x => x.idx.length >= 2 && x.idx.length / n >= 0.15)
    // Una medida vecina de otra más frecuente suele ser la misma con licencias.
    base = base.filter((x, k) => !base.slice(0, k).some(y => Math.abs(y.m - x.m) <= 2 && y.idx.length > x.idx.length &&
      x.idx.filter(i => ajustar(trs[i], y.m).ok).length / x.idx.length >= 0.6))
    // El 7 y el 11 se combinan por tradición (silva, lira, estancia).
    for (const [a, b] of [[11, 7], [7, 11]]) {
      const otra = h.find(x => x.m === b)
      if (base.length === 1 && base[0].m === a && otra && otra.idx.length >= 2) base.push(otra)
    }
    const cubre = base.reduce((s, x) => s + x.idx.length, 0) / n
    return cubre >= 0.5 && base.length <= 3 ? base.map(x => x.m) : []
  }

  function probarCesura (palabras, h) {
    let mejor = null
    for (let c = 1; c < palabras.length; c++) {
      const a = preparar(palabras.slice(0, c)), b = preparar(palabras.slice(c))
      const fa = ajustar(a, h), fb = ajustar(b, h)
      if (!fa.ok || !fb.ok) continue
      const atona = !acentosDe(palabras[c - 1].palabra).length
      const costo = fa.costo + fb.costo + (atona ? 1.2 : 0) - (/[,.;:?!…—]/.test(palabras[c].antes) ? 0.2 : 0)
      if (!mejor || costo < mejor.costo) mejor = { costo, a, b, fa, fb, corte: c }
    }
    return mejor
  }

  function analizar (texto, opciones = {}) {
    const op = { seseo: true, ajustar: true, ...opciones }
    const lineas = String(texto).replace(/\r/g, '').split('\n').map(l => l.trim())
    const versos = [], bloques = [[]]
    lineas.forEach(l => {
      if (!tokens(l).lista.length) { if (bloques[bloques.length - 1].length) bloques.push([]); return }
      bloques[bloques.length - 1].push(versos.length); versos.push({ texto: l })
    })
    if (!bloques[bloques.length - 1].length) bloques.pop()
    if (!versos.length) return null

    const tks = versos.map(v => tokens(v.texto)), trs = tks.map(t => preparar(t.lista))
    const naturales = trs.map(t => montar(t).medida), N = versos.length
    let base = op.ajustar ? medidasBase(naturales, trs) : []

    // ¿Versos compuestos de dos hemistiquios iguales?
    let compuesto = 0, cesuras = []
    const simple = base.length ? naturales.filter((m, i) => base.some(b => ajustar(trs[i], b).ok)).length / N : 0
    if (N >= 2) {
      for (const h of [7, 6, 8]) {
        const cerca = naturales.filter(m => Math.abs(m - 2 * h) <= 1).length / N
        if (cerca < 0.75) continue
        const c = tks.map(t => probarCesura(t.lista, h)), buenas = c.filter(x => x && x.costo <= 1.1).length / N
        if (buenas >= 0.75 && !(simple >= 0.9 && base.length === 1 && base[0] !== 2 * h)) { compuesto = h; cesuras = c; break }
      }
    }

    versos.forEach((v, i) => {
      v.natural = naturales[i]
      const c = compuesto && cesuras[i] && cesuras[i].costo <= 2.5 ? cesuras[i] : null
      if (c) {
        aplicar(c.fa.cambios); aplicar(c.fb.cambios)
        const A = montar(c.a), B = montar(c.b)
        v.licencias = [...c.fa.cambios.map(j => nombreLicencia(c.a, j)), ...c.fb.cambios.map(j => nombreLicencia(c.b, j))]
        Object.assign(v, { grupos: [...A.grupos, ...B.grupos], medida: A.medida + B.medida, cesura: A.grupos.length, compuesto,
          gramaticales: A.gramaticales + B.gramaticales, foneticas: A.foneticas + B.foneticas, final: B.final, finalPrimero: A.final,
          acentos: [...A.acentos, ...B.acentos.map(x => x + compuesto)], ajustado: true })
        v.palabras = [...c.a.palabras, ...c.b.palabras]
        v.offset = [A.grupos.length, c.a.palabras.length]
      } else {
        const t = trs[i]
        v.licencias = []
        let metas = compuesto ? [] : base
        if (metas.length && !metas.includes(v.natural)) {
          const f = metas.map(m => ajustar(t, m)).filter(x => x.ok).sort((a, b) => a.costo - b.costo)[0]
          if (f) { aplicar(f.cambios); v.licencias = f.cambios.map(j => nombreLicencia(t, j)) }
        }
        Object.assign(v, montar(t))
        v.palabras = t.palabras
        const metaTodas = compuesto ? [2 * compuesto] : base
        v.ajustado = !metaTodas.length || metaTodas.includes(v.medida)
        // Pie quebrado: la sílaba de más se compensa con el verso anterior.
        if (v.medida === 5 && base.includes(4) && i && (versos[i - 1].final === 'agudo' || (/[aeiouáéíóú]$/i.test(tks[i - 1].lista.at(-1).palabra) && /^h?[aeiouáéíóú]/i.test(tks[i].lista[0].palabra)))) {
          v.ajustado = true; v.licencias.push({ tipo: 'compensación', donde: 'con el verso anterior' })
        }
        v.cerca = v.ajustado ? null : metaTodas.reduce((a, b) => Math.abs(b - v.medida) < Math.abs(a - v.medida) ? b : a)
      }
      v.sinalefas = v.grupos.reduce((s, g) => s + g.partes.slice(1).filter(p => p.inicio).length, 0)
      // En los versos compuestos cada hemistiquio tiene su propio eje.
      const h = v.cesura ? v.compuesto : 0, local = a => a > h ? a - h : a
      const ult = v.acentos[v.acentos.length - 1], eje = local(ult) % 2
      const cierres = new Set([ult, ...(h ? [Math.max(...v.acentos.filter(a => a <= h))] : [])])
      v.eje = eje ? 'trocaico' : 'yámbico'
      v.clases = Object.fromEntries(v.acentos.map(a => [a, cierres.has(a) ? 'final' : cierres.has(a + 1) ? 'antirrítmico' : local(a) % 2 === eje ? 'rítmico' : 'extrarrítmico']))
      v.ritmo = v.compuesto ? null : tipoRitmico(v.medida, v.acentos)
      v.nombre = nombreMedida(v.medida, v.compuesto)
      v.rima = rimaDe(tks[i].lista[tks[i].lista.length - 1].palabra, op)
    })

    const rimas = agruparRimas(versos.map(v => v.rima))
    rimas.forEach(g => g.versos.forEach(i => { versos[i].letra = g.letra; versos[i].tipoRima = g.tipo }))

    // Si el poema viene sin líneas en blanco, se busca una división regular.
    const tipoDe = b => clasificar(b.map(i => versos[i].medida), b.map(i => versos[i].letra), b.map(i => versos[i].tipoRima))
    let bl = bloques, dividido = false
    if (bloques.length === 1 && N >= 8) {
      const b = bloques[0]
      if (N === 14 && rimas.length) { bl = [b.slice(0, 4), b.slice(4, 8), b.slice(8, 11), b.slice(11)]; dividido = true } else if (!tipoDe(b)) {
        for (const k of [10, 8, 6, 5, 4]) {
          if (N % k || N === k) continue
          const p = Array.from({ length: N / k }, (_, i) => b.slice(i * k, i * k + k)), t = p.map(tipoDe)
          if (t[0] && t.every(x => x === t[0]) && !/asonan|Copla$/.test(t[0])) { bl = p; dividido = true; break }
        }
      }
    }
    const estrofas = bl.map(b => {
      const mayor = i => versos[i].medida >= 9
      return { ini: b[0], fin: b[b.length - 1] + 1, tipo: tipoDe(b), esquema: b.map(i => !versos[i].letra ? '-' : mayor(i) ? versos[i].letra.toUpperCase() : versos[i].letra).join(' ') }
    })

    const medidas = porClave(versos.map((_, i) => i), i => versos[i].medida).map(g => ({ medida: versos[g[0]].medida, nombre: versos[g[0]].nombre, versos: g, parte: g.length / N })).sort((a, b) => b.parte - a.parte)
    const an = { versos, estrofas, rimas, medidas, dividido, compuesto, base: compuesto ? [2 * compuesto] : base }
    an.forma = forma(an)
    an.metricas = metricas(an)
    an.ecos = ecos(an, op)
    return an
  }

  function metricas (an) {
    const { versos, rimas, medidas, estrofas } = an, n = versos.length, suma = f => versos.reduce((s, v) => s + f(v), 0)
    const cuenta = (f, lista = versos) => { const m = {}; lista.forEach(v => { const k = f(v); if (k) m[k] = (m[k] || 0) + 1 }); return Object.entries(m).sort((a, b) => b[1] - a[1]) }
    const max = Math.max(...versos.map(v => v.medida)), perfil = Array(max).fill(0)
    versos.forEach(v => v.acentos.forEach(a => { if (a <= max) perfil[a - 1]++ }))
    const palabras = versos.flatMap(v => v.palabras.map(p => p.palabra.toLowerCase())), medias = versos.map(v => v.medida), prom = suma(v => v.medida) / n
    return {
      versos: n, estrofas: estrofas.length, palabras: palabras.length, distintas: new Set(palabras).size,
      silabas: suma(v => v.medida), promedio: prom, desviacion: Math.sqrt(medias.reduce((s, m) => s + (m - prom) ** 2, 0) / n),
      regularidad: an.base.length ? versos.filter(v => v.ajustado).length / n : medidas[0].parte,
      finales: cuenta(v => v.final), sinalefas: suma(v => v.sinalefas),
      licencias: cuenta(l => l.tipo, versos.flatMap(v => v.licencias)),
      rimados: versos.filter(v => v.letra).length / n,
      tiposRima: cuenta(g => g.tipo, rimas), ejes: cuenta(v => v.eje), ritmos: cuenta(v => v.ritmo && `${v.nombre} ${v.ritmo}`),
      acentosPorVerso: suma(v => v.acentos.length) / n, antirritmicos: versos.flatMap((v, i) => Object.values(v.clases).includes('antirrítmico') ? [i] : []),
      perfil: perfil.map(x => x / n)
    }
  }

  // Rimas internas: palabras del interior que riman en consonante con el final
  // de su verso o del verso vecino.
  function ecos (an, op) {
    const out = []
    an.versos.forEach((v, i) => {
      v.palabras.slice(0, -1).forEach(w => {
        if (!acentosDe(w.palabra).length || w.palabra.length < 3) return
        const r = rimaDe(w.palabra, op)
        if (r.consonante.length < 2) return
        for (const j of [i, i - 1, i + 1]) {
          const f = an.versos[j]
          if (f && f.rima.consonante === r.consonante && f.rima.palabra !== r.palabra) { out.push({ verso: i, palabra: w.palabra, con: f.rima.palabra, versoFinal: j }); break }
        }
      })
    })
    return out
  }

  // ---------------------------------------------------------------- parecido entre poemas
  const familia = f => f.toLowerCase().replace(/ en .*| inglés| de esquema libre| \(.*/g, '').replace(/^(\S+?)(es|s)\b/, '$1')
  function comparar (a, b) {
    let puntos = 0; const razones = []
    if (familia(a.forma) === familia(b.forma)) { puntos += 40; razones.push(`misma forma: ${b.forma.toLowerCase()}`) }
    const pa = Object.fromEntries(a.medidas.map(m => [m.medida, m.parte])), comun = b.medidas.reduce((s, m) => s + Math.min(m.parte, pa[m.medida] || 0), 0)
    puntos += 30 * comun
    if (comun >= 0.5) razones.push(`misma medida: ${b.medidas[0].nombre}s`)
    const ra = a.metricas.tiposRima[0], rb = b.metricas.tiposRima[0], ta = ra ? ra[0] : 'sin rima', tb = rb ? rb[0] : 'sin rima'
    if (ta === tb) { puntos += 10; razones.push(ta === 'sin rima' ? 'tampoco lleva rima' : `rima ${ta}`) }
    const ea = normalizar(a.versos.slice(0, a.estrofas[0].fin).map(v => v.letra)), eb = normalizar(b.versos.slice(0, b.estrofas[0].fin).map(v => v.letra))
    if (ea === eb && ea.length > 1 && /[a-z]/.test(ea)) { puntos += 12; razones.push(`mismo esquema: ${b.estrofas[0].esquema}`) }
    const largo = Math.max(a.metricas.perfil.length, b.metricas.perfil.length)
    let d = 0
    for (let i = 0; i < largo; i++) d += Math.abs((a.metricas.perfil[i] || 0) - (b.metricas.perfil[i] || 0))
    puntos += 8 * Math.max(0, 1 - d / largo * 2.5)
    return { puntos: Math.round(puntos), razones }
  }

  return { analizar, silabear, rimaDe, comparar, acentosDe, nombreMedida, preparar, montar, ajustar, tokens }
})()
if (typeof module !== 'undefined') module.exports = Metrica
