/*
 * Cubos que flotan, quedan entre dos líquidos o se hunden (Mesa 3.0, 17 dic 2026): el cálculo de la mesa «El cubo en el
 * tanque» de fisica.fluidos (pieza fis-flota-3d). Sin DOM ni three.js (regla 1): la pieza solo dibuja lo que este módulo
 * calcula. Funciona en el navegador (window.Flotacion3D, con plantillas/fluidos/motor.js ya cargado por `requiere`) y en
 * Node.
 *
 * El tanque: base cuadrada de 0,6 m × 0,6 m, paredes de 0,6 m y 0,5 m de líquido. El líquido puede ser uno solo (aceite,
 * agua, agua de mar o mercurio) o dos capas que no se mezclan: 0,25 m de agua abajo y 0,25 m de aceite encima. El tanque
 * es ancho frente al cubo (de 10 a 20 cm de lado): se desprecia lo que sube el nivel al meterlo, como en los problemas
 * de academia.
 *
 * Empuje (principio de Arquímedes, capa por capa): E = Σ ρᵢ · g · Vᵢ, con Vᵢ el volumen del cubo que queda dentro de la
 * capa i. El peso es ρ_c · g · a³. E(z) baja (o se queda igual) al subir el cubo, así que el equilibrio sale exacto:
 * E es lineal por tramos en la altura z de la base del cubo, con quiebres donde una cara cruza la frontera de una capa.
 *   - si E con el cubo apoyado en el fondo no llega al peso: «fondo», y el fondo pone N = W − E;
 *   - si E = W en un tramo donde E no cambia (todo el cubo dentro de una capa de su misma densidad): «media agua»;
 *   - si no, flota: «flota» con un solo líquido mojado, «entre» si queda partido entre dos capas.
 * Con un solo líquido, la fracción sumergida coincide con flotacion() de plantillas/fluidos/motor.js (ρ_c / ρ_L); la
 * prueba lo comprueba.
 *
 * Animación: estado({ …, t }) baja el cubo en línea recta desde 4 cm sobre la superficie (t = 0) hasta su lugar de
 * equilibrio (t = 100), despacio, como si una mano lo soltara de a poco. En cada t da el empuje que lleva hasta ahí;
 * `toque` es el t en que la base del cubo toca la superficie (ahí la pieza dibuja la onda).
 *
 * API: CUERPOS, LIQUIDOS, TANQUE, G, cuerpo(id), liquido(id), empujeEn(caso, z), equilibrio(caso), estado(caso)
 *   caso = { cuerpo: 'madera', liquido: 'agua', lado: 10 (cm), t: 0–100 }
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? () => require('../plantillas/fluidos/motor.js') : () => root.MotorFluidos);
  if (nodo) module.exports = api;
  else root.Flotacion3D = api;
})(typeof self !== 'undefined' ? self : this, function (motorFluidos) {
  'use strict';
  const G = 10, EPS = 1e-12;
  const TANQUE = { base: 0.6, alto: 0.6, liquido: 0.5 };
  // Densidades de academia (kg/m³). El hielo va con 900, como en los problemas de examen (el medido es unos 917).
  const CUERPOS = [
    { id: 'corcho', nombre: 'corcho', rho: 250 },
    { id: 'madera', nombre: 'madera', rho: 600 },
    { id: 'hielo', nombre: 'hielo', rho: 900 },
    { id: 'aluminio', nombre: 'aluminio', rho: 2700 },
    { id: 'hierro', nombre: 'hierro', rho: 7800 },
    { id: 'oro', nombre: 'oro', rho: 19300 },
  ];
  const H = TANQUE.liquido;
  const LIQUIDOS = [
    { id: 'aceite', nombre: 'aceite', capas: [{ id: 'aceite', nombre: 'aceite', rho: 800, de: 0, a: H }] },
    { id: 'agua', nombre: 'agua', capas: [{ id: 'agua', nombre: 'agua', rho: 1000, de: 0, a: H }] },
    { id: 'mar', nombre: 'agua de mar', capas: [{ id: 'mar', nombre: 'agua de mar', rho: 1030, de: 0, a: H }] },
    { id: 'mercurio', nombre: 'mercurio', capas: [{ id: 'mercurio', nombre: 'mercurio', rho: 13600, de: 0, a: H }] },
    { id: 'aceite-agua', nombre: 'aceite sobre agua', capas: [
      { id: 'agua', nombre: 'agua', rho: 1000, de: 0, a: H / 2 },
      { id: 'aceite', nombre: 'aceite', rho: 800, de: H / 2, a: H }] },
  ];
  const buscar = (lista, id, que) => { const x = lista.find(o => o.id === id); if (!x) throw new Error(`${que} desconocido: ${id}`); return x; };
  const cuerpo = id => buscar(CUERPOS, id, 'cuerpo');
  const liquido = id => buscar(LIQUIDOS, id, 'líquido');
  function datosDe(caso) {
    const c = cuerpo(caso.cuerpo), l = liquido(caso.liquido), lado = Number(caso.lado === undefined ? 10 : caso.lado);
    if (!(lado >= 5 && lado <= 25)) throw new Error(`lado fuera de rango: ${caso.lado}`);
    const a = lado / 100;
    return { c, l, a, V: a * a * a, W: c.rho * G * a * a * a };
  }
  const solape = (z, a, de, hasta) => Math.max(0, Math.min(z + a, hasta) - Math.max(z, de));
  // Empuje y volumen sumergido, capa por capa, con la base del cubo a la altura z (desde el fondo del tanque).
  function partesEn(d, z) {
    const partes = d.l.capas.map(k => {
      const alto = solape(z, d.a, k.de, k.a), V = d.a * d.a * alto;
      return { capa: k.id, nombre: k.nombre, rho: k.rho, de: Math.max(z, k.de), hasta: Math.max(z, k.de) + alto, alto, V, E: k.rho * G * V };
    });
    const Vs = partes.reduce((s, p) => s + p.V, 0), E = partes.reduce((s, p) => s + p.E, 0);
    // Centro de empuje: el centro del volumen sumergido (la pieza pone ahí el pie de la flecha E).
    const zE = Vs > 0 ? partes.reduce((s, p) => s + p.V * (p.de + p.hasta) / 2, 0) / Vs : z;
    return { partes, Vs, E, zE };
  }
  function empujeEn(caso, z) { return partesEn(datosDe(caso), z).E; }

  function equilibrio(caso) {
    const d = datosDe(caso), cortes = new Set([0, H]);
    for (const k of d.l.capas) for (const b of [k.de, k.a, k.de - d.a, k.a - d.a]) if (b > 0 && b < H) cortes.add(b);
    const zs = [...cortes].sort((x, y) => x - y);
    const E0 = partesEn(d, 0).E;
    let z = 0, destino;
    if (E0 < d.W - EPS * d.W) destino = 'fondo';
    else {
      // E(z) es lineal entre cortes y no crece al subir: el primer tramo donde baja de W tiene la raíz.
      for (let i = 0; i < zs.length - 1; i++) {
        const z1 = zs[i], z2 = zs[i + 1], E1 = partesEn(d, z1).E, E2 = partesEn(d, z2).E;
        if (E2 <= d.W + EPS * d.W) {
          if (Math.abs(E1 - E2) < EPS * d.W) { z = Math.abs(E1 - d.W) < EPS * d.W ? (z1 + Math.min(z2, H - d.a)) / 2 : z2; destino = 'media agua'; }
          else { z = z1 + (E1 - d.W) / (E1 - E2) * (z2 - z1); destino = null; }
          break;
        }
      }
      if (!destino) destino = partesEn(d, z).partes.filter(p => p.V > 0).length > 1 ? 'entre' : 'flota';
    }
    const q = partesEn(d, z);
    return {
      cuerpo: d.c.id, nombreCuerpo: d.c.nombre, rhoC: d.c.rho, liquido: d.l.id, nombreLiquido: d.l.nombre, lado: d.a, V: d.V,
      destino, z, W: d.W, E: q.E, N: destino === 'fondo' ? d.W - q.E : 0, Vs: q.Vs, fraccion: q.Vs / d.V, partes: q.partes, zE: q.zE,
      fuera: Math.max(0, z + d.a - H),
    };
  }

  // El cubo bajando: t de 0 a 100 (%), de 4 cm sobre la superficie a su lugar de equilibrio.
  const ARRIBA = 0.04;
  function estado(caso) {
    const eq = equilibrio(caso), d = datosDe(caso), t = Math.max(0, Math.min(100, Number(caso.t === undefined ? 100 : caso.t)));
    const z0 = H + ARRIBA, z = z0 + (eq.z - z0) * t / 100, q = partesEn(d, z), quieto = t >= 100;
    const apoyado = eq.destino === 'fondo' && quieto;
    return {
      cuerpo: eq.cuerpo, nombreCuerpo: eq.nombreCuerpo, rhoC: eq.rhoC, liquido: eq.liquido, nombreLiquido: eq.nombreLiquido,
      capas: d.l.capas, lado: d.a, V: d.V, t, z, W: d.W, E: q.E, Vs: q.Vs, fraccion: q.Vs / d.V, partes: q.partes, zE: q.zE,
      N: apoyado ? d.W - q.E : 0, quieto, final: eq, toque: 100 * ARRIBA / (z0 - eq.z),
    };
  }

  // La fracción de plantillas/fluidos/motor.js, para el caso de un solo líquido (la prueba compara las dos).
  function fraccionMotor(caso) {
    const d = datosDe(caso);
    if (d.l.capas.length !== 1) return null;
    return motorFluidos().flotacion({ rhoC: d.c.rho, V: d.V, rhoF: d.l.capas[0].rho });
  }

  return { G, TANQUE, CUERPOS, LIQUIDOS, cuerpo, liquido, empujeEn, equilibrio, estado, fraccionMotor };
});
