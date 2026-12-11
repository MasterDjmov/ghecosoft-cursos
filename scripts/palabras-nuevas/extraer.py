import re, sys, json, glob
files = sorted(glob.glob(sys.argv[1] + '/[0-9]*.md'))
missions = []
for f in files:
    lines = open(f, encoding='utf-8').read().split('\n')
    cur = None; sec = None; incode = False
    for i, l in enumerate(lines):
        if l.startswith('```'):
            incode = not incode
            if cur and sec: cur['secs'].setdefault(sec, []).append(l)
            continue
        if not incode and l.startswith('## '):
            cur = None; sec = None; continue
        m = None if incode else re.match(r'^### Micro-misión (\S+) · (.*)', l)
        if m:
            cur = {'id': m.group(1), 'title': m.group(2), 'file': f, 'line': i+1, 'secs': {}}
            missions.append(cur); sec = 'meta'; continue
        if not incode and l.startswith('### '):
            cur = None; sec = None; continue
        if cur is not None:
            if not incode and l.startswith('#### '):
                sec = l[5:].strip(); continue
            cur['secs'].setdefault(sec, []).append(l)
for m in missions:
    m['secs'] = {k: '\n'.join(v).strip() for k, v in m['secs'].items()}
json.dump(missions, open(sys.argv[2], 'w'), ensure_ascii=False, indent=0)
print(len(missions))
