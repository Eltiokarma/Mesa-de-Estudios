# Cálculo independiente de casos.json de electroquimica-practica: no usa el generador ni los motores. Lee el volcado
# (semilla, entrada, texto y parámetros de cada problema) y rehace la respuesta con una tabla propia.
import json, math, re, sys
T = {'Li':(-3.04,1,7,'Li⁺','litio'),'K':(-2.93,1,39,'K⁺','potasio'),'Ca':(-2.87,2,40,'Ca²⁺','calcio'),'Na':(-2.71,1,23,'Na⁺','sodio'),'Mg':(-2.37,2,24,'Mg²⁺','magnesio'),
     'Al':(-1.66,3,27,'Al³⁺','aluminio'),'Zn':(-0.76,2,65,'Zn²⁺','zinc'),'Fe':(-0.44,2,56,'Fe²⁺','hierro'),'Ni':(-0.25,2,58.7,'Ni²⁺','níquel'),'Sn':(-0.14,2,119,'Sn²⁺','estaño'),
     'Pb':(-0.13,2,207,'Pb²⁺','plomo'),'Cu':(0.34,2,63.5,'Cu²⁺','cobre'),'Ag':(0.80,1,108,'Ag⁺','plata')}
F, VM, AGUA = 96500, 22.4, -0.83
E = lambda x: T[x][0]
nom = lambda x: T[x][4]
art = lambda x: 'la plata' if x == 'Ag' else 'el ' + nom(x)
del_ = lambda x: 'de la plata' if x == 'Ag' else 'del ' + nom(x)
al = lambda x: 'a la plata' if x == 'Ag' else 'al ' + nom(x)
Art = lambda x: art(x)[0].upper() + art(x)[1:]
def com(x, d):
    s = ('%.*f' % (d, round(x + 1e-12, d))).rstrip('0').rstrip('.') if d else '%d' % round(x)
    return s.replace('-', '−').replace('.', ',')
f2 = lambda x: ('%.2f' % abs(round(x, 2))).replace('.', ',')
fV = lambda x: ('+' if x > 1e-9 else '−' if x < -1e-9 else '') + f2(x) + ' V'
fFem = lambda x: ('−' if x < -1e-9 else '') + f2(x) + ' V'
nota = lambda a, c: f'{a} │ {T[a][3]} ║ {T[c][3]} │ {c}'
PH0 = 14 + math.log10(3e-17) / 2
linea = lambda p: -0.76 if p <= PH0 else -0.76 - 0.0592 * (p - PH0)
zona = lambda p, e: 'metal' if e < linea(p) else ('ion' if p < PH0 else 'hidroxido')
QUE = {'ion': 'se disuelve como Zn²⁺', 'hidroxido': 'se cubre de Zn(OH)₂ sólido', 'metal': 'queda como zinc metálico'}
def vpila(t, an, ca):
    m = re.match(r'^(.+) es el (ánodo|cátodo)\.$', t)
    if m: return (m[1] == Art(an)) == (m[2] == 'ánodo')
    m = re.match(r'^Los electrones van hacia (.+)\.$', t)
    if m: return m[1] == art(ca)
    m = re.match(r'^(.+) es el polo (negativo|positivo)\.$', t)
    if m: return (m[1] == Art(an)) == (m[2] == 'negativo')
    m = re.match(r'^El electrodo de (.+) pierde masa\.$', t)
    if m: return m[1] == nom(an)
    m = re.match(r'^Los aniones van al vaso (.+)\.$', t)
    if m: return m[1] == del_(an)
    raise Exception(t)
def velec(t, cat):
    m = re.match(r'^El (cátodo|ánodo) es el polo (negativo|positivo)\.$', t)
    if m: return (m[1] == 'cátodo') == (m[2] == 'negativo')
    m = re.match(r'^Los iones (\S+) van hacia el (cátodo|ánodo)\.$', t)
    if m: return (m[1] == T[cat][3]) == (m[2] == 'cátodo')
    m = re.match(r'^En el (cátodo|ánodo) se obtiene (.+)\.$', t)
    if m: return (m[2] == nom(cat)) == (m[1] == 'cátodo')
    m = re.match(r'^En el (cátodo|ánodo) ocurre la (reducción|oxidación)\.$', t)
    if m: return (m[1] == 'cátodo') == (m[2] == 'reducción')
    raise Exception(t)
