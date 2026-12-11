import json, re, sys
ms = json.load(open(sys.argv[1]))
news = {}
cur = None
for l in open(sys.argv[2]):
    if l.startswith('== '): cur = l.split()[1]
    elif cur: news[cur] = l.strip()
pref = sys.argv[3]
for m in ms:
    if not m['id'].startswith(pref) or m['id'] not in news: continue
    s = m['secs']
    carta = (re.search(r'carta: (.*)', s.get('meta','')) or [None,''])[1]
    print(f"\n######## {m['id']} · {m['title']}   NUEVAS: {news[m['id']]}")
    print('CARTA:', carta)
    print('GHECO:', s.get('Gheco sugiere',''))
    print('DESAFÍO:', s.get('Desafío',''))
    if len(sys.argv) > 4: print('CÓDIGO:', s.get('Solución',''))
