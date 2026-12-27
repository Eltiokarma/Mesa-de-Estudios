# Un compañero que cuenta con su voz

26 dic 2026 · rama `sala/navegacion`. Todavía no está en la app de los alumnos.

Si además escribe y dibuja él mismo, sigue en `docs/pizarra-viva.md`.

Un guion ya grabado se une al cuerpo 3D sin animar a mano. Todo sale del audio y del dibujo:

| Qué se ve | De dónde sale |
| --- | --- |
| La boca | `boca` de cada frase: un dígito cada 40 ms, sacado de la grabación |
| La cara | `cara` de cada frase (diez, abajo) |
| Hacia dónde mira y qué señala | las **señas**: el sitio del dibujo donde aparece lo nuevo, calculado por `senas.js` |
| Las manos al hablar | las pausas de la voz: gesticula cuando vuelve a hablar, si no está señalando |
| La mano abierta hacia el alumno | la frase es una pregunta, o es su turno |

La rige un solo reloj, el del audio. Por eso pausar, repetir, saltar o cambiar la velocidad no descuadra nada, y sin sonido corre igual.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `nucleo/personaje-guion.js` | `plan(frase, senas)`: la actuación de una frase, en segundos. `director(actor, op)`: la hace |
| `herramientas/personajes3d/senas.js` | Compara el dibujo con y sin cada cambio y anota dónde cayó |
| `herramientas/personajes3d/fondo.py` | La foto del aula de día con una pizarra, y el encuadre para poner encima el dibujo y al personaje |

## Conectar otra unidad

**1. El guion** (`guion.js`), una entrada por frase:

```js
window.GUION = { frases: [{ id: 'b2', cara: 'explica', sub: 'Rosa lo empuja con 50 N.', dur: 4.1,
  cues: { a: 2.9 },                               // en qué segundo dice cada marca
  acc: [['a', { fF: 1 }, 600]],                   // en la marca «a», el dibujo cambia fF a 1 en 600 ms
  boca: '0236…' }] };                             // 0 cerrada · 1 dientes · 2 a · 3 e · 4 o · 5 u · 6 y 7 consonantes
```

`acc` acepta `'0'`, una marca, `'a+250'` (250 ms después) y `'fin'`. Las caras: `calma`, `explica`, `curioso`, `piensa`, `uy`, `duda`, `escucha`, `alegria`, `sorpresa` y `complice`.

**2. El dibujo** (`escena.js`), una función pura de estado a SVG: `{ W, H, inicial, dibujar(S), enInstante(S0, frase, t) }`.

**3. Los pasos** (`pasos.js`), lo que solo sabe la unidad:

- `caminos(E, F)`: por cada ejercicio, la lista `{ id, S0 }` de sus frases con el dibujo tal como está al empezarlas, también las respuestas que no son la correcta.
- `colores`: el valor de cada variable de color que use el dibujo.
- `omite`: lo que solo acompaña, como un rótulo con la cuenta. `cuaderno`: la clave que escribe en el cuaderno.
- Si algo avanza por el dibujo, `foco(S)` dice por dónde va, y el personaje lo sigue con la mirada.

**4. Las señas.** `node herramientas/personajes3d/senas.js <carpeta> <carpeta>/senas.js`. Hay que correrlo otra vez si cambia el guion o el dibujo; tarda unos segundos. No se escriben coordenadas a mano.

**5. En la página:**

```js
const actor = Personaje.actor(ficha), d = PersonajeGuion.director(actor, {
  alumno: () => [x, y, z],                        // a dónde mira cuando le habla al alumno
  punto: (x, y, que) => [X, Y, Z],                // del dibujo al salón; que === 'cuaderno' cuando se anota algo
  lado: () => 'I',                                // de qué lado suyo queda el dibujo
  gestos: () => cerca ? { abre: 'ofrece', espera: 'ofrece' } : {},   // si se le ve de la cintura arriba
  quieto: () => reducido });
d.frase(frase, SENAS[frase.id]);                  // al empezar cada frase
d.en(audio.currentTime); actor.paso(dt);          // en cada cuadro
d.espera();                                       // terminó: le toca al alumno
```

`d.senala` da lo que está señalando ahora y su marco, para rodearlo en el dibujo un momento.

Sirve cualquiera de los ocho: solo cambia la ficha. **La voz es otra cosa:** hoy hay una sola grabada, la de Tilo. Grabar una nueva cuesta y espera la aprobación de Gerson.

## Reglas de actuación

- Los ojos van antes que la mano, y la mano llega junto con lo que aparece.
- Mira lo que señala menos de un segundo y vuelve a la cara del alumno, con la mano todavía ahí: se le ve la boca.
- Dos señas seguidas son un solo recorrido; no baja la mano en medio.
- Lo regado por el dibujo se señala sin marco. El marco solo rodea un rótulo, una flecha o una línea.
- Nunca tapa el dibujo ni la cuenta.
- Con movimiento reducido cambia de pose sin moverse y no gesticula; la boca, la mirada y las señas siguen.
