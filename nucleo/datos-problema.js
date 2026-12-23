/*
 * Datos del problema: separa las fórmulas de lo demás (auditoría de respuestas, 22 dic 2026).
 *
 * La lista `datos` de un problema de generador junta tres cosas: datos del caso (las pistas de un ordenamiento, una
 * tabla de valores), convenciones del examen (g = 10 m/s², sen 37° = 3/5) y fórmulas del tema (τ = F · d). En el
 * simulacro las fórmulas no se muestran hasta la corrección (decisión de Gerson, 22 dic: es «sin pistas»); en la
 * práctica van plegadas y abrirlas es la pista. Lo demás queda siempre a la vista: sin eso no se puede resolver.
 *
 * Los generadores no dicen qué es cada renglón, así que se decide por el texto, con una sola regla: es fórmula la
 * igualdad (o desigualdad) cuyo lado derecho trae una letra que no es una unidad ni una función: «P = m · g»,
 * «m∠BIC = 90° + (m∠A ÷ 2)». No lo es la que da un valor: «g = 10 m/s²», «sen 37° = 3/5», «1 m = 100 cm».
 * Ante la duda, el renglón se muestra: esconder un dato deja el problema sin solución; mostrar una fórmula, no.
 * Una regla dicha con palabras, sin signo («los tres ángulos suman 180°»), no se reconoce por el texto y queda a la
 * vista en el simulacro. La práctica sí pliega las que no traen cifras y se repiten de un problema a otro (fijosDe).
 *
 * partir(datos[, fijos]) → { visibles, formulas, reglas }. Un renglón con fórmula y valor («Peso: P = m · g, con g = 10 m/s²») va
 * entero a `formulas` y deja su constante («g = 10 m/s²») en `visibles`.
 * Funciona en el navegador (window.DatosProblema) y en Node (require).
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.DatosProblema = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const SIGNO = /[=≈≤≥<>∝]/;
  const FUNCION = /^(?:sen|cos|tan|tg|cot|ctg|sec|csc|log|ln|arcsen|arccos|arctan|máx|mín|max|min)$/;
  const U = '(?:km|cm|mm|nm|μm|µm|kg|mg|μg|µg|kN|kJ|kW|kPa|MPa|mL|mol|atm|rad|rpm|Hz|eV|cal|kcal|min|vueltas?|ohm|mmHg|ppm|uma|m|g|s|h|N|J|W|Pa|L|K|V|A|C|T|M|Ω|u)';
  const UU = '(?:°C|' + U.slice(3, -1) + ')[²³]?(?:⁻[¹²³])?';
  const UNIDAD = new RegExp('^ ?' + UU + '(?:[·\\/]\\(?' + UU + '(?:[·\\/]' + UU + ')*\\)?)*(?![A-Za-zÁ-ÿα-ωΑ-Ω_])');
  const CON_UNIDAD = new RegExp('[0-9π] ?' + UU + '(?![A-Za-zÁ-ÿα-ωΑ-Ω_])');
  // Datos que parecen fórmula y no lo son (revisión del 23 dic sobre 849 fórmulas): el calor molar de un gas dado
  // en función de R («helio: cv = 3/2 · R») y una constante con tres decimales o más («t₁/₂ = 0,693 / k», el ln 2).
  const CONSTANTE = /=\s*[0-9][0-9\/.,]*\s*·\s*R\s*\.?$|=\s*[0-9]+,[0-9]{3,}\s*[\/·×]/;
  const LETRA = /[A-Za-zÁ-ÿα-ωΑ-Ωℓ∠]/;
  const NUMERO = /[0-9½¼¾π√∞]/;

  // ¿El lado derecho trae una variable? Se recorre de izquierda a derecha; en cuanto empieza la prosa, se deja de mirar.
  function traeVariable(lado) {
    let i = 0, tras = 'inicio'; // lo último que se leyó: inicio, numero, operador, funcion
    const s = lado;
    while (i < s.length) {
      const ch = s[i];
      if (NUMERO.test(ch)) {
        while (i < s.length && /[0-9½¼¾π√∞,.⁰¹²³⁴-⁹⁻⁺°%′″ ]/.test(s[i]) && !(s[i] === ' ' && !/[0-9]/.test(s[i + 1] || '')) && !(/[,.]/.test(s[i]) && !/[0-9]/.test(s[i + 1] || ''))) i++;
        const u = UNIDAD.exec(s.slice(i)); if (u && u[0].trim()) i += u[0].length;
        tras = 'numero'; continue;
      }
      if (/[+\-−–·×÷\/^±*:]/.test(ch)) { if (ch === ':' ) return false; tras = 'operador'; i++; continue; }
      if (/[()\[\]{}|⁰¹²³⁴-⁹⁻⁺₀-₉ⁿ]/.test(ch)) { i++; continue; }
      if (ch === ' ') { if (tras === 'numero') tras = 'numero-espacio'; i++; continue; }
      if (/[,;.]/.test(ch)) return false; // ahí termina la igualdad
      if (LETRA.test(ch)) {
        let j = i; while (j < s.length && /[A-Za-zÁ-ÿα-ωΑ-Ωℓ∠_⃗₀-₉ₐ-ₜ]/.test(s[j])) j++;
        const w = s.slice(i, j);
        if (FUNCION.test(w)) { i = j; tras = 'funcion'; continue; }
        // «63 kPa en Juliaca», «360° en total»: después de un número, una palabra separada por un espacio es prosa.
        if (tras === 'numero-espacio') return false;
        // «unos 0,11 cal/(g·°C)»: una aproximación sigue siendo un valor.
        if (tras === 'inicio' && /^(?:unos|unas|casi|aproximadamente)$/.test(w)) { i = j; continue; }
        // Palabras sin ninguna cuenta («rayitas iguales = tramos iguales») son una leyenda, no una fórmula.
        if (tras === 'inicio' && /^[a-záéíóúñ]{3,}$/.test(w) && !/[+−·×÷\/]/.test(s.slice(j))) return false;
        return true;
      }
      i++; // cualquier otro signo («…», comillas) no decide
    }
    return false;
  }
  // Los paréntesis con prosa («(convención del examen)») no cuentan; los que traen cuentas («(m∠A ÷ 2)»), sí.
  const sinProsa = t => t.replace(/\(([^()]*)\)/g, (m, d) => (/[a-záéíóúñ]{3,} [a-záéíóúñ]{2,}/.test(d) && !SIGNO.test(d) ? '' : m));
  function esFormula(clausula) {
    const t = sinProsa(clausula);
    if (!SIGNO.test(t)) return false;
    if (CONSTANTE.test(t)) return false;
    const partes = t.split(SIGNO).slice(1);
    return partes.some(traeVariable);
  }
  // Un renglón se parte en cláusulas por «;», «, con », « y » (si lo que sigue trae su propia igualdad) y punto seguido.
  function clausulas(renglon) {
    return String(renglon).split(/;\s*|,\s+con\s+|\.\s+(?=[A-ZÁÉÍÓÚ])|\s+y\s+(?=[^=;]*=)/).map(x => x.trim()).filter(Boolean);
  }
  // `fijos` (opcional): renglones que el generador repite en otros problemas (fijosDe). Uno de esos, sin signo ni
  // cifras, es una regla del tema dicha con palabras y va a `reglas`; sin `fijos`, `reglas` queda vacío.
  function partir(datos, fijos) {
    const visibles = [], formulas = [], reglas = [];
    for (const r of Array.isArray(datos) ? datos : []) {
      const cl = clausulas(r), f = cl.filter(esFormula);
      if (!f.length) { (fijos && fijos.has(r) && !SIGNO.test(r) && !/[0-9]/.test(r) ? reglas : visibles).push(r); continue; }
      formulas.push(r);
      // Lo que el renglón traía además de la fórmula y da un valor: se queda a la vista.
      // Solo si es una constante con su unidad o una potencia de diez: «p = 1 si…» o «a ≥ 0» son parte de la fórmula.
      for (const c of cl) if (!f.includes(c) && c.includes('=') && (CON_UNIDAD.test(c) || /×\s*10/.test(c) || CONSTANTE.test(c))) visibles.push(c.replace(/[.,]\s*$/, ''));
    }
    return { visibles, formulas, reglas };
  }
  // Los renglones que un generador repite de un problema a otro: se generan `n` problemas de muestra con las mismas
  // opciones y se juntan sus datos. Lo que cambia con cada problema (una pista, un valor del caso) no suele repetirse.
  function fijosDe(generar, opciones, n) {
    const fijos = new Set();
    for (let k = 0; k < (n || 24); k++) {
      try { const p = generar('muestra-datos-' + k, opciones); if (p && Array.isArray(p.datos)) for (const d of p.datos) fijos.add(d); } catch (e) { /* semilla sin problema */ }
    }
    return fijos;
  }
  return { partir, esFormula, fijosDe };
});