def resp(c):
    d, t = c['datos'], c['entrada']['tipo']
    if t in ('partes-pila', 'afirmaciones-pila', 'fem-pila', 'fem-notacion'):
        an, ca = sorted([d['x'], d['y']], key=E)
    if t == 'partes-pila':
        return {'anodo': f'El de {nom(an)}, polo negativo', 'catodo': f'El de {nom(ca)}, polo positivo', 'electrones': f'Por el alambre, {del_(an)} {al(ca)}',
                'aniones': f'Hacia el vaso {del_(an)}, el ánodo', 'masa': f'El de {nom(an)}: sus átomos pasan a la disolución'}[d['sub']]
    if t == 'notacion-celda':
        an, ca = sorted([d['x'], d['y']], key=E); return nota(an, ca)
    if t == 'afirmaciones-pila': return ''.join('V' if vpila(x, an, ca) else 'F' for x in d['textos'])
    if t == 'fem-pila': return fFem(E(ca) - E(an))
    if t == 'potencial-faltante':
        return fV(d['E'] + E(d['conocido'])) if d['falta'] == 'catodo' else fV(E(d['conocido']) - d['E'])
    if t == 'fem-notacion': return f'{nota(an, ca)}; {fFem(E(ca) - E(an))}'
    if t == 'ocurre-sola':
        e = round(E(d['ion']) - E(d['metal']), 2); return ('Sí' if e > 0 else 'No') + ': E° = ' + fV(e)
    if t == 'recipiente':
        ofr = [d['correcta']] + d['malas']
        ok = [m for m in ofr if (E(m) > E(d['ion']) if d['sub'] == 'guarda' else E(m) < E(d['ion']))]
        assert len(ok) == 1
        return ('De ' + nom(ok[0])) if d['sub'] == 'guarda' else Art(ok[0])
    if t == 'mejor-agente':
        o = sorted(d['trio'], key=E); e = E(o[2]) - E(o[0])
        return (o[0] if d['sub'] == 'reductor' else T[o[2]][3]) + '; ' + fV(e)
    if t == 'producto-fundido': return f"{d['cat']}, en el polo negativo" if d['sub'] == 'catodo' else f"{d['hal']}, en el polo positivo"
    if t == 'producto-acuosa': return ('H₂' if E(d['cat']) < AGUA else d['cat']) + ' en el cátodo y ' + (d['oxida'] or 'O₂') + ' en el ánodo'
    if t == 'afirmaciones-electrolisis': return ''.join('V' if velec(x, d['cat']) else 'F' for x in d['textos'])
    if t == 'masa-faraday': return com(d['I'] * d['s'] / F / T[d['metal']][1] * T[d['metal']][2], 3) + ' g'
    if t == 'tiempo-faraday': return com(d['m'] / T[d['metal']][2] * T[d['metal']][1] * F / d['I'] / 60, 2) + ' min'
    if t == 'celdas-serie': return com(d['m1'] / T[d['a']][2] * T[d['a']][1] / T[d['b']][1] * T[d['b']][2], 3) + ' g'
    if t == 'gases-agua':
        ne = d['I'] * d['s'] / F
        return com({'O₂': ne / 4, 'H₂': ne / 2, 'total': ne * 0.75}[d['sub']] * VM, 3) + ' L'
    if t == 'zona-estable':
        pts = [d['punto']] + [m for m in d['malos'] if m]
        ok = [p for p in pts if zona(p[0], p[1]) == d['pide']]; assert len(ok) == 1
        e = ok[0][1]
        return f"pH {com(ok[0][0], 1)} y {('−' if e < -1e-9 else '+' if e > 1e-9 else '')}{f2(e)} V"
    if t == 'linea-tipo':
        el, h = 'e⁻' in d['ec'], ('H⁺' in d['ec'] or 'OH⁻' in d['ec'])
        return 'Inclinada: depende del pH y del potencial' if el and h else 'Horizontal: depende solo del potencial' if el else 'Vertical: depende solo del pH'
    if t == 'ph-desde-h': return f"pH {d['n']}; {QUE[zona(d['n'], d['E'])]}"
    raise Exception(t)
vol = json.load(open(sys.argv[1], encoding='utf8'))
casos = [{'semilla': c['semilla'], 'entrada': c['entrada'], 'problema': (c['enunciado'] + ' ' + c['pregunta']).strip(), 'esperado': {'respuesta': resp(c)}} for c in vol]
json.dump({'origen': 'Respuestas calculadas aparte (scratchpad quimica/verif/casos.py), sin el generador ni los motores: tabla propia de potenciales y masas molares, F = 96 500 C/mol, 22,4 L/mol y el diagrama del zinc con Kps = 3e-17.', 'casos': casos}, open(sys.argv[2], 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(casos))
