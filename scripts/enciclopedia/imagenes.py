#!/usr/bin/env python3
"""Imágenes de la Enciclopedia (D104): toma las carpetas de personajes del docente y deja, por cada ficha de
docs/historias/PERSONAJES.md, su retrato y su cuerpo entero en webp en public/img/enciclopedia/<slug>.webp y
<slug>-cuerpo.webp (el slug es el de Str::slug del nombre de la ficha sin la aclaración final entre paréntesis).

Cada personaje tiene su carpeta (dentro de la de su mundo o suelta). En la carpeta, el retrato es la imagen
cuadrada (mejor si se llama circular_…, circulo_… o logo_…) y el cuerpo entero, la vertical; las de WhatsApp
son avatares y no se usan. La carpeta se une con la ficha por las palabras del nombre, dentro de su mundo.

    python3 scripts/enciclopedia/imagenes.py "/home/djmov/Programas/LaRiojaClick-Aprende/publicidad/logos cursos/personajes" [--force] [--solo=kira,nova]

Los retratos que son medallones (MEDALLIONS) se guardan dos veces: <slug>.webp sin el anillo (la cara, cuadrada) y
<slug>-medallon.webp entero, con su anillo, su nombre y su título. La Enciclopedia y la portada muestran el medallón
entero a los protagonistas, las líderes y los héroes, y la cara cuadrada al resto (pedido del docente, 2026-12-11).
Los medallones nuevos, hechos con scripts/escenas/moldes-retratos.md, van en scripts/escenas/referencias/medallones/
como circular_<slug>.jpg|png y se guardan como <slug>-medallon.webp en cada corrida.
"""
import re
import sys
import unicodedata
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SHEETS = ROOT / 'docs/historias/PERSONAJES.md'
OUT = ROOT / 'public/img/enciclopedia'
PORTRAIT = 320
FIGURE_HEIGHT = 900

# Retratos que son medallones (con el anillo y las letras dibujados): la Enciclopedia y la portada muestran a todos
# en un círculo con el mismo borde, así que se guarda solo el centro, sin el anillo: (lado, corrimiento para abajo),
# en fracciones del ancho y del alto de la imagen.
MEDALLIONS = {
    'ambar': (0.6, 0), 'axon': (0.6, 0), 'baldo': (0.6, 0), 'bron': (0.46, -0.07), 'chispa': (0.6, 0),
    'dragon': (0.6, 0), 'el-archivero-de-la-forja': (0.6, 0), 'el-archivista-corrupto': (0.48, 0.02),
    'el-archivista-mayor': (0.6, 0), 'el-automata-de-laton': (0.6, 0), 'el-automata-guardian': (0.6, 0),
    'el-centinela-de-la-aduana': (0.6, 0), 'el-consejo-del-reino': (0.6, 0), 'el-dragon-bajo-la-montana': (0.6, 0),
    'el-dragon-de-los-talleres': (0.6, 0), 'el-dragon-del-imperio': (0.6, 0), 'el-ermitano-del-bestiario': (0.6, 0),
    'el-escriba-jefe': (0.6, 0), 'el-espectro-de-la-linterna': (0.6, 0), 'el-espectro-nulo': (0.6, 0),
    'el-golem-de-escoria': (0.6, 0), 'el-golem-del-reloj': (0.6, 0), 'el-guardian-del-archivo': (0.6, 0),
    'el-guardian-del-puente': (0.6, 0), 'el-kraken-de-los-contenedores': (0.6, 0),
    'el-leviatan-de-los-datos': (0.6, 0), 'el-mimico-del-bestiario': (0.6, 0),
    'el-minotauro-del-laberinto': (0.6, 0), 'el-ogro-de-la-cascada': (0.6, 0), 'el-orco-del-desborde': (0.6, 0),
    'el-profe': (0.5, 0), 'el-slime-de-las-etiquetas-huerfanas': (0.6, 0), 'elefa': (0.6, 0), 'goblin': (0.6, 0),
    'hulda': (0.6, 0), 'iris': (0.6, 0), 'kaffa': (0.6, 0), 'kira': (0.5, 0),
    'la-arana-de-las-direcciones': (0.6, 0), 'la-cocinera-de-la-torre': (0.6, 0), 'la-copista': (0.6, 0),
    'la-gargola-de-los-vitrales': (0.6, 0), 'la-guardiana-de-la-arena': (0.6, 0), 'la-maestra-artifice': (0.6, 0),
    'la-maestra-de-moldes': (0.6, 0), 'la-maestra-del-gremio-de-artifices': (0.6, 0),
    'la-quimera-de-la-arena': (0.6, 0), 'la-salamandra-del-horno': (0.6, 0), 'la-sanguijuela-de-las-minas': (0.6, 0),
    'lima': (0.6, 0), 'lumina': (0.6, 0), 'lyn': (0.6, 0), 'maese-ferrum': (0.6, 0), 'maese-horas': (0.6, 0),
    'mia': (0.5, -0.04), 'nadia': (0.6, 0), 'nilo': (0.6, 0), 'nima': (0.6, 0), 'nora': (0.6, 0), 'nova': (0.6, 0),
    'ofidia': (0.6, 0), 'orco': (0.6, 0), 'oto': (0.6, 0), 'sila': (0.6, 0), 'slime': (0.6, 0), 'teo': (0.6, 0),
    'tesela': (0.6, 0), 'tesla': (0.6, 0), 'tilo': (0.6, 0), 'tizon': (0.6, 0), 'troll': (0.6, 0), 'zed': (0.6, 0),
}
# Carpetas cuyo nombre no alcanza para encontrar la ficha.
ALIASES = {'asistente-gheco': 'gheco', 'heroe-mujer': 'la-heroina', 'heroe-varon': 'el-heroe', 'maesse-ferrum': 'maese-ferrum', 'arania': 'la-arana-de-las-direcciones', 'elefa': 'elefa'}
# Carpetas que no son fichas (avatares del héroe, copias).
SKIP = {'kira2'}
# Quienes se muestran con el medallón entero (los demás, con la cara cuadrada): los protagonistas (config game.protagonists),
# las líderes de cada curso (mentor.name del Diccionario), El Profe y el jugador. Al sumar un curso, sumar su héroe y su líder.
ROUND = {'mia', 'zed', 'kira', 'kira-arcadia', 'iris', 'nilo', 'bron', 'ceci', 'nima', 'rigel', 'vex', 'nova', 'ada',
         'el-profe', 'ofidia', 'maese-ferrum', 'tesla', 'kaffa', 'elefa', 'tesela', 'axon', 'lumina', 'clave', 'astrea',
         'arcadia', 'jexa', 'reacta', 'colofon', 'telma', 'sinapsis', 'nova-de-cobre', 'la-heroina', 'el-heroe'}
