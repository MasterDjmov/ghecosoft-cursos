import re, sys, glob
src = open(sys.argv[2], encoding='utf-8').read()
files = sorted(glob.glob(sys.argv[1] + '/[0-9]*.md'))
texts = {f: open(f, encoding='utf-8').read() for f in files}
ok = bad = 0
for block in re.split(r'^=== ', src, flags=re.M)[1:]:
    head, rest = block.split('\n', 1)
    mid = head.strip()
    adds = re.findall(r'^\+\+\+\n(.*?)(?=^<<<|^\+\+\+|\Z)', rest, flags=re.S | re.M)
    rest = re.sub(r'^\+\+\+\n.*?(?=^<<<|^\+\+\+|\Z)', '', rest, flags=re.S | re.M)
    pairs = re.findall(r'<<<\n(.*?)\n>>>\n(.*?)\n(?=<<<|\Z)', rest.rstrip('\n') + '\n', flags=re.S)
    for f, t in texts.items():
        mm = re.search(r'^### Micro-misión ' + re.escape(mid) + r' ·', t, flags=re.M)
        if mm: break
    else:
        print('NO ENCONTRADA', mid); bad += 1; continue
    start = mm.start()
    nxt = re.search(r'^(### |## )', t[mm.end():], flags=re.M)
    end = mm.end() + (nxt.start() if nxt else len(t) - mm.end())
    blk = t[start:end]
    for add in adds:
        mg = re.search(r'^#### Gheco sugiere\n(.*?)(?=^#### )', blk, flags=re.S | re.M)
        if not mg:
            print(f'{mid}: no tiene Gheco sugiere'); bad += 1; continue
        body = mg.group(1).rstrip('\n')
        blk = blk[:mg.start(1)] + body + '\n\n' + add.strip('\n') + '\n\n' + blk[mg.end(1):]; ok += 1
    for old, new in pairs:
        n = blk.count(old)
        if n != 1:
            print(f'{mid}: aparece {n} veces: {old[:70]!r}'); bad += 1; continue
        blk = blk.replace(old, new); ok += 1
    texts[f] = t[:start] + blk + t[end:]
if bad: print('ERRORES', bad, '— no se escribió nada'); sys.exit(1)
for f, t in texts.items(): open(f, 'w', encoding='utf-8').write(t)
print('cambios', ok)
