/*
 * Ecuaciones con el hilo de color (regla 4), en HTML: la teoría y cualquier pantalla que necesite una fórmula
 * con fracciones, potencias o raíces sin traer una biblioteca de matemática.
 *
 *   Ecuacion.html(partes) → HTML
 *   Ecuacion.texto(partes) → texto plano (para lectores de pantalla, el alt y el conteo de palabras)
 *
 * Una ecuación es una lista de partes. Cada parte es:
 *   'texto'                         tal cual (operadores, números con su unidad: ' = ', ' m/s')
 *   { v: 'c-o', t: 'v' }            una variable con su color (c-o, c-i, c-h, c-d o c-f), igual que nucleo/predicciones.js;
 *                                   con largo: true, un trozo largo de color que puede partir línea (.var.largo)
 *   { frac: [num, den] }            fracción; num y den son a su vez listas de partes (o un texto)
 *   { sup: [base, exp] }            potencia: base^exp
 *   { sub: [base, ind] }            subíndice: v₀ se escribe { sub: [{ v: 'c-o', t: 'v' }, '0'] }
 *   { raiz: radicando, indice? }    raíz cuadrada (o de índice dado). El índice es un texto ('3', 'n') o, para llevar el
 *                                   color de su variable, una ficha { v, t } (o una lista de fichas y textos). Sale chico,
 *                                   arriba a la izquierda del signo, y el signo (un trazo SVG) crece con lo de adentro:
 *                                   en √(∛x) el de afuera cubre todo (auditoría de Exponentes y radicales, A1 y M2, 18 nov).
 *   { vec: partes }                 flecha encima (vector)
 *   { tacha: partes }               unidad tachada: se cancela arriba con abajo (conversiones, 16 nov)
 *   { abs: partes }                 valor absoluto |…|
 *   { par: partes }                 entre paréntesis que crecen con lo de adentro
 *   { raya: partes }                raya encima de un numeral con letras: a̅b̅c̅₍ₙ₎ dice que a, b y c son cifras, no a · b · c
 *                                   (numeración, 17 nov). La raya es de tinta aunque las cifras lleven color; va con estilo
 *                                   en línea (text-decoration: overline), así no depende de una regla de app/estilos.css.
 *   { negrita: partes }             en negrita y en tinta, sin color de variable: la letra de una alternativa («la B»)
 *                                   donde el violeta ya tiene otro papel (Productos notables, 18 nov). Estilo en línea.
 *   { mult: partes }                «múltiplo de»: un circulito encima del número, como en el examen (7̊ + 3; divisibilidad,
 *                                   19 nov). El circulito es de tinta; va con estilo en línea. Se lee «múltiplo de 7».
 *   { llave: partes, nota, color? } llave horizontal («}» girada) debajo de un trozo, con su nota: explica qué es cada
 *                                   símbolo sin depender solo del color. nota es texto (o partes); color, el de la variable.
 *                                   Con arriba: true, la llave va encima.
 *   { marca: 'a', partes: […] }     trozo con nombre: «Ver el camino» lo resalta cuando el alumno elige qué reconoce (22 dic).
 * Los colores salen de las clases .var.c-* de app/estilos.css (y de kit.css en las escenas): nunca un color suelto.
 * Funciona en el navegador (window.Ecuacion) y en Node (pruebas).
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Ecuacion = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const COLORES = ['c-o', 'c-i', 'c-h', 'c-d', 'c-f'];
  // Una variable de una sola letra (x, v, θ, P′) va en cursiva, como en los libros: así no se confunde x con ×, ni l con 1.
  const LETRA = /^[A-Za-zα-ωΑ-Ω][′']?$/;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const lista = x => (Array.isArray(x) ? x : [x]);
  // Flechas y signos lógicos en la fuente de la app: varias serif del sistema no los traen y sale un guion o un hueco.
  const SIGNOS = /[→←↔⇒⇐⇔⇌↑↓∧∨¬⊂⊆∈∉∪∩∅≤≥≠≈∞]/g;
  const signos = t => t.replace(SIGNOS, c => `<span class="ec-op">${c}</span>`);
  // Signo menos tipográfico en los números escritos con guion: «-3» → «−3» (no toca los guiones entre letras).
  const menos = t => String(t).replace(/(^|[\s(=+×·÷/])-(?=[\d.,])/g, '$1−');
  // Superíndices de Unicode («3d¹⁰», «10⁻³», «Fe³⁺»): se pintan como <sup> con cifras normales. Varias serif del sistema
  // traen ¹ ² ³ y no ⁰ ni ⁻; cada cifra salía de una fuente distinta y «¹⁰» se leía «1o» (lector en frío, 18 nov).
  // El texto plano (texto) no cambia.
  const SUPS = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−', 'ⁿ': 'n' };
  const sups = h => h.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿ]+/g, m => `<sup class="ec-sup">${[...m].map(c => SUPS[c]).join('')}</sup>`);
  // El signo de raíz: gancho, bajada y subida hasta la raya de arriba (la raya es el borde de .ec-bajo). Se estira sin
  // deformar el grosor del trazo (vector-effect), así sirve igual para una línea que para una fracción o una raíz anidada.
  const conInd = p => p.indice !== undefined && p.indice !== null && p.indice !== '';
  const RAD = '<svg viewBox="0 0 10 20" preserveAspectRatio="none" focusable="false"><path d="M0.6 12 L2.8 10.6 L5.6 19.3 L10 0" vector-effect="non-scaling-stroke"/></svg>';

  function revisar(p, donde = 'ecuación') {
    if (p === null || p === undefined) throw new Error(`${donde}: parte vacía`);
    if (typeof p === 'string' || typeof p === 'number') return;
    if (Array.isArray(p)) { p.forEach(x => revisar(x, donde)); return; }
    if (typeof p !== 'object') throw new Error(`${donde}: parte de tipo ${typeof p}`);
    if ('v' in p) {
      if (!COLORES.includes(p.v)) throw new Error(`${donde}: color de variable desconocido «${p.v}» (usa ${COLORES.join(', ')})`);
      if (!String(p.t || '').length) throw new Error(`${donde}: variable sin texto`);
      return;
    }
    if ('marca' in p && p.partes) {
      if (!/^[a-z0-9]+$/.test(p.marca) || !p.partes) throw new Error(`${donde}: marca sin nombre o sin partes`);
      lista(p.partes).forEach(x => revisar(x, donde)); return;
    }
    if ('llave' in p) {
      if (p.nota === undefined || p.nota === null || !String(texto(p.nota)).trim()) throw new Error(`${donde}: llave sin nota`);
      if (p.color && !COLORES.includes(p.color)) throw new Error(`${donde}: color de llave desconocido «${p.color}»`);
      lista(p.llave).forEach(x => revisar(x, donde)); lista(p.nota).forEach(x => revisar(x, donde));
      return;
    }
    const k = Object.keys(p).find(c => ['frac', 'sup', 'sub', 'raiz', 'vec', 'tacha', 'abs', 'par', 'raya', 'negrita', 'mult'].includes(c));
    if (!k) throw new Error(`${donde}: parte desconocida ${JSON.stringify(p)}`);
    if (['frac', 'sup', 'sub'].includes(k) && !(Array.isArray(p[k]) && p[k].length === 2)) throw new Error(`${donde}: ${k} lleva dos partes`);
    if (k === 'raiz' && p.indice !== undefined) {
      // El índice: un texto o número, una ficha de color { v, t }, o una lista de esas (nada de fracciones ni raíces).
      const ok = x => typeof x === 'string' || typeof x === 'number' || (x && typeof x === 'object' && !Array.isArray(x) && 'v' in x);
      const ind = lista(p.indice);
      if (!ind.length || !ind.every(ok) || !texto(p.indice).trim()) throw new Error(`${donde}: índice de raíz inválido ${JSON.stringify(p.indice)} (texto o { v, t })`);
      ind.forEach(x => revisar(x, donde));
    }
    lista(p[k]).forEach(x => revisar(x, donde));
  }

  // Texto plano de una parte, para medir lo que viene después de un «=».
  const corto = p => { try { return String(texto(p)).trim().length <= 3; } catch (e) { return false; } };
  function html(partes) {
    const ps = lista(partes);
    return ps.map((p, k) => {
      // Un separador suelto con espacios a los dos lados ('   ·   ') junta dos relaciones: en la regla grande, cada una va en su línea.
      if (typeof p === 'string' && /^\s{2,}[·;]\s{2,}$/.test(p)) return '<span class="ec-sep"> · </span>';
      // Los miles no se parten en dos renglones («10 000» quedaba como «10» y «000», lector en frío, 16 nov).
      // Una cuenta solo se parte después de un «=»: nunca junto a + − × ÷ · (lector en frío, 17 nov: «− 9» abría un renglón
      // y se leía como negativo). Tampoco antes de < > ≤ ≥ ≠ ≈, ni después del «=» de una igualdad corta como «a = x»
      // (lector en frío, 18 nov: «> b⁶» y «x y b = 2» abrían renglón).
      if (typeof p === 'string' || typeof p === 'number') {
        let h = signos(esc(menos(p))).replace(/(\d) (?=\d{3}(?!\d))/g, '$1 ')
          // El número no se separa de su unidad al partir el renglón: «52,4 cm».
          .replace(/(\d) (?=(?:[cmk]?m|[mk]?g|m?L|km\/h|m\/s|s|h|min|N|J|W|V|Pa|atm|mol|°C|%)(?:[²³]|(?![\p{L}\d\/])))/gu, '$1 ')
          .replace(/ ([+\-−×÷·]) /g, ' $1 ').replace(/ =/g, ' =')
          .replace(/ (&lt;|&gt;|<span class="ec-op">[≤≥≠≈]<\/span>)/g, ' $1')
          .replace(/= ([^\s <&]{1,3})(?=$|[,.;)]|[\s ]+(?:y|o|e|con|si)[\s ])/g, '= $1');
        if (/= $/.test(h) && k + 1 < ps.length && corto(ps[k + 1])) h = h.replace(/= $/, '= ');
        return sups(h);
      }
      if (Array.isArray(p)) return html(p);
      if ('marca' in p && p.partes) return `<span class="ec-marca" data-m="${esc(p.marca)}">${html(p.partes)}</span>`;
      if ('v' in p) return `<span class="var ${esc(p.v)} ec-v${p.largo ? ' largo' : ''}${LETRA.test(p.t) ? ' ec-letra' : ''}">${sups(esc(p.t))}</span>`;
      if (p.frac) return `<span class="ec-frac"><span class="ec-num">${html(p.frac[0])}</span><span class="ec-den">${html(p.frac[1])}</span></span>`;
      if (p.sup) return `${html(p.sup[0])}<sup class="ec-sup">${html(p.sup[1])}</sup>`;
      if (p.sub) return `${html(p.sub[0])}<sub class="ec-sub">${html(p.sub[1])}</sub>`;
      // El signo es un trazo SVG que se estira al alto de lo de adentro (el glifo √ no crecía: en √(∛x) la raya de afuera
      // tapaba el 3). El índice va chico, con su base a media altura del signo, sobre el gancho (.ec-ind en estilos.css).
      if (p.raiz) return `<span class="ec-raiz${conInd(p) ? ' con-ind' : ''}">${conInd(p) ? `<span class="ec-ind"><span class="ec-ind-n">${html(p.indice)}</span></span>` : ''}`
        + `<span class="ec-rad" aria-hidden="true">${RAD}</span><span class="ec-bajo">${html(p.raiz)}</span></span>`;
      if (p.vec) return `<span class="ec-vec">${html(p.vec)}</span>`;
      if (p.tacha) return `<span class="ec-tacha">${html(p.tacha)}</span>`;
      if (p.abs) return `<span class="ec-abs">|${html(p.abs)}|</span>`;
      if (p.par) return `<span class="ec-par">(${html(p.par)})</span>`;
      if (p.raya) return `<span class="ec-raya" style="text-decoration:overline;text-decoration-thickness:.08em">${html(p.raya)}</span>`;
      if (p.negrita) return `<b class="ec-negrita" style="font-weight:800">${html(p.negrita)}</b>`;
      // «Múltiplo de»: el número con un circulito centrado encima (divisibilidad, 19 nov). Todo con estilo en línea.
      if (p.mult) return `<span class="ec-mult" style="position:relative;display:inline-block;padding-top:.36em;line-height:1.1;white-space:nowrap">`
        + '<span aria-hidden="true" style="position:absolute;top:0;left:50%;width:.3em;height:.3em;margin-left:-.21em;border:.075em solid currentColor;border-radius:50%"></span>'
        + `${html(p.mult)}</span>`;
      if ('llave' in p) {
        // La llave es un trazo de tres piezas (dos tramos y la punta), para que su curva no se deforme al estirarse.
        const tono = p.color ? ` style="--llave:var(--${esc(p.color)})"` : '';
        // La llave mide lo que mide su trozo (ec-llave-cuerpo); la nota va centrada debajo y se parte por palabras.
        return `<span class="ec-llave${p.arriba ? ' arriba' : ''}"${tono}><span class="ec-llave-cuerpo"><span class="ec-llave-sobre">${html(p.llave)}</span>`
          + '<span class="ec-llave-trazo" aria-hidden="true"><i></i><svg viewBox="0 0 12 10" width="12" height="10"><path d="M0 2.5Q6 2.5 6 9Q6 2.5 12 2.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><i></i></span></span>'
          + `<span class="ec-llave-nota">${html(p.nota)}</span></span>`;
      }
      return '';
    }).join('');
  }

  // Texto plano que se lee bien en voz alta: «v = d / t», «x al cuadrado».
  function texto(partes) {
    return lista(partes).map(p => {
      if (typeof p === 'string' || typeof p === 'number') return menos(p);
      if (Array.isArray(p)) return texto(p);
      if ('marca' in p && p.partes) return texto(p.partes);
      if ('v' in p) return p.t;
      if (p.frac) return `(${texto(p.frac[0])}) / (${texto(p.frac[1])})`.replace(/\((\w+)\)/g, '$1');
      if (p.sup) { const e = texto(p.sup[1]); return `${texto(p.sup[0])}${e === '2' ? ' al cuadrado' : e === '3' ? ' al cubo' : ` elevado a ${e}`}`; }
      if (p.sub) return `${texto(p.sub[0])}${texto(p.sub[1])}`;
      if (p.raiz) return `${conInd(p) ? `raíz ${texto(p.indice)} de` : 'raíz de'} ${texto(p.raiz)}`;
      if (p.vec) return `vector ${texto(p.vec)}`;
      if (p.tacha) return `${texto(p.tacha)} (tachado)`;
      if (p.abs) return `valor absoluto de ${texto(p.abs)}`;
      if (p.par) return `(${texto(p.par)})`;
      if (p.raya) return texto(p.raya);
      if (p.negrita) return texto(p.negrita);
      if (p.mult) return `múltiplo de ${texto(p.mult)}`;
      if ('llave' in p) return `${texto(p.llave)} (${texto(p.nota)})`;
      return '';
    }).join('').replace(/\s+/g, ' ').trim();
  }

  // Colores de variable que usa una ecuación (para comprobar que el dibujo usa los mismos).
  function colores(partes, acc = new Set()) {
    for (const p of lista(partes)) {
      if (!p || typeof p !== 'object') continue;
      if (Array.isArray(p)) { colores(p, acc); continue; }
      if ('v' in p) { acc.add(p.v); continue; }
      for (const k of ['frac', 'sup', 'sub', 'raiz', 'indice', 'vec', 'tacha', 'abs', 'par', 'raya', 'negrita', 'mult', 'llave', 'partes']) if (p[k]) colores(p[k], acc);
    }
    return acc;
  }

  return { html, texto, revisar, colores, COLORES };
});
