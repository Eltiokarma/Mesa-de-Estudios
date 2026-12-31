/* El salón con la pizarra de pie: aquí se escribe lo que ya se vio y por aquí se entra a otro lugar (escenario.js, «marco»).
   Al lado va la mano del compañero; lo escrito nunca queda detrás de él. */
(function (root, fabrica) { root.MundoPizarra = fabrica(root); if (typeof module === 'object' && module.exports) module.exports = root.MundoPizarra; })(typeof window !== 'undefined' ? window : globalThis, function (root) {
'use strict';
async function abrir(K, L, op) {
  const T = K.T, { escena: esc, mat } = await root.Salon3D.abrir(K, op), Z = -25.35, tab = root.Pizarra3D.abrir(K, Object.assign({ patas: .5 }, L.PIZARRA)), W = L.PIZARRA.w / 100, H = L.PIZARRA.h / 100; esc.add(tab.g);
  const luz = new T.HemisphereLight('#fff7ea', '#b59a78', 2.0), sol = new T.DirectionalLight('#ffedcf', 2.0); sol.position.set(-2, 5, -21); sol.target.position.set(0, 1, Z); esc.add(luz, sol, sol.target); let cx = 0, cy = 0, era = null;
  const gira = alta => { if (alta === era) return; era = alta; cx = alta ? 0 : -.42; cy = alta ? 1.62 : 1.18; tab.g.position.set(cx, cy, Z); tab.g.updateMatrixWorld(true); }; gira(false);
  return { nombre: 'salon', escena: esc, sol: null, letras: new T.Group(), rot: [], tablero: tab, gira, tomas: ['tabla'], sitios: ['tabla'], luces: { sol: [.8, .69, .52], cielo: [.6, .635, .7], piso: [.42, .3, .19], borde: [.44, .46, .52], dir: [-.62, .62, .48] },
    mueve(S) { for (const m of mat) m.color.setScalar(.8); tab.pinta(S); },
    punto(n, S) { if (n === 'pluma') return tab.punto(...tab.punta(S)); const p = L.PIZARRA.puntos && L.PIZARRA.puntos[n]; return tab.punto(...(p || [L.PIZARRA.w / 2, L.PIZARRA.h / 2])); },
    toma(n, S, alta) { return n === 'tabla' ? { c: alta ? [0, cy - .28, Z] : [cx + .43, cy - .02, Z], w: alta ? W + .16 : W + 1.02, h: alta ? H + .75 : H + .2, gir: 0, alz: 0, fov: 30 } : undefined; },
    sitio(n, S, alta) { return K.pos(alta ? .66 : cx + W / 2 + .4, 0, alta ? Z + .75 : Z + .28, [0, alta ? -.35 : -.3, 0], alta ? .8 : 1.22); },
  };
}
return { abrir };
});
