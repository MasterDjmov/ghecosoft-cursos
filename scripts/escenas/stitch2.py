#!/usr/bin/env python3
"""Genera escenas con el MCP V2 de Stitch (2026-12-16), con las hojas de los personajes que están en el repo.

  python3 scripts/escenas/stitch2.py proyecto "Título"                    # crea un proyecto V2 y dice su número
  python3 scripts/escenas/stitch2.py subir react-native                   # sube las hojas que usa el curso
  python3 scripts/escenas/stitch2.py estrenar react-native              # proyecto limpio (generar lo hace solo cada 30 escenas)
  python3 scripts/escenas/stitch2.py generar react-native [ID …]          # las que faltan (o esas) → /tmp/escenas-nuevas/<curso>/<ID>.jpg
  python3 scripts/escenas/stitch2.py hoja git pedido.txt salida.jpg [ref.webp]  # una hoja de personaje desde un texto
  python3 scripts/escenas/stitch2.py pedido react-native R01-N01-P1       # muestra el pedido
  python3 scripts/escenas/stitch2.py guardar react-native ID …|--todas    # pasa las aprobadas a cursos/<curso>/escenas/

La clave va en ~/.config/ghecosoft/stitch.key (nunca en el repo). Stitch rechaza una ilustración suelta («The caller does not
have permission»): hay que pedir una página cuya única cosa es una ilustración principal, y la imagen queda aparte en images/.
Lo de cada curso (proyecto, hoja de cada personaje) está en scripts/escenas/stitch2.json.
"""
import base64, json, os, re, sys, time, urllib.request
from pathlib import Path

AQUI = Path(__file__).parent; RAIZ = AQUI.parent.parent
sys.path.insert(0, str(AQUI))
import pendientes as pen  # noqa: E402
CONF = AQUI / 'stitch2.json'; conf = json.loads(CONF.read_text())
# STITCH_CUENTA=vieja usa ~/.config/ghecosoft/stitch-vieja.key y los proyectos de esa cuenta («proyecto-vieja» en el json).
CUENTA = os.environ.get('STITCH_CUENTA', ''); SUF = f'-{CUENTA}' if CUENTA else ''
CLAVE = (Path.home() / f'.config/ghecosoft/stitch{SUF}.key').read_text().strip()

# Escenas por conversación. Con muchas, Stitch deja de mirar las hojas (Ensamblador 32/64, 2026-12-21: a partir de unas 20
# inventó a Nova y a Gheco): se puede bajar con STITCH_POR_PROYECTO.
POR_PROYECTO = int(os.environ.get('STITCH_POR_PROYECTO', 30))

# Una escena con hojas que sale en menos de estos segundos se dibujó sin mirarlas (2026-12-24: las buenas tardan 26 a 48 s; un
# proyecto que nació mal, 18 a 21 s y otra chica en vez de Supernova): se aparta y se rehace en un proyecto limpio.
MUY_RAPIDA = float(os.environ.get('STITCH_MUY_RAPIDA', 23.5))


def call(nombre, args, espera=600):
    q = urllib.request.Request('https://stitch.googleapis.com/mcp/v2', json.dumps({'jsonrpc': '2.0', 'id': 1, 'method': 'tools/call', 'params': {'name': nombre, 'arguments': args}}).encode(),
                               {'X-Goog-Api-Key': CLAVE, 'Content-Type': 'application/json', 'Accept': 'application/json, text/event-stream'})
    r = json.loads(urllib.request.urlopen(q, timeout=espera).read())
    r = r.get('result') or {'isError': True, 'content': [{'text': json.dumps(r)}]}
    if r.get('isError'):
        raise RuntimeError(r['content'][0]['text'][:300])
    return r.get('structuredContent') or r


def todo(nombre, clave, args):
    tok = None
    while True:
        r = call(nombre, {**args, 'pageSize': 100, **({'pageToken': tok} if tok else {})})
        yield from r.get(clave, [])
        tok = r.get('nextPageToken')
        if not tok:
            return


def imagenes(p):
    try:
        return {f['path']: f.get('etag') for f in todo('file_list', 'fileEntries', {'projectId': p, 'directoryPath': 'images'}) if not f.get('isDirectory')}
    except RuntimeError:
        return {}


