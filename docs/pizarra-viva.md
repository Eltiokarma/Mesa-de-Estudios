# La pizarra viva

27 dic 2026 · rama `sala/navegacion`. Todavía no está en la app de los alumnos.

Gerson: «es la mascota el director del contenido, ya no simplemente una figura 3D que se mueve y señala». La regla que sale de ahí: **nada aparece, cambia ni se borra en la pizarra si el compañero no lo hace**. El ejemplo sigue en dos dimensiones; quien lo escribe está en tres, en la misma escena.

La primera lección es «El cajón en la rampa», el tercer ejercicio que Tilo ya tenía grabado. Se eligió porque pide lo que hace un profesor de pie frente a la clase: dibujar, cortar en partes, escribir la cuenta, tachar, borrar y mover algo con la mano.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `nucleo/letra-de-mano.js` | Su letra: cada carácter son trazos, en el orden en que los hace una mano. Diseño propio |
| `nucleo/pizarra-viva.js` | `planear()`: una frase con sus segundos, su trazo y dónde se para. `en(p, t)`: lo que hay en ese instante. `director()`: lo actúa |
| `nucleo/pizarra-vista.js` | Pinta ese instante en SVG y da lo escrito como texto, para quien no ve |
| `nucleo/personaje.js` | `toca('I', punto, cierra)` lleva la muñeca a un sitio exacto; `postura({…})` inclina o empina el cuerpo; `andar(…, { prisa })` |
| `herramientas/personajes3d/palabras.js` | En qué segundo se dice cada palabra, a partir de la boca y las marcas de la grabación |
| `herramientas/personajes3d/fondo.py viva` | La foto del salón con la pizarra a la altura del compañero |
| `herramientas/pizarra-viva/` | La lección, la página que la muestra y sus pruebas. `armar.js` junta todo |

## Hacer otra lección

**1. Qué hay en la pizarra.** Centímetros, x a la derecha, y hacia arriba. `sitios` dice dónde espera, según de qué parte se hable.

```js
const def = { w: 236, h: 90, sitios: [[146, 118], [999, 246]], inicio: { ang: 36.87 }, hay: ['camion'], piezas: {
  r2: { tipo: 'texto', t: '0,6 × 200 N = 120 N', x: 152, y: 49, alto: 6.4, tinta: 'o' },
  jala: { tipo: 'trazo', de: V => flecha(caja(V), …), tinta: 'o', g: 1.3 },      // si depende de V, se mueve con lo que él arrastra
  camion: { tipo: 'imagen', w: 66, h: 65, svg: '…', en: V => [V.cam, 15, 0] },
  bloques: { tipo: 'granos', n: 12, q: 3.8, en: (i, V) => [x, y, 'e'] } } };
```

**2. Qué hace en cada frase**, en orden. `en` y `hasta` son palabras que dice en esa frase; si no van, sigue apenas termina lo anterior.

```js
l4: [{ haz: 'escribe', que: 'r1', en: 0, hasta: 'seis' }, { haz: 'escribe', que: 'r2', en: 'cero#2', hasta: 'niutons' }],
l6: [{ haz: 'mueve', V: { ang: 0 }, agarra: punta, en: 0, dura: 2.2 }],
```

| Acción | Qué hace |
| --- | --- |
| `escribe`, `dibuja` | La punta recorre los trazos, y se ve hasta donde va la punta |
| `siembra` | Los granos nacen por donde pasa la mano |
| `mueve` | Cambia una variable del dibujo llevándola de un punto (`agarra`) |
| `corre` | Suelta algo y el motor lo mueve; la mano se aparta |
| `borra` | Pasa la mota; `caja` si borra una zona entera |
| `toca`, `recorre` | Señala con el plumón, sin dejar tinta |

Una frase que empieza con «~» no se dice: es un momento en que trabaja callado.

**3. Los números**, desde el motor de la unidad, con una prueba que los compare. Ver `leccion-rampa.test.js`.

## Reglas

- **El reloj es la voz.** La mano avanza mientras habla y casi se detiene en sus pausas. Si la voz terminó y le falta, acaba en silencio y recién después sigue la otra frase.
- **Se para a la derecha de lo que escribe**, así el renglón no queda detrás de él. Los trazos largos los hace caminando.
- **La cara siempre se ve.** Mira la punta mientras escribe y al alumno cuando le habla.
- **La pregunta queda escrita** y la respuesta del alumno también: si marcó 50 N, Tilo escribe 50, lo tacha y pone 40 N al lado.
- **La misma escala para todas las flechas.** Si una mide el doble, es el doble.
- **En el celular la cámara se corre** a la mitad donde está trabajando; las letras no bajan de 15 px de alto.
- **Con movimiento reducido** no camina ni traza: cada cosa aparece entera, con él ya en su sitio.
- **Sin 3D**, la pizarra se hace igual, sin Tilo. **Sin voz**, corre el mismo reloj con subtítulos.

## Lo que falta

Verla en un navegador y en un celular de verdad: hasta ahora se dibujó con un WebGL por software. Los otros siete pueden hacerlo (es la misma ficha), pero solo Tilo tiene voz grabada, y el largo del brazo está medido en él (`CUERPO`).
