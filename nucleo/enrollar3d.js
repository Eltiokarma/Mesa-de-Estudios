/*
 * Del papel al cono, en 3D (Mesa 6, 17 dic 2026; docs/3d.md): la mesa «Del papel al cono» de
 * trigonometria.longitud-de-arco-y-sector. Un sector circular de papel (ángulo θ, radio r) se enrolla solo hasta cerrar un
 * cono: su arco s = θ · r se vuelve el borde de la boca (2π por el radio de la boca), su radio r se vuelve el lado del
 * cono (de la punta al borde) y su área A = θ · r²/2 es la del cono por fuera. Sin DOM ni three.js (regla 1): la pieza
 * trig-enrollar-3d solo dibuja lo que este módulo calcula. Funciona en el navegador (window.Enrollar3D) y en Node.
 *
 *   OBJETOS, ORDEN               los cinco objetos reales; cada ángulo arma uno (objetoDe): barquillo de helado (hasta
 *                                90°), gorro de fiesta (120° y 150°), cucurucho de canchita (180° y 210°), embudo (240° y
 *                                270°) y pantalla de lámpara (300° y 330°)
 *   cono({ g, r })               lo que mide el cono cerrado, en cm: { g, r, theta (rad), s, sPi, rho, h, A, APi, alfa }
 *                                s = θ · r; rho = s / 2π = g · r / 360 (radio de la boca); h = √(r² − rho²); A = θ · r²/2;
 *                                sPi y APi: s y A divididos entre π; alfa: el ángulo del lado con el eje (grados)
 *   avance(t), llegada(t)        t de 0 a 100 (el control «Enrollado», %) → p de 0 a 1 (cuánto se enrolló) y lo que llega
 *                                al cerrar (de 0 a 1), con pausas en las puntas
 *   punto(c, p, u, w)            un punto del papel (u: de la punta al arco, de 0 a 1; w: de un borde a otro, de −½ a ½)
 *                                en el espacio, con la punta en el origen y el cono abierto hacia abajo (y < 0). El
 *                                enrollado es una isometría: cada largo medido sobre el papel se conserva en cada p.
 *   escena({ g, r, t })          { datos, cono, p, objeto, cerrado }: lo que dibuja la pieza (en unidades de escena)
 *
 * Coordenadas de la escena: x a la derecha, y hacia arriba, z hacia la cámara de partida; 1 unidad = 1/ESCALA cm. Con
 * el papel plano, el centro del arco (w = 0) mira a la cámara; al enrollarse gira GIRO alrededor del eje y la costura
 * (los dos bordes que se juntan) termina adelante a la izquierda.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica();
  if (nodo) module.exports = api;
  else root.Enrollar3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const PI = Math.PI, TAU = 2 * PI, RAD = PI / 180;
  const ESCALA = 0.075;                // unidades de escena por cm (un papel de 36 cm mide 2,7)
  const NU = 12, NW = 48;
  const GIRO = 3 * PI / 4;             // lo que gira el papel mientras se enrolla (la costura queda adelante a la izquierda)              // la malla del papel: 12 anillos de la punta al arco, 48 tajadas
  // punta: 'arriba' (el cono se apoya en la boca: gorro, lámpara) o 'abajo' (se sostiene de la punta: barquillo,
  // canchita, embudo). sube: en los de punta abajo, a qué altura queda la punta al cerrar, en fracciones de la altura;
  // alza: en la lámpara, a qué altura queda la boca (sobre su pie).
  const OBJETOS = {
    helado: { nombre: 'Barquillo de helado', punta: 'abajo', hasta: 90, sube: 0.32, vista: { giro: 16, inclinacion: 30 } },
    gorro: { nombre: 'Gorro de fiesta', punta: 'arriba', hasta: 150, vista: { giro: 18, inclinacion: 32 } },
    canchita: { nombre: 'Cucurucho de canchita', punta: 'abajo', hasta: 210, sube: 0.3, vista: { giro: 20, inclinacion: 32 } },
    embudo: { nombre: 'Embudo', punta: 'abajo', hasta: 270, sube: 1.1, sSobre: true, vista: { giro: 18, inclinacion: 30 } },
    lampara: { nombre: 'Pantalla de lámpara', punta: 'arriba', hasta: 360, alza: 1.1, vista: { giro: 16, inclinacion: 14 } },
  };
  const ORDEN = ['helado', 'gorro', 'canchita', 'embudo', 'lampara'];
  const objetoDe = g => ORDEN.find(k => g <= OBJETOS[k].hasta + 1e-9) || 'lampara';

  // Números para los rótulos: coma decimal, hasta dos cifras; con π, «20π»; si no es exacto, se avisa con «≈».
  const exacto = (x, d) => Math.abs(Math.round(x * 10 ** d) - x * 10 ** d) < 1e-6;
  const f = (x, d = 2) => {
    const r = Math.round(x * 10 ** d) / 10 ** d;
    return String(Object.is(r, -0) ? 0 : r).replace('-', '−').replace('.', ',');
  };
  const conPi = x => (exacto(x, 2) ? (Math.abs(x - 1) < 1e-9 ? 'π' : `${f(x)}π`) : `${f(x)}π`);
  const igual = (x, d = 2) => (exacto(x, d) ? '= ' : '≈ ');

  function cono(o) {
    const g = Number(o.g), r = Number(o.r);
    if (!(g > 0 && g < 360)) throw new Error(`ángulo fuera de rango: ${o.g}`);
    if (!(r > 0)) throw new Error(`radio inválido: ${o.r}`);
    const theta = g * RAD, s = theta * r, rho = s / TAU, h = Math.sqrt(r * r - rho * rho), A = theta * r * r / 2;
    return { g, r, theta, s, sPi: s / PI, rho, h, A, APi: A / PI, alfa: Math.asin(rho / r) / RAD };
  }

  // La línea de tiempo del control «Enrollado» (t de 0 a 100): del 0 al 5 el papel queda plano; del 5 al 65 se enrolla,
  // con una curva suave (empieza y termina despacio); del 68 al 88 llega lo que completa el objeto (la bola de helado, el
  // pompón, la canchita, el agua, la luz) y aparecen la boca y la altura; del 88 al 100 todo queda quieto. Lo que llega
  // depende de t y no de un reloj: al pausar, al volver atrás o con «Muéstrame», la figura dice lo mismo.
  const suave = x => { const y = Math.max(0, Math.min(1, x)); return y * y * (3 - 2 * y); };
  const avance = t => suave((Number(t) - 5) / 60);
  const llegada = t => suave((Number(t) - 68) / 20);

  // El papel enrollado a medias es un cono de «abertura» Φ: Φ = 2π es el papel plano (un cono tan abierto que ya es un
  // plano) y Φ = θ es el cono cerrado. Un punto del papel a distancia u·r de la punta y a w·θ de su eje de simetría va a
  // parar a esa misma distancia de la punta, girado ψ = w·θ·2π/Φ alrededor del eje: así nada se estira ni se arruga.
  function punto(c, p, u, w) {
    const Phi = TAU + (c.theta - TAU) * p, sa = Phi / TAU, ca = Math.sqrt(Math.max(0, 1 - sa * sa));
    const psi = w * c.theta / sa, d = u * c.r;
    return [d * sa * Math.sin(psi), -d * ca, d * sa * Math.cos(psi)];
  }

  function escena(o) {
    const t = o.t === undefined ? 100 : o.t, c = cono(o), k = objetoDe(c.g), ob = OBJETOS[k], p = avance(t), llega = llegada(t);
    const E = ESCALA, cerrado = p > 1 - 1e-9;
    // Altura actual de la boca bajo la punta (cm): crece mientras se enrolla, hasta h.
    const caida = -punto(c, p, 1, 0)[1];
    // Dónde va la punta en la escena: los de punta arriba se apoyan en la boca (la punta sube con el enrollado; la
    // lámpara, además, sube hasta su pie); los de punta abajo se dan vuelta y la punta sube hasta su soporte.
    const arriba = ob.punta === 'arriba';
    const yBocaCm = arriba ? p * (ob.alza || 0) * c.h : p * ob.sube * c.h + caida;
    const yPunta = arriba ? yBocaCm + caida : p * ob.sube * c.h;
    // Mientras se enrolla, el papel gira de a poco (GIRO al cerrar): la costura termina adelante a la izquierda, a la
    // vista, en vez de quedar escondida atrás.
    const beta = p * GIRO, cb = Math.cos(beta), sb = Math.sin(beta);
    const aEscena = q => {
      const y = arriba ? yPunta + q[1] : yPunta - q[1];
      return [(q[0] * cb + q[2] * sb) * E, y * E, (-q[0] * sb + q[2] * cb) * E];
    };
    const pos = [];
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NW; j++) pos.push(...aEscena(punto(c, p, i / NU, j / NW - 0.5)));
    const linea = (n, fn) => Array.from({ length: n + 1 }, (_, i) => aEscena(fn(i / n)));
    const arco = linea(64, x => punto(c, p, 1, x - 0.5));                       // el arco s: el borde curvo del papel
    const lado = linea(8, x => punto(c, p, x, -0.5));                           // un radio r: el borde recto
    const lado2 = linea(8, x => punto(c, p, x, 0.5));                           // el otro radio (se junta con el primero)
    const ang = linea(32, x => punto(c, p, 0.2, x - 0.5));                      // θ: un arco chico junto a la punta
    // Rótulos: el de s, en el punto del arco que queda de frente; el de r, en el borde recto; θ y A, sobre el papel.
    const sa = 1 + (c.theta / TAU - 1) * p, wFrente = Math.max(-0.45, Math.min(0.45, -beta * sa / c.theta));
    const centroBoca = aEscena([0, -caida, 0]);
    const rho = c.rho * E, hE = c.h * E;
    const lateral = (ang, d) => [Math.sin(ang) * d, Math.cos(ang) * d];
    // La regla: adelante a la derecha si la boca está abajo; a la izquierda si está arriba (a la derecha cae el rótulo de s).
    const ladoRegla = arriba ? 1 : -1;
    const [rx, rz] = lateral(ladoRegla * RAD * 62, rho + 0.24);
    const [bx, bz] = lateral(-RAD * 90, rho);                                   // el radio de la boca: hacia la izquierda
    const [ex, ez] = lateral(-RAD * 100, rho + 0.62);                           // su rótulo, por fuera de la boca
    const [rx3, rz3] = lateral(ladoRegla * RAD * 66, rho + 1.0);                // el de la altura, por fuera de la regla
    const afuera = (q, d) => { const m = Math.hypot(q[0], q[2]) || 1; return [q[0] + q[0] / m * d, q[1], q[2] + q[2] / m * d]; };
    // La mitad del alto del objeto armado (con la bola de helado encima): la pieza centra la cámara ahí.
    const alto = 0.5 * (Math.max(arriba ? (ob.alza || 0) + 1 : ob.sube + 1, 1) * hE + (k === 'helado' ? rho * 0.9 : 0));
    const datos = {
      objeto: k, punta: ob.punta, g: c.g, r: c.r, p, llega, cerrado, escala: E, NU, NW, pos,
      arco, lado, lado2, ang, puntaEn: aEscena([0, 0, 0]), centroBoca,
      // El cono cerrado, en la escena: la boca (centro y radio), la altura y la punta. Lo usan los soportes y la regla.
      boca: { y: yBocaCm * E, radio: rho, alto: hE, punta: yPunta * E, final: { y: (arriba ? (ob.alza || 0) : ob.sube + 1) * hE, punta: (arriba ? (ob.alza || 0) + 1 : ob.sube) * hE } },
      radioBoca: [[0, yBocaCm * E, 0], [bx, yBocaCm * E, bz]],
      regla: { x: rx, z: rz, y0: Math.min(yBocaCm, yPunta) * E, y1: Math.max(yBocaCm, yPunta) * E },
      medio: {
        // s y r, un poco hacia afuera del eje: sobre el papel mismo, el rótulo quedaría «detrás» de él y se apagaría.
        // El de s, en el arco que queda de frente; en los de punta abajo, un poco más abajo del borde (sobre el cono), para no
        // pisar el rótulo de la boca (en el embudo, chato, un poco más arriba: abajo choca con el de r). El de r, cerca
        // de la punta, lejos del de s.
        s: ((q) => [q[0], q[1] + (arriba ? 0 : ob.sSobre ? 0.16 * p : -0.3 * p), q[2]])(afuera(aEscena(punto(c, p, 1, wFrente)), 0.22)), r: ((q) => [q[0] - 0.35, q[1], q[2]])(afuera(lado[3], 0.4)),
        // θ, detrás de la punta (del lado sin papel), para no tapar el papel chico; A, hacia el arco.
        t: aEscena(punto(c, p, 0.3, 0).map(x => -x * 0.32 / (0.3 * c.r * E))), A: aEscena(punto(c, p, 0.72, 0.26)),
        // El de la boca: a la izquierda si la boca está abajo (gorro, lámpara); si está arriba, sobre todo el objeto, al
        // centro (a la izquierda chocaba con el de s). El de la altura, por fuera de la regla:
        // a media altura, o arriba si la regla va a la izquierda (abajo queda el de r).
        boca: arriba ? [ex, yBocaCm * E + 0.05, ez] : [-0.2, alto * 2 + 0.5, 0], alto: [rx3, arriba ? (yBocaCm + yPunta) / 2 * E : yBocaCm * E + 0.05, rz3],
      },
      rot: {
        s: `s ${igual(c.sPi)}${conPi(c.sPi)} cm`,
        r: `r = ${f(c.r)} cm`,
        t: `θ = ${f(c.g, 0)}°`,
        A: `A ${igual(c.APi)}${conPi(c.APi)} cm²`,
        boca: `radio de la boca ${igual(c.rho, 2)}${f(c.rho)} cm`,
        alto: `altura ${igual(c.h, 1)}${f(c.h, 1)} cm`,
      },
      centro: alto,
      vista: ob.vista,
      distancia: 0,                                                            // abajo: según el papel y el alto
    };
    // Que quepan el papel extendido (ancho) y el objeto armado (alto): el cuadro muestra unas 0,58 unidades de ancho y
    // 0,7 de alto por cada unidad de distancia (con un poco menos de aire: la lupa acerca).
    const anchoPlano = c.r * E * (1 + (c.g >= 180 ? 1 : Math.sin(c.theta / 2)));
    datos.distancia = 0.6 + Math.max(anchoPlano / 0.62, 2 * datos.centro / 0.85);

    datos.alt = `${ob.nombre}: un papel de ${f(c.g, 0)}° y ${f(c.r)} cm de radio se enrolla${cerrado ? '' : ' (va a medias)'}. `
      + `Su arco, de ${conPi(c.sPi)} cm, se vuelve el borde de la boca, de ${f(c.rho)} cm de radio; el cono mide ${f(c.h, 1)} cm de alto.`;
    return { datos, cono: c, p, objeto: k, nombre: ob.nombre, cerrado };
  }

  return { OBJETOS, ORDEN, objetoDe, cono, avance, llegada, punto, escena, ESCALA, NU, NW, f, conPi };
});