# Los medallones nuevos (moldes-retratos.md): circular_<slug>.jpg|png.
NEW_MEDALLIONS = ROOT / 'scripts/escenas/referencias/medallones'
STOP = {'el', 'la', 'los', 'las', 'de', 'del', 'y', 'jefe', 'r01', 'r02', 'r03', 'r04', 'java', 'final'}


def slug(text: str) -> str:
    text = unicodedata.normalize('NFKD', text).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', text).strip('-')


def words(text: str) -> set[str]:
    return {w for w in slug(text).split('-') if w and w not in STOP}


def sheets() -> list[tuple[str, str]]:
    """(nombre de la ficha, sección)."""
    section, out = '', []
    for line in SHEETS.read_text().splitlines():
        if m := re.match(r'^## (?:\d+\.\s*)?(.+)$', line):
            section = m.group(1).strip()
        elif m := re.match(r'^### (.+)$', line):
            # Sin las marcas («*(falta la imagen)*») ni la aclaración del final («(jefe de R02)»).
            name = re.sub(r'\s*\*\(.*?\)\*\s*', ' ', m.group(1)).strip()
            out.append((re.sub(r'\s*\([^)]*\)$', '', name).strip(), section))
    return out


def is_world(section: str) -> bool:
    """La sección de un mundo dice su lenguaje entre paréntesis: «Las Forjas de Hierro (C)»."""
    return bool(re.search(r'\((Python|C|C\+\+|HTML y CSS|Java|PHP)\)$', section))


def find_sheet(folder: Path, base: Path, all_sheets):
    key = slug(folder.name)
    if key in SKIP:
        return None
    by_slug = {slug(name): name for name, _ in all_sheets}
    if key in ALIASES and ALIASES[key] in by_slug:
        return by_slug[ALIASES[key]]
    world = folder.parent.name if folder.parent != base else None
    common = [(n, s) for n, s in all_sheets if not is_world(s)]
    own = [(n, s) for n, s in all_sheets if world and is_world(s) and (words(world) <= words(s) or words(s) <= words(world))]
    # En la carpeta de un mundo, primero sus fichas; si no está, las comunes (un protagonista puede estar guardado ahí).
    for candidates in ([own, common] if world else [common]):
        hits = [n for n, _ in candidates if words(folder.name) and words(folder.name) <= words(n)]
        if hits:
            break
    if len(hits) == 1:
        return hits[0]
    exact = [n for n in hits if words(n) == words(folder.name)]
    return exact[0] if len(exact) == 1 else None


