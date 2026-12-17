import sys,glob
from PIL import Image
slug=sys.argv[1]
fs=sorted(glob.glob(f"shots/{slug}-*.png"),key=lambda f:int(f.rsplit('-',1)[1][:-4]))
a=[Image.open(f).resize((640,360)) for f in fs]
rows=(len(a)+1)//2
im=Image.new('RGB',(1280,360*rows),'white')
for i,x in enumerate(a): im.paste(x,((i%2)*640,(i//2)*360))
im.save(f"sheet-{slug}.png")
