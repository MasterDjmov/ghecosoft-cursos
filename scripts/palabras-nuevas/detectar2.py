"""Primera aparición de cada palabra nueva en un curso, para cualquier lenguaje.

Uso: python3 detectar2.py curso.json [--todo]

Una palabra del código cuenta como «nueva» si ninguna de sus partes (camelCase o
snake_case) es una palabra del castellano (así se saltean los nombres que
inventa el curso: nombre, calcularTotal). En el texto, cuenta lo que está en
inglés y una lista de palabras técnicas. Al lado: ✗ si no se nombra en la carta,
en Gheco sugiere ni en el Desafío; si se nombra, el pedacito donde aparece.
"""
import json, re, sys, unicodedata

def plain(w):
    return ''.join(c for c in unicodedata.normalize('NFD', w.lower()) if unicodedata.category(c) != 'Mn')

ES = {plain(l.strip()) for l in open('/usr/share/dict/spanish', encoding='utf-8', errors='ignore')}
EN = {l.strip().lower() for l in open('/usr/share/dict/american-english', encoding='utf-8', errors='ignore') if l.strip().isalpha()}
ES |= {'pieza', 'vex', 'gheco', 'kira', 'mia', 'nova', 'axon', 'nima', 'rigel', 'ceci', 'nilo', 'elefa', 'ofidia', 'lumina', 'tesela'}
JARGON = r"compil\w+|variable|funci[oó]n|par[aá]metro|argumento|bucle|ciclo|arreglo|vector|matriz|puntero|direcci[oó]n de memoria|memoria|clase|objeto|m[eé]todo|atributo|propiedad|herencia|hereda|interfaz|excepci[oó]n|instancia|constructor|destructor|plantilla|gen[eé]ric\w+|tipo|entero|flotante|decimal|booleano|cadena|car[aá]cter|caracteres|biblioteca|librer[ií]a|m[oó]dulo|paquete|consola|terminal|sintaxis|expresi[oó]n|operador|condici[oó]n|recursi\w+|índice|iterar|iteraci[oó]n|retorn\w+|devuelve|declar\w+|inicializ\w+|asign\w+|concaten\w+|registro|bandera|pila|interrupci[oó]n|segmento|desplazamiento|etiqueta|selector|atributo|evento|callback|promesa|asincr\w+|servidor|consulta|tabla|columna|fila|clave primaria|archivo|flujo|buffer|búfer|desbordamiento|sobrecarga|polimorfismo|encapsul\w+|abstract\w+|est[aá]tic\w+|namespace|espacio de nombres|cabecera|encabezado|preprocesador|macro|enlazador|ejecutable|depur\w+|lambda|delegado|propiedad|indexador|diccionario|tupla|conjunto|lista|cola|hash|nulo|null|referencia|valor por defecto|alcance|ámbito|global|local|sprite|textura|renderiz\w+|fotograma|frame|vsync|framebuffer|colisi[oó]n|joystick|teclado|píxel|pixel|coordenada"
JRE = re.compile(r'(?<![\w`])(' + JARGON + r')(?![\w`])', re.I)

def parts(tok):
    return [p for p in re.split(r'_|(?<=[a-z])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])|\d+', tok) if p]

def is_vocab(tok):
    if len(tok) < 2 or tok == '___':
        return False
    ps = parts(tok)
    return bool(ps) and not any(spanish(p) for p in ps)

def spanish(p):
    w = plain(p)
    if w in ES:
        return True
    for suf in ('s', 'es', 'ar', 'er', 'ir', 'a', 'o', 'ado', 'ada', 'ando', 'iendo', 'ito', 'ita', 'cion'):
        if w.endswith(suf) and len(w) - len(suf) >= 3 and (w[:-len(suf)] in ES or w[:-len(suf)] + 'ar' in ES or w[:-len(suf)] + 'er' in ES or w[:-len(suf)] + 'ir' in ES or w[:-len(suf)] + 'o' in ES or w[:-len(suf)] + 'a' in ES or w[:-len(suf)] + 'e' in ES):
            return True
    return False

LANG = (sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith('--') else '')

def strip_code(c):
    c = re.sub(r'"""(.|\n)*?"""', ' ', c)
    c = re.sub(r'"(\\.|[^"\\\n])*"|\'(\\.|[^\'\\\n])*\'|`(\\.|[^`\\])*`', ' ', c)
    if LANG in ('python', 'php', 'bash'):
        c = re.sub(r'#.*', ' ', c)
    if LANG == 'asm':
        c = re.sub(r';.*', ' ', c)
    c = re.sub(r'//.*', ' ', c)
    c = re.sub(r'/\*.*?\*/', ' ', c, flags=re.S)
    c = re.sub(r'<!--.*?-->', ' ', c, flags=re.S)
    return c

def sentence(text, word):
    t = re.sub(r'\s+', ' ', text)
    m = re.search(r'(?<![\w])' + re.escape(word) + r'(?![\w])', t, re.I)
    if not m:
        return None
    a = max(0, m.start() - 50); b = min(len(t), m.end() + 60)
    return t[a:b]

ms = json.load(open(sys.argv[1]))
seen = set()
for m in ms:
    s = m['secs']
    carta = (re.search(r'carta: (.*)', s.get('meta', '')) or [None, ''])[1]
    expl = '\n'.join(([] if '--sin-carta' in sys.argv else [carta]) + [s.get('Gheco sugiere', ''), s.get('Desafío', '')])
    expl_txt = re.sub(r'```.*?```', ' ', expl, flags=re.S)
    code = '\n'.join(s.get(k, '') for k in ('Código inicial', 'Solución'))
    code = re.sub(r'^```\w*$', '', code, flags=re.M)
    toks = []
    for t in re.findall(r'[^\W\d][\w]*', strip_code(code)):
        if t.isascii() and is_vocab(t) and t not in toks:
            toks.append(t)
    for t in re.findall(r'`([^`\n]{1,30})`', expl_txt):
        for w in re.findall(r'[^\W\d][\w]*', strip_code(t)):
            if w.isascii() and is_vocab(w) and w not in toks:
                toks.append(w)
    words = []
    prose = re.sub(r'`[^`\n]*`', ' ', expl_txt + '\n' + s.get('Escena', '') + '\n' + s.get('Pasos', ''))
    for w in re.findall(r'(?<![\wÁÉÍÓÚáéíóúñÑ])([a-z]{4,})(?![\wÁÉÍÓÚáéíóúñÑ])', prose):
        lw = w.lower()
        if '--ingles' in sys.argv and not spanish(lw) and lw in EN and lw not in words:
            words.append(lw)
    for mm in JRE.finditer(prose):
        if mm.group(1).lower() not in words:
            words.append(mm.group(1).lower())
    out = []
    for t in toks + words:
        key = t if t in toks else t.lower()
        if key in seen:
            continue
        seen.add(key)
        sn = sentence(expl_txt, t)
        out.append((t, sn))
    if out:
        miss = [t for t, sn in out if sn is None]
        have = [(t, sn) for t, sn in out if sn is not None]
        print(f"== {m['id']} · {m['title']}")
        if miss:
            print('   ✗ ' + ', '.join(miss))
        if '--todo' in sys.argv:
            for t, sn in have:
                print(f'   ✓ {t}: …{sn}…')
        elif have:
            print('   ✓ ' + ', '.join(t for t, _ in have))
