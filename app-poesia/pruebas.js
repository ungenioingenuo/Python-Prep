/* Pruebas del motor. Uso: node --test pruebas.js */
const test = require('node:test'), assert = require('node:assert/strict')
const M = require('./motor.js'), B = require('./biblioteca.js')
const sil = p => M.silabear(p).silabas.map(s => s.texto).join('-')
const an = id => M.analizar(B.find(p => p.id === id).texto)

test('separa sílabas', () => {
  const casos = { murciélago: 'mur-cié-la-go', poesía: 'po-e-sí-a', ahínco: 'a-hín-co', prohibir: 'prohi-bir', cacahuete: 'ca-ca-hue-te',
    guerra: 'gue-rra', pingüino: 'pin-güi-no', construir: 'cons-truir', paranoia: 'pa-ra-no-ia', sois: 'sois', mostráis: 'mos-tráis',
    transporte: 'trans-por-te', playa: 'pla-ya', rey: 'rey', süave: 'sü-a-ve', inhumano: 'in-hu-ma-no', oía: 'o-í-a', averiguáis: 'a-ve-ri-guáis' }
  for (const [p, e] of Object.entries(casos)) assert.equal(sil(p), e)
})

test('final agudo suma, esdrújulo resta', () => {
  const m = t => { const v = M.analizar(t).versos[0]; return [v.foneticas, v.medida, v.final] }
  assert.deepEqual(m('jugando llamarán'), [6, 7, 'agudo'])
  assert.deepEqual(m('mi verso cándido'), [6, 5, 'esdrújulo'])
  assert.deepEqual(m('viento en popa a toda vela'), [8, 8, 'llano'])
})

test('la y entre vocales no une tres sílabas', () => assert.equal(M.analizar('risa y olvido').versos[0].medida, 5))

test('rima consonante, asonante, seseo', () => {
  const r = (a, b, seseo = true) => { const x = M.rimaDe(a, { seseo }), y = M.rimaDe(b, { seseo }); return x.consonante === y.consonante ? 'c' : x.asonante === y.asonante ? 'a' : '-' }
  assert.equal(r('casa', 'masa'), 'c'); assert.equal(r('casa', 'caza'), 'c'); assert.equal(r('casa', 'caza', false), 'a')
  assert.equal(r('nube', 'tuve'), 'c'); assert.equal(r('cielo', 'beso'), 'a'); assert.equal(r('pálida', 'casa'), 'a'); assert.equal(r('amor', 'mar'), '-')
})

const FORMAS = { quevedo: 'Soneto', garcilaso: 'Soneto', lope: 'Soneto', forma: 'Soneto en alejandrinos', hombres: 'Redondillas', rosa: 'Redondillas', sabio: 'Décima espinela',
  prisionero: 'Romance', storni: 'Romancillo', manrique: 'Coplas de pie quebrado (manriqueña)', noche: 'Liras', mirada: 'Copla', pirata: 'Octavillas', olmo: 'Silva',
  araucana: 'Octava real', fabio: 'Tercetos encadenados', patrias: 'Verso blanco (endecasílabos sin rima)', seguidilla: 'Seguidilla', haiku: 'Haiku', libre: 'Verso libre',
  retrato: 'Serventesios', golondrinas: 'Cuartetos de pie quebrado', sonatina: 'Sextetos' }
test('reconoce la forma de cada poema de la biblioteca', () => {
  assert.equal(B.length, Object.keys(FORMAS).length)
  for (const [id, f] of Object.entries(FORMAS)) assert.equal(an(id).forma, f, id)
})

test('medidas de poemas conocidos', () => {
  assert.ok(an('quevedo').versos.every(v => v.medida === 11))
  assert.ok(an('sonatina').versos.every(v => v.medida === 14 && v.cesura))
  assert.deepEqual(an('noche').versos.slice(0, 5).map(v => v.medida), [7, 11, 7, 7, 11])
})

test('entradas raras no rompen el análisis', () => {
  assert.equal(M.analizar(''), null); assert.equal(M.analizar('\n 123 ¿?\n'), null)
  for (const t of ['y', 'mmm', 'o a', 'Ñ', '<b>hola</b>\nxyz', 'y\ny\ny\ny', 'hello world\nfoo bar\nqwrt', '¡ay!']) assert.ok(M.analizar(t), t)
})

test('cada hemistiquio tiene su propio eje rítmico', () => {
  const v = an('sonatina').versos[0]
  assert.deepEqual(v.acentos.map(a => v.clases[a]).filter(c => c === 'extrarrítmico'), ['extrarrítmico', 'extrarrítmico', 'extrarrítmico'])
  assert.equal(v.eje, 'yámbico')
})
