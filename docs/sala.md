# La sala: la interfaz espacial de Mesa

24 dic 2026. Pedido de Gerson: la interfaz de pegatinas se siente vieja; se cambia toda, para cada curso, con tres bocetos como guía de funcionamiento. Este documento manda sobre `docs/diseno.md` cuando la sala está encendida. Entra detrás de un interruptor y la interfaz de siempre sigue igual.

## Cómo se navega

Un solo espacio con tres distancias. Entrar es acercarse y volver es alejarse por el mismo camino.

| Distancia | Ruta | Qué se ve |
| --- | --- | --- |
| Sala | `#/inicio`, `#/cursos` | Los ocho cursos en arco. El cuarto del fondo es el del curso que está al centro |
| Curso | `#/curso/<id>` | Sus unidades en arco, en el orden de sus ramas |
| Unidad | `#/unidad/<id>` | La mesa: el tema al centro y sus estaciones en la barra de abajo |
| Dentro | `#/unidad/<id>/…` | La estación abierta (Ideas, Ejemplos, Laboratorio, Ejercicios, Glosario) |

Las rutas son las de siempre: el botón atrás, los enlaces y la recarga siguen funcionando.

## Base común

`app/sala/sala.css` (tokens y piezas) y `app/sala/sala.js` (`window.Sala`), sin dependencias.

```js
const e = Sala.escenario(raiz, { curso: 'fisica', nivel: 'curso' }); // { cab, piso, consola, curso(id), nivel(n), pasar(dir, pintar), decir(t) }
const a = Sala.arco(el, [{ id, href, titulo, detalle, figura, abre }], { k: 0, nombre, alCambiar }); // { k, ir(k), soltar() }
const o = Sala.objeto(el, { quieta, src, cuadros: 24, alt }); // objeto renderizado que se gira, sin WebGL
```

Clases: `.s-panel` (superficie), `.s-btn`, `.s-btn.pri` (una sola por vista), `.s-btn.s-red` (redondo de 44 px), `.mesa` con `.mesa-escena` (el centro), `.mesa-lado` (indicadores) y `.mesa-mando` (controles).

Tokens: tinta `--s-tinta`, `--s-tinta-2`, `--s-tinta-3`; superficies `--s-panel`, `--s-panel-2`, `--s-hueco`; luz del curso `--luz` con `--luz-tinta` encima; tiempos `--s-micro` 120, `--s-corto` 200, `--s-medio` 320, `--s-largo` 480.

**La sala es oscura siempre.** Los colores de variables son los del tema oscuro (`--c-o`, `--c-i`, `--c-h`, `--c-d`, `--c-f`), que ya están medidos. La luz del curso es de la cáscara: no entra al dibujo (regla 4).

## Cómo se enchufa una estación

Quien hace la pantalla de una estación registra su pieza y la navegación la monta. Si no hay pieza o `sirve` dice que no, se abre la pantalla de siempre dentro de la sala.

```js
window.SalaPiezas = window.SalaPiezas || {};
SalaPiezas.mesa3d = {           // app/sala/mesa3d.js: cursos 3D
  sirve: ({ c, u, sub }) => true | false,
  montar(el, { c, u, sub, est, ctx }) { … return { soltar() {} }; },  // el = .mesa vacía, dentro del escenario
};
SalaPiezas.plano = { … };       // app/sala/plano.js: cursos 2D, mismo contrato
```

`sub` es lo que sigue a la unidad en la ruta: `teoria`, `teoria/laboratorio`, `teoria/ejemplos`, `teoria/glosario`, `ejercicios`…

## Reglas

1. El texto que se lee está de frente y quieto. La profundidad separa capas; nunca inclina una lectura.
2. Un panel es casi opaco: el contraste no depende del cuarto.
3. WebGL solo en el laboratorio, con `nucleo/kit/vivo3d.js`, y un lienzo por pantalla. Los objetos de la sala van renderizados.
4. Con «reducir movimiento» no hay acercamientos ni paralaje: los niveles cambian de golpe y el arco salta al panel.
5. Todo lo que se arrastra tiene botón y teclado.
