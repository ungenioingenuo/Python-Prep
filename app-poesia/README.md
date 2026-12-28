# Rima y compás

App web que analiza poemas en español: sílabas métricas, sinalefas, acentos, tipo de ritmo, rimas, estrofa y métricas del conjunto. El apartado **Aprender** muestra clásicos parecidos al poema escrito, una biblioteca por formas, lecciones y ejercicios.

## Usar

Abre `index.html` en el navegador. No necesita instalación ni servidor, y el poema no sale del equipo.

## Archivos

- `motor.js`: el análisis métrico, sin dependencias. `Metrica.analizar(texto, { seseo, ajustar })`.
- `biblioteca.js`: poemas de dominio público. Para añadir uno, copia una entrada y cambia sus campos.
- `app.js`, `index.html`: la interfaz.
- `pruebas.js`: `node --test pruebas.js`.

## Precisión

Medido con los 722 sonetos (10 070 endecasílabos) marcados como revisados a mano en el [Corpus of Spanish Golden-Age Sonnets](https://github.com/bncolorado/CorpusSonetosSigloDeOro):

- 91,9 % de los versos miden 11 leídos de forma aislada.
- 99,7 % al usar el contexto del poema y las licencias.
- 94,9 % coinciden con la anotación en todos los acentos.

El motor se ajustó mirando algunos fallos de ese mismo corpus, y solo contiene endecasílabos: en otras formas la precisión no está medida.

## Límites

- Solo español. Las cifras escritas con números no se cuentan.
- La métrica admite varias lecturas; la app propone una.
- Los poemas con `fuente: 'sin cotejar'` están pendientes de comparar con una edición.