def nodos(p):
    return {n['sourceUri']: n['name'].split('/')[-1] for n in todo('canvas_list', 'canvasNodes', {'projectId': p}) if n.get('sourceUri')}


def subir(curso):
    c = conf[curso]; p = c['proyecto' + SUF]; hay = nodos(p)
    for archivo in sorted(set(c['hojas'].values())):
        destino = 'uploads/' + Path(archivo).name
        if destino in hay:
            continue
        call('file_save', {'projectId': p, 'files': [{'path': destino, 'data': base64.b64encode((RAIZ / archivo).read_bytes()).decode(), 'mimeType': 'image/webp'}]})
        call('canvas_add', {'projectId': p, 'sourceUri': destino, 'sourceType': 'IMAGE', 'width': 688, 'height': 384})
        print('subida', destino, flush=True)


def armar(curso, esc):
    cfg, c = pen.REFS[curso], conf[curso]
    quienes = [x for x in cfg['chars'] if pen.applies(x, esc) and re.search(x[0], esc['imagen'])]
    notas = ' '.join(x[3] for x in quienes if x[3])
    nota = c.get('nota', '')
    if not any(x[1] == 'Gheco' for x in quienes):  # nombrarlo en una escena sin él trae lagartijas sueltas
        nota = ' '.join(f for f in re.split(r'(?<=\.) ', nota) if not f.startswith('Gheco'))
    imagen = esc['imagen']
    for busca, pone in c.get('cambios', []):  # palabras que Stitch entiende mal
        imagen = re.sub(busca, pone, imagen)
    texto = f"""Diseñá una página web de escritorio para un curso: la portada de una lección. La página tiene una sola cosa: una ilustración principal de ancho completo, horizontal 16:9, de borde a borde. Sin encabezado, sin botones, sin texto. Creá la ilustración como una imagen NUEVA del proyecto, con un nombre de archivo que empiece con «{esc['id'].lower()}», y usala en la página.
""" + (f"""
Las imágenes adjuntas son las hojas de los personajes de la lección (varios ángulos de UNA SOLA persona o criatura): usalas como referencia, para que en la ilustración cada uno tenga exactamente su cara, pelo, ropa, colores y proporciones. En la escena hay exactamente {len(quienes)} {'personaje' if len(quienes) == 1 else 'personajes'} de las hojas, UNO de cada uno, sin repetir: {', '.join(x[1].split(' (')[0] for x in quienes)}. Van integrados en la escena, sin el fondo de su hoja.
""" if quienes else '') + f"""
Qué muestra la ilustración ({cfg.get('ambientes', {}).get(esc['file'], cfg['ambiente'])}):
{imagen}

{'Tamaños y aspecto: ' + notas if notas else ''}{' ' + nota if nota else ''}

Estilo de la ilustración: anime/cómic cyber-arcana, de noche, con luz propia, fondo detallado, ropa opaca y cerrada. La ilustración no lleva título ni palabras escritas. {cfg.get('cierre', '')} Los carteles, si hay, son solo figuras geométricas. Cada persona tiene dos brazos y dos piernas.{' Gheco entra en la palma de una mano: va sobre un hombro, un brazo o apoyado bien cerca de un personaje y a su misma distancia, nunca en primer plano, así se ve chiquito.' if any(x[1] == 'Gheco' for x in quienes) else ''}"""
    return texto, [c['hojas'][x[1]] for x in quienes if x[1] in c['hojas']], [x[1] for x in quienes if x[1] not in c['hojas']]


def pedir(p, texto, refs, destino):
    """Pide y baja la ilustración. Devuelve False si vino la página sin imagen."""
    antes = imagenes(p)
    call('conversation_send_message', {'projectId': p, 'text': texto, 'canvasNodeIds': refs, 'modelId': 'GEMINI_3_5_FLASH_LITE'})
    nuevas = [k for k, e in imagenes(p).items() if antes.get(k) != e]
    if not nuevas:
        return False
    f = call('file_get', {'projectId': p, 'paths': [nuevas[-1]]}); f = (f.get('files') or f.get('fileEntries') or [f])[0]
    destino.parent.mkdir(parents=True, exist_ok=True); destino.write_bytes(base64.b64decode(f['data']))
    return True


