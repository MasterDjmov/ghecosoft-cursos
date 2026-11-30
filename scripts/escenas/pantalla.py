"""Pone a Latita (el robotito de R09) dentro de una pantalla o un papel de una escena.

Stitch dibuja gecos cuando se le pide a Latita en una pantalla: se le pide la pantalla vacía y se la pega con esto.
Uso: python3 scripts/escenas/pantalla.py entrada.png salida.png x0,y0,x1,y1 siluetas [flip]
Repinta el rectángulo con el brillo de su borde y pone a Latita caminando con N siluetas detrás (flip: hacia la izquierda).
Para guardar el resultado: guardar.py acepta un .json con {"image": base64}.
"""
import sys
from PIL import Image, ImageDraw, ImageFilter
inp,out,box=sys.argv[1],sys.argv[2],[int(v) for v in sys.argv[3].split(',')]
ghosts=int(sys.argv[4]); flip=len(sys.argv)>5 and sys.argv[5]=='flip'
im=Image.open(inp).convert('RGB'); x0,y0,x1,y1=box; w,h=x1-x0,y1-y0
from pathlib import Path
lat=Image.open(Path(__file__).parent/'referencias/7987528111863289727/latita-cuerpo.webp').convert('RGB')
bg=lat.getpixel((5,5))
def a(p):
    d=sum(abs(p[i]-bg[i]) for i in range(3)); return 0 if d<40 else (255 if d>90 else int((d-40)*255/50))
al=Image.new('L',lat.size); al.putdata([a(p) for p in lat.getdata()])
bb=al.getbbox(); lat=lat.crop(bb); al=al.crop(bb)
if flip: lat=lat.transpose(Image.FLIP_LEFT_RIGHT); al=al.transpose(Image.FLIP_LEFT_RIGHT)
# brillo: color del centro y del borde muestreados del rectángulo
reg=im.crop(box)
ring=[reg.getpixel((x,y)) for x in range(0,w,3) for y in (2,h-3)]+[reg.getpixel((x,y)) for y in range(0,h,3) for x in (2,w-3)]
ring.sort(key=sum); cc=ring[len(ring)*3//4]
light=tuple(min(255,int(c*1.05)+6) for c in cc)
edge=tuple(int(c*0.92) for c in cc)
g=Image.new('RGB',(w,h),edge); m=Image.new('L',(w,h),0); dm=ImageDraw.Draw(m)
for i in range(30):
    t=i/30; dm.ellipse([w*t/2-w*0.15,h*t/2-h*0.15,w-w*t/2+w*0.15,h-h*t/2+h*0.15],fill=int(255*t))
g=Image.composite(Image.new('RGB',(w,h),light),g,m.filter(ImageFilter.GaussianBlur(8)))
mask=Image.new('L',(w,h),0); ImageDraw.Draw(mask).rounded_rectangle([0,0,w-1,h-1],radius=min(w,h)//10,fill=255)
mask=mask.filter(ImageFilter.GaussianBlur(max(3,min(w,h)//25)))
fh=int(h*0.62); fw=int(lat.width*fh/lat.height)
f=lat.resize((fw,fh),Image.LANCZOS); fa=al.resize((fw,fh),Image.LANCZOS)
step=int(fw*0.45); total=fw+step*ghosts
sx=(w-total)//2; sy=(h-fh)//2+int(h*0.04)
for k in range(ghosts,-1,-1):
    xx=sx+(ghosts-k)*step if not flip else sx+k*step
    op=1.0 if k==0 else 0.55-0.13*k
    g.paste(f,(xx,sy),fa.point(lambda v,op=op:int(v*max(op,0.12))))
im.paste(g,(x0,y0),mask); im.save(out)
