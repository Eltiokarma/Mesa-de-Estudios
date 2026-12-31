/* El espacio de Tilo: el salón de Mesa en 3D (app/sala/aula, sin tocarlo) y, delante de él, la maqueta que proyecta con la mano.
   La maqueta es la pista del parque, la misma malla, a 1:92. Por eso se puede entrar en ella sin cortar. */
(function (root, fabrica) { root.MundoAula = fabrica(); if (typeof module === 'object' && module.exports) module.exports = root.MundoAula; })(typeof window !== 'undefined' ? window : globalThis, function () {
'use strict';
const ESC = 1 / 92, MITAD = 66, SITIO = [0, .46, -24.62], G = Math.PI / 180;
async function abrir(K, L, parque, op) {
  const T = K.T, esc = new T.Scene(); let mat = null; const base = op.aula, plano = await op.json(base + 'plano.json');
  const [A, ...mod] = await Promise.all([op.Aula.malla(T, base + 'aula'), ...['fisica', 'quimica', 'razonamiento-verbal', 'razonamiento-matematico'].map(c => op.Modulo.cargar(c, { THREE: T, base }).catch(() => null))]);
  esc.add(A.grupo); mat = [A.mat]; for (const m of mod) if (m) { const s = plano.modulos[m.curso].sitio; m.grupo.position.set(s[0], 0, -s[1]); m.grupo.rotation.y = s[2] * Math.PI / 180; m.grupo.traverse(o => { if (o.material && o.material.map) mat.push(o.material); }); esc.add(m.grupo); }
  // El piso es aparte, como en la app: losetas con su luz horneada (aquí sin el encerado).
  { const [iL, iP] = await Promise.all([op.Aula.imagen(base + 'loseta.webp'), op.Aula.imagen(base + 'aula-piso.webp')]), A2 = plano.ancho / 2, L2 = plano.largo, gp = new T.BufferGeometry(); gp.setAttribute('position', new T.Float32BufferAttribute([-A2, 0, 0, A2, 0, 0, A2, 0, -L2, -A2, 0, -L2], 3)); gp.setAttribute('uv', new T.Float32BufferAttribute([-A2 / 2, 0, A2 / 2, 0, A2 / 2, L2 / 2, -A2 / 2, L2 / 2], 2)); gp.setAttribute('uv1', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); gp.setIndex([0, 1, 2, 0, 2, 3]);
    const suelo = new T.MeshBasicMaterial({ map: op.Aula.textura(T, iL, { repite: true, lineal: true, anis: 8 }), lightMap: op.Aula.textura(T, iP, { canal: 1 }), lightMapIntensity: 2 * Math.PI }); mat.push(suelo); esc.add(new T.Mesh(gp, suelo)); }
  // La sombra de la maqueta, para que se note que flota.
  const cs = document.createElement('canvas'); cs.width = cs.height = 64; { const x = cs.getContext('2d'), d = x.createRadialGradient(32, 32, 4, 32, 32, 32); d.addColorStop(0, 'rgba(60,40,30,.42)'); d.addColorStop(1, 'rgba(60,40,30,0)'); x.fillStyle = d; x.fillRect(0, 0, 64, 64); } const umbra = new T.Mesh(new T.PlaneGeometry(1.9, .72), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cs), transparent: true, depthWrite: false })); umbra.rotation.x = -Math.PI / 2; umbra.position.set(0, .012, SITIO[2]); esc.add(umbra);
  // La maqueta: un pedazo de parque que flota. Las mismas mallas del parque, así pesa casi nada.
  const maq = new T.Group(), dentro = new T.Group(); maq.add(dentro); dentro.add(parque.pista.clone(), parque.cadena.clone()); esc.add(maq);
  K.semilla(5); const isla = [[K.palo(1, 2.2, 44), K.pos(66, -1.2, -4, [0, 0, 0], [76, 1, 21]), '#8cc26a'], [K.palo(.93, 5, 40, .99), K.pos(66, -4.7, -4, [0, 0, 0], [76, 1, 21]), '#b98a5c'], [K.palo(.2, 9, 24, .9), K.pos(66, -11.6, -4, [0, 0, 0], [70, 1, 19]), '#8d6644']], ar = []; for (const [x, z, h] of [[-3, -14, 6], [20, -20, 6.5], [30, -22, 5], [50, -21, 7], [88, -21, 6.4], [104, -20, 5.4], [131, -14, 7], [124, -18, 5.4], [60, 9, 4], [96, 8.5, 3.6], [22, 6, 3.8]]) ar.push([x, 0, z, h, ['#6fae58', '#7db95f', '#5d9e55'][(x + 9) % 3]]);
  dentro.add(K.malla(isla), K.bosque(ar)); const col = K.carrito(); dentro.add(col);
  const raya = []; for (let x = 36; x < 108; x += 2.4) raya.push([K.caja(1.5, .42, .42), K.pos(x, 0, -.0024 * (x - 66) ** 2), K.COLOR.oro]); const techo = K.malla(raya, { mat: new T.MeshBasicMaterial({ vertexColors: true }), sombra: false, recibe: false }); dentro.add(techo);
  const MA = new T.Matrix4(); let giro = 0;      // en un celular va más de costado, para que entre entera y se vea grande
  const gira = alta => { const g = (alta ? -27 : -8) * G; if (g === giro) return; giro = g; SITIO[1] = alta ? .3 : .46; MA.makeRotationY(g).scale(K.v3(ESC, ESC, ESC)).multiply(new T.Matrix4().makeTranslation(-MITAD, 0, 0)); MA.setPosition(K.v3().setFromMatrixPosition(MA).add(K.v3(...SITIO))); }; gira(false);
  const O = K.COLOR, letras = new T.Group(), hechos = {}, metros = (n, _ = n = Math.round(n)) => hechos[n] || (hechos[n] = (() => { const s = K.letrero([[`${n} metros`]], { borde: O.oro, ancla: n < 8 ? [1, .5] : [.5, 0] }); letras.add(s); return s; })()), rLoma = K.letrero([['loma: 15 metros']], { borde: O.tinta, ancla: [.62, 0] }); letras.add(rLoma); esc.add(letras);
  const luz = new T.HemisphereLight('#fff7ea', '#b59a78', 2.0), sol = new T.DirectionalLight('#ffedcf', 2.3); sol.position.set(-2, 5, -22); sol.target.position.set(...SITIO); sol.castShadow = false; esc.add(luz, sol, sol.target);
  let q = null; const v = K.v3(), al = p => v.set(...p).applyMatrix4(MA).toArray(), R = L.R;
  return { nombre: 'aula', escena: esc, sol: null, letras, MA, ESC, gira, get GIRO() { return giro; }, col, luces: { sol: [.8, .69, .52], cielo: [.6, .635, .7], piso: [.42, .3, .19], borde: [.44, .46, .52], dir: [-.62, .62, .48] },
    mueve(S, t) {
      q = parque.carro(S); const k = Math.max(.001, K.suave(S.maqueta)); K.enRiel(col, R, q.s, .35); const cerca = this.cerca || 0; col.scale.setScalar(2.1 + (1 - 2.1) * cerca);      // en la maqueta el carrito va más grande, para verlo; al entrar toma su tamaño
      maq.matrixAutoUpdate = false; maq.matrix.copy(MA); if (k < .999) maq.matrix.multiply(new T.Matrix4().makeTranslation(MITAD, 12, 0).scale(K.v3(k, k, k)).multiply(new T.Matrix4().makeTranslation(-MITAD, -12, 0))); maq.matrix.elements[13] += Math.sin(t * 1.3) * .004 * (1 - cerca); maq.matrixWorldNeedsUpdate = true; maq.visible = umbra.visible = S.maqueta > .01; umbra.material.opacity = k; umbra.rotation.z = giro;
      for (const m of mat) m.color.setScalar(.36 + .64 * S.luz); const h0 = L.alturaDe(S.h).h0; techo.visible = S.techo > .01; techo.position.y = h0 + 1.7; techo.scale.set(Math.max(.01, S.techo), 1, 1); techo.position.x = 36 * (1 - Math.max(.01, S.techo));
      for (const s of Object.values(hechos)) s.visible = false; const p0 = R.en(L.sale(S.h)).p; this.rot = [[rLoma, S.rLoma, al([94, 18.5, -2])]]; if (S.maqueta > .9 && S.modo === 'viaje' && (S.techo > .02 || S.rElige > .02)) this.rot.push([metros(S.h), Math.max(S.techo, S.rElige || 0), al(S.h < 7.5 ? [p0[0] - 5, p0[1] + 3.5, p0[2]] : [p0[0] - 1, p0[1] + 6, p0[2]])]);
    },
    punto(n) { const p = R.en(q.s).p; return { carro: al([p[0], p[1] + 2.6, p[2]]), loma: al([94, 16.5, -2]), salida: al([p[0] - 10, p[1] + 1.7, p[2]]), maqueta: al([66, 8, 0]) }[n] || al(p); },
    toma(n, S, alta) { return { aula: { c: [alta ? .1 : .1, alta ? .72 : .78, -25.1], w: 1.5, h: 1.62, gir: 0, alz: 4, fov: 30 }, maqueta: { c: [alta ? 0 : .24, alta ? .62 : .7, -24.8], w: alta ? 1.62 : 1.95, h: alta ? 1.5 : 1.2, gir: 0, alz: alta ? 14 : 10, fov: 30 } }[n]; },
    /** Detrás de la maqueta y a un lado: ve lo mismo que el alumno y lo alcanza con la derecha. */
    pie: alta => K.pos(alta ? .34 : .82, 0, -25.2, [0, -.12, 0]),
  };
}
return { abrir, ESC };
});