def pick(folder: Path):
    files = [f for f in folder.iterdir() if f.suffix.lower() in ('.jpg', '.jpeg', '.png', '.webp') and not f.name.lower().startswith('whatsapp')]
    portrait = figure = None
    for f in sorted(files, key=lambda f: (not re.match(r'(circular|circulo|logo)_', f.name.lower()), f.name)):
        with Image.open(f) as im:
            w, h = im.size
        if h > w * 1.15 and figure is None:
            figure = f
        elif portrait is None and (abs(w - h) <= w * 0.08 or re.match(r'(circular|circulo|logo)_', f.name.lower())):
            portrait = f
    return portrait, figure


def save(src: Path, dest: Path, figure: bool, force: bool, center=None) -> bool:
    if dest.exists() and not force:
        return False
    with Image.open(src) as im:
        im = im.convert('RGB')
        if center:
            w, h = im.size
            side, down = center
            side_px = min(w, h) * side
            left, top = (w - side_px) / 2, (h - side_px) / 2 + down * h
            im = im.crop((round(left), round(top), round(left + side_px), round(top + side_px)))
        if figure:
            im.thumbnail((FIGURE_HEIGHT * 2, FIGURE_HEIGHT))
        else:
            im = im.resize((PORTRAIT, PORTRAIT), Image.LANCZOS)
        im.save(dest, 'WEBP', quality=82, method=6)
    return True


def save_bust(src: Path, dest: Path, force: bool) -> bool:
    if dest.exists() and not force:
        return False
    with Image.open(src) as im:
        w, h = im.size
        side = int(w * 0.55)
        left = (w - side) // 2
        top = int(h * 0.01)
        im.convert('RGB').crop((left, top, left + side, top + side)).resize((PORTRAIT, PORTRAIT), Image.LANCZOS).save(dest, 'WEBP', quality=82, method=6)
    return True


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    force = '--force' in sys.argv
    # --solo=kira,nova: solo esas fichas (con --force, para rehacerlas sin tocar las demás).
    only = next((set(a[7:].split(',')) for a in sys.argv if a.startswith('--solo=')), None)
    if not args:
        sys.exit(__doc__)
    base = Path(args[0])
    OUT.mkdir(parents=True, exist_ok=True)
    all_sheets = sheets()
    done, unmatched = set(), []
    folders = [d for d in base.iterdir() if d.is_dir()]
    # Las carpetas de mundo tienen subcarpetas: se recorren las de adentro.
    folders = [sub for d in folders for sub in ([x for x in d.iterdir() if x.is_dir()] or [d])]
    for folder in sorted(folders):
        name = find_sheet(folder, base, all_sheets)
        if not name:
            if slug(folder.name) not in SKIP:
                unmatched.append(str(folder.relative_to(base)))
            continue
        portrait, figure = pick(folder)
        key = slug(name)
        wrote = []
        if only and key not in only:
            continue
        if portrait and save(portrait, OUT / f'{key}.webp', False, force, MEDALLIONS.get(key)):
            wrote.append('retrato')
        if portrait and key in MEDALLIONS and key in ROUND and save(portrait, OUT / f'{key}-medallon.webp', False, force):
            wrote.append('medallón')
        elif not portrait and figure and save_bust(figure, OUT / f'{key}.webp', force):
            # Sin retrato (los héroes del jugador solo tienen avatares enmarcados): cabeza y hombros del cuerpo entero.
            wrote.append('retrato recortado del cuerpo entero')
            portrait = figure
        if figure and save(figure, OUT / f'{key}-cuerpo.webp', True, force):
            wrote.append('cuerpo')
        done.add(name)
        print(f'{folder.relative_to(base)} → {name}: {", ".join(wrote) or "ya estaba"}'
              + ('' if portrait else ' (sin retrato)') + ('' if figure else ' (sin cuerpo entero)'))
    for f in sorted(NEW_MEDALLIONS.glob('circular_*')) if NEW_MEDALLIONS.is_dir() else []:
        key = f.stem[len('circular_'):]
        if (not only or key in only) and save(f, OUT / f'{key}-medallon.webp', False, force):
            print(f'{f.relative_to(ROOT)} → {key}-medallon.webp')
    print('\nCarpetas sin ficha:', ', '.join(unmatched) or 'ninguna')
    print('Fichas sin carpeta:', ', '.join(n for n, _ in all_sheets if n not in done) or 'ninguna')


if __name__ == '__main__':
    main()
