import json, re, sys
ms = json.load(open(sys.argv[1]))
CODE = """function return export default const import from type useState onClick number id string key map className if useEffect label void length value null filter aria role includes fetch json htmlFor false onChange target true await async name select option element path Route BrowserRouter Routes new get error disabled boolean Promise slice current setInterval clearInterval ok then min children ReactNode form undefined Math Error catch Array find nativeID Text View FormData message stringify JSON method as style max nav to String action throw for useActionState every testID Number ref useRef accessibilityRole caption scope case useReducer switch persist Pressable onPress focus instanceof abort signal AbortController useParams StyleSheet of status try replace keyof typeof sort KeyboardEvent addEventListener window removeEventListener useSearchParams React ol let class getState readonly HTMLButtonElement join console log createContext useContext else onChangeText TextInput placeholder Link extends render this Suspense fallback trim setItem localStorage setTimeout parse toLowerCase toString delete onSubmit preventDefault getItem all FlatList keyExtractor renderItem findIndex startTransition useOptimistic localeCompare ceil FormEvent HTMLFormElement push dispatch aborted use describe it expect ListEmptyComponent props Component static getDerivedStateFromError override state hidden unknown clearTimeout HTMLInputElement memo finally NavLink useNavigate getByRole screen structuredClone super constructor never HTMLSelectElement in round any reduce toSorted checked useCallback defaultValue Outlet userEvent currentTarget lazy meta env toUpperCase floor toISOString Date interface partialize StateCreator index useFormStatus pending toBe toHaveTextContent getByLabelText basename DEV flatMap split some normalize encodeURIComponent RequestInit onSubmitEditing create set Record headers body random useSyncExternalStore createPortal forwardRef""".split()
TAGS = "main p button li ul div input section select option h1 h2 h3 form nav table thead tbody tr td th caption ol span label header footer article img textarea fieldset legend strong em br aside".split()
OPS = {'=>': r'=>', '`${}`': r'\$\{', '...': r'\.\.\.', '===': r'===', '!==': r'!==', '&&': r'&&', '||': r'\|\|', '? :': r'\?\s[^:\n]*\s:', '?.': r'\?\.', '??': r'\?\?', '<>': r'<>', '[a, b] =': r'const \[', '{ a } =': r'(const|\() ?\{ ?\w+[,}]', '!x': r'[(\s]![a-zA-Z(]', '%': r'\w\s%\s\w', '+=': r'\+=|\+\+', 'genérico <T>': r'<T\b|<\w+>\(', 'tipo[]': r'\w\[\]', '|': r':\s*\'\w+\'\s*\|'}
JARGON = r"""JSX|componente|compil\w+|expresi[oó]n|objeto|props?\b|propiedad|estado|hook|render\w*|evento|tipo|string|number|boolean|uni[oó]n|interfaz|gen[eé]ric\w+|array|arreglo|funci[oó]n flecha|callback|efecto|dependencia|referencia|contexto|reductor|reducer|acci[oó]n|store|Zustand|ruta|React Router|promesa|asincr\w+|JSON|API|endpoint|controlad\w+|accesib\w+|ARIA|lector de pantalla|prueba|test|mock|memo\w*|Suspense|StrictMode|mont\w+|desmont\w+|fragmento|TypeScript|inferen\w+|literal|TS\d{4}|DOM|CSS Modules|Tailwind|Vite|npm|consola|terminal|desestructur\w+|copia|mut\w+|selector|middleware|localStorage|React Native|Expo|Flexbox|flex|par[aá]metro|argumento|atributo|etiqueta|elemento|nodo|índice|undefined|null|vac[ií]o|opcional|cierre|closure|intervalo|temporizador|limpi\w+|abort\w*|cach[eé]|optimist\w+|transici[oó]n|portal|foco|Puerto|servidor|HTTP|GET|POST|status|encabezado|cuerpo|URL|query|par[aá]metros de b[uú]squeda|subscri\w+|suscri\w+|herencia|clase|instancia|método|tupla|enum|keyof|typeof|satisfies|as const|readonly|never|unknown|any|Record|Partial|Pick|Omit|lazy|caja|tablero|módulo|importar|exportar|exporta\w*""".replace('\n','')
JRE = re.compile(r'(?<![\w`])(' + JARGON + r')(?![\w`])', re.I)
def strip_strings(c):
    return re.sub(r"'[^'\n]*'|\"[^\"\n]*\"|//.*", "", c)
seen = {}
out = []
for m in ms:
    s = m['secs']
    meta = s.get('meta', '')
    carta = (re.search(r'carta: (.*)', meta) or [None, ''])[1]
    vis = '\n'.join([carta, s.get('Escena', ''), s.get('Gheco sugiere', ''), s.get('Desafío', '')])
    expl = '\n'.join([carta, s.get('Gheco sugiere', ''), s.get('Desafío', '')])
    pasos = s.get('Pasos', '')
    code = s.get('Código inicial', '') + '\n' + s.get('Solución', '')
    codes = strip_strings(code)
    found = []
    for t in CODE:
        if re.search(r'(?<![\w$.])' + re.escape(t) + r'(?![\w$])', codes) or re.search(r'\.' + re.escape(t) + r'\b', codes) and t not in seen:
            found.append(('code', t))
    for t in TAGS:
        if re.search(r'<' + t + r'[\s>/]', code):
            found.append(('tag', '<' + t + '>'))
    for k, r in OPS.items():
        if re.search(r, codes):
            found.append(('op', k))
    for mm in JRE.finditer(vis + '\n' + pasos):
        found.append(('word', mm.group(1).lower()))
    news = []
    for kind, t in found:
        if t in seen: continue
        seen[t] = m['id']
        base = t.strip('<>')
        inexpl = bool(re.search(re.escape(base), expl, re.I)) if kind != 'op' else None
        news.append((kind, t, inexpl))
    if news:
        out.append((m, news))
for m, news in out:
    print(f"== {m['id']} · {m['title']}  ({m['file'].split('/')[-1]}:{m['line']})")
    print('   ' + ', '.join(f"{t}{'' if i else ' ✗' if i is False else ' ?'}" for k, t, i in news))