def estrenar(curso):
    """Proyecto nuevo con las hojas subidas. Una conversación muy larga hace que Stitch olvide las hojas o no dibuje."""
    n = call('project_create', {'title': f'{pen.REFS[curso]["region"]} ({curso}) {time.strftime("%d-%m %H:%M")}'})['name'].split('/')[-1]
    conf.clear(); conf.update(json.loads(CONF.read_text())); conf[curso]['proyecto' + SUF] = n
    CONF.write_text(json.dumps(conf, ensure_ascii=False, indent=1)); subir(curso)
    print('proyecto nuevo', n, flush=True)
    return n, nodos(n)


def generar(curso, ids):
    p = conf[curso]['proyecto' + SUF]; nod = nodos(p); fuera = Path('/tmp/escenas-nuevas') / curso
    escenas = {e['id']: e for e in pen.scenes(RAIZ / 'cursos' / curso)}
    lista = ids or [i for i in escenas if not pen.done(RAIZ / 'cursos' / curso, i) and not (fuera / f'{i}.jpg').exists()]
    seguidas = hechas = 0
    for i in lista:
        texto, hojas, sin = armar(curso, escenas[i])
        if sin:
            print(i, 'sin hoja:', ', '.join(sin), flush=True); continue
        for intento in (1, 2, 3):
            try:
                if intento > 1 or hechas >= POR_PROYECTO:
                    p, nod = estrenar(curso); hechas = 0
                t0 = time.time()
                ok = pedir(p, texto, list(dict.fromkeys(nod['uploads/' + Path(h).name] for h in hojas)), fuera / f'{i}.jpg')
                tardo = time.time() - t0
                if ok and hojas and tardo < MUY_RAPIDA:
                    aparte = fuera.parent / f'{curso}-sin-hojas'; aparte.mkdir(exist_ok=True)
                    (fuera / f'{i}.jpg').rename(aparte / f'{i}-{int(t0)}.jpg'); ok = False
                    print(i, 'SIN HOJAS', f'{tardo:.0f} s', flush=True)
                else:
                    print(i, 'ok' if ok else 'SIN IMAGEN', f'{tardo:.0f} s', flush=True)
            except Exception as e:  # la red o un rechazo: se anota y se sigue
                ok = None; print(i, 'ERROR', str(e)[:200], flush=True)
                if 'credit' in str(e):
                    print('CORTO: sin créditos', flush=True); return
            if ok is not False:  # sin imagen o sin mirar las hojas: de nuevo, en un proyecto limpio
                break
        hechas += 1; seguidas = 0 if ok else seguidas + 1
        if seguidas >= 5:
            print('CORTO: cinco fallas seguidas', flush=True); return
        time.sleep(10 if ok else 60)
    print('FIN', len(list(fuera.glob('*.jpg'))), flush=True)


def guardar(curso, ids):
    from PIL import Image
    fuera = Path('/tmp/escenas-nuevas') / curso; dest = RAIZ / 'cursos' / curso / 'escenas'; dest.mkdir(exist_ok=True)
    for f in sorted(fuera.glob('*.jpg')):
        if ids == ['--todas'] or f.stem in ids:
            Image.open(f).convert('RGB').resize((1376, 768)).save(dest / f'{f.stem}.webp', quality=86, method=6); print('guardada', f.stem)


if __name__ == '__main__':
    que, a = sys.argv[1], sys.argv[2:]
    if que == 'proyecto': print(json.dumps(call('project_create', {'title': a[0]}))[:400])
    elif que == 'subir': subir(a[0])
    elif que == 'estrenar': estrenar(a[0])
    elif que == 'generar': generar(a[0], a[1:])
    elif que == 'guardar': guardar(a[0], a[1:])
    elif que == 'pedido': print(*armar(a[0], next(e for e in pen.scenes(RAIZ / 'cursos' / a[0]) if e['id'] == a[1])), sep='\n\n')
    elif que == 'hoja':  # con un 4.º dato, la imagen del lienzo que va de referencia (uploads/…)
        p = conf[a[0]]['proyecto' + SUF]; nod = nodos(p) if a[3:] else {}
        print(Path(a[2]).stem, 'ok' if pedir(p, Path(a[1]).read_text(), [nod['uploads/' + x] for x in a[3:]], Path(a[2])) else 'SIN IMAGEN', flush=True)
    else: sys.exit(__doc__)
